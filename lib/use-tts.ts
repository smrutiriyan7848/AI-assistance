"use client";

import { useCallback, useState, useEffect } from "react";

const LOCALE_TO_LANG: Record<string, string> = {
  en: "en-IN",
  hi: "hi-IN",
  or: "or-IN",
};

function getLang(locale: string): string {
  return LOCALE_TO_LANG[locale] ?? "en-IN";
}

export const TTS_STORAGE_KEYS = {
  autoRead: "dr-zeevaan-tts-auto-read",
  rate: "dr-zeevaan-tts-rate",
  pitch: "dr-zeevaan-tts-pitch",
} as const;

const DEFAULT_RATE = 1;
const DEFAULT_PITCH = 1;

function loadStoredNumber(key: string, defaultVal: number): number {
  if (typeof window === "undefined") return defaultVal;
  try {
    const v = localStorage.getItem(key);
    if (v == null) return defaultVal;
    const n = Number.parseFloat(v);
    return Number.isFinite(n) && n >= 0.5 && n <= 2 ? n : defaultVal;
  } catch {
    return defaultVal;
  }
}

export interface UseTTSOptions {
  locale?: string;
  rate?: number;
  pitch?: number;
}

export function useTTS(locale: string = "en", options: UseTTSOptions = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const lang = getLang(locale);
  const rate = options.rate ?? loadStoredNumber(TTS_STORAGE_KEYS.rate, DEFAULT_RATE);
  const pitch = options.pitch ?? loadStoredNumber(TTS_STORAGE_KEYS.pitch, DEFAULT_PITCH);

  const cancel = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  const applyVoice = useCallback(
    (utterance: SpeechSynthesisUtterance) => {
      utterance.lang = lang;
      utterance.rate = rate;
      utterance.pitch = pitch;
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find(
        (v) => v.lang.startsWith(lang.slice(0, 2)) && v.lang.includes("-")
      );
      if (preferred) utterance.voice = preferred;
    },
    [lang, rate, pitch]
  );

  const speak = useCallback(
    (text: string) => {
      if (typeof window === "undefined" || !window.speechSynthesis || !text.trim())
        return;

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text.trim());
      applyVoice(utterance);

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      window.speechSynthesis.speak(utterance);
    },
    [applyVoice]
  );

  const speakWithWordBoundaries = useCallback(
    (
      text: string,
      onWordBoundary: (charIndex: number) => void,
      onEnd?: () => void
    ) => {
      if (typeof window === "undefined" || !window.speechSynthesis || !text.trim()) {
        onEnd?.();
        return () => {};
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text.trim());
      applyVoice(utterance);

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => {
        onWordBoundary(text.length);
        setIsSpeaking(false);
        onEnd?.();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      utterance.onboundary = (event: SpeechSynthesisEvent) => {
        if (event.name === "word" && event.charIndex != null) {
          onWordBoundary(event.charIndex);
        }
      };

      window.speechSynthesis.speak(utterance);

      return () => {
        window.speechSynthesis.cancel();
      };
    },
    [applyVoice]
  );

  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const maybeLoadVoices = () => {
      window.speechSynthesis.getVoices();
    };
    maybeLoadVoices();
    window.speechSynthesis.onvoiceschanged = maybeLoadVoices;
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      window.speechSynthesis.cancel();
    };
  }, []);

  return { speak, speakWithWordBoundaries, cancel, isSpeaking };
}
