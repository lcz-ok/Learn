// Authentication + bulk sync endpoint.
// The app authenticates here instead of pulling every account from the cloud.
// - Regular users receive only their own profile and progress.
// - Administrators receive the full user/progress snapshot.
// GET is no longer accepted: anonymous callers must not see other people's data.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { cors, handleOptions, jsonError, jsonOk, readBucket, writeBucket } from "../lib-server/shared";
import {
  ALL_LANGS,
  AVATARS,
  type Progress,
  type User,
  emptyProgress,
  ensureBuiltins,
  hashPassword,
  uid,
  verifyUser,
  verifyWithPassword,
} from "../lib-server/auth";

interface AuthBody {
  action?: string;
  email?: string;
  password?: string;
  auth?: string;
  name?: string;
  goal?: string;
  preferredLangs?: string[];
}

function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  cors(res);
  if (handleOptions(req, res)) return;

  // Only POST carries credentials; a bare GET must never leak the user table.
  if (req.method !== "POST") {
    return jsonError(res, 401, "authentication required");
  }

  const body = (req.body ?? {}) as AuthBody;
  const action = body.action === "register" ? "register" : "login";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return jsonError(res, 400, "请填写邮箱");

  let users = (await readBucket<unknown>("users", [])) as User[];
  if (!Array.isArray(users)) users = [];
  let progress = (await readBucket<unknown>("progress", {})) as Record<string, Progress>;
  if (!progress || typeof progress !== "object") progress = {};

  const { users: built, added } = ensureBuiltins(users);
  users = built;
  if (added) await writeBucket("users", users);
  if (!progress["admin"]) progress["admin"] = emptyProgress("admin");
  if (!progress["guest"]) progress["guest"] = emptyProgress("guest");

  if (action === "register") {
    const password = typeof body.password === "string" ? body.password : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || !password) return jsonError(res, 400, "请完整填写信息");
    if (password.length < 6) return jsonError(res, 400, "密码至少 6 位");
    if (!isEmail(email)) return jsonError(res, 400, "邮箱格式不正确");
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return jsonError(res, 409, "该邮箱已注册");
    }

    const langs = Array.isArray(body.preferredLangs)
      ? body.preferredLangs.filter((l): l is string => typeof l === "string" && ALL_LANGS.includes(l))
      : [];
    const newUser: User = {
      id: uid("u"),
      name,
      email,
      passwordHash: hashPassword(password),
      avatar: AVATARS[users.length % AVATARS.length],
      preferredLangs: langs.length ? langs : ["en"],
      goal: typeof body.goal === "string" && body.goal ? body.goal : "日常交流",
      createdAt: Date.now(),
    };

    users = [...users, newUser];
    progress[newUser.id] = emptyProgress(newUser.id);
    await writeBucket("users", users);
    await writeBucket("progress", progress);
    return jsonOk(res, { me: newUser, myProgress: progress[newUser.id] });
  }

  // login: accept the raw password (normal) or a pre-computed credential
  // (used by background sync after "保存密码" auto-login).
  const password = typeof body.password === "string" ? body.password : "";
  const auth = typeof body.auth === "string" ? body.auth : "";
  if (!password && !auth) return jsonError(res, 400, "缺少登录凭据");

  const me = password ? verifyWithPassword(users, email, password) : verifyUser(users, email, auth);
  if (!me) return jsonError(res, 401, "邮箱或密码错误");
  if (me.banned) return jsonError(res, 403, "该账号已被封禁，请联系管理员");

  const myProgress = progress[me.id] ?? emptyProgress(me.id);
  if (me.isAdmin) {
    return jsonOk(res, { me, myProgress, users, progress, admin: true });
  }
  return jsonOk(res, { me, myProgress });
}
