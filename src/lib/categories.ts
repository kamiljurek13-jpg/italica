import type { Lang } from "@/context/LanguageContext";

// The keys are the values stored in the database and used in URLs.
const LABELS: Record<string, Record<Lang, string>> = {
  biustonosze: { pl: "Biustonosze", en: "Bras" },
  majtki: { pl: "Majtki", en: "Briefs" },
  zestawy: { pl: "Zestawy", en: "Sets" },
  "piżamy": { pl: "Piżamy", en: "Pyjamas" },
  all: { pl: "Wszystkie produkty", en: "All products" },
};

export const categoryLabel = (category: string, lang: Lang) =>
  LABELS[category.toLowerCase()]?.[lang] ?? category;
