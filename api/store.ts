// Authenticated single-key cloud store.
// GET  /api/store?key=users&email=...&auth=...
// POST /api/store  body: { key, value, email, password | auth }
//
// Regular users may only read/write their own profile and progress; the
// administrator may write the full snapshot. Anonymous calls are rejected.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { cors, handleOptions, jsonError, jsonOk, readSiteBucket, writeSiteBucket } from "../lib-server/shared";
import {
  type Progress,
  type User,
  ensureBuiltins,
  mergeProfile,
  normalizeSite,
  verifyUser,
  verifyWithPassword,
} from "../lib-server/auth";

function firstString(value: unknown): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

interface Credentials {
  email: string;
  password?: string;
  auth?: string;
}

function readCredentials(req: VercelRequest, body: Record<string, unknown>): Credentials | null {
  const email = (firstString(body.email) || firstString(req.query.email)).trim().toLowerCase();
  const password = firstString(body.password) || firstString(req.query.password);
  const auth = firstString(body.auth) || firstString(req.query.auth);
  if (!email || (!password && !auth)) return null;
  return { email, password: password || undefined, auth: auth || undefined };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res);
  if (handleOptions(req, res)) return;

  const body = (req.body ?? {}) as Record<string, unknown>;
  const cred = readCredentials(req, body);
  if (!cred) return jsonError(res, 401, "authentication required");
  const site = normalizeSite(body.site ?? firstString(req.query.site));

  let users = (await readSiteBucket<unknown>(site, "users", [])) as User[];
  if (!Array.isArray(users)) users = [];
  const { users: built, added } = ensureBuiltins(users);
  users = built;
  if (added) await writeSiteBucket(site, "users", users);

  const me = cred.password
    ? verifyWithPassword(users, cred.email, cred.password)
    : verifyUser(users, cred.email, cred.auth ?? "");
  if (!me) return jsonError(res, 401, "invalid credentials");
  if (me.banned) return jsonError(res, 403, "account banned");

  if (req.method === "GET") {
    const key = firstString(req.query.key);
    if (!key) return jsonError(res, 400, "missing key");
    if (key === "codes") return jsonError(res, 403, "forbidden");
    if ((key === "users" || key === "progress") && !me.isAdmin) {
      return jsonError(res, 403, "forbidden");
    }
    const value = await readSiteBucket<unknown>(site, key, null);
    return jsonOk(res, { key, value });
  }

  if (req.method === "POST") {
    const key = firstString(body.key);
    if (!key) return jsonError(res, 400, "missing key");
    // 验证码只能由 /api/sync 写入，禁止通过通用存储接口覆盖。
    if (key === "codes") return jsonError(res, 403, "forbidden");
    const value = body.value;

    if (key === "users") {
      if (me.isAdmin) {
        if (!Array.isArray(value)) return jsonError(res, 400, "invalid value");
        const cleaned = value.filter(
          (u): u is User => !!u && typeof u === "object" && typeof (u as User).id === "string" && typeof (u as User).email === "string"
        );
        const { users: withBuiltins } = ensureBuiltins(cleaned);
        await writeSiteBucket(site, "users", withBuiltins);
      } else {
        const stored = (await readSiteBucket<unknown>(site, "users", [])) as User[];
        const list = Array.isArray(stored) ? stored : [];
        // The client pushes the whole list; only take this user's own entry.
        const incomingSelf = Array.isArray(value)
          ? (value as User[]).find((u) => u && u.id === me.id)
          : value;
        await writeSiteBucket(site, "users", list.map((u) => (u.id === me.id ? mergeProfile(u, incomingSelf) : u)));
      }
      return jsonOk(res, { key, saved: true });
    }

    if (key === "progress") {
      if (me.isAdmin) {
        await writeSiteBucket(site, "progress", value ?? {});
      } else {
        const stored = (await readSiteBucket<unknown>(site, "progress", {})) as Record<string, Progress>;
        const list = stored && typeof stored === "object" ? stored : {};
        const mine = value && typeof value === "object" ? (value as Record<string, Progress>)[me.id] : null;
        if (mine) list[me.id] = mine;
        await writeSiteBucket(site, "progress", list);
      }
      return jsonOk(res, { key, saved: true });
    }

    // Other buckets (community posts, etc.) only require a valid login.
    await writeSiteBucket(site, key, value ?? null);
    return jsonOk(res, { key, saved: true });
  }

  return jsonError(res, 405, "method not allowed");
}
