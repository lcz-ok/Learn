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
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const DIST = join(import.meta.dirname, "dist");
const PORT = process.env.PORT || 5180;
// All 9 supported languages, kept in sync with src/data/languages.ts
const ALL_LANGS = ["en", "ja", "ko", "fr", "de", "es", "it", "pt", "ru"];
const KV_PREFIX = "lv:";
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

// ---------- Built-in accounts ----------
function hash(pw) {
  let h = 0;
  for (let i = 0; i < pw.length; i++) { h = (h << 5) - h + pw.charCodeAt(i); h |= 0; }
  return h;
}
const ADMIN_EMAIL = "lczdyx2026@163.com";
const ADMIN_PW_HASH = "h" + hash("abg13579");
const GUEST_EMAIL = "123@123";
const GUEST_PW_HASH = "h" + hash("123456");

function ensureBuiltins(users) {
  let added = false;
  const ai = users.findIndex(u => u.email === ADMIN_EMAIL);
  if (ai === -1) {
    users.unshift({ id: "admin", name: "管理员", email: ADMIN_EMAIL, passwordHash: ADMIN_PW_HASH, avatar: "👑", preferredLangs: ALL_LANGS, goal: "平台管理", createdAt: Date.now(), isAdmin: true });
    added = true;
  } else {
    users[ai] = { ...users[ai], passwordHash: ADMIN_PW_HASH, isAdmin: true };
  }
  const gi = users.findIndex(u => u.email === GUEST_EMAIL);
  if (gi === -1) {
    users.unshift({ id: "guest", name: "游客体验", email: GUEST_EMAIL, passwordHash: GUEST_PW_HASH, avatar: "🦊", preferredLangs: ALL_LANGS, goal: "体验探索", createdAt: Date.now() });
    added = true;
  } else {
    users[gi] = { ...users[gi], passwordHash: GUEST_PW_HASH };
  }
  return { users, added };
}

function emptyProgress(uid) {
  return { userId: uid, completedLessons: [], xp: 0, streak: 0, lastStudyDate: null, daysActive: [], wordsLearned: 0, perfectScores: 0, unlockedAchievements: [], dailyXp: {} };
}

// ---------- API handlers ----------
async function handleSync(res) {
  const values = await mutateStore((data) => {
    const users = data[KV_PREFIX + "users"] || [];
    const progress = data[KV_PREFIX + "progress"] || {};
    const { users: finalUsers, added } = ensureBuiltins(users);
    let changed = added;
    data[KV_PREFIX + "users"] = finalUsers;
    data[KV_PREFIX + "progress"] = progress;
    if (!progress["admin"]) { progress["admin"] = emptyProgress("admin"); changed = true; }
    if (!progress["guest"]) { progress["guest"] = emptyProgress("guest"); changed = true; }
    return changed;
  });
  json(res, 200, { ok: true, data: { users: values[KV_PREFIX + "users"], progress: values[KV_PREFIX + "progress"], builtin: { admin: { email: ADMIN_EMAIL }, guest: { email: GUEST_EMAIL } } } });
}

async function handleStore(req, res) {
  if (req.method === "GET") {
    const url = new URL(req.url, "http://localhost");
    const key = url.searchParams.get("key") || "";
    if (!key) return json(res, 400, { ok: false, error: "missing key" });
    const snapshot = await readStore();
    return json(res, 200, { ok: true, data: { key, value: snapshot.values[KV_PREFIX + key] ?? null } });
  }
  if (req.method === "POST") {
    const body = await readBody(req);
    if (!body.key) return json(res, 400, { ok: false, error: "missing key" });
    await mutateStore((data) => {
      data[KV_PREFIX + body.key] = body.value ?? null;
      return true;
    });
    return json(res, 200, { ok: true, data: { key: body.key, saved: true } });
  }
  json(res, 405, { ok: false, error: "method not allowed" });
}

function handleHealth(res) {
  json(res, 200, { ok: true, data: { service: "LinguaVerse Cloud", time: new Date().toISOString(), kvAvailable: true, persistent: USE_GITHUB, storage: USE_GITHUB ? "encrypted-cloud" : "local-file" } });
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
      return await handleSync(res);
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
