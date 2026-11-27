// Rendering: deal cards for the board and the full detail view.
//
// Every card shows the same evidence on the board and on its own page:
// product, store, sale price, usual price, discount, verdict with its
// reason, the source the price was read from, and when it was checked.
// Nothing is rendered from a remote fetch — all of it comes from data.js.
import { dealScore, formatPrice, formatPct, savings, verdictInfo } from "./verdict.js";
import { CHECKED_LABEL } from "./data.js";

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictBadge(deal) {
  const v = verdictInfo(deal);
  return `<span class="verdict verdict-${esc(deal.verdict)}" title="${esc(v.title)}">${esc(v.label)}</span>`;
}

function alsoAtLine(deal) {
  if (!deal.alsoAt || deal.alsoAt.length === 0) return "";
  const parts = deal.alsoAt
    .map((a) => `${esc(a.store)} ${formatPrice(a.price)}`)
    .join(" · ");
  return `<p class="also-at">Also at: ${parts}</p>`;
}

function codeLine(deal) {
  if (!deal.code) return "";
  return `<p class="code-line">Code <strong>${esc(deal.code)}</strong> at checkout</p>`;
}

export function dealCard(deal) {
  const score = dealScore(deal);
  return `<article class="deal-card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="eyebrow">${esc(deal.group)} · ${esc(deal.category)}</span>
      <span class="score" title="Deal score out of 100 — discount depth + verdict + saving">Score ${score}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <p class="card-blurb">${esc(deal.blurb || "")}</p>
    <p class="card-store">Sold by <strong>${esc(deal.store)}</strong></p>
    <div class="prices">
      <span class="sale">${formatPrice(deal.price)}</span>
      <span class="was"><s>${formatPrice(deal.was)}</s></span>
      <span class="pct">${formatPct(deal)}</span>
    </div>
    <p class="save-line">You save ${formatPrice(savings(deal))}</p>
    <div class="verdict-row">${verdictBadge(deal)}</div>
    <p class="evidence">${esc(deal.evidence)}</p>
    ${alsoAtLine(deal)}
    ${codeLine(deal)}
    <p class="checked">Checked ${esc(CHECKED_LABEL)} · ${esc(deal.source)}</p>
    <div class="card-actions">
      <a class="btn-store" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      <a class="btn-detail" href="#/deal/${esc(deal.id)}">Details</a>
    </div>
  </article>`;
}

export function dealDetail(deal, allDeals) {
  const score = dealScore(deal);
  const rivals = (deal.alsoAt || []).map((a) => ({ store: a.store, price: a.price }));
  rivals.push({ store: deal.store, price: deal.price });
  rivals.sort((a, b) => a.price - b.price);
  const compareRows = rivals
    .map(
      (r) =>
        `<tr${r.store === deal.store ? ' class="best-row"' : ""}><td>${esc(r.store)}</td><td>${formatPrice(r.price)}</td><td>${r.store === deal.store ? "This deal" : ""}</td></tr>`
    )
    .join("");
  const others = allDeals
    .filter((d) => d.group === deal.group && d.id !== deal.id)
    .slice(0, 3)
    .map((d) => `<li><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a> — ${esc(d.store)} ${formatPrice(d.price)} (${formatPct(d)})</li>`)
    .join("");
  return `<article class="detail">
    <p class="back"><a href="#/">← Back to all deals</a></p>
    <span class="eyebrow">${esc(deal.group)} · ${esc(deal.category)}</span>
    <h2>${esc(deal.title)}</h2>
    <p class="card-blurb">${esc(deal.blurb || "")}</p>
    <div class="detail-grid">
      <div class="detail-prices">
        <p class="sale big">${formatPrice(deal.price)}</p>
        <p class="was-line">Usually <s>${formatPrice(deal.was)}</s> — ${formatPct(deal)}, you save ${formatPrice(savings(deal))}</p>
        <p>Deal score <strong>${score} / 100</strong> (discount depth + verdict + saving)</p>
        <div class="verdict-row">${verdictBadge(deal)}</div>
        <p class="evidence">${esc(deal.evidence)}</p>
        ${codeLine(deal)}
        <a class="btn-store big" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} ↗</a>
      </div>
      <div class="detail-facts">
        <h3>Same product, other stores</h3>
        <table class="compare"><thead><tr><th>Store</th><th>Price</th><th></th></tr></thead><tbody>${compareRows}</tbody></table>
        <p class="fine">Prices above are the ones this board read on ${esc(CHECKED_LABEL)}; the other stores may have moved since.</p>
        <h3>How this price was checked</h3>
        <p>Checked ${esc(CHECKED_LABEL)}.</p>
        <p>Source: ${esc(deal.source)}.</p>
        <p>The sale price and the usual price are the ones that source showed on 27 November 2026. The store link opens a search for this exact product at ${esc(deal.store)} — if the price there no longer matches, the deal has moved and the checkout price wins.</p>
      </div>
    </div>
    ${others ? `<h3>More in ${esc(deal.group)}</h3><ul class="more-list">${others}</ul>` : ""}
  </article>`;
}
