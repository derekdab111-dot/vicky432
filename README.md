# Victoria Jaimes · Outfit Log (V40 — hair in the fit, Copy look button; 157 outfits / 176 photos)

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
├── build-sprites.py      # python3 build-sprites.py — rebuilds the sprite sheets
└── images/               # 15 sprite sheets (sheet-01.jpg … sheet-15.jpg) + o01a.jpg (og:image/favicon)
    # the 176 outfit photos live on the sheets, 12 per sheet (3 cols × 4 rows);
    # the originals are kept in victoria-photos/ (not in the repo)
```

## What's new in V40

- 💇 **Hair is in the fit now**: every outfit has a hair description read from its photo, shown on the card and in the lightbox, and included when you copy the fit. The add-outfit form has a Hair field, and it is required for new outfits.
- 🧹 **"(guessed, not visible)" is gone from view**: bra and panties no longer show the not-visible note on cards or in copied text. The data still says guessed, so validation is unchanged.
- 📋 **New Copy look button**: copies only the outfit number, hair, top, bottoms, shoes, socks and accessories — no vibe, weather, songs, value or underwear. The old button is now Copy all and still copies everything.
- No outfit data changed except the new hair field: still 157 outfits / 176 photos.

## What's new in V39

- 💰 **Casino wins show the total returned**: a win now says "$10.00 back on your $5.00 bet (2:1)" instead of just the profit, so the 2:1 payout is obvious at a glance. No payout amounts changed — a normal win still pays 2:1, blackjack 2.5×, three diamonds 50×, Lucky 7 5×.
- 📋 **Payout legend in the Casino hub**: every game tab lists its payouts, rendered from the same payout tables the games use, so the legend can never drift from the real payouts.
- No outfit data changed: still 157 outfits / 176 photos.

## What's new in V38

- 🎰 **Casino hub** (Menu → 🎰 Casino): Blackjack moved in as a tab, joined by **Slots**, **Coin Flip** and **Dice**. One Bank/Practice toggle switches all four games, and the hub header always shows your Bank balance and your practice chips. Esc closes the hub.
- 🎰 **Slots**: 3 reels (👗 👠 💄 🍒 ⭐ 💎) with a staggered stop. Three of a kind pays 💎 50×, ⭐ 25×, 👗 15×, 👠 10×, 💄 8×, 🍒 5×; two matching on the first two reels pays 2×.
- 🪙 **Coin Flip**: call Heads or Tails, win pays 2×. 🎲 **Dice**: Over 7 / Under 7 pays 1:1 (a 7 loses), Lucky 7 pays 4:1. Every game has $5/$10/$25/$50/All-in quick chips, a Rebet button, and remembers its last bet.
- 💰 **One shared practice pot**: the old blackjack fun chips (`vj_bj_chips`) migrate into the new shared balance (`vj_casino_chips`, 100 to start) exactly once. Practice mode never touches the Bank; Bank mode is the default when the Bank has money.
- 🎁 **Daily bonus** (Bank tab): claim once a day — $10 on day 1, +$1 for each consecutive day, capped at $25. Miss a day and the streak resets to 1.
- 🃏 **Blackjack improvements**: Insurance when the dealer shows an Ace (half the bet, pays 2:1 if the dealer has blackjack), Surrender before your first hit (half the bet back), dealer peek (a dealer blackjack ends the hand right after the deal), keyboard shortcuts H/S/D/R, a Rebet button, a last-10-hands history, a cards-left-in-shoe counter, and the bet input remembers your last bet. Results now say it plainly — "Dealer busts — you win $10", "Push — bet returned".
- 🐛 **Bug fixes**: practice chips are one shared balance (the old per-game reset is gone), the mode toggle is blocked while any casino game is running (not just a blackjack hand), the bet quick-chips can't be tapped mid-hand, and a saved hand from V37 still restores with its insurance state.
- No outfit data changed: still 157 outfits / 176 photos.

## What's new in V37

- 🃏 **Blackjack** (Menu → Blackjack): play 21 against the dealer. Standard rules, no insurance, no split. Blackjack pays 3:2, a normal win 1:1, a push returns the bet. Hit, Stand, or Double down (double the bet, one more card, then stand). The dealer stands on all 17s, including soft 17.
- Bets come from your **Bank balance** (a withdrawal when the hand is dealt, winnings deposited on a win, the bet returned on a push). If the Bank is empty, the game offers **Practice mode** with 100 fun chips — clearly labelled, stored separately, never touching the Bank, with a reset button.
- Your current hand and stats (hands played/won/lost/pushed, blackjacks, biggest win, streak) are saved, so closing the game keeps the hand. Esc closes it.
- ☰ **Menu**: the toolbar action buttons (Random fit, Spin, lookbook, slideshow, backup, export, and the rest) now live in one dropdown menu, so the Outfits tab is three rows shorter. The tabs, search, sort, Go-to-# and filter chips are unchanged. The menu opens/closes on click, closes on Esc or an outside click, and supports arrow-key navigation.
- No outfit data changed: still 157 outfits / 176 photos.

## What's new in V36

- **🎡 New spin wheel roulette — spin to get a fit.** A 🎡 Spin button sits next to 🎲 Random fit in the toolbar and opens a real 12-slice wheel with a pointer at the top and a big SPIN button. Each spin samples 12 fits from the same pool as Random fit (Any fit / Not bought yet / Favorites only / Wishlist only — the wheel's rule select stays in sync with the toolbar one), picks the winner first, then spins several full turns with a slow ease-out so the pointer stops exactly on the winner's slice. When it lands, the winning fit shows big with its photo, outfit number, top + bottoms and value, plus View fit, Spin again, Wore it and Buy buttons, confetti, and a last-8-spins strip (saved in `vj_spins` — tap one to jump to it). Empty pools show a friendly message and disable SPIN instead of crashing, spins while one is running are ignored, Spin again re-samples a fresh 12, and with animations off (or reduced motion) the wheel resolves instantly. The wheel follows your accent color, theme presets and dark mode, the SPIN button is a 48px touch target, and the wheel scales down cleanly at 360px.
- **Nothing else changed:** all 157 outfits, V35's 16 new fits, V34's bug fixes, UI polish, mobile, customization and QoL, V33's 24 new fits, V32's 4 new fits, V31's 2 new fits, V30's bug fixes, V27's sprite sheets, V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V35

- **👗 16 new fits (#149–164) — now 157 outfits, 89 thongs, 24 lace.** #149 white fitted short-sleeve crop top + light-wash distressed denim cutoff shorts, #150 beige & white striped off-shoulder ruched bodycon midi dress, #151 pale pink strapless tube top + black ruffled lace-trim mini shorts (looks like Outfit 55 again), #152 navy fitted short-sleeve crew-neck crop top + gray drawstring sweatpants, #153 navy sleeveless white-polka-dot midi dress + cream shoulder bag, #154 pink & white striped oversized knit sweater + matching knit shorts, #155 black fitted long-sleeve scoop-neck top + light-wash straight-leg jeans, #156 white crochet open-knit cover-up dress, #157 black sleeveless halter top with white polka dots + cream ruched mini skirt, #158 black oversized sweatshirt + light pink sweatpants with tiger print (front + back photos), #159 red lace halter mini dress, #160 light pink halter-neck ruched bodycon mini dress + jeweled tiara, #161 black oversized tee + cream ribbed shorts, #162 navy sleeveless ruched halter mini dress, #163 black halter-neck maxi dress with thigh-high slit + black strappy heeled sandals (parking lot at sunset), #164 red fitted short-sleeve crew-neck top + black fitted shorts (same top as Outfit 119). All 17 frames were clean (no caption, song or date), so the new fits are dated ~Dec 8, 2026. Photos are cropped to the video frame (no TikTok UI), 620×1063 like the rest.
- **Nothing else changed:** all 157 outfits, V34's bug fixes, UI polish, mobile, customization and QoL, V33's 24 new fits, V32's 4 new fits, V31's 2 new fits, V30's bug fixes, V27's sprite sheets, V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V34

- **🐛 Bug fixes:** the header stats bar is a proper row again (a bank style was hijacking it); Share-as-image and the Bank export now download on iOS Safari (the link is in the page, like the other downloads); the Completionist badge counts all 141 fits; an import with no number gets the next free number instead of #0; stale poll votes are pruned on boot; the web-app manifest no longer says 61 outfits.
- **✨ UI polish:** cards lift on keyboard focus too, responsive title size, toast with a shadow, a "Loading fits…" state, and visible focus rings on photos.
- **📱 Mobile:** every tap target is at least 44px on touch screens, the tab bar sticks while you scroll, safe-area insets on the floating buttons, and outfit photos now load lazily as you scroll (faster first paint, less data) — the lightbox, cover photo, compare and lookbook still load right away.
- **🎨 More customization:** 6 one-tap theme presets (Blush, Midnight, Ocean, Sunset, Forest, Pastel), 6 more accent colors (13 total), 4 more fonts (9 total), Glass and Outline card styles, a Roomy grid, a Grid/List view toggle in the toolbar, two new sorts (Worn again first, Top A–Z), an animations on/off switch, a compact mode, and a Reset customization button. All saved settings from earlier versions (favorites, wishlist, Bank, notes, worn counts, poll, cover, accent, sticker, gradient, background, density, font, card style, UI size, sort, tab) keep working — the reset only touches appearance settings.
- **⌨️ Quality of life:** keyboard shortcuts (`?` for the list, `f`/`w`/`c` for favorites/wishlist/clear), jump to any outfit by number, a recently-viewed strip, select-all-shown in bulk mode, search now matches the est. value and `#24`-style numbers, outfit/song counts on the tabs, export favorites as a file, copy a fit from the lightbox, and a dismissible first-run hint.
- **📦 Still GitHub-friendly:** 29 files, static, no build, relative paths only (works from a project subpath like `https://<user>.github.io/<repo>/`), deploys to Pages as-is. Photos stay on the 14 sprite sheets.
- **Nothing else changed:** all 141 outfits, V33's 24 new fits, V32's 4 new fits, V31's 2 new fits, V30's bug fixes, V27's sprite sheets, V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V33
- **👗 24 new fits (#118–147) — now 141 outfits, 77 thongs, 21 lace.** #118 pink & white striped sleeveless bodycon mini dress (Sep 7, 2026), #119 red fitted top, mirror selfie (Sep 8, 2026, "nah"), #121 black NY sweatshirt + black leggings (Sep 10, 2026, "EST. 1624" — looks like Outfit 51 again), #123 white long-sleeve crop + white sweatpants (Sep 11, 2026), #124 brown crop top + black sweatpants (~Dec 8, 2026), #125/#126 black knot-front top + dark denim cutoff shorts (Sep 17 / Sep 19, 2026, "draftyyy" / "lil draft sorry guys i loved this fit"), #127 red ribbed long-sleeve bodycon mini dress (Sep 27, 2026), #129 dark green crop top + gray & white striped shorts (Sep 25, 2026), #130 navy crop top + black leggings (Sep 28, 2026, "had to hit ts rqqq"), #131 black crop top + black, red & white floral wide-leg pants (Oct 1, 2026, "break emm"), #133 black "SENIOR 2026" hoodie + dark green pants (~Dec 8, 2026), #134 black pinstripe strapless tube top + matching mini skirt (Oct 3, 2026), #135 black long-sleeve scoop-neck bodysuit (Oct 4, 2026 — looks like Outfits 94/108 again), #136 gray & white camo zip-up jacket + floral pants (~Dec 8, 2026), #137 tan & black striped knit sweater + matching shorts (~Dec 8, 2026), #138 cream tie-front top + light blue mini skirt (Oct 30, 2026), #139 burgundy ribbed bodycon mini dress (Nov 4, 2026, "bowww" — looks like Outfit 81 again), #140 dark green scoop-neck set (Nov 4, 2026), #143 light pink & white striped loungewear set (Nov 22, 2026), #144 navy scoop-neck crop + white sweatpants (Nov 24, 2026), #145 light beige satin pajamas (Nov 29, 2026, "goodnight chat"), #146 slate blue cable-knit sweater + beige & brown plaid tiered mini skirt (Dec 2, 2026, "my two aesthetics in one"), #147 black lace triangle bikini on a boat (Dec 5, 2026, "i love my management team 🥹🫶🏻"). #24 got a third photo and #66 a second photo (different frames of the same videos). Photos are cropped to the video frame (no TikTok UI), 620×1063 like the rest.
- **🎵 Songs:** Post to Be — Omarion feat. Chris Brown & Jhené Aiko (#118), Cognac Queen — Megan Thee Stallion (#121), It's A Wrap — Mariah Carey (#123), Rocketeer — Far East Movement (#126), She Da Shit — Joe Moses (#127), Watch Me (Whip/Nae Nae) — Silento (#131), Super Freaky Girl — Nicki Minaj (#134), Bad As The Rest — Jessie Murph (#135), No Flex Zone — Rae Sremmurd (#138), Bow Bow Bow (#139), Which One — JYT (#144), Voices — Big Boogie (#145), Pop Out — Big Boogie (#147), DOD — JT (#66).
- **🚫 Blocked / skipped:** the play button (or the "Search image / Share" popup on #132) couldn't be removed cleanly from #120 yellow ruched dress, #122 gingham dress, #128 black romper, #132 pinstripe set (night out), #142 pink hoodie set and #148 buffalo-plaid pants — those numbers stay reserved, not reused, and #134 has no repeat link since #132 doesn't exist. IMG_4374 was skipped as a duplicate of #83.
- **Nothing else changed:** all 141 outfits, V32's 4 new fits, V31's 2 new fits, V30's bug fixes, V27's sprite sheets (29 files, GitHub-friendly), V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V32
- **👗 4 new fits (#114–117) — now 117 outfits, 59 thongs, 20 lace.** #114 burgundy long-sleeve sweetheart-neckline bodycon dress with keyhole cutout and thigh-high slit (Dec 5, 2026, "from miami to jersey"), #115 pink floral triangle bikini + matching sarong poolside (Dec 6, 2026), #116 white fitted short-sleeve crop + dark navy pants (Dec 7, 2026, "only right way to sing this song"), #117 red ribbed off-the-shoulder bodycon dress, mirror selfie (Dec 6, 2026, "a moment for the dress"). #112 got a second photo — a clean frame of the white tie-front crop + dark navy pants, replacing the dropped TikTok-frame shot. Photos are cropped to the video frame (no TikTok UI), 620×1063 like the rest.
- **🎵 Songs:** Mistletoe — Justin Bieber (#114), BTTMFRN (CMONNN) — So Supa (#115), Careless Whisper — George Michael (#116).
- **Nothing else changed:** all 117 outfits, V31's 2 new fits, V30's bug fixes, V27's sprite sheets (26 files, GitHub-friendly), V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V31
- **👗 2 new fits (#112–113) from 3 new screenshots — now 113 outfits, 56 thongs, 20 lace.** #112 white long-sleeve tie-front crop + dark navy low-rise wide-leg pants (Dec 7, 2026, "dont mind my nail lol it popped off playing basketball"), #113 black spaghetti-strap bodycon maxi dress (Dec 6, 2026). Photos are cropped to the video frame (no TikTok UI), 620×1063 like the rest.
- **🎵 Songs:** Won't Bite — Doja Cat feat. Smino (#112), P.I.M.P. — 50 Cent (#113).
- **Nothing else changed:** all 113 outfits, V30's bug fixes, V27's sprite sheets (26 files, GitHub-friendly), V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V30 — the big bug-fix update
- **▶ Song previews:** only one plays at a time now, a second click while it's searching doesn't start a second search, and a search that finishes after you moved on no longer pops a player back in.
- **📑 Tabs:** the tab you were on (Outfits, Songs, Bank, Insights or Update Log) comes back on reload — Insights and the Update Log were landing back on Outfits.
- **🏦 Bank import:** importing a bank file asks first instead of silently wiping your Bank, and an empty import can't wipe it.
- **🔍 Similar:** only clears your filters when there's actually something similar to show — a fit with no matching vibe or colors used to show all 111 and claim they were similar.
- **🖼️ No photo:** fits with no photo show a "No photo" block instead of a broken image — in cards, the lightbox (tapping it no longer opens some other fit's photo), Mix & Match, the poll and the lookbook. A photo that fails to load becomes "No photo" too.
- **🗑️ Delete cleanup:** deleting an added outfit now removes it from favorites, wishlist, notes, worn counts, cover photo and poll, and a boot-time prune clears any stale refs already sitting in storage.
- **💾 Downloads:** the file link is in the page when it taps, so exports, backups and lookbooks download on iOS Safari too.
- **📱 Mobile QoLs:** dense grid is 2 columns on phones, thumbnails are 48px tap targets, the lightbox and compare sit above the Customize button, prev/next buttons are centered on the photo, search keyboards show a Search key, and back-to-top appears sooner on phones.
- **Also fixed:** a lone "$40" price is worth $40 (it was $0), a value with no $ in it falls back to "$40–70", importing an edited original no longer silently drops it, and the notification permission prompt can't crash on older browsers.

## What's new in V29
- **🔍 UI size adjuster:** a slider in the 🎨 Customize panel scales the whole interface from 80% to 130% — cards, photos, text, buttons, everything — so you can make it bigger on a phone or smaller on a big screen. It saves per browser, and ↺ Reset puts it straight back to 100%.

## What's new in V28
- **📱 Mobile-friendly:** the card's 9 buttons now wrap instead of getting clipped off the edge (they were cut off on every screen, worst on a phone), the grid's 300px minimum no longer overflows narrow phones, and the title clears the corner stickers.
- **Phone patterns:** tabs swipe in one row instead of wrapping, search goes full width, inputs are 16px so iOS stops zooming in when you tap one, and tap targets are 40px on touch screens.
- **Stacked layouts:** the Outfit of the Day photo goes full width, compare and list view stack to one column, and the back-to-top button sits above the 🎨 Customize button instead of hiding behind it.
- **Nothing else changed:** all 111 outfits, V27's sprite sheets (26 files, GitHub-friendly), V26's customize pop-up, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V27
- **📦 GitHub-friendly:** the site was 142 files and GitHub's web uploader caps at 100 files per upload. All 125 outfit photos now live on 11 sprite sheets (`images/sheet-01.jpg` … `sheet-11.jpg`, 12 photos per sheet, 3 cols × 4 rows), so the whole site is **26 files** — drag the entire folder into GitHub in one go.
- **Nothing looks different:** every photo, card, thumbnail, lightbox, cover photo, compare, mix & match, poll and PDF lookbook reads from the same sheets. The `imgs` values in the data didn't change — `photoSlot()` in `app.js` maps each photo path to its cell on a sheet. Fits you add in the browser still use plain `<img>` tags (their photos are data URLs), and `images/o01a.jpg` is kept as the og:image/favicon.
- **Adding photos permanently:** put the new photo in `victoria-photos/` (the master copies live there, not in the repo), add the outfit to `outfits.json` and `data.js`, run `python3 build-sprites.py` to rebuild the sheets, then `node check-data.mjs` — it now also checks that every photo maps to a sheet that exists on disk.

## What's new in V26
- **🎨 All customization is now one pop-up panel:** tap the 🎨 Customize button (bottom right) to open it, — to minimize it down to a little bar, ✕ to close it back to the button. It remembers how you left it (open / minimized / closed) between visits.
- **Everything moved in:** theme, accent color, RGB sliders, header gradient, background, font, corner stickers, grid density and card style — the header and toolbar are clean now, and your saved colors, background, font and sticker all still apply exactly as before.
- **Nothing else changed:** all 111 outfits, V25's working song previews, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V25
- **▶ Song previews that actually work:** the V18 version searched iTunes with the raw "Title — Artist" text and played whatever came back first, so cut-off names poisoned the search, "WPB" played a Post Malone song, and TikTok "Original sound" entries never matched anything. Now the query is cleaned up first (the "… (artist cut off)" junk is stripped), the results are scored against the real title and artist and wrong matches are rejected, iTunes is tried first and Deezer backs it up when it misses (Deezer has the real "WPB" by Robb Bank$), and the player is started with an explicit play() instead of relying on autoplay after a network fetch. Each preview says where it came from (iTunes / Deezer).
- **TikTok "Original sound" entries:** those aren't real songs in any music catalog, so Preview now opens a YouTube search for that sound instead of saying no preview was found.
- **Nothing else changed:** all 111 outfits, V24's cover photo, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V24
- **🖼️ Your own cover photo:** every card has a 🖼️ button on its photo — tap it and that fit's photo becomes the banner across the top of the site. Tap it again on the same card to take it down. Saved, so it sticks.
- **All 25 ideas are in:** V16–V24 covered the whole list, three at a time — Complete the look, printable lookbook, shop the look, outfit calendar, compare, mix & match, slideshow, song previews, on this day, achievements, share as image, grid density, fit notes, add by photo, duplicate detector, PDF lookbook, custom fonts, card styles, daily drip, bulk select, price tracker, worn-it counter, fit of the week poll, roulette with rules, and cover photo. Plus the extras along the way: fit notes and worn counts ride in Backup/Restore (backup version 12), and the cover photo stays out of printouts.
- **Nothing else changed:** all 111 outfits, V23's worn-it counter / poll / roulette, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / song previews / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V23
- **👗 Worn-it counter:** every card has a Wore it button — tap it every time a fit comes back and the card shows "Worn 2×", "Worn 3×"… The Insights tab's most-worn line shows your most-worn fit, and the counts ride along in Backup/Restore (backup version 12).
- **🗳️ Fit of the week poll:** in the Insights tab — four fits picked by the week number, each with a photo and a Vote button. One vote per week (you can change it), the bars show the split, and the poll resets every Monday.
- **🎲 Roulette with rules:** the Random fit button now has a rule next to it — Any fit, Not bought yet, Favorites only, or Wishlist only. The r key follows the rule too.
- **Nothing else changed:** all 111 outfits, V22's daily drip / bulk select / price tracker, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / song previews / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V22
- **🔔 Daily drip reminder:** under the Outfit of the Day — pick a time, hit Remind me, allow notifications, and the Outfit of the Day shows up as a notification every day at that time. Turn it off any time.
- **☑️ Bulk select:** a new Select button in the toolbar — tap the ☑ on any cards and a bar pops up at the bottom: Favorite all, Want all, Copy all, or Buy all (one confirm, one total). Clear wipes the selection.
- **💰 Price tracker:** when you buy a fit, it now asks what you actually paid (blank = the estimate). The Bank's "Bought so far" shows what you actually spent vs the estimate, and the real price rides along in Backup/Restore and Bank Export/Import.
- **Nothing else changed:** all 111 outfits, V21's PDF lookbook / custom fonts / card styles, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / song previews / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V21
- **📄 PDF lookbook export:** a new button in the toolbar — it builds a standalone, print-ready lookbook of your favorites (or everything shown if you have none) and downloads it. Open the file and print → Save as PDF. Keep it next to the images folder so the photos show.
- **🔤 Custom fonts:** a font picker in the header — Georgia (default), System, Trebuchet, Palatino or Monospace. Saved, so it sticks.
- **🃏 Card styles:** four ways for the cards to look — Rounded, Sharp, Shadow, or Minimal (no border, no shadow, see-through cards). Saved too.
- **Nothing else changed:** all 111 outfits, V20's fit notes / add by photo / duplicate detector, V19's achievements / share as image / grid density, V18's slideshow / song previews / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V20
- **📝 Fit notes:** every card has a Note button — write your own note ("wore this to the beach", "the jeans run small") and it shows on the card in italics. Notes are saved in this browser and ride along in Backup/Restore (backup version 11).
- **📷 Add by photo:** a new button in the toolbar — pick a screenshot and it lands in the Add-an-outfit form with the photo already attached, so adding a new fit is just filling in the details and hitting Save.
- **🔍 Duplicate detector:** in the Insights tab — it scans the whole wardrobe for fits wearing the same top + bottoms that aren't linked as repeats yet, and tells you how many repeat groups are already linked. Right now: none unlinked, 9 groups already linked.
- **Nothing else changed:** all 111 outfits, V19's achievements / share as image / grid density, V18's slideshow / song previews / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V19
- **🏆 Achievements:** in the Insights tab — 9 badges for milestones, checked live: first fit bought, 10 fits owned, $500 spent on fits, 50 thongs, 20 lace, wishlist cleared, 10 favorites, $500 in the Bank, and owning all 111 fits. Unlocked ones are lit up, the rest wait behind a 🔒.
- **📸 Share as an image:** every card has a Share button that draws the fit's photo and details onto a clean image and downloads it as a PNG, ready to post or send.
- **📐 Grid density:** three ways to lay out the wardrobe — Comfortable, Compact (smaller cards, no details), or List (one fit per row, photo on the left). Saved, so it sticks.
- **Nothing else changed:** all 111 outfits, V18's slideshow / song previews / on this day, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V18
- **▶️ Slideshow:** a new button in the toolbar — the lightbox opens on the first fit shown and plays through them on its own, one every 3 seconds, with a play/pause button up top. Close it or press Esc and it stops.
- **▶ Song previews:** every song in the Songs tab now has a Preview button that plays a 30-second clip right there (via the iTunes search API — no account, no key). Tap again to close it.
- **📅 On this day:** under the Outfit of the Day, the fits posted on today's month and day in past years, with links to jump to each one.
- **Nothing else changed:** all 111 outfits, V17's calendar / compare / mix and match, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V17
- **🗓️ Outfit calendar:** in the Insights tab — every month from the first fit to the last, one cell per day, filled where a fit was posted. Tap a day to jump straight to that fit.
- **⚖️ Compare two fits:** tap Compare on any two cards and they open side by side — photo, top, bottoms, shoes, vibe and value, so you can pick a winner.
- **🧩 Mix & Match:** in the Insights tab — pick any top and any bottoms from the wardrobe, see the two source photos side by side, and save the combo. Saved combos live in the list with links back to both source fits.
- **Nothing else changed:** all 111 outfits, V16's Complete the look / printable lookbook / shop the look, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V16
- **🔍 Complete the look:** tap Similar on any card and the grid filters to fits in the same vibe and colors, so you can build an outfit around the one you love.
- **🖨️ Printable lookbook:** one tap prints just your favorites (or everything shown if you have none) — pick Save as PDF in the print dialog for a PDF copy. The filter goes back to how it was afterwards.
- **🛍️ Shop the look:** every card has a Shop button that opens a shopping search for that exact top + bottoms.
- **Nothing else changed:** all 111 outfits, V15's custom backgrounds, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V15
- **🖼️ Custom backgrounds:** a new Background row under the color controls — pick **Theme** (the site's own light/dark background), a **solid color**, or a **two-color gradient** with an angle slider (0–360°). Picking a color while you're on Theme switches you to Color automatically, so the picker always does something.
- **🎨 Background presets:** six one-tap gradients — Blush, Midnight, Ocean, Mint, Sunset, Lavender — shown as little gradient dots. One tap paints the whole page.
- **Saved, like everything else:** your background lives in localStorage (`vj_bg`), so it comes back on reload, next to your accent, gradient, sticker and theme.
- **Update log updated:** the in-site log now lists V15 first, badged "Latest".
- **Nothing else changed:** all 111 outfits, V14's Update Log / Insights / Wishlist / shortcuts, V13's RGB sliders + header gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V14
- **📋 Update log:** a new tab with every version's changes, newest first (V2 through V14), so you can see at a glance what each update added. The current version is badged "Latest".
- **📊 Wardrobe Insights:** a new tab that reads your whole wardrobe — top colors as bars, a fits-by-month timeline, the 5 priciest and 5 cheapest fits (tap one to jump to it), the most-worn-again fit, and the underwear mix (thong / lace / cotton as % of the wardrobe).
- **💭 Wishlist:** tap 💭 Want on any card and the fit lands on a wishlist. The Bank shows the whole list with its total cost and whether your balance covers it — and buying a wanted fit takes it off the list automatically. There's a Wishlist filter chip too, and the wishlist rides along in Backup/Restore (backup version 10).
- **⌨️ Keyboard shortcuts:** press `r` anywhere for a random fit (the Random button was already there — now it has a key), `/` still focuses search, `Esc` still closes the lightbox or clears the search, and ← → still flip through photos in the lightbox.
- **Nothing else changed:** all 111 outfits, V13's RGB sliders + gradient, V12's Outfit of the Day / confetti / vibe donut / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V13
- **14 new fits (#98–111) from 15 new screenshots — now 111 outfits, 55 thongs, 20 lace.** #98 brown strapless tube top + light-wash cargo jeans + white Nike sneakers by the car (May 31, 2025, "sum light ✨"), #99 blue & white striped one-shoulder set (Mar 2, 2026, "felt cute ;)"), #100 dark green tee + gray sweatpants, #101 black & white striped sweater + matching shorts, #103 black graphic sweatshirt + dark green pants, #104 light pink tie-side bikini, #105 black bandeau + pink graphic sweatpants, #106 burgundy V-neck set with thigh cutouts, #107 black zip-up graphic hoodie + black sweatpants, #109 red tie-side bikini, #110 light pink sports bralette + shorts, #111 dark teal matching set (all ~Nov 29, 2026, no date on the photos). Reps, linked both ways: #102 the pink striped henley pajama set again (#23 — she's in tan slides this time, so those are on the card), #108 the black long-sleeve bodysuit again (#94). IMG_4262 was already in the site as #88 (pink hoodie + magenta shorts), so it was skipped, not added twice. Photos are cropped to the photo itself (no black bars or app chrome), 620×1063 like the rest.
- **RGB color sliders:** the color row now has R / G / B sliders (0–255) with a live hex readout, so you can dial in any accent color exactly. They stay in sync both ways — move a slider and the swatches, the color picker and the whole site follow; pick a swatch or a color and the sliders jump to match.
- **🌈 Custom header gradient:** turn it on and the header band becomes your own two-color gradient — pick the start and end colors and drag the angle (0–360°). Turn it off and the header goes back to the accent-tinted gradient from V12. Your gradient is saved, so it comes back on reload.
- **Nothing else changed:** all 111 outfits, V12's Outfit of the Day / confetti / vibe donut / card glow-up / favorite stamps, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V12
- **✨ Outfit of the Day:** a spotlight card above the grid with one fit a day — same pick for everyone on the same day (date-seeded), with a **View fit** button that jumps to the card and a **🔀 Shuffle** button that pulls a different one just for this visit (tomorrow it's the daily pick again).
- **Card glow-up:** cards lift and photos zoom a little on hover, and the header now sits on a soft gradient band in your accent color. Respects reduced-motion like the rest of the site.
- **🎉 Confetti on Buy:** buying an outfit in the Bank pops a little burst of confetti from the Buy button. No confetti if you have reduced motion on.
- **🍩 Vibe donut:** the stats bar grew a donut showing your whole wardrobe by vibe (Lounge, Date night, Cozy, Casual, Going out, Dance, Cooking, Other) — same groups as the chips, always adds up to all 97 fits. Tap a legend item and the grid filters to that vibe.
- **⭐ Sticker on favorites:** your chosen corner sticker (weed / heart / flower / snowflake) now also stamps your favorite cards, bottom-left of the photo. Change the sticker and every favorite updates; pick None and the stamps go away.
- **Nothing else changed:** all 97 outfits, V11 colors + corner stickers, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V11
- **🎨 Your color:** a color row under the title — 7 preset swatches (Pink, Purple, Blue, Teal, Green, Red, Gold) plus a color picker for any color you want. It recolors the whole site at once (buttons, chips, links, the Bank balance, progress bars, toasts) in light and dark mode, and it remembers your pick in this browser (like the Theme button — Pink is the reset). The phone's top bar color follows it too.
- **✦ Corner stickers:** pick one for the top-left and top-right corners — 🌿 Weed leaf, ❤️ Heart, 🌸 Flower, ❄️ Snowflake, or 🚫 None. They're little die-cut stickers (white outline, soft shadow, slightly tilted) that sit on top of the page without blocking taps, and your pick is remembered too.
- **Nothing else changed:** all 97 outfits, V10's #62 weed-leaf fix, Bank + Expenses, backup/restore, import, save/export and filters all work as before.

## What's new in V10
- **#62 fixed:** the green & white checkered pants now say what they are — "Green and white checkered wide-leg pants with an all-over marijuana-leaf print".
- **27 new fits (#71–97) from 29 new screenshots — now 97 outfits, 48 thongs, 20 lace.** TikTok: #71 dark green baby tee + white sweatpants (Mar 19, 2026), #72 pink henley + black stitch jeans (Mar 30), #73 white chef costume dress + hat (Oct 17, 2025, MotorSport), #74 black tie-front top + light jeans (Oct 20, Megan's Piano), #75 black square-neck top + light wide-leg jeans (Oct 20), #76/#77 the tan & black striped off-shoulder sweater — with black leggings (Oct 22) and with matching striped shorts (Oct 23, "draftsss from before i changed my fit"), #78 Harley Quinn costume (Oct 25, "last one i promise ... maybe"), #79 black nurse dress with red cross (Oct 28), #80 cream tie-front top + lavender mini skirt (Nov 1), #81 burgundy ribbed bodycon dress (Nov 4, "bowww"), #82 black leopard-trim bikini top + jeans (Nov 7, "sun blinding me"), #83 black top + pink plaid pleated skirt + black knee-high boots (Nov 7). Mirror selfies (no date on the photos, so marked ~Nov 29, 2026): #87 pink & white striped satin pajamas, #88 pink hoodie + magenta shorts, #89 pink lace bralette + thong set, #90 white/red polka-dot camisole + shorts, #91 gray Playboy hoodie + black leggings, #92 black hoodie + black Nike Pro shorts, #93 black hoodie + graphic sweatpants, #94 black scoop-neck bodysuit, #95 pink crop top + white sweatpants with gothic lettering, #96 black baby tee + "MY BOYFRIEND" shorts + tan slides, #97 gray ribbed romper. All with guessed 34C bra/panties, values, vibes, weather and songs, photos cropped to 620×1063 like the rest (mirror selfies center-cropped to the same ratio; the sideways hoodie shot stays as posted).
- **Grouped, not duplicated:** the 11-9 pink striped henley video and the 11-11 "Watch Me" flannel video turned out to be the *same videos* as #23 and #24 (same caption, song, date and like counts, just a different frame), so they went in as second photos on those cards instead of new entries. Three more are worn-again reps, linked both ways: #84 is the plaid-skirt fit again (#83, Nov 9 at the store, Just Dance), #85 is the red plaid flannel pants again (#24, Nov 11, the 200K-like video), #86 is the pink fleece vacation set again (#25, Nov 12, Drowning).
- **Nothing else changed:** V9 Bank + Expenses, V8 backup/restore, V7 import, V6 save/export, filters, stats and Songs all work as before.

## What's new in V9
- **9 new outfits (#62–70) from the new screenshots:** #62 red tie-front top + green & white checkered wide-leg pants (3 photos, Thot Shit — Megan Thee Stallion), #64 emerald-green sequin Poison Ivy dress (Oct 20, 2025, 1.2M likes), #67 white tank + pink shorts cooking (Jul 31), #68 black baby tee + floral wide-leg pants (Dec 3, 2025), #69 sage-green floral slip dress (Aug 29), #70 navy pajama set with white piping (Jun 4, Drowning — A Boogie wit da Hoodie ft. Kodak Black). All with guessed 34C bra/panties, values, vibes and songs, photos cropped to 620×1063 like the rest. Now 70 outfits, 30 thongs, 19 lace.
- **Worn again, not duplicated:** three of the screenshots are fits already in the log, so they went in as rep entries the way #50/#56 and #3/#46/#47 do — #63 is the polka-dot set again (#18), #65 is the Thanksgiving fit again (#32, same caption and song), #66 is the white/gray top + red flare pants again (#31, same caption). Each links back to its original with a “Same fit again” link, and the originals link back.
- **Bank, simpler + 💸 Expenses (like Lucia's, but simpler):** Withdraw is now just “Cash out” — the spending categories moved out of it. Expenses is one form: Amount + Category (Food, Clothes, Jewelry, Beauty, Rent / Bills, Fun / Nightlife, Travel, Other) + Note + “Log expense”. No date to pick (always today), no Cash/Bank choice (it's always your Bank — Victoria's site only has one balance, unlike Lucia's Cash + Bank), and it blocks you if you don't have enough. The Bank shows your total spent on expenses, your biggest category, and a per-category breakdown with bars; every expense is tagged “expense” in the Ledger, and deleting one refunds it. Expenses ride along in “⬇ Backup everything” / “⬆ Restore backup” and in the Bank's own Export/Import (backup version is now 9).
- **Nothing else changed:** V8 backup/restore, V7 import, V6 save/export, filters, stats and Songs all work as before.

## What's new in V8
- **Backup everything / Restore backup (closes the V7 gap):** V7's import only brought back added outfits — your ⭐ favorites and your Bank were still stuck in the old browser, and the Bank's own export was a second, separate file. Now “⬇ Backup everything” (next to Export) downloads one file, `victoria-backup-YYYY-MM-DD.json`, with your added outfits (internal fields stripped), your favorites, and your Bank (transactions + savings goal). “⬆ Restore backup” brings all three back on a fresh browser: outfits follow the same rules as Import (61 originals skipped, dupes skipped, clashes renumbered), favorites are kept only for fits that exist after the merge, and the Bank is replaced only by a valid backup — it asks first if that would wipe a Bank that already has transactions, and an empty backup Bank never wipes the current one. Hand it an outfits export by mistake and it tells you to use “⬆ Import added outfits” instead; a corrupt or empty file just toasts.
- **Nothing else changed:** V7 import, V6 save/export, filters, stats, Bank and Songs all work as before; `outfits.json` / `data.js` still hold only the 61 originals.

## What's new in V7
- **Import added outfits (closes the V6 loop):** V6 let you save outfits into the site and export them, but there was no way back in — an export was a one-way backup, and the site itself warned saved outfits were gone if you cleared site data or switched browsers. Now “⬆ Import added outfits” (next to Export, same pattern as the Bank's Import) restores them from an “Export outfits JSON” file, a single outfit JSON, or `{outfits: [...]}`. The 61 originals are skipped, outfits already here are skipped, and a number clash with a different fit gets the next free number. Bad files and files with nothing new get a toast instead of a crash.
- **Nothing else changed:** V6 save/export, filters, stats, Bank and Songs all work as before; `outfits.json` / `data.js` still hold only the 61 originals.

## What's new in V6
- **Save an outfit straight into the site:** the “Add an outfit” form now has a “💾 Save outfit” button — fill in date/top/bottoms, hit “✨ Suggest underwear” if you like, then Save. The outfit appears straight away as #62 (and #63, #64…) in the grid, filters, chips, stats and “Export outfits JSON”, with an “Added by you” tag and a dashed outline, and a “No photo” placeholder until you add a photo file. It lives in this browser only (localStorage, like favorites and the Bank), so it survives reloads but doesn't change `outfits.json` / `data.js` — use “Build JSON” + paste for that, as before. Delete a saved outfit from its card or from the “Your added outfits” list in the form.
- **Photo field:** the form has an optional photo-file field (e.g. `images/o62a.jpg`) — leave it blank and the card shows “No photo” instead of a broken image.
- `check-data.mjs` now prints the real outfit count instead of a hard-coded 61.

## What's new in V5
- **GitHub-friendly:** `LICENSE` (MIT), `CONTRIBUTING.md`, `.gitignore`, `.github/workflows/pages.yml` (validates with `node check-data.mjs`, then deploys to GitHub Pages on push to `main`), meta description / Open Graph / theme-color / manifest, scripts `defer`red, README structure + run + deploy instructions.
- **Stats bar:** wardrobe midpoint total, average / fit, thong & lace counts, favorites count — under the filter buttons, updated when you favorite something. The Bank's wardrobe panel now shows thong / lace / cotton counts too.
- **Vibe filters:** 🛋️ Lounge / 💕 Date night / 🧸 Cozy / 👟 Casual / 🌃 Going out / 💃 Dance / 🍳 Cooking chips, with counts.
- **Add an outfit form:** at the bottom of the Outfits tab — fill in date/top/bottoms/etc., hit “✨ Suggest underwear” (thong for tight minis/leggings, strapless for off-shoulder/tube/halter, lace for date night, sports for athletic), then “💾 Save outfit” to put it straight in the site, or “Build JSON” / “Copy JSON” / “Download JSON” to paste it into `outfits.json` and `data.js` (then run `node check-data.mjs`).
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
