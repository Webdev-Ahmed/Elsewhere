import { Suspense } from "react";
import type { Metadata } from "next";
import { Folder, FolderSkeleton } from "@/components/Folder";
import { PageTransition } from "@/components/PageTransition";
import { NewWorldForm } from "@/components/worlds/NewWorldForm";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "New world" };

async function NewWorld() {
  const user = await requireUser();
  return (
    <Folder ja="新しい世界" label="New world">
      <h1 className="mb-7 text-3xl">Start a world</h1>
      <NewWorldForm username={user.username} />
    </Folder>
  );
}

export default function NewWorldPage() {
  return (
    <PageTransition>
      <div className="pt-10 sm:pt-14">
        <Suspense fallback={<FolderSkeleton ja="新しい世界" label="New world" />}>
          <NewWorld />
        </Suspense>
      </div>
    </PageTransition>
  );
}
