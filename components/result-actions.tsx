"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Download } from "lucide-react";

type ResultActionsProps = {
  text: string;
  filename: string;
};

function safeFilename(value: string) {
  return value.replace(/[^a-z0-9-_]+/gi, "-").replace(/-+/g, "-").toLowerCase();
}

export function ResultActions({ text, filename }: ResultActionsProps) {
  const sourceKey = `${filename}:${text}`;
  const [copyFeedback, setCopyFeedback] = useState<{
    state: "idle" | "copied" | "failed";
    sourceKey: string;
  }>({ state: "idle", sourceKey });
  const [downloadFeedback, setDownloadFeedback] = useState<{
    downloaded: boolean;
    sourceKey: string;
  }>({ downloaded: false, sourceKey });
  const copyState = copyFeedback.sourceKey === sourceKey ? copyFeedback.state : "idle";
  const downloaded = downloadFeedback.sourceKey === sourceKey ? downloadFeedback.downloaded : false;

  useEffect(() => {
    if (copyState === "idle" && !downloaded) {
      return;
    }

    const timer = window.setTimeout(() => {
      setCopyFeedback({ state: "idle", sourceKey });
      setDownloadFeedback({ downloaded: false, sourceKey });
    }, 2200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [copyState, downloaded, sourceKey]);

  async function copyContent() {
    try {
      await navigator.clipboard.writeText(text);
      setCopyFeedback({ state: "copied", sourceKey });
    } catch {
      setCopyFeedback({ state: "failed", sourceKey });
    }
  }

  function downloadContent() {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${safeFilename(filename)}.md`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 0);
    setDownloadFeedback({ downloaded: true, sourceKey });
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
        {downloaded ? (
          <Check className="h-3.5 w-3.5 text-signal-bright" />
        ) : (
          <Download className="h-3.5 w-3.5" />
        )}
        {downloaded ? "Saved" : "Download .md"}
      </button>
      {copyState === "failed" ? (
        <p className="self-center text-xs text-amber">
          Copy is blocked in this browser session. Select the text manually instead.
        </p>
      ) : null}
    </div>
  );
}
