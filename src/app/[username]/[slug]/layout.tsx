import { Suspense, type ReactNode } from "react";
import { Folder, FolderSkeleton } from "@/components/Folder";
import { WorldStage } from "@/components/worlds/WorldStage";
import { WorldTabs } from "@/components/worlds/WorldTabs";
import { entrySections } from "@/lib/entries/sections";
import { getWorld } from "@/lib/worlds/get";

async function WorldFolder({
  params,
  children,
}: {
  params: Promise<{ username: string; slug: string }>;
  children: ReactNode;
}) {
  const { username, slug } = await params;
  const { world, colour } = await getWorld(username, slug);
  const label = world.visibility === "PRIVATE" ? "Private world" : "World";

  return (
    <Folder
      ja="世界"
      label={label}
      width="max-w-3xl"
      colour={colour}
      fill
      tabs={
        <WorldTabs
          base={`/${world.owner.username}/${world.slug}`}
          worldLabel={label}
          tabs={entrySections.map((s) => ({ ja: s.ja, label: s.en, section: s.slug }))}
        />
      }
    >
      <WorldStage>{children}</WorldStage>
    </Folder>
  );
}

export default function WorldLayout({ params, children }: LayoutProps<"/[username]/[slug]">) {
  // No page transition here: the folder animation on "Your worlds" is the way in.
  // The folder stays put while its tabs change the page inside it.
  return (
    <div className="world-page flex flex-1 flex-col pt-10 sm:pt-14">
      <Suspense fallback={<FolderSkeleton ja="世界" label="World" width="max-w-3xl" fill />}>
        <WorldFolder params={params}>{children}</WorldFolder>
      </Suspense>
    </div>
  );
}
