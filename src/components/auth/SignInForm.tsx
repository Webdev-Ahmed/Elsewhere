"use client";

import { useActionState } from "react";
import { signIn, type FormState } from "@/app/actions/auth";
import { Field } from "./Field";
import { useAuthPreview } from "./AuthStage";

const initial: FormState = {};

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, initial);

  const report = useAuthPreview(pending);

  return (
    <form
      action={action}
      onInput={(e) => {
        const input = e.target as HTMLInputElement;
        if (input.name === "identifier") report(input.value);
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
        name="identifier"
        label="Username or email"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        required
        defaultValue={state.values?.identifier}
        errors={state.errors?.identifier}
      />
      <Field
        name="password"
        label="Password"
        type="password"
        autoComplete="current-password"
        required
        errors={state.errors?.password}
      />
      <button type="submit" className="button" disabled={pending}>
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
