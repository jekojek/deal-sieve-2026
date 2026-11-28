# DealSieve — Black Friday & Cyber Monday 2026 Deal Finder

[![Bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/jekojek/deal-sieve-2026/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/jekojek/deal-sieve-2026/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A Black Friday + Cyber Monday deal finder with **real deals, checked on
November 28, 2026** — no invented prices, no placeholder products.

- **29 deals** across TVs, laptops, audio, gaming, phones, smart home,
  kitchen and toys — every one with product, store, sale price, usual
  price, discount, a working store link, the time it was checked, and the
  source that reported the price.
- **Search + filters** by category, store and minimum discount, sorted by
  a deal score (discount, dollars saved, record-low bonus).
- **An honest verdict on every deal** — "Lowest ever" only when a source
  says so, otherwise Strong / Good / Routine by discount tier — with the
  evidence shown on the deal page.
- **Same product, several stores** — AirPods Pro 3, MacBook Air M5,
  Dyson V9 and DualSense are compared across the stores that carry them,
  so you can see at a glance who is actually cheapest.

## How it works

Open `app/index.html` — a static site, no build step, no network requests.
All data lives in `app/data.js`. The list view (`#/`) shows every deal;
clicking a deal opens its detail page (`#/deal/<id>`) with the verdict,
the cross-store comparison and the source. Filters live in the URL hash,
so a filtered view is shareable: `#/?min=50` shows only deals at 50% off
or more.

## How deals were checked

Each price was read from a published deals roundup or the store's own
Black Friday release on November 24–28, 2026, and re-checked against a
second source wherever two sources named the same deal. The source of
every price is listed on the deal page and in `app/data.js`. Prices move
fast during Black Friday weekend — always re-check at the store before
buying. DealSieve is not affiliated with Amazon, Best Buy, Walmart,
Target or any other store.

## Files

- `app/index.html` — page shell, controls, stats, methodology, sources
- `app/style.css` — all styling (no external fonts or images)
- `app/data.js` — the 29 checked deals + store list
- `app/filters.js` — search, filter and sort (pure functions)
- `app/render.js` — renders the list and the deal detail
- `app/app.js` — state, hash routing, event wiring
- `main.ts` — entrypoint: copies `app/` + `screenshots/` to the output
  directory and writes `dossier.json` (Node 22 stdlib only)

Built for the [Black Friday Deal Finder bounty](https://make.fun/bounty/black-friday-deal-finder-01)
on make.fun. Referral code: `xesesfrd`.
