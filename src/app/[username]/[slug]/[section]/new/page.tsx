import { Suspense } from "react";
import { notFound } from "next/navigation";
import { entrySection } from "@/lib/entries/sections";
import { getWorld } from "@/lib/worlds/get";
import { NewEntryForm } from "@/components/entries/NewEntryForm";

async function New({ params }: { params: Promise<{ username: string; slug: string; section: string }> }) {
  const { username, slug, section: sectionSlug } = await params;
  const section = entrySection(sectionSlug);
  if (!section) notFound();
  const { world, isOwner } = await getWorld(username, slug);
  if (!isOwner) notFound();

  return (
    <>
      <p className="text-sm text-sumi-soft">{world.name}</p>
      <h1 className="mt-1 text-3xl">New {section.one}</h1>
      <div className="mt-8">
        <NewEntryForm world={world.slug} section={section.slug} noun={section.one} />
      </div>
    </>
  );
}

export default function NewEntryPage({ params }: PageProps<"/[username]/[slug]/[section]/new">) {
  return (
    <Suspense fallback={<div className="h-64" aria-hidden />}>
      <New params={params} />
    </Suspense>
  );
}
