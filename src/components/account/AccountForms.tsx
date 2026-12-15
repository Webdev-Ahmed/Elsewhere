"use client";

import { useActionState } from "react";
import { changePassword, deleteAccount, signOutOtherDevices } from "@/app/actions/account";
import type { FormState } from "@/app/actions/auth";
import { Field } from "@/components/auth/Field";

const initial: FormState = {};

const Done = ({ children }: { children?: string }) =>
  children ? (
    <p role="status" className="text-sm text-aizome">
      {children}
    </p>
  ) : null;

export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form action={action} className="grid max-w-sm gap-5">
      <Field
        name="current"
        label="Current password"
        type="password"
        autoComplete="current-password"
        errors={state.errors?.current}
        required
      />
      <Field
        name="next"
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters."
        errors={state.errors?.next}
        required
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="button" disabled={pending}>
          {pending ? "Changing…" : "Change password"}
        </button>
        <Done>{state.done}</Done>
      </div>
    </form>
  );
}

export function SignOutOthersForm() {
  const [state, action, pending] = useActionState(signOutOtherDevices, initial);
  return (
    <form action={action} className="flex flex-wrap items-center gap-4">
      <button type="submit" className="button" disabled={pending}>
        {pending ? "Signing out…" : "Sign out everywhere else"}
      </button>
      <Done>{state.done}</Done>
    </form>
  );
}

export function DeleteAccountForm({ username }: { username: string }) {
  const [state, action, pending] = useActionState(deleteAccount, initial);
  return (
    <details className="group rounded-[3px] border border-beni/40 bg-beni/5 open:bg-beni/10">
      <summary className="cursor-pointer select-none px-4 py-3 text-beni">Delete this account</summary>
      <form action={action} className="grid max-w-sm gap-5 px-4 pb-5 pt-1">
        <p className="text-sm text-sumi-soft">
          This removes your account and every world in it, for good. Anything you shared on Discover goes too.
        </p>
        <Field
          name="confirm"
          label={`Type ${username} to confirm`}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          errors={state.errors?.confirm}
          required
        />
        <Field
          name="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          errors={state.errors?.password}
          required
        />
        <div>
          <button type="submit" className="button !bg-beni hover:!bg-[#a63a4d]" disabled={pending}>
            {pending ? "Deleting…" : "Delete account and worlds"}
          </button>
        </div>
      </form>
    </details>
  );
}
