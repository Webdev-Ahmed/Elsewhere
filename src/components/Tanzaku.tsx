"use client";

import { motion, MotionConfig, useAnimationControls, useReducedMotion } from "motion/react";
import { sections } from "@/lib/sections";

// Strips hang to different lengths, like real ones on a cord.
const lengths = ["18.5rem", "15.5rem", "19.5rem", "16rem", "17.5rem"];

/**
 * The five archive sections as tanzaku, the narrow paper strips poems are
 * written on, hanging from a cord. They drop in once on load and settle with
 * a small swing. Visitors who prefer reduced motion get a plain fade.
 */
export function Tanzaku() {
  return (
    <MotionConfig reducedMotion="user">
      <ul
        aria-label="Sections of an archive"
        className="mx-auto flex w-full max-w-sm items-start justify-between border-t border-sumi/40 px-1 md:ml-auto md:mr-0 md:max-w-md"
      >
        {sections.map((section, i) => (
          <Strip key={section.slug} index={i} />
        ))}
      </ul>
    </MotionConfig>
  );
}

/**
 * One strip. It hangs from the cord, so hovering it sets it swinging from the
 * top like a pendulum, dying down on its own.
 */
function Strip({ index }: { index: number }) {
  const section = sections[index];
  const accent = index === 2; // one strip carries the gradient
  const swing = useAnimationControls();
  const reduce = useReducedMotion();

  // A damped pendulum: each swing is shorter than the last, and easeInOut on
  // every leg slows the strip at the turn, so it reads as one smooth motion.
  const sway = () => {
    if (reduce) return;
    swing.start({
      rotate: [0, 4, -3, 2, -1, 0.4, 0],
      transition: { duration: 2.6, ease: "easeInOut" },
    });
  };

  return (
    <motion.li
      className="flex flex-col items-center"
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        type: "spring",
        stiffness: 70,
        damping: 11,
        delay: 0.15 + index * 0.09,
        opacity: { duration: 0.5, delay: 0.15 + index * 0.09 },
      }}
    >
      <motion.div
        animate={swing}
        style={{ originX: 0.5, originY: 0 }}
        onHoverStart={sway}
        className="flex flex-col items-center"
      >
        <span aria-hidden className="h-6 w-px bg-sumi/45" />
        <div
          style={{ height: lengths[index] }}
          className={`flex w-[3.1rem] flex-col items-center justify-between gap-4 py-4 sm:w-14 ${
            accent ? "bg-dusk rounded-[3px] text-white" : "sheet text-sumi"
          }`}
        >
          <span
            lang="ja"
            className="font-serif text-[1.55rem] leading-[1.25] [writing-mode:vertical-rl]"
          >
            {section.ja}
          </span>
          <span
            className={`text-[0.82rem] tracking-[0.14em] [writing-mode:vertical-rl] ${
              accent ? "text-white/90" : "text-sumi-soft"
            }`}
          >
            {section.en}
          </span>
        </div>
      </motion.div>
    </motion.li>
  );
}
