// DealSieve render — turns deals into HTML. No data fetching, no network:
// everything on screen comes from data.js through filters.js.

import { CHECKED_DATE, SALE_ENDS } from "./data.js";
import { discountPct, dollarsSaved, verdict, dealScore, bestPrice, money } from "./filters.js";

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function verdictBadge(deal) {
  const v = verdict(deal);
  return `<span class="verdict verdict-${v.tier}">${v.label}</span>`;
}

function storeChip(store) {
  return `<span class="store store-${store.toLowerCase().replaceAll(" ", "-")}">${store}</span>`;
}

function cardHtml(deal) {
  const pct = discountPct(deal);
  const saved = dollarsSaved(deal);
  const score = dealScore(deal);
  const best = bestPrice(deal);
  const cheapestNote =
    best.store !== deal.store
      ? `<p class="cheaper">Cheaper at ${best.store}: ${money(best.price)} — see the deal page</p>`
      : "";
  return `<article class="card">
    <div class="card-top">
      <span class="cat">${deal.category}</span>
      ${storeChip(deal.store)}
      ${verdictBadge(deal)}
    </div>
    <h3 class="card-title"><a href="#/deal/${deal.id}">${esc(deal.title)}</a></h3>
    <p class="price-row">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </p>
    <p class="saved">You save ${money(saved)}</p>
    <p class="score"><span class="score-bar"><span style="width:${score}%"></span></span> Deal score ${score}/100</p>
    ${cheapestNote}
    <p class="checked">Checked ${CHECKED_DATE} · Source: ${esc(deal.source.name)}</p>
    <div class="card-actions">
      <a class="btn btn-primary" href="#/deal/${deal.id}">View deal</a>
      <a class="btn" href="${deal.url}" target="_blank" rel="noopener">See at ${deal.store} ↗</a>
    </div>
  </article>`;
}

/** The deal list. `meta` describes the active filter for the result line. */
export function renderList(el, deals, meta) {
  const bits = [];
  if (meta.q) bits.push(`matching “${esc(meta.q)}”`);
  if (meta.category) bits.push(`in ${esc(meta.category)}`);
  if (meta.store) bits.push(`at ${esc(meta.store)}`);
  if (meta.minDiscount) bits.push(`${meta.minDiscount}% off or more`);
  const line = bits.length
    ? `${deals.length} deal${deals.length === 1 ? "" : "s"} ${bits.join(" · ")}`
    : `${deals.length} deals, best first`;
  el.innerHTML =
    `<p class="result-line">${line}</p>` +
    (deals.length
      ? `<div class="grid">${deals.map(cardHtml).join("")}</div>`
      : `<p class="empty">No deals match those filters. <a href="#/">Clear the filters</a> and try again.</p>`);
}

/** One deal, full page: verdict, evidence, cross-store comparison, source. */
export function renderDetail(el, deal) {
  const pct = discountPct(deal);
  const saved = dollarsSaved(deal);
  const v = verdict(deal);
  const score = dealScore(deal);
  const best = bestPrice(deal);
  const rows = [{ store: deal.store, price: deal.price }, ...(deal.alsoAt || [])]
    .sort((a, b) => a.price - b.price)
    .map(
      (row) =>
        `<tr${row.store === best.store ? ' class="best-row"' : ""}>
          <td>${row.store}${row.store === best.store ? " ★ cheapest" : ""}</td>
          <td>${money(row.price)}</td>
          <td>${row.store === deal.store ? "This deal" : "Same product, other store"}</td>
        </tr>`,
    )
    .join("");
  el.innerHTML = `<div class="detail">
    <p><a class="back" href="#/">← All deals</a></p>
    <div class="detail-top">
      <span class="cat">${deal.category}</span>
      ${storeChip(deal.store)}
      ${verdictBadge(deal)}
    </div>
    <h2>${esc(deal.title)}</h2>
    <p class="price-row big">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="pct">−${pct}%</span>
    </p>
    <p class="saved big">You save ${money(saved)} · Deal score ${score}/100</p>
    <div class="verdict-box verdict-box-${v.tier}">
      <h3>Is it really a deal? ${v.label}</h3>
      <p>${v.why}</p>
      <p>${esc(deal.note)}</p>
    </div>
    <h3>Same product at other stores</h3>
    <table class="compare">
      <thead><tr><th>Store</th><th>Price</th><th>Note</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="fine">Prices are the ones we checked. Stores change prices during
    Black Friday weekend — the store page is the final word.</p>
    <h3>How this price was checked</h3>
    <p>Checked <strong>${CHECKED_DATE}</strong> from ${esc(deal.source.name)}
    (${esc(deal.source.note)}). Source page:
    <a href="${deal.source.url}" target="_blank" rel="noopener">${esc(deal.source.name)} ↗</a></p>
    <p>Sale window: Black Friday, Nov 27 through ${SALE_ENDS}. Some doorbusters
    end earlier — Best Buy's end Saturday, Nov 28; Walmart's and Target's end
    Sunday, Nov 29.</p>
    <div class="card-actions">
      <a class="btn btn-primary" href="${deal.url}" target="_blank" rel="noopener">See it at ${deal.store} ↗</a>
      <a class="btn" href="#/">← Back to all deals</a>
    </div>
  </div>`;
}
