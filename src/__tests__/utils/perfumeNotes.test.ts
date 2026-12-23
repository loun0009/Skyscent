import { uniquePerfumeNotes } from "../../utils/perfumeNotes";

describe("Notes olfactives", () => {
  it("déduplique en préservant l'ordre et le premier libellé", () => {
    expect(uniquePerfumeNotes(["bergamote", "cèdre", " CÈDRE ", "lavande", "cèdre", "patchouli", " "]))
      .toEqual(["bergamote", "cèdre", "lavande", "patchouli"]);
  });
  it("accepte une liste vide ou absente", () => {
    expect(uniquePerfumeNotes([])).toEqual([]);
    expect(uniquePerfumeNotes(null)).toEqual([]);
  });
});
