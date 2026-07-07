"use client";

import type { CSSProperties } from "react";
import { useDeferredValue, useEffect, useState } from "react";
import { Check, Copy, RefreshCw, TriangleAlert } from "lucide-react";
import zxcvbn from "zxcvbn";
import { ShellCard } from "@/components/shell-card";
import { cn } from "@/lib/utils";

const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS = "0123456789";
const SPECIALS = "!@#$%^&*()-_=+[]{};:,.<>/?";

function secureRandomFrom(pool: string, length: number) {
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (value) => pool[value % pool.length]).join("");
}

function secureShuffle(values: string[]) {
  const output = [...values];

  for (let index = output.length - 1; index > 0; index -= 1) {
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const swapIndex = random[0] % (index + 1);
    [output[index], output[swapIndex]] = [output[swapIndex], output[index]];
  }

  return output.join("");
}

function buildPassword({
  length,
  uppercase,
  digits,
  symbols,
}: {
  length: number;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
}) {
  const requiredPools = [
    LOWERCASE,
    ...(uppercase ? [UPPERCASE] : []),
    ...(digits ? [DIGITS] : []),
    ...(symbols ? [SPECIALS] : []),
  ];
  const pool = requiredPools.join("");
  const guaranteedCharacters = requiredPools.map((item) => secureRandomFrom(item, 1));
  const remainingCharacters = secureRandomFrom(pool, length - guaranteedCharacters.length).split("");

  return secureShuffle([...guaranteedCharacters, ...remainingCharacters]);
}

const scoreLabels = ["Very weak", "Weak", "Fair", "Good", "Strong"] as const;

function scoreTextTone(score: number) {
  if (score >= 3) {
    return "text-signal-bright";
  }
  if (score === 2) {
    return "text-amber";
  }
  return "text-red";
}

function scoreBarTone(score: number) {
  if (score >= 3) {
    return "bg-signal shadow-[0_0_8px_rgba(62,196,130,0.5)]";
  }
  if (score === 2) {
    return "bg-amber shadow-[0_0_8px_rgba(226,180,92,0.4)]";
  }
  return "bg-red shadow-[0_0_8px_rgba(224,110,96,0.4)]";
}

function StrengthMeter({ score }: { score: number }) {
  const filled = Math.max(score, 1);

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="mono-label">Strength</span>
        <span className={cn("tabular font-mono text-xs font-semibold", scoreTextTone(score))}>
          {scoreLabels[score]} · {score}/4
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5" role="img" aria-label={`Strength ${score} out of 4`}>
        {[0, 1, 2, 3].map((segment) => (
          <span
            key={segment}
            className={cn(
              "h-1.5 rounded-full transition-colors",
              segment < filled ? scoreBarTone(score) : "bg-line-strong",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function FeedbackNotes({
  warning,
  suggestions,
  fallback,
}: {
  warning: string;
  suggestions: string[];
  fallback: string;
}) {
  if (!warning && !suggestions.length) {
    return <p className="text-sm leading-6 text-signal-bright">{fallback}</p>;
  }

  return (
    <ul className="grid list-disc gap-2 pl-4 text-sm text-ink-soft marker:text-amber">
      {warning ? <li>{warning}</li> : null}
      {suggestions.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function PasswordStudio() {
  const [length, setLength] = useState(16);
  const [uppercase, setUppercase] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  // This component renders client-side only (see password-studio-lazy),
  // so the random initial password never has to survive hydration.
  const [generatedPassword, setGeneratedPassword] = useState(() =>
    buildPassword({ length: 16, uppercase: true, digits: true, symbols: true }),
  );
  const [manualPassword, setManualPassword] = useState("");
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const deferredManualPassword = useDeferredValue(manualPassword);

  useEffect(() => {
    if (copyState === "idle") {
      return;
    }

    const timer = window.setTimeout(() => {
      setCopyState("idle");
    }, 2200);

    return () => {
      window.clearTimeout(timer);
    };
  }, [copyState]);

  const generatedScore = generatedPassword ? zxcvbn(generatedPassword) : null;
  const manualScore = deferredManualPassword ? zxcvbn(deferredManualPassword) : null;

  function createPassword() {
    setGeneratedPassword(buildPassword({ length, uppercase, digits, symbols }));
    setCopyState("idle");
  }

  async function copyPassword() {
    if (!generatedPassword) {
      return;
    }

    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
  }

  const activeOptions = [
    "lowercase",
    ...(uppercase ? ["uppercase"] : []),
    ...(digits ? ["digits"] : []),
    ...(symbols ? ["symbols"] : []),
  ];

  function updateGenerator(next: {
    length?: number;
    uppercase?: boolean;
    digits?: boolean;
    symbols?: boolean;
  }) {
    const nextLength = next.length ?? length;
    const nextUppercase = next.uppercase ?? uppercase;
    const nextDigits = next.digits ?? digits;
    const nextSymbols = next.symbols ?? symbols;

    if (next.length !== undefined) {
      setLength(nextLength);
    }
    if (next.uppercase !== undefined) {
      setUppercase(nextUppercase);
    }
    if (next.digits !== undefined) {
      setDigits(nextDigits);
    }
    if (next.symbols !== undefined) {
      setSymbols(nextSymbols);
    }

    setGeneratedPassword(
      buildPassword({
        length: nextLength,
        uppercase: nextUppercase,
        digits: nextDigits,
        symbols: nextSymbols,
      }),
    );
    setCopyState("idle");
  }

  const toggleOptions = [
    { key: "uppercase", label: "Uppercase", checked: uppercase },
    { key: "digits", label: "Digits", checked: digits },
    { key: "symbols", label: "Symbols", checked: symbols },
  ] as const;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
      <ShellCard className="space-y-6">
        <div>
          <p className="section-kicker">Generator</p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
            Create a stronger password
          </h2>
        </div>

        <label className="grid gap-3">
          <span className="flex items-baseline justify-between text-sm font-medium text-ink">
            Length
            <span className="tabular font-mono text-sm font-semibold text-signal-bright">
              {length}
            </span>
          </span>
          <input
            type="range"
            min={8}
            max={32}
            value={length}
            onChange={(event) => updateGenerator({ length: Number(event.target.value) })}
            style={{ "--range-progress": `${((length - 8) / 24) * 100}%` } as CSSProperties}
          />
        </label>

        <div className="grid gap-2.5 sm:grid-cols-3">
          {toggleOptions.map((option) => (
            <label
              key={option.key}
              className={cn(
                "flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm transition-colors",
                option.checked
                  ? "border-signal/50 bg-signal/8 text-ink"
                  : "border-line bg-panel-raised/40 text-ink-soft hover:border-line-strong",
              )}
            >
              <input
                type="checkbox"
                checked={option.checked}
                onChange={(event) => updateGenerator({ [option.key]: event.target.checked })}
              />
              {option.label}
            </label>
          ))}
        </div>

        <p className="text-sm leading-6 text-ink-soft">
          Every generated password includes {activeOptions.join(", ")}, so a
          lucky-looking weak result cannot slip through.
        </p>

        <div className="flex flex-wrap gap-3">
          <button type="button" className="button-primary" onClick={createPassword}>
            <RefreshCw className="h-4 w-4" />
            Generate password
          </button>
          <button
            type="button"
            className="button-secondary"
            onClick={copyPassword}
            disabled={!generatedPassword}
          >
            {copyState === "copied" ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copyState === "copied" ? "Copied" : "Copy"}
          </button>
        </div>

        {copyState === "failed" ? (
          <p className="text-sm text-amber">
            Copy is blocked in this browser session. You can still select the password manually.
          </p>
        ) : null}

        {generatedPassword ? (
          <div className="panel-inset space-y-4 p-5">
            <output
              aria-label="Generated password"
              className="block break-all rounded-lg border border-signal/25 bg-signal/5 p-4 font-mono text-sm leading-6 text-signal-bright"
            >
              {generatedPassword}
            </output>
            {generatedScore ? (
              <div className="space-y-3">
                <StrengthMeter score={generatedScore.score} />
                <p className="text-sm text-ink-soft">
                  <span className="mono-label mr-2">Crack estimate</span>
                  {generatedScore.crack_times_display.offline_fast_hashing_1e10_per_second}
                </p>
                <FeedbackNotes
                  warning={generatedScore.feedback.warning}
                  suggestions={generatedScore.feedback.suggestions}
                  fallback="This one already looks strong and varied."
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </ShellCard>

      <div className="space-y-6">
        <ShellCard className="space-y-5">
          <div>
            <p className="section-kicker">Strength check</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink">
              Evaluate your own password
            </h2>
          </div>
          <input
            type="password"
            value={manualPassword}
            onChange={(event) => setManualPassword(event.target.value)}
            placeholder="Type a password to assess locally"
            className="field font-mono"
            autoComplete="off"
            spellCheck={false}
          />

          {manualScore ? (
            <div className="panel-inset rise-in space-y-3 p-5">
              <StrengthMeter score={manualScore.score} />
              <p className="text-sm text-ink-soft">
                <span className="mono-label mr-2">Crack estimate</span>
                {manualScore.crack_times_display.offline_fast_hashing_1e10_per_second}
              </p>
              <FeedbackNotes
                warning={manualScore.feedback.warning}
                suggestions={manualScore.feedback.suggestions}
                fallback="No obvious password hygiene issues showed up in the local check."
              />
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm text-ink-soft">
              <span aria-hidden className="signal-dot text-signal" />
              This check runs in the browser. The password is never sent anywhere.
            </p>
          )}
        </ShellCard>

        <ShellCard className="space-y-4">
          <p className="section-kicker">Best practice</p>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">
            How to keep password risk down
          </h2>
          <ul className="space-y-3">
            {[
              "Use long, unique passwords per service instead of recycling variants.",
              "Prefer password managers over human memory for high-entropy secrets.",
              "Turn on MFA wherever possible, especially for admin or cloud services.",
              "Change credentials immediately after suspected compromise, not on a blind calendar.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span aria-hidden className="signal-dot mt-2 text-signal" />
                <span className="text-sm leading-6 text-ink-soft">{item}</span>
              </li>
            ))}
          </ul>
          <div className="rounded-xl border border-amber/25 bg-amber/6 p-4">
            <div className="flex items-start gap-3">
              <TriangleAlert aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
              <p className="text-sm leading-6 text-ink-soft">
                If you are checking a real work password, avoid doing it on a
                shared screen or during a call. The tool stays local, but the
                room still matters.
              </p>
            </div>
          </div>
        </ShellCard>
      </div>
    </div>
  );
}
