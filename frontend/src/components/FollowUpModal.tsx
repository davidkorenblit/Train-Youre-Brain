// ============================================================================
// CodeReview Arena - AI Interview Follow-up Q&A Modal (Linear Minimal Dark)
// ============================================================================

import React, { useState } from "react";
import { ReportLanguage } from "../types";
import { IconMessageSquare, IconX } from "./Icons";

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
    <div className="modal-overlay" role="dialog" aria-modal="true">
      <div
        className="scorecard-modal"
        style={{ direction: isEn ? "ltr" : "rtl" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="scorecard-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <IconMessageSquare size={16} />
            <span style={{ fontSize: "14.5px", fontWeight: 600 }}>
              {isEn ? "Interviewer Follow-up Questions" : "שאלות המשך מהמראיין (AI Follow-up)"}
            </span>
          </div>
          <button
            type="button"
            className="btn-icon"
            onClick={onSkip}
            disabled={isSubmitting}
            aria-label={isEn ? "Close" : "סגור"}
          >
            <IconX size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="scorecard-body" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <p style={{ fontSize: "13px", color: "var(--text-muted)" }}>
            {isEn
              ? "Answer these brief probing questions about your findings (up to +15 bonus points on your Rubric):"
              : "ענה בקצרה על שאלות ההבהרה הבאות לגבי הממצאים שלך (עד +15 נקודות בונוס ב-Rubric):"}
          </p>

          {questions.map((q, idx) => (
            <div
              key={idx}
              style={{
                background: "var(--bg-root)",
                border: "1px solid var(--border-subtle)",
                borderRadius: "var(--radius-sm)",
                padding: "12px",
              }}
            >
              <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "var(--text-main)", marginBottom: "8px" }}>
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
                  background: "var(--bg-surface)",
                  border: "1px solid var(--border-subtle)",
                  borderRadius: "var(--radius-sm)",
                  color: "var(--text-main)",
                  padding: "8px 10px",
                  fontSize: "13px",
                  resize: "vertical",
                }}
              />
            </div>
          ))}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginTop: "4px" }}>
            <button type="button" className="btn btn-ghost" onClick={onSkip} disabled={isSubmitting}>
              {isEn ? "Skip to Scorecard" : "דלג לתוצאות"}
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting
                ? isEn ? "Evaluating..." : "מעריך תשובות..."
                : isEn ? "Submit & View Scorecard" : "שלח תשובות וצפה ב-Scorecard"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
