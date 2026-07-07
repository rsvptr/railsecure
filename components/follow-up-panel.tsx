"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Sparkles } from "lucide-react";
import { ResultActions } from "@/components/result-actions";
import { postJson } from "@/lib/client";
import type { FollowUp } from "@/lib/schemas";

const followUpGoals = [
  { id: "plain_language", label: "Explain simply" },
  { id: "top_actions", label: "Top actions" },
  { id: "manager_brief", label: "Manager brief" },
  { id: "deeper_explanation", label: "Go deeper" },
] as const;

type FollowUpPanelProps = {
  content: string;
  contextLabel: string;
  filename: string;
};

function followUpToMarkdown(result: FollowUp, contextLabel: string) {
  return [
    `# ${result.headline}`,
    "",
    `Context: ${contextLabel}`,
    "",
    result.summary,
    "",
    "## Key points",
    ...result.bullets.map((item) => `- ${item}`),
  ].join("\n");
}

export function FollowUpPanel({ content, contextLabel, filename }: FollowUpPanelProps) {
  const [result, setResult] = useState<FollowUp | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeGoal, setActiveGoal] = useState<(typeof followUpGoals)[number]["id"] | null>(null);

  useEffect(() => {
    setResult(null);
    setError(null);
    setActiveGoal(null);
  }, [content, contextLabel]);

  async function runFollowUp(goal: (typeof followUpGoals)[number]["id"]) {
    try {
      setActiveGoal(goal);
      setError(null);
      const response = await postJson<FollowUp>("/api/ai", {
        action: "followup.rewrite",
        payload: { content, goal, contextLabel },
      });
      setResult(response);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate the follow-up.");
    } finally {
      setActiveGoal(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mono-label">Reframe</span>
        {followUpGoals.map((goal) => (
          <button
            key={goal.id}
            type="button"
            className="chip"
            onClick={() => runFollowUp(goal.id)}
            disabled={activeGoal !== null}
          >
            {activeGoal === goal.id ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin text-signal-bright" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" />
            )}
            {goal.label}
          </button>
        ))}
      </div>

      {result ? (
        <div className="panel-inset rise-in space-y-4 p-5">
          <div className="flex items-center gap-2">
            <span aria-hidden className="signal-dot text-signal" />
            <span className="mono-label text-signal-bright">Follow-up</span>
          </div>
          <div>
            <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
              {result.headline}
            </h3>
            <p className="mt-2 text-sm leading-6 text-ink-soft">{result.summary}</p>
          </div>
          <ul className="grid list-disc gap-2 pl-5 text-sm text-ink-soft marker:text-signal">
            {result.bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <ResultActions
            text={followUpToMarkdown(result, contextLabel)}
            filename={`${filename}-follow-up`}
          />
        </div>
      ) : null}

      {error ? <p className="text-sm text-red">{error}</p> : null}
    </div>
  );
}
