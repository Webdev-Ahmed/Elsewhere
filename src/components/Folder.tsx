import { type CSSProperties, type ReactNode } from "react";

type Props = {
  ja: string;
  label: string;
  /** Width of the paper, as a Tailwind max-width class. */
  width?: string;
  /** The folder's colour. */
  colour?: string;
  /** Stretch the folder to the bottom of the screen. */
  fill?: boolean;
  /** Replaces the single tab with a row of tabs (see WorldTabs). */
  tabs?: ReactNode;
  children: ReactNode;
};

/**
 * A card folder seen from the front, as wide as the page, with a tab. Whatever
 * goes inside is the paper sitting in it. The folder's front flap covers the
 * bottom edge of the paper, so the paper looks pulled partway out.
 */
export function Folder({ ja, label, width = "max-w-2xl", colour, fill, tabs, children }: Props) {
  const body = (
    <div className={`folder-body ${fill ? "flex flex-1 flex-col" : ""}`}>
      <div className={`mx-auto w-full ${width} ${fill ? "flex flex-1 flex-col" : ""}`}>
        <div className={`paper ${fill ? "flex-1" : ""}`}>{children}</div>
      </div>
    </div>
  );

  return (
    <section
      aria-label={label}
      className={fill ? "flex flex-1 flex-col" : "pb-14 sm:pb-20"}
      style={colour ? ({ "--folder-c": colour } as CSSProperties) : undefined}
    >
      {/* Tabs sit along the folder's top edge, starting near the left side of the
          screen, as on a real folder. A row, so more tabs can be added later. */}
      <div className="tab-row flex items-end gap-1 overflow-x-auto pl-4 sm:pl-8">
        {tabs ?? (
          <div aria-hidden className="folder-tab">
            <span lang="ja" className="font-serif text-lg">
              {ja}
            </span>
            <span className="text-sm tracking-[0.06em] text-white/75">{label}</span>
          </div>
        )}
      </div>
      {body}
    </section>
  );
}

/** The folder's footprint while the page behind it loads. */
export function FolderSkeleton({ ja, label, width, colour, fill }: Omit<Props, "children">) {
  return (
    <Folder ja={ja} label={label} width={width} colour={colour} fill={fill}>
      <div className="h-[26rem]" aria-hidden />
    </Folder>
  );
}
