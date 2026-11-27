// Routing: two views, driven by the hash.
//
//   #/                the deal board
//   #/deal/<deal-id>  one deal, with the cross-store compare table
//
// The board keeps its filter state while the user browses details and back.
import { deals } from "./data.js";
import { dealCard, dealDetail } from "./render.js";
import { applyFilters } from "./filters.js";

export function renderBoard(root, state, countLabel) {
  const rows = applyFilters(deals, state);
  const cards = rows.map(dealCard).join("\n");
  root.innerHTML =
    rows.length === 0
      ? `<p class="empty">No deals match those filters. Try clearing the search or a filter.</p>`
      : `<div class="deal-grid">${cards}</div>`;
  if (countLabel) {
    countLabel.textContent =
      rows.length === deals.length
        ? `${rows.length} deals`
        : `${rows.length} of ${deals.length} deals`;
  }
}

export function renderDetail(root, dealId) {
  const deal = deals.find((d) => d.id === dealId);
  if (!deal) {
    root.innerHTML = `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></p>`;
    return false;
  }
  root.innerHTML = dealDetail(deal, deals);
  return true;
}

export function route(root, state, countLabel) {
  const hash = window.location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const ok = renderDetail(root, m[1]);
    document.getElementById("controls").style.display = ok ? "none" : "";
    document.getElementById("best-strip").style.display = ok ? "none" : "";
    if (ok) window.scrollTo(0, 0);
    return;
  }
  document.getElementById("controls").style.display = "";
  document.getElementById("best-strip").style.display = "";
  renderBoard(root, state, countLabel);
}
