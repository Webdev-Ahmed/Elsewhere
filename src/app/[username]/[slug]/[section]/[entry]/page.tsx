import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { entrySection } from "@/lib/entries/sections";
import { getWorld } from "@/lib/worlds/get";

async function EntryView({
  params,
}: {
  params: Promise<{ username: string; slug: string; section: string; entry: string }>;
}) {
  const { username, slug, section: sectionSlug, entry: entrySlug } = await params;
  const section = entrySection(sectionSlug);
  if (!section) notFound();
  const { world, isOwner } = await getWorld(username, slug);

  const entry = await db.entry.findUnique({
    where: { worldId_slug: { worldId: world.id, slug: entrySlug } },
  });
  if (!entry || entry.type !== section.type) notFound();
  const base = `/${world.owner.username}/${world.slug}/${section.slug}`;

  return (
    <article>
      <div className="flex flex-wrap items-baseline justify-between gap-4 text-sm text-sumi-soft">
        <Link href={base} className="linkish">
          <span lang="ja" className="mr-2 font-serif">{section.ja}</span>
          {section.en}
        </Link>
        {isOwner && (
          <Link href={`${base}/${entry.slug}/edit`} className="nav-pill !py-1">
            Edit
          </Link>
        )}
      </div>
      <h1 className="mt-3 text-balance text-3xl sm:text-4xl">{entry.title}</h1>
      {entry.body ? (
        <div className="mt-6 max-w-xl whitespace-pre-line font-serif text-lg leading-[1.9]">{entry.body}</div>
      ) : (
        <p className="mt-6 text-sumi-soft">{isOwner ? "Nothing written yet. Use Edit to start." : "Nothing written yet."}</p>
      )}
    </article>
  );
}

export default function EntryPage({ params }: PageProps<"/[username]/[slug]/[section]/[entry]">) {
  return (
    <Suspense fallback={<div className="h-64" aria-hidden />}>
      <EntryView params={params} />
    </Suspense>
  );
}
