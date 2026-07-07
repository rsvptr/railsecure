import type { Metadata } from "next";
import { PlaybookBuilder } from "@/components/playbook-builder";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Playbooks",
};

export default function PlaybooksPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="04"
        eyebrow="Response design"
        title="Turn generic doctrine into playbooks a rail team can run."
        body="Start from the six-phase response model, generate a playbook for the scenario in front of you, then compare it against your own draft to find the gaps."
      />
      <PlaybookBuilder />
    </div>
  );
}
