type SectionIntroProps = {
  eyebrow: string;
  title: string;
  body: string;
  code?: string;
};

export function SectionIntro({ eyebrow, title, body, code }: SectionIntroProps) {
  return (
    <header className="max-w-3xl space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {code ? (
          <span className="rounded-md border border-signal/40 bg-signal/10 px-2 py-0.5 font-mono text-[0.6875rem] font-semibold tracking-[0.18em] text-signal-bright">
            {code}
          </span>
        ) : null}
        <p className="section-kicker">{eyebrow}</p>
      </div>
      <h1 className="text-balance font-display text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl">
        {title}
      </h1>
      <p className="max-w-2xl text-base leading-7 text-ink-soft">{body}</p>
    </header>
  );
}
