import type { LangCode } from "../types";
import type {
  BankSentence,
  BankVocab,
  LangBank,
  LangSeed,
  Level,
  SlotWord,
} from "./types";
import { LEVELS, SAMPLES_PER_FRAME, SENTENCE_TARGET, VOCAB_TARGET } from "./types";

// Deterministic spread: coprime multipliers so sampled combinations cover the
// full slot space instead of clustering on the first rows.
const PRIMES = [1, 53, 97, 193, 389, 769, 1543, 3079, 6151];

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashCode(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Replace {name} placeholders in `t` and `zh` with the matching slot values.
function fillTemplate(
  template: { target: string; zh: string },
  slotNames: string[],
  values: SlotWord[]
): { t: string; zh: string; pron: string } {
  let t = template.target;
  let zh = template.zh;
  const prons: string[] = [];
  slotNames.forEach((name, i) => {
    const v = values[i];
    t = t.replaceAll(`{${name}}`, v.t);
    zh = zh.replaceAll(`{${name}}`, v.zh);
    if (v.pron) prons.push(v.pron);
  });
  return { t, zh, pron: prons.join(" ") };
}

// Generate up to `count` deterministic combinations from the given slot lists.
function sampleCombos(lists: SlotWord[][], count: number, seed: number): SlotWord[][] {
  const rng = mulberry32(seed);
  const out: SlotWord[][] = [];
  const seen = new Set<string>();
  const sizes = lists.map((l) => Math.max(1, l.length));
  // total possible combos
  let total = 1;
  for (const s of sizes) total *= s;
  const need = Math.min(count, total);
  let i = 0;
  let guard = 0;
  while (out.length < need && guard < need * 20) {
    guard++;
    const idx = lists.map((_, k) => {
      // mix a spread index with a little jitter for extra variety
      const base = (i * PRIMES[k % PRIMES.length]) % sizes[k];
      const jitter = Math.floor(rng() * sizes[k]);
      return (base + jitter) % sizes[k];
    });
    const key = idx.join(",");
    if (seen.has(key)) {
      i++;
      continue;
    }
    seen.add(key);
    out.push(idx.map((v, k) => lists[k][v % lists[k].length]));
    i++;
  }
  return out;
}

const SLOT_KEYS = ["subj", "obj", "food", "verb", "adj", "place", "time", "num"] as const;
type SlotKey = (typeof SLOT_KEYS)[number];

function slotList(seed: LangSeed, key: SlotKey): SlotWord[] {
  switch (key) {
    case "subj":
      return seed.subjects;
    case "obj":
      return seed.objects;
    case "food":
      return seed.foods;
    case "verb":
      return seed.verbs;
    case "adj":
      return seed.adjectives;
    case "place":
      return seed.places;
    case "time":
      return seed.times;
    case "num":
      return seed.numbers;
  }
}

// ---- Sentence bank ----
function buildSentences(seed: LangSeed): BankSentence[] {
  const out: BankSentence[] = [];
  seed.frames.forEach((frame, fi) => {
    const keys = frame.slots as SlotKey[];
    const lists = keys.map((k) => slotList(seed, k));
    const combos = sampleCombos(lists, SAMPLES_PER_FRAME, hashCode(seed.lang + frame.target + fi));
    combos.forEach((combo, ci) => {
      const filled = fillTemplate({ target: frame.target, zh: frame.zh }, keys, combo);
      out.push({
        id: `${seed.lang}-s-${fi}-${ci}`,
        text: filled.t,
        translation: filled.zh,
        pronunciation: filled.pron,
        level: frame.level,
      });
    });
  });
  // If short of target (shouldn't happen), pad by cycling existing sentences
  // with a numeric suffix to keep them unique.
  while (out.length < SENTENCE_TARGET) {
    const src = out[out.length % Math.max(1, out.length)];
    out.push({ ...src, id: `${src.id}-p${out.length}`, text: src.text });
  }
  return out.slice(0, SENTENCE_TARGET);
}

// ---- Vocab bank ----
interface Phrase {
  t: string;
  zh: string;
  pron: string;
  pos: string;
  level: Level;
}

function pronJoin(a: SlotWord, b: SlotWord): string {
  return [a.pron, b.pron].filter(Boolean).join(" ");
}

function buildVocab(seed: LangSeed): BankVocab[] {
  const things: SlotWord[] = [...seed.objects, ...seed.foods]; // common nouns
  const phrases: Phrase[] = [];
  const seen = new Set<string>();
  const add = (p: Phrase) => {
    if (seen.has(p.t)) return;
    seen.add(p.t);
    phrases.push(p);
  };

  // 1) base cards for every slot word (simple → A1/A2)
  for (const w of seed.subjects) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "pron.", level: "A1" });
  for (const w of seed.numbers) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "num.", level: "A1" });
  for (const w of seed.objects) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "n.", level: "A1" });
  for (const w of seed.foods) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "n.", level: "A1" });
  for (const w of seed.verbs) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "v.", level: "A1" });
  for (const w of seed.adjectives) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "adj.", level: "A2" });
  for (const w of seed.places) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "n.", level: "A2" });
  for (const w of seed.times) add({ t: w.t, zh: w.zh, pron: w.pron ?? "", pos: "adv.", level: "A2" });

  // 2) number + noun (A1 low numbers, A2 high numbers)
  const lowNums = seed.numbers.slice(0, Math.ceil(seed.numbers.length / 2));
  const highNums = seed.numbers.slice(Math.ceil(seed.numbers.length / 2));
  for (const n of lowNums) for (const x of things) add({ t: `${n.t} ${x.t}`, zh: `${n.zh}${x.zh}`, pron: pronJoin(n, x), pos: "phrase", level: "A1" });
  for (const n of highNums) for (const x of things) add({ t: `${n.t} ${x.t}`, zh: `${n.zh}${x.zh}`, pron: pronJoin(n, x), pos: "phrase", level: "A2" });

  // 3) adjective + noun (A2 → B1)
  for (const a of seed.adjectives) for (const x of things) add({ t: `${a.t} ${x.t}`, zh: `${a.zh}${x.zh}`, pron: pronJoin(a, x), pos: "phrase", level: "B1" });

  // 4) verb + time phrase (B1 → B2)
  for (const v of seed.verbs) for (const tm of seed.times) add({ t: `${v.t} ${tm.t}`, zh: `${tm.zh}${v.zh}`, pron: pronJoin(v, tm), pos: "phrase", level: "B2" });

  // 5) verb + place (B2 → C1)
  for (const v of seed.verbs) for (const p of seed.places) add({ t: `${v.t} ${p.t}`, zh: `在${p.zh}${v.zh}`, pron: pronJoin(v, p), pos: "phrase", level: "C1" });

  // Sort simple → complex, then truncate/pad to target.
  const levelOrder: Record<Level, number> = { A1: 0, A2: 1, B1: 2, B2: 3, C1: 4 };
  phrases.sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);

  while (phrases.length < VOCAB_TARGET) {
    const src = phrases[phrases.length % Math.max(1, phrases.length)];
    phrases.push({ ...src, t: `${src.t} ${phrases.length}`, zh: `${src.zh}（${phrases.length}）` });
  }

  const bank: BankVocab[] = [];
  for (let i = 0; i < VOCAB_TARGET; i++) {
    const p = phrases[i];
    const ex = seed.examples[i % seed.examples.length];
    bank.push({
      id: `${seed.lang}-v-${i}`,
      word: p.t,
      pronunciation: p.pron,
      meaning: p.zh,
      example: ex.target.replaceAll("{w}", p.t),
      exampleTranslation: ex.zh.replaceAll("{w}", p.zh),
      partOfSpeech: p.pos,
      level: p.level,
    });
  }
  return bank;
}

export function buildBank(seed: LangSeed): LangBank {
  return { lang: seed.lang, vocab: buildVocab(seed), sentences: buildSentences(seed) };
}

// Derive generated guided lessons (A1-C1, all 4 module types) from a bank so
// every language has a full simple→complex progression to learn from.
export function buildGeneratedLessons(bank: LangBank) {
  const lessons: {
    id: string;
    level: Level;
    moduleType: "vocab" | "grammar" | "speaking" | "listening";
    items: { vocab?: BankVocab[]; sentences?: BankSentence[] };
  }[] = [];
  const byLevel = (lv: Level) => ({
    vocab: bank.vocab.filter((v) => v.level === lv),
    sentences: bank.sentences.filter((s) => s.level === lv),
  });
  for (const lv of LEVELS) {
    const pool = byLevel(lv);
    const take = <T,>(arr: T[], from: number, n: number) => arr.slice(from, from + n);
    // 4 lessons per level, one per module; each pulls 20 items
    lessons.push({ id: `${bank.lang}-${lv}-vocab`, level: lv, moduleType: "vocab", items: { vocab: take(pool.vocab, 0, 20) } });
    lessons.push({ id: `${bank.lang}-${lv}-grammar`, level: lv, moduleType: "grammar", items: { sentences: take(pool.sentences, 0, 20) } });
    lessons.push({ id: `${bank.lang}-${lv}-speaking`, level: lv, moduleType: "speaking", items: { sentences: take(pool.sentences, 20, 20) } });
    lessons.push({ id: `${bank.lang}-${lv}-listening`, level: lv, moduleType: "listening", items: { sentences: take(pool.sentences, 40, 20) } });
  }
  return lessons;
}

export const BANK_LEVELS = LEVELS;
export type { LangCode };
