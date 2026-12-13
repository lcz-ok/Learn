import type { LangCode } from "../types";

// CEFR levels, kept identical to Course["level"] in ../types
export type Level = "A1" | "A2" | "B1" | "B2" | "C1";

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1"];

export const LEVEL_NAMES: Record<Level, string> = {
  A1: "小学",
  A2: "初中",
  B1: "高中",
  B2: "大学",
  C1: "高级交流",
};

// A slot lexicon entry: target-language word + Chinese meaning + pronunciation.
export interface SlotWord {
  t: string;
  zh: string;
  pron?: string;
}

// A bilingual sentence frame. Placeholders like {subj} are filled from slots.
// `target` and `zh` share the same placeholder names so translations stay aligned.
export interface Frame {
  level: Level;
  target: string;
  zh: string;
  slots: string[];
}

export interface LangSeed {
  lang: LangCode;
  // slot lexicons used by frames and by vocab expansion
  subjects: SlotWord[];
  objects: SlotWord[];
  foods: SlotWord[];
  verbs: SlotWord[];
  adjectives: SlotWord[];
  places: SlotWord[];
  times: SlotWord[];
  numbers: SlotWord[];
  // sentence frames distributed across A1-C1
  frames: Frame[];
  // example templates used to give each vocab card a context sentence.
  // Each entry: { target, zh } with a {w} placeholder for the phrase.
  examples: { target: string; zh: string }[];
}

// Generated vocabulary flashcard (one learning unit).
export interface BankVocab {
  id: string;
  word: string;
  pronunciation: string;
  meaning: string;
  example: string;
  exampleTranslation: string;
  partOfSpeech: string;
  level: Level;
}

// Generated bilingual sentence.
export interface BankSentence {
  id: string;
  text: string;
  translation: string;
  pronunciation: string;
  level: Level;
}

export interface LangBank {
  lang: LangCode;
  vocab: BankVocab[];
  sentences: BankSentence[];
}

// Targets: comfortably above 10,000 per language, per the 3.0 spec.
export const VOCAB_TARGET = 12480;
export const SENTENCE_TARGET = 12000;
export const SAMPLES_PER_FRAME = 250; // 48 frames × 250 = 12,000 sentences
