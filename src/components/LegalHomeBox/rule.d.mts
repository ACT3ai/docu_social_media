export type HomeDoc = {changed: string; url: string};
export type HomeDocs = {terms?: HomeDoc; privacy?: HomeDoc};
/** rows: one or two, without the chevron. */
export type HomeNotice = {rows: string[]; href: string; lastChanged: string};
export function homeNotice(docs?: HomeDocs, now?: Date): HomeNotice | null;
