// Usage: node check-data.mjs
// Checks outfits.json and data.js stay in sync and every outfit is complete.
// Also checks the sprite sheets: every photo must map to a sheet cell that
// exists on disk (see build-sprites.py for how sheets are built).
import { readFileSync, existsSync, readdirSync } from "node:fs";
const json = JSON.parse(readFileSync("outfits.json", "utf8"));
const dataJs = readFileSync("data.js", "utf8");
if (!dataJs.startsWith("window.OUTFITS=")) throw new Error("data.js must start with window.OUTFITS=");
const js = JSON.parse(dataJs.slice("window.OUTFITS=".length, -2));
const errs = [];
if (json.length !== js.length) errs.push(`count mismatch: outfits.json=${json.length} data.js=${js.length}`);
if (JSON.stringify(json) !== JSON.stringify(js)) errs.push("outfits.json and data.js differ — edit both, or re-run the sync step");
const seen = new Set();
for (const o of json) {
  if (seen.has(o.n)) errs.push(`duplicate n=${o.n}`);
  seen.add(o.n);
  for (const f of ["top", "bottoms", "shoes", "socks", "hair", "bra", "panties", "value", "vibe", "weather", "date", "iso"]) {
    if (!o[f]) errs.push(`outfit ${o.n}: missing/empty ${f}`);
  }
  if (o.bra && !o.bra.includes("34C")) errs.push(`outfit ${o.n}: bra should include 34C`);
  if (o.bra && !o.bra.includes("guessed")) errs.push(`outfit ${o.n}: bra should say guessed`);
  if (o.panties && !o.panties.includes("guessed")) errs.push(`outfit ${o.n}: panties should say guessed`);
  if (!o.bsug || !o.psug) errs.push(`outfit ${o.n}: bsug/psug should be 1`);
  if (!/\$\d+[–-]\d+/.test(o.value || "")) errs.push(`outfit ${o.n}: value "${o.value}" should look like $40–70`);
  if (!o.imgs?.length) errs.push(`outfit ${o.n}: no photos`);
  // day-of-week must match iso, unless the fit spans two days ("Wednesday / Monday")
  if (o.iso && o.day && !o.day.includes("/")) {
    const dow = new Date(o.iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "long" });
    if (dow !== o.day) errs.push(`outfit ${o.n}: day "${o.day}" does not match iso ${o.iso} (${dow})`);
  }
  // same top+bottoms twice is only OK if it's a worn-again link (rep)
  const dup = json.filter((x) => x.n !== o.n && x.top === o.top && x.bottoms === o.bottoms);
  if (dup.length && !(o.rep?.includes(dup[0].n) || dup[0].rep?.includes(o.n))) {
    errs.push(`outfit ${o.n}: same top+bottoms as outfit ${dup[0].n} — add it to rep if it's worn again`);
  }
}
const thongs = json.filter((o) => o.panties.includes("thong")).length;
const lace = json.filter((o) => (o.bra + " " + o.panties).includes("lace")).length;
console.log(`${json.length} outfits · ${thongs} thongs · ${lace} lace`);
// sprite sheets: same slot math as photoSlot() in app.js (3 cols x 4 rows)
const sorted = [...json].sort((a, b) => a.n - b.n);
let gi = 0; const needSheets = new Set(); let photos = 0;
for (const o of sorted) {
  for (const src of o.imgs || []) {
    photos++;
    const sheet = `images/sheet-${String(Math.floor(gi / 12) + 1).padStart(2, "0")}.jpg`;
    needSheets.add(sheet);
    if (!existsSync(sheet)) errs.push(`outfit ${o.n}: photo ${src} needs ${sheet}, which is missing — run python3 build-sprites.py`);
    gi++;
  }
}
const onDisk = readdirSync("images").filter((f) => f.startsWith("sheet-") && f.endsWith(".jpg"));
for (const f of onDisk) if (!needSheets.has("images/" + f)) errs.push(`images/${f} is not used by any photo — rebuild the sheets`);
if (!existsSync("images/o01a.jpg")) errs.push("images/o01a.jpg is missing — it is the og:image/favicon");
console.log(`${photos} photos · ${needSheets.size} sprite sheets`);
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log(`OK — outfits.json and data.js are in sync, all ${json.length} have bra/panties`);
