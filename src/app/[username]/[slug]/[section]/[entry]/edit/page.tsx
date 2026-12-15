import { Suspense } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { entrySection } from "@/lib/entries/sections";
import { getWorld } from "@/lib/worlds/get";
import { EntryEditor } from "@/components/entries/EntryEditor";

async function Edit({
  params,
}: {
  params: Promise<{ username: string; slug: string; section: string; entry: string }>;
}) {
  const { username, slug, section: sectionSlug, entry: entrySlug } = await params;
  const section = entrySection(sectionSlug);
  if (!section) notFound();
  const { world, isOwner } = await getWorld(username, slug);
  if (!isOwner) notFound();

  const entry = await db.entry.findUnique({ where: { worldId_slug: { worldId: world.id, slug: entrySlug } } });
  if (!entry || entry.type !== section.type) notFound();

  return (
    <EntryEditor
      entry={{ id: entry.id, title: entry.title, body: entry.body }}
      viewHref={`/${world.owner.username}/${world.slug}/${section.slug}/${entry.slug}`}
      section={{ ja: section.ja, en: section.en, one: section.one }}
    />
  );
}

export default function EditEntryPage({ params }: PageProps<"/[username]/[slug]/[section]/[entry]/edit">) {
  return (
    <Suspense fallback={<div className="h-64" aria-hidden />}>
      <Edit params={params} />
    </Suspense>
  );
}
