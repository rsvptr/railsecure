import type { Metadata } from "next";
import { ComplianceWorkbench } from "@/components/compliance-workbench";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Compliance Hub",
};

export default function CompliancePage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="06"
        eyebrow="Compliance hub"
        title="Translate cyber regulation into operating reality."
        body="Map NIS2, GDPR, CER, ISO 27001, and IEC 62443 to concrete controls and tooling, and ask the scoped assistant about reporting duties, governance, and awareness planning."
      />
      <ComplianceWorkbench />
    </div>
  );
}
