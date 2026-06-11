const MAPSICON_BASE =
  'https://raw.githubusercontent.com/djaiss/mapsicon/master/all';

/** Mapsicon PNG silhouettes: `all/{iso2}/{size}.png` (not `{iso2}.png`). */
export function outlineUrlFor(iso2: string, size = 128): string {
  return `${MAPSICON_BASE}/${iso2.toLowerCase()}/${size}.png`;
}
