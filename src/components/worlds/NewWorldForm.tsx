"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { checkAddress, createWorld, type AddressCheck } from "@/app/actions/worlds";
import type { FormState } from "@/app/actions/auth";
import { Field } from "@/components/auth/Field";
import { slugify } from "@/lib/slug";

const initial: FormState = {};
const GENRES = ["Fantasy", "Science fiction", "Historical", "Mythic", "Mystery", "Slice of life"];
const DESCRIPTION_MAX = 500;

export function NewWorldForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(createWorld, initial);
  const v = state.values ?? {};

  const [name, setName] = useState(v.name ?? "");
  const [slug, setSlug] = useState(v.slug ?? "");
  // The address follows the name until the person edits it themselves.
  const [slugEdited, setSlugEdited] = useState(Boolean(v.slug));
  const shownSlug = slugEdited ? slug : slugify(name);
  const [genre, setGenre] = useState(v.genre ?? "");
  const [description, setDescription] = useState(v.description ?? "");

  // Ask the server, a moment after typing stops, whether the address is free.
  const [check, setCheck] = useState<{ slug: string; result?: AddressCheck }>({ slug: "" });
  useEffect(() => {
    if (!shownSlug) return;
    let stale = false;
    const timer = setTimeout(async () => {
      const result = await checkAddress(shownSlug);
      if (!stale) setCheck({ slug: shownSlug, result });
    }, 400);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [shownSlug]);

  const current = check.slug === shownSlug ? check.result : undefined;
  const addressHint = !shownSlug ? (
    `It will live at /${username}/your-world`
  ) : (
    <>
      It will live at{" "}
      <span className="text-sumi">
        /{username}/{shownSlug}
      </span>
      {current?.status === "free" && <span className="ml-2 text-aizome">Free</span>}
      {current && current.status !== "free" && <span className="ml-2 text-beni">{current.message}</span>}
      {!current && <span className="ml-2">Checking…</span>}
    </>
  );

  // The description grows with what is written, so there is no inner scrollbar.
  const area = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [description]);

  return (
    <form action={action} className="space-y-7" noValidate>
      {state.message && (
        <p role="alert" className="text-sm text-beni">
          {state.message}
        </p>
      )}

      <Field
        name="name"
        label="Name of your world"
        required
        autoComplete="off"
        value={name}
        onChange={(e) => setName(e.target.value)}
        errors={state.errors?.name}
      />

      <Field
        name="slug"
        label="Address"
        required
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        value={shownSlug}
        onChange={(e) => {
          setSlug(e.target.value);
          setSlugEdited(true);
        }}
        hint={addressHint}
        errors={state.errors?.slug}
      />

      <div className="group">
        <div className="mb-1.5 flex items-baseline justify-between gap-4">
          <label
            htmlFor="description"
            className="text-sm text-sumi-soft transition-colors group-focus-within:text-sumi"
          >
            What is it about? <span className="text-sumi-soft/80">(optional)</span>
          </label>
          {description.length > 0 && (
            <span
              className={`text-sm tabular-nums ${description.length > DESCRIPTION_MAX - 40 ? "text-beni" : "text-sumi-soft"}`}
            >
              {description.length}/{DESCRIPTION_MAX}
            </span>
          )}
        </div>
        <textarea
          ref={area}
          id="description"
          name="description"
          rows={2}
          maxLength={DESCRIPTION_MAX}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          aria-invalid={state.errors?.description ? true : undefined}
          className="field resize-none overflow-hidden leading-relaxed"
        />
        {state.errors?.description && <p className="mt-1.5 text-sm text-beni">{state.errors.description[0]}</p>}
      </div>

      <div className="grid gap-7 sm:grid-cols-2">
        <div>
          <Field
            name="genre"
            label="Genre (optional)"
            autoComplete="off"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            errors={state.errors?.genre}
          />
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Genre suggestions">
            {GENRES.map((g) => (
              <button
                key={g}
                type="button"
                className="chip"
                aria-pressed={genre === g}
                onClick={() => setGenre(genre === g ? "" : g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
        <Field
          name="period"
          label="Time period (optional)"
          autoComplete="off"
          defaultValue={v.period}
          errors={state.errors?.period}
        />
      </div>

      <fieldset>
        <legend className="mb-3 text-sm text-sumi-soft">Who can read it?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { value: "PRIVATE", title: "Only me", note: "A draft. Nobody else can open it." },
            { value: "PUBLIC", title: "Anyone", note: "Anyone with the address can read it." },
          ].map((o) => (
            <label key={o.value} className="block">
              <input
                type="radio"
                name="visibility"
                value={o.value}
                defaultChecked={(v.visibility ?? "PRIVATE") === o.value}
                className="peer sr-only"
              />
              <span className="slip">
                <span className="block font-medium">{o.title}</span>
                <span className="mt-0.5 block text-sm text-sumi-soft">{o.note}</span>
              </span>
            </label>
          ))}
        </div>
        {state.errors?.visibility && <p className="mt-1.5 text-sm text-beni">{state.errors.visibility[0]}</p>}
      </fieldset>

      <button type="submit" className="button" disabled={pending}>
        {pending ? "Creating world…" : "Create world"}
      </button>
    </form>
  );
}
