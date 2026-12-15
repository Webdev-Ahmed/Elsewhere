import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { getCurrentUser } from "@/lib/auth/session";

/** Header links that depend on who is signed in. Render inside <Suspense>. */
export async function AuthNav() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <nav aria-label="Account" className="flex items-center gap-4 text-sm sm:gap-5">
        <Link href="/discover" className="linkish">
          Discover
        </Link>
        <Link href="/sign-in" className="nav-pill">
          Sign in
        </Link>
        <Link href="/sign-up" className="button !px-4 !py-1.5">
          Create account
        </Link>
      </nav>
    );
  }

  return (
    <div className="flex items-center gap-4 whitespace-nowrap text-sm sm:gap-5">
      <Link href="/discover" className="linkish">
        Discover
      </Link>
      <Link href="/worlds" className="linkish">
        Your worlds
      </Link>
      <Link href="/account" className="nav-pill !pl-1" aria-label={`Account: ${user.username}`}>
        <span aria-hidden className="grid size-6 place-items-center rounded-[1px] bg-dusk text-xs font-medium uppercase text-white">
          {user.username[0]}
        </span>
        <span className="hidden sm:inline">{user.username}</span>
        <span className="sm:hidden">Account</span>
      </Link>
      <form action={signOut}>
        <button type="submit" className="linkish">
          Sign out
        </button>
      </form>
    </div>
  );
}
