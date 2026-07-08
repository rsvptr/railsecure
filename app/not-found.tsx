import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { modules } from "@/lib/content";

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-start gap-8 px-5 py-20 sm:px-8">
      <div className="flex items-center gap-3" data-reveal>
        <span aria-hidden className="signal-dot signal-dot--pulse text-red" />
        <span className="mono-label text-red">Signal check · 404</span>
      </div>
      <div className="max-w-xl space-y-4" data-reveal>
        <h1 className="text-balance font-display text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl">
          This line is not in service.
        </h1>
        <p className="text-base leading-7 text-ink-soft">
          The page you asked for does not exist or has moved. The overview
          lists every module that does.
        </p>
      </div>
      <div className="flex flex-wrap gap-3" data-reveal>
        <Link href="/" className="button-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to the overview
        </Link>
        <Link href={modules[0].href} className="button-secondary">
          Open {modules[0].title}
        </Link>
      </div>
    </div>
  );
}
