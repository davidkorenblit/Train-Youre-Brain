// ============================================================================
// CodeReview Arena - Structured Interview Tracks View (v2.0 - Sprint 2)
// Step-by-step B2C Interview Prep Tracks with completion & average track score
// ============================================================================

import React from "react";
import { InterviewTrack, SolvedRecord } from "../types";

interface TracksViewProps {
  tracks: InterviewTrack[];
  solvedMap: Record<string, SolvedRecord>;
  onSelectChallenge: (slug: string, interviewMode?: boolean) => void;
}

export const TracksView: React.FC<TracksViewProps> = ({
  tracks,
  solvedMap,
  onSelectChallenge,
}) => {
  if (tracks.length === 0) {
    return (
      <div style={{ padding: "32px", textAlign: "center", color: "#94a3b8" }}>
        טוען מסלולי הכנה לראיונות...
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: "18px", padding: "8px 0" }}>
      {tracks.map((track) => {
        const items = track.challenges || [];
        const solvedItems = items.filter((item) => Boolean(solvedMap[item.challenge.id]));
        const pct = items.length > 0 ? Math.round((solvedItems.length / items.length) * 100) : 0;
        const avgScore =
          solvedItems.length > 0
            ? Math.round(
                solvedItems.reduce((acc, it) => acc + (solvedMap[it.challenge.id]?.score || 0), 0) /
                  solvedItems.length
              )
            : null;
        const nextItem = items.find((it) => !solvedMap[it.challenge.id]) || items[0];

        return (
          <div
            key={track.id}
            style={{
              background: "#111827",
              border: "1px solid #1f2937",
              borderRadius: "12px",
              padding: "18px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span
                style={{
                  fontSize: "11px",
                  padding: "3px 8px",
                  borderRadius: "10px",
                  background: "rgba(88,166,255,0.14)",
                  color: "#58a6ff",
                  fontWeight: 600,
                }}
              >
                {track.difficulty} • ~{track.estimated_minutes} דק'
              </span>
              {avgScore !== null && (
                <span style={{ fontSize: "12px", color: "#34d399", fontWeight: 700 }}>
                  ממוצע: {avgScore}/100
                </span>
              )}
            </div>

            <div>
              <h3 style={{ margin: "0 0 6px 0", fontSize: "16px", color: "#f8fafc" }}>
                {track.title_he}
              </h3>
              <p style={{ margin: 0, fontSize: "13px", color: "#94a3b8", lineHeight: 1.5 }}>
                {track.description_he}
              </p>
            </div>

            {/* Progress bar */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px", color: "#cbd5e1", marginBottom: "4px" }}>
                <span>התקדמות במסלול</span>
                <span>{solvedItems.length}/{items.length} ({pct}%)</span>
              </div>
              <div style={{ height: "6px", background: "#1f2937", borderRadius: "4px", overflow: "hidden" }}>
                <div style={{ width: `${pct}%`, height: "100%", background: "#10b981", transition: "width 0.3s" }} />
              </div>
            </div>

            {/* Step list */}
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              {items.map((item) => {
                const rec = solvedMap[item.challenge.id];
                return (
                  <button
                    key={item.challenge.id}
                    onClick={() => onSelectChallenge(item.challenge.slug, false)}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "7px 10px",
                      borderRadius: "6px",
                      border: "1px solid #1f2937",
                      background: "#0d1117",
                      color: "#e2e8f0",
                      cursor: "pointer",
                      fontSize: "12.5px",
                      textAlign: "right",
                    }}
                  >
                    <span>
                      {rec ? "✅" : `0${item.step_order}`} {item.challenge.title}
                    </span>
                    {rec && <span style={{ color: "#34d399", fontWeight: 600 }}>{rec.score}</span>}
                  </button>
                );
              })}
            </div>

            {nextItem && (
              <div style={{ display: "flex", gap: "8px", marginTop: "auto", paddingTop: "6px" }}>
                <button
                  onClick={() => onSelectChallenge(nextItem.challenge.slug, false)}
                  style={{
                    flex: 1,
                    padding: "8px 12px",
                    borderRadius: "6px",
                    border: "none",
                    background: "#1f6feb",
                    color: "#fff",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "13px",
                  }}
                >
                  {solvedItems.length > 0 ? "המשך שלב הבא ➔" : "התחל מסלול ➔"}
                </button>
                <button
                  onClick={() => onSelectChallenge(nextItem.challenge.slug, true)}
                  title="התחל במצב ראיון עם טיימר ונעילה"
                  style={{
                    padding: "8px 10px",
                    borderRadius: "6px",
                    border: "1px solid #f59e0b",
                    background: "rgba(245,158,11,0.12)",
                    color: "#fbbf24",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  🔒 ראיון
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
