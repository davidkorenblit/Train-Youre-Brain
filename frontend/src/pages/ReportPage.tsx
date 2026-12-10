// ============================================================================
// CodeReview Arena - Candidate Scorecard Page (#/report/:id) — Linear Dark
// ============================================================================

import React, { useEffect, useState } from "react";
import { fetchSubmission, toggleSubmissionPublic } from "../services/api";
import { FollowUpQA, IntegrityTelemetry, ReviewEvaluation } from "../types";
import { summarizeIntegrity } from "../utils/lockdownUtils";
import {
  IconArrowRight,
  IconShare,
  IconPrinter,
  IconCheck,
  IconShield,
  IconAlertTriangle,
} from "../components/Icons";

interface ReportPageProps {
  submissionId: string;
  onBackHome: () => void;
}

export const ReportPage: React.FC<ReportPageProps> = ({ submissionId, onBackHome }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchSubmission(submissionId)
      .then((sub) => {
        setData(sub);
        setIsPublic(Boolean(sub.is_public_report));
      })
      .catch((err) => setError(err.message || "Failed to load Scorecard"))
      .finally(() => setLoading(false));
  }, [submissionId]);

  const handleCopyLink = async () => {
    try {
      if (!isPublic) {
        await toggleSubmissionPublic(submissionId, true);
        setIsPublic(true);
      }
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {}
  };

  if (loading) {
    return (
      <div className="cr-loading-screen">
        <span className="cr-spinner" />
        <p>טוען Candidate Scorecard...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="cr-loading-screen">
        <IconAlertTriangle size={20} />
        <p style={{ color: "#f87171" }}>{error || "הדו\"ח לא נמצא"}</p>
        <button type="button" className="btn" onClick={onBackHome}>
          <IconArrowRight size={14} />
          <span>חזרה לפלטפורמה</span>
        </button>
      </div>
    );
  }

  const evalObj: ReviewEvaluation = data.ai_evaluation || {};
  const rubric = data.rubric_scores || evalObj.rubric;
  const followups: FollowUpQA[] = Array.isArray(data.followup_qa) ? data.followup_qa : [];
  const telemetry: IntegrityTelemetry = data.integrity_telemetry || {};
  const integrity = summarizeIntegrity(telemetry);
  const isEn = data.report_language === "en";

  return (
    <div className="page-shell" style={{ direction: isEn ? "ltr" : "rtl" }}>
      <div className="page-container">
        {/* Top Action Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <button type="button" className="btn btn-ghost" onClick={onBackHome}>
            <IconArrowRight size={14} />
            <span>{isEn ? "Back to Arena" : "חזרה ל-CodeReview Arena"}</span>
          </button>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" className="btn" onClick={handleCopyLink}>
              {copied ? <IconCheck size={14} /> : <IconShare size={14} />}
              <span>{copied ? (isEn ? "Link Copied" : "הקישור הועתק") : (isEn ? "Share Scorecard" : "שתף קישור")}</span>
            </button>
            <button type="button" className="btn" onClick={() => window.print()}>
              <IconPrinter size={14} />
              <span>{isEn ? "Print / PDF" : "הדפס / PDF"}</span>
            </button>
          </div>
        </div>

        {/* Hero Summary */}
        <section className="panel" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
          <div>
            <span className="ws-brief-label ltr-mono">
              Candidate Scorecard • {data.mode || "practice"}
            </span>
            <h1 style={{ fontSize: "20px", fontWeight: 700, margin: "4px 0" }}>
              {data.challenges?.title || "Code Review Assessment"}
            </h1>
            <div style={{ fontSize: "12.5px", color: "var(--text-dim)" }} className="num-tabular">
              Level {data.challenges?.level || 1} • {new Date(data.created_at).toLocaleString()}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            {rubric && (
              <div style={{ textAlign: "center" }}>
                <div className="ws-brief-label">Hire Signal</div>
                <div style={{ fontSize: "15px", fontWeight: 700, color: "var(--status-green)" }}>
                  {rubric.hire_signal}
                </div>
                <div style={{ fontSize: "12px", color: "var(--text-muted)" }}>{rubric.seniority_estimate}</div>
              </div>
            )}
            <div
              style={{
                padding: "10px 18px",
                borderRadius: "var(--radius-md)",
                border: "1px solid var(--border-medium)",
                background: "var(--bg-root)",
                textAlign: "center",
              }}
            >
              <strong className="num-tabular" style={{ fontSize: "26px" }}>
                {data.total_score ?? evalObj.score ?? 0}
              </strong>
              <span style={{ fontSize: "12px", color: "var(--text-dim)" }}> / 100</span>
            </div>
          </div>
        </section>

        {/* 4-Dimension Rubric */}
        {rubric && (
          <section className="panel">
            <h2 className="ws-brief-label" style={{ marginBottom: "12px" }}>
              {isEn ? "4-Dimension Interview Rubric" : "מדדי ראיון (Interview Rubric)"}
            </h2>
            <div className="kpi-grid">
              {[
                [isEn ? "Bug Detection" : "זיהוי באגים", rubric.bug_detection],
                ["Signal-to-Noise", rubric.signal_to_noise],
                [isEn ? "Solution Quality" : "איכות פתרון", rubric.solution_quality],
                [isEn ? "Communication" : "תקשורת", rubric.communication],
              ].map(([label, val]) => (
                <div key={String(label)} style={{ background: "var(--bg-root)", padding: "12px", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "12.5px", marginBottom: "8px" }}>
                    <span style={{ color: "var(--text-muted)" }}>{label}</span>
                    <strong className="num-tabular">{val}%</strong>
                  </div>
                  <div style={{ height: "4px", background: "var(--bg-hover)", borderRadius: "2px", overflow: "hidden" }}>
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
          </section>
        )}

        {/* AI Judge Summary */}
        <section className="panel">
          <h2 className="ws-brief-label" style={{ marginBottom: "8px" }}>
            {isEn ? "Evaluation Summary" : "סיכום הערכה"}
          </h2>
          <p style={{ fontSize: "13.5px", color: "var(--text-secondary)", lineHeight: 1.65 }}>
            {evalObj.ai_feedback}
          </p>
          {evalObj.suggested_fix_review && (
            <p style={{ fontSize: "13px", color: "var(--text-muted)", marginTop: "10px", paddingTop: "10px", borderTop: "1px solid var(--border-subtle)" }}>
              <strong>{isEn ? "Proposed Fix Review: " : "הערכת התיקון המוצע: "}</strong>
              {evalObj.suggested_fix_review}
            </p>
          )}
        </section>

        {/* Follow-up Q&A Transcript */}
        {followups.length > 0 && (
          <section className="panel">
            <h2 className="ws-brief-label" style={{ marginBottom: "12px" }}>
              {isEn ? "Interview Follow-up Q&A" : "תמליל שאלות המשך (AI Follow-up)"}
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {followups.map((qa, i) => (
                <div key={i} style={{ padding: "12px", background: "var(--bg-root)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border-subtle)" }}>
                  <div style={{ fontWeight: 600, fontSize: "13px", marginBottom: "6px" }}>Q{i + 1}: {qa.question}</div>
                  <div style={{ fontSize: "13px", color: "var(--text-secondary)", marginBottom: "6px" }}>{qa.answer}</div>
                  {qa.ai_note && <div style={{ fontSize: "12px", color: "var(--status-green)" }}>{qa.ai_note}</div>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Integrity Telemetry */}
        <section className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }} className="ws-brief-label">
              <IconShield size={14} />
              <span>{isEn ? "Exam Integrity Telemetry" : "מדדי אמינות מבחן (Integrity Telemetry)"}</span>
            </span>
            <span className="pr-level-tag">
              <span className={`status-dot ${integrity.level === "Clean" ? "level-1" : integrity.level === "Moderate" ? "level-2" : "level-3"}`} />
              <span>{integrity.level}</span>
            </span>
          </div>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", fontSize: "13px", color: "var(--text-muted)" }} className="num-tabular">
            <span>Duration: <strong>{telemetry.duration_sec || 0}s</strong></span>
            <span>Tab Switches: <strong>{telemetry.tab_switches || 0}</strong></span>
            <span>Fullscreen Exits: <strong>{telemetry.fullscreen_exits || 0}</strong></span>
            <span>Copy/Paste Attempts: <strong>{telemetry.copy_paste_attempts || 0}</strong></span>
          </div>
        </section>
      </div>
    </div>
  );
};
