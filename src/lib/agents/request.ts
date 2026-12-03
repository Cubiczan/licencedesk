import type { Exclusivity, Freshness, LicenceRequest, Territory, Use } from "../pricing";

const exclusivity = new Set(["non-exclusive", "sole", "exclusive"]);
const use = new Set(["internal", "commercial", "sublicensable"]);
const territory = new Set(["uk", "eu", "worldwide"]);
const freshness = new Set(["static", "monthly", "live"]);

export function licenceRequestFrom(search: URLSearchParams): LicenceRequest {
  const dataset = search.get("dataset")?.trim() || "";
  const records = Number(search.get("records") || "");
  const termMonths = Number(search.get("termMonths") || "12");
  const exclusivityValue = search.get("exclusivity") || "non-exclusive";
  const useValue = search.get("use") || "internal";
  const territoryValue = search.get("territory") || "uk";
  const freshnessValue = search.get("freshness") || "static";
  if (!exclusivity.has(exclusivityValue) || !use.has(useValue) || !territory.has(territoryValue) || !freshness.has(freshnessValue)) {
    throw new Error("One of exclusivity, use, territory or freshness is not a desk term.");
  }
  return {
    dataset,
    records,
    termMonths,
    exclusivity: exclusivityValue as Exclusivity,
    use: useValue as Use,
    territory: territoryValue as Territory,
    freshness: freshnessValue as Freshness,
  };
}
