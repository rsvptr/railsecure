import type { Metadata } from "next";
import { PasswordStudioLazy } from "@/components/password-studio-lazy";
import { SectionIntro } from "@/components/section-intro";

export const metadata: Metadata = {
  title: "Password Studio",
};

export default function PasswordsPage() {
  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 py-10 sm:px-8 sm:py-14">
      <SectionIntro
        code="02"
        eyebrow="Password security"
        title="Generate and test passwords without sending secrets anywhere."
        body="The generator and the strength check both run in the browser. Password text stays on the device."
      />
      <PasswordStudioLazy />
    </div>
  );
}
