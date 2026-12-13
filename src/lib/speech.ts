import type { LangCode } from "../data/types";

// 语音播放：优先使用系统语音合成（Web Speech API），当系统没有对应语言的
// 语音包、或引擎迟迟不开口时，自动回退到在线 TTS（HTMLAudioElement），
// 保证网页、Android APK 与桌面端都能听到发音。

const BCP47: Record<LangCode, string> = {
  en: "en-US",
  ja: "ja-JP",
  ko: "ko-KR",
  fr: "fr-FR",
  de: "de-DE",
  es: "es-ES",
  it: "it-IT",
  pt: "pt-PT",
  ru: "ru-RU",
};

// 在线 TTS 的语言参数（按优先级排列）
const ONLINE_CODES: Record<LangCode, string[]> = {
  en: ["en"],
  ja: ["jp", "ja"],
  ko: ["kor", "ko"],
  fr: ["fra", "fr"],
  de: ["de"],
  es: ["spa", "es"],
  it: ["it"],
  pt: ["pt"],
  ru: ["ru"],
};

export interface SpeakOptions {
  rate?: number;
  onStart?: () => void;
  onEnd?: () => void;
}

export function speechSynthesisAvailable(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// ---- 系统语音列表（Chrome/WebView 异步加载，必须等 voiceschanged）----
let voicesPromise: Promise<SpeechSynthesisVoice[]> | null = null;

function loadVoices(timeoutMs = 1500): Promise<SpeechSynthesisVoice[]> {
  if (!speechSynthesisAvailable()) return Promise.resolve([]);
  if (voicesPromise) return voicesPromise;
  const synth = window.speechSynthesis;
  voicesPromise = new Promise((resolve) => {
    const immediate = synth.getVoices();
    if (immediate.length) {
      resolve(immediate);
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.removeEventListener("voiceschanged", finish);
      const voices = synth.getVoices();
      // 仍然为空说明这台设备没有语音引擎，允许下次调用重新尝试
      if (!voices.length) voicesPromise = null;
      resolve(voices);
    };
    synth.addEventListener("voiceschanged", finish);
    window.setTimeout(finish, timeoutMs);
  });
  return voicesPromise;
}

function normalizeVoiceLang(voice: SpeechSynthesisVoice): string {
  return voice.lang.toLowerCase().replace(/_/g, "-");
}

function pickVoice(voices: SpeechSynthesisVoice[], lang: LangCode): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const target = BCP47[lang].toLowerCase();
  const exact = voices.filter((v) => normalizeVoiceLang(v) === target);
  const prefix = voices.filter((v) => normalizeVoiceLang(v).startsWith(lang));
  const pool = exact.length ? exact : prefix;
  if (!pool.length) return null;
  return pool.find((v) => v.localService) ?? pool[0];
}

function speakWithSynth(
  text: string,
  lang: LangCode,
  rate: number,
  voice: SpeechSynthesisVoice
): Promise<boolean> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    let settled = false;
    let started = false;
    let watchdog = 0;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(watchdog);
      resolve(ok);
    };
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = BCP47[lang];
    utter.voice = voice;
    utter.rate = rate;
    utter.onstart = () => {
      started = true;
      window.clearTimeout(watchdog);
      // 保险：极少数环境不触发 onend
      watchdog = window.setTimeout(() => finish(true), 30000);
    };
    utter.onerror = () => finish(false);
    utter.onend = () => finish(true);
    // 引擎存在但迟迟不开口（常见于被 cancel 吞掉或系统静音）→ 判定失败
    watchdog = window.setTimeout(() => {
      if (!started) finish(false);
    }, 2500);

    if (synth.speaking || synth.pending) {
      synth.cancel();
      // Chrome/WebView 的 cancel() 是异步的，立刻 speak() 会被吞掉
      window.setTimeout(() => {
        if (!settled) synth.speak(utter);
      }, 150);
    } else {
      synth.speak(utter);
    }
  });
}

// ---- 在线 TTS 兜底 ----
let activeAudio: HTMLAudioElement | null = null;
let cancelActiveAudio: (() => void) | null = null;

function onlineSources(text: string, lang: LangCode): string[] {
  const q = encodeURIComponent(text);
  const baidu = ONLINE_CODES[lang].map(
    (code) => `https://fanyi.baidu.com/gettts?lan=${code}&text=${q}&spd=5&source=web`
  );
  const youdao = `https://dict.youdao.com/dictvoice?audio=${q}&type=2`;
  const google = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${lang}&q=${q}`;
  // 百度对英/日/韩最稳定；欧洲语言（法/德/西/意/俄）优先走有道
  const baiduFirst = lang === "en" || lang === "ja" || lang === "ko";
  return baiduFirst ? [...baidu, youdao, google] : [youdao, ...baidu, google];
}

function playOnline(text: string, lang: LangCode): Promise<boolean> {
  const sources = onlineSources(text, lang);
  return new Promise((resolve) => {
    let index = 0;
    let cancelled = false;
    let timer = 0;
    const clearTimer = () => window.clearTimeout(timer);
    const detach = (audio: HTMLAudioElement) => {
      audio.onplaying = null;
      audio.onerror = null;
      audio.onended = null;
    };
    const next = () => {
      if (cancelled || index >= sources.length) {
        resolve(false);
        return;
      }
      const audio = new Audio();
      activeAudio = audio;
      let settled = false;
      const fail = () => {
        if (settled) return;
        settled = true;
        clearTimer();
        detach(audio);
        try {
          audio.pause();
        } catch {
          // ignore
        }
        index += 1;
        next();
      };
      const succeed = () => {
        if (settled) return;
        settled = true;
        clearTimer();
        detach(audio);
        resolve(true);
      };
      // 6 秒内没有开始播放就换下一个音源
      timer = window.setTimeout(fail, 6000);
      audio.onplaying = clearTimer;
      audio.onerror = fail;
      audio.onended = succeed;
      audio.preload = "auto";
      audio.src = sources[index];
      const played = audio.play();
      if (played && typeof played.catch === "function") played.catch(fail);
    };
    cancelActiveAudio = () => {
      cancelled = true;
      clearTimer();
      if (activeAudio) {
        detach(activeAudio);
        try {
          activeAudio.pause();
          activeAudio.src = "";
        } catch {
          // ignore
        }
        activeAudio = null;
      }
    };
    next();
  });
}

export function stopSpeaking(): void {
  if (speechSynthesisAvailable()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  if (cancelActiveAudio) {
    cancelActiveAudio();
    cancelActiveAudio = null;
  }
}

// 朗读一段文本。返回 true 表示确实播放成功（系统语音或在线兜底均可）。
export async function speak(text: string, lang: LangCode, options: SpeakOptions = {}): Promise<boolean> {
  const clean = (text ?? "").trim();
  if (!clean || typeof window === "undefined") return false;

  stopSpeaking();
  options.onStart?.();

  let ok = false;
  try {
    if (speechSynthesisAvailable()) {
      const voices = await loadVoices();
      const voice = pickVoice(voices, lang);
      // 没有对应语言的语音时，系统引擎会直接吞掉这段朗读，直接走在线兜底
      if (voice) {
        ok = await speakWithSynth(clean, lang, options.rate ?? 0.9, voice);
      }
    }
    if (!ok) ok = await playOnline(clean, lang);
  } catch {
    ok = false;
  }

  options.onEnd?.();
  return ok;
}

// Speech recognition for pronunciation practice
export interface RecognitionResult {
  transcript: string;
  confidence: number;
}

export function recognitionAvailable(): boolean {
  return (
    typeof window !== "undefined" &&
    (("SpeechRecognition" in window) || ("webkitSpeechRecognition" in window))
  );
}

export function createRecognizer(lang: LangCode, onResult: (r: RecognitionResult) => void, onEnd: () => void) {
  const Ctor =
    (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = BCP47[lang];
  rec.interimResults = false;
  rec.maxAlternatives = 1;
  rec.onresult = (e: any) => {
    const res = e.results[0][0];
    onResult({ transcript: res.transcript, confidence: res.confidence ?? 0 });
  };
  rec.onerror = () => onEnd();
  rec.onend = () => onEnd();
  return rec;
}

// Normalize text for similarity comparison (strip punctuation, lowercase)
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,!?。、！？'"""']/g, "")
    .trim();
}

export function similarity(a: string, b: string): number {
  const na = normalize(a);
  const nb = normalize(b);
  if (na === nb) return 1;
  if (!na || !nb) return 0;
  // Levenshtein-based similarity ratio
  const dist = levenshtein(na, nb);
  const maxLen = Math.max(na.length, nb.length);
  return 1 - dist / maxLen;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}
