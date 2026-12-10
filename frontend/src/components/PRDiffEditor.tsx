// ============================================================================
// CodeReview Arena - PR Diff & Multi-file Code Editor (GitHub PR Native)
// Click listeners attach ONLY to Modified editor; disabled while viewing solution diff.
// ============================================================================

import React, { useRef, useEffect, useState } from "react";
import Editor, { DiffEditor, OnMount, DiffOnMount } from "@monaco-editor/react";
import type * as monacoType from "monaco-editor";
import { PRFile, UserComment } from "../types";
import { IconFileCode } from "./Icons";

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
  const showSolutionDiffRef = useRef(showSolutionDiff);
  showSolutionDiffRef.current = showSolutionDiff;
  const onLineClickRef = useRef(onLineClick);
  onLineClickRef.current = onLineClick;
  const activePathRef = useRef(activeFile?.path || activeFilePath);
  activePathRef.current = activeFile?.path || activeFilePath;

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
    monaco.editor.defineTheme("codeReviewGraphite", {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "comment", foreground: "71717a" },
        { token: "keyword", foreground: "60a5fa" },
        { token: "string", foreground: "a3e635" },
      ],
      colors: {
        "editor.background": "#0d1117",
        "editorGutter.background": "#0d1117",
        "editorLineNumber.foreground": "#52525b",
        "editorLineNumber.activeForeground": "#e4e4e7",
      },
    });
    monaco.editor.setTheme("codeReviewGraphite");
  };

  const attachLineClickListener = (editor: monacoType.editor.IStandaloneCodeEditor) => {
    modifiedEditorRef.current = editor;
    editor.onMouseDown((e) => {
      // Prevent adding comments on solution lines when viewing post-submit solution diff
      if (showSolutionDiffRef.current) return;
      const lineNumber = e.target.position?.lineNumber;
      if (lineNumber && activePathRef.current) {
        const topPx = editor.getTopForLineNumber(lineNumber) - editor.getScrollTop();
        onLineClickRef.current(lineNumber, topPx + 42, activePathRef.current);
      }
    });
  };

  const handleFullMount: OnMount = (editor, monaco) => {
    configureTheme(monaco);
    attachLineClickListener(editor);
  };

  const handleDiffMount: DiffOnMount = (diffEditor, monaco) => {
    configureTheme(monaco);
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
        glyphMarginHoverMessage: { value: `**Review Comment**: ${c.comment}` },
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
      {/* GitHub PR Native File & View Mode Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "7px 12px",
          background: "#111113",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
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
                type="button"
                onClick={() => onSelectFile(f.path)}
                style={{
                  padding: "4px 10px",
                  borderRadius: "5px",
                  border: isActive ? "1px solid rgba(255,255,255,0.22)" : "1px solid transparent",
                  background: isActive ? "#18181b" : "transparent",
                  color: isActive ? "#f4f4f5" : "#a1a1aa",
                  fontSize: "12px",
                  fontFamily: "var(--font-mono)",
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <IconFileCode size={13} />
                <span>{f.path}</span>
                {count > 0 && (
                  <span
                    style={{
                      background: "var(--accent)",
                      color: "#fff",
                      borderRadius: "999px",
                      padding: "0 6px",
                      fontSize: "10.5px",
                      fontWeight: 600,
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
            const label = mode === "full" ? "Code" : mode === "unified" ? "Unified" : "Split";
            return (
              <button
                key={mode}
                type="button"
                disabled={disabled}
                onClick={() => setViewMode(mode)}
                style={{
                  padding: "3px 8px",
                  borderRadius: "4px",
                  fontSize: "11.5px",
                  cursor: disabled ? "not-allowed" : "pointer",
                  opacity: disabled ? 0.35 : 1,
                  border: viewMode === mode ? "1px solid rgba(255,255,255,0.2)" : "1px solid transparent",
                  background: viewMode === mode ? "#18181b" : "transparent",
                  color: viewMode === mode ? "#f4f4f5" : "#a1a1aa",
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
