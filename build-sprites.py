#!/usr/bin/env python3
"""Regenerate the sprite sheets for the Victoria Jaimes outfit site.

Reads the photo order from outfits.json (outfits sorted by n ascending,
each outfit's imgs array in order), loads the source photos from
~/workspace/victoria-photos/ (the master backup — never deleted), and
packs them into sprite sheets in images/:

  - 3 columns x 4 rows = 12 photos per sheet
  - each cell 620x1063, sheet size 1860x4252
  - global photo index g (0-based) -> sheet floor(g/12)+1 (sheet-01.jpg, ...)
  - position p = g % 12 inside the sheet, col = p % 3, row = floor(p/3)
  - the last sheet's empty cells are filled solid white (#ffffff)
  - saved as JPEG quality 82

Usage: python3 build-sprites.py [--photos DIR] [--out DIR]
Defaults: photos = ~/workspace/victoria-photos, out = ./images
(relative to this script's directory, which is the site root).
"""
import argparse
import json
import os
import sys
from PIL import Image

SITE_DIR = os.path.dirname(os.path.abspath(__file__))
COLS, ROWS = 3, 4
CELL_W, CELL_H = 620, 1063
PER_SHEET = COLS * ROWS
QUALITY = 82


def photo_order(site_dir):
    with open(os.path.join(site_dir, "outfits.json")) as f:
        data = json.load(f)
    order = []
    for o in sorted(data, key=lambda x: x["n"]):
        for im in o["imgs"]:
            order.append(os.path.basename(im))
    return order


def build(photos_dir, out_dir, site_dir=SITE_DIR):
    order = photo_order(site_dir)
    if not order:
        print("no photos listed in outfits.json", file=sys.stderr)
        return 1
    os.makedirs(out_dir, exist_ok=True)
    n_sheets = (len(order) + PER_SHEET - 1) // PER_SHEET
    for s in range(n_sheets):
        sheet = Image.new("RGB", (COLS * CELL_W, ROWS * CELL_H), (255, 255, 255))
        for p in range(PER_SHEET):
            g = s * PER_SHEET + p
            if g >= len(order):
                break
            src = os.path.join(photos_dir, order[g])
            if not os.path.exists(src):
                print(f"MISSING source photo: {src}", file=sys.stderr)
                return 1
            with Image.open(src) as im:
                if im.size != (CELL_W, CELL_H):
                    print(f"WRONG SIZE {src}: {im.size} (expected {CELL_W}x{CELL_H})",
                          file=sys.stderr)
                    return 1
                sheet.paste(im.convert("RGB"),
                            ((p % COLS) * CELL_W, (p // COLS) * CELL_H))
        name = f"sheet-{s + 1:02d}.jpg"
        sheet.save(os.path.join(out_dir, name), "JPEG", quality=QUALITY)
        print(f"{name}: {min(PER_SHEET, len(order) - s * PER_SHEET)} photos")
    print(f"{len(order)} photos -> {n_sheets} sheets")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--photos", default=os.path.expanduser("~/workspace/victoria-photos"))
    ap.add_argument("--out", default=os.path.join(SITE_DIR, "images"))
    args = ap.parse_args()
    sys.exit(build(args.photos, args.out))


if __name__ == "__main__":
    main()
