"use client";

import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { useRef, useState } from "react";
import { entries, linkedFrom, startId, type EntryId, type Segment } from "@/lib/demo-archive";

/** Renders text in which some names are links to other entries. */
function Linked({ segments, onOpen }: { segments: Segment[]; onOpen: (id: EntryId) => void }) {
  return (
    <>
      {segments.map((segment, i) =>
        typeof segment === "string" ? (
          segment
        ) : (
          <button key={i} type="button" className="xref" onClick={() => onOpen(segment.to)}>
            {segment.text}
          </button>
        ),
      )}
    </>
  );
}

/**
 * A working sample of an archive. Names inside an entry open that record, a
 * trail shows the path taken, and each record lists the ones that link to it.
 */
export function ArchiveDemo() {
  const [trail, setTrail] = useState<EntryId[]>([startId]);
  const currentId = trail[trail.length - 1];
  const entry = entries[currentId];
  const linked = linkedFrom(currentId);

  // After the person moves to another record, focus its title so keyboard and
  // screen reader users land at the start of what changed.
  const focusTitle = useRef(false);
  const titleRef = (el: HTMLHeadingElement | null) => {
    if (el && focusTitle.current) {
      focusTitle.current = false;
      el.focus({ preventScroll: true });
    }
  };

  function open(id: EntryId) {
    if (id === currentId) return;
    focusTitle.current = true;
    // Returning to a record already on the trail steps back to it, so the trail stays short.
    setTrail((t) => {
      const at = t.indexOf(id);
      return at === -1 ? [...t, id] : t.slice(0, at + 1);
    });
  }

  function jumpTo(index: number) {
    focusTitle.current = true;
    setTrail((t) => t.slice(0, index + 1));
  }

  function startOver() {
    focusTitle.current = true;
    setTrail([startId]);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div>
        <nav aria-label="Your path through the archive" className="mb-4 flex items-baseline gap-4 text-sm">
          <ol className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            {trail.map((id, i) => (
              <li
                key={id}
                className="before:mr-2 before:text-sumi-soft/70 [&:not(:first-child)]:before:content-['›']"
              >
                {i === trail.length - 1 ? (
                  <span aria-current="location" className="font-medium">
                    {entries[id].title}
                  </span>
                ) : (
                  <button type="button" className="linkish hover:underline underline-offset-4" onClick={() => jumpTo(i)}>
                    {entries[id].title}
                  </button>
                )}
              </li>
            ))}
          </ol>
          {trail.length > 1 && (
            <button type="button" className="linkish ml-auto shrink-0 hover:underline underline-offset-4" onClick={startOver}>
              Start over
            </button>
          )}
        </nav>

        <div className="sheet min-h-[31rem] overflow-hidden p-6 sm:p-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.article
              key={currentId}
              aria-labelledby={`entry-${currentId}`}
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -18 }}
              transition={{ duration: 0.26, ease: [0.2, 0.7, 0.2, 1] }}
            >
              <h3 id={`entry-${currentId}`} ref={titleRef} tabIndex={-1} className="text-3xl sm:text-4xl">
                {entry.title}
              </h3>
              <p className="mt-1 text-sumi-soft">
                <Linked segments={entry.subtitle} onOpen={open} />
              </p>

              <div className="mt-6 max-w-[36rem] space-y-4 font-serif text-lg leading-[1.95]">
                {entry.paragraphs.map((paragraph, i) => (
                  <p key={i}>
                    <Linked segments={paragraph} onOpen={open} />
                  </p>
                ))}
              </div>

              {entry.appearances && (
                <section aria-labelledby={`history-${currentId}`} className="mt-8">
                  <h4 id={`history-${currentId}`} className="font-serif text-xl">
                    In the story
                  </h4>
                  <ol className="mt-3 border-l border-sumi/25 pl-5">
                    {entry.appearances.map((record) => (
                      <li
                        key={record.where}
                        className="relative grid grid-cols-[6rem_1fr] gap-x-3 pb-3 last:pb-0 before:absolute before:-left-[1.6rem] before:top-[0.6rem] before:size-[7px] before:rounded-full before:bg-sumi/60 last:before:bg-dusk"
                      >
                        <span className="font-serif">{record.where}</span>
                        <span>{record.text}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {linked.length > 0 && (
                <p className="mt-8 flex flex-wrap items-baseline gap-x-4 gap-y-1 border-t border-sumi/15 pt-4 text-sm text-sumi-soft">
                  <span>Linked from</span>
                  {linked.map((id) => (
                    <button key={id} type="button" className="xref text-sumi" onClick={() => open(id)}>
                      {entries[id].title}
                    </button>
                  ))}
                </p>
              )}
            </motion.article>
          </AnimatePresence>
        </div>

        <p className="mt-4 text-sm text-sumi-soft">
          A sample from The World of the Saints. Select an underlined name to open its record.
        </p>
      </div>
    </MotionConfig>
  );
}
