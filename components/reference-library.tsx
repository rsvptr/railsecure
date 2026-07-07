"use client";

import { useState } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { AssistantGuidancePanel } from "@/components/assistant-guidance-panel";
import { FollowUpPanel } from "@/components/follow-up-panel";
import { ResultActions } from "@/components/result-actions";
import { ShellCard } from "@/components/shell-card";
import { StatusPill } from "@/components/status-pill";
import { ApiError, postJson } from "@/lib/client";
import { referenceGroups } from "@/lib/content";
import type { Advice } from "@/lib/schemas";

const referencePromptIdeas = [
  "Summarise NIS2 Article 21 in plain language for a rail operator.",
  "How does IEC 62443 differ from ISO 27001 in practice?",
  "Which standards are most relevant for rail OT cyber resilience?",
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

export function ReferenceLibrary() {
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
        action: "reference.answer",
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
      <section aria-label="Curated references" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="section-kicker">Library</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              Curated references
            </h2>
          </div>
          <span className="mono-label tabular">
            {referenceLinks.length} sources · {referenceGroups.length} groups
          </span>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {referenceGroups.map((group) => (
            <div key={group.heading} className="panel p-5">
              <h3 className="mono-label">{group.heading}</h3>
              <div className="mt-4 grid gap-2.5">
                {group.links.map((link) => (
                  <a
                    key={link.title}
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group rounded-xl border border-line bg-panel-raised/40 p-3.5 transition-colors hover:border-signal/45 hover:bg-signal/5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold leading-5 text-ink">
                        {link.title}
                      </span>
                      <ArrowUpRight
                        aria-hidden
                        className="h-4 w-4 shrink-0 text-ink-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-signal-bright"
                      />
                    </div>
                    <p className="mt-1.5 text-sm leading-5 text-ink-soft">{link.note}</p>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <ShellCard className="space-y-5">
        <div>
          <p className="section-kicker">Scoped assistant</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Ask the reference assistant
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink-soft">
            Ask how NIS2, GDPR, ISO 27001, IEC 62443, and sector guidance apply
            to rail operations in practice.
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
          placeholder="Ask about NIS2 Article 21, ISO 27001 controls, OT security standards, or rail-sector practice."
          className="field min-h-36"
          disabled={isLoading}
        />
        <div className="flex flex-wrap items-center gap-2">
          <span className="mono-label">Starters</span>
          {referencePromptIdeas.map((prompt) => (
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
          {isLoading ? "Working" : "Explain it"}
        </button>

        {answer ? (
          <div className="panel-inset rise-in space-y-5 p-5">
            <StatusPill label="Explainer" tone="success" />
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
              text={adviceToMarkdown(answer, "Reference explainer")}
              filename="reference-explainer"
            />
            <FollowUpPanel
              content={adviceToMarkdown(answer, "Reference explainer")}
              contextLabel="Reference explainer"
              filename="reference-explainer"
            />
          </div>
        ) : null}

        {error ? (
          <AssistantGuidancePanel
            title={
              error.code === "OUT_OF_SCOPE"
                ? "That request is outside this assistant's scope"
                : "The assistant needs a standards-focused question"
            }
            message={error.message}
            prompts={error.code === "OUT_OF_SCOPE" ? referencePromptIdeas : []}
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
