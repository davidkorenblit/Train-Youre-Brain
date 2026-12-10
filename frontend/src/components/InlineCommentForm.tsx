// ============================================================================
// CodeReview Arena - Docked Code Review Comment Composer (GitHub PR Native)
// Renders cleanly inside the bottom of the code editor pane — zero clipping,
// zero emojis, syncs automatically whenever a new line is clicked.
// ============================================================================

import React, { useState, useEffect } from "react";
import { Severity, UserComment } from "../types";
import { IconX, IconMessageSquare } from "./Icons";

interface InlineCommentFormProps {
  lineNumber: number;
  filePath?: string;
  existingComment?: UserComment;
  onSave: (comment: UserComment) => void;
  onCancel: () => void;
}

export const InlineCommentForm: React.FC<InlineCommentFormProps> = ({
  lineNumber,
  filePath,
  existingComment,
  onSave,
  onCancel,
}) => {
  const [severity, setSeverity] = useState<Severity>(existingComment?.severity || "High");
  const [commentText, setCommentText] = useState(existingComment?.comment || "");
  const [suggestedFix, setSuggestedFix] = useState(existingComment?.suggested_fix || "");

  // Re-sync fields whenever user clicks a different line
  useEffect(() => {
    setSeverity(existingComment?.severity || "High");
    setCommentText(existingComment?.comment || "");
    setSuggestedFix(existingComment?.suggested_fix || "");
  }, [lineNumber, filePath, existingComment]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    onSave({
      ...(filePath ? { file_path: filePath } : {}),
      line_number: lineNumber,
      severity,
      comment: commentText.trim(),
      suggested_fix: suggestedFix.trim() || undefined,
    });
  };

  return (
    <div className="editor-comment-dock" onClick={(e) => e.stopPropagation()}>
      <form onSubmit={handleSubmit} className="editor-comment-form">
        <div className="editor-comment-header">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <IconMessageSquare size={14} />
            <span style={{ fontSize: "12.5px", fontWeight: 600 }}>
              {existingComment ? "עריכת הערת Review" : "הוספת הערת Review"}
            </span>
            <span className="ltr-mono editor-comment-line-pill">
              {filePath ? `${filePath}:` : ""}L{lineNumber}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <select
              className="editor-severity-select"
              value={severity}
              onChange={(e) => setSeverity(e.target.value as Severity)}
              aria-label="חומרת הבאג"
            >
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <button
              type="button"
              className="btn-icon"
              onClick={onCancel}
              aria-label="סגור טופס הערה"
            >
              <IconX size={14} />
            </button>
          </div>
        </div>

        <div className="editor-comment-inputs">
          <textarea
            className="editor-textarea"
            placeholder="תאר את הבאג בשורה זו (למשל: חסרה בדיקת None, תנאי שגוי, בעיית אבטחה)..."
            maxLength={500}
            rows={2}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyDown={(e) => {
              if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && commentText.trim()) {
                handleSubmit(e);
              }
            }}
            autoFocus
            required
          />
          <textarea
            className="editor-textarea ltr-mono"
            placeholder="# הצעת תיקון קוד (אופציונלי)..."
            maxLength={600}
            rows={2}
            value={suggestedFix}
            onChange={(e) => setSuggestedFix(e.target.value)}
          />
        </div>

        <div className="editor-comment-footer">
          <span style={{ fontSize: "11.5px", color: "var(--text-dim)" }}>
            לחץ על כל שורה אחרת בקוד כדי לעבור אליה • Ctrl+Enter לשמירה
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" className="btn btn-ghost" onClick={onCancel}>
              ביטול
            </button>
            <button type="submit" className="btn btn-primary" disabled={!commentText.trim()}>
              {existingComment ? "עדכן הערה" : "שמור הערה"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
