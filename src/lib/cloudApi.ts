// Frontend → cloud API bridge.
// Every request now carries the signed-in account's credentials. If the cloud
// is unreachable the app keeps working from localStorage (offline mode).

import { STORAGE_KEYS } from "./storage";
import { ACTIVE_SITE } from "./site";
import type { Progress, User } from "../context/AppContext";

export interface CloudSession {
  me: User;
  myProgress: Progress;
  // Admin-only: the full snapshot used by the user-management dashboard.
  users?: User[];
  progress?: Record<string, Progress>;
  admin?: boolean;
}

export interface CloudCredentials {
  email: string;
  auth: string;
}

export interface CloudAuthResult {
  ok: boolean;
  session?: CloudSession;
  error?: string;
  offline?: boolean;
}

const CLOUD_TIMEOUT_MS = 8000;

// Absolute sync API base for deployments where the frontend is hosted
// statically (e.g. GitHub Pages) and the API lives on another origin.
// Empty string keeps same-origin requests (bundled/static+API server).
const API_BASE = (import.meta.env.VITE_API_BASE || "").replace(/\/+$/, "");

// Credentials for background sync live in localStorage so a remembered
// session keeps syncing after a reload. `auth` is the password hash — never
// the plaintext password.
let credentials: CloudCredentials | null = null;

export function setCloudCredentials(next: CloudCredentials): void {
  credentials = next;
  try {
    localStorage.setItem(STORAGE_KEYS.cloudAuth, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
}

export function loadCloudCredentials(): CloudCredentials | null {
  if (credentials) return credentials;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.cloudAuth);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CloudCredentials>;
    if (typeof parsed.email === "string" && typeof parsed.auth === "string") {
      credentials = { email: parsed.email, auth: parsed.auth };
      return credentials;
    }
  } catch {
    // ignore malformed entries
  }
  return null;
}

export function clearCloudCredentials(): void {
  credentials = null;
  try {
    localStorage.removeItem(STORAGE_KEYS.cloudAuth);
  } catch {
    // ignore
  }
}

interface Envelope<T> {
  status: number;
  ok: boolean;
  data?: T;
  error?: string;
}

async function request<T>(path: string, init: RequestInit): Promise<Envelope<T>> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CLOUD_TIMEOUT_MS);
    const resp = await fetch(`${API_BASE}${path}`, { ...init, signal: controller.signal });
    clearTimeout(timer);
    let body: { ok?: boolean; data?: T; error?: string } | null = null;
    try {
      body = (await resp.json()) as { ok?: boolean; data?: T; error?: string };
    } catch {
      body = null;
    }
    if (resp.ok && body && body.ok === true) {
      return { status: resp.status, ok: true, data: body.data };
    }
    return { status: resp.status, ok: false, error: typeof body?.error === "string" ? body.error : undefined };
  } catch {
    return { status: 0, ok: false, error: "网络不可用" };
  }
}

export async function cloudLogin(email: string, password: string): Promise<CloudAuthResult> {
  const res = await request<CloudSession>("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "login", email, password, site: ACTIVE_SITE }),
  });
  if (res.ok && res.data?.me) return { ok: true, session: res.data };
  // An older API deployment returns the legacy payload without `me`.
  if (res.ok) return { ok: false, error: "云端服务正在更新，请稍后重试", offline: true };
  return { ok: false, error: res.error ?? "登录失败", offline: res.status === 0 };
}

// 注册前先给邮箱发 6 位验证码（10 分钟有效）
export async function cloudSendCode(email: string): Promise<{ ok: boolean; error?: string }> {
  const res = await request<{ sent?: boolean }>("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "send-code", email, site: ACTIVE_SITE }),
  });
  if (res.ok) return { ok: true };
  return { ok: false, error: res.error ?? "验证码发送失败" };
}

export async function cloudRegister(data: {
  name: string;
  email: string;
  password: string;
  code: string;
  preferredLangs: string[];
  goal: string;
}): Promise<CloudAuthResult> {
  const res = await request<CloudSession>("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "register", ...data, site: ACTIVE_SITE }),
  });
  if (res.ok && res.data?.me) return { ok: true, session: res.data };
  if (res.ok) return { ok: false, error: "云端服务正在更新，请稍后重试", offline: true };
  return { ok: false, error: res.error ?? "注册失败", offline: res.status === 0 };
}

// Pull the signed-in account's data. Admins also receive the full snapshot.
export async function cloudPullAll(): Promise<CloudSession | null> {
  const creds = loadCloudCredentials();
  if (!creds) return null;
  const res = await request<CloudSession>("/api/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: creds.email, auth: creds.auth, site: ACTIVE_SITE }),
  });
  // Ignore incompatible responses (e.g. an older API deployment).
  return res.ok && res.data?.me ? res.data : null;
}

// Save a single localStorage key to the cloud store.
export async function cloudPushKey<T>(key: string, value: T): Promise<boolean> {
  const creds = loadCloudCredentials();
  if (!creds) return false;
  const resp = await request<{ saved?: boolean }>("/api/store", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, value, email: creds.email, auth: creds.auth, site: ACTIVE_SITE }),
  });
  return !!resp.data?.saved;
}

export { STORAGE_KEYS };
