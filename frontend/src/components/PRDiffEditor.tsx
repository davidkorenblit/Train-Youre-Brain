// ============================================================================
// CodeReview Arena - PR Diff & Multi-file Code Editor (v2.0)
// Supports Full File, Split Diff, and Unified Diff via Monaco DiffEditor.
// Click listeners attach ONLY to the Modified editor so line numbers never drift.
// ============================================================================

import React, { useRef, useEffect, useState } from "react";
import Editor, { DiffEditor, OnMount, DiffOnMount } from "@monaco-editor/react";
import type * as monacoType from "monaco-editor";
import { PRFile, UserComment } from "../types";

export type EditorViewMode = "full" | "split" | "unified";

interface PRDiffEditorProps {
  files: PRFile[];
  activeFilePath: string;
  onSelectFile: (path: string) => void;
  comments: UserComment[];
  activeLineForComment: number | null;
  onLineClick: (lineNumber: number, topPx: number, filePath: string) => void;
  solutionCode?: string | null;
  showSolutionDiff?: boolean;
}

export const PRDiffEditor: React.FC<PRDiffEditorProps> = ({
  files,
  activeFilePath,
  onSelectFile,
  comments,
  activeLineForComment,
  onLineClick,
  solutionCode,
  showSolutionDiff = false,
}) => {
  const activeFile = files.find((f) => f.path === activeFilePath) || files[0];
  const hasBaseDiff = Boolean(activeFile?.base_code && activeFile.base_code !== activeFile.buggy_code);

  const [viewMode, setViewMode] = useState<EditorViewMode>(
    hasBaseDiff ? "unified" : "full"
  );

  const modifiedEditorRef = useRef<monacoType.editor.IStandaloneCodeEditor | null>(null);
  const decorationsRef = useRef<string[]>([]);

  useEffect(() => {
    if (showSolutionDiff && solutionCode) {
      setViewMode("split");
    } else {
      setViewMode(hasBaseDiff ? "unified" : "full");
    }
  }, [activeFilePath, hasBaseDiff, showSolutionDiff, solutionCode]);

  const fileComments = comments.filter(
    (c) => !c.file_path || c.file_path === activeFile?.path
  );

  const configureTheme = (monaco: typeof monacoType) => {
    monaco.editor.defineTheme("codeReviewDark", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "6a9955" },
        { token: "keyword", foreground: "569cd6" },
        { token: "string", foreground: "ce9178" },
      ],
      colors: {
        "editor.background": "#0d1117",
        "editorGutter.background": "#0d1117",
        "editorLineNumber.foreground": "#484f58",
        "editorLineNumber.activeForeground": "#58a6ff",
      },
    });
    monaco.editor.setTheme("codeReviewDark");
  };

  const attachLineClickListener = (editor: monacoType.editor.IStandaloneCodeEditor) => {
    modifiedEditorRef.current = editor;
    editor.onMouseDown((e) => {
      const lineNumber = e.target.position?.lineNumber;
      if (lineNumber && activeFile) {
        const topPx = editor.getTopForLineNumber(lineNumber) - editor.getScrollTop();
        onLineClick(lineNumber, topPx + 42, activeFile.path);
      }
    });
  };

  const handleFullMount: OnMount = (editor, monaco) => {
    configureTheme(monaco);
    attachLineClickListener(editor);
  };

  const handleDiffMount: DiffOnMount = (diffEditor, monaco) => {
    configureTheme(monaco);
    // CRITICAL: Attach clicks strictly to the Modified editor so line numbers match buggy_code
    const modified = diffEditor.getModifiedEditor();
    attachLineClickListener(modified);
  };

  useEffect(() => {
    const editor = modifiedEditorRef.current;
    if (!editor) return;

    const newDecorations: monacoType.editor.IModelDeltaDecoration[] = fileComments.map((c) => ({
      range: {
        startLineNumber: c.line_number,
        startColumn: 1,
        endLineNumber: c.line_number,
        endColumn: 1,
      },
      options: {
        isWholeLine: true,
        className: "monaco-commented-line",
        glyphMarginClassName: "monaco-glyph-add-btn",
        glyphMarginHoverMessage: { value: `**הערת סקירה**: ${c.comment}` },
      },
    }));

    if (activeLineForComment !== null) {
      newDecorations.push({
        range: {
          startLineNumber: activeLineForComment,
          startColumn: 1,
          endLineNumber: activeLineForComment,
          endColumn: 1,
        },
        options: {
          isWholeLine: true,
          className: "monaco-active-comment-line",
        },
      });
    }

    decorationsRef.current = editor.deltaDecorations(decorationsRef.current, newDecorations);
  }, [fileComments, activeLineForComment, viewMode]);

  if (!activeFile) return null;

  const isDiffView = viewMode === "split" || viewMode === "unified";
  const originalText = showSolutionDiff && solutionCode
    ? activeFile.buggy_code
    : activeFile.base_code || "";
  const modifiedText = showSolutionDiff && solutionCode
    ? solutionCode
    : activeFile.buggy_code;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%", width: "100%" }}>
      {/* Multi-file tabs bar (when >1 file) + Diff View Mode Toolbar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "6px 12px",
          background: "#161b22",
          borderBottom: "1px solid #30363d",
          gap: "8px",
          direction: "ltr",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "6px", overflowX: "auto" }}>
          {files.map((f) => {
            const count = comments.filter(
              (c) => (!c.file_path && f.path === files[0].path) || c.file_path === f.path
            ).length;
            const isActive = f.path === activeFile.path;
            return (
              <button
                key={f.path}
                onClick={() => onSelectFile(f.path)}
                style={{
                  padding: "4px 10px",
                  borderRadius: "6px",
                  border: isActive ? "1px solid #58a6ff" : "1px solid #30363d",
                  background: isActive ? "rgba(88, 166, 255, 0.14)" : "transparent",
                  color: isActive ? "#e6edf3" : "#8b949e",
                  fontSize: "12px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <span>📄 {f.path}</span>
                {count > 0 && (
                  <span
                    style={{
                      background: "#1f6feb",
                      color: "#fff",
                      borderRadius: "10px",
                      padding: "0 6px",
                      fontSize: "11px",
                      fontWeight: 700,
                    }}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "4px" }}>
          {(["full", "unified", "split"] as EditorViewMode[]).map((mode) => {
            const disabled = mode !== "full" && !hasBaseDiff && !(showSolutionDiff && solutionCode);
            const label = mode === "full" ? "Code" : mode === "unified" ? "Unified Diff" : "Split Diff";
            return (
              <button
                key={mode}
                disabled={disabled}
                onClick={() => setViewMode(mode)}
                title={disabled ? "Diff view requires base code or revealed solution" : label}
                style={{
                  padding: "3px 8px",
                  borderRadius: "5px",
                  fontSize: "11px",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.4 : 1,
                  border: viewMode === mode ? "1px solid #58a6ff" : "1px solid #30363d",
                  background: viewMode === mode ? "#1f6feb" : "#0d1117",
                  color: "#e6edf3",
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Surface */}
      <div style={{ flex: 1, minHeight: 0, position: "relative" }} dir="ltr">
        {isDiffView ? (
          <DiffEditor
            height="100%"
            language={activeFile.language || "python"}
            original={originalText}
            modified={modifiedText}
            onMount={handleDiffMount}
            options={{
              readOnly: true,
              renderSideBySide: viewMode === "split",
              minimap: { enabled: false },
              fontSize: 13.5,
              lineHeight: 22,
              scrollBeyondLastLine: false,
              glyphMargin: true,
              automaticLayout: true,
            }}
          />
        ) : (
          <Editor
            height="100%"
            language={activeFile.language || "python"}
            value={activeFile.buggy_code}
            onMount={handleFullMount}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              fontSize: 13.5,
              lineHeight: 22,
              scrollBeyondLastLine: false,
              glyphMargin: true,
              automaticLayout: true,
            }}
          />
        )}
      </div>
    </div>
  );
};
