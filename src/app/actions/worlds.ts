"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { worldSchema } from "@/lib/worlds/schemas";
import { isView, VIEW_COOKIE } from "@/lib/worlds/view";
import type { FormState } from "./auth";

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v : "";
};

export async function createWorld(_prev: FormState, formData: FormData): Promise<FormState> {
  // Checked again here: the page also requires a user, but an action can be
  // called directly, so it never trusts that the page did.
  const user = await requireUser();

  const input = {
    name: text(formData, "name"),
    slug: text(formData, "slug"),
    description: text(formData, "description"),
    genre: text(formData, "genre"),
    period: text(formData, "period"),
    visibility: text(formData, "visibility"),
  };
  const values = { ...input };

  const parsed = worldSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      (errors[String(issue.path[0] ?? "form")] ??= []).push(issue.message);
    }
    return { errors, values };
  }
  const { name, slug, description, genre, period, visibility } = parsed.data;

  const exists = await db.world.findUnique({
    where: { ownerId_slug: { ownerId: user.id, slug } },
    select: { id: true },
  });
  if (exists) return { errors: { slug: ["You already have a world at this address."] }, values };

  try {
    await db.world.create({
      data: {
        ownerId: user.id,
        name,
        slug,
        description,
        genre: genre || null,
        period: period || null,
        visibility,
      },
    });
  } catch {
    // Two requests can pick the same address together; the unique index decides.
    return { errors: { slug: ["You already have a world at this address."] }, values };
  }

  redirect(`/${user.username}/${slug}`);
}

export type AddressCheck = { status: "free" | "taken" | "invalid"; message?: string };

/** Lets the form say, as the person types, whether an address is free. */
export async function checkAddress(slug: string): Promise<AddressCheck> {
  const user = await requireUser();

  const parsed = worldSchema.shape.slug.safeParse(slug);
  if (!parsed.success) return { status: "invalid", message: parsed.error.issues[0]?.message };

  const exists = await db.world.findUnique({
    where: { ownerId_slug: { ownerId: user.id, slug: parsed.data } },
    select: { id: true },
  });
  return exists
    ? { status: "taken", message: "You already have a world at this address." }
    : { status: "free" };
}

/** Remembers whether the person likes their worlds as a grid, a list or a stack. */
export async function saveWorldsView(view: string) {
  if (!isView(view)) return;
  (await cookies()).set(VIEW_COOKIE, view, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
