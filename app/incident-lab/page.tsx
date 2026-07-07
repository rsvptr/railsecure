import type { Metadata } from "next";
import { IncidentLab } from "@/components/incident-lab";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Incident Lab",
};

export default function IncidentLabPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="03"
        eyebrow="Scenario drills"
        title="Pressure-test incident instincts in a rail context."
        body="Generate a realistic corporate, customer, or OT incident, write down your first-phase response, and get it reviewed against containment, escalation, and reporting practice."
      />
      <IncidentLab />
    </div>
  );
}
