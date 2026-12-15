// Muted Japanese colours for a world's folder: indigo, wisteria, rose and sage.
export const FOLDER_COLOURS = ["#46526c", "#6b5a82", "#9a5262", "#5f7566"] as const;

/** Colours are handed out from the oldest world, so a world keeps its colour as newer ones are added. */
export const colourForAge = (olderWorlds: number) => FOLDER_COLOURS[olderWorlds % FOLDER_COLOURS.length];
