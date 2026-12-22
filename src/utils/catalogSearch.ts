import type { Perfume } from "../types";

const brandAliases: Record<string, string> = {
  "yves saint laurent": "ysl",
  "jean paul gaultier": "jpg",
  "louis vuitton": "lv",
  "parfums de marly": "pdm",
  "maison francis kurkdjian": "mfk",
  "giorgio armani": "emporio armani armani",
  "dolce gabbana": "d g dg",
};

function normalize(value: string) {
  return value.toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** A name, brand, or combination of both, regardless of accent or word order. */
export function matchesCatalogSearch(perfume: Pick<Perfume, "name" | "brand">, query: string): boolean {
  const search = normalize(query);
  if (!search) return true;
  const brand = normalize(perfume.brand);
  const text = `${normalize(perfume.name)} ${brand} ${brandAliases[brand] ?? ""}`;
  const compact = text.replace(/\s/g, "");
  return search.split(" ").every(word => text.includes(word) || compact.includes(word));
}
