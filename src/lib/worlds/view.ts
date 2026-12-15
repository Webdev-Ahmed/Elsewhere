export type View = "grid" | "list" | "stack";
export const VIEW_COOKIE = "elsewhere_worlds_view";
export const isView = (v: unknown): v is View => v === "grid" || v === "list" || v === "stack";
