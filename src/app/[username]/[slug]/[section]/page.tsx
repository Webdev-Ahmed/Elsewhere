import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { entrySection } from "@/lib/entries/sections";
import { getWorld } from "@/lib/worlds/get";

async function Entries({ params }: { params: Promise<{ username: string; slug: string; section: string }> }) {
  const { username, slug, section: sectionSlug } = await params;
  const section = entrySection(sectionSlug);
  if (!section) notFound();
  const { world, isOwner } = await getWorld(username, slug);
  const base = `/${world.owner.username}/${world.slug}/${section.slug}`;

  const entries = await db.entry.findMany({
    where: { worldId: world.id, type: section.type },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, slug: true, body: true },
  });

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className="text-3xl">
          <span lang="ja" className="mr-3 font-serif">{section.ja}</span>
          {section.en}
        </h1>
        {isOwner && (
          <Link href={`${base}/new`} className="button !px-4 !py-1.5">
            New {section.one}
          </Link>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="mt-8 max-w-md text-sumi-soft">
          {isOwner
            ? `No ${section.en.toLowerCase()} are written yet. Start with the first ${section.one}.`
            : `No ${section.en.toLowerCase()} are written yet.`}
        </p>
      ) : (
        <ul className="mt-6 border-t border-sumi/20">
          {entries.map((e) => (
            <li key={e.id} className="rule-row relative border-b border-sumi/20">
              <Link href={`${base}/${e.slug}`} className="block py-4">
                <span className="font-serif text-xl">{e.title}</span>
                {e.body && <span className="mt-1 line-clamp-2 block text-sm text-sumi-soft">{e.body}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function SectionPage({ params }: PageProps<"/[username]/[slug]/[section]">) {
  return (
    <Suspense fallback={<div className="h-64" aria-hidden />}>
      <Entries params={params} />
    </Suspense>
  );
}
