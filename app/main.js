// main.js — one job: wire the controls to the deal list and keep the page state
// in the URL hash, so a filtered or sorted view can be linked and screenshotted.

import { CATEGORIES, CHECKED_ON, DEALS, STORES } from "./deals.js";
import { filterDeals } from "./filters.js";
import { SORT_OPTIONS, sortDeals } from "./sort.js";
import { openDetail, renderDeals, renderStats } from "./render.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const storeSelect = document.getElementById("store");
const minDiscountSelect = document.getElementById("min-discount");
const sortSelect = document.getElementById("sort");
const clearButton = document.getElementById("clear-filters");
const dialog = document.getElementById("deal-dialog");

function fillOptions(select, values, allLabel) {
  for (const value of values) {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  }
  select.insertAdjacentHTML("afterbegin", `<option value="all">${allLabel}</option>`);
}

fillOptions(categorySelect, CATEGORIES, "All categories");
fillOptions(storeSelect, STORES, "All stores");
for (const option of SORT_OPTIONS) {
  const el = document.createElement("option");
  el.value = option.value;
  el.textContent = option.label;
  sortSelect.appendChild(el);
}

function readStateFromHash() {
  const params = new URLSearchParams(location.hash.slice(1));
  return {
    query: params.get("q") || "",
    category: params.get("cat") || "all",
    store: params.get("store") || "all",
    minDiscount: Number(params.get("min") || 0),
    sort: params.get("sort") || "discount",
  };
}

function writeStateToHash(state) {
  const params = new URLSearchParams();
  if (state.query) params.set("q", state.query);
  if (state.category !== "all") params.set("cat", state.category);
  if (state.store !== "all") params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "discount") params.set("sort", state.sort);
  const hash = params.toString();
  history.replaceState(null, "", hash ? "#" + hash : location.pathname + location.search);
}

function currentState() {
  return {
    query: searchInput.value,
    category: categorySelect.value,
    store: storeSelect.value,
    minDiscount: Number(minDiscountSelect.value),
    sort: sortSelect.value,
  };
}

function applyState(state) {
  searchInput.value = state.query;
  categorySelect.value = state.category;
  storeSelect.value = state.store;
  minDiscountSelect.value = String(state.minDiscount);
  sortSelect.value = state.sort;
  const filtered = filterDeals(DEALS, state);
  renderDeals(grid, sortDeals(filtered, state.sort), countLine);
}

function refreshFromControls() {
  const state = currentState();
  writeStateToHash(state);
  const filtered = filterDeals(DEALS, state);
  renderDeals(grid, sortDeals(filtered, state.sort), countLine);
}

for (const control of [searchInput, categorySelect, storeSelect, minDiscountSelect, sortSelect]) {
  control.addEventListener("input", refreshFromControls);
  control.addEventListener("change", refreshFromControls);
}

clearButton.addEventListener("click", () => {
  applyState({ query: "", category: "all", store: "all", minDiscount: 0, sort: "discount" });
  writeStateToHash(currentState());
});

grid.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (link) return; // let the store link work normally
  const card = event.target.closest(".deal-card");
  if (!card) return;
  const deal = DEALS.find((d) => d.id === card.dataset.id);
  if (deal) openDetail(dialog, deal);
});

grid.addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const card = event.target.closest(".deal-card");
  if (!card) return;
  const deal = DEALS.find((d) => d.id === card.dataset.id);
  if (deal) openDetail(dialog, deal);
});

dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});

document.getElementById("checked-date").textContent = CHECKED_ON;
renderStats(document.getElementById("stats"));
applyState(readStateFromHash());
