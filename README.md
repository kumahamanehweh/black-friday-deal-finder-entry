# The Friday Ledger — Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/kumahamanehweh/black-friday-deal-finder-entry/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/kumahamanehweh/black-friday-deal-finder-entry/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Entry for the [Black Friday deal finder bounty](https://make.fun/c/black-friday-deal-finder-01) on make.fun. Built by [@juvesoul](https://make.fun/r/yfdzbeqw).

## What it is

A static deal-finder site — "The Friday Ledger" — with **59 Black Friday / Cyber Monday deals** from **22 stores** across **10 categories**, each with its product, store, store link, sale price, usual price, discount, an honest verdict (new low / strong deal / routine sale, with the reason), the source the price was read from, and the time it was checked.

Every price was read on **Friday 27 November 2026** from CNN Underscored's Black Friday list, TradingView / Benzinga's tech roundup, or Mashable's Black Friday list. No price was guessed; a deal whose price could not be verified that day is not on the board.

## What it does

- Search across products, stores and categories
- Filter by category, store, and minimum discount; sort by deal score, % off, $ saved, or price
- A deal score (0–100) per deal: discount depth + verdict + dollars saved — the formula is in `app/verdict.js` and anyone can recompute it
- A detail page per deal with the same product compared across stores, the code needed at checkout (where one applies), and a "how this price was checked" note
- Phone layout (single column, controls stack)

## Run it

```sh
node serve.ts        # serves app/ on http://localhost:8080
```

Hand it in (Node 22):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes `dossier.json` via the vendored `vendor/makefun-frontend.ts` (copied from the kit, unchanged).

## Layout

- `app/index.html` — the page shell
- `app/style.css` — the Ledger look (warm paper, ink, one amber accent)
- `app/data.js` — the 59 deals, each with price, store, link, source and check time
- `app/verdict.js` — deal score + verdict labels
- `app/filters.js` — search / filter / sort state (also readable from the URL query string)
- `app/render.js` — deal cards and the detail view
- `app/views.js` — hash routing (`#/` board, `#/deal/<id>` detail)
- `app/main.js` — bootstrap: controls, stats, best-deals strip
- `screenshots/` — 4 real renders of the site (see `shots.json` for the views)
