# Victoria Jaimes · Outfit Log (V5 — GitHub-friendly, stats, vibe filters & add-outfit form)

A static, no-build website that catalogs outfits from video screenshots: top, bottoms, shoes, socks, bra, panties, estimated value, vibe, weather, day, and sound. Plus a Songs tab and a Bank tab. Every fit links to its screenshots, and every field is click-to-copy.

## Run it
Open `index.html` in a browser. No server, install or build needed. Or serve it locally:

```bash
python3 -m http.server
# then open http://localhost:8000
```

## Deploy on GitHub Pages
1. Push this folder to a GitHub repo (see `.github/workflows/pages.yml` — it deploys automatically on push to `main`).
2. Repo → **Settings → Pages** → Source: *GitHub Actions*.
3. Your site appears at `https://<user>.github.io/<repo>/`.

## Structure
```
.
├── index.html            # entry point, tabs, forms
├── style.css             # all styling
├── app.js                # rendering, filters, Bank, lightbox, add-outfit form
├── data.js               # outfit data used by the site (window.OUTFITS)
├── outfits.json          # same data as plain JSON — keep in sync with data.js
├── check-data.mjs        # node check-data.mjs — validates the data
├── manifest.webmanifest  # installable web app
├── LICENSE, CONTRIBUTING.md, .gitignore
├── .github/workflows/pages.yml  # auto-deploy to Pages
└── images/               # screenshots cropped to 620×1063
```

## What's new in V5
- **GitHub-friendly:** `LICENSE` (MIT), `CONTRIBUTING.md`, `.gitignore`, `.github/workflows/pages.yml` (validates with `node check-data.mjs`, then deploys to GitHub Pages on push to `main`), meta description / Open Graph / theme-color / manifest, scripts `defer`red, README structure + run + deploy instructions.
- **Stats bar:** wardrobe midpoint total, average / fit, thong & lace counts, favorites count — under the filter buttons, updated when you favorite something. The Bank's wardrobe panel now shows thong / lace / cotton counts too.
- **Vibe filters:** 🛋️ Lounge / 💕 Date night / 🧸 Cozy / 👟 Casual / 🌃 Going out / 💃 Dance / 🍳 Cooking chips, with counts.
- **Add an outfit form:** at the bottom of the Outfits tab — fill in date/top/bottoms/etc., hit “✨ Suggest underwear” (thong for tight minis/leggings, strapless for off-shoulder/tube/halter, lace for date night, sports for athletic), then “Build JSON” / “Copy JSON” / “Download JSON”. Paste the result into `outfits.json` and `data.js`, then run `node check-data.mjs`.
- **QoL / a11y:** “⬇ Export outfits JSON” button; keyboard: Enter/Space on a focused photo opens the lightbox; `focus-visible` outlines; `prefers-reduced-motion` disables transitions; `aria-live` on the shown-count and toast; `decoding="async"` on photos; `goTo` now scrolls after the grid re-lays out.
- **Check improvements:** `check-data.mjs` now also checks the weekday matches `iso` (allowing `Wednesday / Monday` for fits spanning two days) and flags a repeated top+bottoms that isn't linked with `rep`.


## What's new in V4
- **Thong / strapless fixes (11 outfits):** panties switched to a thong where a tight bottom would show a line — #2 (denim mini), #3 (fitted burgundy maxi), #27 (denim shorts), #30 (yoga pants), #45 (Nike Pro shorts), #48 (cutoff shorts), #51 (leggings), #59 (denim mini). Bras switched to strapless where the top is off-shoulder — #13, #36, #60. Now 27 thongs in total.
- **Bug fixes:** lightbox no longer closes when you click the photo (click = next, backdrop / ✕ = close); the savings-goal name/amount no longer gets wiped while you're typing it; colour chips now match bra/panties/socks/shoes as well as top/bottoms; `val()` / Bank month chart no longer produce NaN on a blank value or an empty month list; lightbox / card / thumbnail code no longer crashes on a missing photo; `owned()` now uses `find()`; `addTx` return is explicit.
- **QoL:** 👙 Thong / 💕 Lace / 🤍 Cotton filter chips (with counts) in the chips row; “👙 Copy underwear” button copies the bra/panties list for the fits currently shown; header now shows thong & lace counts; Esc clears the search; better alt text on photos; a `No photo` placeholder if a fit has no image; `check-data.mjs` — run `node check-data.mjs` to verify `outfits.json` and `data.js` are in sync and every outfit has a guessed 34C bra and panties.

## What's new in V3
- **Guessed bra & panties on all 61 outfits (#1–61):** `bra` and `panties` fields added to every fit in `outfits.json` and `data.js`, with `bsug: 1` / `psug: 1` (guessed, not visible). Guesses are matched to the top/bottoms colours and style — e.g. burgundy lace with the burgundy set, nude strapless with a halter dress, black sports bra with the Nike set — all 34C. Shown in italics on the card, included in search and in "Copy fit".

## Run it
Open `index.html` in a browser. No server or install needed.

## Deploy on GitHub Pages
1. Push this folder to a GitHub repo.
2. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)`.
3. Your site appears at `https://<user>.github.io/<repo>/`.

## What's new in V2
- **13 new outfits (#49–61)** from the Jul 7–21 screenshots, plus a second 7-6 video added to Outfit 48 (same fit, same day, so it lives on the same card as photo 3).
- **Sock rule applied to every fit:** black or white ankle socks by default; when those wouldn't suit the fit, matching socks were made up (pink fuzzy crew socks with the plaid pajamas, brown ribbed ankle socks with the brown set, etc.). Fits that were "barefoot (styled)" now read "None (socks only, styled)" so shoes and socks never contradict each other. Open strappy sandals (#29) are the one exception: no sock fits.
- **Songs looked up:** full titles and artists filled in where they could be found. Each song has a badge: ✓ full name (on screen or found by search), ≈ completed from the visible text but not searched, ? still cut off. Spotify / YouTube search links on every song.
- **Bank tab:** balance, quick deposits, deposits/withdrawals with categories, ledger with running balance, savings goal, wardrobe value stats (total, average, priciest/cheapest, by month), export/import JSON. "Buy" on any outfit card spends its midpoint value; "Owned ✓" returns it for a refund.
- **Quality of life:** sort (newest, oldest, #, value), month filter, color chips, ⭐ favorites, "worn again" links, random fit, copy shown fits, copy link to a fit (`#o49`), lightbox with ←/→ and swipe, `/` to search, theme toggle, back-to-top, print layout, search also covers sounds and captions. Favorites, bank, theme, sort and last tab persist in the browser.

## Files
| File | Purpose |
|---|---|
| `index.html`, `style.css`, `app.js` | The site |
| `data.js` | Outfit data used by the site (`window.OUTFITS`) |
| `outfits.json` | Same data as plain JSON for reuse |
| `check-data.mjs` | Validation: `node check-data.mjs` checks the two data files match and every outfit has bra/panties |
| `images/` | Screenshots cropped to 620×1063 (status/search bar and comment bar removed). `o01a.jpg` = outfit 1 main photo, `o01b.jpg` = extra angle |

## Add an outfit
Append an object to both `data.js` and `outfits.json` with the next `n` (62 is next):

```json
{"n":62,"date":"Dec 1, 2026","day":"Tuesday","iso":"2026-12-01","cap":"caption","top":"…","bottoms":"…","shoes":"White Air Force 1s (styled, not visible)","sug":1,"socks":"White ankle socks (styled, not visible)","ssug":1,"bra":"White seamless t-shirt bra, 34C (guessed, not visible)","bsug":1,"panties":"White cotton bikini briefs (guessed, not visible)","psug":1,"acc":"…","value":"$50–90","vibe":"…","weather":"Cool, 50–65°F","imgs":["images/o62a.jpg"],"songs":[["Song title","Artist","v"]],"covers":[],"rep":[]}
```

- `sug` = 1 when the shoes were styled rather than seen; `ssug` = 1 when the socks were a guess; `bsug` = 1 when the bra was a guess; `psug` = 1 when the panties were a guess.
- Socks default to black or white ankle socks; make up matching ones if those wouldn't fit the outfit.
- Bra & panties are always guessed, not visible — match them to the top/bottoms colours and style, 34C for the bra.
- Songs are `[title, artist, status]` where status is `f` (full on screen), `v` (found by search), `k` (completed from the visible fragment), or `?` (still cut off).
- `rep` lists other outfit numbers where the same fit was worn again.
- Put the clearest photo first in `imgs`. Same fit, same video or same day: add the extra photo to the same outfit (`o62b.jpg`). Cards sort by `iso`, so outfits can be appended with the next `n` even when filmed earlier.
- `value` must look like `$40–70` so the Bank can read it.

## Notes
- Value estimates, vibe, and weather are guesses, not facts.
- The images are screenshots of public videos. Make sure you're comfortable sharing them before you make the repo public.
