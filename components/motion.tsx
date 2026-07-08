"use client";

import { useEffect } from "react";

const STAGGER_STEP_MS = 60;
const STAGGER_CAP = 12;

/**
 * Arms the scroll-reveal system: elements marked with `data-reveal` stay
 * hidden (via the `html.motion-ready` styles) until they intersect the
 * viewport, then transition in. Elements revealed in the same frame are
 * staggered in document order, so a section assembles top to bottom.
 *
 * Server components opt in with a plain `data-reveal` attribute — no
 * client boundary needed. A MutationObserver picks up nodes added after
 * mount, which is what makes reveals replay on client-side navigation.
 * Without JavaScript (or with reduced motion) nothing is ever hidden.
 */
export function MotionProvider() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("motion-ready");

    let pending: HTMLElement[] = [];
    let frame = 0;

    const flush = () => {
      frame = 0;
      const batch = pending;
      pending = [];
      batch.sort((a, b) =>
        a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
      );
      batch.forEach((element, index) => {
        element.style.setProperty(
          "--reveal-delay",
          `${Math.min(index, STAGGER_CAP) * STAGGER_STEP_MS}ms`,
        );
        element.classList.add("is-revealed");
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }
          io.unobserve(entry.target);
          pending.push(entry.target as HTMLElement);
        }
        if (pending.length > 0 && frame === 0) {
          frame = requestAnimationFrame(flush);
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -6% 0px" },
    );

    const watch = (node: ParentNode) => {
      if (
        node instanceof HTMLElement &&
        node.hasAttribute("data-reveal") &&
        !node.classList.contains("is-revealed")
      ) {
        io.observe(node);
      }
      node
        .querySelectorAll<HTMLElement>("[data-reveal]:not(.is-revealed)")
        .forEach((element) => io.observe(element));
    };

    watch(document.body);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (node instanceof HTMLElement) {
            watch(node);
          }
        });
      }
    });

    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      io.disconnect();
      if (frame) {
        cancelAnimationFrame(frame);
      }
      root.classList.remove("motion-ready");
    };
  }, []);

  return null;
}
