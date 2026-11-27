// Bootstrap: wire the controls, the best-deals strip and the router.
//
// All data lives in data.js; nothing is fetched at runtime. The board works
// with JavaScript disabled only as a list — the search, filters and sorting
// need the scripts, which is why the page says so in the footer.
import { deals, CHECKED_LABEL } from "./data.js";
import { dealScore, formatPrice, formatPct } from "./verdict.js";
import { GROUPS, SORTS, defaultState, stateFromQuery, storeOptions, applyFilters } from "./filters.js";
import { route, renderBoard } from "./views.js";

const root = document.getElementById("board");
const countLabel = document.getElementById("result-count");
const state = stateFromQuery(window.location.search);

function render() {
  route(root, state, countLabel);
}

function buildBestStrip() {
  const top = applyFilters(deals, { ...state, sort: "score" }).slice(0, 3);
  const el = document.getElementById("best-list");
  el.innerHTML = top
    .map(
      (d, i) =>
        `<li><a href="#/deal/${d.id}"><span class="best-rank">${i + 1}</span> ${d.title} — <strong>${formatPrice(d.price)}</strong> <s>${formatPrice(d.was)}</s> (${formatPct(d)}) · ${d.store}</a></li>`
    )
    .join("");
}

function buildControls() {
  const q = document.getElementById("search");
  const group = document.getElementById("group");
  const store = document.getElementById("store");
  const minoff = document.getElementById("minoff");
  const sort = document.getElementById("sort");

  q.value = state.q;
  group.innerHTML = GROUPS.map(
    (g) => `<option value="${g}"${g === state.group ? " selected" : ""}>${g}</option>`
  ).join("");
  store.innerHTML = storeOptions(deals)
    .map((s) => `<option value="${s}"${s === state.store ? " selected" : ""}>${s === "All" ? "All stores" : s}</option>`)
    .join("");
  minoff.innerHTML = [0, 20, 30, 40, 50]
    .map(
      (m) =>
        `<option value="${m}"${m === state.minOff ? " selected" : ""}>${m === 0 ? "Any discount" : m + "% off or more"}</option>`
    )
    .join("");
  sort.innerHTML = SORTS.map(
    (s) => `<option value="${s.value}"${s.value === state.sort ? " selected" : ""}>${s.label}</option>`
  ).join("");

  q.addEventListener("input", () => {
    state.q = q.value;
    render();
  });
  group.addEventListener("change", () => {
    state.group = group.value;
    render();
  });
  store.addEventListener("change", () => {
    state.store = store.value;
    render();
  });
  minoff.addEventListener("change", () => {
    state.minOff = parseInt(minoff.value, 10);
    render();
  });
  sort.addEventListener("change", () => {
    state.sort = sort.value;
    render();
  });
}

function buildStats() {
  const stores = new Set(deals.map((d) => d.store));
  const groups = new Set(deals.map((d) => d.group));
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  const totalSaved = deals.reduce((s, d) => s + Math.max(0, d.was - d.price), 0);
  document.getElementById("stat-deals").textContent = deals.length;
  document.getElementById("stat-stores").textContent = stores.size;
  document.getElementById("stat-groups").textContent = groups.size;
  document.getElementById("stat-newlows").textContent = newLows;
  document.getElementById("stat-saved").textContent = formatPrice(totalSaved);
  document.getElementById("checked-line").textContent =
    "Every price on this page was read on " + CHECKED_LABEL + " from the source named on each deal.";
  const best = applyFilters(deals, { ...state, sort: "score" })[0];
  document.getElementById("top-score").textContent = best ? dealScore(best) : "—";
}

buildControls();
buildStats();
buildBestStrip();
render();
window.addEventListener("hashchange", render);
