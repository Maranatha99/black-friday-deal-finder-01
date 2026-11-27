// render.js — one job: turn a list of deals into cards in the page, plus the
// headline stats and the detail dialog for one deal.

import { CHECKED_ON, DEALS } from "./deals.js";
import { discountPercent, money, savings } from "./filters.js";

const VERDICT_LABEL = {
  "new-low": "NEW LOW",
  strong: "STRONG DEAL",
  routine: "ROUTINE SALE",
};

export function verdictLabel(verdict) {
  return VERDICT_LABEL[verdict] || verdict;
}

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function dealCard(deal) {
  const pct = discountPercent(deal);
  const note = deal.note ? `<p class="deal-note">${esc(deal.note)}</p>` : "";
  return `
  <article class="deal-card" data-id="${esc(deal.id)}" tabindex="0" role="button" aria-label="Details for ${esc(deal.name)}">
    <div class="deal-top">
      <span class="deal-category">${esc(deal.category)}</span>
      <span class="verdict verdict-${esc(deal.verdict)}">${verdictLabel(deal.verdict)}</span>
    </div>
    <h3 class="deal-name">${esc(deal.name)}</h3>
    <p class="deal-store">${esc(deal.store)}</p>
    <div class="deal-prices">
      <span class="deal-sale">${money(deal.sale)}</span>
      <span class="deal-usual">${money(deal.usual)}</span>
      <span class="deal-pct">−${pct}%</span>
    </div>
    <p class="deal-save">You save ${money(savings(deal))}</p>
    <p class="deal-evidence">${esc(deal.evidence)}</p>
    ${note}
    <p class="deal-checked">Checked ${esc(CHECKED_ON)} · Source: ${esc(deal.source)}</p>
    <a class="deal-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>
  </article>`;
}

export function renderStats(container) {
  const totalSaved = DEALS.reduce((sum, d) => sum + savings(d), 0);
  const best = Math.max(...DEALS.map(discountPercent));
  const newLows = DEALS.filter((d) => d.verdict === "new-low").length;
  container.innerHTML = `
    <div class="stat"><span class="stat-num">${DEALS.length}</span><span class="stat-label">deals checked</span></div>
    <div class="stat"><span class="stat-num">${newLows}</span><span class="stat-label">new lows</span></div>
    <div class="stat"><span class="stat-num">−${best}%</span><span class="stat-label">biggest cut</span></div>
    <div class="stat"><span class="stat-num">${money(totalSaved)}</span><span class="stat-label">total savings</span></div>`;
}

export function renderDeals(container, deals, countLine) {
  if (deals.length === 0) {
    container.innerHTML = `<p class="empty">No deals match those filters. Try clearing the search or lowering the minimum discount.</p>`;
  } else {
    container.innerHTML = deals.map(dealCard).join("");
  }
  countLine.textContent = `Showing ${deals.length} of ${DEALS.length} deals · checked ${CHECKED_ON}`;
}

export function openDetail(dialog, deal) {
  const pct = discountPercent(deal);
  dialog.innerHTML = `
    <button class="dialog-close" aria-label="Close">✕</button>
    <span class="verdict verdict-${esc(deal.verdict)}">${verdictLabel(deal.verdict)}</span>
    <h2>${esc(deal.name)}</h2>
    <p class="deal-store">${esc(deal.category)} · ${esc(deal.store)}</p>
    <div class="deal-prices detail-prices">
      <span class="deal-sale">${money(deal.sale)}</span>
      <span class="deal-usual">${money(deal.usual)}</span>
      <span class="deal-pct">−${pct}%</span>
    </div>
    <p class="deal-save">You save ${money(savings(deal))} (${pct}% off the usual price of ${money(deal.usual)}).</p>
    <p class="deal-evidence">${esc(deal.evidence)}</p>
    ${deal.note ? `<p class="deal-note">${esc(deal.note)}</p>` : ""}
    <p class="deal-checked">Price checked ${esc(CHECKED_ON)} at ${esc(deal.store)}, as reported by ${esc(deal.source)}.</p>
    <a class="deal-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} →</a>`;
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
  dialog.showModal();
}
