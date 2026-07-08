"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

type ResultActionsProps = {
  text: string;
  filename: string;
};

function safeFilename(value: string) {
  return value
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .toLowerCase();
}

// Local wall-clock stamp, e.g. 20260708-143512: sortable, filesystem-safe,
// and unique enough that repeat downloads never collide in a Downloads folder.
function timestamp(now: Date) {
  const pad = (part: number) => String(part).padStart(2, "0");
  return [
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`,
    `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`,
  ].join("-");
}

export function ResultActions({ text, filename }: ResultActionsProps) {
  const sourceKey = `${filename}:${text}`;
  const [copyFeedback, setCopyFeedback] = useState<{
    state: "idle" | "copied" | "failed";
    sourceKey: string;
  }>({ state: "idle", sourceKey });
  const [downloadFeedback, setDownloadFeedback] = useState<{
    savedAs: string | null;
    sourceKey: string;
  }>({ savedAs: null, sourceKey });
  const copyState = copyFeedback.sourceKey === sourceKey ? copyFeedback.state : "idle";
  const savedAs = downloadFeedback.sourceKey === sourceKey ? downloadFeedback.savedAs : null;

  useEffect(() => {
    if (copyState === "idle" && !savedAs) {
      return;
    }

    // Filenames take a moment to read, so download feedback lingers longer.
    const timer = window.setTimeout(
      () => {
        setCopyFeedback({ state: "idle", sourceKey });
        setDownloadFeedback({ savedAs: null, sourceKey });
      },
      savedAs ? 4000 : 2200,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [copyState, savedAs, sourceKey]);

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback({ state: "copied", sourceKey });
    } catch {
      setCopyFeedback({ state: "failed", sourceKey });
    }
  }

  function downloadContent() {
    const name = `railsecure-${safeFilename(filename)}-${timestamp(new Date())}.md`;
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 0);
    setDownloadFeedback({ savedAs: name, sourceKey });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" className="chip" onClick={copyContent}>
        {copyState === "copied" ? (
          <Check className="h-3.5 w-3.5 text-signal-bright" />
        ) : (
          <Copy className="h-3.5 w-3.5" />
        )}
        {copyState === "copied" ? "Copied" : "Copy markdown"}
      </button>
      <button type="button" className="chip" onClick={downloadContent}>
        {savedAs ? (
          <Check className="h-3.5 w-3.5 text-signal-bright" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        {savedAs ? "Saved" : "Download .md"}
      </button>
      {savedAs ? (
        <p className="self-center text-xs text-ink-faint">
          Saved as <span className="font-mono text-ink-soft">{savedAs}</span>
        </p>
      ) : null}
      {copyState === "failed" ? (
        <p className="self-center text-xs text-amber">
          Copy is blocked in this browser session. Select the text manually instead.
        </p>
      ) : null}
      <span aria-live="polite" className="sr-only">
        {copyState === "copied" ? "Copied to clipboard." : null}
        {savedAs ? `Downloaded ${savedAs}` : null}
      </span>
    </div>
  );
}
