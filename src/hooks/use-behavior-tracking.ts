"use client";

import { useEffect, useRef } from "react";

interface UseBehaviorTrackingParams {
  enabled: boolean;
  onTabSwitch: () => void;
  onFullscreenExit: () => void;
}

export function useBehaviorTracking({
  enabled,
  onTabSwitch,
  onFullscreenExit,
}: UseBehaviorTrackingParams) {
  const wasFullscreenRef = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        onTabSwitch();
      }
    };

    const handleFullscreenChange = () => {
      const currentlyFullscreen = Boolean(document.fullscreenElement);

      if (wasFullscreenRef.current && !currentlyFullscreen) {
        onFullscreenExit();
      }

      wasFullscreenRef.current = currentlyFullscreen;
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, [enabled, onFullscreenExit, onTabSwitch]);
}
