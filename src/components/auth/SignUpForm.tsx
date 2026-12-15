"use client";

import { useActionState } from "react";
import { signUp, type FormState } from "@/app/actions/auth";
import { Field } from "./Field";
import { useAuthPreview } from "./AuthStage";

const initial: FormState = {};

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, initial);

  const report = useAuthPreview(pending);

  return (
    <form
      action={action}
      onInput={(e) => {
        const input = e.target as HTMLInputElement;
        if (input.name === "username") report(input.value);
      }}
      className="space-y-5"
      noValidate
    >
      {state.message && (
        <p role="alert" className="text-sm text-beni">
          {state.message}
        </p>
      )}
      <Field
        name="username"
        label="Username"
        hint="Letters, numbers and hyphens. It appears in the address of your worlds."
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        defaultValue={state.values?.username}
        errors={state.errors?.username}
      />
      <Field
        name="email"
        label="Email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        errors={state.errors?.email}
      />
      <Field
        name="password"
        label="Password"
        type="password"
        hint="At least 10 characters."
        autoComplete="new-password"
        required
        errors={state.errors?.password}
      />
      <button type="submit" className="button" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}
