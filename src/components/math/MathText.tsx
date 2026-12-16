import type { ReactNode } from "react";
import type { MathFormula } from "../../data/math";

/**
 * 把课程数据里的轻量标记渲染成 HTML：
 *   ^{...} -> 上标   _{...} -> 下标
 * 其余内容按原样输出，避免引入额外依赖。
 */
function parse(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let buffer = "";
  let i = 0;

  const flush = () => {
    if (buffer) {
      nodes.push(buffer);
      buffer = "";
    }
  };

  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if ((ch === "^" || ch === "_") && next === "{") {
      const end = text.indexOf("}", i + 2);
      if (end !== -1) {
        flush();
        const content = text.slice(i + 2, end);
        nodes.push(
          ch === "^" ? (
            <sup key={`${i}-sup`}>{content}</sup>
          ) : (
            <sub key={`${i}-sub`}>{content}</sub>
          )
        );
        i = end + 1;
        continue;
      }
    }
    buffer += ch;
    i += 1;
  }
  flush();
  return nodes;
}

export function MathText({ text, className = "" }: { text: string; className?: string }) {
  return <span className={className}>{parse(text)}</span>;
}

export function FormulaCard({ formula }: { formula: MathFormula }) {
  return (
    <div className="rounded-xl border border-emerald-400/15 bg-emerald-500/[0.04] p-4">
      <div className="text-xs font-bold uppercase tracking-wide text-emerald-300">{formula.name}</div>
      <div className="mt-2 overflow-x-auto">
        <div className="min-w-fit rounded-lg bg-black/20 px-4 py-3 text-center font-mono text-base leading-relaxed text-emerald-100 sm:text-lg">
          <MathText text={formula.expr} />
        </div>
      </div>
      {formula.note && (
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          <MathText text={formula.note} />
        </p>
      )}
    </div>
  );
}
