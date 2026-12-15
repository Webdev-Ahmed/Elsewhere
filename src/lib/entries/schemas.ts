import { z } from "zod";

export const TITLE_MAX = 120;
export const BODY_MAX = 50_000;

export const title = z.string().trim().min(1, "Give it a title.").max(TITLE_MAX, `Use ${TITLE_MAX} characters or fewer.`);
export const body = z.string().max(BODY_MAX, `That is too long: the limit is ${BODY_MAX.toLocaleString("en")} characters.`);

export const newEntrySchema = z.object({ title });
export const saveEntrySchema = z.object({ title, body });
