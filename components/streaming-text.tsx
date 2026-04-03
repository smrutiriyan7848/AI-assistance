"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

export interface StreamingTextProps {
  fullText: string;
  speedMs?: number;
  unit?: "word" | "char";
  onComplete?: () => void;
  /** When set, typewriter is controlled externally (e.g. by TTS word boundaries). */
  controlledVisibleLength?: number;
}

const DEFAULT_SPEED_MS = 70;

export function StreamingText({
  fullText,
  speedMs = DEFAULT_SPEED_MS,
  unit = "word",
  onComplete,
  controlledVisibleLength,
}: StreamingTextProps) {
  const [internalLength, setInternalLength] = useState(0);
  const onCompleteRef = useRef(onComplete);
  const hasCompletedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const isControlled = controlledVisibleLength !== undefined;
  const visibleLength = isControlled ? controlledVisibleLength : internalLength;

  useEffect(() => {
    if (isControlled && fullText.length > 0 && controlledVisibleLength >= fullText.length) {
      if (onCompleteRef.current && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onCompleteRef.current();
      }
    }
  }, [isControlled, controlledVisibleLength, fullText.length]);

  useEffect(() => {
    if (fullText.length === 0) {
      if (onCompleteRef.current && !hasCompletedRef.current) {
        hasCompletedRef.current = true;
        onCompleteRef.current();
      }
      return;
    }
    if (isControlled) return;

    hasCompletedRef.current = false;
    const resetTimeoutId = setTimeout(() => setInternalLength(0), 0);

    if (unit === "word") {
      const words = fullText.split(/(\s+)/);
      let charIndex = 0;
      let wordIndex = 0;
      let timeoutId: ReturnType<typeof setTimeout> | null = null;

      const next = () => {
        if (wordIndex >= words.length) {
          setInternalLength(fullText.length);
          if (onCompleteRef.current && !hasCompletedRef.current) {
            hasCompletedRef.current = true;
            onCompleteRef.current();
          }
          return;
        }
        const word = words[wordIndex];
        charIndex += word.length;
        wordIndex += 1;
        setInternalLength(charIndex);
        timeoutId = setTimeout(next, speedMs);
      };

      timeoutId = setTimeout(next, speedMs);
      return () => {
        clearTimeout(resetTimeoutId);
        if (timeoutId != null) clearTimeout(timeoutId);
      };
    }

    const interval = setInterval(() => {
      setInternalLength((prev) => {
        const nextVal = prev + 1;
        if (nextVal >= fullText.length) {
          clearInterval(interval);
          if (onCompleteRef.current && !hasCompletedRef.current) {
            hasCompletedRef.current = true;
            onCompleteRef.current();
          }
          return fullText.length;
        }
        return nextVal;
      });
    }, speedMs);

    return () => {
      clearTimeout(resetTimeoutId);
      clearInterval(interval);
    };
  }, [fullText, speedMs, unit, isControlled]);

  const visible = fullText.slice(0, visibleLength);
  const tokens = unit === "word" ? visible.split(/(\s+)/) : visible.split("");

  return (
    <>
      {tokens.map((token, index) => (
        <motion.span
          key={index}
          initial={{ opacity: 0, filter: "blur(4px)", y: 2 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
        >
          {token}
        </motion.span>
      ))}
    </>
  );
}
