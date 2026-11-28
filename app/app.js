// DealSieve app — state, hash routing and event wiring. The page has two
// views: the deal list (`#/`, filters in the hash query) and one deal
// (`#/deal/<id>`). Filters are shareable: `#/?min=50` opens the list with
// only 50%-off-or-more deals.

import { DEALS, CATEGORIES, STORES, CHECKED_DATE } from "./data.js";
import { applyFilters, totals, money } from "./filters.js";
import { renderList, renderDetail } from "./render.js";

const view = document.getElementById("view");
const qEl = document.getElementById("q");
const catEl = document.getElementById("cat");
const storeEl = document.getElementById("store");
const minEl = document.getElementById("min");
const sortEl = document.getElementById("sort");
const controlsEl = document.getElementById("controls");

const state = { view: "list", id: null, q: "", category: "", store: "", minDiscount: 0, sort: "score" };

function readHash() {
  const raw = location.hash.replace(/^#/, "");
  const [path, query] = raw.split("?");
  const params = new URLSearchParams(query || "");
  const dealMatch = path.match(/^\/deal\/([\w-]+)$/);
  if (dealMatch) return { view: "detail", id: dealMatch[1] };
  return {
    view: "list",
    q: params.get("q") || "",
    category: params.get("cat") || "",
    store: params.get("store") || "",
    minDiscount: Number(params.get("min") || 0),
    sort: params.get("sort") || "score",
  };
}

function writeHash() {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  if (state.category) params.set("cat", state.category);
  if (state.store) params.set("store", state.store);
  if (state.minDiscount) params.set("min", String(state.minDiscount));
  if (state.sort !== "score") params.set("sort", state.sort);
  const qs = params.toString();
  const hash = state.view === "detail" ? "#/deal/" + state.id : "#/" + (qs ? "?" + qs : "");
  history.replaceState(null, "", hash);
}

function fillOptions() {
  for (const c of CATEGORIES) catEl.insertAdjacentHTML("beforeend", `<option value="${c}">${c}</option>`);
  for (const s of STORES) storeEl.insertAdjacentHTML("beforeend", `<option value="${s}">${s}</option>`);
}

function syncControls() {
  if (qEl.value !== state.q) qEl.value = state.q;
  catEl.value = state.category;
  storeEl.value = state.store;
  minEl.value = String(state.minDiscount);
  sortEl.value = state.sort;
}

function render() {
  if (state.view === "detail") {
    const deal = DEALS.find((d) => d.id === state.id);
    controlsEl.hidden = true;
    if (deal) {
      renderDetail(view, deal);
    } else {
      view.innerHTML = `<p class="empty">That deal is not on this page.
        <a href="#/">Back to all deals</a>.</p>`;
    }
    return;
  }
  controlsEl.hidden = false;
  const deals = applyFilters(state);
  renderList(view, deals, {
    q: state.q,
    category: state.category,
    store: state.store,
    minDiscount: state.minDiscount,
  });
}

function applyHash() {
  const h = readHash();
  Object.assign(state, h);
  syncControls();
  render();
  window.scrollTo(0, 0);
}

function fillStats() {
  const t = totals();
  document.getElementById("stat-deals").textContent = t.count;
  document.getElementById("stat-saved").textContent = money(t.totalSaved);
  document.getElementById("stat-avg").textContent = t.avgDiscount + "%";
  document.getElementById("stat-stores").textContent = t.stores;
  document.getElementById("checked-date").textContent = CHECKED_DATE;
}

let searchTimer = 0;
qEl.addEventListener("input", () => {
  state.q = qEl.value;
  state.view = "list";
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    writeHash();
    render();
  }, 150);
});
for (const [el, key, parse] of [
  [catEl, "category", (v) => v],
  [storeEl, "store", (v) => v],
  [minEl, "minDiscount", (v) => Number(v)],
  [sortEl, "sort", (v) => v],
]) {
  el.addEventListener("change", () => {
    state[key] = parse(el.value);
    state.view = "list";
    writeHash();
    render();
  });
}

window.addEventListener("hashchange", applyHash);

fillOptions();
fillStats();
applyHash();
