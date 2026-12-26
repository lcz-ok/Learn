import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ALL_MATH_LESSONS, getMathLesson } from "../data/math";
import type { MathExercise } from "../data/math";
import { useApp } from "../context/AppContext";
import { FormulaCard, MathText } from "../components/math/MathText";

export function MathLessonPage() {
  const { lessonId = "" } = useParams();
  const found = getMathLesson(lessonId);
  const { user, progress, completeLesson } = useApp();

  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  // 切换课程时重置答题状态
  useEffect(() => {
    setAnswers({});
    setSubmitted(false);
    setFinished(false);
    setEarnedXp(0);
  }, [lessonId]);

  const lessonTitle = found?.lesson.title;
  useEffect(() => {
    if (lessonTitle) document.title = `${lessonTitle} | MathVerse`;
  }, [lessonTitle]);

  if (!found) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
        <div className="mb-3 text-5xl">🤔</div>
        <p className="text-slate-400">找不到这节课</p>
        <Link to="/math" className="btn-soft mt-4">返回数学专区</Link>
      </div>
    );
  }

  const { stage, lesson } = found;
  const alreadyCompleted = progress?.completedLessons.includes(lesson.id) ?? false;
  const index = ALL_MATH_LESSONS.findIndex((x) => x.lesson.id === lesson.id);
  const prev = ALL_MATH_LESSONS[index - 1];
  const next = ALL_MATH_LESSONS[index + 1];

  const total = lesson.exercises.length;
  const answeredCount = Object.keys(answers).length;
  const correctCount = lesson.exercises.reduce(
    (n, ex, i) => (answers[i] === ex.answer ? n + 1 : n),
    0
  );

  const handleSubmit = () => {
    if (answeredCount < total) return;
    setSubmitted(true);
  };

  const handleFinish = () => {
    const ratio = total > 0 ? correctCount / total : 1;
    const xp = alreadyCompleted
      ? Math.round(lesson.xp * 0.3)
      : Math.round(lesson.xp * (0.6 + ratio * 0.4));
    if (user) completeLesson(lesson.id, xp, ratio >= 1, 0);
    setEarnedXp(xp);
    setFinished(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
    setFinished(false);
  };

  const optionClass = (ex: MathExercise, qi: number, oi: number) => {
    const picked = answers[qi] === oi;
    const isRight = ex.answer === oi;
    if (submitted) {
      if (isRight) return "border-emerald-400/60 bg-emerald-500/15 text-emerald-100";
      if (picked) return "border-rose-400/60 bg-rose-500/15 text-rose-100";
      return "border-white/10 bg-white/[0.02] text-slate-400";
    }
    if (picked) return "border-amber-400/60 bg-amber-500/15 text-white";
    return "border-white/10 bg-white/5 text-slate-200 hover:border-amber-400/30 hover:bg-white/10";
  };

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-ink-900/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <Link to="/math" className="flex items-center gap-2">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-lg shadow-glow">
              π
            </div>
            <span className="text-lg font-extrabold">MathVerse</span>
          </Link>
          <Link to={`/math/${stage.id}`} className="text-sm font-semibold text-slate-300 hover:text-white">
            {stage.grade} 目录
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link to={`/math/${stage.id}`} className="text-sm text-slate-400 hover:text-white">
          ← {stage.grade} · {stage.title}
        </Link>

        {/* Lesson header */}
        <div className="mt-4">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className={`chip bg-gradient-to-r ${stage.gradient} text-white`}>{stage.grade}</span>
            <span>{lesson.subtitle}</span>
            {alreadyCompleted && <span className="chip bg-emerald-500/15 text-emerald-300">✓ 已学完</span>}
          </div>
          <h1 className="mt-3 text-3xl font-black tracking-tight">{lesson.title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-400">{lesson.description}</p>
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
            <span>⏱ 约 {lesson.minutes} 分钟</span>
            <span>✨ {lesson.xp} XP</span>
            <span>🧮 {lesson.formulas.length} 个公式</span>
            <span>✏️ {total} 道练习</span>
          </div>
        </div>

        {finished && (
          <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-lg font-black text-emerald-200">
                  {total > 0 && correctCount === total ? "全部答对，太稳了！" : "本节完成！"}
                </div>
                <p className="mt-1 text-sm text-emerald-100/80">
                  {user
                    ? `答对 ${correctCount}/${total} 题，获得 ${earnedXp} XP，进度已保存。`
                    : `答对 ${correctCount}/${total} 题。登录后可保存进度与 XP。`}
                </p>
              </div>
              <div className="flex gap-2">
                {!user && <Link to="/register" className="btn-primary text-sm">注册保存进度</Link>}
                <button onClick={retry} className="btn-ghost text-sm">再练一次</button>
              </div>
            </div>
          </div>
        )}

        {/* Concepts */}
        <section className="mt-8 space-y-4">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <span className="text-amber-300">01</span> 概念讲解
          </h2>
          {lesson.concepts.map((c, i) => (
            <div key={i} className="card p-5">
              <h3 className="text-base font-bold text-amber-200">{c.heading}</h3>
              <div className="mt-2 space-y-2 text-sm leading-7 text-slate-300">
                {c.body.map((p, j) => (
                  <p key={j}>
                    <MathText text={p} />
                  </p>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Formulas */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <span className="text-amber-300">02</span> 核心公式
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {lesson.formulas.map((f, i) => (
              <FormulaCard key={i} formula={f} />
            ))}
          </div>
        </section>

        {/* Example */}
        <section className="mt-10">
          <h2 className="flex items-center gap-2 text-xl font-extrabold">
            <span className="text-amber-300">03</span> 例题精讲
          </h2>
          <div className="card mt-4 p-5">
            <div className="rounded-xl bg-white/5 px-4 py-3 text-sm font-semibold leading-relaxed text-slate-100">
              <MathText text={lesson.example.problem} />
            </div>
            <ol className="mt-4 space-y-2">
              {lesson.example.steps.map((s, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-slate-300">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber-500/15 text-[11px] font-black text-amber-300">
                    {i + 1}
                  </span>
                  <span><MathText text={s} /></span>
                </li>
              ))}
            </ol>
            <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3">
              <span className="text-xs font-bold uppercase tracking-wide text-amber-300">答案</span>
              <div className="mt-1 font-mono text-sm font-bold text-amber-100">
                <MathText text={lesson.example.answer} />
              </div>
            </div>
            {lesson.example.tip && (
              <p className="mt-3 text-xs leading-relaxed text-slate-400">
                💡 <MathText text={lesson.example.tip} />
              </p>
            )}
          </div>
        </section>

        {/* Lab：硬核手算推演 */}
        {lesson.lab && lesson.lab.length > 0 && (
          <section className="mt-10">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <span className="text-amber-300">04</span> 手算推演
            </h2>
            <div className="mt-4 space-y-4">
              {lesson.lab.map((block, bi) => (
                <div key={bi} className="card p-5">
                  <h3 className="text-base font-bold text-amber-200">
                    <MathText text={block.heading} />
                  </h3>
                  {block.body && block.body.length > 0 && (
                    <div className="mt-2 space-y-2 text-sm leading-7 text-slate-300">
                      {block.body.map((p, j) => (
                        <p key={j}>
                          <MathText text={p} />
                        </p>
                      ))}
                    </div>
                  )}
                  {block.bullets && block.bullets.length > 0 && (
                    <ul className="mt-3 space-y-1.5 text-sm leading-relaxed text-slate-300">
                      {block.bullets.map((b, j) => (
                        <li key={j} className="flex gap-2">
                          <span className="mt-0.5 text-amber-300">·</span>
                          <span><MathText text={b} /></span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {block.table && (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-white/10">
                      {block.table.caption && (
                        <div className="border-b border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-slate-300">
                          {block.table.caption}
                        </div>
                      )}
                      <table className="w-full min-w-fit text-left text-xs">
                        <thead>
                          <tr className="bg-white/[0.03] text-slate-300">
                            {block.table.head.map((h, hi) => (
                              <th key={hi} className="whitespace-nowrap px-3 py-2 font-bold">
                                <MathText text={h} />
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {block.table.rows.map((row, ri) => (
                            <tr key={ri} className="border-t border-white/5 text-slate-300">
                              {row.map((cell, ci) => (
                                <td key={ci} className="whitespace-nowrap px-3 py-2 font-mono">
                                  <MathText text={cell} />
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {block.table.note && (
                        <div className="border-t border-white/10 px-4 py-2 text-[11px] leading-relaxed text-slate-400">
                          <MathText text={block.table.note} />
                        </div>
                      )}
                    </div>
                  )}
                  {block.code && (
                    <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-black/40">
                      {block.code.title && (
                        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] font-semibold text-slate-400">
                          <span>{block.code.title}</span>
                          <span className="uppercase tracking-wide">{block.code.lang}</span>
                        </div>
                      )}
                      <pre className="overflow-x-auto px-4 py-3 text-[11px] leading-relaxed text-amber-100 sm:text-xs">
                        <code>{block.code.content}</code>
                      </pre>
                    </div>
                  )}
                  {block.callout && (
                    <div className="mt-3 rounded-xl border border-amber-400/20 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-100">
                      <MathText text={block.callout} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Exercises */}
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-xl font-extrabold">
              <span className="text-amber-300">{lesson.lab && lesson.lab.length > 0 ? "05" : "04"}</span> 随堂练习
            </h2>
            <span className="text-xs text-slate-400">{answeredCount}/{total} 已作答</span>
          </div>

          <div className="mt-4 space-y-4">
            {lesson.exercises.map((ex, qi) => {
              const picked = answers[qi];
              const correct = picked === ex.answer;
              return (
                <div key={qi} className="card p-5">
                  <div className="flex items-start gap-2 text-sm font-semibold leading-relaxed">
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-white/5 text-xs font-black text-slate-300">
                      {qi + 1}
                    </span>
                    <span><MathText text={ex.question} /></span>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {ex.options.map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        disabled={submitted}
                        onClick={() => setAnswers((a) => ({ ...a, [qi]: oi }))}
                        className={`rounded-xl border px-4 py-2.5 text-left text-sm transition disabled:cursor-default ${optionClass(ex, qi, oi)}`}
                      >
                        <span className="mr-2 font-mono text-xs opacity-70">{"ABCD"[oi]}</span>
                        <MathText text={opt} />
                      </button>
                    ))}
                  </div>
                  {submitted && (
                    <div className={`mt-3 rounded-xl px-4 py-3 text-xs leading-relaxed ${correct ? "bg-emerald-500/10 text-emerald-100" : "bg-rose-500/10 text-rose-100"}`}>
                      <span className="font-bold">{correct ? "✓ 回答正确。" : `✗ 正确答案是 ${"ABCD"[ex.answer]}。`}</span>
                      <MathText text={ex.explanation} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {!submitted ? (
              <>
                <button
                  onClick={handleSubmit}
                  disabled={answeredCount < total}
                  className="btn bg-gradient-to-r from-amber-500 to-orange-500 px-6 text-white"
                >
                  提交答案
                </button>
                <span className="text-xs text-slate-500">
                  {answeredCount < total ? `还有 ${total - answeredCount} 题未作答` : "提交后即可查看解析"}
                </span>
              </>
            ) : !finished ? (
              <>
                <button onClick={handleFinish} className="btn bg-gradient-to-r from-amber-500 to-orange-500 px-6 text-white">
                  完成本节 +{lesson.xp} XP
                </button>
                <button onClick={retry} className="btn-ghost">重新作答</button>
                <span className="text-xs text-slate-400">答对 {correctCount}/{total} 题</span>
              </>
            ) : (
              <span className="text-sm font-semibold text-emerald-300">✓ 本节已完成，继续下一节吧。</span>
            )}
          </div>
        </section>

        {/* Navigation */}
        <div className="mt-12 flex items-center justify-between gap-3 border-t border-white/10 pt-6">
          {prev ? (
            <Link to={`/math/lesson/${prev.lesson.id}`} className="btn-ghost text-sm">
              ← {prev.lesson.title}
            </Link>
          ) : (
            <Link to="/math" className="btn-ghost text-sm">← 课程地图</Link>
          )}
          {next ? (
            <Link to={`/math/lesson/${next.lesson.id}`} className="btn-ghost text-sm">
              {next.lesson.title} →
            </Link>
          ) : (
            <Link to="/math" className="btn-ghost text-sm">回到课程地图 →</Link>
          )}
        </div>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        <p>MathVerse · 从初一到高等数学</p>
      </footer>
    </div>
  );
}
