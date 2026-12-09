// ============================================================================
// CodeReview Arena - AI Interview Follow-up Q&A Modal (v2.0)
// Prompts candidate with 1-2 targeted follow-up questions after PR submission
// ============================================================================

import React, { useState } from "react";
import { ReportLanguage } from "../types";

interface FollowUpModalProps {
  questions: string[];
  reportLanguage: ReportLanguage;
  isSubmitting: boolean;
  lockdownNoPaste?: boolean;
  onSubmitAnswers: (answers: { question: string; answer: string }[]) => void;
  onSkip: () => void;
}

export const FollowUpModal: React.FC<FollowUpModalProps> = ({
  questions,
  reportLanguage,
  isSubmitting,
  lockdownNoPaste = false,
  onSubmitAnswers,
  onSkip,
}) => {
  const [answers, setAnswers] = useState<string[]>(questions.map(() => ""));
  const isEn = reportLanguage === "en";

  const handleChange = (idx: number, val: string) => {
    setAnswers((prev) => prev.map((item, i) => (i === idx ? val : item)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = questions.map((q, idx) => ({
      question: q,
      answer: answers[idx]?.trim() || "",
    }));
    onSubmitAnswers(payload);
  };

  return (
    <div className="modal-overlay" style={{ zIndex: 1200 }}>
      <div
        className="scorecard-modal"
        style={{ maxWidth: "680px", width: "92%", direction: isEn ? "ltr" : "rtl" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="scorecard-header">
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span style={{ fontSize: "20px" }}>🎤</span>
            <span style={{ fontSize: "16px", fontWeight: 700 }}>
              {isEn ? "AI Interviewer Follow-up Questions" : "שאלות המשך מהמראיין (AI Follow-up)"}
            </span>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onSkip}
            disabled={isSubmitting}
            title={isEn ? "Skip follow-up" : "דלג לתוצאות"}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="scorecard-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>
            {isEn
              ? "Just like a live PR review interview, answer these brief probing questions about your findings (up to +15 bonus points on your Rubric):"
              : "בדיוק כמו בראיון Code Review אמיתי — ענה בקצרה על שאלות ההבהרה הבאות (עד +15 נקודות בונוס ב-Rubric):"}
          </p>

          {questions.map((q, idx) => (
            <div
              key={idx}
              style={{
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "8px",
                padding: "12px",
              }}
            >
              <label style={{ display: "block", fontSize: "13.5px", fontWeight: 600, color: "#e2e8f0", marginBottom: "8px" }}>
                {idx + 1}. {q}
              </label>
              <textarea
                rows={3}
                value={answers[idx] || ""}
                onChange={(e) => handleChange(idx, e.target.value)}
                onPaste={(e) => {
                  if (lockdownNoPaste) e.preventDefault();
                }}
                placeholder={isEn ? "Explain your technical reasoning concisely..." : "הסבר את השיקול ההנדסי שלך בקצרה..."}
                maxLength={800}
                style={{
                  width: "100%",
                  background: "#0d1117",
                  border: "1px solid #30363d",
                  borderRadius: "6px",
                  color: "#e6edf3",
                  padding: "8px 10px",
                  fontSize: "13px",
                  resize: "vertical",
                }}
              />
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "4px" }}>
            <button
              type="button"
              onClick={onSkip}
              disabled={isSubmitting}
              style={{
                padding: "8px 14px",
                borderRadius: "6px",
                background: "transparent",
                border: "1px solid #30363d",
                color: "#94a3b8",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              {isEn ? "Skip to Scorecard" : "דלג לדו\"ח"}
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              style={{
                padding: "9px 18px",
                borderRadius: "6px",
                background: "#238636",
                border: "none",
                color: "#fff",
                fontWeight: 600,
                cursor: isSubmitting ? "wait" : "pointer",
                fontSize: "13.5px",
              }}
            >
              {isSubmitting
                ? isEn ? "Evaluating..." : "מעריך תשובות..."
                : isEn ? "Submit & View Final Scorecard" : "שלח תשובות וצפה ב-Scorecard"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
