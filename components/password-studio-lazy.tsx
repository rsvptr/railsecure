"use client";

import dynamic from "next/dynamic";

function PasswordStudioFallback() {
  return (
    <div
      className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]"
      aria-busy="true"
      aria-label="Loading the password studio"
    >
      <div className="panel space-y-5 p-6">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-8 w-2/3" />
        <div className="skeleton h-6 w-full" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-28 w-full" />
      </div>
      <div className="panel space-y-5 p-6">
        <div className="skeleton h-4 w-28" />
        <div className="skeleton h-8 w-2/3" />
        <div className="skeleton h-12 w-full" />
        <div className="skeleton h-24 w-full" />
      </div>
    </div>
  );
}

// The studio generates random passwords with browser crypto, which cannot be
// server-rendered without a hydration mismatch. It loads client-side only.
export const PasswordStudioLazy = dynamic(
  () => import("@/components/password-studio").then((mod) => mod.PasswordStudio),
  { ssr: false, loading: PasswordStudioFallback },
);
