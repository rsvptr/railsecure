import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { MotionProvider } from "@/components/motion";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const displayFont = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display-src",
  weight: ["500", "600", "700"],
});

const bodyFont = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-body-src",
  weight: ["400", "500", "600"],
});

const monoFont = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-mono-src",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: {
    default: "RailSecure · Cyber readiness for rail operations",
    template: "%s · RailSecure",
  },
  description:
    "RailSecure is a cyber readiness workspace for rail operations: phishing training, incident drills, response playbooks, compliance support, and live NVD vulnerability context.",
};

export const viewport: Viewport = {
  // Tints the mobile browser chrome to match the app background.
  themeColor: "#070b09",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${displayFont.variable} ${bodyFont.variable} ${monoFont.variable}`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full">
        <MotionProvider />
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="site-backdrop" aria-hidden>
          <span className="backdrop-scan" />
        </div>
        <div className="relative flex min-h-dvh flex-col">
          <SiteHeader />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
