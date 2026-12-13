// ============================================================================
// Sprint 2 Unit Tests: Interview Tracks Normalization, Lockdown Timer,
// Integrity Telemetry Classification & Hash Report Route Parsing
// ============================================================================

import assert from "node:assert/strict";
import { test, describe } from "node:test";
import { normalizeTrackChallenges } from "../src/routes/tracks";
import {
  formatCountdown,
  computeRemainingSeconds,
  clampPaneWidth,
  summarizeIntegrity,
  parseReportHash,
} from "../../frontend/src/utils/lockdownUtils";

describe("Sprint 2: normalizeTrackChallenges", () => {
  test("sorts by step_order and filters out inactive or missing challenges", () => {
    const raw = [
      { step_order: 3, challenges: { id: "c3", slug: "third", is_active: true } },
      { step_order: 1, challenges: { id: "c1", slug: "first", is_active: true } },
      { step_order: 2, challenges: { id: "c2", slug: "inactive", is_active: false } },
      { step_order: 4, challenges: null },
    ];
    const normalized = normalizeTrackChallenges(raw);
    assert.equal(normalized.length, 2);
    assert.equal(normalized[0].step_order, 1);
    assert.equal(normalized[0].challenge.slug, "first");
    assert.equal(normalized[1].step_order, 3);
    assert.equal(normalized[1].challenge.slug, "third");
  });
});

describe("Sprint 2: Exam Lockdown & Integrity Utilities", () => {
  test("formatCountdown formats mm:ss accurately and clamps negative values", () => {
    assert.equal(formatCountdown(1200), "20:00");
    assert.equal(formatCountdown(65), "01:05");
    assert.equal(formatCountdown(0), "00:00");
    assert.equal(formatCountdown(-42), "00:00");
  });

  test("computeRemainingSeconds calculates drift-free countdown and floors at 0", () => {
    const start = 1_700_000_000_000;
    assert.deepEqual(computeRemainingSeconds(start, start + 5_000, 1200), {
      remaining: 1195,
      elapsed: 5,
    });
    assert.deepEqual(computeRemainingSeconds(start, start + 1_300_000, 1200), {
      remaining: 0,
      elapsed: 1300,
    });
  });

  test("clampPaneWidth enforces min/max bounds for resizable workspace panes", () => {
    assert.equal(clampPaneWidth(100, 220, 560), 220);
    assert.equal(clampPaneWidth(800, 220, 560), 560);
    assert.equal(clampPaneWidth(380.4, 220, 560), 380);
    assert.equal(clampPaneWidth(Number.NaN, 220, 560), 220);
  });

  test("summarizeIntegrity classifies Clean, Moderate, and Flagged accurately", () => {
    assert.deepEqual(
      summarizeIntegrity({ duration_sec: 300, tab_switches: 0, fullscreen_exits: 0, copy_paste_attempts: 0 }),
      { level: "Clean", totalFlags: 0 }
    );
    assert.deepEqual(
      summarizeIntegrity({ duration_sec: 300, tab_switches: 1, fullscreen_exits: 1, copy_paste_attempts: 0 }),
      { level: "Moderate", totalFlags: 2 }
    );
    assert.deepEqual(
      summarizeIntegrity({ duration_sec: 300, tab_switches: 2, fullscreen_exits: 1, copy_paste_attempts: 2 }),
      { level: "Flagged", totalFlags: 5 }
    );
  });

  test("parseReportHash extracts valid UUID from #/report/:id and rejects invalid paths", () => {
    const uuid = "123e4567-e89b-12d3-a456-426614174000";
    assert.equal(parseReportHash(`#/report/${uuid}`), uuid);
    assert.equal(parseReportHash("#/report/not-a-uuid"), null);
    assert.equal(parseReportHash("#/tracks"), null);
    assert.equal(parseReportHash(""), null);
  });
});
