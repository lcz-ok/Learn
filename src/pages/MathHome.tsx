import { useEffect } from "react";
import { Link } from "react-router-dom";
import { MATH_STAGES, MATH_STATS } from "../data/math";
import { useApp } from "../context/AppContext";
import { FormulaCard } from "../components/math/MathText";
import { ProgressBar } from "../components/ui";

const LEVEL_ORDER = ["初中", "高中", "大学", "进阶"] as const;

export function MathHome() {
  const { user, progress, logout } = useApp();
  const completed = new Set(progress?.completedLessons ?? []);

  useEffect(() => {
    document.title = "MathVerse · 从初一到高等数学";
  }, []);

  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link to="/math" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-lg shadow-glow">
              π
            </div>
            <span className="text-lg font-extrabold">MathVerse</span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            <a href="#stages" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white">
              课程地图
            </a>
            <Link to="/math/lesson/adv-pi-70" className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-300 hover:bg-white/5 hover:text-white">
              算 π 70 位
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            {user ? (
              <>
                {user.isAdmin && (
                  <Link to="/math/admin/users" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-amber-200 hover:bg-white/5 sm:block">
                    用户管理
                  </Link>
                )}
                <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm sm:flex">
                  <span>{user.avatar}</span>
                  <span className="max-w-[7rem] truncate font-semibold">{user.name}</span>
                </span>
                <button onClick={logout} className="btn-ghost">退出</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-ghost">登录</Link>
                <Link to="/register" className="btn-primary">免费注册</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-16 text-center sm:pt-24">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-200">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
            初一 → 高等数学 · 完整 {MATH_STATS.lessons} 节 · 免费学习
          </div>
          <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
            数学不是天赋
            <br />
            <span className="bg-gradient-to-r from-amber-300 via-orange-300 to-amber-300 bg-clip-text text-transparent">
              是可以拆解的逻辑
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base text-slate-300 sm:text-lg">
            从初一的有理数一路走到高等数学的极限与积分，再用 Chudnovsky 算法亲手把 π 算到小数点后 70 位。
            每节课都有概念讲解、核心公式、例题步骤与随堂练习，学完就能用。
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/math/lesson/g7-numbers" className="btn bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-3 text-base text-white shadow-glow">
              从第一课开始 →
            </Link>
            <Link to="/math/lesson/adv-pi-70" className="btn-ghost px-6 py-3 text-base">看怎么算 π 70 位</Link>
          </div>

          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { value: MATH_STATS.stages, label: "学习阶段" },
              { value: MATH_STATS.lessons, label: "核心课程" },
              { value: `${MATH_STATS.formulas}+`, label: "公式卡片" },
              { value: `${MATH_STATS.exercises}+`, label: "随堂练习" },
            ].map((s) => (
              <div key={s.label} className="card p-4">
                <div className="text-2xl font-black text-amber-300">{s.value}</div>
                <div className="text-xs text-slate-400">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stages */}
      <section id="stages" className="border-t border-white/10 bg-white/[0.02] py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <h2 className="section-title">课程地图</h2>
            <p className="mt-2 text-slate-400">按年级与难度排列，可以按顺序学，也可以直接跳到需要的章节</p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {MATH_STAGES.map((stage) => {
              const done = stage.lessons.filter((l) => completed.has(l.id)).length;
              const pct = (done / stage.lessons.length) * 100;
              return (
                <Link
                  key={stage.id}
                  to={`/math/${stage.id}`}
                  className="card group relative overflow-hidden p-6 transition hover:-translate-y-1 hover:border-amber-400/30"
                >
                  <div className={`absolute inset-0 bg-gradient-to-br ${stage.gradient} opacity-0 transition group-hover:opacity-10`} />
                  <div className="relative">
                    <div className="mb-3 flex items-center justify-between">
                      <div className={`grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br ${stage.gradient} text-xl`}>
                        {stage.icon}
                      </div>
                      <span className="chip bg-white/5 text-xs text-slate-300">{stage.level}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-400">{stage.grade} · {stage.subtitle}</div>
                    <h3 className="mt-1 text-lg font-extrabold">{stage.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-400">{stage.description}</p>
                    <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                      <span>📘 {stage.lessons.length} 节课</span>
                      <span>{done > 0 ? `${done}/${stage.lessons.length}` : "未开始"}</span>
                    </div>
                    <div className="mt-2">
                      <ProgressBar value={pct} gradient="from-amber-500 to-orange-500" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Learning path */}
      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <h2 className="section-title">一条路走到高等数学</h2>
            <p className="mt-2 text-slate-400">每个阶段都建立在前一个阶段之上，不必跳步，也不会迷路</p>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-4">
            {LEVEL_ORDER.map((level, i) => {
              const stages = MATH_STAGES.filter((s) => s.level === level);
              return (
                <div key={level} className="card p-5">
                  <div className="mb-2 flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-amber-500/15 text-xs font-black text-amber-300">
                      {i + 1}
                    </span>
                    <span className="font-bold">{level}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {stages.map((s) => (
                      <Link key={s.id} to={`/math/${s.id}`} className="chip bg-white/5 text-xs text-slate-300 hover:bg-white/10">
                        {s.grade}
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pi feature */}
      <section className="px-4 pb-16">
        <div className="card relative mx-auto max-w-5xl overflow-hidden p-8 sm:p-10">
          <div className="absolute inset-0 bg-gradient-to-br from-fuchsia-600/15 via-transparent to-amber-500/15" />
          <div className="relative grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div>
              <div className="chip mb-4 bg-fuchsia-500/15 text-fuchsia-200">π 计算实验室</div>
              <h2 className="text-3xl font-black">亲手把 π 算到 70 位</h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                不用浮点数，不用计算器：Chudnovsky 公式每加一项就多锁定 14 位，
                六项之后就能把 π 写到小数点后 70 位。每一步的分子、分母、累加和与验收表都摆在页面上，可以逐行核对。
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link to="/math/lesson/adv-pi-chudnovsky" className="btn-ghost text-sm">先看公式怎么来</Link>
                <Link to="/math/lesson/adv-pi-70" className="btn bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white">
                  开始手算 70 位 →
                </Link>
              </div>
            </div>
            <div className="grid gap-3">
              <FormulaCard formula={{ name: "Chudnovsky", expr: "π = 426880√10005 / Σ (−1)^{k}(6k)!(13591409 + 545140134k) / ((3k)!(k!)^{3}640320^{3k})", note: "每项约 14 位，六项就是 70 位。" }} />
              <FormulaCard formula={{ name: "算出来的 70 位", expr: "3.1415926535897932384626433832795028841971693993751058209749445923078164", note: "与手算流水线逐位核对，全部一致。" }} />
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20">
        <div className="card relative mx-auto max-w-4xl overflow-hidden p-10 text-center">
          <div className="absolute inset-0 bg-gradient-to-br from-amber-600/15 via-transparent to-orange-500/15" />
          <div className="relative">
            <h2 className="text-3xl font-black">今天，先弄懂一个公式</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-300">登录后学习进度与 XP 会自动保存，换设备也能接着学。</p>
            <Link to={user ? "/math/lesson/g7-numbers" : "/register"} className="btn mt-8 bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-3.5 text-base text-white">
              {user ? "继续学习" : "免费注册，开始学习"}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-xs text-slate-500">
        <p>© MathVerse · 从初一到高等数学 · lczm.bbroot.com</p>
      </footer>
    </div>
  );
}
