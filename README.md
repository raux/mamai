# Mamai

A Balatro-style card game with Papua New Guinea culture. Take the PMV to eight big markets in Port Moresby,
play poker hands to sell your goods, beat each boss vendor, and win pig tusks on the Kina Masin.
Your Bubus (grandparents: Bubu Ama and Bubu Ina) guide you, and you can race your cousins, the Kazens.

**Play:** https://raux.github.io/mamai/ (works offline and can be installed as an app). English, Japanese and Simplified Chinese.

## Layout

| Path | What it is |
| --- | --- |
| `src/bilum.src.html` | The page: styles, art (SVG), screens and game flow |
| `src/logic.js` | Rules with no DOM: scoring, the 44 Bubus, marks, kaikai, markets, bosses, the bot and the rival |
| `src/board.js` | The card table: dealing, dragging, touch and swipe, scoring animation |
| `src/chiefs.js`, `src/sound.js` | Bubu and boss portraits; sound effects made with Web Audio |
| `src/i18n.js`, `src/i18n-data.js` | Interface text and game content in English, Japanese and Chinese |
| `pwa/` | Icons and local fonts for the installable, offline site |
| `build.py` | Joins `src/` into `build/bilum.html` (one file) and `build/preview.html` |
| `site.py` | Builds `docs/`, the site GitHub Pages serves: game page, service worker, manifest, icons, fonts |
| `tests/` | `test.js` (rules), `sim.js` (balance), and Playwright checks for the browser |
| `tools/` | Screenshot helpers for checking the art |

## Build

```sh
python3 build.py && python3 site.py
```

Commit `docs/` with the change. GitHub Pages serves it from the `main` branch, `/docs` folder.

## Tests

Run from the repo root. Screenshots go to `shots/`.

```sh
node tests/test.js            # rules
node tests/sim.js 200         # balance: win rates for a bot playing whole runs
python3 tests/phone_fit_test.py   # every screen fits on common phones (LOCALE=ja-JP or zh-CN for other languages)
python3 tests/lang_test.py        # all three languages, light and dark
```

The other `tests/*_test.py` files check the table, touch, the Stoa, the race, the slot machine, marks and sound.
They need Python Playwright with Chromium. `offline_test.py` and `getapp_test.py` expect the site on a local server:

```sh
mkdir -p /tmp/mamai-www && ln -sfn "$PWD/docs" /tmp/mamai-www/mamai && python3 -m http.server 8123 -d /tmp/mamai-www
```

## A note on culture

The Bubus, bosses, markets and art are comic, affectionate caricatures. The art uses general Melanesian
patterns (tapa, carving, shell money, tattoo-style lines), not any one group's designs. The Tok Pisin names,
the tone and every cultural reference are still to be checked with people from Papua New Guinea.

Fonts: DM Mono, Lilita One and Nunito, under the SIL Open Font License 1.1 (see `docs/fonts/README.txt`).
