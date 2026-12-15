import { sections } from "@/lib/sections";

const about: Record<(typeof sections)[number]["slug"], { text: string; example: string }> = {
  places: {
    text: "Towns, streets, buildings and rivers, each placed inside the one that holds it.",
    example: "Raffauzer, then Nier Street, then Delila's Bakery",
  },
  people: {
    text: "Characters, with the places they lived and the events they took part in.",
    example: "Rudi, who sits by the river most evenings",
  },
  events: {
    text: "Things that happened: when, where, and who was there.",
    example: "The opening of Eli's trinket shop",
  },
  lore: {
    text: "Customs, beliefs, myths and the in-world texts that carry them.",
    example: "How the Saints got their power",
  },
  timeline: {
    text: "Every dated record from every entry, in order, across the whole world.",
    example: "Eli's shop opens, then what follows",
  },
};

/** The five kinds of entry, one ruled row each. */
export function ArchiveSections() {
  return (
    <ul className="border-t border-sumi/20">
      {sections.map((s) => (
        <li
          key={s.slug}
          className="rule-row relative grid grid-cols-[4.5rem_minmax(0,1fr)] gap-x-5 gap-y-1 border-b border-sumi/20 py-6 sm:grid-cols-[6.5rem_minmax(0,1fr)_minmax(0,17rem)] sm:items-baseline sm:gap-x-8"
        >
          <p lang="ja" className="font-serif text-2xl leading-tight sm:text-3xl">
            {s.ja}
          </p>
          <div className="sm:col-span-2 sm:grid sm:grid-cols-subgrid sm:items-baseline">
            <div>
              <h3 className="font-sans text-lg font-medium">{s.en}</h3>
              <p className="mt-1 text-sumi-soft">{about[s.slug].text}</p>
            </div>
            <p className="mt-2 text-sm text-sumi-soft sm:mt-0">
              <span className="text-sumi">For example:</span> {about[s.slug].example}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
