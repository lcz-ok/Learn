import type { Course, GrammarQuestion, LangCode, Lesson, ListeningItem, SpeakingItem, VocabItem } from "../types";
import { ALL_LANG_CODES, LANGUAGES } from "../languages";
import { buildBank, buildGeneratedLessons } from "./generator";
import { SEEDS } from "./seeds";
import { LEVEL_NAMES, LEVELS } from "./types";
import type { BankSentence, BankVocab, Level, LangBank } from "./types";

// Memoized per-language bank: built once on first access, cached for the session.
const cache = new Map<LangCode, LangBank>();

export function getBank(lang: LangCode): LangBank {
  let bank = cache.get(lang);
  if (!bank) {
    bank = buildBank(SEEDS[lang]);
    cache.set(lang, bank);
  }
  return bank;
}

export function getVocab(lang: LangCode): BankVocab[] {
  return getBank(lang).vocab;
}

export function getSentences(lang: LangCode): BankSentence[] {
  return getBank(lang).sentences;
}

// ---- Deterministic helpers (stable output across reloads) ----
function hashCode(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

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

function shuffleSeeded<T>(arr: T[], seedKey: string): T[] {
  const rng = mulberry32(hashCode(seedKey));
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Pick `n` distinct items from `arr` that are not the item at index `i`.
function pickDistractors<T>(arr: T[], i: number, n: number): T[] {
  const out: T[] = [];
  let step = 1;
  while (out.length < n && step < arr.length) {
    const j = (i + step) % arr.length;
    if (j !== i) out.push(arr[j]);
    step++;
  }
  return out;
}

// ---- Bank → domain item mappers ----
const toVocabItem = (v: BankVocab): VocabItem => ({
  id: v.id,
  word: v.word,
  pronunciation: v.pronunciation,
  meaning: v.meaning,
  example: v.example,
  exampleTranslation: v.exampleTranslation,
  partOfSpeech: v.partOfSpeech,
});

const SPEAKING_TIPS: Record<Level, string> = {
  A1: "放慢语速，每个音节读清楚。",
  A2: "注意单词之间的连读，语调自然。",
  B1: "把握句子重音，模仿母语者的节奏。",
  B2: "尝试意群停顿，让表达更流畅。",
  C1: "融入语气与情感，接近母语者的地道表达。",
};

// Grammar: read the Chinese meaning, pick the matching target-language sentence.
function buildGrammarQuestions(pool: BankSentence[], level: Level): GrammarQuestion[] {
  return pool.slice(0, 20).map((s, i) => {
    const choices = shuffleSeeded([s, ...pickDistractors(pool, i, 3)], `${s.id}-g`);
    return {
      id: `${s.id}-g`,
      prompt: `${LEVEL_NAMES[level]} · 下列哪个句子的意思是「${s.translation}」？`,
      options: choices.map((c) => c.text),
      answer: choices.findIndex((c) => c.id === s.id),
      explanation: `正确答案：${s.text}\n释义：${s.translation}`,
    };
  });
}

function buildSpeakingItems(pool: BankSentence[], level: Level): SpeakingItem[] {
  return pool.slice(0, 20).map((s) => ({
    id: `${s.id}-sp`,
    text: s.text,
    translation: s.translation,
    pronunciation: s.pronunciation,
    tips: SPEAKING_TIPS[level],
  }));
}

// Listening: hear / read the target sentence, pick the correct Chinese meaning.
function buildListeningItems(pool: BankSentence[]): ListeningItem[] {
  return pool.slice(0, 20).map((s, i) => {
    const choices = shuffleSeeded([s, ...pickDistractors(pool, i, 3)], `${s.id}-l`);
    return {
      id: `${s.id}-l`,
      transcript: s.text,
      translation: s.translation,
      question: "这段话的意思是？",
      options: choices.map((c) => c.translation),
      answer: choices.findIndex((c) => c.id === s.id),
    };
  });
}

// Build a full A1–C1 guided course set for a language, drawn from its bank.
// Each level has 4 lessons (vocabulary / grammar / speaking / listening) so
// every language offers a simple→complex progression in every exercise type.
export function getGeneratedCourses(lang: LangCode): Course[] {
  const bank = getBank(lang);
  const langName = LANGUAGES[lang].name;
  return LEVELS.map((level, i) => {
    const poolV = bank.vocab.filter((v) => v.level === level);
    const poolS = bank.sentences.filter((s) => s.level === level);
    const lessons: Lesson[] = [
      {
        id: `${lang}-${level}-vocab`,
        title: `${level} 核心词汇`,
        subtitle: `${LEVEL_NAMES[level]} 词汇`,
        description: `掌握 ${langName} ${LEVEL_NAMES[level]} 阶段最常用的核心单词与短语。`,
        duration: 10,
        xp: 50 + i * 10,
        moduleType: "vocab",
        vocab: poolV.slice(0, 20).map(toVocabItem),
      },
      {
        id: `${lang}-${level}-grammar`,
        title: `${level} 关键句型`,
        subtitle: `${LEVEL_NAMES[level]} 语法`,
        description: `通过 ${langName} ${LEVEL_NAMES[level]} 常用句型，巩固语法结构与搭配。`,
        duration: 10,
        xp: 55 + i * 10,
        moduleType: "grammar",
        grammar: buildGrammarQuestions(poolS, level),
      },
      {
        id: `${lang}-${level}-speaking`,
        title: `${level} 口语表达`,
        subtitle: `${LEVEL_NAMES[level]} 口语`,
        description: `跟读 ${langName} ${LEVEL_NAMES[level]} 实用句子，即时获得发音评分。`,
        duration: 8,
        xp: 55 + i * 10,
        moduleType: "speaking",
        speaking: buildSpeakingItems(poolS, level),
      },
      {
        id: `${lang}-${level}-listening`,
        title: `${level} 听力训练`,
        subtitle: `${LEVEL_NAMES[level]} 听力`,
        description: `聆听 ${langName} ${LEVEL_NAMES[level]} 句子，选出正确的意思，磨练耳朵。`,
        duration: 8,
        xp: 60 + i * 10,
        moduleType: "listening",
        listening: buildListeningItems(poolS),
      },
    ];
    return {
      id: `${lang}-generated-${level}`,
      lang,
      level,
      levelName: LEVEL_NAMES[level],
      title: `${langName} ${level} · ${LEVEL_NAMES[level]}`,
      description: `从 ${LEVEL_NAMES[level]} 核心词汇到关键句型、口语与听力，循序渐进掌握 ${langName}。`,
      hours: 4,
      lessons,
    };
  });
}

export function getAllGeneratedCourses(): Course[] {
  return ALL_LANG_CODES.flatMap(getGeneratedCourses);
}

// Re-export the lesson builder for components that want custom slices.
export { buildGeneratedLessons, LEVELS, LEVEL_NAMES };
