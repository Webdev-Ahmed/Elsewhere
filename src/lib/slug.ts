/**
 * Turns a world's name into a URL-safe address: "The World of the Saints"
 * becomes "the-world-of-the-saints". Accents are dropped ("Café" is "cafe").
 * Names with no Latin letters or digits give an empty string, and the caller
 * picks a fallback.
 */
export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");
}
