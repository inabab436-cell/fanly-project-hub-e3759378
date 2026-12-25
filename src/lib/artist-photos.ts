/**
 * Portraits by artist id; an artist without one falls back to her letter monogram.
 * Empty for now: the portraits lived in the original project's asset storage and
 * did not come across with the code. Add each as a CDN asset pointer under
 * src/assets/artists/ and map its url here.
 */
const PHOTOS: Readonly<Record<string, string>> = {};

export function artistPhoto(id: string): string | undefined {
  return PHOTOS[id];
}
