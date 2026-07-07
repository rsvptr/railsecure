"use client";

import { useState } from "react";
import { LoaderCircle, Scale } from "lucide-react";
import { AssistantGuidancePanel } from "@/components/assistant-guidance-panel";
import { FollowUpPanel } from "@/components/follow-up-panel";
import { ResultActions } from "@/components/result-actions";
import { ShellCard } from "@/components/shell-card";
import { StatusPill } from "@/components/status-pill";
import { ApiError, postJson } from "@/lib/client";
import { complianceTools, programmeBlueprint, referenceGroups } from "@/lib/content";
import type { Advice } from "@/lib/schemas";

const compliancePromptIdeas = [
  "What does NIS2 early warning mean in practice for a rail operator?",
  "How should GDPR breach reporting line up with incident response?",
  "Which controls matter most for OT visibility in rail operations?",
];

const referenceLinks: Array<{ title: string; url: string; note: string }> = referenceGroups.flatMap(
  (group) => group.links.map((link) => ({ ...link })),
);

function adviceToMarkdown(answer: Advice, title: string) {
  return [
    `# ${title}`,
    "",
    answer.summary,
    "",
    "## Key points",
    ...answer.keyPoints.map((item) => `- ${item}`),
    "",
    "## Recommended actions",
    ...answer.recommendedActions.map((item) => `- ${item}`),
    "",
    "## Caution",
    answer.caution,
    ...(answer.sourceTitles.length
      ? ["", "## Related references", ...answer.sourceTitles.map((item) => `- ${item}`)]
      : []),
  ].join("\n");
}

export function ComplianceWorkbench() {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState<Advice | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const canSubmit = Boolean(query.trim()) && !isLoading;

  async function askQuestion() {
    if (!query.trim()) {
      setAnswer(null);
      setError(new ApiError("Ask a question first.", 400, "EMPTY_INPUT"));
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const result = await postJson<Advice>("/api/ai", {
        action: "compliance.answer",
        payload: { query },
      });
      setAnswer(result);
    } catch (caught) {
      setAnswer(null);
      setError(
        caught instanceof ApiError
          ? caught
          : new ApiError("Could not answer the question.", 500, "ASSISTANT_UNAVAILABLE"),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <ShellCard className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-kicker">Controls</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                Control and tooling map
              </h2>
            </div>
            <Scale aria-hidden className="h-5 w-5 text-ink-faint" />
          </div>
          <div className="grid gap-3">
            {complianceTools.map((tool) => (
              <div key={tool.title} className="rounded-xl border border-line bg-panel-raised/40 p-4">
                <div className="flex items-center gap-2.5">
                  <span aria-hidden className="signal-dot text-signal" />
                  <span className="text-sm font-semibold text-ink">{tool.title}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-ink-soft">{tool.description}</p>
              </div>
            ))}
          </div>
        </ShellCard>

        <ShellCard className="space-y-5">
          <div>
            <p className="section-kicker">Awareness programme</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
              Blueprint for a working security culture
            </h2>
          </div>
          <ol className="grid gap-3">
            {programmeBlueprint.map((section, index) => (
              <li key={section.title} className="rounded-xl border border-line bg-panel-raised/40 p-4">
                <div className="flex items-baseline gap-2.5">
                  <span className="tabular font-mono text-xs font-semibold text-signal-bright">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-semibold text-ink">{section.title}</span>
                </div>
                <ul className="mt-2.5 grid list-disc gap-1.5 pl-4 text-sm text-ink-soft marker:text-ink-faint">
                  {section.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
        </ShellCard>
      </div>

      <ShellCard className="space-y-5">
        <div>
          <p className="section-kicker">Scoped assistant</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Ask the compliance assistant
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Ask about reporting duties, controls, governance, awareness
            planning, and defensive tooling choices for a rail operator.
          </p>
        </div>
        <textarea
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            if (answer) {
              setAnswer(null);
            }
            if (error) {
              setError(null);
            }
          }}
          placeholder="Ask about NIS2 reporting, GDPR responsibilities, OT security tooling, or awareness programme design."
          className="field min-h-36"
          disabled={isLoading}
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label">Starters</span>
          {compliancePromptIdeas.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="chip"
              onClick={() => {
                setQuery(prompt);
                setAnswer(null);
                setError(null);
              }}
              disabled={isLoading}
            >
              {prompt}
            </button>
          ))}
        </div>
        <button type="button" className="button-primary" onClick={askQuestion} disabled={!canSubmit}>
          {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
          {isLoading ? "Working" : "Get guidance"}
        </button>

        {answer ? (
          <div className="panel-inset rise-in space-y-5 p-5">
            <StatusPill label="Scoped answer" tone="success" />
            <p className="text-sm leading-6 text-ink-soft">{answer.summary}</p>
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <h3 className="mono-label">Key points</h3>
                <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                  {answer.keyPoints.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mono-label">Recommended actions</h3>
                <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                  {answer.recommendedActions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mono-label">Caution</h3>
                <p className="mt-2.5 text-sm leading-6 text-ink-soft">{answer.caution}</p>
              </div>
            </div>
            {answer.sourceTitles.length ? (
              <div>
                <h3 className="mono-label">Related references</h3>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {answer.sourceTitles.map((title) => {
                    const match = referenceLinks.find((item) => item.title === title);
                    if (!match) {
                      return null;
                    }

                    return (
                      <a
                        key={title}
                        href={match.url}
                        target="_blank"
                        rel="noreferrer"
                        className="chip"
                      >
                        {title}
                      </a>
                    );
                  })}
                </div>
              </div>
            ) : null}
            <ResultActions
              text={adviceToMarkdown(answer, "Compliance guidance")}
              filename="compliance-guidance"
            />
            <FollowUpPanel
              content={adviceToMarkdown(answer, "Compliance guidance")}
              contextLabel="Compliance guidance"
              filename="compliance-guidance"
            />
          </div>
        ) : null}

        {error ? (
          <AssistantGuidancePanel
            title={
              error.code === "OUT_OF_SCOPE"
                ? "That request is outside this assistant's scope"
                : "The assistant needs a narrower prompt"
            }
            message={error.message}
            prompts={error.code === "OUT_OF_SCOPE" ? compliancePromptIdeas : []}
            onPromptClick={(prompt) => {
              setQuery(prompt);
              setAnswer(null);
              setError(null);
            }}
            tone={error.code === "OUT_OF_SCOPE" ? "warning" : "danger"}
          />
        ) : null}
      </ShellCard>
    </div>
  );
}
