import { ArchiveDemo } from "@/components/ArchiveDemo";
import { ArchiveSections } from "@/components/ArchiveSections";
import { ClosingCta, HomeCta } from "@/components/HomeCta";
import { PageTransition } from "@/components/PageTransition";
import { Tanzaku } from "@/components/Tanzaku";

const steps = [
  {
    numeral: "一",
    title: "Name your world",
    text: "Give it a title, a genre and the period it covers. Keep it private while you draft, or share it when it is ready.",
  },
  {
    numeral: "二",
    title: "Write its entries",
    text: "Add a place, a person, an event or a piece of lore. Say what changed and when, and the record keeps each date.",
  },
  {
    numeral: "三",
    title: "Link them together",
    text: "Name one entry inside another. Each one then shows what points to it, so a reader can follow the world outward.",
  },
] as const;

export default function HomePage() {
  return (
    <PageTransition>
      <section className="mx-auto grid w-full max-w-6xl gap-14 px-5 pb-20 pt-14 sm:px-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-start md:pt-24">
        <div>
          <h1 className="text-balance text-[clamp(2.4rem,5.4vw,4.25rem)] leading-[1.15]">
            Every world keeps a record.
          </h1>
          <p className="mt-6 max-w-[34rem] text-lg text-sumi-soft">
            Elsewhere is an archive for fictional worlds. Write down its places, people, events and
            lore, link them together, and let readers find their way through the connections.
          </p>
          <div className="mt-9">
            <HomeCta />
          </div>
        </div>
        <Tanzaku />
      </section>

      <section className="border-t border-sumi/15">
        <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-16 md:py-24">
          <div className="md:self-start">
            <h2 className="text-balance text-3xl sm:text-4xl">Read a world by following its links.</h2>
            <div className="mt-6 max-w-md space-y-4 text-lg text-sumi-soft">
              <p>
                Every name in an entry can lead to its own record. A town links to its streets, a
                street to its shops, a person to the places they lived.
              </p>
              <p>
                Each record also shows which others point to it, and where it appears in the story.
                Start with Rudi, follow him to Nier Street, and see who else is on it.
              </p>
            </div>
          </div>
          <ArchiveDemo />
        </div>
      </section>

      <section className="border-t border-sumi/15">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 md:py-24">
          <div className="grid gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] md:gap-16">
            <h2 className="text-balance text-3xl sm:text-4xl">What an archive holds.</h2>
            <p className="max-w-lg text-lg text-sumi-soft md:pt-2">
              Every world is divided into five sections. An entry belongs to one of them, and can
              link to entries in any of the others.
            </p>
          </div>
          <div className="mt-10 md:mt-14">
            <ArchiveSections />
          </div>
        </div>
      </section>

      <section className="border-t border-sumi/15">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 md:py-24">
          <h2 className="max-w-xl text-balance text-3xl sm:text-4xl">A world grows one entry at a time.</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-12">
            {steps.map((step) => (
              <li key={step.title} className="stamp-step grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-4 md:block">
                <span aria-hidden lang="ja" className="stamp inline-block origin-bottom-left font-serif text-3xl leading-none text-sumi-soft md:mb-5 md:block md:text-4xl">
                  {step.numeral}
                </span>
                <div>
                  <h3 className="font-sans text-lg font-medium">{step.title}</h3>
                  <p className="mt-2 max-w-sm text-sumi-soft">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ClosingCta />
    </PageTransition>
  );
}
