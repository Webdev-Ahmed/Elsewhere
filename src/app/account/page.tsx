import { Suspense } from "react";
import type { Metadata } from "next";
import { io } from "next/cache";
import { Folder, FolderSkeleton } from "@/components/Folder";
import { PageTransition } from "@/components/PageTransition";
import { ChangePasswordForm, DeleteAccountForm, SignOutOthersForm } from "@/components/account/AccountForms";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Account" };

async function Account() {
  const { id } = await requireUser();
  await io();
  const [user, publicWorlds, privateWorlds, sessions] = await Promise.all([
    db.user.findUniqueOrThrow({ where: { id }, select: { username: true, email: true, createdAt: true } }),
    db.world.count({ where: { ownerId: id, visibility: "PUBLIC" } }),
    db.world.count({ where: { ownerId: id, visibility: "PRIVATE" } }),
    db.session.count({ where: { userId: id, expiresAt: { gt: new Date() } } }),
  ]);

  const rows: [string, string][] = [
    ["Username", user.username],
    ["Email", user.email],
    ["Member since", user.createdAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })],
    ["Worlds", `${publicWorlds + privateWorlds} (${publicWorlds} shared, ${privateWorlds} private)`],
  ];

  return (
    <Folder ja="私" label="Account" width="max-w-3xl">
      <h1 className="text-3xl">Your account</h1>

      <dl className="mt-6 border-t border-sumi/20">
        {rows.map(([k, v]) => (
          <div
            key={k}
            className="rule-row relative flex flex-wrap items-baseline justify-between gap-x-6 border-b border-sumi/20 py-3"
          >
            <dt className="text-sumi-soft">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 text-xl">Password</h2>
      <div className="mt-4">
        <ChangePasswordForm />
      </div>

      <h2 className="mt-12 text-xl">Where you are signed in</h2>
      <p className="mb-4 mt-2 max-w-md text-sumi-soft">
        {sessions === 1 ? "Only this browser." : `${sessions} browsers, including this one.`}
      </p>
      <SignOutOthersForm />

      <h2 className="mt-12 text-xl">Leave Elsewhere</h2>
      <div className="mt-4">
        <DeleteAccountForm username={user.username} />
      </div>
    </Folder>
  );
}

export default function AccountPage() {
  return (
    <PageTransition>
      <div className="pt-10 sm:pt-14">
        <Suspense fallback={<FolderSkeleton ja="私" label="Account" width="max-w-3xl" />}>
          <Account />
        </Suspense>
      </div>
    </PageTransition>
  );
}
