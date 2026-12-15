import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { PageTransition } from "@/components/PageTransition";
import { db } from "@/lib/db";
import { FOLDER_COLOURS } from "@/lib/worlds/colours";

export const metadata: Metadata = {
  title: "Discover",
  description: "Fictional worlds that people have chosen to share.",
};

async function Worlds({ searchParams }: { searchParams: Promise<{ genre?: string | string[] }> }) {
  const { genre: raw } = await searchParams;
  const genre = typeof raw === "string" && raw.length <= 40 ? raw : undefined;

  const [genres, worlds] = await Promise.all([
    db.world.findMany({
      where: { visibility: "PUBLIC", genre: { not: null } },
      distinct: ["genre"],
      select: { genre: true },
      orderBy: { genre: "asc" },
      take: 24,
    }),
    db.world.findMany({
      where: { visibility: "PUBLIC", ...(genre ? { genre } : {}) },
      orderBy: { createdAt: "desc" },
      take: 60,
      select: {
        id: true,
        name: true,
        slug: true,
        genre: true,
        description: true,
        owner: { select: { username: true } },
      },
    }),
  ]);

  return (
    <>
      {genres.length > 0 && (
        <nav aria-label="Genre" className="mt-8 flex flex-wrap gap-2">
          <Link href="/discover" className="chip" aria-pressed={!genre} scroll={false}>
            All
          </Link>
          {genres.map((g) => (
            <Link
              key={g.genre}
              href={`/discover?genre=${encodeURIComponent(g.genre!)}`}
              className="chip"
              aria-pressed={genre === g.genre}
              scroll={false}
            >
              {g.genre}
            </Link>
          ))}
        </nav>
      )}

      {worlds.length === 0 ? (
        <p className="mt-14 max-w-md text-sumi-soft">
          {genre
            ? `No public worlds in ${genre} yet.`
            : "No one has shared a world yet. Make one public and it will be filed here."}
        </p>
      ) : (
        <ul key={genre ?? "all"} className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {worlds.map((w, i) => (
            <li key={w.id} className="deal" style={{ "--i": i, "--r": `${i % 2 ? 1.4 : -1.4}deg` } as CSSProperties}>
              <Link
                href={`/${w.owner.username}/${w.slug}`}
                className="mf"
                style={{ "--f": FOLDER_COLOURS[i % FOLDER_COLOURS.length] } as CSSProperties}
              >
                <span aria-hidden className="mf-tab" />
                <span className="mf-body flex min-h-[10rem] flex-col gap-3">
                  <span className="font-serif text-xl leading-snug">{w.name}</span>
                  {w.description && (
                    <span className="line-clamp-3 text-sm leading-relaxed text-white/80">{w.description}</span>
                  )}
                  <span className="mt-auto text-sm text-white/75">
                    {[w.genre, `by ${w.owner.username}`].filter(Boolean).join(", ")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function DiscoverPage({ searchParams }: PageProps<"/discover">) {
  return (
    <PageTransition>
      <div className="mx-auto w-full max-w-5xl px-5 py-12 sm:px-8 sm:py-16">
        <h1 className="text-3xl">Discover</h1>
        <p className="mt-3 max-w-md text-sumi-soft">Worlds that people have chosen to share, newest first.</p>
        <Suspense fallback={<div className="h-[24rem]" aria-hidden />}>
          <Worlds searchParams={searchParams} />
        </Suspense>
      </div>
    </PageTransition>
  );
}
