# Contributing

No build step, no dependencies. Edit the data, run the check, open the site.

## Add an outfit

1. Quickest way: use the in-site "Add an outfit" form at the bottom of the Outfits tab and hit "💾 Save outfit" — it goes straight into the grid in that browser. To make it permanent for everyone, add the next `n` (62 is next) to **both** `outfits.json` and `data.js` — they must stay identical. The form's "Build JSON" builds the JSON for you, ready to paste in. Saved-in-browser outfits are stored in localStorage (`vj_added`) and are *not* in the two data files, so "Export outfits JSON" is the way to get them back out as a file.
2. Crop the screenshot to 620×1063 (status/search bar and comment bar removed) and save it as `images/o62a.jpg` (extra angle: `o62b.jpg`). Put the clearest photo first in `imgs`.
3. Run the check:

```bash
node check-data.mjs
```

It verifies the two data files match, every outfit has a top/bottoms/shoes/socks/bra/panties/value/vibe/weather/date, the bra is 34C and guessed, and the value looks like `$40–70`.

## Fields

```json
{"n":62,"date":"Dec 1, 2026","day":"Tuesday","iso":"2026-12-01","cap":"caption","top":"…","bottoms":"…","shoes":"White Air Force 1s (styled, not visible)","sug":1,"socks":"White ankle socks (styled, not visible)","ssug":1,"bra":"White seamless t-shirt bra, 34C (guessed, not visible)","bsug":1,"panties":"White cotton bikini briefs (guessed, not visible)","psug":1,"acc":"…","value":"$50–90","vibe":"…","weather":"Cool, 50–65°F","imgs":["images/o62a.jpg"],"songs":[["Song title","Artist","v"]],"covers":[],"rep":[]}
```

- `sug` = 1 when the shoes were styled rather than seen; `ssug` = 1 when the socks were a guess; `bsug` / `psug` = 1 when the bra / panties were a guess (they always are).
- **Bra & panties are always guessed, not visible.** Match them to the top/bottoms colours and style, 34C for the bra.
  - Thong where a tight skirt, leggings, fitted shorts or a bodycon would show a line.
  - Strapless bra where the top is off-shoulder, strapless, tube or halter.
  - Lace for date-night / dinner-out fits, sports bra for athletic fits, wireless bralette for lounge / pajama fits.
- Socks default to black or white ankle socks; make up matching ones if those wouldn't fit the outfit.
- Songs are `[title, artist, status]` where status is `f` (full on screen), `v` (found by search), `k` (completed from the visible fragment), or `?` (still cut off).
- `rep` lists other outfit numbers where the same fit was worn again.
- Same fit, same video or same day: add the extra photo to the same outfit (`o62b.jpg`). Cards sort by `iso`, so outfits can be appended with the next `n` even when filmed earlier.
- `value` must look like `$40–70` so the Bank can read it. A suffix like ` (bag not included)` is allowed after it.
- `day` must match `iso` — unless the fit spans two days, in which case use `Wednesday / Monday` style.

## Code

- `index.html` — structure, tabs, forms. `style.css` — all styling. `app.js` — rendering, filters, Bank, lightbox. `data.js` — `window.OUTFITS`, same data as `outfits.json`.
- Keep it dependency-free and vanilla. No framework, no build.
- The Bank, favorites, theme, sort, last tab and any outfits you saved with "Save outfit" are saved in the browser's localStorage only — nothing leaves the device.

## Privacy

The images are screenshots of public videos. Make sure you're comfortable sharing them before you make the repo public.
