import { ViewTransition, type ReactNode } from "react";

/**
 * Wraps a page so it fades and settles upward when it arrives, and fades out
 * quickly when it leaves. Put it in each page.tsx, not in a layout: layouts
 * stay mounted between pages, so their enter and exit would never run.
 * The timing is in globals.css (.page-in and .page-out).
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition
      enter={{ "world-open": "none", default: "page-in" }}
      exit={{ "world-open": "none", default: "page-out" }}
      default="none"
    >
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
