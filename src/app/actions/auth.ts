"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getDummyHash, hashPassword, verifyPassword } from "@/lib/auth/password";
import { signInSchema, signUpSchema } from "@/lib/auth/schemas";
import { createSession, destroySession } from "@/lib/auth/session";

export type FormState = {
  /** Problems with a single field, keyed by field name. */
  errors?: Partial<Record<string, string[]>>;
  /** A problem with the form as a whole. */
  message?: string;
  /** Set when the form worked, so the form can say so. */
  done?: string;
  /** What the person typed, so the form can refill. Passwords are never sent back. */
  values?: Record<string, string>;
};

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v : "";
};

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const input = {
    username: text(formData, "username"),
    email: text(formData, "email"),
    password: text(formData, "password"),
  };
  const values = { username: input.username, email: input.email };

  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { errors: flatten(parsed.error.issues), values };
  }
  const { username, email, password } = parsed.data;

  const taken = await db.user.findFirst({
    where: { OR: [{ username }, { email }] },
    select: { username: true, email: true },
  });
  if (taken) {
    const errors: Record<string, string[]> = {};
    if (taken.username === username) errors.username = ["That username is taken."];
    if (taken.email === email) errors.email = ["An account with this email already exists."];
    return { errors, values };
  }

  let userId: string;
  try {
    const user = await db.user.create({
      data: { username, email, passwordHash: await hashPassword(password) },
      select: { id: true },
    });
    userId = user.id;
  } catch {
    // Two people can claim the same name at once; the unique index decides.
    return { message: "Couldn't create the account. Try a different username or email.", values };
  }

  await createSession(userId);
  redirect("/");
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const input = { identifier: text(formData, "identifier"), password: text(formData, "password") };
  const values = { identifier: input.identifier };

  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { errors: flatten(parsed.error.issues), values };
  }
  const { identifier, password } = parsed.data;

  const user = await db.user.findFirst({
    where: identifier.includes("@") ? { email: identifier } : { username: identifier },
    select: { id: true, passwordHash: true },
  });

  // Same work and same message whether or not the account exists.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await getDummyHash()));
  if (!user || !ok) {
    return { message: "That username or password isn't right.", values };
  }

  await createSession(user.id);
  redirect("/");
}

export async function signOut() {
  await destroySession();
  redirect("/");
}

function flatten(issues: { path: PropertyKey[]; message: string }[]) {
  const errors: Record<string, string[]> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    (errors[key] ??= []).push(issue.message);
  }
  return errors;
}
