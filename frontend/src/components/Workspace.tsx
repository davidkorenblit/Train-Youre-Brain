// ============================================================================
// CodeReview Arena - GitHub PR Native 3-Pane Workspace (Zero Emojis)
// ============================================================================

import React, { useState, useMemo, useRef, useEffect } from "react";
import { clampPaneWidth } from "../utils/lockdownUtils";
import {
  ChallengeDetail,
  UserComment,
  SubmitReviewResponse,
  AuthUser,
  SolvedRecord,
  PRFile,
  ReportLanguage,
  ReviewMode,
  IntegrityTelemetry,
} from "../types";
import { getChallengeHebrewSummary } from "../data/challengeSummaries";
import { PRDiffEditor } from "./PRDiffEditor";
import { InlineCommentForm } from "./InlineCommentForm";
import { MarkdownViewer } from "./MarkdownViewer";
import { FollowUpModal } from "./FollowUpModal";
import {
  IconArrowRight,
  IconArrowLeft,
  IconLock,
  IconCheck,
  IconX,
  IconMessageSquare,
  IconGitCompare,
  IconFileCode,
} from "./Icons";

interface WorkspaceProps {
  challenge: ChallengeDetail;
  comments: UserComment[];
  authUser: AuthUser | null;
  solvedRecord?: SolvedRecord;
  isSubmitting: boolean;
  evaluationResponse: SubmitReviewResponse | null;
  reportLanguage: ReportLanguage;
  onChangeReportLanguage: (lang: ReportLanguage) => void;
  showFollowUpModal: boolean;
  isSubmittingFollowUp: boolean;
  onSubmitFollowUp: (answers: { question: string; answer: string }[]) => void;
  onSkipFollowUp: () => void;
  mode?: ReviewMode;
  onToggleInterviewMode?: () => void;
  lockdownBanner?: React.ReactNode;
  lockdownNoPaste?: boolean;
  telemetry?: IntegrityTelemetry;
  onOpenReport?: (submissionId: string) => void;
  onBackToHub: () => void;
  onSaveComment: (comment: UserComment) => void;
  onDeleteComment: (lineNumber: number, filePath?: string) => void;
  onSubmitReview: () => void;
  onNextChallenge: () => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({
  challenge,
  comments,
  authUser,
  solvedRecord,
  isSubmitting,
  evaluationResponse,
  reportLanguage,
  onChangeReportLanguage,
  showFollowUpModal,
  isSubmittingFollowUp,
  onSubmitFollowUp,
  onSkipFollowUp,
  mode = "practice",
  onToggleInterviewMode,
  lockdownBanner,
  lockdownNoPaste = false,
  onOpenReport,
  onBackToHub,
  onSaveComment,
  onDeleteComment,
  onSubmitReview,
  onNextChallenge,
}) => {
  const prFiles: PRFile[] = useMemo(() => {
    if (Array.isArray(challenge.pr_files) && challenge.pr_files.length > 0) {
      return challenge.pr_files;
    }
    return [
      {
        path: `${challenge.slug}.py`,
        language: challenge.language || "python",
        base_code: challenge.base_code || undefined,
        buggy_code: challenge.buggy_code,
      },
    ];
  }, [challenge]);

  const [activeFilePath, setActiveFilePath] = useState<string>(prFiles[0]?.path || `${challenge.slug}.py`);
  const [activeLineForComment, setActiveLineForComment] = useState<number | null>(null);
  const [showSolutionDiff, setShowSolutionDiff] = useState(false);

  // Resizable Split Pane widths (RTL: Briefing is on the right, Findings on the left)
  const [briefingWidth, setBriefingWidth] = useState<number>(() => {
    const saved = Number(localStorage.getItem("cr_ws_briefing_w"));
    return saved ? clampPaneWidth(saved, 220, 560) : 320;
  });
  const [findingsWidth, setFindingsWidth] = useState<number>(() => {
    const saved = Number(localStorage.getItem("cr_ws_findings_w"));
    return saved ? clampPaneWidth(saved, 250, 560) : 330;
  });
  const [draggingPane, setDraggingPane] = useState<"briefing" | "findings" | null>(null);
  const dragStartRef = useRef<{ x: number; startWidth: number }>({ x: 0, startWidth: 320 });

  useEffect(() => {
    if (!draggingPane) return;
    const onMouseMove = (e: MouseEvent) => {
      const { x, startWidth } = dragStartRef.current;
      if (draggingPane === "briefing") {
        // RTL: Briefing is on the right; dragging left (clientX decreases) widens it
        const next = clampPaneWidth(startWidth + (x - e.clientX), 220, 560);
        setBriefingWidth(next);
        localStorage.setItem("cr_ws_briefing_w", String(next));
      } else {
        // RTL: Findings is on the left; dragging right (clientX increases) widens it
        const next = clampPaneWidth(startWidth + (e.clientX - x), 250, 560);
        setFindingsWidth(next);
        localStorage.setItem("cr_ws_findings_w", String(next));
      }
    };
    const onMouseUp = () => setDraggingPane(null);

    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [draggingPane]);

  const startResize = (pane: "briefing" | "findings", e: React.MouseEvent) => {
    e.preventDefault();
    dragStartRef.current = {
      x: e.clientX,
      startWidth: pane === "briefing" ? briefingWidth : findingsWidth,
    };
    setDraggingPane(pane);
  };

  const resolvedActivePath = prFiles.some((f) => f.path === activeFilePath)
    ? activeFilePath
    : prFiles[0]?.path || `${challenge.slug}.py`;

  const hebrew = getChallengeHebrewSummary(challenge.slug);
  const evaluation = evaluationResponse?.evaluation;
  const activeExistingComment = comments.find(
    (c) =>
      c.line_number === activeLineForComment &&
      (!c.file_path || c.file_path === resolvedActivePath)
  );

  const handleLineClick = (lineNumber: number, _topPx: number, filePath: string) => {
    setActiveFilePath(filePath);
    setActiveLineForComment(lineNumber);
  };

  const handleSaveAndClose = (comment: UserComment) => {
    onSaveComment({ ...comment, file_path: resolvedActivePath });
    setActiveLineForComment(null);
  };

  const getHireColor = (signal?: string) => {
    if (signal === "Strong Hire" || signal === "Hire") return "var(--status-green)";
    if (signal === "Leaning No") return "var(--status-amber)";
    return "var(--status-red)";
  };

  return (
    <div className="ws-root">
      {lockdownBanner}

      {/* 1. Slim GitHub PR Top Header */}
      <header className="ws-header">
        <div className="ws-header-left">
          <button type="button" onClick={onBackToHub} className="btn btn-ghost" style={{ padding: "5px 8px" }}>
            <IconArrowRight size={14} />
            <span>חזרה</span>
          </button>
          <span className="hub-divider">/</span>
          <div className="ws-title-group">
            <h2 className="ws-title">{hebrew ? hebrew.hebrewTitle : challenge.title}</h2>
            <span className="ws-slug ltr-mono">{resolvedActivePath}</span>
          </div>
        </div>

        <div className="ws-header-right">
          {onToggleInterviewMode && (
            <button
              type="button"
              onClick={onToggleInterviewMode}
              className="btn"
              style={{
                padding: "4px 10px",
                fontSize: "12px",
                borderColor: mode === "interview" ? "rgba(234,179,8,0.45)" : undefined,
                color: mode === "interview" ? "#facc15" : "var(--text-muted)",
              }}
            >
              <IconLock size={13} />
              <span>{mode === "interview" ? "Interview Mode" : "מצב ראיון"}</span>
            </button>
          )}
          <span className="pr-level-tag">
            <span className={`status-dot level-${challenge.level}`} />
            <span className="ltr-mono" style={{ fontSize: "12px" }}>L{challenge.level}</span>
          </span>
          {solvedRecord && (
            <span className="pr-score-badge num-tabular">
              <IconCheck size={12} />
              <span>{solvedRecord.score}</span>
            </span>
          )}
          {authUser && (
            <span className="ltr-mono" style={{ fontSize: "12px", color: "var(--text-dim)" }}>
              @{authUser.username}
            </span>
          )}
        </div>
      </header>

      {/* 2. 3-Pane Resizable Workspace Body */}
      <div
        className="ws-body"
        style={{
          gridTemplateColumns: `${briefingWidth}px 5px minmax(360px, 1fr) 5px ${findingsWidth}px`,
        }}
      >
        {/* PANE 1: Briefing & Technical Spec */}
        <aside className="ws-pane ws-pane-briefing">
          {hebrew && (
            <div className="ws-brief-section">
              <span className="ws-brief-label">תקציר המשימה</span>
              <p className="ws-brief-text">{hebrew.summary}</p>
              <span className="ws-brief-label" style={{ marginTop: "6px" }}>התנהגות מצופה</span>
              <p className="ws-brief-text" style={{ color: "var(--text-muted)" }}>{hebrew.expectedBehavior}</p>
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <span className="ws-brief-label">Technical Specification</span>
            <div className="ws-readme-body">
              <MarkdownViewer content={challenge.context_prompt} showHebrewIntro={false} />
            </div>
          </div>
        </aside>

        {/* RESIZER 1: Briefing <-> Editor */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="שנה רוחב פאנל ההסבר"
          tabIndex={0}
          className={`ws-resizer ${draggingPane === "briefing" ? "active" : ""}`}
          onMouseDown={(e) => startResize("briefing", e)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") setBriefingWidth((w) => clampPaneWidth(w + 24, 220, 560));
            if (e.key === "ArrowRight") setBriefingWidth((w) => clampPaneWidth(w - 24, 220, 560));
          }}
        />

        {/* PANE 2: Center - PR Diff & Multi-file Monaco Editor */}
        <main className="ws-pane ws-pane-editor">
          <div className="ws-editor-content" style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ flex: 1, minHeight: 0 }}>
              <PRDiffEditor
                files={prFiles}
                activeFilePath={resolvedActivePath}
                onSelectFile={(path) => {
                  setActiveFilePath(path);
                  setActiveLineForComment(null);
                }}
                comments={comments}
                activeLineForComment={activeLineForComment}
                onLineClick={handleLineClick}
                solutionCode={evaluationResponse?.solution_code}
                showSolutionDiff={showSolutionDiff}
              />
            </div>

            {activeLineForComment !== null && (
              <InlineCommentForm
                lineNumber={activeLineForComment}
                filePath={resolvedActivePath}
                existingComment={activeExistingComment}
                onSave={handleSaveAndClose}
                onCancel={() => setActiveLineForComment(null)}
              />
            )}
          </div>
        </main>

        {/* RESIZER 2: Editor <-> Findings */}
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="שנה רוחב פאנל הממצאים"
          tabIndex={0}
          className={`ws-resizer ${draggingPane === "findings" ? "active" : ""}`}
          onMouseDown={(e) => startResize("findings", e)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") setFindingsWidth((w) => clampPaneWidth(w + 24, 250, 560));
            if (e.key === "ArrowLeft") setFindingsWidth((w) => clampPaneWidth(w - 24, 250, 560));
          }}
        />

        {/* PANE 3: Findings & AI Rubric Inspector */}
        <aside className="ws-pane ws-pane-findings">
          <div className="ws-findings-header">
            <h3 className="num-tabular">ממצאי סקירה ({comments.length})</h3>
            <div style={{ display: "flex", gap: "4px" }} title="שפת המשוב וה-Scorecard">
              {(["he", "en"] as ReportLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onChangeReportLanguage(lang)}
                  className="btn"
                  style={{
                    padding: "2px 7px",
                    fontSize: "11px",
                    background: reportLanguage === lang ? "var(--bg-hover)" : "transparent",
                    borderColor: reportLanguage === lang ? "var(--border-strong)" : "transparent",
                    color: reportLanguage === lang ? "var(--text-main)" : "var(--text-dim)",
                  }}
                >
                  {lang === "he" ? "עברית" : "EN"}
                </button>
              ))}
            </div>
          </div>

          <div className="ws-findings-list">
            {comments.length === 0 ? (
              <div className="ws-findings-empty">
                <IconMessageSquare size={20} />
                <p>אין ממצאים עדיין</p>
                <span>לחץ על מספר שורה בקוד כדי להוסיף הערת Review.</span>
              </div>
            ) : (
              comments.map((c) => (
                <div key={`${c.file_path || "default"}-${c.line_number}`} className="ws-comment-card">
                  <div className="ws-comment-card-top">
                    <span className="ws-comment-line ltr-mono">
                      {prFiles.length > 1 && c.file_path ? `${c.file_path}:` : "L"}
                      {c.line_number}
                    </span>
                    <span className={`ws-comment-severity ${c.severity.toLowerCase()}`}>
                      {c.severity}
                    </span>
                    <button
                      type="button"
                      className="btn-icon"
                      onClick={() => onDeleteComment(c.line_number, c.file_path)}
                      title="מחק הערה"
                      aria-label="מחק הערה"
                    >
                      <IconX size={13} />
                    </button>
                  </div>
                  <p className="ws-comment-text">{c.comment}</p>
                  {c.suggested_fix && (
                    <div className="ws-comment-fix">
                      <span>הצעת תיקון:</span>
                      <code>{c.suggested_fix}</code>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="ws-findings-action">
            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%", padding: "9px 14px" }}
              onClick={onSubmitReview}
              disabled={comments.length === 0 || isSubmitting}
            >
              {isSubmitting ? "מעריך ביקורת..." : `הגש Review להערכה (${comments.length})`}
            </button>
          </div>

          {/* Evaluation & 4-Metric Rubric */}
          {evaluation && (
            <div className="ws-ai-evaluation-box">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="ws-brief-label">תוצאות הערכה</span>
                <strong className="num-tabular" style={{ fontSize: "16px" }}>
                  {evaluation.score} / 100
                </strong>
              </div>

              {evaluation.rubric && (
                <div
                  style={{
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border-subtle)",
                    borderRadius: "var(--radius-sm)",
                    padding: "10px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "7px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12px" }}>
                    <strong style={{ color: getHireColor(evaluation.rubric.hire_signal) }}>
                      {evaluation.rubric.hire_signal}
                    </strong>
                    <span style={{ color: "var(--text-muted)" }}>
                      {evaluation.rubric.seniority_estimate}
                    </span>
                  </div>
                  {[
                    ["זיהוי באגים", evaluation.rubric.bug_detection],
                    ["Signal-to-Noise", evaluation.rubric.signal_to_noise],
                    ["איכות פתרון", evaluation.rubric.solution_quality],
                    ["תקשורת", evaluation.rubric.communication],
                  ].map(([label, val]) => (
                    <div key={String(label)}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "var(--text-muted)", marginBottom: "3px" }}>
                        <span>{label}</span>
                        <span className="num-tabular">{val}%</span>
                      </div>
                      <div style={{ height: "3px", background: "var(--bg-hover)", borderRadius: "2px", overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${val}%`,
                            height: "100%",
                            background: Number(val) >= 75 ? "var(--status-green)" : Number(val) >= 50 ? "var(--status-amber)" : "var(--status-red)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <p style={{ fontSize: "12.5px", color: "var(--text-secondary)", lineHeight: 1.55 }}>
                {evaluation.ai_feedback}
              </p>

              {evaluation.followup_summary && (
                <p style={{ fontSize: "12px", color: "var(--text-muted)", borderTop: "1px solid var(--border-subtle)", paddingTop: "6px" }}>
                  <strong>Follow-up:</strong> {evaluation.followup_summary}
                </p>
              )}

              <div style={{ display: "flex", gap: "8px", fontSize: "11.5px", color: "var(--text-muted)" }} className="num-tabular">
                <span>פגיעות: <strong style={{ color: "var(--status-green)" }}>{evaluation.true_positives.length}</strong></span>
                <span>שווא: <strong style={{ color: "var(--status-amber)" }}>{evaluation.false_positives.length}</strong></span>
                <span>פוספסו: <strong style={{ color: "var(--status-red)" }}>{evaluation.false_negatives.length}</strong></span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}>
                {evaluationResponse?.solution_code && (
                  <button
                    type="button"
                    className="btn"
                    style={{ width: "100%", fontSize: "12px" }}
                    onClick={() => setShowSolutionDiff((prev) => !prev)}
                  >
                    <IconGitCompare size={13} />
                    <span>{showSolutionDiff ? "חזור לקוד הפגום" : "השווה מול הפתרון ב-Diff"}</span>
                  </button>
                )}

                {evaluationResponse?.submission_id && onOpenReport && (
                  <button
                    type="button"
                    className="btn"
                    style={{ width: "100%", fontSize: "12px" }}
                    onClick={() => onOpenReport(evaluationResponse.submission_id)}
                  >
                    <IconFileCode size={13} />
                    <span>פתח Candidate Scorecard</span>
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%", fontSize: "12.5px" }}
                  onClick={onNextChallenge}
                >
                  <span>לאתגר הבא</span>
                  <IconArrowLeft size={13} />
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* AI Interview Follow-up Q&A Modal */}
      {showFollowUpModal && evaluation?.followup_questions && evaluation.followup_questions.length > 0 && (
        <FollowUpModal
          questions={evaluation.followup_questions}
          reportLanguage={reportLanguage}
          isSubmitting={isSubmittingFollowUp}
          lockdownNoPaste={lockdownNoPaste}
          onSubmitAnswers={onSubmitFollowUp}
          onSkip={onSkipFollowUp}
        />
      )}
    </div>
  );
};
