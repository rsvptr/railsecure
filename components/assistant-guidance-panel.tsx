import { CircleAlert, Signpost } from "lucide-react";
import { cn } from "@/lib/utils";

type AssistantGuidancePanelProps = {
  title: string;
  message: string;
  prompts?: string[];
  onPromptClick?: (prompt: string) => void;
  tone?: "warning" | "danger";
};

export function AssistantGuidancePanel({
  title,
  message,
  prompts = [],
  onPromptClick,
  tone = "warning",
}: AssistantGuidancePanelProps) {
  const Icon = tone === "danger" ? CircleAlert : Signpost;

  return (
    <div
      role="alert"
      className={cn(
        "rise-in rounded-xl border p-5",
        tone === "danger"
          ? "border-red/30 bg-red/8"
          : "border-amber/30 bg-amber/8",
      )}
    >
      <div className="flex items-start gap-3">
        <Icon
          aria-hidden
          className={cn(
            "mt-0.5 h-5 w-5 shrink-0",
            tone === "danger" ? "text-red" : "text-amber",
          )}
        />
        <div className="min-w-0 space-y-3">
          <div>
            <p className="font-semibold text-ink">{title}</p>
            <p className="mt-1.5 text-sm leading-6 text-ink-soft">{message}</p>
          </div>

          {prompts.length ? (
            <div className="space-y-2">
              <p className="mono-label">Try one of these</p>
              <div className="flex flex-wrap gap-2">
                {prompts.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    className="chip"
                    onClick={() => onPromptClick?.(prompt)}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
