// Authentication + bulk sync endpoint.
// The app authenticates here instead of pulling every account from the cloud.
// - Regular users receive only their own profile and progress.
// - Administrators receive the full user/progress snapshot.
// - Accounts are scoped per site ("language" / "math"), so the same email can
//   be registered once on each site with independent data.
// - Registration requires a 6-digit code sent to the user's mailbox.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { cors, handleOptions, jsonError, jsonOk, readSiteBucket, writeSiteBucket } from "../lib-server/shared";
import {
  ALL_LANGS,
  AVATARS,
  type Progress,
  type User,
  type VerifyCodeEntry,
  emptyProgress,
  ensureBuiltins,
  hashCode,
  hashPassword,
  normalizeSite,
  uid,
  verifyUser,
  verifyWithPassword,
} from "../lib-server/auth";
import { sendVerificationCode } from "../lib-server/mail";

interface AuthBody {
  action?: string;
  email?: string;
  password?: string;
  auth?: string;
  name?: string;
  goal?: string;
  preferredLangs?: string[];
  code?: string;
  site?: string;
}

const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_RESEND_MS = 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;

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
  const action = body.action === "register" ? "register" : body.action === "send-code" ? "send-code" : "login";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return jsonError(res, 400, "请填写邮箱");
  const site = normalizeSite(body.site);

  // 发送注册验证码：同一邮箱 60 秒内只能发一次，验证码 10 分钟有效。
  if (action === "send-code") {
    if (!isEmail(email)) return jsonError(res, 400, "邮箱格式不正确");
    const codes = await readSiteBucket<Record<string, VerifyCodeEntry>>(site, "codes", {});
    const now = Date.now();
    const previous = codes[email];
    if (previous && now - previous.sentAt < CODE_RESEND_MS) {
      return jsonError(res, 429, "验证码已发送，请 60 秒后再试");
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    codes[email] = { hash: hashCode(email, code), expiresAt: now + CODE_TTL_MS, sentAt: now, attempts: 0 };
    await writeSiteBucket(site, "codes", codes);

    const sent = await sendVerificationCode(email, code, site);
    if (!sent.ok) {
      delete codes[email];
      await writeSiteBucket(site, "codes", codes);
      return jsonError(res, 503, sent.error ?? "验证码邮件发送失败");
    }
    return jsonOk(res, { sent: true, expiresIn: CODE_TTL_MS / 1000 });
  }

  let users = (await readSiteBucket<unknown>(site, "users", [])) as User[];
  if (!Array.isArray(users)) users = [];
  let progress = (await readSiteBucket<unknown>(site, "progress", {})) as Record<string, Progress>;
  if (!progress || typeof progress !== "object") progress = {};

  const { users: built, added } = ensureBuiltins(users);
  users = built;
  if (added) await writeSiteBucket(site, "users", users);
  if (!progress["admin"]) progress["admin"] = emptyProgress("admin");
  if (!progress["guest"]) progress["guest"] = emptyProgress("guest");

  if (action === "register") {
    const password = typeof body.password === "string" ? body.password : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!name || !password) return jsonError(res, 400, "请完整填写信息");
    if (password.length < 6) return jsonError(res, 400, "密码至少 6 位");
    if (!isEmail(email)) return jsonError(res, 400, "邮箱格式不正确");
    if (!code) return jsonError(res, 400, "请填写邮箱验证码");

    const codes = await readSiteBucket<Record<string, VerifyCodeEntry>>(site, "codes", {});
    const entry = codes[email];
    if (!entry) return jsonError(res, 400, "请先获取邮箱验证码");
    if (entry.expiresAt < Date.now()) {
      delete codes[email];
      await writeSiteBucket(site, "codes", codes);
      return jsonError(res, 400, "验证码已过期，请重新获取");
    }
    if (entry.attempts >= CODE_MAX_ATTEMPTS) {
      delete codes[email];
      await writeSiteBucket(site, "codes", codes);
      return jsonError(res, 429, "验证码错误次数过多，请重新获取");
    }
    if (entry.hash !== hashCode(email, code)) {
      entry.attempts += 1;
      codes[email] = entry;
      await writeSiteBucket(site, "codes", codes);
      return jsonError(res, 400, "验证码错误");
    }
    delete codes[email];
    await writeSiteBucket(site, "codes", codes);

    if (users.some((u) => u.email.toLowerCase() === email)) {
      return jsonError(res, 409, "该邮箱已在本站注册");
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
    await writeSiteBucket(site, "users", users);
    await writeSiteBucket(site, "progress", progress);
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
