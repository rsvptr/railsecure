"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { navItems } from "@/lib/content";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Nav links close the drawer via onClick; this covers the other ways to
  // leave or dismiss it: browser back/forward and the Escape key.
  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    const closeOnNavigation = () => {
      setMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("popstate", closeOnNavigation);

    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("popstate", closeOnNavigation);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link
          href="/"
          className="group flex shrink-0 items-center gap-3 py-3"
          aria-label="RailSecure overview"
          onClick={() => setMenuOpen(false)}
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-line-strong bg-panel-raised shadow-[inset_0_1px_0_rgba(231,239,233,0.06)] transition-colors group-hover:border-signal/50">
            <Image
              src="/assets/logo.png"
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 object-contain"
              priority
            />
          </span>
          <span className="flex flex-col gap-1 leading-none">
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              RailSecure
            </span>
            <span className="font-mono text-[0.5625rem] font-medium uppercase tracking-[0.24em] text-ink-faint">
              Cyber readiness
            </span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav
          aria-label="Primary"
          className="nav-scroll hidden min-w-0 items-center overflow-x-auto lg:flex"
        >
          {navItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative shrink-0 whitespace-nowrap px-3 py-5 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.14em] transition-colors",
                  active ? "text-signal-bright" : "text-ink-soft hover:text-ink",
                )}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden
                    className="nav-underline absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-signal shadow-[0_0_10px_rgba(62,196,130,0.9)]"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-xl text-ink-soft transition-colors hover:bg-panel-raised hover:text-ink lg:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? (
            <X className="h-5 w-5" aria-hidden />
          ) : (
            <Menu className="h-5 w-5" aria-hidden />
          )}
        </button>
      </div>

      {/* Mobile drawer */}
      {menuOpen ? (
        <>
          <button
            type="button"
            aria-hidden
            tabIndex={-1}
            className="overlay-fade-in fixed inset-0 z-30 bg-bg/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            id="mobile-menu"
            aria-label="Primary"
            className="drawer-in absolute inset-x-0 top-full z-40 max-h-[70vh] overflow-y-auto border-b border-line bg-bg/95 backdrop-blur-xl lg:hidden"
          >
            <ul className="stagger-children mx-auto grid w-full max-w-7xl gap-1 px-5 py-3 sm:px-8">
              {navItems.map((item) => {
                const active = pathname === item.href;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-lg border px-4 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.14em] transition-colors",
                        active
                          ? "border-signal/50 bg-signal/10 text-signal-bright"
                          : "border-transparent text-ink-soft hover:border-line hover:bg-panel-raised hover:text-ink",
                      )}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "signal-dot",
                          active ? "text-signal" : "text-ink-faint",
                        )}
                      />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      ) : null}
    </header>
  );
}
