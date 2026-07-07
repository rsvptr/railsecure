import Image from "next/image";
import Link from "next/link";
import { modules } from "@/lib/content";

const externalAnchors = [
  { title: "NCSC Ireland", url: "https://www.ncsc.gov.ie/" },
  {
    title: "ENISA transport security",
    url: "https://www.enisa.europa.eu/topics/cybersecurity-of-critical-sectors/transport",
  },
  { title: "NVD vulnerability database", url: "https://nvd.nist.gov/" },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-bg-soft/60">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 py-12 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-line-strong bg-panel-raised">
              <Image
                src="/assets/logo.png"
                alt=""
                width={20}
                height={20}
                className="h-5 w-5 object-contain"
              />
            </span>
            <span className="font-display text-base font-semibold tracking-tight text-ink">
              RailSecure
            </span>
          </div>
          <p className="max-w-sm text-sm leading-6 text-ink-soft">
            A cyber readiness workspace for rail operations: guided training,
            incident support, and live vulnerability context in one place.
          </p>
          <p className="mono-label">Powered by Claude · NVD CVE API 2.0</p>
        </div>

        <nav aria-label="Modules" className="space-y-4">
          <p className="mono-label">Modules</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
            {modules.map((module) => (
              <li key={module.href}>
                <Link
                  href={module.href}
                  className="text-sm text-ink-soft transition-colors hover:text-signal-bright"
                >
                  {module.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-4">
          <p className="mono-label">External anchors</p>
          <ul className="space-y-2.5">
            {externalAnchors.map((anchor) => (
              <li key={anchor.url}>
                <a
                  href={anchor.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-ink-soft transition-colors hover:text-signal-bright"
                >
                  {anchor.title}
                </a>
              </li>
            ))}
          </ul>
          <p className="max-w-xs text-xs leading-5 text-ink-faint">
            RailSecure is a training and decision-support aid. It does not
            replace internal policy, legal advice, or operational authority.
          </p>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <p className="font-mono text-[0.6875rem] text-ink-faint">
            © {new Date().getFullYear()} RailSecure
          </p>
          <p className="flex items-center gap-2 font-mono text-[0.6875rem] uppercase tracking-[0.14em] text-ink-faint">
            <span aria-hidden className="signal-dot signal-dot--pulse text-signal" />
            All lines monitored
          </p>
        </div>
      </div>
    </footer>
  );
}
