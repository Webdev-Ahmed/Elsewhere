import type { ComponentProps, ReactNode } from "react";

type Props = Omit<ComponentProps<"input">, "name"> & {
  name: string;
  label: string;
  hint?: ReactNode;
  errors?: string[];
};

/** A labelled input. Errors and hints are tied to it for screen readers. */
export function Field({ name, label, hint, errors, ...input }: Props) {
  const hintId = `${name}-hint`;
  const errorId = `${name}-error`;
  const describedBy = [hint && hintId, errors?.length && errorId].filter(Boolean).join(" ");

  return (
    <div className="group">
      <label htmlFor={name} className="mb-1.5 block text-sm text-sumi-soft transition-colors group-focus-within:text-sumi">
        {label}
      </label>
      <input
        id={name}
        name={name}
        className="field"
        aria-invalid={errors?.length ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...input}
      />
      {hint && !errors?.length && (
        <p id={hintId} aria-live="polite" className="mt-1.5 text-sm text-sumi-soft">
          {hint}
        </p>
      )}
      {errors?.length ? (
        <p id={errorId} className="mt-1.5 text-sm text-beni">
          {errors[0]}
        </p>
      ) : null}
    </div>
  );
}
