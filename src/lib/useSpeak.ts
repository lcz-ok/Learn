import { useCallback, useRef, useState } from "react";
import type { LangCode } from "../data/types";
import { speak, stopSpeaking } from "./speech";

export type SpeakState = "idle" | "playing" | "error";

// 统一管理「听发音」的播放状态：播放中 / 播放失败（给出提示）。
export function useSpeak(lang: LangCode) {
  const [state, setState] = useState<SpeakState>("idle");
  const seq = useRef(0);
  const timer = useRef(0);

  const play = useCallback(
    async (text: string) => {
      const id = ++seq.current;
      window.clearTimeout(timer.current);
      setState("playing");
      const ok = await speak(text, lang);
      if (seq.current !== id) return;
      if (ok) {
        setState("idle");
        return;
      }
      setState("error");
      timer.current = window.setTimeout(() => {
        if (seq.current === id) setState("idle");
      }, 3000);
    },
    [lang]
  );

  const stop = useCallback(() => {
    seq.current += 1;
    window.clearTimeout(timer.current);
    stopSpeaking();
    setState("idle");
  }, []);

  return { state, play, stop };
}
