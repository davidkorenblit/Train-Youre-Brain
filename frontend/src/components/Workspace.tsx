// ============================================================================
// CodeReview Arena - 3-Pane Balanced Workspace Component (v2.0)
// Supports PR Diff + Multi-file, 4-Metric Interview Rubric, AI Follow-up,
// and Exam Lockdown Mode (wired in Sprint 2)
// ============================================================================

import React, { useState, useMemo } from "react";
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
  const [commentFormTopPx, setCommentFormTopPx] = useState(40);
  const [showSolutionDiff, setShowSolutionDiff] = useState(false);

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

  const handleLineClick = (lineNumber: number, topPx: number, filePath: string) => {
    setActiveFilePath(filePath);
    setActiveLineForComment(lineNumber);
    setCommentFormTopPx(topPx);
  };

  const handleSaveAndClose = (comment: UserComment) => {
    onSaveComment({ ...comment, file_path: resolvedActivePath });
    setActiveLineForComment(null);
  };

  const getHireColor = (signal?: string) => {
    if (signal === "Strong Hire") return "#10b981";
    if (signal === "Hire") return "#34d399";
    if (signal === "Leaning No") return "#f59e0b";
    return "#ef4444";
  };

  return (
    <div className="ws-root">
      {lockdownBanner}

      {/* 1. Workspace Top Navigation Header */}
      <header className="ws-header">
        <div className="ws-header-left">
          <button onClick={onBackToHub} className="ws-btn-back" title="חזרה לקטלוג האתגרים">
            ← חזרה לקטלוג האתגרים
          </button>
          <div className="ws-title-group">
            <h2 className="ws-title">
              {hebrew ? hebrew.hebrewTitle : challenge.title}
            </h2>
            <span className="ws-slug">({resolvedActivePath})</span>
          </div>
        </div>

        <div className="ws-header-right" style={{ gap: "8px" }}>
          {onToggleInterviewMode && (
            <button
              onClick={onToggleInterviewMode}
              style={{
                padding: "4px 10px",
                borderRadius: "6px",
                border: mode === "interview" ? "1px solid #f59e0b" : "1px solid #30363d",
                background: mode === "interview" ? "rgba(245,158,11,0.18)" : "transparent",
                color: mode === "interview" ? "#fbbf24" : "#94a3b8",
                fontSize: "12px",
                cursor: "pointer",
                fontWeight: 600,
              }}
              title="הפעל/כבה מצב ראיון עם טיימר ונעילה"
            >
              {mode === "interview" ? "🔒 Interview Mode פעיל" : "⏱️ מצב ראיון (Lockdown)"}
            </button>
          )}
          <span className={`ws-level-badge level-${challenge.level}`}>
            Level {challenge.level}
          </span>
          {solvedRecord && (
            <span className="ws-solved-badge">
              ✅ פוענח ({solvedRecord.score} נק')
            </span>
          )}
          {authUser && (
            <span className="ws-user-chip">@{authUser.username}</span>
          )}
        </div>
      </header>

      {/* 2. Main 3-Pane Body */}
      <div className="ws-body">
        {/* PANE 1: Context & Briefing */}
        <aside className="ws-pane ws-pane-briefing">
          {hebrew && (
            <div className="ws-hebrew-card">
              <div className="ws-hebrew-header">
                <span className="ws-tag-hebrew">💡 תמצית בעברית</span>
                <span className="ws-hebrew-category">{hebrew.category}</span>
              </div>
              <h3 className="ws-hebrew-title">{hebrew.hebrewTitle}</h3>
              <p className="ws-hebrew-text">{hebrew.summary}</p>
            </div>
          )}

          <div className="ws-english-readme-container">
            <div className="ws-readme-header">
              <span>📖 PR Context & Specification</span>
            </div>
            <div className="ws-readme-body">
              <MarkdownViewer
                content={challenge.context_prompt}
                showHebrewIntro={false}
              />
            </div>
          </div>
        </aside>

        {/* PANE 2: Center - PR Diff & Multi-file Monaco Editor */}
        <main className="ws-pane ws-pane-editor">
          <div className="ws-editor-header">
            <div className="ws-file-meta">
              <span>📄</span>
              <strong>{resolvedActivePath}</strong>
              <span className="ws-lang-tag">{challenge.language || "python"}</span>
            </div>
            <div className="ws-editor-hint">
              <span>לחץ על שורה בצד ה-Modified להוספת הערת ביקורת 💬</span>
            </div>
          </div>

          <div className="ws-editor-content">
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

            {activeLineForComment !== null && (
              <InlineCommentForm
                lineNumber={activeLineForComment}
                topPx={commentFormTopPx}
                existingComment={activeExistingComment}
                onSave={handleSaveAndClose}
                onCancel={() => setActiveLineForComment(null)}
              />
            )}
          </div>
        </main>

        {/* PANE 3: Findings & AI Review Inspector */}
        <aside className="ws-pane ws-pane-findings">
          <div className="ws-findings-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3>ממצאי ביקורת ({comments.length})</h3>
              <span className="ws-findings-sub">הערות שהוספת לשורות הקוד</span>
            </div>
            <div style={{ display: "flex", gap: "4px" }} title="שפת משוב ה-AI וה-Scorecard">
              {(["he", "en"] as ReportLanguage[]).map((lang) => (
                <button
                  key={lang}
                  onClick={() => onChangeReportLanguage(lang)}
                  style={{
                    padding: "3px 7px",
                    borderRadius: "5px",
                    fontSize: "11px",
                    cursor: "pointer",
                    border: reportLanguage === lang ? "1px solid #58a6ff" : "1px solid #30363d",
                    background: reportLanguage === lang ? "#1f6feb" : "transparent",
                    color: "#e6edf3",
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
                <span>🔍</span>
                <p>עדיין לא הוספת ממצאים.</p>
                <small>עבור על הקוד במרכז, לחץ על שורות בעייתיות והוסף הערה מנומקת.</small>
              </div>
            ) : (
              comments.map((c) => (
                <div key={`${c.file_path || "default"}-${c.line_number}`} className="ws-comment-card">
                  <div className="ws-comment-card-top">
                    <span className="ws-comment-line">
                      {prFiles.length > 1 && c.file_path ? `${c.file_path}:` : "שורה "}
                      {c.line_number}
                    </span>
                    <span className={`ws-comment-severity ${c.severity.toLowerCase()}`}>
                      {c.severity}
                    </span>
                    <button
                      className="ws-btn-delete-comment"
                      onClick={() => onDeleteComment(c.line_number, c.file_path)}
                      title="מחק ממצא"
                    >
                      ✕
                    </button>
                  </div>
                  <p className="ws-comment-text">{c.comment}</p>
                  {c.suggested_fix && (
                    <div className="ws-comment-fix">
                      <span className="ws-fix-label">הצעת תיקון:</span>
                      <code>{c.suggested_fix}</code>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="ws-findings-action">
            <button
              className="ws-btn-submit"
              onClick={onSubmitReview}
              disabled={comments.length === 0 || isSubmitting}
            >
              {isSubmitting ? "שופט את הביקורת... ⏳" : `🚀 שלח לבדיקת AI (${comments.length})`}
            </button>
          </div>

          {/* AI Evaluation Result Card + 4-Metric Interview Rubric */}
          {evaluation && (
            <div className="ws-ai-evaluation-box">
              <div className="ws-eval-header">
                <h4>🤖 תוצאות שפיטת AI:</h4>
                <div className="ws-eval-score">
                  <strong>{evaluation.score}</strong> / 100
                </div>
              </div>

              {evaluation.rubric && (
                <div
                  style={{
                    background: "rgba(15,23,42,0.7)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                    padding: "10px",
                    marginBottom: "10px",
                    fontSize: "12px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                    <span
                      style={{
                        fontWeight: 700,
                        color: getHireColor(evaluation.rubric.hire_signal),
                      }}
                    >
                      Hire Signal: {evaluation.rubric.hire_signal}
                    </span>
                    <span style={{ color: "#94a3b8" }}>
                      רמה משוערת: <strong style={{ color: "#e2e8f0" }}>{evaluation.rubric.seniority_estimate}</strong>
                    </span>
                  </div>
                  {[
                    ["זיהוי באגים", evaluation.rubric.bug_detection],
                    ["Signal-to-Noise", evaluation.rubric.signal_to_noise],
                    ["איכות פתרון", evaluation.rubric.solution_quality],
                    ["תקשורת", evaluation.rubric.communication],
                  ].map(([label, val]) => (
                    <div key={String(label)} style={{ marginBottom: "5px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "11px", color: "#cbd5e1" }}>
                        <span>{label}</span>
                        <span>{val}%</span>
                      </div>
                      <div style={{ height: "5px", background: "rgba(255,255,255,0.08)", borderRadius: "4px", overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${val}%`,
                            height: "100%",
                            background: Number(val) >= 75 ? "#10b981" : Number(val) >= 50 ? "#f59e0b" : "#ef4444",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="ws-eval-feedback">
                <p>{evaluation.ai_feedback}</p>
                {evaluation.followup_summary && (
                  <p style={{ marginTop: "6px", color: "#67e8f9", fontSize: "12px" }}>
                    🎤 סיכום Follow-up: {evaluation.followup_summary}
                  </p>
                )}
              </div>

              <div className="ws-eval-metrics-pills">
                <span className="ws-pill-success">🎯 {evaluation.true_positives.length} פגיעות</span>
                <span className="ws-pill-warning">⚠️ {evaluation.false_positives.length} שווא</span>
                <span className="ws-pill-danger">🔍 {evaluation.false_negatives.length} פוספסו</span>
              </div>

              {evaluationResponse?.solution_code && (
                <div className="ws-solution-drawer" style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  <button
                    className="ws-btn-toggle-solution"
                    onClick={() => setShowSolutionDiff((prev) => !prev)}
                  >
                    {showSolutionDiff ? "חזור לקוד הפגום" : "🔀 השווה מול הפתרון ב-DiffEditor"}
                  </button>
                  {evaluationResponse.submission_id && onOpenReport && (
                    <button
                      className="ws-btn-toggle-solution"
                      style={{ borderColor: "#58a6ff", color: "#58a6ff" }}
                      onClick={() => onOpenReport(evaluationResponse.submission_id)}
                    >
                      📄 פתח Scorecard מלא
                    </button>
                  )}
                </div>
              )}

              <button className="ws-btn-next-challenge" onClick={onNextChallenge}>
                המשך לאתגר הבא ➔
              </button>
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
