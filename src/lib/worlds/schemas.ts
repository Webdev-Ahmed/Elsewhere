import * as z from "zod";

// Slugs that could collide with pages the app may add under /username/.
const RESERVED_SLUGS = new Set(["new", "edit", "settings", "entries", "timeline", "search"]);

export const worldSchema = z.object({
  name: z.string().trim().min(1, "Give your world a name.").max(80, "Use 80 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Choose an address for your world.")
    .max(48, "Use 48 characters or fewer.")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens.")
    .refine((v) => !RESERVED_SLUGS.has(v), "That address is reserved."),
  description: z.string().trim().max(500, "Use 500 characters or fewer."),
  genre: z.string().trim().max(40, "Use 40 characters or fewer."),
  period: z.string().trim().max(60, "Use 60 characters or fewer."),
  visibility: z.enum(["PRIVATE", "PUBLIC"], "Choose who can read this world."),
});
