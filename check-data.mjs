// Usage: node check-data.mjs
// Checks outfits.json and data.js stay in sync and every outfit is complete.
import { readFileSync } from "node:fs";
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
  for (const f of ["top", "bottoms", "shoes", "socks", "bra", "panties", "value", "vibe", "weather", "date", "iso"]) {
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
if (errs.length) { console.error(errs.join("\n")); process.exit(1); }
console.log("OK — outfits.json and data.js are in sync, all 61 have bra/panties");
