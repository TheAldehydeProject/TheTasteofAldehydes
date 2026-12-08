#!/usr/bin/env python3
# ============================================================
# THE PICTURES — Prin Lomros' houses (houses/prin-lomros.html), run by hand,
# never by the site. Needs numpy and Pillow.
#
# The owner, 2026-12-08: "add the pictures from Prin Lomros ... for the
# pictures of the fragrances. Make sure that the one that don't fit you
# create a white extrapolated border for them and make them centered. The
# ones where the perfume is not centered, center it."
#
# Every perfume has a picture of its bottle on white from the house's own
# site (prinlomros.com), and most a second, a scene. The bottle shots come
# in every shape and with the bottle anywhere in them — 2048 square with the
# bottle a little to the right, 1696 x 2560 upright, a bottle touching the
# top edge. This finds the bottle in each (whatever is not the white ground
# round it, `GROUND_GAP`), stands it in the middle of a square, every bottle
# as tall in its square as the next (`FILL_H`, `FILL_W`), and where the
# square reaches past the photograph, carries the photograph's own white
# out to its edge: the ground's own colour, the photograph's last pixels let
# go into it over a few pixels (`FEATHER`) so no seam shows. A scene is only
# made smaller.
#
#   python3 tools/prin-lomros/pictures.py <folder of the downloaded pictures>
#
# reads <slug>-1.<ext> (the bottle) and <slug>-2.<ext> (the scene, where there
# is one) for every perfume in PERFUMES, and writes
#   images/Prin-Lomros/<house>/<slug>.webp        the bottle, square, 1000px
#   images/Prin-Lomros/<house>/<slug>-thumb.webp  the same, 160px, for the row
#   images/Prin-Lomros/<house>/<slug>-scene.webp  the scene, 1200px at most
#   images/Prin-Lomros/house-web/prin-lomros-house.webp
#                                                 the Houses view's picture: a
#                                                 bottle of each house (`frame`)
# and, with --sheet <file.png>, a contact sheet of all of them to look at.
# ============================================================
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "images", "Prin-Lomros")

# slug (as the house's own site names it), house folder.
# Comme un Carrousel and Lágrima Sagrada are no longer on the house's site:
# their one picture each is Parfumo's (credited under it on the page).
PERFUMES = [
    # Strangers Parfumerie
    ("a-la-folie", "Strangers"),
    ("a-sorta-fairytale-in-hyde-park", "Strangers"),
    ("aroon-sawat", "Strangers"),
    ("autumn-tea-and-yuzu-vanilla", "Strangers"),
    ("burning-ben", "Strangers"),
    ("caffeine-honey-2", "Strangers"),
    ("calin-dete", "Strangers"),
    ("cherry-amaretto", "Strangers"),
    ("cigar-rum", "Strangers"),
    ("cigar-rum-parfum", "Strangers"),
    ("comme-un-carrousel", "Strangers"),
    ("concrete-forest", "Strangers"),
    # Parfum Prissana
    ("akhetaten", "Prissana"),
    ("ayutthaya", "Prissana"),
    ("chetyre", "Prissana"),
    ("dunhuang", "Prissana"),
    ("gularb-matana", "Prissana"),
    ("hayra", "Prissana"),
    ("hirun", "Prissana"),
    ("karuna", "Prissana"),
    ("lagrima-sagrada", "Prissana"),
    ("ma-nishtana", "Prissana"),
    ("mandarava", "Prissana"),
    # PRIN (Haxan's pictures are the owner's own, and stay as they are)
    ("anatolia", "PRIN"),
    ("anatolia-anatolia", "PRIN"),
    ("arsalan", "PRIN"),
    ("burmite-honey", "PRIN"),
    ("eshu", "PRIN"),
    ("ganja-kasturi", "PRIN"),
    ("homa", "PRIN"),
    ("hurrem-sultan", "PRIN"),
    ("indigo-night", "PRIN"),
    ("kheerin", "PRIN"),
    ("mandodari", "PRIN"),
    ("mandodari-mandodari", "PRIN"),
]
# What a file is called on the page: the house's slug, tidied.
NAME = {"caffeine-honey-2": "caffeine-honey"}

# The Houses view's picture: one bottle of each house, Strangers, Prissana,
# PRIN, in a row on white.
HOUSE_ROW = ["cherry-amaretto", "ayutthaya", "ganja-kasturi"]

SIDE = 1000          # the bottle's square
THUMB = 160          # the row's square
SCENE = 1200         # the scene's longer side
FILL_H = 0.74        # how much of its square's height the bottle stands in
FILL_W = 0.62        # ... or its width, whichever asks for the larger square
GROUND_GAP = 24      # how far from the ground's colour a pixel is the bottle
WHITE_ENOUGH = 214   # a ground this light is a white ground
FEATHER = 10.0       # px: the photograph's edge let go into the ground


def ground(a):
    """The ground's colour: the middle of the photograph's outer border."""
    h, w, _ = a.shape
    b = max(4, int(min(h, w) * 0.015))
    edge = np.concatenate([a[:b].reshape(-1, 3), a[-b:].reshape(-1, 3),
                           a[:, :b].reshape(-1, 3), a[:, -b:].reshape(-1, 3)])
    return np.median(edge, axis=0)


def bottle_box(a, bg):
    """Where the bottle stands: every row and column with enough of it."""
    diff = np.abs(a - bg).max(axis=2)
    mask = diff > GROUND_GAP
    m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5))
    mask = np.asarray(m) > 127
    h, w = mask.shape
    rows = np.where(mask.sum(axis=1) > max(3, w * 0.004))[0]
    cols = np.where(mask.sum(axis=0) > max(3, h * 0.004))[0]
    if len(rows) == 0 or len(cols) == 0:
        return 0, 0, w, h
    return cols[0], rows[0], cols[-1] + 1, rows[-1] + 1


def centred(a, bg, box):
    """The bottle in the middle of a square, the ground carried out to its edges."""
    h, w, _ = a.shape
    x0, y0, x1, y1 = box
    bw, bh = x1 - x0, y1 - y0
    s = int(round(max(bh / FILL_H, bw / FILL_W)))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    left, top = int(round(cx - s / 2)), int(round(cy - s / 2))
    out = np.empty((s, s, 3), np.float32)
    out[:] = bg
    # Where the photograph is, the photograph.
    sx0, sy0 = max(0, left), max(0, top)
    sx1, sy1 = min(w, left + s), min(h, top + s)
    out[sy0 - top:sy1 - top, sx0 - left:sx1 - left] = a[sy0:sy1, sx0:sx1]
    # Past it, its last pixels let go into the ground, so no line is seen.
    ys = np.arange(s)[:, None] + top
    xs = np.arange(s)[None, :] + left
    cyy = np.clip(ys, 0, h - 1)
    cxx = np.clip(xs, 0, w - 1)
    dist = np.hypot(np.maximum(0, np.maximum(-ys, ys - (h - 1))),
                    np.maximum(0, np.maximum(-xs, xs - (w - 1))))
    outside = dist > 0
    if outside.any():
        near = a[cyy.repeat(s, 1) if cyy.shape[1] == 1 else cyy,
                 cxx.repeat(s, 0) if cxx.shape[0] == 1 else cxx]
        k = np.exp(-dist / FEATHER)[..., None]
        out[outside] = (near * k + bg * (1 - k))[outside]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))


def find(src, slug, k):
    for ext in ("jpg", "png", "jpeg", "webp"):
        p = os.path.join(src, f"{slug}-{k}.{ext}")
        if os.path.exists(p):
            return p
    return None


def save(im, path, size, quality=84):
    im = im.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    im.save(path, "WEBP", quality=quality, method=6)
    return im


# THE HOUSES VIEW'S PICTURE — a frame there is 0.86 as wide as it is tall
# (SHAPE in contact-sheet.js): a bottle of each house, Strangers' and PRIN's
# up either side and Prissana's in front between them, on white. Each is cut
# out along its own outline — everything the ground cannot be reached from
# the edge without crossing — so the one in front hides what is behind it.
FRAME_W, FRAME_H = 860, 1000


def silhouette(c, bg):
    """How much of each pixel is bottle: its outline filled, soft at its edge."""
    near = np.abs(c - bg).max(axis=2) > 14
    m = Image.fromarray((near * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))
    w, h = m.size
    outer = Image.new("L", (w + 2, h + 2), 0)
    outer.paste(m, (1, 1))
    ImageDraw.floodfill(outer, (0, 0), 128)
    a = np.asarray(outer, np.uint8)[1:-1, 1:-1]
    inside = (a != 128).astype(np.uint8) * 255
    soft = Image.fromarray(inside).filter(ImageFilter.GaussianBlur(1.2))
    return np.asarray(soft, np.float32)[..., None] / 255


def frame(bottles):
    row = [bottles.get(s) for s in HOUSE_ROW]
    if not all(row):
        return
    pic = np.full((FRAME_H, FRAME_W, 3), 255, np.float32)
    # where each stands: its middle across, its foot down, its height —
    # the two behind first, the one in front last
    places = [(0.25, 0.62, 0.5), (0.75, 0.62, 0.5), (0.5, 0.92, 0.52)]
    for im, (cx, foot, tall) in zip([row[0], row[2], row[1]], places):
        a = np.asarray(im.convert("RGB"), np.float32)
        bg = ground(a)
        x0, y0, x1, y1 = bottle_box(a, bg)
        pad = 6
        x0, y0 = max(0, x0 - pad), max(0, y0 - pad)
        x1, y1 = min(a.shape[1], x1 + pad), min(a.shape[0], y1 + pad)
        crop = Image.fromarray(a[y0:y1, x0:x1].astype(np.uint8))
        k = (tall * FRAME_H) / crop.height
        crop = crop.resize((max(1, int(crop.width * k)), int(crop.height * k)), Image.LANCZOS)
        c = np.asarray(crop, np.float32)
        alpha = silhouette(c, bg)
        left = int(cx * FRAME_W - crop.width / 2)
        top = int(foot * FRAME_H - crop.height)
        h, w = c.shape[:2]
        sx0, sy0 = max(0, -left), max(0, -top)
        sx1, sy1 = min(w, FRAME_W - left), min(h, FRAME_H - top)
        ys, xs = slice(top + sy0, top + sy1), slice(left + sx0, left + sx1)
        al = alpha[sy0:sy1, sx0:sx1]
        pic[ys, xs] = pic[ys, xs] * (1 - al) + c[sy0:sy1, sx0:sx1] * al
    save(Image.fromarray(np.clip(pic, 0, 255).astype(np.uint8)),
         os.path.join(OUT, "house-web", "prin-lomros-house.webp"), 1000)


def main():
    args = sys.argv[1:]
    sheet = None
    if "--sheet" in args:
        i = args.index("--sheet")
        sheet = args[i + 1]
        del args[i:i + 2]
    if args == ["--frame"]:
        # Only the Houses view's picture, from the bottles already made.
        frame({slug: Image.open(os.path.join(OUT, house, NAME.get(slug, slug) + ".webp"))
               for slug, house in PERFUMES if slug in HOUSE_ROW})
        return
    if len(args) != 1:
        sys.exit(__doc__ or "usage: pictures.py <folder> [--sheet out.png]")
    src = args[0]
    made = []
    bottles = {}
    for slug, house in PERFUMES:
        name = NAME.get(slug, slug)
        p = find(src, slug, 1)
        if not p:
            print("missing", slug)
            continue
        a = np.asarray(Image.open(p).convert("RGB"), np.float32)
        bg = ground(a)
        if bg.min() < WHITE_ENOUGH:
            print("not on white:", slug, bg)
            im = Image.fromarray(a.astype(np.uint8))
        else:
            im = centred(a, bg, bottle_box(a, bg))
        bottles[slug] = im
        made.append(save(im, os.path.join(OUT, house, name + ".webp"), SIDE))
        save(im, os.path.join(OUT, house, name + "-thumb.webp"), THUMB, 80)
        q = find(src, slug, 2)
        if q:
            sc = Image.open(q).convert("RGB")
            made.append(save(sc, os.path.join(OUT, house, name + "-scene.webp"), SCENE, 80))
        print("made", house, name, "and its scene" if q else "")
    frame(bottles)
    if sheet:
        t = 180
        cols = 8
        rows = (len(made) + cols - 1) // cols
        cs = Image.new("RGB", (cols * t, rows * t), (128, 128, 128))
        for i, im in enumerate(made):
            im = im.copy()
            im.thumbnail((t - 6, t - 6))
            cs.paste(im, ((i % cols) * t + (t - im.width) // 2, (i // cols) * t + (t - im.height) // 2))
        cs.save(sheet)


if __name__ == "__main__":
    main()
