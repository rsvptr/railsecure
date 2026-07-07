"use client";

import { useState } from "react";
import { GitCompareArrows, LoaderCircle, ScrollText } from "lucide-react";
import { FollowUpPanel } from "@/components/follow-up-panel";
import { ResultActions } from "@/components/result-actions";
import { ShellCard } from "@/components/shell-card";
import { StatusPill } from "@/components/status-pill";
import { postJson } from "@/lib/client";
import { playbookCategories, reportingTimeline, responseFramework } from "@/lib/content";
import type { Guide, GuideComparison } from "@/lib/schemas";

function guideToMarkdown(guide: Guide, category: string) {
  return [
    `# Incident playbook: ${category}`,
    "",
    guide.summary,
    "",
    "## Response phases",
    ...guide.phases.flatMap((phase) => [`### ${phase.phase}`, ...phase.actions.map((action) => `- ${action}`), ""]),
    "## Reporting",
    ...guide.reporting.map((item) => `- ${item}`),
    "",
    "## Communications",
    ...guide.communications.map((item) => `- ${item}`),
    "",
    "## Lessons learned",
    ...guide.lessonsLearned.map((item) => `- ${item}`),
  ].join("\n");
}

function comparisonToMarkdown(comparison: GuideComparison, category: string) {
  return [
    `# Draft comparison: ${category}`,
    "",
    comparison.summary,
    "",
    "## Already aligned",
    ...comparison.alignedAreas.map((item) => `- ${item}`),
    "",
    "## Missing areas",
    ...comparison.missingAreas.map((item) => `- ${item}`),
    "",
    "## Risky gaps",
    ...comparison.riskyGaps.map((item) => `- ${item}`),
    "",
    "## Next improvements",
    ...comparison.nextImprovements.map((item) => `- ${item}`),
  ].join("\n");
}

export function PlaybookBuilder() {
  const [category, setCategory] = useState<string>(playbookCategories[0]);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [comparison, setComparison] = useState<GuideComparison | null>(null);
  const [draftPlaybook, setDraftPlaybook] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<null | "generate" | "compare">(null);
  const canCompare = activeAction === null && Boolean(guide) && Boolean(draftPlaybook.trim());

  async function generateGuide() {
    try {
      setActiveAction("generate");
      setError(null);
      setComparison(null);
      const result = await postJson<Guide>("/api/ai", {
        action: "guide.generate",
        payload: { category },
      });
      setGuide(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate the playbook.");
    } finally {
      setActiveAction(null);
    }
  }

  async function compareDraft() {
    if (!guide) {
      setError("Generate a playbook before comparing your own draft.");
      return;
    }

    if (!draftPlaybook.trim()) {
      setError("Paste your own draft playbook first.");
      return;
    }

    try {
      setActiveAction("compare");
      setError(null);
      const result = await postJson<GuideComparison>("/api/ai", {
        action: "guide.compare",
        payload: { guide, draft: draftPlaybook },
      });
      setComparison(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not compare the draft.");
    } finally {
      setActiveAction(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ShellCard className="space-y-5">
          <div>
            <p className="section-kicker">Response framework</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
              The six phases, in order
            </h2>
          </div>
          <ol className="relative space-y-5 border-l border-line-strong pl-6">
            {responseFramework.map((item, index) => (
              <li key={item.phase} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[1.85rem] top-1 h-2.5 w-2.5 rounded-full border-2 border-signal bg-bg shadow-[0_0_8px_rgba(62,196,130,0.6)]"
                />
                <div className="flex items-baseline gap-2.5">
                  <span className="tabular font-mono text-xs font-semibold text-signal-bright">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm font-semibold text-ink">{item.phase}</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{item.description}</p>
              </li>
            ))}
          </ol>
        </ShellCard>

        <ShellCard className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-kicker">Playbook builder</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                Generate a scenario-specific playbook
              </h2>
            </div>
            <ScrollText aria-hidden className="h-5 w-5 text-ink-faint" />
          </div>
          <label className="grid gap-2.5">
            <span className="text-sm font-medium text-ink">Incident category</span>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setGuide(null);
                setComparison(null);
                setDraftPlaybook("");
                setError(null);
              }}
              className="field"
              disabled={activeAction !== null}
            >
              {playbookCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="button-primary"
              onClick={generateGuide}
              disabled={activeAction !== null}
            >
              {activeAction === "generate" ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <ScrollText className="h-4 w-4" />
              )}
              {activeAction === "generate" ? "Generating" : "Generate playbook"}
            </button>
            {guide ? <StatusPill label="Guide ready" tone="success" /> : null}
          </div>

          {!guide && activeAction !== "generate" ? (
            <div className="rounded-xl border border-dashed border-line-strong p-5">
              <p className="mono-label">No playbook loaded</p>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Pick a scenario and generate a guide first. You can then export
                it, reframe it, or compare it against your own draft.
              </p>
            </div>
          ) : null}

          {activeAction === "generate" ? (
            <div className="space-y-3" aria-hidden>
              <div className="skeleton h-8 w-2/3" />
              <div className="skeleton h-24 w-full" />
              <div className="skeleton h-24 w-full" />
            </div>
          ) : null}

          {guide ? (
            <div className="panel-inset rise-in space-y-5 p-5">
              <p className="text-sm leading-6 text-ink-soft">{guide.summary}</p>
              <ol className="relative space-y-4 border-l border-line-strong pl-5">
                {guide.phases.map((phase, index) => (
                  <li key={phase.phase} className="relative">
                    <span
                      aria-hidden
                      className="absolute -left-[1.6rem] top-1 h-2 w-2 rounded-full bg-signal shadow-[0_0_8px_rgba(62,196,130,0.7)]"
                    />
                    <div className="flex items-baseline gap-2.5">
                      <span className="tabular font-mono text-xs font-semibold text-signal-bright">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="text-sm font-semibold text-ink">{phase.phase}</span>
                    </div>
                    <ul className="mt-2 grid list-disc gap-1.5 pl-4 text-sm text-ink-soft marker:text-ink-faint">
                      {phase.actions.map((action) => (
                        <li key={action}>{action}</li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
              <div className="grid gap-5 border-t border-line pt-4 md:grid-cols-3">
                <div>
                  <h3 className="mono-label">Reporting</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                    {guide.reporting.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Communications</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {guide.communications.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Lessons learned</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {guide.lessonsLearned.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <ResultActions
                text={guideToMarkdown(guide, category)}
                filename={`playbook-${category}`}
              />
              <FollowUpPanel
                content={guideToMarkdown(guide, category)}
                contextLabel={`Incident playbook for ${category}`}
                filename={`playbook-${category}`}
              />
            </div>
          ) : null}
        </ShellCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <ShellCard className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-kicker">Draft comparison</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                Compare your own draft
              </h2>
            </div>
            <GitCompareArrows aria-hidden className="h-5 w-5 text-ink-faint" />
          </div>
          <textarea
            value={draftPlaybook}
            onChange={(event) => {
              setDraftPlaybook(event.target.value);
              if (comparison) {
                setComparison(null);
              }
              if (error) {
                setError(null);
              }
            }}
            placeholder="Paste your own response checklist, draft playbook, or first-pass incident handling notes here."
            className="field min-h-56"
            disabled={activeAction !== null}
          />
          <button
            type="button"
            className="button-secondary"
            onClick={compareDraft}
            disabled={!canCompare}
          >
            {activeAction === "compare" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <GitCompareArrows className="h-4 w-4" />
            )}
            {activeAction === "compare" ? "Comparing" : "Compare against generated guide"}
          </button>
          {!guide ? (
            <p className="flex items-center gap-2 text-sm text-ink-soft">
              <span aria-hidden className="signal-dot text-amber" />
              Generate a guide first so there is a baseline to compare against.
            </p>
          ) : null}
        </ShellCard>

        <div className="space-y-6">
          <ShellCard className="space-y-4">
            <p className="section-kicker">Reporting windows</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {reportingTimeline.map((item) => (
                <div key={item.title} className="rounded-xl border border-line bg-panel-raised/40 p-4">
                  <div className="flex items-baseline gap-2.5">
                    <span className="tabular rounded-md border border-signal/40 bg-signal/10 px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-signal-bright">
                      {item.window}
                    </span>
                    <span className="text-sm font-semibold text-ink">{item.title}</span>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-ink-soft">{item.detail}</p>
                </div>
              ))}
            </div>
          </ShellCard>

          {comparison ? (
            <ShellCard className="rise-in space-y-5">
              <StatusPill label="Comparison review" tone="accent" />
              <p className="text-sm leading-6 text-ink-soft">{comparison.summary}</p>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="mono-label">Already aligned</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {comparison.alignedAreas.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Missing areas</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                    {comparison.missingAreas.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="mono-label">Risky gaps</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-red">
                    {comparison.riskyGaps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Next improvements</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {comparison.nextImprovements.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <ResultActions
                text={comparisonToMarkdown(comparison, category)}
                filename={`playbook-comparison-${category}`}
              />
              <FollowUpPanel
                content={comparisonToMarkdown(comparison, category)}
                contextLabel={`Playbook comparison for ${category}`}
                filename={`playbook-comparison-${category}`}
              />
            </ShellCard>
          ) : null}

          {error ? (
            <div role="alert" className="panel rise-in border-red/30 p-4">
              <p className="text-sm leading-6 text-red">{error}</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
