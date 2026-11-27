// Search, filter and sort state for the deal board.
//
// The state is plain data, so it can be driven from the controls on the page
// or from the URL query string (?q=, ?group=, ?store=, ?minoff=, ?sort=).
// applyFilters is a pure function of (deals, state) and is tested by hand
// against the live board before every submission.
import { dealScore, discountPct } from "./verdict.js";

export const GROUPS = [
  "All",
  "Tech",
  "Audio",
  "Gaming",
  "Kitchen",
  "Home",
  "Wearables",
  "Fashion",
  "Beauty",
  "Travel",
  "Hobby & Pets",
];

export const SORTS = [
  { value: "score", label: "Best deal first" },
  { value: "pct", label: "Biggest % off" },
  { value: "save", label: "Biggest $ saving" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

export function defaultState() {
  return { q: "", group: "All", store: "All", minOff: 0, sort: "score" };
}

export function stateFromQuery(search) {
  const p = new URLSearchParams(search || "");
  const s = defaultState();
  if (p.get("q")) s.q = p.get("q");
  if (p.get("group") && GROUPS.includes(p.get("group"))) s.group = p.get("group");
  if (p.get("store")) s.store = p.get("store");
  const m = parseInt(p.get("minoff") || "0", 10);
  if (m > 0) s.minOff = m;
  if (p.get("sort") && SORTS.some((x) => x.value === p.get("sort"))) s.sort = p.get("sort");
  return s;
}

export function storeOptions(deals) {
  const seen = new Set();
  const out = ["All"];
  for (const d of deals) {
    if (!seen.has(d.store)) {
      seen.add(d.store);
      out.push(d.store);
    }
  }
  return out;
}

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let rows = deals.filter((d) => {
    if (state.group !== "All" && d.group !== state.group) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountPct(d) * 100 < state.minOff) return false;
    if (q) {
      const hay = [d.title, d.store, d.category, d.group, d.blurb || "", d.verdict]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    pct: (a, b) => discountPct(b) - discountPct(a),
    save: (a, b) => (b.was - b.price) - (a.was - a.price),
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
  }[state.sort] || (() => 0);
  return rows.slice().sort(by);
}
