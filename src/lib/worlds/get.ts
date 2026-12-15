import "server-only";
import { cache } from "react";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/session";
import { colourForAge } from "./colours";

/**
 * The world at /username/slug and whether the viewer owns it. A private world
 * looks the same as one that doesn't exist. Cached, so a layout and the page
 * inside it share one lookup per request. Render inside <Suspense>.
 */
export const getWorld = cache(async (username: string, slug: string) => {
  const world = await db.world.findFirst({
    where: { slug, owner: { username: username.toLowerCase() } },
    include: { owner: { select: { id: true, username: true } } },
  });
  const viewer = await getCurrentUser();
  if (!world || (world.visibility === "PRIVATE" && viewer?.id !== world.ownerId)) notFound();

  // The folder keeps the colour it has on the "Your worlds" page.
  const olderWorlds = await db.world.count({
    where: { ownerId: world.ownerId, createdAt: { lt: world.createdAt } },
  });

  return { world, isOwner: viewer?.id === world.ownerId, colour: colourForAge(olderWorlds) };
});
