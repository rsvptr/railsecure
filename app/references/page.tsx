import type { Metadata } from "next";
import { ReferenceLibrary } from "@/components/reference-library";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Reference Library",
};

export default function ReferencesPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="08"
        eyebrow="Reference library"
        title="The official sources, plus a plain-language explainer."
        body="Curated links to the regulations, Irish guidance, and standards that matter for rail cyber resilience, with a scoped assistant for the parts people get stuck on."
      />
      <ReferenceLibrary />
    </div>
  );
}
