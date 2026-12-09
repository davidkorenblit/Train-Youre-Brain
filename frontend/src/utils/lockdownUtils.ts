// ============================================================================
// CodeReview Arena - Pure Lockdown, Timer & Hash Routing Utilities (Sprint 2)
// ============================================================================

import { IntegrityTelemetry } from "../types";

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function summarizeIntegrity(t: IntegrityTelemetry): {
  level: "Clean" | "Moderate" | "Flagged";
  totalFlags: number;
} {
  const flags =
    (t.tab_switches || 0) +
    (t.fullscreen_exits || 0) +
    (t.copy_paste_attempts || 0);
  if (flags === 0) return { level: "Clean", totalFlags: 0 };
  if (flags <= 3) return { level: "Moderate", totalFlags: flags };
  return { level: "Flagged", totalFlags: flags };
}

export function parseReportHash(hash: string): string | null {
  const m = /^#\/report\/([0-9a-fA-F-]{36})$/.exec((hash || "").trim());
  return m ? m[1] : null;
}
