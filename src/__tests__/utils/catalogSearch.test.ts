import { matchesCatalogSearch } from "../../utils/catalogSearch";

describe("Recherche du catalogue", () => {
  it("reconnaît accents, apostrophes, espaces et marque plus parfum", () => {
    const perfume = { name: "Terre d'Hermès Eau Givrée", brand: "Hermès" };
    expect(matchesCatalogSearch(perfume, "hermes eau givree")).toBe(true);
    expect(matchesCatalogSearch(perfume, "terre dhermes")).toBe(true);
    expect(matchesCatalogSearch({ name: "Althaïr", brand: "Parfums de Marly" }, "pdm althair")).toBe(true);
  });
  it("reconnaît les abréviations courantes et la ponctuation", () => {
    expect(matchesCatalogSearch({ name: "MYSLF EDP", brand: "Yves Saint Laurent" }, "YSL MYSLF")).toBe(true);
    expect(matchesCatalogSearch({ name: "9 PM", brand: "Afnan" }, "afnan 9pm")).toBe(true);
    expect(matchesCatalogSearch({ name: "Ombre Nomade", brand: "Louis Vuitton" }, "lv ombre")).toBe(true);
  });
  it("écarte les recherches sans correspondance", () => {
    expect(matchesCatalogSearch({ name: "Sauvage", brand: "Dior" }, "chanel sauvage")).toBe(false);
  });
});
