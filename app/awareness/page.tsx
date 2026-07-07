import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { SectionIntro } from "@/components/section-intro";
import { StatusPill } from "@/components/status-pill";
import { awarenessIncidents, awarenessPatterns, awarenessQuestions } from "@/lib/content";

export const metadata: Metadata = {
  title: "Awareness Wall",
};

export default function AwarenessPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="09"
        eyebrow="Case history"
        title="Cyber incidents in transport do not stay digital for long."
        body="Real incidents are the fastest way to explain why readiness matters. The pattern repeats across the sector: ticketing, passenger information, suppliers, and legacy systems all turn into service disruption."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
          <div className="panel p-6">
            <p className="section-kicker">Recurring patterns</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              What keeps showing up
            </h2>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              Rail operators carry customer data, supplier dependency,
              operational technology, and public trust at the same time. Small
              judgment calls, a clicked link or an ignored anomaly, decide how
              far an incident spreads.
            </p>
            <ul className="mt-5 space-y-3.5">
              {awarenessPatterns.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <span aria-hidden className="signal-dot mt-2 text-amber" />
                  <span className="text-sm leading-6 text-ink-soft">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="panel p-6">
            <p className="section-kicker">Tabletop prompts</p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
              Questions worth asking after every case
            </h2>
            <ol className="mt-5 space-y-4">
              {awarenessQuestions.map((item, index) => (
                <li key={item} className="flex items-start gap-3.5">
                  <span className="tabular mt-0.5 font-mono text-xs font-semibold text-signal-bright">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-sm leading-6 text-ink-soft">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <section aria-label="Incident timeline">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="section-kicker">Incident line</p>
              <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-ink">
                Seven incidents worth retelling
              </h2>
            </div>
            <span className="mono-label tabular">2017-2025</span>
          </div>

          <ol className="relative space-y-6 border-l border-line-strong pl-6 sm:pl-8">
            {awarenessIncidents.map((incident) => (
              <li key={incident.title} className="relative">
                <span
                  aria-hidden
                  className="absolute -left-[1.95rem] top-6 h-3 w-3 rounded-full border-2 border-signal bg-bg shadow-[0_0_10px_rgba(62,196,130,0.65)] sm:-left-[2.45rem]"
                />
                <article className="panel p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="tabular rounded-md border border-line-strong bg-panel-raised px-2 py-0.5 font-mono text-xs font-semibold text-signal-bright">
                      {incident.year}
                    </span>
                    <StatusPill label={incident.category} />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                    {incident.title}
                  </h3>
                  <dl className="mt-4 space-y-3">
                    <div>
                      <dt className="mono-label">Impact</dt>
                      <dd className="mt-1 text-sm leading-6 text-ink-soft">
                        {incident.impact}
                      </dd>
                    </div>
                    <div>
                      <dt className="mono-label">Why it matters</dt>
                      <dd className="mt-1 text-sm leading-6 text-ink-soft">
                        {incident.takeaway}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <span className="font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ink-faint">
                      Source: {incident.source}
                    </span>
                    <a
                      href={incident.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1.5 text-sm font-medium text-signal-bright transition-colors hover:text-ink"
                    >
                      Read the report
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
