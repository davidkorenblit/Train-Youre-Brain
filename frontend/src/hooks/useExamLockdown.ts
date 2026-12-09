// ============================================================================
// CodeReview Arena - Exam Lockdown Mode Hook (v2.0 - Sprint 2)
// Manages fullscreen enforcement, copy/paste blocking, hard countdown timer,
// and non-aggressive Integrity Telemetry (never auto-disqualifies on OS popups)
// ============================================================================

import { useState, useEffect, useRef, useCallback } from "react";
import { IntegrityTelemetry } from "../types";

interface UseExamLockdownOptions {
  enabled: boolean;
  durationSeconds?: number;
  onTimeExpired?: () => void;
}

export function useExamLockdown({
  enabled,
  durationSeconds = 20 * 60,
  onTimeExpired,
}: UseExamLockdownOptions) {
  const [secondsLeft, setSecondsLeft] = useState(durationSeconds);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<IntegrityTelemetry>({
    duration_sec: 0,
    tab_switches: 0,
    fullscreen_exits: 0,
    copy_paste_attempts: 0,
  });

  const startedAtRef = useRef<number | null>(null);
  const expiredCalledRef = useRef(false);

  const enterFullscreen = useCallback(async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Browser may deny fullscreen if not triggered by direct click
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {}
  }, []);

  // Reset when enabled toggles
  useEffect(() => {
    if (!enabled) {
      startedAtRef.current = null;
      expiredCalledRef.current = false;
      setWarningMessage(null);
      setSecondsLeft(durationSeconds);
      return;
    }

    startedAtRef.current = Date.now();
    expiredCalledRef.current = false;
    setSecondsLeft(durationSeconds);
    setTelemetry({
      duration_sec: 0,
      tab_switches: 0,
      fullscreen_exits: 0,
      copy_paste_attempts: 0,
    });
    enterFullscreen();

    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (!expiredCalledRef.current && onTimeExpired) {
            expiredCalledRef.current = true;
            onTimeExpired();
          }
          return 0;
        }
        return prev - 1;
      });
      if (startedAtRef.current) {
        const elapsed = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setTelemetry((t) => ({ ...t, duration_sec: elapsed }));
      }
    }, 1000);

    return () => window.clearInterval(interval);
  }, [enabled, durationSeconds, enterFullscreen, onTimeExpired]);

  // Integrity event listeners
  useEffect(() => {
    if (!enabled) return;

    const handleVisibility = () => {
      if (document.hidden) {
        setTelemetry((t) => ({ ...t, tab_switches: (t.tab_switches || 0) + 1 }));
        setWarningMessage("⚠️ תועד מעבר טאב / חלון — האירוע נשמר ב-Integrity Telemetry.");
      }
    };

    const handleFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        setTelemetry((t) => ({ ...t, fullscreen_exits: (t.fullscreen_exits || 0) + 1 }));
        setWarningMessage("⚠️ יצאת ממסך מלא במצב ראיון. לחץ כדי לחזור למסך מלא.");
      }
    };

    const blockClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      setTelemetry((t) => ({ ...t, copy_paste_attempts: (t.copy_paste_attempts || 0) + 1 }));
      setWarningMessage("🚫 העתקה/הדבקה חסומות במצב ראיון נעול.");
    };

    const blockContext = (e: MouseEvent) => {
      e.preventDefault();
    };

    const blockKeys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && ["c", "v", "x"].includes(e.key.toLowerCase())) {
        e.preventDefault();
        setTelemetry((t) => ({ ...t, copy_paste_attempts: (t.copy_paste_attempts || 0) + 1 }));
        setWarningMessage("🚫 קיצורי העתקה/הדבקה חסומים במצב ראיון.");
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("copy", blockClipboard);
    document.addEventListener("cut", blockClipboard);
    document.addEventListener("paste", blockClipboard);
    document.addEventListener("contextmenu", blockContext);
    document.addEventListener("keydown", blockKeys);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener("copy", blockClipboard);
      document.removeEventListener("cut", blockClipboard);
      document.removeEventListener("paste", blockClipboard);
      document.removeEventListener("contextmenu", blockContext);
      document.removeEventListener("keydown", blockKeys);
    };
  }, [enabled]);

  return {
    secondsLeft,
    isFullscreen,
    warningMessage,
    telemetry,
    enterFullscreen,
    exitFullscreen,
    clearWarning: () => setWarningMessage(null),
  };
}
