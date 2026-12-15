import "server-only";
import bcrypt from "bcryptjs";

// bcryptjs is pure JavaScript, so it installs on any machine with no native
// build step. Cost 12 means 4096 rounds of work per hash; raise it as hardware
// gets faster. The cost is stored inside each hash, so old hashes keep working.
//
// bcrypt only reads the first 72 bytes of a password. The sign-up schema
// rejects longer ones, so nothing is silently cut off.
const COST = 12;

export const hashPassword = (password: string) => bcrypt.hash(password, COST);

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  try {
    return await bcrypt.compare(password, stored);
  } catch {
    // A malformed stored hash is just "not a match".
    return false;
  }
}

// Verified against when no account matches, so "no such account" and "wrong
// password" take about the same time and can't be told apart by timing.
let dummyHash: Promise<string> | undefined;
export const getDummyHash = () => (dummyHash ??= hashPassword("not-a-real-password"));
