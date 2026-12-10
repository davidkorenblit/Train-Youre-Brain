// ============================================================================
// CodeReview Arena - Structured Interview Tracks View (Linear Minimal Dark)
// ============================================================================

import React from "react";
import { InterviewTrack, SolvedRecord } from "../types";
import { getChallengeHebrewSummary } from "../data/challengeSummaries";
import { IconCheck, IconClock, IconLock, IconArrowLeft } from "./Icons";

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
      <div className="panel" style={{ textAlign: "center", color: "var(--text-dim)", padding: "36px" }}>
        אין מסלולי הכנה זמינים כרגע.
      </div>
    );
  }

  return (
    <div className="tracks-grid">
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
        const dotClass =
          track.category === "security"
            ? "level-3"
            : track.category === "backend"
            ? "level-2"
            : "level-1";

        return (
          <section key={track.id} className="track-panel">
            <div className="track-meta">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <span className={`status-dot ${dotClass}`} />
                <span>{track.difficulty}</span>
              </span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }} className="num-tabular">
                <IconClock size={13} />
                <span>{track.estimated_minutes} דק'</span>
                {avgScore !== null && (
                  <strong style={{ color: "var(--status-green)", marginRight: "6px" }}>
                    • ממוצע {avgScore}
                  </strong>
                )}
              </span>
            </div>

            <div>
              <h2 className="track-title">{track.title_he}</h2>
              <p className="track-desc">{track.description_he}</p>
            </div>

            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: "12px",
                  color: "var(--text-dim)",
                  marginBottom: "6px",
                }}
              >
                <span>התקדמות</span>
                <span className="num-tabular">
                  {solvedItems.length}/{items.length} ({pct}%)
                </span>
              </div>
              <div className="track-progress-bar">
                <div className="track-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="track-steps">
              {items.map((item) => {
                const rec = solvedMap[item.challenge.id];
                const summary = getChallengeHebrewSummary(item.challenge.slug);
                return (
                  <button
                    key={item.challenge.id}
                    type="button"
                    className="track-step-row"
                    onClick={() => onSelectChallenge(item.challenge.slug, false)}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
                      {rec ? (
                        <span style={{ color: "var(--status-green)" }}>
                          <IconCheck size={13} />
                        </span>
                      ) : (
                        <span className="ltr-mono" style={{ fontSize: "11px", color: "var(--text-dim)" }}>
                          0{item.step_order}
                        </span>
                      )}
                      <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {summary ? summary.hebrewTitle : item.challenge.title}
                      </span>
                    </span>
                    {rec && (
                      <span className="num-tabular" style={{ color: "var(--status-green)", fontSize: "11.5px", fontWeight: 600 }}>
                        {rec.score}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {nextItem && (
              <div style={{ display: "flex", gap: "8px", marginTop: "auto" }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => onSelectChallenge(nextItem.challenge.slug, false)}
                >
                  <span>{solvedItems.length > 0 ? "המשך לשלב הבא" : "התחל מסלול"}</span>
                  <IconArrowLeft size={14} />
                </button>
                <button
                  type="button"
                  className="btn"
                  title="התחל במצב ראיון נעול"
                  onClick={() => onSelectChallenge(nextItem.challenge.slug, true)}
                >
                  <IconLock size={13} />
                  <span>ראיון</span>
                </button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
