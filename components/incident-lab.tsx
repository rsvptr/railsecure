"use client";

import { useState } from "react";
import { LoaderCircle, Radio } from "lucide-react";
import { FollowUpPanel } from "@/components/follow-up-panel";
import { ResultActions } from "@/components/result-actions";
import { ShellCard } from "@/components/shell-card";
import { StatusPill } from "@/components/status-pill";
import { postJson } from "@/lib/client";
import { scenarioCategories } from "@/lib/content";
import type { Scenario, ScenarioReview } from "@/lib/schemas";

function scenarioToMarkdown(scenario: Scenario) {
  return [
    `# ${scenario.title}`,
    "",
    `Category: ${scenario.category}`,
    "",
    scenario.situation,
    "",
    "## Affected systems",
    ...scenario.affectedSystems.map((item) => `- ${item}`),
    "",
    "## Initial indicators",
    ...scenario.initialIndicators.map((item) => `- ${item}`),
    "",
    "## Business impact",
    ...scenario.businessImpact.map((item) => `- ${item}`),
    "",
    "## Your objective",
    scenario.userObjective,
  ].join("\n");
}

function reviewToMarkdown(review: ScenarioReview) {
  return [
    "# Incident response review",
    "",
    review.assessment,
    "",
    "## Strengths",
    ...review.strengths.map((item) => `- ${item}`),
    "",
    "## Gaps",
    ...review.gaps.map((item) => `- ${item}`),
    "",
    "## Recommended sequence",
    ...review.recommendedSequence.map((item, index) => `${index + 1}. ${item}`),
    "",
    "## Reporting notes",
    ...review.reportingNotes.map((item) => `- ${item}`),
  ].join("\n");
}

export function IncidentLab() {
  const [category, setCategory] = useState<string>(scenarioCategories[0]);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [review, setReview] = useState<ScenarioReview | null>(null);
  const [responseStrategy, setResponseStrategy] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<null | "generate" | "review">(null);
  const canReview = activeAction === null && Boolean(scenario) && Boolean(responseStrategy.trim());

  async function generateScenario() {
    try {
      setActiveAction("generate");
      setError(null);
      setReview(null);
      setResponseStrategy("");
      const result = await postJson<Scenario>("/api/ai", {
        action: "scenario.generate",
        payload: { category },
      });
      setScenario(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate the scenario.");
    } finally {
      setActiveAction(null);
    }
  }

  async function reviewStrategy() {
    if (!scenario) {
      setError("Generate a scenario before asking for a review.");
      return;
    }

    if (!responseStrategy.trim()) {
      setError("Add your response strategy first.");
      return;
    }

    try {
      setActiveAction("review");
      setError(null);
      const result = await postJson<ScenarioReview>("/api/ai", {
        action: "scenario.evaluate",
        payload: { scenario, responseStrategy },
      });
      setReview(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not evaluate the strategy.");
    } finally {
      setActiveAction(null);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
      <div className="space-y-6">
        <ShellCard className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-kicker">Scenario engine</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                Generate a rail incident
              </h2>
            </div>
            <Radio aria-hidden className="h-5 w-5 text-ink-faint" />
          </div>
          <label className="grid gap-2.5">
            <span className="text-sm font-medium text-ink">Incident category</span>
            <select
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setScenario(null);
                setReview(null);
                setResponseStrategy("");
                setError(null);
              }}
              className="field"
              disabled={activeAction !== null}
            >
              {scenarioCategories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="button-primary"
            onClick={generateScenario}
            disabled={activeAction !== null}
          >
            {activeAction === "generate" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : null}
            {activeAction === "generate" ? "Generating" : "Generate scenario"}
          </button>

          {activeAction === "generate" ? (
            <div className="space-y-3" aria-hidden>
              <div className="skeleton h-8 w-1/2" />
              <div className="skeleton h-24 w-full" />
              <div className="skeleton h-16 w-full" />
            </div>
          ) : null}

          {scenario ? (
            <div className="panel-inset rise-in overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-panel-raised/60 px-5 py-3">
                <span className="mono-label">Incident briefing</span>
                <StatusPill label={scenario.category} tone="warning" />
              </div>
              <div className="space-y-4 p-5">
                <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                  {scenario.title}
                </h3>
                <p className="text-sm leading-6 text-ink-soft">{scenario.situation}</p>
                <div className="grid gap-5 md:grid-cols-3">
                  <div>
                    <h4 className="mono-label">Affected systems</h4>
                    <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-red">
                      {scenario.affectedSystems.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mono-label">Initial indicators</h4>
                    <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                      {scenario.initialIndicators.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="mono-label">Business impact</h4>
                    <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                      {scenario.businessImpact.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="rounded-xl border border-signal/25 bg-signal/6 px-4 py-3 text-sm leading-6 text-ink-soft">
                  <span className="font-medium text-signal-bright">Your objective:</span>{" "}
                  {scenario.userObjective}
                </div>
                <ResultActions
                  text={scenarioToMarkdown(scenario)}
                  filename="incident-scenario"
                />
              </div>
            </div>
          ) : null}
        </ShellCard>

        <ShellCard className="space-y-5">
          <div>
            <p className="section-kicker">Your move</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
              Submit your initial strategy
            </h2>
          </div>
          <textarea
            value={responseStrategy}
            onChange={(event) => {
              setResponseStrategy(event.target.value);
              if (review) {
                setReview(null);
              }
              if (error) {
                setError(null);
              }
            }}
            placeholder="Outline containment, escalation, communications, evidence handling, and recovery priorities."
            className="field min-h-52"
            disabled={activeAction !== null}
          />
          <button
            type="button"
            className="button-secondary"
            onClick={reviewStrategy}
            disabled={!canReview}
          >
            {activeAction === "review" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : null}
            {activeAction === "review" ? "Reviewing" : "Review strategy"}
          </button>
        </ShellCard>
      </div>

      <div className="space-y-6">
        <ShellCard className="space-y-4">
          <p className="section-kicker">Before you write</p>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
            What strong first moves look like
          </h2>
          <ul className="space-y-3">
            {[
              "Stabilize safety and operations before you chase every technical detail.",
              "Preserve evidence while you isolate or restrict blast radius.",
              "Escalate to the right leadership, legal, privacy, and security owners early.",
              "Document timelines as you go so reporting is not reconstructed from memory later.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span aria-hidden className="signal-dot mt-2 text-signal" />
                <span className="text-sm leading-6 text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>
        </ShellCard>

        {review ? (
          <ShellCard className="rise-in space-y-5">
            <StatusPill label="Trainer review" tone="accent" />
            <p className="text-sm leading-6 text-ink-soft">{review.assessment}</p>
            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="mono-label">Strengths</h3>
                <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                  {review.strengths.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="mono-label">Gaps</h3>
                <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                  {review.gaps.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <h3 className="mono-label">Recommended sequence</h3>
              <ol className="mt-3 space-y-2.5">
                {review.recommendedSequence.map((item, index) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="tabular mt-0.5 shrink-0 font-mono text-xs font-semibold text-signal-bright">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm leading-6 text-ink-soft">{item}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="mono-label">Reporting notes</h3>
              <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                {review.reportingNotes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <ResultActions text={reviewToMarkdown(review)} filename="incident-review" />
            <FollowUpPanel
              content={reviewToMarkdown(review)}
              contextLabel="Incident response trainer review"
              filename="incident-review"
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
  );
}
