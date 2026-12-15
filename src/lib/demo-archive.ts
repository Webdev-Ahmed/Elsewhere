/**
 * A small sample archive for the home page, drawn from the opening of
 * "The World of The Saints" (the prologue and Chapter 01). It stands in for
 * what a real world's archive will hold. Everything here comes from that text.
 */

export type EntryId =
  | "rudi"
  | "eli"
  | "howy"
  | "delila"
  | "howys-floral"
  | "delilas-bakery"
  | "nier-street"
  | "raffauzer"
  | "koll-river"
  | "the-saints";

/** Plain text, or a name that links to another entry. */
export type Segment = string | { to: EntryId; text: string };

export type Entry = {
  id: EntryId;
  title: string;
  /** What kind of record this is and where it sits, e.g. "Street in Raffauzer". */
  subtitle: Segment[];
  paragraphs: Segment[][];
  /** Where the entry shows up in the story, kept apart from the description. */
  appearances?: { where: string; text: string }[];
};

const link = (to: EntryId, text: string): Segment => ({ to, text });

export const startId: EntryId = "rudi";

export const entries: Record<EntryId, Entry> = {
  rudi: {
    id: "rudi",
    title: "Rudi",
    subtitle: ["Person in ", link("raffauzer", "Raffauzer")],
    paragraphs: [
      [
        "A boy who most evenings sits on a bench on ",
        link("nier-street", "Nier Street"),
        ", watching the small colourful fish in the ",
        link("koll-river", "Koll"),
        " while he eats a Miteca bun. He bows to his elders out of respect, and he likes to sketch flowers.",
      ],
      [
        "He is a regular at ",
        link("delilas-bakery", "Delila's Bakery"),
        ", where ",
        link("delila", "Delila"),
        " makes him a bun with extra filling. ",
        link("howy", "Howy"),
        " lends him flowers to draw. His mother is ",
        link("eli", "Eli"),
        ", and his father has been teaching him about the plants in the hills upstream.",
      ],
    ],
    appearances: [
      { where: "Prologue", text: "Seen on the bench with a Miteca bun, most evenings." },
      {
        where: "Chapter 01",
        text: "Talks with Howy and Delila outside their shops, then leaves to get home.",
      },
    ],
  },

  eli: {
    id: "eli",
    title: "Eli",
    subtitle: ["Person in ", link("raffauzer", "Raffauzer")],
    paragraphs: [
      [
        "The mother of ",
        link("rudi", "Rudi"),
        ". Rudi says she is as energetic as ever. She is opening a trinket shop, and the opening ceremony is at the weekend.",
      ],
      ["Rudi has invited ", link("howy", "Howy"), " and ", link("delila", "Delila"), " to come."],
    ],
  },

  howy: {
    id: "howy",
    title: "Howy",
    subtitle: ["Person on ", link("nier-street", "Nier Street")],
    paragraphs: [
      [
        "The florist who runs ",
        link("howys-floral", "Howy's Floral"),
        ". He is warm and teasing with ",
        link("rudi", "Rudi"),
        ", and trades jokes with his neighbour ",
        link("delila", "Delila"),
        ", who calls him an oldie.",
      ],
    ],
  },

  delila: {
    id: "delila",
    title: "Delila",
    subtitle: ["Person on ", link("nier-street", "Nier Street")],
    paragraphs: [
      [
        "The baker at ",
        link("delilas-bakery", "Delila's Bakery"),
        ". She makes Miteca buns, and she keeps a secret batch with extra filling for ",
        link("rudi", "Rudi"),
        ".",
      ],
    ],
  },

  "howys-floral": {
    id: "howys-floral",
    title: "Howy's Floral",
    subtitle: ["Shop on ", link("nier-street", "Nier Street")],
    paragraphs: [
      [
        "A flower shop run by ",
        link("howy", "Howy"),
        ". It sits between ",
        link("delilas-bakery", "Delila's Bakery"),
        " and a rusty old storage chamber, with a bench out front facing the water.",
      ],
    ],
  },

  "delilas-bakery": {
    id: "delilas-bakery",
    title: "Delila's Bakery",
    subtitle: ["Shop on ", link("nier-street", "Nier Street")],
    paragraphs: [
      [
        "The bakery of ",
        link("delila", "Delila"),
        ", next door to ",
        link("howys-floral", "Howy's Floral"),
        ". A bell above the door chimes when she steps out. It is where ",
        link("rudi", "Rudi"),
        " gets his Miteca buns.",
      ],
    ],
  },

  "nier-street": {
    id: "nier-street",
    title: "Nier Street",
    subtitle: ["Street in ", link("raffauzer", "Raffauzer")],
    paragraphs: [
      [
        "A street that curls around the embankment of the ",
        link("koll-river", "Koll"),
        ". Shops line up facing the river, with a row of neatly spaced benches between them and the water.",
      ],
      [
        "Among the shops are ",
        link("howys-floral", "Howy's Floral"),
        " and ",
        link("delilas-bakery", "Delila's Bakery"),
        ".",
      ],
    ],
    appearances: [
      { where: "Prologue", text: "Described for the first time, bench by bench." },
      { where: "Chapter 01", text: "Where Rudi, Howy and Delila meet one evening." },
    ],
  },

  raffauzer: {
    id: "raffauzer",
    title: "Raffauzer",
    subtitle: ["Town in The World of The Saints"],
    paragraphs: [
      [
        "A town on the embankment of the ",
        link("koll-river", "Koll River"),
        ", ruled by ",
        link("the-saints", "the Saints"),
        " like every other town in the world. ",
        link("nier-street", "Nier Street"),
        " runs along the water.",
      ],
      [
        "Few Half-Saints are seen here, and a Saint has hardly ever been seen at all. The elders swear they saw one once, when they were young.",
      ],
    ],
  },

  "koll-river": {
    id: "koll-river",
    title: "Koll River",
    subtitle: ["River in The World of The Saints"],
    paragraphs: [
      [
        "A famously sinuous river. ",
        link("raffauzer", "Raffauzer"),
        " lies along its embankment, and ",
        link("nier-street", "Nier Street"),
        " curls around it. Schools of small colourful fish pass by.",
      ],
    ],
  },

  "the-saints": {
    id: "the-saints",
    title: "The Saints",
    subtitle: ["Lore of The World of The Saints"],
    paragraphs: [
      [
        "The beings who rule every town in the world, including ",
        link("raffauzer", "Raffauzer"),
        ". Below them are the Half-Saints, who are the only bridge to the common people at the bottom of the ladder.",
      ],
      [
        "How the Saints got their power is unknown. Old folk in the country say they journeyed to meet the Goddess of Time and Space. Others say they did terrible things to pay for it.",
      ],
    ],
    appearances: [{ where: "Prologue", text: "The hierarchy and the rumours about its origin." }],
  },
};

/** The entries that mention this one, worked out from their links. */
export function linkedFrom(id: EntryId): EntryId[] {
  return Object.values(entries)
    .filter((entry) =>
      [entry.subtitle, ...entry.paragraphs]
        .flat()
        .some((segment) => typeof segment !== "string" && segment.to === id),
    )
    .map((entry) => entry.id);
}
