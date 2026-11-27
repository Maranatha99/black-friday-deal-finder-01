// filters.js — one job: decide which deals match the current controls.
// A deal matches when its text, category, store and minimum discount all pass.

export function discountPercent(deal) {
  return Math.round(((deal.usual - deal.sale) / deal.usual) * 100);
}

export function savings(deal) {
  return +(deal.usual - deal.sale).toFixed(2);
}

export function money(value) {
  return "$" + value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function matchesQuery(deal, query) {
  if (!query) return true;
  const haystack = (deal.name + " " + deal.store + " " + deal.category).toLowerCase();
  return query.toLowerCase().trim().split(/\s+/).every((word) => haystack.includes(word));
}

export function filterDeals(deals, { query = "", category = "all", store = "all", minDiscount = 0 } = {}) {
  return deals.filter((deal) => {
    if (!matchesQuery(deal, query)) return false;
    if (category !== "all" && deal.category !== category) return false;
    if (store !== "all" && deal.store !== store) return false;
    if (discountPercent(deal) < minDiscount) return false;
    return true;
  });
}
