import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { LANGUAGES } from "../data/languages";
import { MATH_STATS } from "../data/math";
import { ACTIVE_SITE } from "../lib/site";
import { cloudSendVerificationCode } from "../lib/cloudApi";
import type { LangCode } from "../data/types";

const IS_MATH = ACTIVE_SITE === "math";

// Guest demo-account credentials banner shown on login & register pages
function GuestBanner({ onUse }: { onUse?: (email: string, password: string) => void }) {
  return (
    <div className={`rounded-xl border p-4 ${IS_MATH ? "border-yellow-400/30 bg-yellow-500/10" : "border-brand-400/30 bg-brand-500/10"}`}>
      <div className={`flex items-center gap-2 text-sm font-bold ${IS_MATH ? "text-yellow-200" : "text-brand-200"}`}>
        <span>🦊</span> 游客体验账号
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-lg bg-ink-800/60 px-3 py-2">
          <div className="text-[10px] uppercase tracking-wide text-slate-500">账号</div>
          <div className="font-mono font-semibold">123@123</div>
        </div>
        <div className="rounded-lg bg-ink-800/60 px-3 py-2">
          <div className="text-[10px] uppercase tracking-wide text-slate-500">密码</div>
          <div className="font-mono font-semibold">123456</div>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-400">
        {IS_MATH ? "游客可浏览全部数学课程，登录后学习进度与 XP 会保存到云端。" : "游客可浏览 A1 小学课程，发帖、个性化路径等需注册账号解锁。"}
      </p>
      {onUse && (
        <button
          type="button"
          onClick={() => onUse("123@123", "123456")}
          className={`mt-3 w-full rounded-lg border px-3 py-2 text-sm font-semibold transition ${
            IS_MATH
              ? "border-yellow-400/40 bg-yellow-500/20 text-yellow-100 hover:bg-yellow-500/30"
              : "border-brand-400/40 bg-brand-500/20 text-brand-100 hover:bg-brand-500/30"
          }`}
        >
          一键填入并体验
        </button>
      )}
    </div>
  );
}

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <div
        className={`relative hidden flex-col justify-between overflow-hidden p-12 lg:flex ${
          IS_MATH
            ? "bg-gradient-to-br from-yellow-700 via-yellow-600 to-amber-600"
            : "bg-gradient-to-br from-brand-700 via-brand-600 to-accent-600"
        }`}
      >
        <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, white 1px, transparent 1px), radial-gradient(circle at 70% 60%, white 1px, transparent 1px)", backgroundSize: "40px 40px" }} />
        <Link to="/" className="relative flex items-center gap-2 text-2xl font-black">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/20 text-xl">{IS_MATH ? "π" : "🌐"}</span>
          {IS_MATH ? "MathVerse" : "LinguaVerse"}
        </Link>
        {IS_MATH ? (
          <div className="relative">
            <div className="text-5xl font-black leading-tight">把数学<br />拆成看得懂的步骤</div>
            <p className="mt-4 max-w-sm text-white/80">初一有理数到高等数学的极限与积分，公式、例题、练习一条龙。</p>
            <div className="mt-8 grid grid-cols-2 gap-3">
              {[
                { value: MATH_STATS.stages, label: "学习阶段" },
                { value: MATH_STATS.lessons, label: "核心课程" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
                  <div className="text-2xl font-black">{s.value}</div>
                  <div className="mt-1 text-xs font-semibold">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="text-5xl font-black leading-tight">让世界<br />听得见你</div>
            <p className="mt-4 max-w-sm text-white/80">在沉浸式的语境中学习英语、日语、韩语，每天都有看得见的进步。</p>
            <div className="mt-8 flex gap-3">
              {Object.values(LANGUAGES).map((l) => (
                <div key={l.code} className="rounded-xl bg-white/15 px-4 py-3 backdrop-blur">
                  <div className="text-2xl">{l.flag}</div>
                  <div className="mt-1 text-xs font-semibold">{l.name}</div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="relative text-sm text-white/70">
          {IS_MATH ? "从初一到高等数学，一节一节学透" : "已有数千名学员在这里开口说世界"}
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col justify-center px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2 text-lg font-black lg:hidden">
            <span className={`grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br ${IS_MATH ? "from-yellow-500 to-amber-500" : "from-brand-500 to-accent-500"}`}>
              {IS_MATH ? "π" : "🌐"}
            </span>
            {IS_MATH ? "MathVerse" : "LinguaVerse"}
          </Link>
          <h1 className="text-3xl font-black">{title}</h1>
          <p className="mt-2 text-slate-400">{subtitle}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await login(email, password, remember);
    if (!res.ok) {
      setError(res.error ?? "登录失败");
      return;
    }
    navigate(IS_MATH ? "/math" : "/app/dashboard");
  };

  return (
    <AuthShell
      title="欢迎回来"
      subtitle={IS_MATH ? "继续你的数学学习之旅" : "继续你的语言学习之旅"}
      footer={<>还没有账号？<Link to="/register" className={`font-semibold ${IS_MATH ? "text-yellow-300" : "text-brand-300"}`}>立即注册</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <GuestBanner onUse={(e, p) => { setEmail(e); setPassword(p); }} />
        {error && <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">{error}</div>}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">账号</label>
          <input className="input" type="text" placeholder="邮箱或用户名" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">密码</label>
          <input className="input" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        <label className="flex cursor-pointer select-none items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 rounded border-white/20 bg-ink-800 accent-brand-500"
          />
          保存密码（7 天免登录）
        </label>
        <button type="submit" className="btn-primary w-full py-3">登录</button>
        <p className="text-center text-xs text-slate-500">平台数据自动在云端加密保存，支持手机和电脑跨设备同步登录。</p>
      </form>
    </AuthShell>
  );
}

export function Register() {
  const { register } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [langs, setLangs] = useState<LangCode[]>(["en"]);
  const [goal, setGoal] = useState(IS_MATH ? "基础补差" : "日常交流");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const toggleLang = (code: LangCode) => {
    setLangs((prev) => (prev.includes(code) ? prev.filter((l) => l !== code) : [...prev, code]));
  };

  const sendCode = async () => {
    setError("");
    setNotice("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("请先填写正确的邮箱");
      return;
    }
    setSending(true);
    const res = await cloudSendVerificationCode(email.trim());
    setSending(false);
    if (!res.ok) {
      setError(res.error ?? "验证码发送失败");
      return;
    }
    setCooldown(60);
    setNotice("验证码已发送，请查收邮箱（包括垃圾邮件），10 分钟内有效。");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");
    if (password.length < 6) {
      setError("密码至少 6 位");
      return;
    }
    if (!/^\d{6}$/.test(code)) {
      setError("请输入 6 位邮箱验证码");
      return;
    }
    const res = await register({ name, email, password, code, preferredLangs: langs, goal });
    if (!res.ok) {
      setError(res.error ?? "注册失败");
      return;
    }
    navigate(IS_MATH ? "/math" : "/app/dashboard");
  };

  return (
    <AuthShell
      title="创建账号"
      subtitle={IS_MATH ? "免费开始，从初一学到高等数学" : "免费开始，开启沉浸式学习"}
      footer={<>已有账号？<Link to="/login" className={`font-semibold ${IS_MATH ? "text-yellow-300" : "text-brand-300"}`}>直接登录</Link></>}
    >
      <form onSubmit={submit} className="space-y-4">
        <GuestBanner />
        {notice && <div className="rounded-xl border border-yellow-400/30 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-100">{notice}</div>}
        {error && (
          <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            <div>{error}</div>
            {error.includes("已注册") && (
              <p className="mt-2 text-xs leading-relaxed text-rose-100/80">
                这个邮箱已在本站注册；另一个平台是独立账号，需要单独注册。
                <Link to="/login" className={`ml-1 font-semibold underline ${IS_MATH ? "text-yellow-200" : "text-brand-200"}`}>
                  去登录 →
                </Link>
              </p>
            )}
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">昵称</label>
          <input className="input" placeholder="你的昵称" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">邮箱</label>
          <input className="input" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">邮箱验证码</label>
          <div className="flex gap-2">
            <input
              className="input min-w-0 flex-1"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="6 位验证码"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              required
            />
            <button
              type="button"
              onClick={sendCode}
              disabled={sending || cooldown > 0}
              className={`shrink-0 rounded-xl border px-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                IS_MATH ? "border-yellow-400/40 text-yellow-200 hover:bg-yellow-500/10" : "border-brand-400/40 text-brand-200 hover:bg-brand-500/10"
              }`}
            >
              {sending ? "发送中…" : cooldown > 0 ? `${cooldown} 秒后重发` : "发送验证码"}
            </button>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">密码</label>
          <input className="input" type="password" placeholder="至少 6 位" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {!IS_MATH && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-300">想学习的语言（可多选）</label>
            <div className="grid grid-cols-3 gap-2">
              {Object.values(LANGUAGES).map((l) => {
                const active = langs.includes(l.code);
                return (
                  <button
                    type="button"
                    key={l.code}
                    onClick={() => toggleLang(l.code)}
                    className={`rounded-xl border px-3 py-3 text-center transition ${active ? "border-brand-400 bg-brand-500/20" : "border-white/10 bg-white/5 hover:bg-white/10"}`}
                  >
                    <div className="text-2xl">{l.flag}</div>
                    <div className="mt-1 text-xs font-semibold">{l.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div>
          <label className="mb-1.5 block text-sm font-semibold text-slate-300">学习目标</label>
          <select className="input" value={goal} onChange={(e) => setGoal(e.target.value)}>
            {(IS_MATH ? ["基础补差", "中考冲刺", "高考冲刺", "大学高数", "兴趣拓展"] : ["日常交流", "旅游出行", "职场提升", "考试留学", "追剧看番"]).map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn-primary w-full py-3">注册并开始学习</button>
      </form>
    </AuthShell>
  );
}
