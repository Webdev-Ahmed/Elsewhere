import { sections } from "@/lib/sections";

/** The sections that hold written entries. The timeline is built from them later. */
export const entrySections = [
  { slug: "places", type: "PLACE", en: "Places", ja: "場所", one: "place" },
  { slug: "people", type: "PERSON", en: "People", ja: "人物", one: "person" },
  { slug: "events", type: "EVENT", en: "Events", ja: "出来事", one: "event" },
  { slug: "lore", type: "LORE", en: "Lore", ja: "伝承", one: "piece of lore" },
] as const;

export type EntrySection = (typeof entrySections)[number];

export const entrySection = (slug: string): EntrySection | undefined =>
  entrySections.find((s) => s.slug === slug);

export const timelineSection = sections.find((s) => s.slug === "timeline")!;
