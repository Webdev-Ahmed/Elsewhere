"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { registerOpening } from "@/lib/worlds/opening";

export type OpenRequest = {
  href: string;
  colour: string;
  name: string;
  label: string;
  /** The clicked folder's body, and its tab if it has one. */
  body: DOMRect;
  tab: DOMRect | null;
  /** Called once the world is on screen, so the list can show itself again. */
  done: () => void;
};

let start: ((r: OpenRequest) => void) | null = null;

/** Opens a world with the folder animation. Returns false if it can't, so the caller can navigate normally. */
export function openWorld(r: OpenRequest): boolean {
  if (!start) return false;
  start(r);
  return true;
}

// These mirror the world page's folder (see .folder-tab and the world page's wrapper).
const TAB_H = 44;
const TAB_W = 192;

/**
 * Lives in the root layout. Draws a copy of the clicked folder above the page,
 * grows it to exactly where the world's folder will be, and then fades itself
 * away once that page is ready underneath.
 */
export function WorldOpener() {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const tab = useRef<HTMLDivElement>(null);
  const nameEl = useRef<HTMLSpanElement>(null);
  const labelEl = useRef<HTMLSpanElement>(null);
  const labelWrap = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const tl = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    start = (r) => {
      const rootEl = root.current;
      const bodyEl = body.current;
      const tabEl = tab.current;
      if (!rootEl || !bodyEl || !tabEl || busy.current) {
        router.push(r.href);
        r.done();
        return;
      }
      busy.current = true;

      const header = document.querySelector("header");
      const headerH = header ? header.getBoundingClientRect().height : 65;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const gapTop = vw >= 640 ? 56 : 40;
      const tabLeft = vw >= 640 ? 32 : 16;
      const tabTop = headerH + gapTop;
      const bodyTop = tabTop + TAB_H;

      let markReady!: () => void;
      let reveal!: () => void;
      const ready = new Promise<void>((res) => (markReady = res));
      const revealed = new Promise<void>((res) => (reveal = res));
      registerOpening({ markReady, revealed });

      rootEl.style.setProperty("--folder-c", r.colour);
      if (nameEl.current) nameEl.current.textContent = r.name;
      if (labelEl.current) labelEl.current.textContent = r.label;

      // The tab of a list row doesn't exist; grow one from the row's left edge.
      const fromTab = r.tab ?? new DOMRect(r.body.left + 16, r.body.top - 12, 64, 12);

      gsap.set(rootEl, { autoAlpha: 1, pointerEvents: "auto" });
      gsap.set(bodyEl, {
        left: r.body.left,
        top: r.body.top,
        width: r.body.width,
        height: r.body.height,
        borderRadius: "0 6px 6px 6px",
        "--flap": 0,
        autoAlpha: r.tab ? 1 : 0,
      });
      gsap.set(tabEl, {
        left: fromTab.left,
        top: fromTab.top,
        width: fromTab.width,
        height: fromTab.height,
        borderRadius: "5px 5px 0 0",
        autoAlpha: 1,
      });
      gsap.set(nameEl.current, { autoAlpha: 1 });
      gsap.set(labelWrap.current, { autoAlpha: 0 });

      const finish = () => {
        gsap.set(rootEl, { autoAlpha: 0, pointerEvents: "none" });
        registerOpening(null);
        busy.current = false;
        r.done();
      };

      const D = 0.78;
      const ease = "expo.inOut";
      const t = gsap.timeline();
      tl.current = t;
      if (!r.tab) t.to(bodyEl, { autoAlpha: 1, duration: 0.18, ease: "none" }, 0);
      t.to(bodyEl, { left: 0, top: bodyTop, width: vw, height: vh - bodyTop, borderRadius: 0, duration: D, ease }, 0)
        .to(bodyEl, { "--flap": 1, duration: D * 0.5, ease: "power2.in" }, D * 0.5)
        .to(
          tabEl,
          { left: tabLeft, top: tabTop, width: TAB_W, height: TAB_H, borderRadius: "6px 6px 0 0", duration: D, ease },
          0,
        )
        .to(nameEl.current, { autoAlpha: 0, duration: 0.2, ease: "power1.out" }, 0)
        .to(labelWrap.current, { autoAlpha: 1, duration: 0.3, ease: "power1.out" }, D * 0.55)
        // The navigation starts while the folder is still growing, so the page is usually ready by the time it lands.
        .call(() => router.push(r.href, { transitionTypes: ["world-open"] }), undefined, 0.22);

      const landed = new Promise<void>((res) => t.eventCallback("onComplete", () => res()));
      const timeout = new Promise<void>((res) => setTimeout(res, 6000));
      void Promise.race([Promise.all([landed, ready]), timeout]).then(() => {
        reveal();
        // The folder underneath is identical, so swap without a fade: a fade would show the paper through it.
        finish();
      });
    };
    return () => {
      start = null;
      tl.current?.kill();
    };
  }, [router]);

  return (
    <div
      ref={root}
      aria-hidden
      className="pointer-events-none invisible fixed inset-0 z-40 opacity-0"
      style={{ "--folder-c": "#46526c" } as React.CSSProperties}
    >
      <div ref={tab} className="folder-tab !absolute !min-w-0 overflow-hidden !p-0">
        <span ref={labelWrap} className="flex h-full items-center gap-2.5 whitespace-nowrap px-[1.15rem]">
          <span lang="ja" className="font-serif text-lg">世界</span>
          <span ref={labelEl} className="text-sm tracking-[0.06em] text-white/75" />
        </span>
      </div>
      <div ref={body} className="folder-body opener-body !absolute !p-0">
        <span ref={nameEl} className="absolute left-4 top-3.5 font-serif text-xl text-white/95" />
      </div>
    </div>
  );
}
