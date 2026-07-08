"use client";

import { useState } from "react";
import { LoaderCircle, MailQuestion, Wand2 } from "lucide-react";
import { FollowUpPanel } from "@/components/follow-up-panel";
import { ResultActions } from "@/components/result-actions";
import { ShellCard } from "@/components/shell-card";
import { StatusPill } from "@/components/status-pill";
import { postJson } from "@/lib/client";
import { phishingTypes } from "@/lib/content";
import type { EmailAnalysis, Evaluation, PhishingEmail } from "@/lib/schemas";

function generatedEmailToMarkdown(email: PhishingEmail) {
  return [
    `# Simulated phishing email`,
    "",
    `Subject: ${email.subject}`,
    `From: ${email.from}`,
    "",
    email.body,
    "",
    "## Hidden red flags",
    ...email.hiddenRedFlags.map((item) => `- ${item}`),
    "",
    "## Coaching hint",
    email.coachingHint,
  ].join("\n");
}

function evaluationToMarkdown(evaluation: Evaluation) {
  return [
    `# Analyst review`,
    "",
    `Verdict: ${evaluation.verdict}`,
    "",
    evaluation.summary,
    "",
    "## Strengths",
    ...evaluation.strengths.map((item) => `- ${item}`),
    "",
    "## Missed signals",
    ...evaluation.missedSignals.map((item) => `- ${item}`),
    "",
    "## Signal breakdown",
    ...evaluation.signalBreakdown.flatMap((item) => [
      `### ${item.theme}`,
      `- Analyst read: ${item.analystRead}`,
      `- Coaching: ${item.coaching}`,
      "",
    ]),
    "## Next steps",
    ...evaluation.nextSteps.map((item) => `- ${item}`),
  ].join("\n");
}

function analysisToMarkdown(analysis: EmailAnalysis) {
  return [
    "# Pasted email analysis",
    "",
    `Verdict: ${analysis.verdict}`,
    `Confidence: ${analysis.confidence}`,
    "",
    "## Indicators",
    ...analysis.indicators.map((item) => `- ${item}`),
    "",
    "## Recommended actions",
    ...analysis.recommendedActions.map((item) => `- ${item}`),
    "",
    "## Escalation note",
    analysis.escalationNote,
  ].join("\n");
}

export function PhishingLab() {
  const [emailType, setEmailType] = useState<string>(phishingTypes[0]);
  const [generatedEmail, setGeneratedEmail] = useState<PhishingEmail | null>(null);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [analysis, setAnalysis] = useState<EmailAnalysis | null>(null);
  const [explanation, setExplanation] = useState("");
  const [emailText, setEmailText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<null | "generate" | "evaluate" | "analyze">(null);
  const canEvaluate = activeAction === null && Boolean(generatedEmail) && Boolean(explanation.trim());
  const canAnalyze = activeAction === null && Boolean(emailText.trim());

  async function generateSimulation() {
    try {
      setActiveAction("generate");
      setError(null);
      // A new email invalidates any analysis written about the previous one.
      setEvaluation(null);
      setExplanation("");
      const result = await postJson<PhishingEmail>("/api/ai", {
        action: "phishing.generate",
        payload: { emailType },
      });
      setGeneratedEmail(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate the simulation.");
    } finally {
      setActiveAction(null);
    }
  }

  async function evaluateExplanation() {
    if (!generatedEmail) {
      setError("Generate a phishing email first.");
      return;
    }

    if (!explanation.trim()) {
      setError("Add your analysis before asking for feedback.");
      return;
    }

    try {
      setActiveAction("evaluate");
      setError(null);
      const result = await postJson<Evaluation>("/api/ai", {
        action: "phishing.evaluate",
        payload: { email: generatedEmail, explanation },
      });
      setEvaluation(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not review the explanation.");
    } finally {
      setActiveAction(null);
    }
  }

  async function analyzeEmail() {
    if (!emailText.trim()) {
      setError("Paste an email before running the analysis.");
      return;
    }

    try {
      setActiveAction("analyze");
      setError(null);
      const result = await postJson<EmailAnalysis>("/api/ai", {
        action: "phishing.analyze",
        payload: { emailText },
      });
      setAnalysis(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not analyze the email.");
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
              <p className="section-kicker">Simulation mode</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                Generate a phishing scenario
              </h2>
            </div>
            <StatusPill label="Trainer" tone="accent" />
          </div>

          <label className="grid gap-2.5">
            <span className="text-sm font-medium text-ink">Scenario type</span>
            <select
              value={emailType}
              onChange={(event) => {
                setEmailType(event.target.value);
                setGeneratedEmail(null);
                setEvaluation(null);
                setExplanation("");
                setError(null);
              }}
              className="field"
              disabled={activeAction !== null}
            >
              {phishingTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="button-primary"
            onClick={generateSimulation}
            disabled={activeAction !== null}
          >
            {activeAction === "generate" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Wand2 className="h-4 w-4" />
            )}
            {activeAction === "generate" ? "Generating" : "Generate phishing email"}
          </button>

          {!generatedEmail && activeAction !== "generate" ? (
            <div className="rounded-xl border border-dashed border-line-strong p-5">
              <p className="mono-label">No simulation loaded</p>
              <p className="mt-2 text-sm leading-6 text-ink-soft">
                Generate a message first, then note the red flags you spot and
                have your read scored against the hidden answer key.
              </p>
            </div>
          ) : null}

          {activeAction === "generate" ? (
            <div className="space-y-3" aria-hidden>
              <div className="skeleton h-10 w-full" />
              <div className="skeleton h-32 w-full" />
              <div className="skeleton h-10 w-2/3" />
            </div>
          ) : null}

          {generatedEmail ? (
            <div className="rise-in space-y-4">
              <div className="panel-inset overflow-hidden">
                <div className="flex items-center justify-between gap-3 border-b border-line bg-panel-raised/60 px-4 py-2.5">
                  <span className="mono-label">Simulated message</span>
                  <span className="mono-label text-amber">Training use only</span>
                </div>
                <div className="space-y-2 border-b border-line px-4 py-3">
                  <div className="flex gap-3">
                    <span className="mono-label w-16 shrink-0 pt-0.5">From</span>
                    <span className="min-w-0 break-words text-sm text-ink">
                      {generatedEmail.from}
                    </span>
                  </div>
                  <div className="flex gap-3">
                    <span className="mono-label w-16 shrink-0 pt-0.5">Subject</span>
                    <span className="min-w-0 break-words text-sm font-semibold text-ink">
                      {generatedEmail.subject}
                    </span>
                  </div>
                </div>
                <pre className="whitespace-pre-wrap px-4 py-4 font-sans text-sm leading-6 text-ink-soft">
                  {generatedEmail.body}
                </pre>
              </div>
              <div className="rounded-xl border border-amber/25 bg-amber/6 px-4 py-3 text-sm leading-6 text-ink-soft">
                <span className="font-medium text-amber">Coaching hint:</span>{" "}
                {generatedEmail.coachingHint}
              </div>
              <ResultActions
                text={generatedEmailToMarkdown(generatedEmail)}
                filename="phishing-simulation"
              />
            </div>
          ) : null}
        </ShellCard>

        <ShellCard className="space-y-5">
          <div>
            <p className="section-kicker">Analyst check</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
              Score your read of the message
            </h2>
          </div>
          <textarea
            value={explanation}
            onChange={(event) => {
              setExplanation(event.target.value);
              if (evaluation) {
                setEvaluation(null);
              }
              if (error) {
                setError(null);
              }
            }}
            placeholder="Write down the red flags you spotted and the safe action you would take."
            className="field min-h-44"
            disabled={activeAction !== null}
          />
          <button
            type="button"
            className="button-secondary"
            onClick={evaluateExplanation}
            disabled={!canEvaluate}
          >
            {activeAction === "evaluate" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : null}
            {activeAction === "evaluate" ? "Reviewing" : "Review my explanation"}
          </button>

          {evaluation ? (
            <div className="panel-inset rise-in space-y-5 p-5">
              <div className="flex flex-wrap items-center gap-3">
                <StatusPill
                  label={evaluation.verdict}
                  tone={
                    evaluation.verdict === "strong"
                      ? "success"
                      : evaluation.verdict === "mixed"
                        ? "warning"
                        : "danger"
                  }
                />
              </div>
              <p className="text-sm leading-6 text-ink-soft">{evaluation.summary}</p>
              <div className="grid gap-5 md:grid-cols-3">
                <div>
                  <h3 className="mono-label">What worked</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {evaluation.strengths.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Missed signals</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                    {evaluation.missedSignals.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Next time</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {evaluation.nextSteps.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <h3 className="mono-label">Signal breakdown</h3>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {evaluation.signalBreakdown.map((item) => (
                    <div key={item.theme} className="rounded-xl border border-line bg-panel-raised/50 p-4">
                      <div className="text-sm font-semibold text-ink">{item.theme}</div>
                      <p className="mt-2 text-sm leading-6 text-ink-soft">
                        <span className="font-medium text-ink">Your read:</span>{" "}
                        {item.analystRead}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-ink-soft">
                        <span className="font-medium text-signal-bright">Coaching:</span>{" "}
                        {item.coaching}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              {generatedEmail ? (
                <div className="rounded-xl border border-line bg-panel-raised/50 p-4">
                  <h3 className="mono-label">Trainer&apos;s hidden red flags</h3>
                  <ul className="mt-3 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-red">
                    {generatedEmail.hiddenRedFlags.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              <ResultActions text={evaluationToMarkdown(evaluation)} filename="phishing-review" />
              <FollowUpPanel
                content={evaluationToMarkdown(evaluation)}
                contextLabel="Phishing analyst review"
                filename="phishing-review"
              />
            </div>
          ) : null}
        </ShellCard>
      </div>

      <div className="space-y-6">
        <ShellCard className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="section-kicker">Inbox triage</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                Analyze a pasted email
              </h2>
            </div>
            <MailQuestion aria-hidden className="h-5 w-5 text-ink-faint" />
          </div>
          <textarea
            value={emailText}
            onChange={(event) => {
              setEmailText(event.target.value);
              if (analysis) {
                setAnalysis(null);
              }
              if (error) {
                setError(null);
              }
            }}
            placeholder={"From: ...\nSubject: ...\n\nPaste the message body here."}
            className="field min-h-72 font-mono"
            disabled={activeAction !== null}
          />
          <button
            type="button"
            className="button-primary"
            onClick={analyzeEmail}
            disabled={!canAnalyze}
          >
            {activeAction === "analyze" ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : null}
            {activeAction === "analyze" ? "Analyzing" : "Analyze pasted email"}
          </button>

          {analysis ? (
            <div className="panel-inset rise-in space-y-4 p-5">
              <div className="flex flex-wrap gap-2.5">
                <StatusPill
                  label={analysis.verdict}
                  tone={
                    analysis.verdict === "likely phishing"
                      ? "danger"
                      : analysis.verdict === "needs verification"
                        ? "warning"
                        : "success"
                  }
                />
                <StatusPill label={`${analysis.confidence} confidence`} />
              </div>
              <p className="text-sm leading-6 text-ink-soft">{analysis.escalationNote}</p>
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <h3 className="mono-label">Indicators</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
                    {analysis.indicators.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="mono-label">Recommended actions</h3>
                  <ul className="mt-2.5 grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-signal">
                    {analysis.recommendedActions.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <ResultActions text={analysisToMarkdown(analysis)} filename="phishing-email-analysis" />
              <FollowUpPanel
                content={analysisToMarkdown(analysis)}
                contextLabel="Pasted email analysis"
                filename="phishing-email-analysis"
              />
            </div>
          ) : null}
        </ShellCard>

        <ShellCard className="space-y-4">
          <p className="section-kicker">Field notes</p>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
            A working triage checklist
          </h2>
          <ul className="space-y-3">
            {[
              "Pause when the message pushes urgency, secrecy, or a rushed payment or login.",
              "Compare sender domain, request type, and tone with what would normally happen internally.",
              "Verify sensitive requests through a trusted channel you source yourself.",
              "Report first. Click later, if at all.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span aria-hidden className="signal-dot mt-2 text-signal" />
                <span className="text-sm leading-6 text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>
        </ShellCard>

        {error ? (
          <div role="alert" className="panel rise-in border-red/30 p-4">
            <p className="text-sm leading-6 text-red">{error}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
