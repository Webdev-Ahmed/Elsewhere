import * as z from "zod";

// Usernames appear in URLs (/username/world), so they stay URL-safe and are
// stored lowercase. Names the app may want for its own routes are reserved.
const RESERVED = new Set([
  "about", "account", "admin", "api", "app", "archive", "discover", "explore",
  "help", "home", "login", "logout", "new", "privacy", "search", "settings",
  "sign-in", "sign-out", "sign-up", "signin", "signout", "signup", "support",
  "terms", "worlds",
]);

export const username = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Use at least 3 characters.")
  .max(24, "Use 24 characters or fewer.")
  .regex(/^[a-z0-9-]+$/, "Use only letters, numbers and hyphens.")
  .refine((v) => !v.startsWith("-") && !v.endsWith("-"), "Don't start or end with a hyphen.")
  .refine((v) => !RESERVED.has(v), "That username is reserved.");

// Length is what matters for passwords, so there are no composition rules.
// bcrypt ignores everything past 72 bytes, so longer passwords are refused
// instead of being silently cut short. This also stops huge inputs.
export const password = z
  .string()
  .min(10, "Use at least 10 characters.")
  .refine((v) => new TextEncoder().encode(v).length <= 72, "Use 72 bytes or fewer (about 72 characters).");

export const signUpSchema = z.object({
  username,
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Enter a valid email address.")),
  password,
});

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(128),
    next: password,
  })
  .refine((v) => v.current !== v.next, { path: ["next"], message: "Choose a password you haven't used here." });

export const signInSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1, "Enter your username or email.").max(254),
  password: z.string().min(1, "Enter your password.").max(128),
});
