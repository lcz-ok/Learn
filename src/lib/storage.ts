// Typed storage layer: localStorage + Vercel cloud sync (via /api endpoints).
// If cloud is unreachable or not yet wired, application continues to work
// locally exactly as it did before — just no cross-device sync yet.

import { cloudPushKey } from "./cloudApi";

// localStorage keys. Prefixed "lv." to avoid collisions with other apps on
// the same origin — and intentionally kept stable so APK builds and earlier
// browser sessions retain their user/progress data.
export const STORAGE_KEYS = {
  users: "lv.users",
  currentUser: "lv.currentUser",
  progress: "lv.progress",
  posts: "lv.posts",
  remember: "lv.remember",
  cloudAuth: "lv.cloudAuth",
} as const;

// Map a localStorage key (e.g. "lv.users") → the canonical cloud-store key.
// The server adds its own "lv:" KV namespace prefix, so strip ours here.
function cloudKey(localKey: string): string {
  return localKey.replace(/^lv\./, "");
}

// 同步读取（localStorage 优先，立即返回；云端在 AppContext 启动时单独拉取）
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

// 同步保存到 localStorage，并在云端首次拉取完成后推送共享数据。
// currentUser / remember 属于单台设备的登录状态，不应覆盖其他设备。
let cloudSyncReady = false;
const CLOUD_SYNC_KEYS = new Set<string>([STORAGE_KEYS.users, STORAGE_KEYS.progress, STORAGE_KEYS.posts]);

export function setCloudSyncReady(ready: boolean): void {
  cloudSyncReady = ready;
}

export function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
  if (cloudSyncReady && CLOUD_SYNC_KEYS.has(key)) {
    void cloudPushKey(cloudKey(key), value).catch(() => {});
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

// 兼容旧版 — 现在 AppContext 直接用 cloudPullAll()
export async function syncFromCloud<T>(_key: string): Promise<T | null> {
  return null;
}

// Simple hash (NOT secure - demo only) to avoid storing raw passwords.
// Kept byte-for-byte identical with lib-server/auth.ts so hashes match server-side.
// 仅用于兼容早期注册的账号；内置账号与新注册账号一律使用下面的 SHA-256。
export function hashPassword(pw: string): string {
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = (h << 5) - h + pw.charCodeAt(i);
    h |= 0;
  }
  return `h${h}`;
}

// ---- SHA-256 (同步实现，不依赖 crypto.subtle，任何浏览器环境都可用) ----
const SHA256_K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

export function sha256Hex(message: string): string {
  const bytes = new TextEncoder().encode(message);
  const bitLen = bytes.length * 8;
  const withOne = bytes.length + 1;
  const padLen = (56 - (withOne % 64) + 64) % 64;
  const total = withOne + padLen + 8;
  const buf = new Uint8Array(total);
  buf.set(bytes);
  buf[bytes.length] = 0x80;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(total - 4, bitLen >>> 0, false);

  let h0 = 0x6a09e667;
  let h1 = 0xbb67ae85;
  let h2 = 0x3c6ef372;
  let h3 = 0xa54ff53a;
  let h4 = 0x510e527f;
  let h5 = 0x9b05688c;
  let h6 = 0x1f83d9ab;
  let h7 = 0x5be0cd19;
  const w = new Uint32Array(64);

  for (let offset = 0; offset < total; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15];
      const y = w[i - 2];
      const s0 = rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3);
      const s1 = rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = h6;
    let h = h7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h0 = (h0 + a) >>> 0;
    h1 = (h1 + b) >>> 0;
    h2 = (h2 + c) >>> 0;
    h3 = (h3 + d) >>> 0;
    h4 = (h4 + e) >>> 0;
    h5 = (h5 + f) >>> 0;
    h6 = (h6 + g) >>> 0;
    h7 = (h7 + h) >>> 0;
  }

  return [h0, h1, h2, h3, h4, h5, h6, h7].map((x) => x.toString(16).padStart(8, "0")).join("");
}

const DIGEST_RE = /^[0-9a-f]{64}$/;

export function isDigest(hash: string): boolean {
  return DIGEST_RE.test(hash);
}

// 校验明文密码：SHA-256 摘要（新格式）或旧版哈希（老账号）都支持。
export function verifyPassword(stored: string, pw: string): boolean {
  return isDigest(stored) ? sha256Hex(pw) === stored : hashPassword(pw) === stored;
}

// 云端同步凭据：格式必须与账号里保存的哈希一致。
export function passwordCredential(stored: string, pw: string): string {
  return isDigest(stored) ? sha256Hex(pw) : hashPassword(pw);
}

export function uid(prefix = "id"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
