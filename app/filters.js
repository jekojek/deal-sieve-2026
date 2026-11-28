// DealSieve filters — pure functions: discount math, the honest verdict,
// the deal score, and search / filter / sort. No DOM here, so every rule
// is testable on its own.

import { DEALS } from "./data.js";

/** Percent off, rounded to one decimal. */
export function discountPct(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 1000) / 10;
}

/** Dollars saved. */
export function dollarsSaved(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

/**
 * The honest verdict. "Lowest ever" is only ever used when a named source
 * said the price is a record low (deal.recordLow) — never from the discount
 * alone. Everything else is tiered purely by discount size.
 */
export function verdict(deal) {
  const pct = discountPct(deal);
  if (deal.recordLow) return { label: "Lowest ever", tier: "lowest", why: "A source calls this the lowest price ever for this product." };
  if (pct >= 40) return { label: "Strong deal", tier: "strong", why: pct + "% off — a deep cut by any measure." };
  if (pct >= 20) return { label: "Good deal", tier: "good", why: pct + "% off — a real saving, not a routine markdown." };
  return { label: "Routine sale", tier: "routine", why: "Only " + pct + "% off — a small cut; buy it because you want the product, not the discount." };
}

/**
 * Deal score, 0–100, used for the default sort. Discount carries the most
 * weight, dollars saved next (capped so a $1,700 TV cut cannot swamp
 * everything), and a verified record low earns a bonus.
 */
export function dealScore(deal) {
  const pct = discountPct(deal);
  const savedPart = Math.min(dollarsSaved(deal) / 10, 25);
  const lowBonus = deal.recordLow ? 15 : 0;
  return Math.round(pct * 0.6 + savedPart + lowBonus);
}

/** Lowest price across the deal's own store and every store in alsoAt. */
export function bestPrice(deal) {
  let best = { store: deal.store, price: deal.price };
  for (const other of deal.alsoAt || []) {
    if (other.price < best.price) best = other;
  }
  return best;
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Apply the current controls to the deal list.
 * filters: { q, category, store, minDiscount, sort }
 * sort: "score" | "pct" | "saved" | "price"
 */
export function applyFilters(filters) {
  const q = (filters.q || "").trim().toLowerCase();
  let list = DEALS.filter((deal) => {
    if (filters.category && deal.category !== filters.category) return false;
    if (filters.store && deal.store !== filters.store) return false;
    if (filters.minDiscount && discountPct(deal) < filters.minDiscount) return false;
    if (q) {
      const hay = (deal.title + " " + deal.store + " " + deal.category).toLowerCase();
      if (!q.split(/\s+/).every((word) => hay.includes(word))) return false;
    }
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    pct: (a, b) => discountPct(b) - discountPct(a),
    saved: (a, b) => dollarsSaved(b) - dollarsSaved(a),
    price: (a, b) => a.price - b.price,
  }[filters.sort || "score"];
  return [...list].sort(by);
}

/** Totals for the stats strip, computed from the full list. */
export function totals() {
  const saved = DEALS.reduce((sum, d) => sum + dollarsSaved(d), 0);
  const avg = DEALS.reduce((sum, d) => sum + discountPct(d), 0) / DEALS.length;
  return {
    count: DEALS.length,
    totalSaved: Math.round(saved),
    avgDiscount: Math.round(avg),
    stores: new Set(DEALS.map((d) => d.store)).size,
  };
}
