const WIKIMEDIA_COMMONS = 'upload.wikimedia.org/wikipedia/commons/';

/**
 * Resolves Wikimedia Commons file URLs to a scaled image via Special:FilePath
 * (more reliable than hand-built /thumb/ paths).
 */
export function monumentDisplayUrl(url: string, width = 640): string {
  if (!url.includes(WIKIMEDIA_COMMONS)) {
    return url;
  }

  const idx = url.indexOf(WIKIMEDIA_COMMONS);
  const path = url.slice(idx + WIKIMEDIA_COMMONS.length);
  const filename = path.split('/').pop() ?? '';
  if (!filename) return url;

  const decodedName = decodeURIComponent(filename);
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(decodedName)}?width=${width}`;
}
