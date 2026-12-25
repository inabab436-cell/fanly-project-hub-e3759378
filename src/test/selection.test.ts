import { describe, expect, it } from "vitest";
import { EMPTY_SELECTION, canStart, setFavorite, toggleExtra } from "@/lib/selection";

describe("artist selection", () => {
  it("requires a favorite artist before starting", () => {
    expect(canStart(EMPTY_SELECTION)).toBe(false);
    expect(canStart(setFavorite(EMPTY_SELECTION, "elissa"))).toBe(true);
  });

  it("allows at most 3 extra artists", () => {
    let sel = setFavorite(EMPTY_SELECTION, "elissa");
    for (const id of ["angham", "sherine", "nancy", "ahlam"]) sel = toggleExtra(sel, id);
    expect(sel.extras).toEqual(["angham", "sherine", "nancy"]);
  });

  it("keeps extras optional and separate from the favorite", () => {
    expect(toggleExtra(EMPTY_SELECTION, "angham").extras).toEqual([]);
    let sel = toggleExtra(setFavorite(EMPTY_SELECTION, "elissa"), "elissa");
    expect(sel.extras).toEqual([]);
    sel = setFavorite(toggleExtra(sel, "angham"), "angham");
    expect(sel).toEqual({ favorite: "angham", extras: [] });
  });
});
