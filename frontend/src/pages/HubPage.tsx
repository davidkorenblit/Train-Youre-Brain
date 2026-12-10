// ============================================================================
// CodeReview Arena - Linear Minimal Dark Hub (PR Table + Interview Tracks)
// Zero Card-ception • Zero Emojis • Accessible Semantic Table & Tabs
// ============================================================================

import React, { useState, useMemo } from "react";
import { ChallengeMetadata, SolvedRecord, AuthUser, InterviewTrack } from "../types";
import { getChallengeHebrewSummary } from "../data/challengeSummaries";
import { TracksView } from "../components/TracksView";
import {
  IconGitPullRequest,
  IconSearch,
  IconCheck,
  IconLayers,
  IconLogOut,
  IconGithub,
  IconLock,
  IconBarChart,
} from "../components/Icons";

interface HubPageProps {
  challenges: ChallengeMetadata[];
  tracks: InterviewTrack[];
  solvedMap: Record<string, SolvedRecord>;
  authUser: AuthUser | null;
  showAdminLink?: boolean;
  onOpenAdmin?: () => void;
  onSelectChallenge: (slug: string, interviewMode?: boolean) => void;
  onSignOut: () => void;
  onLoginWithGithub: () => void;
}

export const HubPage: React.FC<HubPageProps> = ({
  challenges,
  tracks,
  solvedMap,
  authUser,
  showAdminLink = false,
  onOpenAdmin,
  onSelectChallenge,
  onSignOut,
  onLoginWithGithub,
}) => {
  const [activeTab, setActiveTab] = useState<"library" | "tracks">("library");
  const [selectedLevel, setSelectedLevel] = useState<number | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const solvedCount = Object.keys(solvedMap).length;
  const totalCount = challenges.length;
  const progressPercent = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  const levelCounts = useMemo(
    () => ({
      1: challenges.filter((c) => c.level === 1).length,
      2: challenges.filter((c) => c.level === 2).length,
      3: challenges.filter((c) => c.level === 3).length,
      4: challenges.filter((c) => c.level === 4).length,
    }),
    [challenges]
  );

  const filteredChallenges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return challenges.filter((c) => {
      if (selectedLevel !== "all" && c.level !== selectedLevel) return false;
      if (!q) return true;
      const summary = getChallengeHebrewSummary(c.slug);
      return (
        c.title.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        (summary?.hebrewTitle.toLowerCase().includes(q) ?? false) ||
        (summary?.category.toLowerCase().includes(q) ?? false)
      );
    });
  }, [challenges, selectedLevel, searchQuery]);

  const levelLabel = (lvl: number) =>
    lvl === 1 ? "Easy" : lvl === 2 ? "Logic" : lvl === 3 ? "Engineering" : "Security CVE";

  return (
    <div className="hub-root">
      {/* 1. Minimal Top Bar */}
      <header className="hub-topbar">
        <div className="hub-brand">
          <div className="hub-brand-mark">
            <IconGitPullRequest size={15} />
          </div>
          <h1 className="hub-title ltr-mono">CodeReview Arena</h1>
          <span className="hub-divider">/</span>
          <span className="hub-subtitle">סימולטור ראיונות Code Review</span>
        </div>

        <div className="hub-topbar-actions">
          <div className="hub-progress-pill" title="התקדמות כללית">
            <span className="num-tabular">
              {solvedCount}/{totalCount} ({progressPercent}%)
            </span>
            <div className="hub-mini-bar">
              <div className="hub-mini-bar-fill" style={{ width: `${progressPercent}%` }} />
            </div>
          </div>

          {showAdminLink && onOpenAdmin && (
            <button type="button" className="btn" onClick={onOpenAdmin}>
              <IconBarChart size={14} />
              <span>Admin</span>
            </button>
          )}

          {authUser ? (
            <div className="hub-user-pill">
              {authUser.avatar_url && (
                <img src={authUser.avatar_url} alt={authUser.username} className="hub-avatar" />
              )}
              <span className="ltr-mono">@{authUser.username}</span>
              <button
                type="button"
                onClick={onSignOut}
                className="btn-icon"
                title="התנתק"
                aria-label="התנתק"
              >
                <IconLogOut size={14} />
              </button>
            </div>
          ) : (
            <button type="button" onClick={onLoginWithGithub} className="btn btn-primary">
              <IconGithub size={14} />
              <span>התחבר עם GitHub</span>
            </button>
          )}
        </div>
      </header>

      {/* 2. Flat Navigation Tabs & Filters */}
      <div className="hub-toolbar">
        <div className="hub-tabs" role="tablist" aria-label="תצוגת אתגרים">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "library"}
            className={`hub-tab ${activeTab === "library" ? "active" : ""}`}
            onClick={() => setActiveTab("library")}
          >
            <IconGitPullRequest size={14} />
            <span>ספריית PRs ({totalCount})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "tracks"}
            className={`hub-tab ${activeTab === "tracks" ? "active" : ""}`}
            onClick={() => setActiveTab("tracks")}
          >
            <IconLayers size={14} />
            <span>מסלולי הכנה ({tracks.length})</span>
          </button>
        </div>

        {activeTab === "library" && (
          <div className="hub-filters">
            <div className="hub-search-wrap">
              <IconSearch size={14} className="hub-search-icon" />
              <input
                type="search"
                className="hub-search-input"
                placeholder="חיפוש לפי פרויקט או כותרת..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="חיפוש אתגרי קוד"
              />
            </div>

            <button
              type="button"
              className={`filter-pill ${selectedLevel === "all" ? "active" : ""}`}
              onClick={() => setSelectedLevel("all")}
            >
              הכל ({totalCount})
            </button>
            {[1, 2, 3, 4].map((lvl) => (
              <button
                key={lvl}
                type="button"
                className={`filter-pill ${selectedLevel === lvl ? "active" : ""}`}
                onClick={() => setSelectedLevel(lvl)}
              >
                <span className={`status-dot level-${lvl}`} />
                <span>
                  L{lvl} {levelLabel(lvl)} ({levelCounts[lvl as 1 | 2 | 3 | 4]})
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 3. Main Content: Tracks OR Dense PR Table */}
      {activeTab === "tracks" ? (
        <TracksView
          tracks={tracks}
          solvedMap={solvedMap}
          onSelectChallenge={onSelectChallenge}
        />
      ) : (
        <div className="pr-table-wrap">
          <table className="pr-table">
            <thead>
              <tr>
                <th scope="col" style={{ width: "44px" }}>סטטוס</th>
                <th scope="col">Pull Request</th>
                <th scope="col">רמה</th>
                <th scope="col">ציון</th>
                <th scope="col" style={{ width: "160px" }}>פעולה</th>
              </tr>
            </thead>
            <tbody>
              {filteredChallenges.map((c) => {
                const solved = solvedMap[c.id];
                const summary = getChallengeHebrewSummary(c.slug);
                return (
                  <tr
                    key={c.id}
                    onClick={() => onSelectChallenge(c.slug, false)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectChallenge(c.slug, false);
                      }
                    }}
                  >
                    <td>
                      {solved ? (
                        <span style={{ color: "var(--status-green)" }} title="פוענח">
                          <IconCheck size={15} />
                        </span>
                      ) : (
                        <span className="status-dot muted" title="טרם נפתר" />
                      )}
                    </td>
                    <td>
                      <div className="pr-title-cell">
                        <span className="pr-title-main">
                          {summary ? summary.hebrewTitle : c.title}
                        </span>
                        <span className="pr-title-sub ltr-mono">{c.slug}.py</span>
                      </div>
                    </td>
                    <td>
                      <span className="pr-level-tag">
                        <span className={`status-dot level-${c.level}`} />
                        <span>L{c.level} • {levelLabel(c.level)}</span>
                      </span>
                    </td>
                    <td className="num-tabular">
                      {solved ? (
                        <span className="pr-score-badge">{solved.score} / 100</span>
                      ) : (
                        <span className="pr-unsolved">—</span>
                      )}
                    </td>
                    <td onClick={(e) => e.stopPropagation()}>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: "4px 10px", fontSize: "12px" }}
                          onClick={() => onSelectChallenge(c.slug, false)}
                        >
                          סקירה
                        </button>
                        <button
                          type="button"
                          className="btn btn-ghost"
                          style={{ padding: "4px 8px", fontSize: "12px" }}
                          title="התחל במצב ראיון נעול (Lockdown)"
                          onClick={() => onSelectChallenge(c.slug, true)}
                        >
                          <IconLock size={13} />
                          <span>ראיון</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredChallenges.length === 0 && (
                <tr>
                  <td colSpan={5} style={{ textAlign: "center", padding: "32px", color: "var(--text-dim)" }}>
                    לא נמצאו אתגרים תואמים לחיפוש.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
