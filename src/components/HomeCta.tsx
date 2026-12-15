import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth/session";

function Buttons() {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <Link href="/sign-up" className="button inline-block">
        Create an account
      </Link>
      <Link href="/sign-in" className="linkish">
        Sign in
      </Link>
    </div>
  );
}

// Signed-in visitors already have an account, so there is nothing to ask of them.
async function Actions() {
  if (await getCurrentUser()) {
    return (
      <Link href="/new" className="button inline-block">
        Start a world
      </Link>
    );
  }
  return <Buttons />;
}

async function ClosingBody() {
  if (await getCurrentUser()) return null;
  return (
    <section className="border-t border-sumi/15">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-7 px-5 py-16 sm:px-8 md:py-24">
        <h2 className="max-w-xl text-balance text-3xl sm:text-4xl">Start the record of your world.</h2>
        <Buttons />
      </div>
    </section>
  );
}

/** The closing call to action: a whole section, shown only to visitors who are signed out. */
export function ClosingCta() {
  return (
    <Suspense fallback={<div className="h-72 border-t border-sumi/15" aria-hidden />}>
      <ClosingBody />
    </Suspense>
  );
}

/** Sign-up and sign-in links. Reads the session, so it streams in behind a boundary. */
export function HomeCta() {
  return (
    <Suspense fallback={<div className="h-11" aria-hidden />}>
      <Actions />
    </Suspense>
  );
}
