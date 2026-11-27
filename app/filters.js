// Deal maths and filtering: one clear job — turn the raw board into the list
// the shopper asked for. No network, no storage, pure functions.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function saved(deal) {
  return Math.max(0, deal.was - deal.price);
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

// The honest signal: a verdict from the discount alone, plus the evidence in
// the deal's own note. A small cut is labelled a routine sale, never dressed
// up as a doorbuster.
export function verdict(deal) {
  const pct = discountPct(deal);
  if (deal.flag === "lowest price yet") return { label: "Lowest price yet", cls: "v-lowest", blurb: "Best price this product has had, per the source that checked it." };
  if (pct >= 50) return { label: "Doorbuster", cls: "v-door", blurb: "Half price or better — the deepest cuts of the sale." };
  if (pct >= 30) return { label: "Strong deal", cls: "v-strong", blurb: "A real cut, well past the usual sale price." };
  if (pct >= 20) return { label: "Solid saving", cls: "v-solid", blurb: "A genuine saving, not a headline one." };
  return { label: "Routine sale", cls: "v-routine", blurb: "A small cut. Buy it only if you wanted it anyway." };
}

export function checkLabel(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: "UTC" });
  return day + " " + time + " UTC";
}

export const SORTS = {
  discount: { label: "Biggest % off", fn: (a, b) => discountPct(b) - discountPct(a) || saved(b) - saved(a) },
  saving: { label: "Biggest $ saving", fn: (a, b) => saved(b) - saved(a) },
  price: { label: "Lowest price", fn: (a, b) => a.price - b.price },
  verdict: { label: "Best verdict first", fn: (a, b) => discountPct(b) - discountPct(a) },
};

export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (state.minPct > 0 && discountPct(d) < state.minPct) return false;
    if (state.doorbusters && discountPct(d) < 50) return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const sort = SORTS[state.sort] || SORTS.discount;
  return [...list].sort(sort.fn);
}
