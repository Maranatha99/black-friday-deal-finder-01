// sort.js — one job: order a list of deals the way the shopper asked.
// "discount" = biggest % off first, "savings" = most dollars saved first,
// "verdict" = new lows first, then strong deals, then routine sales,
// "price-asc" / "price-desc" = by sale price.

import { discountPercent, savings } from "./filters.js";

const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2 };

export const SORT_OPTIONS = [
  { value: "discount", label: "Biggest discount %" },
  { value: "savings", label: "Biggest savings $" },
  { value: "verdict", label: "Best verdict first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export function sortDeals(deals, mode = "discount") {
  const list = [...deals];
  switch (mode) {
    case "savings":
      return list.sort((a, b) => savings(b) - savings(a) || discountPercent(b) - discountPercent(a));
    case "verdict":
      return list.sort(
        (a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountPercent(b) - discountPercent(a),
      );
    case "price-asc":
      return list.sort((a, b) => a.sale - b.sale);
    case "price-desc":
      return list.sort((a, b) => b.sale - a.sale);
    case "discount":
    default:
      return list.sort((a, b) => discountPercent(b) - discountPercent(a) || savings(b) - savings(a));
  }
}
