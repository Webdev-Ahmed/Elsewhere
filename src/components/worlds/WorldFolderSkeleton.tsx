"use client";

import { useParams } from "next/navigation";
import { Folder } from "@/components/Folder";

/**
 * The world's folder while its details load. It carries the same transition
 * name as the small folder that was clicked, so that folder can grow into it
 * straight away instead of waiting for the database. The colour was left on the
 * page by the click (--pending-folder-c).
 */
export function WorldFolderSkeleton() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <Folder
      ja="世界"
      label="World"
      width="max-w-3xl"
      colour="var(--pending-folder-c, #46526c)"
      transitionName={`world-${slug}`}
      fill
    >
      <div aria-hidden />
    </Folder>
  );
}
