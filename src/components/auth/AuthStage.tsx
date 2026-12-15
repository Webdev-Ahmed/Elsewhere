"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { motion, MotionConfig, useAnimationControls, useReducedMotion } from "motion/react";

type Variant = "sign-in" | "sign-up";

type Preview = {
  setValue: (value: string) => void;
  setPending: (pending: boolean) => void;
};

const PreviewContext = createContext<Preview | null>(null);

/**
 * Lets a form tell the strip beside it what has been typed and whether it is
 * being sent. Each form reports its own field; the strip decides how to show it.
 */
export function useAuthPreview(pending: boolean) {
  const preview = useContext(PreviewContext);
  useEffect(() => preview?.setPending(pending), [preview, pending]);
  return (next: string) => preview?.setValue(next);
}

const copy = {
  "sign-up": {
    label: "Name",
    ja: "名前",
    empty: "Your name",
    title: "Your first world",
    sub: "Waiting for its first entry",
    body: (
      <>
        It starts with a place, say <Name>Raffauzer</Name>, a town on the Koll River. Then comes{" "}
        <Name>Rudi</Name>, who sits by the river most evenings, and <Name>Nier Street</Name>, where the shops face the water. Link
        them, give each a date, and the world begins to hold together.
      </>
    ),
  },
  "sign-in": {
    label: "Name",
    ja: "名前",
    empty: "Welcome back",
    title: "Where you left off",
    sub: "Your worlds are as you wrote them",
    body: (
      <>
        Pick up from the last entry. Every link you made is still there, and so is every date. Open{" "}
        <Name>Raffauzer</Name> again, or start a new <Name>place</Name> and see what points to it.
      </>
    ),
  },
} as const;

function Name({ children }: { children: ReactNode }) {
  return <span className="xref">{children}</span>;
}

/**
 * The right-hand side of the sign-in and sign-up pages: a paper strip on a
 * cord that fills in with the name being typed, and beside it a half-written
 * sample entry that fades out. Decorative, so hidden from screen readers and
 * from narrow screens.
 */
export function AuthStage({ variant, children }: { variant: Variant; children: ReactNode }) {
  const [value, setValue] = useState("");
  const [pending, setPending] = useState(false);

  return (
    <PreviewContext value={{ setValue, setPending }}>
      <div className="mx-auto grid w-full max-w-5xl gap-12 px-5 py-14 sm:px-8 sm:py-20 md:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] md:gap-16 md:items-start">
        <div>{children}</div>
        <Aside variant={variant} value={value} pending={pending} />
      </div>
    </PreviewContext>
  );
}

function Aside({ variant, value, pending }: { variant: Variant; value: string; pending: boolean }) {
  const c = copy[variant];
  const swing = useAnimationControls();
  const reduce = useReducedMotion();

  // The strip sways gently while the form is being sent.
  useEffect(() => {
    if (reduce) return;
    if (pending) {
      swing.start({
        rotate: [0, 3, -3, 0],
        transition: { duration: 1.4, ease: "easeInOut", repeat: Infinity },
      });
    } else {
      swing.start({ rotate: 0, transition: { duration: 0.6, ease: "easeOut" } });
    }
  }, [pending, reduce, swing]);

  const typed = value.trim();
  const shown = variant === "sign-up" ? typed.toLowerCase() : typed;
  // On sign-up the strip carries the accent gradient from the start.
  const accented = variant === "sign-up";

  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className="relative hidden md:block">
        <div className="border-t border-sumi/40 pt-0">
          <div className="flex items-start gap-10">
            <motion.div animate={swing} style={{ originX: 0.5, originY: 0 }} className="shrink-0">
              <div className="flex flex-col items-center pl-1">
                <span className="h-6 w-px bg-sumi/45" />
                <div
                  className={`flex h-[21rem] w-14 flex-col items-center justify-between gap-4 py-4 transition-colors ${
                    accented ? "bg-dusk rounded-[3px] text-white" : "sheet text-sumi"
                  }`}
                >
                  <span lang="ja" className="font-serif text-[1.55rem] leading-[1.25] [writing-mode:vertical-rl]">
                    {c.ja}
                  </span>
                  <span
                    className={`max-h-[13rem] overflow-hidden whitespace-nowrap text-lg tracking-[0.08em] [writing-mode:vertical-rl] ${
                      shown ? "" : accented ? "text-white/80" : "text-sumi-soft/70"
                    }`}
                  >
                    {shown || c.empty}
                  </span>
                </div>
              </div>
            </motion.div>

            <div className="sheet mt-6 min-w-0 flex-1 overflow-hidden p-7 [mask-image:linear-gradient(180deg,#000_45%,transparent_95%)]">
              <h2 className="text-2xl">{c.title}</h2>
              <p className="mt-1 text-sm text-sumi-soft">{c.sub}</p>
              <p className="mt-5 font-serif text-lg leading-[1.9] text-sumi-soft">{c.body}</p>
            </div>
          </div>
          {variant === "sign-up" && (
            <p className="mt-5 pl-1 text-sm text-sumi-soft">
              Your worlds will live at <span className="text-sumi">/{shown || "your-name"}</span>
            </p>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
