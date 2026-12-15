"use client";

import { useState, type CSSProperties, type MouseEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { openWorld } from "./WorldOpener";
import { saveWorldsView } from "@/app/actions/worlds";
import { colourForAge } from "@/lib/worlds/colours";
import type { View } from "@/lib/worlds/view";
import { AnimatePresence, LayoutGroup, motion, MotionConfig } from "motion/react";

export type WorldItem = {
  id: string;
  name: string;
  slug: string;
  genre: string | null;
  visibility: "PRIVATE" | "PUBLIC";
};


const VIEWS: { value: View; label: string; icon: string }[] = [
  { value: "grid", label: "Grid", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" },
  { value: "list", label: "List", icon: "M3 5h18M3 12h18M3 19h18" },
  { value: "stack", label: "Stack", icon: "M5 8h14M3 13h18M5 18h14" },
];

// Worlds are listed newest first, so the oldest has the last index.
const colourAt = (index: number, total: number) => colourForAge(total - 1 - index);

const meta = (w: WorldItem) =>
  [w.genre, w.visibility === "PRIVATE" ? "Only you" : "Public"].filter(Boolean).join(", ");

export function WorldsView({
  worlds,
  username,
  initialView,
}: {
  worlds: WorldItem[];
  username: string;
  initialView: View;
}) {
  const router = useRouter();
  const [view, setView] = useState<View>(initialView);
  const [opening, setOpening] = useState<string | null>(null);

  // Opens a world by growing its folder to full size (see WorldOpener). Anything
  // that isn't a plain click, or a visitor who prefers less motion, just navigates.
  const open = (e: MouseEvent<HTMLAnchorElement>, w: WorldItem, href: string, colour: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || opening) return;
    e.preventDefault();

    const link = e.currentTarget;
    const bodyEl = link.querySelector<HTMLElement>(".mf-body");
    const tabEl = link.querySelector<HTMLElement>(".mf-tab");
    const body = (bodyEl ?? link).getBoundingClientRect();
    let bottom = body.bottom;
    if (view === "stack") {
      // Later folders in a stack cover this one's lower part, so only that much is its own.
      const next = link.closest("li")?.nextElementSibling;
      const nextTop = next?.querySelector(".mf-tab")?.getBoundingClientRect().top;
      if (nextTop !== undefined) bottom = Math.min(bottom, nextTop);
    }
    setOpening(w.slug);
    const started = openWorld({
      href,
      colour,
      name: w.name,
      label: w.visibility === "PRIVATE" ? "Private world" : "World",
      body: new DOMRect(body.left, body.top, body.width, Math.max(bottom - body.top, 24)),
      tab: tabEl ? tabEl.getBoundingClientRect() : null,
      done: () => setOpening(null),
    });
    if (!started) {
      setOpening(null);
      router.push(href);
    }
  };

  const choose = (next: View) => {
    setView(next);
    // Remembered in a cookie so the next visit can render this view straight away.
    void saveWorldsView(next);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Your worlds</h1>
        <div className="flex items-center gap-5">
          <fieldset className="relative flex rounded-[3px] border border-sumi/30 bg-white/30 p-0.5">
            <legend className="sr-only">View</legend>
            <LayoutGroup id="worlds-view">
              {VIEWS.map((v) => (
                <label key={v.value} className="relative cursor-pointer">
                  <input
                    type="radio"
                    name="view"
                    value={v.value}
                    checked={view === v.value}
                    onChange={() => choose(v.value)}
                    className="peer sr-only"
                  />
                  {view === v.value && (
                    <motion.span
                      layoutId="view-pill"
                      className="absolute inset-0 rounded-[2px] bg-sumi"
                      transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    />
                  )}
                  <span
                    className={`relative flex items-center gap-1.5 px-2.5 py-1.5 text-sm transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-aizome ${
                      view === v.value ? "text-sheet" : "text-sumi-soft hover:text-sumi"
                    }`}
                  >
                    <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round">
                      <path d={v.icon} />
                    </svg>
                    <span className="max-sm:sr-only">{v.label}</span>
                  </span>
                </label>
              ))}
            </LayoutGroup>
          </fieldset>
          <Link href="/new" className="linkish text-sm">
            Start another
          </Link>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.ul
          key={view}
          initial="hidden"
          animate="show"
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          variants={{ show: { transition: { staggerChildren: 0.045 } } }}
          data-opening={opening ? "" : undefined}
          className={
            view === "grid"
              ? "grid gap-x-6 gap-y-10 pt-4 sm:grid-cols-2 lg:grid-cols-3"
              : view === "list"
                ? "border-t border-sumi/20"
                : "flex flex-col pt-4"
          }
        >
          {worlds.map((w, i) => (
            <motion.li
              key={w.id}
              variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
              data-open={opening === w.slug ? "" : undefined}
              className={view === "stack" ? "relative -mt-[2.9rem] first:mt-0" : undefined}
              style={view === "stack" ? { zIndex: i + 1 } : undefined}
            >
                {view === "list" ? (
                  <ListRow
                    w={w}
                    href={`/${username}/${w.slug}`}
                    colour={colourAt(i, worlds.length)}
                    onOpen={open}
                  />
                ) : (
                  <FolderCard
                    w={w}
                    href={`/${username}/${w.slug}`}
                    index={i}
                    colour={colourAt(i, worlds.length)}
                    stacked={view === "stack"}
                    onOpen={open}
                  />
                )}
            </motion.li>
          ))}
        </motion.ul>
      </AnimatePresence>
    </MotionConfig>
  );
}

type OpenHandler = (e: MouseEvent<HTMLAnchorElement>, w: WorldItem, href: string, colour: string) => void;

const TAB_OFFSETS = ["0.9rem", "34%", "68%"];

function FolderCard({
  w,
  href,
  index,
  colour,
  stacked,
  onOpen,
}: {
  w: WorldItem;
  href: string;
  index: number;
  colour: string;
  stacked: boolean;
  onOpen: OpenHandler;
}) {
  const style = {
    "--f": colour,
    ...(stacked ? { "--tab-left": TAB_OFFSETS[index % 3], "--tab-w": "28%" } : {}),
  } as CSSProperties;

  return (
    <Link href={href} className={stacked ? "mf mf-stack" : "mf"} style={style} onClick={(e) => onOpen(e, w, href, colour)}>
      <span aria-hidden className="mf-tab" />
      {stacked ? (
        <span className="mf-body flex h-[6rem] flex-col gap-0.5">
          <span className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="font-serif text-xl">{w.name}</span>
            <span className="text-sm text-white/75">{meta(w)}</span>
          </span>
        </span>
      ) : (
        <span className="mf-body flex min-h-[7.5rem] flex-col justify-between gap-6">
          <span className="font-serif text-xl leading-snug">{w.name}</span>
          <span className="text-sm text-white/75">{meta(w)}</span>
        </span>
      )}
    </Link>
  );
}

function ListRow({ w, href, colour, onOpen }: { w: WorldItem; href: string; colour: string; onOpen: OpenHandler }) {
  return (
    <Link
      href={href}
      onClick={(e) => onOpen(e, w, href, colour)}
      className="list-row group flex items-center gap-4 border-b border-sumi/20 py-3.5 transition-colors hover:bg-white/35"
    >
      <svg
        aria-hidden
        viewBox="0 0 28 22"
        className="h-[1.375rem] w-7 shrink-0 transition-transform duration-200 group-hover:-translate-y-0.5"
        style={{ fill: colour }}
      >
        <path d="M1 3a2 2 0 0 1 2-2h7l3 3h12a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2z" />
      </svg>
      <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5">
        <span className="font-serif text-xl">{w.name}</span>
        <span className="text-sm text-sumi-soft">{meta(w)}</span>
      </span>
    </Link>
  );
}
