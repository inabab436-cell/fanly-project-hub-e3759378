/** Rules for choosing artists: one favorite is required, extras are optional. */
export const MAX_EXTRAS = 3;

export type Selection = {
  favorite: string | null;
  extras: string[];
};

export const EMPTY_SELECTION: Selection = { favorite: null, extras: [] };

export function setFavorite(sel: Selection, id: string): Selection {
  return { favorite: id, extras: sel.extras.filter((e) => e !== id) };
}

export function toggleExtra(sel: Selection, id: string): Selection {
  if (sel.favorite === null || id === sel.favorite) return sel;
  if (sel.extras.includes(id)) {
    return { ...sel, extras: sel.extras.filter((e) => e !== id) };
  }
  if (sel.extras.length >= MAX_EXTRAS) return sel;
  return { ...sel, extras: [...sel.extras, id] };
}

export function canStart(sel: Selection): boolean {
  return sel.favorite !== null;
}
