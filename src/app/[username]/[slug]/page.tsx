import { Suspense } from "react";
import Link from "next/link";
import { db } from "@/lib/db";
import { entrySections, timelineSection } from "@/lib/entries/sections";
import { getWorld } from "@/lib/worlds/get";

async function Overview({ params }: { params: Promise<{ username: string; slug: string }> }) {
  const { username, slug } = await params;
  const { world } = await getWorld(username, slug);
  const base = `/${world.owner.username}/${world.slug}`;

  const counts = await db.entry.groupBy({ by: ["type"], where: { worldId: world.id }, _count: true });
  const countOf = (type: string) => counts.find((c) => c.type === type)?._count ?? 0;
  const facts = [world.genre, world.period].filter(Boolean);

  return (
    <>
      <p className="text-sm text-sumi-soft">By {world.owner.username}</p>
      <h1 className="mt-1 text-balance text-3xl sm:text-4xl">{world.name}</h1>
      {facts.length > 0 && <p className="mt-2 text-sumi-soft">{facts.join(", ")}</p>}
      {world.description && (
        <p className="mt-6 max-w-xl whitespace-pre-line font-serif text-lg leading-[1.9]">{world.description}</p>
      )}

      <h2 className="mt-10 text-xl">In the archive</h2>
      <ul className="mt-3 border-t border-sumi/20">
        {entrySections.map((s) => {
          const n = countOf(s.type);
          return (
            <li key={s.slug} className="rule-row relative border-b border-sumi/20">
              <Link href={`${base}/${s.slug}`} className="flex items-baseline justify-between gap-4 py-3">
                <span>
                  <span lang="ja" className="mr-3 font-serif text-lg">{s.ja}</span>
                  {s.en}
                </span>
                <span className="text-sm text-sumi-soft">
                  {n === 0 ? "Nothing written yet" : n === 1 ? "1 entry" : `${n} entries`}
                </span>
              </Link>
            </li>
          );
        })}
        <li className="flex items-baseline justify-between gap-4 border-b border-sumi/20 py-3 text-sumi-soft">
          <span>
            <span lang="ja" className="mr-3 font-serif text-lg">{timelineSection.ja}</span>
            {timelineSection.en}
          </span>
          <span className="text-sm">Comes later</span>
        </li>
      </ul>
    </>
  );
}

export default function WorldPage({ params }: PageProps<"/[username]/[slug]">) {
  return (
    <Suspense fallback={<div className="h-64" aria-hidden />}>
      <Overview params={params} />
    </Suspense>
  );
}
