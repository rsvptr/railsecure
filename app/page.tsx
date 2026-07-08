import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { homeStats, modules, reportingTimeline } from "@/lib/content";

const systemBoard = [
  { name: "Phishing Lab", status: "Ready", live: false },
  { name: "Incident Lab", status: "Ready", live: false },
  { name: "NVD CVE feed", status: "Live", live: true },
  { name: "AI assistants", status: "Ready", live: false },
  { name: "Password Studio", status: "Local only", live: false },
] as const;

const quickStarts = [
  {
    href: "/phishing",
    title: "Run a phishing drill",
    detail: "Generate a simulation, note the red flags you spot, and have your read scored.",
  },
  {
    href: "/vulnerabilities",
    title: "Check the week's CVEs",
    detail: "Filter by severity or known exploitation, then export a plain-English brief.",
  },
  {
    href: "/playbooks",
    title: "Draft a ransomware playbook",
    detail: "Generate a six-phase plan and compare it against what you already have.",
  },
  {
    href: "/quiz",
    title: "Quiz the team before a session",
    detail: "Two to twelve fresh questions with instant scoring and short explanations.",
  },
] as const;

const practiceLoop = [
  { step: "01", label: "Brief", detail: "Ground the session in a real incident or a live CVE." },
  { step: "02", label: "Practice", detail: "Run a simulation, drill, or quiz against it." },
  { step: "03", label: "Review", detail: "Score the response and read the coaching notes." },
  { step: "04", label: "Improve", detail: "Fold the gaps into playbooks and training plans." },
] as const;

export default function HomePage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-14 px-5 py-10 sm:px-8 sm:py-14">
      {/* Hero */}
      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)]">
        <div className="panel relative overflow-hidden p-6 sm:p-10">
          <div
            aria-hidden
            className="breathe pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-signal/10 blur-3xl"
          />
          <span
            aria-hidden
            className="absolute right-6 top-6 hidden font-mono text-[0.625rem] uppercase tracking-[0.24em] text-ink-faint sm:block"
          >
            IE · Rail sector
          </span>

          <div className="relative space-y-6">
            <p className="section-kicker" data-reveal>
              Cyber readiness platform
            </p>
            <h1
              className="max-w-2xl text-balance font-display text-4xl font-semibold leading-[1.04] tracking-tight text-ink sm:text-6xl"
              data-reveal
            >
              The cyber readiness workspace for rail operations.
            </h1>
            <p className="max-w-xl text-base leading-7 text-ink-soft" data-reveal>
              RailSecure puts phishing practice, incident drills, response
              playbooks, and live vulnerability monitoring in one workspace,
              built around the daily work of a rail security team.
            </p>

            <div className="flex flex-wrap gap-3" data-reveal>
              <Link href="/phishing" className="button-primary">
                Open the phishing lab
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/vulnerabilities" className="button-secondary">
                Review live CVEs
              </Link>
            </div>
          </div>

          <dl className="relative mt-10 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-line pt-6 lg:grid-cols-4">
            {homeStats.map((stat) => (
              <div key={stat.label} className="min-w-0" data-reveal>
                <dd className="font-display text-2xl font-semibold tracking-tight text-signal-bright">
                  {stat.value}
                </dd>
                <dt className="mt-1 text-sm font-medium text-ink">{stat.label}</dt>
                <p className="mt-1.5 text-xs leading-5 text-ink-faint">{stat.detail}</p>
              </div>
            ))}
          </dl>
        </div>

        <aside className="panel flex flex-col overflow-hidden">
          <div
            className="flex items-center justify-between border-b border-line px-5 py-4"
            data-reveal
          >
            <span className="mono-label">System board</span>
            <span className="flex items-center gap-2 font-mono text-[0.625rem] font-medium uppercase tracking-[0.14em] text-signal-bright">
              <span aria-hidden className="signal-dot signal-dot--pulse text-signal" />
              Operational
            </span>
          </div>
          <ul className="flex flex-1 flex-col justify-center divide-y divide-line px-5">
            {systemBoard.map((line) => (
              <li
                key={line.name}
                className="flex items-center justify-between gap-4 py-3.5"
                data-reveal
              >
                <span className="text-sm font-medium text-ink">{line.name}</span>
                <span className="flex items-center gap-2 font-mono text-[0.625rem] font-medium uppercase tracking-[0.14em] text-ink-soft">
                  <span
                    aria-hidden
                    className={`signal-dot text-signal ${line.live ? "signal-dot--pulse" : ""}`}
                  />
                  {line.status}
                </span>
              </li>
            ))}
          </ul>
          <p
            className="border-t border-line px-5 py-4 text-xs leading-5 text-ink-faint"
            data-reveal
          >
            There are no accounts and no stored history. Each session starts
            clean.
          </p>
        </aside>
      </section>

      {/* Module board */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3" data-reveal>
          <div>
            <p className="section-kicker">Module index</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink">
              Pick a line
            </h2>
          </div>
          <span className="mono-label tabular">09 modules</span>
        </div>

        <div className="panel overflow-hidden p-0">
          <div className="hidden gap-5 px-6 py-3 md:grid md:grid-cols-[3.5rem_minmax(0,15rem)_minmax(0,1fr)_2rem]">
            <span className="mono-label">Line</span>
            <span className="mono-label">Module</span>
            <span className="mono-label">Purpose</span>
            <span aria-hidden />
          </div>
          {modules.map((module) => (
            <Link
              key={module.href}
              href={module.href}
              className="board-row group"
              data-reveal
            >
              <span className="tabular font-mono text-base font-semibold text-signal-bright">
                {module.code}
              </span>
              <span className="min-w-0">
                <span className="block font-display text-lg font-semibold tracking-tight text-ink">
                  {module.title}
                </span>
                <span className="mono-label mt-1 hidden md:flex">{module.tagline}</span>
                <span className="mt-1 block text-sm leading-6 text-ink-soft md:hidden">
                  {module.description}
                </span>
              </span>
              <span className="hidden min-w-0 text-sm leading-6 text-ink-soft md:block">
                {module.description}
              </span>
              <ArrowRight className="board-arrow h-4 w-4 justify-self-end text-ink-faint" />
            </Link>
          ))}
        </div>
      </section>

      {/* Quick starts + reporting clocks */}
      <section className="grid gap-5 lg:grid-cols-2">
        <div className="panel p-6 sm:p-8">
          <div data-reveal>
            <p className="section-kicker">Quick starts</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              Where people usually begin
            </h2>
          </div>
          <ul className="mt-6 space-y-2.5">
            {quickStarts.map((item) => (
              <li key={item.href} data-reveal>
                <Link
                  href={item.href}
                  className="group flex items-start justify-between gap-4 rounded-xl border border-line bg-panel-raised/40 p-4 transition-[border-color,background-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-signal/45 hover:bg-signal/5 hover:shadow-[0_10px_28px_-18px_rgba(62,196,130,0.45)]"
                >
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-ink-soft">
                      {item.detail}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="mt-1 h-4 w-4 shrink-0 text-ink-faint transition-all group-hover:translate-x-1 group-hover:text-signal-bright"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="panel p-6 sm:p-8">
          <div data-reveal>
            <p className="section-kicker">Reporting clocks</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              The deadlines that shape an incident
            </h2>
          </div>
          <ol className="relative mt-6 space-y-6 border-l border-line-strong pl-6">
            {reportingTimeline.map((item) => (
              <li key={item.title} className="relative" data-reveal>
                <span
                  aria-hidden
                  className="absolute -left-[1.85rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-signal bg-bg shadow-[0_0_8px_rgba(62,196,130,0.6)]"
                />
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="tabular rounded-md border border-signal/40 bg-signal/10 px-1.5 py-0.5 font-mono text-[0.6875rem] font-semibold uppercase tracking-[0.1em] text-signal-bright">
                    {item.window}
                  </span>
                  <span className="text-sm font-semibold text-ink">{item.title}</span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-ink-soft">{item.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Practice loop */}
      <section className="panel relative overflow-hidden p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3" data-reveal>
          <div>
            <p className="section-kicker">In practice</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              A short loop, repeated often
            </h2>
          </div>
          <Link
            href="/awareness"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-signal-bright transition-colors hover:text-ink"
          >
            See the incidents behind it
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="track-divider mt-7" aria-hidden />

        <ol className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {practiceLoop.map((item) => (
            <li key={item.step} className="min-w-0" data-reveal>
              <span className="tabular font-mono text-xs font-semibold text-signal-bright">
                {item.step}
              </span>
              <p className="mt-2 font-display text-lg font-semibold tracking-tight text-ink">
                {item.label}
              </p>
              <p className="mt-1.5 text-sm leading-6 text-ink-soft">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
