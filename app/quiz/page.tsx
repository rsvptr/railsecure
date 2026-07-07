import type { Metadata } from "next";
import { QuizBoard } from "@/components/quiz-board";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Knowledge Quiz",
};

export default function QuizPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="05"
        eyebrow="Knowledge checks"
        title="Fresh questions each time, scored on the spot."
        body="Generate a short multiple-choice check on phishing, passwords, reporting duties, and OT awareness, then score it immediately with an explanation for every answer."
      />
      <QuizBoard />
    </div>
  );
}
