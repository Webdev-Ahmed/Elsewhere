import { Suspense } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import { PageTransition } from "@/components/PageTransition";
import { EmptyDrawer } from "@/components/worlds/EmptyDrawer";
import { WorldsView } from "@/components/worlds/WorldsView";
import { isView, VIEW_COOKIE, type View } from "@/lib/worlds/view";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Your worlds" };

async function Worlds() {
  const user = await requireUser();
  const worlds = await db.world.findMany({
    where: { ownerId: user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, slug: true, genre: true, visibility: true },
  });

  // With nothing filed yet there is no folder, only an empty drawer to start from.
  if (worlds.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-20">
        <h1 className="text-3xl">Your worlds</h1>
        <p className="mt-3 max-w-md text-sumi-soft">
          Nothing is filed here yet. A world is where its places, people, events and lore are kept.
        </p>
        <div className="mt-12">
          <EmptyDrawer />
        </div>
        <p className="mt-10 text-sumi-soft">
          Or{" "}
          <Link href="/new" className="xref text-sumi">
            start a world
          </Link>
          .
        </p>
      </div>
    );
  }

  const saved = (await cookies()).get(VIEW_COOKIE)?.value;
  const initialView: View = isView(saved) ? saved : "grid";

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-12 sm:px-8 sm:py-16">
      <WorldsView worlds={worlds} username={user.username} initialView={initialView} />
    </div>
  );
}

export default function WorldsPage() {
  return (
    <PageTransition>
      <Suspense fallback={<div className="h-[28rem]" aria-hidden />}>
        <Worlds />
      </Suspense>
    </PageTransition>
  );
}
