"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { worldMounted } from "@/lib/worlds/opening";

/**
 * Wraps the paper's contents. When the world was opened by the folder animation,
 * it tells the animation the page is ready, keeps its contents hidden until the
 * folder has settled, then lets them rise onto the paper one after another.
 */
export function WorldStage({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const items = Array.from(el.children);
    const revealed = worldMounted();
    if (!revealed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // The folder is already in place; the sheet slides up out of it, then its contents settle.
    const paper = el.closest<HTMLElement>(".paper");
    if (paper) gsap.set(paper, { autoAlpha: 0, y: 56 });
    gsap.set(items, { autoAlpha: 0, y: 14 });
    let cancelled = false;
    void revealed.then(() => {
      if (cancelled) return;
      if (paper) gsap.to(paper, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out", clearProps: "all" });
      gsap.to(items, {
        autoAlpha: 1,
        y: 0,
        duration: 0.7,
        ease: "power3.out",
        stagger: 0.06,
        delay: 0.3,
        clearProps: "all",
      });
    });
    return () => {
      cancelled = true;
      gsap.killTweensOf(items);
      if (paper) {
        gsap.killTweensOf(paper);
        gsap.set(paper, { clearProps: "all" });
      }
      gsap.set(items, { clearProps: "all" });
    };
  }, []);

  return <div ref={ref}>{children}</div>;
}
