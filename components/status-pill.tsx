import { cn } from "@/lib/utils";

type StatusPillProps = {
  label: string;
  tone?: "default" | "accent" | "success" | "warning" | "danger";
  pulse?: boolean;
};

const toneMap = {
  default: "border-line bg-panel-raised text-ink-soft",
  accent: "border-signal/40 bg-signal/10 text-signal-bright",
  success: "border-signal/40 bg-signal/10 text-signal-bright",
  warning: "border-amber/40 bg-amber/10 text-amber",
  danger: "border-red/40 bg-red/10 text-red",
} as const;

export function StatusPill({ label, tone = "default", pulse = false }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center gap-2 rounded-md border px-2.5 py-1 font-mono text-[0.625rem] font-medium uppercase tracking-[0.14em]",
        toneMap[tone],
      )}
    >
      <span aria-hidden className={cn("signal-dot", pulse && "signal-dot--pulse")} />
      <span className="truncate">{label}</span>
    </span>
  );
}
