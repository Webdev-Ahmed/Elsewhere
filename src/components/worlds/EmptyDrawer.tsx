import Link from "next/link";

/**
 * Shown when there are no worlds yet. An empty, dashed folder: when it is
 * hovered or focused a blank sheet rises out of it. Pressing it starts a world.
 */
export function EmptyDrawer() {
  return (
    <div className="max-w-md">
      <Link href="/new" className="drawer" aria-label="Start a world">
        <span aria-hidden className="drawer-sheet">
          <span className="block font-serif text-lg text-sumi-soft">Untitled world</span>
          <span className="mt-3 block h-px w-3/4 bg-sumi/25" />
          <span className="mt-3 block h-px w-1/2 bg-sumi/25" />
        </span>
        <span aria-hidden className="drawer-front">
          <span className="drawer-tab">Empty</span>
        </span>
      </Link>
    </div>
  );
}
