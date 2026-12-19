// Shared identity helpers for the serverless API (Vercel) and the standalone
// server. Passwords are stored as a SHA-256 digest; the legacy 32-bit hash is
// still accepted for accounts created before the switch.

import { createHash } from "node:crypto";

// All 9 supported languages, kept in sync with src/data/languages.ts
export const ALL_LANGS = ["en", "ja", "ko", "fr", "de", "es", "it", "pt", "ru"];

export type SiteKind = "language" | "math";

export function normalizeSite(value: unknown): SiteKind {
  return value === "math" ? "math" : "language";
}

// 语言站沿用旧 key 保留现有用户；数学站使用独立命名空间。
export function siteBucket(site: SiteKind, key: string): string {
  return site === "math" ? `math:${key}` : key;
}

export interface EmailChallenge {
  codeHash: string;
  sentAt: number;
  expiresAt: number;
  attempts: number;
}

export function verificationCodeHash(site: SiteKind, email: string, code: string): string {
  return sha256Hex(`${site}:${email}:${code}:${process.env.EMAIL_CODE_PEPPER ?? ""}`);
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  preferredLangs: string[];
  goal: string;
  createdAt: number;
  isAdmin?: boolean;
  banned?: boolean;
}

export interface Progress {
  userId: string;
  completedLessons: string[];
  xp: number;
  streak: number;
  lastStudyDate: string | null;
  daysActive: string[];
  wordsLearned: number;
  perfectScores: number;
  unlockedAchievements: string[];
  dailyXp: Record<string, number>;
}

export const AVATARS = ["🐱", "🐼", "🦊", "🐧", "🦉", "🐰", "🐯", "🦁", "🐨", "🐸", "🐻", "🐹", "🦄", "🐲", "🦋"];

export function hash(pw: string): number {
  let h = 0;
  for (let i = 0; i < pw.length; i++) {
    h = (h << 5) - h + pw.charCodeAt(i);
    h |= 0;
  }
  return h;
}

export function hashPassword(pw: string): string {
  return `h${hash(pw)}`;
}

// SHA-256 摘要：内置账号与新注册账号使用，仓库里不保存明文密码。
export function sha256Hex(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export const ADMIN_EMAIL = "lczdyx2026@163.com";
export const ADMIN_PASSWORD_HASH = "df59498bfca077115ec6558334aa0cc5263432ee50f0bc471b778b04bc8bcca1";
export const GUEST_EMAIL = "123@123";
export const GUEST_PASSWORD_HASH = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92";

export function emptyProgress(userId: string): Progress {
  return {
    userId,
    completedLessons: [],
    xp: 0,
    streak: 0,
    lastStudyDate: null,
    daysActive: [],
    wordsLearned: 0,
    perfectScores: 0,
    unlockedAchievements: [],
    dailyXp: {},
  };
}

// Guarantee that the administrator and guest accounts always exist with their
// fixed credentials. Returns whether the bucket needs to be persisted.
export function ensureBuiltins(users: User[]): { users: User[]; added: boolean } {
  let added = false;
  const adminIdx = users.findIndex((u) => u.email === ADMIN_EMAIL);
  if (adminIdx === -1) {
    users.unshift({
      id: "admin",
      name: "管理员",
      email: ADMIN_EMAIL,
      passwordHash: ADMIN_PASSWORD_HASH,
      avatar: "👑",
      preferredLangs: ALL_LANGS,
      goal: "平台管理",
      createdAt: Date.now(),
      isAdmin: true,
    });
    added = true;
  } else {
    users[adminIdx] = { ...users[adminIdx], passwordHash: ADMIN_PASSWORD_HASH, isAdmin: true };
    if (!users[adminIdx].preferredLangs?.length) users[adminIdx].preferredLangs = ALL_LANGS;
  }

  const guestIdx = users.findIndex((u) => u.email === GUEST_EMAIL);
  if (guestIdx === -1) {
    users.unshift({
      id: "guest",
      name: "游客体验",
      email: GUEST_EMAIL,
      passwordHash: GUEST_PASSWORD_HASH,
      avatar: "🦊",
      preferredLangs: ALL_LANGS,
      goal: "体验探索",
      createdAt: Date.now(),
    });
    added = true;
  } else {
    users[guestIdx] = { ...users[guestIdx], passwordHash: GUEST_PASSWORD_HASH };
    if (!users[guestIdx].preferredLangs?.length) users[guestIdx].preferredLangs = ALL_LANGS;
  }

  return { users, added };
}

export function verifyUser(users: User[], email: string, passwordHash: string): User | null {
  const normalized = email.trim().toLowerCase();
  const found = users.find((u) => u.email.toLowerCase() === normalized);
  if (!found) return null;
  if (found.passwordHash !== passwordHash) return null;
  return found;
}

// 明文密码校验：同时兼容 SHA-256 摘要与旧版哈希。
export function verifyWithPassword(users: User[], email: string, password: string): User | null {
  return verifyUser(users, email, sha256Hex(password)) ?? verifyUser(users, email, hashPassword(password));
}

// A regular user may only edit their own profile — never role or ban flags.
export function mergeProfile(existing: User, incoming: unknown): User {
  if (!incoming || typeof incoming !== "object") return existing;
  const patch = incoming as Partial<User>;
  return {
    ...existing,
    name: typeof patch.name === "string" && patch.name.trim() ? patch.name.trim() : existing.name,
    avatar: typeof patch.avatar === "string" && patch.avatar ? patch.avatar : existing.avatar,
    goal: typeof patch.goal === "string" && patch.goal ? patch.goal : existing.goal,
    preferredLangs: Array.isArray(patch.preferredLangs)
      ? patch.preferredLangs.filter((l): l is string => typeof l === "string" && ALL_LANGS.includes(l))
      : existing.preferredLangs,
  };
}

export function isUserList(value: unknown): value is User[] {
  return Array.isArray(value);
}

export function uid(prefix = "u"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
