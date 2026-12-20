/**
 * Standalone production server for LinguaVerse.
 * Serves static dist/ + API routes (/api/sync, /api/store, /api/health).
 * Production data is encrypted and persisted through the GitHub Contents API;
 * local development falls back to a JSON file under TMPDIR.
 */
import http from "node:http";
import { readFile, writeFile, mkdir, rename } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import nodemailer from "nodemailer";

const DIST = join(import.meta.dirname, "dist");
const PORT = process.env.PORT || 5180;
// All 9 supported languages, kept in sync with src/data/languages.ts
const ALL_LANGS = ["en", "ja", "ko", "fr", "de", "es", "it", "pt", "ru"];
// 两个站的账号完全独立：语言站沿用历史 "lv:"，数学站使用新的 "mv:"。
const SITE_PREFIX = { language: "lv:", math: "mv:" };
const SITE_BRAND = { language: "LinguaVerse 语言站", math: "MathVerse 数学站" };
function normalizeSite(value) {
  return value === "math" ? "math" : "language";
}
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_RESEND_MS = 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;
const DATA_FILE = join(process.env.TMPDIR || "/tmp", "linguaverse-store.json");
const GITHUB_REPO = process.env.GITHUB_REPOSITORY || "lcz-ok/English";
const GITHUB_BRANCH = process.env.GITHUB_DATA_BRANCH || "cloud-data";
const GITHUB_PATH = process.env.GITHUB_DATA_PATH || "linguaverse.json";
const USE_GITHUB = Boolean(process.env.GITHUB_TOKEN && process.env.DATA_ENCRYPTION_KEY);
const DATA_URL = `https://api.github.com/repos/${GITHUB_REPO}/contents/${GITHUB_PATH}`;

function encrypt(values) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(process.env.DATA_ENCRYPTION_KEY, "hex"), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(values), "utf8"), cipher.final()]);
  return { version: 1, iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: ciphertext.toString("base64") };
}

function decrypt(envelope) {
  const decipher = createDecipheriv("aes-256-gcm", Buffer.from(process.env.DATA_ENCRYPTION_KEY, "hex"), Buffer.from(envelope.iv, "base64"));
  decipher.setAuthTag(Buffer.from(envelope.tag, "base64"));
  const plaintext = Buffer.concat([decipher.update(Buffer.from(envelope.data, "base64")), decipher.final()]);
  return JSON.parse(plaintext.toString("utf8"));
}

async function githubRequest(init = {}) {
  const url = init.method === "PUT" ? DATA_URL : `${DATA_URL}?ref=${encodeURIComponent(GITHUB_BRANCH)}`;
  return fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "User-Agent": "LinguaVerse-Cloud",
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
}

async function readStore() {
  if (USE_GITHUB) {
    const resp = await githubRequest();
    if (resp.status === 404) return { values: {}, sha: null };
    if (!resp.ok) throw new Error(`Cloud storage read failed: ${resp.status}`);
    const body = await resp.json();
    const envelope = JSON.parse(Buffer.from(body.content, "base64").toString("utf8"));
    return { values: decrypt(envelope), sha: body.sha };
  }
  try {
    return { values: JSON.parse(await readFile(DATA_FILE, "utf8")), sha: null };
  } catch {
    return { values: {}, sha: null };
  }
}

async function writeStore(snapshot) {
  if (USE_GITHUB) {
    const content = Buffer.from(JSON.stringify(encrypt(snapshot.values))).toString("base64");
    const resp = await githubRequest({
      method: "PUT",
      body: JSON.stringify({
        message: "chore: persist LinguaVerse cloud data",
        content,
        branch: GITHUB_BRANCH,
        ...(snapshot.sha ? { sha: snapshot.sha } : {}),
      }),
    });
    if (!resp.ok) {
      const error = new Error(`Cloud storage write failed: ${resp.status}`);
      error.status = resp.status;
      throw error;
    }
    return;
  }
  await mkdir(dirname(DATA_FILE), { recursive: true });
  const temporary = `${DATA_FILE}.${process.pid}.tmp`;
  await writeFile(temporary, JSON.stringify(snapshot.values), "utf8");
  await rename(temporary, DATA_FILE);
}

// Read-before-write plus conflict retries keeps independent instances from
// silently overwriting a newer cloud revision.
async function mutateStore(mutator) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const snapshot = await readStore();
    if (!mutator(snapshot.values)) return snapshot.values;
    try {
      await writeStore(snapshot);
      return snapshot.values;
    } catch (error) {
      if (error.status !== 409 || attempt === 3) throw error;
    }
  }
  throw new Error("Cloud storage conflict");
}

// ---------- CORS ----------
function setCORS(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}
function json(res, status, data) {
  setCORS(res);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(data));
}

// ---------- Built-in accounts & auth ----------
const AVATARS = ["🐱", "🐼", "🦊", "🐧", "🦉", "🐰", "🐯", "🦁", "🐨", "🐸", "🐻", "🐹", "🦄", "🐲", "🦋"];

function hash(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) { h = (h << 5) - h + pw.charCodeAt(i); h |= 0; }
  return h;
}
function hashPassword(pw) { return "h" + hash(pw); }
// SHA-256 摘要：内置账号与新注册账号使用，仓库里不保存明文密码。
function sha256Hex(value) { return createHash("sha256").update(value, "utf8").digest("hex"); }
function hashCode(email, code) { return sha256Hex(`${email}|${code}`); }

// ---------- 注册验证码邮件（163 SMTP，配置来自环境变量） ----------
let mailer = null;
function mailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}
function getMailer() {
  if (!mailConfigured()) return null;
  if (!mailer) {
    const port = Number(process.env.SMTP_PORT || 465);
    mailer = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.163.com",
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return mailer;
}
async function sendVerificationCode(to, code, site) {
  const client = getMailer();
  if (!client) return { ok: false, error: "邮件服务未配置，请联系管理员" };
  const brand = SITE_BRAND[site];
  const fromName = process.env.SMTP_FROM_NAME || brand;
  try {
    await client.sendMail({
      from: `"${fromName}" <${process.env.SMTP_USER}>`,
      to,
      subject: `【${brand}】注册验证码 ${code}`,
      text: `你正在 ${brand} 注册账号，验证码是 ${code}，10 分钟内有效。如非本人操作请忽略本邮件。`,
      html: `<div style="font-family:system-ui,-apple-system,'PingFang SC',sans-serif;max-width:480px;margin:0 auto;padding:24px">
        <h2 style="margin:0 0 8px;font-size:18px;color:#111">${brand}</h2>
        <p style="margin:0 0 16px;color:#555;font-size:14px">你正在注册账号，请输入下面的验证码完成验证：</p>
        <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#b45309;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:16px;text-align:center">${code}</div>
        <p style="margin:16px 0 0;color:#888;font-size:12px">验证码 10 分钟内有效，请勿转发给他人。如非本人操作请忽略本邮件。</p>
      </div>`,
    });
    return { ok: true };
  } catch {
    return { ok: false, error: "验证码邮件发送失败，请稍后重试" };
  }
}

const ADMIN_EMAIL = "lczdyx2026@163.com";
const ADMIN_PW_HASH = "df59498bfca077115ec6558334aa0cc5263432ee50f0bc471b778b04bc8bcca1";
const GUEST_EMAIL = "123@123";
const GUEST_PW_HASH = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92";

function ensureBuiltins(users) {
  let added = false;
  const ai = users.findIndex(u => u.email === ADMIN_EMAIL);
  if (ai === -1) {
    users.unshift({ id: "admin", name: "管理员", email: ADMIN_EMAIL, passwordHash: ADMIN_PW_HASH, avatar: "👑", preferredLangs: ALL_LANGS, goal: "平台管理", createdAt: Date.now(), isAdmin: true });
    added = true;
  } else {
    users[ai] = { ...users[ai], passwordHash: ADMIN_PW_HASH, isAdmin: true };
    if (!users[ai].preferredLangs?.length) users[ai].preferredLangs = ALL_LANGS;
  }
  const gi = users.findIndex(u => u.email === GUEST_EMAIL);
  if (gi === -1) {
    users.unshift({ id: "guest", name: "游客体验", email: GUEST_EMAIL, passwordHash: GUEST_PW_HASH, avatar: "🦊", preferredLangs: ALL_LANGS, goal: "体验探索", createdAt: Date.now() });
    added = true;
  } else {
    users[gi] = { ...users[gi], passwordHash: GUEST_PW_HASH };
    if (!users[gi].preferredLangs?.length) users[gi].preferredLangs = ALL_LANGS;
  }
  return { users, added };
}

function emptyProgress(uid) {
  return { userId: uid, completedLessons: [], xp: 0, streak: 0, lastStudyDate: null, daysActive: [], wordsLearned: 0, perfectScores: 0, unlockedAchievements: [], dailyXp: {} };
}

function verifyUser(users, email, passwordHash) {
  const normalized = email.trim().toLowerCase();
  const found = users.find(u => u.email.toLowerCase() === normalized);
  if (!found || found.passwordHash !== passwordHash) return null;
  return found;
}

// A regular user may only edit their own profile — never role or ban flags.
function mergeProfile(existing, incoming) {
  if (!incoming || typeof incoming !== "object") return existing;
  const langs = Array.isArray(incoming.preferredLangs)
    ? incoming.preferredLangs.filter(l => typeof l === "string" && ALL_LANGS.includes(l))
    : existing.preferredLangs;
  return {
    ...existing,
    name: typeof incoming.name === "string" && incoming.name.trim() ? incoming.name.trim() : existing.name,
    avatar: typeof incoming.avatar === "string" && incoming.avatar ? incoming.avatar : existing.avatar,
    goal: typeof incoming.goal === "string" && incoming.goal ? incoming.goal : existing.goal,
    preferredLangs: langs,
  };
}

function readCredentials(req, body) {
  const query = new URL(req.url, "http://localhost").searchParams;
  const email = String(body.email ?? query.get("email") ?? "").trim().toLowerCase();
  const password = typeof body.password === "string" ? body.password : query.get("password") || "";
  const auth = typeof body.auth === "string" ? body.auth : query.get("auth") || "";
  if (!email || (!password && !auth)) return null;
  return { email, password: password || undefined, auth: auth || undefined };
}

// 明文密码校验：同时兼容 SHA-256 摘要与旧版哈希。
function verifyWithPassword(users, email, password) {
  return verifyUser(users, email, sha256Hex(password)) ?? verifyUser(users, email, hashPassword(password));
}

// Seeds built-ins for the given site namespace and returns whether the snapshot changed.
function seedStore(data, prefix) {
  const users = Array.isArray(data[prefix + "users"]) ? data[prefix + "users"] : [];
  const progress = data[prefix + "progress"] && typeof data[prefix + "progress"] === "object" ? data[prefix + "progress"] : {};
  const { users: finalUsers, added } = ensureBuiltins(users);
  let changed = added;
  data[prefix + "users"] = finalUsers;
  data[prefix + "progress"] = progress;
  if (!progress["admin"]) { progress["admin"] = emptyProgress("admin"); changed = true; }
  if (!progress["guest"]) { progress["guest"] = emptyProgress("guest"); changed = true; }
  return changed;
}

// ---------- API handlers ----------
// Login / register / pull. Only POST is accepted: anonymous GETs must never
// receive the user table (which contains password hashes).
async function handleSync(req, res) {
  if (req.method !== "POST") {
    return json(res, 401, { ok: false, error: "authentication required" });
  }
  const body = await readBody(req);
  const action = body.action === "register" ? "register" : body.action === "send-code" ? "send-code" : "login";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!email) return json(res, 400, { ok: false, error: "请填写邮箱" });
  const site = normalizeSite(body.site);
  const prefix = SITE_PREFIX[site];

  // 发送注册验证码：同一邮箱 60 秒内只能发一次，验证码 10 分钟有效。
  if (action === "send-code") {
    if (!EMAIL_RE.test(email)) return json(res, 400, { ok: false, error: "邮箱格式不正确" });
    const snapshot = await readStore();
    const codes = snapshot.values[prefix + "codes"] && typeof snapshot.values[prefix + "codes"] === "object" ? snapshot.values[prefix + "codes"] : {};
    const previous = codes[email];
    const now = Date.now();
    if (previous && now - previous.sentAt < CODE_RESEND_MS) {
      return json(res, 429, { ok: false, error: "验证码已发送，请 60 秒后再试" });
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    codes[email] = { hash: hashCode(email, code), expiresAt: now + CODE_TTL_MS, sentAt: now, attempts: 0 };
    await mutateStore((data) => { data[prefix + "codes"] = codes; return true; });

    const sent = await sendVerificationCode(email, code, site);
    if (!sent.ok) {
      await mutateStore((data) => {
        const cs = data[prefix + "codes"] && typeof data[prefix + "codes"] === "object" ? data[prefix + "codes"] : {};
        delete cs[email];
        data[prefix + "codes"] = cs;
        return true;
      });
      return json(res, 503, { ok: false, error: sent.error ?? "验证码邮件发送失败" });
    }
    return json(res, 200, { ok: true, data: { sent: true, expiresIn: CODE_TTL_MS / 1000 } });
  }

  const values = await mutateStore((data) => seedStore(data, prefix));
  const users = Array.isArray(values[prefix + "users"]) ? values[prefix + "users"] : [];
  const progress = values[prefix + "progress"] && typeof values[prefix + "progress"] === "object" ? values[prefix + "progress"] : {};

  if (action === "register") {
    const password = typeof body.password === "string" ? body.password : "";
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!name || !password) return json(res, 400, { ok: false, error: "请完整填写信息" });
    if (password.length < 6) return json(res, 400, { ok: false, error: "密码至少 6 位" });
    if (!EMAIL_RE.test(email)) return json(res, 400, { ok: false, error: "邮箱格式不正确" });
    if (!code) return json(res, 400, { ok: false, error: "请填写邮箱验证码" });

    const codes = values[prefix + "codes"] && typeof values[prefix + "codes"] === "object" ? values[prefix + "codes"] : {};
    const entry = codes[email];
    if (!entry) return json(res, 400, { ok: false, error: "请先获取邮箱验证码" });
    if (entry.expiresAt < Date.now() || entry.attempts >= CODE_MAX_ATTEMPTS) {
      await mutateStore((data) => {
        const cs = data[prefix + "codes"] && typeof data[prefix + "codes"] === "object" ? data[prefix + "codes"] : {};
        delete cs[email];
        data[prefix + "codes"] = cs;
        return true;
      });
      return json(res, 400, { ok: false, error: entry.expiresAt < Date.now() ? "验证码已过期，请重新获取" : "验证码错误次数过多，请重新获取" });
    }
    if (entry.hash !== hashCode(email, code)) {
      await mutateStore((data) => {
        const cs = data[prefix + "codes"] && typeof data[prefix + "codes"] === "object" ? data[prefix + "codes"] : {};
        if (cs[email]) cs[email].attempts = (cs[email].attempts || 0) + 1;
        data[prefix + "codes"] = cs;
        return true;
      });
      return json(res, 400, { ok: false, error: "验证码错误" });
    }
    if (users.some(u => u.email.toLowerCase() === email)) return json(res, 409, { ok: false, error: "该邮箱已在本站注册" });

    const langs = Array.isArray(body.preferredLangs) ? body.preferredLangs.filter(l => typeof l === "string" && ALL_LANGS.includes(l)) : [];
    const newUser = {
      id: `u-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      passwordHash: hashPassword(password),
      avatar: AVATARS[users.length % AVATARS.length],
      preferredLangs: langs.length ? langs : ["en"],
      goal: typeof body.goal === "string" && body.goal ? body.goal : "日常交流",
      createdAt: Date.now(),
    };
    const newProgress = emptyProgress(newUser.id);
    await mutateStore((data) => {
      const list = Array.isArray(data[prefix + "users"]) ? data[prefix + "users"] : [];
      list.push(newUser);
      data[prefix + "users"] = list;
      const all = data[prefix + "progress"] && typeof data[prefix + "progress"] === "object" ? data[prefix + "progress"] : {};
      all[newUser.id] = newProgress;
      data[prefix + "progress"] = all;
      const cs = data[prefix + "codes"] && typeof data[prefix + "codes"] === "object" ? data[prefix + "codes"] : {};
      delete cs[email];
      data[prefix + "codes"] = cs;
      return true;
    });
    return json(res, 200, { ok: true, data: { me: newUser, myProgress: newProgress } });
  }

  const password = typeof body.password === "string" ? body.password : "";
  const auth = typeof body.auth === "string" ? body.auth : "";
  if (!password && !auth) return json(res, 400, { ok: false, error: "缺少登录凭据" });
  const me = password ? verifyWithPassword(users, email, password) : verifyUser(users, email, auth);
  if (!me) return json(res, 401, { ok: false, error: "邮箱或密码错误" });
  if (me.banned) return json(res, 403, { ok: false, error: "该账号已被封禁，请联系管理员" });

  const myProgress = progress[me.id] || emptyProgress(me.id);
  const data = me.isAdmin ? { me, myProgress, users, progress, admin: true } : { me, myProgress };
  return json(res, 200, { ok: true, data });
}

async function handleStore(req, res) {
  const body = req.method === "POST" ? await readBody(req) : {};
  const cred = readCredentials(req, body);
  if (!cred) return json(res, 401, { ok: false, error: "authentication required" });
  const site = normalizeSite(body.site ?? new URL(req.url, "http://localhost").searchParams.get("site"));
  const prefix = SITE_PREFIX[site];

  const values = await mutateStore((data) => seedStore(data, prefix));
  const users = Array.isArray(values[prefix + "users"]) ? values[prefix + "users"] : [];
  const me = cred.password ? verifyWithPassword(users, cred.email, cred.password) : verifyUser(users, cred.email, cred.auth || "");
  if (!me) return json(res, 401, { ok: false, error: "invalid credentials" });
  if (me.banned) return json(res, 403, { ok: false, error: "account banned" });

  if (req.method === "GET") {
    const url = new URL(req.url, "http://localhost");
    const key = url.searchParams.get("key") || "";
    if (!key) return json(res, 400, { ok: false, error: "missing key" });
    if (key === "codes") return json(res, 403, { ok: false, error: "forbidden" });
    if ((key === "users" || key === "progress") && !me.isAdmin) {
      return json(res, 403, { ok: false, error: "forbidden" });
    }
    return json(res, 200, { ok: true, data: { key, value: values[prefix + key] ?? null } });
  }

  if (req.method === "POST") {
    const { key, value } = body;
    if (!key) return json(res, 400, { ok: false, error: "missing key" });
    // 验证码只能由 /api/sync 写入，禁止通过通用存储接口覆盖。
    if (key === "codes") return json(res, 403, { ok: false, error: "forbidden" });

    if (key === "users") {
      await mutateStore((data) => {
        const stored = Array.isArray(data[prefix + "users"]) ? data[prefix + "users"] : [];
        if (me.isAdmin) {
          if (!Array.isArray(value)) return false;
          const cleaned = value.filter(u => u && typeof u === "object" && typeof u.id === "string" && typeof u.email === "string");
          data[prefix + "users"] = ensureBuiltins(cleaned).users;
        } else {
          const incoming = Array.isArray(value) ? value.find(u => u && u.id === me.id) : value;
          data[prefix + "users"] = stored.map(u => (u.id === me.id ? mergeProfile(u, incoming) : u));
        }
        return true;
      });
      return json(res, 200, { ok: true, data: { key, saved: true } });
    }

    if (key === "progress") {
      await mutateStore((data) => {
        const stored = data[prefix + "progress"] && typeof data[prefix + "progress"] === "object" ? data[prefix + "progress"] : {};
        if (me.isAdmin) {
          data[prefix + "progress"] = value && typeof value === "object" ? value : {};
        } else {
          const mine = value && typeof value === "object" ? value[me.id] : null;
          if (mine) stored[me.id] = mine;
          data[prefix + "progress"] = stored;
        }
        return true;
      });
      return json(res, 200, { ok: true, data: { key, saved: true } });
    }

    // Other buckets (community posts, etc.) only require a valid login.
    await mutateStore((data) => {
      data[prefix + key] = value ?? null;
      return true;
    });
    return json(res, 200, { ok: true, data: { key, saved: true } });
  }

  json(res, 405, { ok: false, error: "method not allowed" });
}

function handleHealth(res) {
  json(res, 200, { ok: true, data: { service: "LinguaVerse Cloud", time: new Date().toISOString(), kvAvailable: true, persistent: USE_GITHUB, storage: USE_GITHUB ? "encrypted-cloud" : "local-file", mail: mailConfigured() ? "smtp" : "disabled" } });
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", c => raw += c);
    req.on("end", () => { try { resolve(JSON.parse(raw)); } catch { resolve({}); } });
  });
}

// ---------- Static file serving ----------
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

async function serveStatic(req, res) {
  const url = new URL(req.url, "http://localhost");
  let path = decodeURIComponent(url.pathname);
  
  // SPA fallback: serve index.html for non-file routes
  let filePath = join(DIST, path);
  if (path === "/" || !extname(path)) {
    // Try index.html for root, or check if it's an SPA route
    const candidate = join(DIST, path === "/" ? "index.html" : path);
    if (existsSync(candidate) && !extname(path)) {
      filePath = join(DIST, path, "index.html");
    } else {
      filePath = join(DIST, "index.html");
    }
  }
  
  // Security: prevent path traversal
  if (!filePath.startsWith(DIST)) {
    res.writeHead(403); res.end("Forbidden"); return;
  }
  
  try {
    const data = await readFile(filePath);
    const mime = MIME[extname(filePath)] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": mime, "Cache-Control": "public, max-age=3600" });
    res.end(data);
  } catch {
    // 404 fallback to index.html (SPA routing)
    try {
      const idx = await readFile(join(DIST, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      res.end(idx);
    } catch {
      res.writeHead(404); res.end("Not Found");
    }
  }
}

// ---------- Main server ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    const path = url.pathname;

    // API routes
    if (path === "/api/sync") {
      if (req.method === "OPTIONS") { setCORS(res); res.writeHead(204); res.end(); return; }
      return await handleSync(req, res);
    }
    if (path === "/api/store") {
      if (req.method === "OPTIONS") { setCORS(res); res.writeHead(204); res.end(); return; }
      return await handleStore(req, res);
    }
    if (path === "/api/health") {
      if (req.method === "OPTIONS") { setCORS(res); res.writeHead(204); res.end(); return; }
      return handleHealth(res);
    }

    // Static files + SPA fallback
    return await serveStatic(req, res);
  } catch (error) {
    console.error("Request failed:", error.message);
    if (!res.headersSent) json(res, 503, { ok: false, error: "cloud storage temporarily unavailable" });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 LinguaVerse server running on http://0.0.0.0:${PORT}`);
  console.log(`📡 API: /api/sync /api/store /api/health`);
  console.log(`🌐 Static: dist/ (SPA with fallback)`);
});
