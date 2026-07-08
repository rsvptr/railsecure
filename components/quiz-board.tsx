"use client";

import type { CSSProperties } from "react";
import { useMemo, useState } from "react";
import { Check, LoaderCircle, ListChecks, X } from "lucide-react";
import { ShellCard } from "@/components/shell-card";
import { StatusPill } from "@/components/status-pill";
import { postJson } from "@/lib/client";
import { cn } from "@/lib/utils";
import type { Quiz } from "@/lib/schemas";

export function QuizBoard() {
  const [count, setCount] = useState(3);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function generateQuiz() {
    try {
      setIsLoading(true);
      setError(null);
      setSubmitted(false);
      setAnswers({});
      const result = await postJson<Quiz>("/api/ai", {
        action: "quiz.generate",
        payload: { numQuestions: count },
      });
      setQuiz(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate the quiz.");
    } finally {
      setIsLoading(false);
    }
  }

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const canScore = Boolean(quiz) && answeredCount === (quiz?.questions.length ?? 0) && !isLoading;
  const score =
    quiz?.questions.reduce((total, question, index) => {
      return total + (answers[index] === question.correctOption ? 1 : 0);
    }, 0) ?? 0;

  function scoreAnswers() {
    if (!quiz) {
      return;
    }

    if (answeredCount < quiz.questions.length) {
      setError("Answer every question before scoring the quiz.");
      return;
    }

    setError(null);
    setSubmitted(true);
  }

  return (
    <div className="space-y-6">
      <ShellCard className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="section-kicker">Quiz builder</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
              Generate a knowledge check
            </h2>
          </div>
          <ListChecks aria-hidden className="h-5 w-5 text-ink-faint" />
        </div>
        <div className="flex flex-wrap items-end gap-6">
          <label className="grid w-full max-w-xs gap-3">
            <span className="flex items-baseline justify-between text-sm font-medium text-ink">
              Questions
              <span className="tabular font-mono text-sm font-semibold text-signal-bright">
                {count}
              </span>
            </span>
            <input
              type="range"
              min={2}
              max={12}
              value={count}
              onChange={(event) => {
                setCount(Number(event.target.value));
                setQuiz(null);
                setAnswers({});
                setSubmitted(false);
                setError(null);
              }}
              style={{ "--range-progress": `${((count - 2) / 10) * 100}%` } as CSSProperties}
            />
          </label>
          <button type="button" className="button-primary" onClick={generateQuiz} disabled={isLoading}>
            {isLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
            {isLoading ? "Generating" : "Generate quiz"}
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3" aria-hidden>
            <div className="skeleton h-8 w-1/2" />
            <div className="skeleton h-28 w-full" />
            <div className="skeleton h-28 w-full" />
          </div>
        ) : null}
      </ShellCard>

      {quiz ? (
        <ShellCard className="rise-in space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="section-kicker">Quiz session</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
                {quiz.headline}
              </h2>
              <p className="tabular mt-2 font-mono text-xs text-ink-faint">
                {answeredCount} / {quiz.questions.length} answered
              </p>
            </div>
            {submitted ? (
              <StatusPill
                label={`${score}/${quiz.questions.length} correct`}
                tone={
                  score === quiz.questions.length
                    ? "success"
                    : score >= Math.ceil(quiz.questions.length / 2)
                      ? "warning"
                      : "danger"
                }
              />
            ) : null}
          </div>

          <div className="grid gap-5">
            {quiz.questions.map((question, index) => {
              const selected = answers[index];
              const wasCorrect = submitted && selected === question.correctOption;

              return (
                // Keyed by position, not prompt text: the list re-renders in
                // place on every answer, so a stable index avoids any
                // reconciliation issue if two prompts ever coincide.
                <fieldset
                  key={index}
                  className="panel-inset min-w-0 border-line p-5"
                  disabled={submitted}
                >
                  <legend className="sr-only">Question {index + 1}</legend>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="tabular mt-0.5 shrink-0 font-mono text-xs font-semibold text-signal-bright">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="text-sm font-semibold leading-6 text-ink">{question.prompt}</p>
                    </div>
                    {submitted ? (
                      wasCorrect ? (
                        <Check aria-label="Correct" className="h-5 w-5 shrink-0 text-signal-bright" />
                      ) : (
                        <X aria-label="Incorrect" className="h-5 w-5 shrink-0 text-red" />
                      )
                    ) : null}
                  </div>
                  <div className="mt-4 grid gap-2.5">
                    {question.options.map((option) => {
                      const isSelected = selected === option.id;
                      const isCorrectOption = option.id === question.correctOption;
                      const showCorrect = submitted && isCorrectOption;
                      const showWrong = submitted && isSelected && !isCorrectOption;

                      return (
                        <label
                          key={option.id}
                          className={cn(
                            "flex items-start gap-3 rounded-lg border px-4 py-3 text-sm transition-colors",
                            submitted ? "cursor-default" : "cursor-pointer",
                            showCorrect
                              ? "border-signal/60 bg-signal/10 text-ink"
                              : showWrong
                                ? "border-red/50 bg-red/8 text-ink"
                                : isSelected
                                  ? "border-signal/50 bg-signal/6 text-ink"
                                  : "border-line bg-panel-raised/40 text-ink-soft hover:border-line-strong",
                          )}
                        >
                          <input
                            type="radio"
                            name={`question-${index}`}
                            className="mt-0.5"
                            checked={isSelected}
                            onChange={() =>
                              setAnswers((current) => ({ ...current, [index]: option.id }))
                            }
                          />
                          <span className="min-w-0">
                            <span
                              className={cn(
                                "mr-2 font-mono text-xs font-semibold",
                                showCorrect
                                  ? "text-signal-bright"
                                  : showWrong
                                    ? "text-red"
                                    : "text-ink-faint",
                              )}
                            >
                              {option.id}
                            </span>
                            {option.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {submitted ? (
                    <div className="mt-4 rounded-lg border border-line bg-panel-raised/50 p-4 text-sm leading-6 text-ink-soft">
                      <span className="font-medium text-ink">
                        Correct answer: {question.correctOption}.
                      </span>{" "}
                      {question.explanation}
                    </div>
                  ) : null}
                </fieldset>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {submitted ? (
              <button type="button" className="button-primary" onClick={generateQuiz}>
                Try a fresh quiz
              </button>
            ) : (
              <button type="button" className="button-primary" onClick={scoreAnswers} disabled={!canScore}>
                Score my answers
              </button>
            )}
            {submitted && quiz ? (
              // Longer quizzes push the header pill off screen, so the result
              // is repeated where the scoring action happened.
              <p aria-live="polite" className="text-sm text-ink-soft">
                You scored{" "}
                <span className="tabular font-semibold text-ink">
                  {score}/{quiz.questions.length}
                </span>
                . Review the explanations above, then run a fresh set.
              </p>
            ) : null}
            {!submitted && quiz && answeredCount < quiz.questions.length ? (
              <p className="text-sm text-ink-faint">
                Answer the remaining {quiz.questions.length - answeredCount} to score the quiz.
              </p>
            ) : null}
          </div>
        </ShellCard>
      ) : null}

      {error ? (
        <div role="alert" className="panel rise-in border-red/30 p-4">
          <p className="text-sm leading-6 text-red">{error}</p>
        </div>
      ) : null}
    </div>
  );
}
