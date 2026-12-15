"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { deleteEntry, saveEntry } from "@/app/actions/entries";
import { BODY_MAX, TITLE_MAX } from "@/lib/entries/schemas";

type Status = { kind: "saved" | "dirty" | "saving" } | { kind: "error"; message: string };

const SAVE_DELAY_MS = 900;

/**
 * The writing page for one entry. It saves by itself a moment after typing
 * stops, and on Ctrl/Cmd+S. Leaving the page with unsaved changes asks first.
 */
export function EntryEditor({
  entry,
  viewHref,
  section,
}: {
  entry: { id: string; title: string; body: string };
  viewHref: string;
  section: { ja: string; en: string; one: string };
}) {
  const router = useRouter();
  const [title, setTitle] = useState(entry.title);
  const [body, setBody] = useState(entry.body);
  const [status, setStatus] = useState<Status>({ kind: "saved" });

  const latest = useRef({ title: entry.title, body: entry.body });
  const saved = useRef({ title: entry.title, body: entry.body });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const inFlight = useRef<Promise<void> | null>(null);

  const changed = () => latest.current.title !== saved.current.title || latest.current.body !== saved.current.body;

  // Saves what is on screen now. Only one save runs at a time; a change made
  // while one runs is picked up by the next.
  const flush = async (): Promise<void> => {
    clearTimeout(timer.current);
    if (inFlight.current) {
      await inFlight.current;
    }
    if (!changed()) return;
    const snapshot = { ...latest.current };
    setStatus({ kind: "saving" });
    let failed = false;
    const run = (async () => {
      try {
        const result = await saveEntry(entry.id, snapshot);
        if (result.ok) {
          saved.current = snapshot;
          setStatus(changed() ? { kind: "dirty" } : { kind: "saved" });
        } else {
          failed = true;
          setStatus({ kind: "error", message: result.message });
        }
      } catch {
        failed = true;
        setStatus({ kind: "error", message: "Couldn't save. Check your connection." });
      }
    })();
    inFlight.current = run;
    await run;
    inFlight.current = null;
    if (changed() && !failed) timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
  };

  const edit = (next: Partial<{ title: string; body: string }>) => {
    latest.current = { ...latest.current, ...next };
    setStatus({ kind: "dirty" });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
  };

  // The body grows with what is written, so the page scrolls instead of the box.
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [body]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (changed()) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      clearTimeout(timer.current);
    };
  }, []);

  const label =
    status.kind === "error"
      ? status.message
      : { saved: "Saved", saving: "Saving…", dirty: "Unsaved changes" }[status.kind];

  return (
    <>
    <form
      onSubmit={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
          e.preventDefault();
          void flush();
        }
      }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 text-sm text-sumi-soft">
        <span>
          <span lang="ja" className="mr-2 font-serif">{section.ja}</span>
          Writing a {section.one}
        </span>
        <span role="status" className={status.kind === "error" ? "text-beni" : undefined}>
          {label}
        </span>
      </div>

      <label htmlFor="title" className="sr-only">
        Title
      </label>
      <input
        id="title"
        value={title}
        maxLength={TITLE_MAX}
        autoComplete="off"
        placeholder="Title"
        onChange={(e) => {
          setTitle(e.target.value);
          edit({ title: e.target.value });
        }}
        className="field mt-4 !bg-transparent font-serif text-3xl !leading-tight sm:text-4xl"
      />

      <label htmlFor="body" className="sr-only">
        Text
      </label>
      <textarea
        ref={area}
        id="body"
        value={body}
        maxLength={BODY_MAX}
        placeholder="Write here."
        onChange={(e) => {
          setBody(e.target.value);
          edit({ body: e.target.value });
        }}
        className="mt-6 block min-h-[18rem] w-full resize-none overflow-hidden bg-transparent font-serif text-lg leading-[1.9] outline-none placeholder:text-sumi-soft/60"
      />
      {body.length > BODY_MAX - 2000 && (
        <p className="text-right text-sm tabular-nums text-beni">
          {body.length.toLocaleString("en")}/{BODY_MAX.toLocaleString("en")}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-sumi/20 pt-5">
        <Link
          href={viewHref}
          className="button"
          onClick={async (e) => {
            e.preventDefault();
            await flush();
            if (!changed()) router.push(viewHref);
          }}
        >
          Done
        </Link>

        <details className="text-sm">
          <summary className="linkish cursor-pointer select-none text-beni">Delete</summary>
          <div className="mt-3 flex items-center gap-3">
            <span className="text-sumi-soft">This can&rsquo;t be undone.</span>
            {/* Belongs to the form below, so submitting it doesn't run the editor's own handlers. */}
            <button type="submit" form="delete-entry" className="button !bg-beni !px-3 !py-1 hover:!bg-[#a63a4d]">
              Delete {section.one}
            </button>
          </div>
        </details>
      </div>
    </form>
    <form id="delete-entry" action={deleteEntry}>
      <input type="hidden" name="id" value={entry.id} />
    </form>
    </>
  );
}
