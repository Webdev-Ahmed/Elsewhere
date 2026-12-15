import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { db } from "@/lib/db";

const COOKIE = "elsewhere_session";
const LIFETIME_MS = 30 * 24 * 60 * 60 * 1000;

// Only the hash is stored, so a leaked database can't be used to sign in.
const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + LIFETIME_MS);

  await db.session.create({ data: { tokenHash: hashToken(token), userId, expiresAt } });
  // Tidy up this user's old sessions while we're here.
  await db.session.deleteMany({ where: { userId, expiresAt: { lt: new Date() } } });

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(COOKIE);
}

/** Signs the person out everywhere except the browser making this request. */
export async function destroyOtherSessions(userId: string) {
  const token = (await cookies()).get(COOKIE)?.value;
  await db.session.deleteMany({
    where: { userId, ...(token ? { tokenHash: { not: hashToken(token) } } : {}) },
  });
}

export type CurrentUser = { id: string; username: string };

/**
 * The signed-in user, or null. Reads the cookie, so it needs a request and
 * must be rendered inside <Suspense>. Wrapped in cache() so the header and the
 * page share one lookup per request.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;

  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { id: true, expiresAt: true, user: { select: { id: true, username: true } } },
  });
  if (!session) return null;

  // The current time is different on every request, so it must not be baked
  // into a prerender.
  await io();
  if (session.expiresAt < new Date()) {
    await db.session.deleteMany({ where: { id: session.id } });
    return null;
  }
  return session.user;
});

/** The signed-in user, or a redirect to the sign-in page. Render inside <Suspense>. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");
  return user;
}
