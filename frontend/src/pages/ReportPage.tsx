// ============================================================================
// CodeReview Arena - Shareable Candidate Scorecard Page (#/report/:id)
// Displays 4-Metric Interview Rubric, Hire/Seniority Signal, Follow-up Q&A,
// Integrity Telemetry, Hebrew/English toggle, and Print / PDF export.
// ============================================================================

import React, { useEffect, useState } from "react";
import { fetchSubmission, toggleSubmissionPublic } from "../services/api";
import { FollowUpQA, IntegrityTelemetry, ReviewEvaluation } from "../types";
import { summarizeIntegrity } from "../utils/lockdownUtils";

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
        <p style={{ color: "#f87171" }}>⚠️ {error || "הדו\"ח לא נמצא"}</p>
        <button className="ws-btn-back" onClick={onBackHome} style={{ marginTop: "12px" }}>
          ← חזרה לפלטפורמה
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
    <div
      style={{
        minHeight: "100vh",
        background: "#0b0f19",
        color: "#e2e8f0",
        padding: "28px 18px",
        direction: isEn ? "ltr" : "rtl",
      }}
    >
      <div style={{ maxWidth: "900px", margin: "0 auto", display: "flex", flexDirection: "column", gap: "18px" }}>
        {/* Header Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <button className="ws-btn-back" onClick={onBackHome}>
            {isEn ? "← Back to Arena" : "← חזרה ל-CodeReview Arena"}
          </button>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              onClick={handleCopyLink}
              style={{
                padding: "7px 14px",
                borderRadius: "6px",
                border: "1px solid #58a6ff",
                background: "rgba(88,166,255,0.12)",
                color: "#58a6ff",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              {copied ? (isEn ? "✅ Link Copied!" : "✅ הקישור הועתק!") : (isEn ? "🔗 Share Scorecard" : "🔗 שתף קישור לדו\"ח")}
            </button>
            <button
              onClick={() => window.print()}
              style={{
                padding: "7px 14px",
                borderRadius: "6px",
                border: "1px solid #30363d",
                background: "#161b22",
                color: "#e6edf3",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              {isEn ? "🖨️ Print / Save PDF" : "🖨️ הדפס / שמור PDF"}
            </button>
          </div>
        </div>

        {/* Hero Summary Card */}
        <div
          style={{
            background: "#111827",
            border: "1px solid #1f2937",
            borderRadius: "12px",
            padding: "22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "16px",
          }}
        >
          <div>
            <span style={{ fontSize: "12px", color: "#94a3b8", textTransform: "uppercase" }}>
              CodeReview Arena • Candidate Scorecard ({data.mode || "practice"})
            </span>
            <h1 style={{ margin: "6px 0", fontSize: "22px" }}>
              {data.challenges?.title || "Code Review Assessment"}
            </h1>
            <div style={{ fontSize: "13px", color: "#94a3b8" }}>
              Level {data.challenges?.level || 1} • {new Date(data.created_at).toLocaleString()}
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
            {rubric && (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "11px", color: "#94a3b8" }}>Hire Signal</div>
                <div style={{ fontSize: "16px", fontWeight: 800, color: "#34d399" }}>
                  {rubric.hire_signal}
                </div>
                <div style={{ fontSize: "12px", color: "#cbd5e1" }}>{rubric.seniority_estimate}</div>
              </div>
            )}
            <div
              style={{
                width: "76px",
                height: "76px",
                borderRadius: "50%",
                border: "4px solid #10b981",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <strong style={{ fontSize: "24px" }}>{data.total_score ?? evalObj.score ?? 0}</strong>
              <span style={{ fontSize: "10px", color: "#94a3b8" }}>/ 100</span>
            </div>
          </div>
        </div>

        {/* 4-Dimension Interview Rubric */}
        {rubric && (
          <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "20px" }}>
            <h3 style={{ marginTop: 0, fontSize: "15px" }}>
              {isEn ? "4-Dimension Interview Rubric" : "מדדי ראיון (Interview Rubric)"}
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "14px" }}>
              {[
                [isEn ? "Bug Detection" : "זיהוי באגים", rubric.bug_detection],
                ["Signal-to-Noise", rubric.signal_to_noise],
                [isEn ? "Solution Quality" : "איכות פתרון", rubric.solution_quality],
                [isEn ? "Communication" : "איכות תקשורת", rubric.communication],
              ].map(([label, val]) => (
                <div key={String(label)} style={{ background: "#0d1117", padding: "12px", borderRadius: "8px", border: "1px solid #1f2937" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "8px" }}>
                    <span>{label}</span>
                    <strong>{val}%</strong>
                  </div>
                  <div style={{ height: "6px", background: "#1f2937", borderRadius: "4px", overflow: "hidden" }}>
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
          </div>
        )}

        {/* AI Feedback & Findings */}
        <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "20px" }}>
          <h3 style={{ marginTop: 0, fontSize: "15px" }}>
            {isEn ? "AI Judge Summary" : "סיכום מנוע השפיטה"}
          </h3>
          <p style={{ lineHeight: 1.6, fontSize: "14px", color: "#cbd5e1" }}>{evalObj.ai_feedback}</p>
          {evalObj.suggested_fix_review && (
            <p style={{ fontSize: "13px", color: "#67e8f9" }}>
              <strong>{isEn ? "Fix Evaluation: " : "הערכת התיקון: "}</strong>
              {evalObj.suggested_fix_review}
            </p>
          )}
        </div>

        {/* AI Follow-up Transcript */}
        {followups.length > 0 && (
          <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "20px" }}>
            <h3 style={{ marginTop: 0, fontSize: "15px" }}>
              {isEn ? "🎤 AI Interview Follow-up Q&A" : "🎤 תמליל שאלות המשך (AI Follow-up)"}
            </h3>
            {followups.map((qa, i) => (
              <div key={i} style={{ marginBottom: "14px", padding: "12px", background: "#0d1117", borderRadius: "8px", border: "1px solid #1f2937" }}>
                <div style={{ fontWeight: 600, fontSize: "13.5px", marginBottom: "6px" }}>Q{i + 1}: {qa.question}</div>
                <div style={{ fontSize: "13px", color: "#cbd5e1", marginBottom: "6px" }}>A: {qa.answer}</div>
                {qa.ai_note && <div style={{ fontSize: "12px", color: "#34d399" }}>💡 {qa.ai_note}</div>}
              </div>
            ))}
          </div>
        )}

        {/* Integrity Telemetry */}
        <div style={{ background: "#111827", border: "1px solid #1f2937", borderRadius: "12px", padding: "20px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: "15px" }}>
              {isEn ? "🛡️ Exam Integrity Telemetry" : "🛡️ מדדי אמינות מבחן (Integrity Telemetry)"}
            </h3>
            <span
              style={{
                padding: "3px 10px",
                borderRadius: "12px",
                fontSize: "12px",
                fontWeight: 700,
                background: integrity.level === "Clean" ? "rgba(16,185,129,0.15)" : "rgba(245,158,11,0.15)",
                color: integrity.level === "Clean" ? "#34d399" : "#fbbf24",
              }}
            >
              {integrity.level}
            </span>
          </div>
          <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", marginTop: "12px", fontSize: "13px", color: "#94a3b8" }}>
            <span>⏱️ Duration: <strong>{telemetry.duration_sec || 0}s</strong></span>
            <span>🔀 Tab Switches: <strong>{telemetry.tab_switches || 0}</strong></span>
            <span>🖥️ Fullscreen Exits: <strong>{telemetry.fullscreen_exits || 0}</strong></span>
            <span>📋 Copy/Paste Attempts: <strong>{telemetry.copy_paste_attempts || 0}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
};
