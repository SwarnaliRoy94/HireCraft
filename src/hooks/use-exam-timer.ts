"use client";

import { useEffect, useRef, useState } from "react";

interface UseExamTimerParams {
  durationMinutes: number;
  startedAt: number | null;
  onTimeout: () => void;
}

export function useExamTimer({ durationMinutes, startedAt, onTimeout }: UseExamTimerParams) {
  const [now, setNow] = useState(() => Date.now());
  const timeoutTriggeredRef = useRef(false);
  const totalSeconds = Math.max(1, Math.floor(durationMinutes * 60));

  useEffect(() => {
    if (!startedAt) {
      timeoutTriggeredRef.current = false;
    }
  }, [startedAt]);

  useEffect(() => {
    if (!startedAt) return;

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [startedAt]);

  const elapsedMs = startedAt ? Math.max(0, now - startedAt) : 0;
  const secondsLeft = startedAt ? Math.max(0, totalSeconds - Math.floor(elapsedMs / 1000)) : totalSeconds;

  useEffect(() => {
    if (!startedAt || secondsLeft > 0 || timeoutTriggeredRef.current) return;

    timeoutTriggeredRef.current = true;
    onTimeout();
  }, [onTimeout, secondsLeft, startedAt]);

  return {
    secondsLeft,
    progressPct: (secondsLeft / totalSeconds) * 100,
  };
}
