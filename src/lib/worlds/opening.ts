/**
 * A tiny hand-off between the animation that opens a world and the world page
 * that arrives underneath it. The animation registers itself here; the page says
 * when its folder is on screen, and learns when the animation lets go of it.
 */
type Pending = { markReady: () => void; revealed: Promise<void> };

let pending: Pending | null = null;

export const registerOpening = (p: Pending | null) => {
  pending = p;
};

/** Called by the world page once its folder has mounted. Returns null when the page was not opened by the animation. */
export function worldMounted(): Promise<void> | null {
  if (!pending) return null;
  pending.markReady();
  return pending.revealed;
}
