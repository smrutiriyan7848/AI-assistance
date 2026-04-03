"use client";

import { useRef, useEffect } from "react";
import { Settings2 } from "lucide-react";
import { TTS_STORAGE_KEYS } from "@/lib/use-tts";

export interface TTSSettingsProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rate: number;
  pitch: number;
  onRateChange: (rate: number) => void;
  onPitchChange: (pitch: number) => void;
  triggerClassName?: string;
}

export function TTSSettings({
  open,
  onOpenChange,
  rate,
  pitch,
  onRateChange,
  onPitchChange,
  triggerClassName,
}: TTSSettingsProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (
        panelRef.current &&
        !panelRef.current.contains(e.target as Node) &&
        !(e.target as HTMLElement).closest("[data-tts-trigger]")
      ) {
        onOpenChange(false);
      }
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open, onOpenChange]);

  const persistRate = (v: number) => {
    onRateChange(v);
    try {
      localStorage.setItem(TTS_STORAGE_KEYS.rate, String(v));
    } catch {}
  };

  const persistPitch = (v: number) => {
    onPitchChange(v);
    try {
      localStorage.setItem(TTS_STORAGE_KEYS.pitch, String(v));
    } catch {}
  };

  return (
    <div className="relative">
      <button
        type="button"
        data-tts-trigger
        onClick={() => onOpenChange(!open)}
        className={triggerClassName}
        aria-expanded={open}
        aria-haspopup="true"
      >
        <Settings2 className="w-5 h-5" />
      </button>
      {open && (
        <div
          ref={panelRef}
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-gray-200 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-gray-900"
        >
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Read aloud settings
          </p>
          <div className="space-y-4">
            <div>
              <label htmlFor="tts-rate" className="mb-1 flex justify-between text-sm text-gray-700 dark:text-gray-300">
                <span>Speed</span>
                <span className="font-mono text-gray-500">{rate.toFixed(1)}×</span>
              </label>
              <input
                id="tts-rate"
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={rate}
                onChange={(e) => persistRate(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 dark:bg-white/10 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#ff6b00]"
              />
            </div>
            <div>
              <label htmlFor="tts-pitch" className="mb-1 flex justify-between text-sm text-gray-700 dark:text-gray-300">
                <span>Pitch</span>
                <span className="font-mono text-gray-500">{pitch.toFixed(1)}×</span>
              </label>
              <input
                id="tts-pitch"
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={pitch}
                onChange={(e) => persistPitch(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 dark:bg-white/10 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#ff6b00]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
