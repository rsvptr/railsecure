import type { Metadata } from "next";
import { PhishingLab } from "@/components/phishing-lab";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Phishing Lab",
};

export default function PhishingPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="01"
        eyebrow="Phishing training"
        title="Spot manipulative email before it becomes an incident."
        body="Practice on generated rail-sector simulations, or paste a message someone received and get a structured risk read with recommended next steps."
      />
      <PhishingLab />
    </div>
  );
}
