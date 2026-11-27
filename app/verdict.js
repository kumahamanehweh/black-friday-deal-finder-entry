// Deal scoring and verdict labels.
//
// Score (0-100) = depth of the cut + strength of the verdict + size of the
// saving. The formula is deliberately open: anyone can recompute it from the
// sale price, the list price and the verdict.
//   discount share: up to 50 points (1 point per percent, capped at 50)
//   verdict bonus:  new low +30, strong +20, routine +5
//   saving share:    $25 saved = 1 point, capped at 20
export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return (deal.was - deal.price) / deal.was;
}

export function savings(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function dealScore(deal) {
  const depth = Math.min(50, discountPct(deal) * 100);
  const verdictBonus = { "new-low": 30, strong: 20, routine: 5 }[deal.verdict] || 0;
  const savingShare = Math.min(20, savings(deal) / 25);
  return Math.round(depth + verdictBonus + savingShare);
}

export const VERDICTS = {
  "new-low": { label: "NEW LOW", title: "Lowest price ever seen for this product" },
  strong: { label: "STRONG DEAL", title: "A deep cut or the best price of the season" },
  routine: { label: "ROUTINE SALE", title: "A small, honest cut — not a headline deal" },
};

export function verdictInfo(deal) {
  return VERDICTS[deal.verdict] || VERDICTS.routine;
}

export function formatPrice(n) {
  const s = n % 1 === 0 ? n.toFixed(0) : n.toFixed(2);
  return "$" + s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function formatPct(deal) {
  return Math.round(discountPct(deal) * 100) + "% off";
}
