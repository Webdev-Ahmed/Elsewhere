"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { changePasswordSchema } from "@/lib/auth/schemas";
import { destroyOtherSessions, destroySession, requireUser } from "@/lib/auth/session";
import type { FormState } from "./auth";

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v : "";
};

/** Checks the person's current password. Returns false if it is wrong. */
async function passwordMatches(userId: string, password: string) {
  const user = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  return user ? verifyPassword(password, user.passwordHash) : false;
}

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse({ current: text(formData, "current"), next: text(formData, "next") });
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const i of parsed.error.issues) (errors[String(i.path[0])] ??= []).push(i.message);
    return { errors };
  }

  if (!(await passwordMatches(user.id, parsed.data.current))) {
    return { errors: { current: ["That isn't your current password."] } };
  }

  await db.user.update({ where: { id: user.id }, data: { passwordHash: await hashPassword(parsed.data.next) } });
  // Anyone who had the old password loses their session; this browser stays signed in.
  await destroyOtherSessions(user.id);
  return { done: "Password changed. Your other devices were signed out." };
}

export async function signOutOtherDevices(): Promise<FormState> {
  const user = await requireUser();
  await destroyOtherSessions(user.id);
  return { done: "Signed out everywhere else." };
}

export async function deleteAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();

  if (text(formData, "confirm").trim().toLowerCase() !== user.username) {
    return { errors: { confirm: ["Type your username exactly to confirm."] } };
  }
  if (!(await passwordMatches(user.id, text(formData, "password")))) {
    return { errors: { password: ["That isn't your password."] } };
  }

  // Sessions and worlds go with the account (their relations cascade).
  await db.user.delete({ where: { id: user.id } });
  await destroySession();
  redirect("/");
}
