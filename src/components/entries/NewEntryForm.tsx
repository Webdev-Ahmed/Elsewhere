"use client";

import { useActionState } from "react";
import { createEntry } from "@/app/actions/entries";
import type { FormState } from "@/app/actions/auth";
import { Field } from "@/components/auth/Field";

const initial: FormState = {};

/** Asks only for a name; the writing happens in the editor it leads to. */
export function NewEntryForm({ world, section, noun }: { world: string; section: string; noun: string }) {
  const [state, action, pending] = useActionState(createEntry, initial);
  return (
    <form action={action} className="grid max-w-md gap-6" noValidate>
      <input type="hidden" name="world" value={world} />
      <input type="hidden" name="section" value={section} />
      {state.message && (
        <p role="alert" className="text-sm text-beni">
          {state.message}
        </p>
      )}
      <Field
        name="title"
        label={`Name of the ${noun}`}
        autoComplete="off"
        autoFocus
        maxLength={120}
        defaultValue={state.values?.title}
        errors={state.errors?.title}
      />
      <div>
        <button type="submit" className="button" disabled={pending}>
          {pending ? "Starting…" : "Start writing"}
        </button>
      </div>
    </form>
  );
}
