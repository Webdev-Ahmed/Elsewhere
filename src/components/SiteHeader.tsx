import { Suspense } from "react";
import Link from "next/link";
import { AuthNav } from "./AuthNav";
import { Logo } from "./Logo";

export function SiteHeader() {
  return (
    <header className="h-(--header-h) border-b border-sumi/15">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <Link href="/" className="logo-link flex items-center gap-3">
          <Logo className="size-8" />
          <span className="font-serif text-lg tracking-[0.06em] sm:text-xl sm:tracking-[0.08em]">Elsewhere</span>
        </Link>
        {/* Reads the session cookie, so it streams in after the static page. */}
        <Suspense fallback={<div className="h-8 w-40" aria-hidden />}>
          <AuthNav />
        </Suspense>
      </div>
    </header>
  );
}
