import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { LangCode, UserStats } from "../data/types";
import { ACHIEVEMENTS } from "../data/achievements";
import { ALL_LANG_CODES } from "../data/languages";
import { COURSES } from "../data/courses";
import { load, save, remove, STORAGE_KEYS, hashPassword, passwordCredential, uid, setCloudSyncReady, verifyPassword } from "../lib/storage";
import { cloudLogin, cloudRegister, cloudPullAll, clearCloudCredentials, loadCloudCredentials, setCloudCredentials } from "../lib/cloudApi";
import type { CloudCredentials } from "../lib/cloudApi";
import { buildPersonalizedPath } from "../lib/recommend";
import type { LearningPath } from "../lib/recommend";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  avatar: string;
  preferredLangs: LangCode[];
  goal: string;
  createdAt: number;
  isAdmin?: boolean;
  banned?: boolean;
}

// Built-in administrator account (auto-seeded on first load).
// 只保存密码的 SHA-256 摘要，仓库里不再出现明文密码。
const ADMIN_EMAIL = "lczdyx2026@163.com";
const ADMIN_PASSWORD_DIGEST = "df59498bfca077115ec6558334aa0cc5263432ee50f0bc471b778b04bc8bcca1";

function makeAdmin(): User {
  return {
    id: "admin",
    name: "管理员",
    email: ADMIN_EMAIL,
    passwordHash: ADMIN_PASSWORD_DIGEST,
    avatar: "👑",
    preferredLangs: ALL_LANG_CODES,
    goal: "平台管理",
    createdAt: Date.now(),
    isAdmin: true,
  };
}

// Ensure the admin account always exists in the user list.
// Preserves editable profile fields (name/avatar/goal/preferredLangs) the admin
// may have changed, but always re-asserts the fixed password & admin flag.
function ensureAdmin(list: User[]): User[] {
  const existing = list.find((u) => u.email === ADMIN_EMAIL);
  if (!existing) return [makeAdmin(), ...list];
  return list.map((u) =>
    u.email === ADMIN_EMAIL
      ? {
          ...u,
          passwordHash: ADMIN_PASSWORD_DIGEST,
          isAdmin: true,
          // guarantee the three languages remain available to admin
          preferredLangs: u.preferredLangs?.length ? u.preferredLangs : ALL_LANG_CODES,
        }
      : u
  );
}

// Built-in guest demo account (auto-seeded on first load)
const GUEST_EMAIL = "123@123";
const GUEST_PASSWORD_DIGEST = "8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92";

function makeGuest(): User {
  return {
    id: "guest",
    name: "游客体验",
    email: GUEST_EMAIL,
    passwordHash: GUEST_PASSWORD_DIGEST,
    avatar: "🦊",
    preferredLangs: ALL_LANG_CODES,
    goal: "体验探索",
    createdAt: Date.now(),
  };
}

// Ensure the guest account always exists and keeps its fixed password.
// Preserves editable profile fields the guest may have changed.
function ensureGuest(list: User[]): User[] {
  const existing = list.find((u) => u.email === GUEST_EMAIL);
  if (!existing) return [makeGuest(), ...list];
  return list.map((u) =>
    u.email === GUEST_EMAIL
      ? {
          ...u,
          passwordHash: GUEST_PASSWORD_DIGEST,
          preferredLangs: u.preferredLangs?.length ? u.preferredLangs : ALL_LANG_CODES,
        }
      : u
  );
}

// Seed all built-in accounts (admin + guest) into the user list
function ensureBuiltinAccounts(list: User[]): User[] {
  return ensureGuest(ensureAdmin(list));
}

export interface Progress {
  userId: string;
  completedLessons: string[]; // lesson ids
  xp: number;
  streak: number;
  lastStudyDate: string | null; // YYYY-MM-DD
  daysActive: string[];
  wordsLearned: number;
  perfectScores: number;
  unlockedAchievements: string[];
  dailyXp: Record<string, number>; // date -> xp
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  code: string;
}

interface AppContextValue {
  user: User | null;
  users: User[];
  progress: Progress | null;
  allProgress: Record<string, Progress>;
  register: (data: RegisterData & { preferredLangs: LangCode[]; goal: string }) => Promise<{ ok: boolean; error?: string }>;
  login: (email: string, password: string, remember?: boolean) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  updateUser: (patch: Partial<User>) => void;
  deleteAccount: () => { ok: boolean; error?: string };
  // admin user management
  adminBanUser: (targetId: string) => { ok: boolean; error?: string };
  adminUnbanUser: (targetId: string) => { ok: boolean; error?: string };
  adminDeleteUser: (targetId: string) => { ok: boolean; error?: string };
  completeLesson: (lessonId: string, earnedXp: number, perfect: boolean, words: number) => string[]; // returns newly unlocked achievement ids
  stats: UserStats;
  learningPath: LearningPath;
  unlockedAchievements: { id: string; name: string; description: string; icon: string }[];
}

const AppContext = createContext<AppContextValue | null>(null);

// Avatar options available for users to pick in their profile
export const AVATARS = ["🐱", "🐼", "🦊", "🐧", "🦉", "🐰", "🐯", "🦁", "🐨", "🐸", "🐻", "🐹", "🦄", "🐲", "🦋"];

// 7-day auto-login duration
const REMEMBER_DAYS = 7;
const REMEMBER_MS = REMEMBER_DAYS * 86400000;

interface RememberEntry {
  userId: string;
  expiresAt: number;
}

function readRemember(): RememberEntry | null {
  const entry = load<RememberEntry | null>(STORAGE_KEYS.remember, null);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    remove(STORAGE_KEYS.remember);
    return null;
  }
  return entry;
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function dateDiffDays(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function emptyProgress(userId: string): Progress {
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

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => ensureBuiltinAccounts(load(STORAGE_KEYS.users, [])));
  const [userId, setUserId] = useState<string | null>(() => {
    // 1) explicit current session first
    const current = load<string | null>(STORAGE_KEYS.currentUser, null);
    if (current) return current;
    // 2) otherwise try 7-day "保存密码" auto-login
    const remember = readRemember();
    return remember ? remember.userId : null;
  });
  const [allProgress, setAllProgress] = useState<Record<string, Progress>>(() => {
    const existing = load<Record<string, Progress>>(STORAGE_KEYS.progress, {});
    // seed empty progress for built-in accounts if missing
    if (!existing["admin"]) existing["admin"] = emptyProgress("admin");
    if (!existing["guest"]) existing["guest"] = emptyProgress("guest");
    return existing;
  });

  // 云端凭据（登录后写入，刷新页面后自动恢复）
  const [sessionAuth, setSessionAuth] = useState<CloudCredentials | null>(() => loadCloudCredentials());

  // persist
  useEffect(() => save(STORAGE_KEYS.users, users), [users]);
  useEffect(() => save(STORAGE_KEYS.currentUser, userId), [userId]);
  useEffect(() => save(STORAGE_KEYS.progress, allProgress), [allProgress]);

  // localStorage 先渲染；登录后才允许云端同步，避免匿名拉取他人的账号数据。
  // 普通用户只拿自己的用户+进度，管理员拿到全量快照。每 30 秒同步一次。
  useEffect(() => {
    if (!sessionAuth) {
      setCloudSyncReady(false);
      return;
    }
    let cancelled = false;
    let syncing = false;

    const sync = async () => {
      if (syncing) return;
      syncing = true;
      const remote = await cloudPullAll();
      syncing = false;
      if (cancelled) return;
      if (!remote) {
        setCloudSyncReady(false);
        return;
      }

      // 账号被管理员封禁：立即退出，并清除云端凭据
      if (remote.me.banned) {
        clearCloudCredentials();
        setSessionAuth(null);
        setUserId(null);
        remove(STORAGE_KEYS.currentUser);
        remove(STORAGE_KEYS.remember);
        return;
      }

      const remoteUsers = remote.users;
      const remoteAllProgress = remote.progress;
      if (remoteUsers && remoteAllProgress) {
        // 管理员：服务端快照为准
        const nextUsers = ensureBuiltinAccounts(remoteUsers);
        setUsers((prev) => (JSON.stringify(prev) === JSON.stringify(nextUsers) ? prev : nextUsers));
        const nextProgress: Record<string, Progress> = { ...remoteAllProgress };
        if (!nextProgress["admin"]) nextProgress["admin"] = emptyProgress("admin");
        if (!nextProgress["guest"]) nextProgress["guest"] = emptyProgress("guest");
        setAllProgress((prev) => (JSON.stringify(prev) === JSON.stringify(nextProgress) ? prev : nextProgress));
      } else {
        // 普通用户：只合并自己的记录
        const remoteUser = remote.me;
        const remoteProgress = remote.myProgress;
        setUsers((prev) => {
          const next = ensureBuiltinAccounts([...prev.filter((u) => u.id !== remoteUser.id), remoteUser]);
          return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
        });
        setAllProgress((prev) => {
          const next = {
            ...prev,
            [remoteUser.id]: { ...(prev[remoteUser.id] ?? emptyProgress(remoteUser.id)), ...remoteProgress },
          };
          return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
        });
      }

      setCloudSyncReady(true);
    };

    void sync();
    const timer = window.setInterval(sync, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      setCloudSyncReady(false);
    };
  }, [sessionAuth]);

  const user = useMemo(() => users.find((u) => u.id === userId) ?? null, [users, userId]);
  const progress = useMemo(() => (userId ? allProgress[userId] ?? null : null), [allProgress, userId]);

  const register: AppContextValue["register"] = async (data) => {
    const email = data.email.trim().toLowerCase();
    if (!email || !data.password || !data.name.trim()) {
      return { ok: false, error: "请完整填写信息" };
    }
    if (users.some((u) => u.email === email)) {
      return { ok: false, error: "该邮箱已在本站注册" };
    }

    // 账号必须在云端创建，否则换设备后无法登录；服务器不可用时退回本地注册。
    const res = await cloudRegister({
      name: data.name.trim(),
      email,
      password: data.password,
      code: data.code,
      preferredLangs: data.preferredLangs,
      goal: data.goal,
    });

    let newUser: User;
    let newProgress: Progress;
    if (res.ok && res.session) {
      newUser = res.session.me;
      newProgress = res.session.myProgress;
      setUsers((prev) => ensureBuiltinAccounts([...prev.filter((u) => u.id !== newUser.id), newUser]));
    } else {
      if (!res.offline) return { ok: false, error: res.error ?? "注册失败" };
      newUser = {
        id: uid("u"),
        name: data.name.trim(),
        email,
        passwordHash: hashPassword(data.password),
        avatar: AVATARS[users.length % AVATARS.length],
        preferredLangs: data.preferredLangs.length ? data.preferredLangs : ["en"],
        goal: data.goal || "日常交流",
        createdAt: Date.now(),
      };
      newProgress = emptyProgress(newUser.id);
      setUsers((prev) => [...prev, newUser]);
    }

    setAllProgress((prev) => ({ ...prev, [newUser.id]: newProgress }));
    const creds = { email, auth: passwordCredential(newUser.passwordHash, data.password) };
    setCloudCredentials(creds);
    setSessionAuth(creds);
    setUserId(newUser.id);
    return { ok: true };
  };

  const login: AppContextValue["login"] = async (email, password, remember = false) => {
    const normalized = email.trim().toLowerCase();
    const local = users.find((u) => u.email === normalized);
    let target: User | null = null;

    if (local && verifyPassword(local.passwordHash, password)) {
      if (local.banned) return { ok: false, error: "该账号已被封禁，请联系管理员" };
      target = local;
    } else {
      // 本机没有该账号（新设备）或本地记录过期时，交给服务器验证
      const res = await cloudLogin(normalized, password);
      if (!res.ok || !res.session) {
        if (local) return { ok: false, error: "密码错误" };
        return { ok: false, error: res.offline ? "用户不存在或网络不可用" : res.error ?? "登录失败" };
      }
      const session = res.session;
      target = session.me;
      setUsers((prev) => ensureBuiltinAccounts(session.users ?? [...prev.filter((u) => u.id !== session.me.id), session.me]));
      setAllProgress((prev) =>
        session.users && session.progress
          ? session.progress
          : { ...prev, [session.me.id]: { ...(prev[session.me.id] ?? emptyProgress(session.me.id)), ...session.myProgress } }
      );
    }

    if (!target) return { ok: false, error: "登录失败" };
    const signedIn = target;
    const creds = { email: signedIn.email, auth: passwordCredential(signedIn.passwordHash, password) };
    setCloudCredentials(creds);
    setSessionAuth(creds);
    setUserId(signedIn.id);
    if (remember) {
      save(STORAGE_KEYS.remember, { userId: signedIn.id, expiresAt: Date.now() + REMEMBER_MS });
    } else {
      remove(STORAGE_KEYS.remember);
    }
    return { ok: true };
  };

  const logout = () => {
    setUserId(null);
    clearCloudCredentials();
    setSessionAuth(null);
    remove(STORAGE_KEYS.currentUser);
    remove(STORAGE_KEYS.remember);
  };

  // Remove a user account entirely (shared by self-delete & admin-delete)
  function purgeUser(targetId: string) {
    setUsers((prev) => prev.filter((u) => u.id !== targetId));
    setAllProgress((prev) => {
      const next = { ...prev };
      delete next[targetId];
      return next;
    });
    // remove their community posts from localStorage (keep seed posts)
    const remaining = load<{ authorId: string }[]>(STORAGE_KEYS.posts, []).filter((p) => p.authorId !== targetId);
    save(STORAGE_KEYS.posts, remaining);
  }

  const deleteAccount: AppContextValue["deleteAccount"] = () => {
    if (!user) return { ok: false, error: "未登录" };
    if (user.isAdmin) return { ok: false, error: "管理员账号不可注销" };
    if (user.id === "guest") return { ok: false, error: "游客体验账号不可注销" };
    purgeUser(user.id);
    setUserId(null);
    remove(STORAGE_KEYS.currentUser);
    remove(STORAGE_KEYS.remember);
    return { ok: true };
  };

  // ===== Admin user management =====
  const adminBanUser: AppContextValue["adminBanUser"] = (targetId) => {
    if (!user?.isAdmin) return { ok: false, error: "无权限" };
    const target = users.find((u) => u.id === targetId);
    if (!target) return { ok: false, error: "用户不存在" };
    if (target.isAdmin) return { ok: false, error: "不能封禁管理员" };
    if (target.id === "guest") return { ok: false, error: "不能封禁游客账号" };
    setUsers((prev) => prev.map((u) => (u.id === targetId ? { ...u, banned: true } : u)));
    return { ok: true };
  };

  const adminUnbanUser: AppContextValue["adminUnbanUser"] = (targetId) => {
    if (!user?.isAdmin) return { ok: false, error: "无权限" };
    setUsers((prev) => prev.map((u) => (u.id === targetId ? { ...u, banned: false } : u)));
    return { ok: true };
  };

  const adminDeleteUser: AppContextValue["adminDeleteUser"] = (targetId) => {
    if (!user?.isAdmin) return { ok: false, error: "无权限" };
    const target = users.find((u) => u.id === targetId);
    if (!target) return { ok: false, error: "用户不存在" };
    if (target.isAdmin) return { ok: false, error: "不能删除管理员账号" };
    if (target.id === "guest") return { ok: false, error: "不能删除游客账号" };
    purgeUser(targetId);
    // if admin deleted their own session (not possible since admin blocked), log out
    if (userId === targetId) {
      setUserId(null);
      remove(STORAGE_KEYS.currentUser);
      remove(STORAGE_KEYS.remember);
    }
    return { ok: true };
  };

  const updateUser: AppContextValue["updateUser"] = (patch) => {
    if (!user) return;
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, ...patch } : u)));
  };

  const completeLesson: AppContextValue["completeLesson"] = (lessonId, earnedXp, perfect, words) => {
    if (!user || !progress) return [];
    const today = todayStr();
    let streak = progress.streak;
    if (progress.lastStudyDate) {
      const diff = dateDiffDays(progress.lastStudyDate, today);
      if (diff === 1) streak += 1;
      else if (diff > 1) streak = 1;
      // same day -> streak unchanged
    } else {
      streak = 1;
    }
    const daysActive = progress.daysActive.includes(today) ? progress.daysActive : [...progress.daysActive, today];
    const completedLessons = progress.completedLessons.includes(lessonId)
      ? progress.completedLessons
      : [...progress.completedLessons, lessonId];
    const dailyXp = { ...progress.dailyXp, [today]: (progress.dailyXp[today] ?? 0) + earnedXp };

    const newProgress: Progress = {
      ...progress,
      completedLessons,
      xp: progress.xp + earnedXp,
      streak,
      lastStudyDate: today,
      daysActive,
      wordsLearned: progress.wordsLearned + words,
      perfectScores: progress.perfectScores + (perfect ? 1 : 0),
      dailyXp,
    };

    // evaluate achievements
    const languagesStudied = new Set(
      completedLessons
        .map((id) => COURSES.find((c) => c.lessons.some((l) => l.id === id))?.lang)
        .filter(Boolean)
    ).size;
    const stats: UserStats = {
      totalXp: newProgress.xp,
      streak: newProgress.streak,
      lessonsCompleted: newProgress.completedLessons.length,
      wordsLearned: newProgress.wordsLearned,
      perfectScores: newProgress.perfectScores,
      daysActive: newProgress.daysActive.length,
      languagesStudied,
    };
    const newlyUnlocked: string[] = [];
    for (const a of ACHIEVEMENTS) {
      if (!newProgress.unlockedAchievements.includes(a.id) && a.check(stats)) {
        newlyUnlocked.push(a.id);
      }
    }
    newProgress.unlockedAchievements = [...newProgress.unlockedAchievements, ...newlyUnlocked];

    setAllProgress((prev) => ({ ...prev, [user.id]: newProgress }));
    return newlyUnlocked;
  };

  const stats: UserStats = useMemo(() => {
    if (!progress) {
      return { totalXp: 0, streak: 0, lessonsCompleted: 0, wordsLearned: 0, perfectScores: 0, daysActive: 0, languagesStudied: 0 };
    }
    const languagesStudied = new Set(
      progress.completedLessons
        .map((id) => COURSES.find((c) => c.lessons.some((l) => l.id === id))?.lang)
        .filter(Boolean)
    ).size;
    return {
      totalXp: progress.xp,
      streak: progress.streak,
      lessonsCompleted: progress.completedLessons.length,
      wordsLearned: progress.wordsLearned,
      perfectScores: progress.perfectScores,
      daysActive: progress.daysActive.length,
      languagesStudied,
    };
  }, [progress]);

  const learningPath = useMemo<LearningPath>(() => {
    if (!user || !progress) {
      return { title: "开始你的语言之旅", description: "注册后即可获得专属学习路径。", steps: [] };
    }
    return buildPersonalizedPath(user.preferredLangs, progress.completedLessons, stats);
  }, [user, progress, stats]);

  const unlockedAchievements = useMemo(() => {
    if (!progress) return [];
    return ACHIEVEMENTS.filter((a) => progress.unlockedAchievements.includes(a.id)).map((a) => ({
      id: a.id,
      name: a.name,
      description: a.description,
      icon: a.icon,
    }));
  }, [progress]);

  const value: AppContextValue = {
    user,
    users,
    progress,
    allProgress,
    register,
    login,
    logout,
    updateUser,
    deleteAccount,
    adminBanUser,
    adminUnbanUser,
    adminDeleteUser,
    completeLesson,
    stats,
    learningPath,
    unlockedAchievements,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
