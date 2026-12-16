import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { MATH_STAGES, getMathStage } from "../data/math";
import { useApp } from "../context/AppContext";
import { ProgressBar } from "../components/ui";

export function MathStagePage() {
  const { stageId = "" } = useParams();
  const stage = getMathStage(stageId);
  const { progress } = useApp();

  useEffect(() => {
    if (stage) document.title = `${stage.grade} · ${stage.title} | MathVerse`;
  }, [stage]);

  if (!stage) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="mb-3 text-5xl">🧭</div>
        <p className="text-slate-400">找不到这个学习阶段</p>
        <Link to="/math" className="btn-soft mt-4">返回数学专区</Link>
      </div>
    );
  }

  const completed = new Set(progress?.completedLessons ?? []);
  const done = stage.lessons.filter((l) => completed.has(l.id)).length;
  const pct = (done / stage.lessons.length) * 100;
  const index = MATH_STAGES.findIndex((s) => s.id === stage.id);
  const prev = MATH_STAGES[index - 1];
  const next = MATH_STAGES[index + 1];

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4">
          <Link to="/math" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-lg shadow-glow">
              π
            </div>
            <span className="text-lg font-extrabold">MathVerse</span>
          </Link>
          <Link to="/math" className="text-sm font-semibold text-slate-300 hover:text-white">
            课程地图
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link to="/math" className="text-sm text-slate-400 hover:text-white">← 返回课程地图</Link>

        <div className={`mt-5 overflow-hidden rounded-2xl bg-gradient-to-br ${stage.gradient} p-[1px]`}>
          <div className="rounded-2xl bg-ink-900/90 p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-white/10 text-2xl">{stage.icon}</span>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {stage.grade} · {stage.subtitle} · {stage.level}
                    </div>
                    <h1 className="text-2xl font-black sm:text-3xl">{stage.title}</h1>
                  </div>
                </div>
                <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-300">{stage.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {stage.tags.map((t) => (
                    <span key={t} className="chip bg-white/5 text-xs text-slate-300">{t}</span>
                  ))}
                </div>
              </div>
              <div className="w-full rounded-xl border border-white/10 bg-white/5 p-4 sm:w-48">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">本阶段进度</span>
                  <span className="text-lg font-black text-emerald-300">{Math.round(pct)}%</span>
                </div>
                <ProgressBar value={pct} className="mt-2" gradient="from-emerald-500 to-cyan-500" />
                <div className="mt-2 text-xs text-slate-400">{done} / {stage.lessons.length} 节已完成</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          {stage.lessons.map((lesson, i) => {
            const isDone = completed.has(lesson.id);
            return (
              <Link
                key={lesson.id}
                to={`/math/lesson/${lesson.id}`}
                className="card group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-emerald-400/30 sm:p-5"
              >
                <div
                  className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-black ${
                    isDone ? "bg-emerald-500/20 text-emerald-300" : "bg-white/5 text-slate-400"
                  }`}
                >
                  {isDone ? "✓" : String(i + 1).padStart(2, "0")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-extrabold">{lesson.title}</h2>
                    <span className="text-xs text-slate-500">{lesson.subtitle}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-sm text-slate-400">{lesson.description}</p>
                  <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-500">
                    <span>⏱ {lesson.minutes} 分钟</span>
                    <span>✨ {lesson.xp} XP</span>
                    <span>🧮 {lesson.formulas.length} 个公式</span>
                    <span>✏️ {lesson.exercises.length} 道练习</span>
                  </div>
                </div>
                <span className="hidden shrink-0 text-slate-500 transition group-hover:translate-x-1 group-hover:text-emerald-300 sm:block">→</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-between gap-3">
          {prev ? (
            <Link to={`/math/${prev.id}`} className="btn-ghost text-sm">← {prev.grade}</Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={`/math/${next.id}`} className="btn-ghost text-sm">{next.grade} →</Link>
          ) : (
            <span />
          )}
        </div>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        <p>MathVerse · 课程地图</p>
      </footer>
    </div>
  );
}
