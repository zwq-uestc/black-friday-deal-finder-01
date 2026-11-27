# CUTLINE — Black Friday deals, checked at the store

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/zwq-uestc/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/zwq-uestc/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal finder for Black Friday 2026. Every card on the board names the product, the store, the sale price, the struck regular price, the cut, the minute the price was read and the product page it was read from — plus a verdict on whether the cut is really a deal and the evidence behind that call.

It is built for the [make.fun](https://make.fun) bounty **black-friday-deal-finder-01** (program/v1): `main.ts` hands in `app/` and `screenshots/` and writes `dossier.json` with the kit's vendored library.

![The board](screenshots/1-board.png)

## What is on the board

| | |
| --- | --- |
| Deals verified | **71** |
| Stores read | **7** — Target 35, Zappos 16, Dell 5, Microsoft 4, Bose 4, Sonos 4, Logitech 3 |
| Median cut | **40%** off the struck price |
| Biggest cut | **−70%** (Boconi L-Fold leather wallet, Johnston & Murphy Upton raincoat) |
| Signals | Strong price 33 · Routine sale 30 · Lowest seen 6 · Inflated base 2 |
| Total saved if you bought all of it | **$10,700** |
| Read at the stores between | 2026-11-27 11:26Z and 11:30Z |

## How a deal gets on the board

1. **Opened at the store.** Each deal links to the retailer's own product page — not a roundup, not an ad scan, not another shop's feed.
2. **Both prices copied.** The price the store is charging and the regular price it prints beside it, exactly as the page shows them. The discount is computed from those two numbers, never lifted from a banner.
3. **Stamped with the minute.** The check time (UTC) and the product URL are written into the deal, so every card can be re-checked by opening its link.
4. **Scored, with the evidence.** Each deal carries a verdict and the page's own words around the two prices: the struck price's label (MSRP, Target's `reg`, Dell's Estimated Value, or the store's original price), any badge the page prints, and the stock state.

## The four verdicts

| Verdict | What it means |
| --- | --- |
| **Lowest seen** | The store's own page makes the claim (Dell prints "Lowest Price of the Year"), or the maker's own store was read asking more for the same model on the day of the check. |
| **Strong price** | 50% or more off, or 40% or more where the struck price is the maker's MSRP or the store's own estimated value. The cut is computed from the two prices the page shows. |
| **Routine sale** | A genuine markdown, but a modest one next to the deepest cuts on the board: worth having if you need the model now, not a once-a-year low. |
| **Inflated base** | The struck price is above what the maker's own store asks for the same model today, so the badge percentage rests on a base nobody is charging. |

The method page in the site (`#/method`) carries the same explanation for shoppers.

## Features

- **Search** across product, brand, store, model and category, live as you type (`/` focuses it).
- **Filters** by category, store, minimum cut (20/30/40/50%) and signal (lowest / strong / routine / inflated), with a live count and one-click clear.
- **Sorts**: biggest drop, biggest saving in dollars, price low→high, price high→low, recently checked, A–Z.
- **Biggest drops** ranking of every deal, with the discount drawn to scale, plus the board by store.
- **Deal pages** with both prices, the cut, the saving, an "is it really a deal" verdict with its evidence, the quote from the page, the check facts, the store link, and the same product compared across stores where one was read.
- **Phone layout** down to 360 px, with the filter controls scrolling sideways.
- No framework, no build step, no network request at run time: the deals are a module in `app/data/`, everything else is CSS, small ES modules and inline SVG.

## Screenshots

| File | View |
| --- | --- |
| `screenshots/1-board.png` | The board at 1280×900: hero stats, search, filters, first two rows of cards, deepest-cuts panel |
| `screenshots/2-filters.png` | Search "nike" + Store Zappos + 30%+ — 3 of 71 deals, active chips, Clear filters |
| `screenshots/3-deal.png` | One deal at 1280×900: quote from the page, verdict, check facts, same product compared at Beats |
| `screenshots/4-phone.png` | The board at 390×844 |

## Verification

Every price on the board was re-read from its store on 27 November 2026, between 11:26 and 11:30 UTC:

- `research/verify_live.py` fetches each product URL, keeps the page in `research/live/` and reads the pair back out of the page (Target product JSON-LD, Zappos' price line and MSRP, Dell's sale/estimated-value pair, Microsoft's variant feed, Bose's price block, Sonos' variant feed, the JSON-LD offer the other stores carry). It writes `research/verify-report.json`.
- `research/verify_comparisons.py` re-checks the five cross-store comparisons the deal pages can show; `research/comparisons-verified.json` holds the result.
- `research/rebuild_board.py` writes `app/data/deals.js` from those pages: no title, price, quote or label is typed by hand. Two duplicate listings were dropped and one struck price was corrected against the page's own MSRP.
- `research/top10-verification.md` is the hand check of the ten deepest cuts, with each page's own wording.

## Files

```
main.ts                     the entrypoint: copies app/ and screenshots/, writes dossier.json
serve.ts                    a local static server for app/ (node serve.ts, port 8080)
shots.json                  which views and viewports the screenshots were taken of
app/
  index.html                the page shell: masthead, price tape, footer
  styles/tokens.css         palette, type families, spacing scale
  styles/app.css            layout and components
  scripts/boot.js           loads the data, paints the tape, starts the router
  scripts/router.js         hash routes, lazy-loads each view
  scripts/store.js          derives counts, rankings and the newest/oldest check
  scripts/query.js          search, filters and sorts (pure functions)
  scripts/card.js           one deal card
  scripts/icons.js          category glyphs and the search icon, inline SVG
  scripts/verdicts.js       the four verdicts, their meaning and the evidence card
  scripts/format.js         money, percent, check-time and HTML escaping helpers
  scripts/view-board.js     the board: hero, filter dock, grid, drops preview
  scripts/view-drops.js     the full ranking, plus the board by store
  scripts/view-deal.js      one deal in full
  scripts/view-method.js    how the prices were checked
  data/deals.js             the 71 deals, loaded after the first paint
screenshots/                the four screenshots the judge reads
vendor/makefun-frontend.ts  the kit's make.fun library, unchanged
research/                   the deal research, the live pages, the verification reports
tools/qa-cdp.mjs            headless-browser QA over the DevTools protocol
```

## Run it

```sh
node serve.ts              # app/ on http://localhost:8080
node serve.ts --port 9000  # another port
```

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/app, out/screenshots, out/dossier.json
node tools/qa-cdp.mjs                                 # browser QA (needs the server on :8123)
```

## Licence

MIT (see `LICENSE`). Store names and product names belong to their owners; prices belong to the stores that set them.
