"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { entrySection, entrySections } from "@/lib/entries/sections";
import { newEntrySchema, saveEntrySchema } from "@/lib/entries/schemas";
import { slugify } from "@/lib/slug";
import type { FormState } from "./auth";

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v : "";
};

/** The world, only if it belongs to the signed-in user. Actions never trust the page that called them. */
async function ownWorld(worldSlug: string) {
  const user = await requireUser();
  const world = await db.world.findUnique({
    where: { ownerId_slug: { ownerId: user.id, slug: worldSlug } },
    select: { id: true, slug: true },
  });
  return world ? { user, world } : null;
}

/** An address for the entry that no other entry in the world has. "new" is avoided because it is the address of the new-entry page. */
async function freeSlug(worldId: string, title: string) {
  let base = slugify(title) || "entry";
  if (base === "new") base = "new-entry";
  const taken = new Set(
    (await db.entry.findMany({ where: { worldId, slug: { startsWith: base } }, select: { slug: true } })).map(
      (e) => e.slug,
    ),
  );
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

export async function createEntry(_prev: FormState, formData: FormData): Promise<FormState> {
  const worldSlug = text(formData, "world");
  const section = entrySection(text(formData, "section"));
  const values = { title: text(formData, "title") };

  const own = await ownWorld(worldSlug);
  if (!own || !section) return { message: "That world or section doesn't exist.", values };

  const parsed = newEntrySchema.safeParse(values);
  if (!parsed.success) return { errors: { title: [parsed.error.issues[0].message] }, values };

  // Two entries made together can pick the same address; the unique index decides, so try again.
  let slug: string | undefined;
  for (let attempt = 0; attempt < 3 && !slug; attempt++) {
    try {
      const entry = await db.entry.create({
        data: {
          worldId: own.world.id,
          type: section.type,
          title: parsed.data.title,
          slug: await freeSlug(own.world.id, parsed.data.title),
        },
        select: { slug: true },
      });
      slug = entry.slug;
    } catch {
      // try again with a fresh address
    }
  }
  if (!slug) return { message: "Couldn't create the entry. Try again.", values };
  redirect(`/${own.user.username}/${own.world.slug}/${section.slug}/${slug}/edit`);
}

export type SaveResult = { ok: true; savedAt: string } | { ok: false; message: string };

/** Called as the person writes. Saves the title and body of one entry they own. */
export async function saveEntry(entryId: string, input: { title: string; body: string }): Promise<SaveResult> {
  const user = await requireUser();
  const parsed = saveEntrySchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const { count } = await db.entry.updateMany({
    where: { id: entryId, world: { ownerId: user.id } },
    data: parsed.data,
  });
  if (count === 0) return { ok: false, message: "This entry no longer exists." };
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function deleteEntry(formData: FormData) {
  const user = await requireUser();
  const entry = await db.entry.findFirst({
    where: { id: text(formData, "id"), world: { ownerId: user.id } },
    select: { id: true, type: true, world: { select: { slug: true } } },
  });
  if (!entry) redirect("/worlds");

  await db.entry.delete({ where: { id: entry.id } });
  const section = entrySections.find((s) => s.type === entry.type)!;
  redirect(`/${user.username}/${entry.world.slug}/${section.slug}`);
}
