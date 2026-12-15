"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Tab = { ja: string; label: string; section?: string };

/**
 * The tabs along a world's folder: the world itself, then one per kind of entry.
 * The open tab is the one whose address the page is on.
 */
export function WorldTabs({ base, worldLabel, tabs }: { base: string; worldLabel: string; tabs: Tab[] }) {
  const path = usePathname();
  const section = path.startsWith(`${base}/`) ? path.slice(base.length + 1).split("/")[0] : undefined;

  const current = (s?: string) => (s === section ? ("page" as const) : undefined);

  return (
    <nav aria-label="World sections" className="flex items-end gap-1">
      <Link href={base} aria-current={current(undefined)} className="folder-tab">
        <span lang="ja" className="font-serif text-lg">世界</span>
        <span className="text-sm tracking-[0.06em] text-white/75">{worldLabel}</span>
      </Link>
      {tabs.map((t) => (
        <Link
          key={t.section}
          href={`${base}/${t.section}`}
          aria-current={current(t.section)}
          className="folder-tab folder-tab-sm"
        >
          <span lang="ja" className="font-serif text-lg">{t.ja}</span>
          <span className="text-sm tracking-[0.06em] text-white/75">{t.label}</span>
        </Link>
      ))}
    </nav>
  );
}
