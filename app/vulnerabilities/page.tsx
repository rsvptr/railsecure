import type { Metadata } from "next";
import { SectionIntro } from "@/components/section-intro";
import { VulnerabilityExplorer } from "@/components/vulnerability-explorer";

export const metadata: Metadata = {
  title: "Vulnerability Feed",
};

export default function VulnerabilitiesPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="07"
        eyebrow="NVD intelligence"
        title="A CVE feed you can brief from."
        body="Search and filter live NVD data by keyword, severity, window, and KEV status, then use the explainer to put any entry in plain language for the people who need to act on it."
      />
      <VulnerabilityExplorer />
    </div>
  );
}
