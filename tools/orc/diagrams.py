#!/usr/bin/env python3
"""THE DIAGRAMS OF THEORY 4, THE OLFACTORY RESPONSE CURVE (2026-12-11).

    python3 tools/orc/diagrams.py

Writes, into works/theory-04.html, never by hand:

  * every <svg> between its markers, <!-- ORC name --> and <!-- /ORC -->;
  * every number the writing asks to be worked out, in a
    <span class="orc-num" data-orc="key"> (the owner's blanks: "The area
    under the curve of the selected region is ______ (calculate it)");
  * the examples the calculator can load (De Profundis' six notes, Naxos and
    Black Sea), as JSON between <!-- ORC-DATA --> and <!-- /ORC-DATA -->.

Needs numpy and Pillow (as tools/apoteker/hill.py does).

TWO KINDS OF GRAPH. A FREQUENCY RESPONSE CURVE (FRC) is drawn as the rant's
spectra are — 20 to 20,000 Hz along the bottom, every doubling the same
width (FX0, FX1, F0, F1); each live line says where its scale stands
(data-x0, data-x1), so spectrum.js can play the sounds under them and draw
what is heard over them. An OLFACTORY RESPONSE CURVE (ORC) is the owner's:
Bright Dark units (BD) from -8192 to 8192 along the bottom, spaced by THE
CUBE ROOT ("a visually appealing intermediate", 2026-12-12; it was "my
version": neither the logarithm nor a straight line, in between), and
Arbitrary Intensity, or simply Intensity (I), from 0 to 100% going up
("AI" until 2026-12-14, the owner's "change AI to Intensity everywhere").

WHERE A CURVE COMES FROM. Naxos, Black Sea and De Profundis' six notes are
the owner's own curves, drawn in Paint (images/Theories/Theory 4/), read off
the pictures here (`digitise`): the black cross is the axes, the grey line
is the curve, the dark boxes are notes and never the curve. Each side of the
cross is read as the half of the axis it is (the owner drew the right a
little longer), and the top of the upright line is 100%.

AREAS ARE MEASURED ON THE GRAPH AS IT IS DRAWN: across, in the cube root of
BD (the width from 0 to 1 BD is one), up, in Intensity %. A "square unit" is one of
each. orc.js measures them the same way (N samples, the same rule), and a
test holds the two to the same numbers.
"""
import json
import math
import os
import re

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = os.path.join(ROOT, "works", "theory-04.html")
PICS = os.path.join(ROOT, "images", "Theories", "Theory 4")

# ------------------------------------------------------------------ the ORC
MAXBD = 8192.0
PMAX = MAXBD ** (1 / 3)          # 20.158...: the drawn half-width, in cube-root units
N = 561                          # samples across, u = -1 .. 1 (orc.js keeps the same)
US = np.linspace(-1, 1, N)
P_STEP = 2 * PMAX / (N - 1)      # the width of one sample, in cube-root units

F0, F1 = 20.0, 20000.0

# The thresholds (the owner's, change 4 and the calculator's list).
REGIONS = [
    ("total-bright", "Total bright", 32, 8192),
    ("total-dark", "Total dark", -8192, -32),
    ("total-mid", "Total intermediate", -256, 256),
    ("abs-dark", "Absolute dark", -8192, -256),
    ("abs-mid", "Absolute intermediate", -32, 32),
    ("abs-bright", "Absolute bright", 256, 8192),
    ("dark-mid", "Dark-intermediate overlap", -256, -32),
    ("bright-mid", "Bright-intermediate overlap", 32, 256),
]


def u_of(bd):
    return math.copysign(abs(bd) ** (1 / 3), bd) / PMAX


def bd_of(u):
    return math.copysign(MAXBD * abs(u) ** 3, u)


def n(v):
    return ("%.1f" % v).rstrip("0").rstrip(".")


def area(ys, a, b):
    """The area under ys (AI%, sampled on US) from a to b BD, in square
    units: the trapezoid rule over the samples, each end met where it
    falls between two."""
    pa, pb = u_of(a) * PMAX, u_of(b) * PMAX
    if pb < pa:
        pa, pb = pb, pa
    ps = US * PMAX

    def at(p):
        i = (p + PMAX) / P_STEP
        k = min(N - 2, max(0, int(math.floor(i))))
        f = i - k
        return ys[k] * (1 - f) + ys[k + 1] * f
    xs = [pa] + [p for p in ps if pa < p < pb] + [pb]
    tot = 0.0
    for i in range(len(xs) - 1):
        tot += (at(xs[i]) + at(xs[i + 1])) / 2 * (xs[i + 1] - xs[i])
    return tot


def bump(uc, h, w, flat=2.0):
    return h * np.exp(-0.5 * np.abs((US - uc) / w) ** flat)


def band_bd(lo, hi, h, soft=0.035):
    """A band from lo to hi BD, h high, its edges soft."""
    ua, ub = u_of(lo), u_of(hi)
    up = 1 / (1 + np.exp(-(US - ua) / soft))
    down = 1 / (1 + np.exp((US - ub) / soft))
    return h * up * down


# --------------------------------------------------------- the owner's curves
FILES = {
    "naxos": "naxos curve.png", "black-sea": "black Sea curve.png",
    "chrysanthemums": "De Profundis/Chrysanthemums.png", "green-notes": "De Profundis/Green Notes.png",
    "violets": "De Profundis/violets.png", "soil-tincture": "De Profundis/soil tincture.png",
    "incense": "De Profundis/Incense.png", "plum-tree": "De Profundis/plum tree.png",
}


def digitise(name):
    """The owner's curve read off their picture: AI% on US."""
    a = np.asarray(Image.open(os.path.join(PICS, FILES[name])).convert("RGB")).astype(int)
    H, Wd, _ = a.shape
    v = a.mean(axis=2)
    spread = a.max(axis=2) - a.min(axis=2)
    black = (v < 50) & (spread < 20)
    base = int(np.argmax(black.sum(axis=1)))
    vx = int(np.argmax(black[:base - 5].sum(axis=0)))
    vtop = int(np.where(black[:base - 5, vx])[0].min())
    row = np.where(black[base])[0]
    hx0, hx1 = int(row.min()), int(row.max())
    gray = (spread < 18) & (v > 95) & (v < 185)
    dark = v < 75
    col_y = np.full(Wd, np.nan)
    for x in range(Wd):
        for y in np.where(gray[:base + 3, x])[0]:
            if dark[max(0, y - 7):y + 8, max(0, x - 3):x + 4].mean() > 0.25:
                continue       # in a note's box, not the line
            col_y[x] = y
            break
    have = np.where(~np.isnan(col_y))[0]
    first, last = have.min(), have.max()
    xs = np.arange(Wd)
    inside = (xs >= first) & (xs <= last)
    col_y[inside] = np.interp(xs[inside], have, col_y[have])
    # a spike where the line ran past a note's box is taken out by the median
    # of the columns either side (a step, where the owner drew one, stays)
    filled = np.where(np.isnan(col_y), base, col_y)
    pad = np.pad(filled, 15, mode="edge")
    med = np.array([np.median(pad[i:i + 31]) for i in range(Wd)])
    col_y = np.where(np.isnan(col_y), np.nan, med)
    frac = np.where(np.isnan(col_y), 0.0, (base - 1 - col_y) / (base - vtop))
    frac = np.clip(frac, 0, 1)
    frac[frac < 0.025] = 0.0          # the line lying on the axis: nothing there
    k = np.ones(9) / 9                         # a hand's tremor smoothed away
    frac = np.convolve(np.pad(frac, 4, mode="edge"), k, mode="valid")
    # the picture's columns as places on the axis: each side its own half
    u_col = np.where(xs < vx, (xs - vx) / (vx - hx0), (xs - vx) / (hx1 - vx))
    ys = np.interp(US, u_col, frac * 100, left=0, right=0)
    ys[np.abs(US) > 1] = 0
    return np.clip(ys, 0, 100), dict(vx=vx, hx0=hx0, hx1=hx1)


def place(name, px):
    """A column of the owner's picture (at its full size) as BD."""
    _, g = CURVES_META[name]
    u = (px - g["vx"]) / (g["vx"] - g["hx0"]) if px < g["vx"] else (px - g["vx"]) / (g["hx1"] - g["vx"])
    return bd_of(max(-1, min(1, u)))


CURVES_META = {}


def owner(name):
    ys, g = digitise(name)
    CURVES_META[name] = (ys, g)
    return ys


# The notes the owner set on Naxos and Black Sea, by the middle of each box in
# their picture (at its full size, 1912 wide). Tobacco Leaf moved, at their
# word, between Honey and Cinnamon and Tonka Bean and Vanilla.
NAXOS_NOTES = [("Vanilla", 469), ("Tonka Bean", 549), ("Tobacco Leaf", 626), ("Cinnamon", 739), ("Honey", 751),
               ("Jasmine Sambac", 980), ("Cashmeran", 1126), ("Lavender", 1295), ("Bergamot", 1441), ("Lemon", 1505)]
BLACK_SEA_NOTES = [("Salt", 259), ("Ambergris", 285), ("Ozonic notes", 351), ("Watery Notes", 447),
                   ("Sea Notes", 560), ("Oakmoss", 695), ("Algae", 706), ("Patchouli", 765), ("White Musk", 801),
                   ("Ylang-Ylang", 890), ("Orange Blossom", 934), ("Myrtle", 1225), ("Bergamot", 1297)]


# ------------------------------------------------------------------ drawing
# Every diagram since 2026-12-12 is drawn LARGER (the owner: "make the
# template bigger, the numbers a little clearer, make sure there are never any
# overlaps between elements and words ... more room between different
# elements"): 760 wide, the width of the writing, its numbers and words in the
# o-* classes (bigger and brighter than the ed-* the other essays use), and
# NOTHING WRITTEN ON A LINE — every word stands in a lane of its own above,
# under or beside what it names.
#
# THE THREE REGIONS ARE ALWAYS THE SAME THREE COLOURS (the owner: "make sure
# you're thematically consistent; especially with the intermediate dark and
# bright areas"): dark (o-dark), intermediate (o-mid) and bright (o-bright),
# their overlaps hatched in the two colours they share — here, in the
# calculator, and in every palette (the colours are the page's own CSS
# variables, so the palette chooser at the top right changes them all).
W = 760
OX0, OX1 = 92, 716
OC = (OX0 + OX1) / 2
OH = (OX1 - OX0) / 2
FX0, FX1 = 92, 716           # the frequency curves' own ends (spectrum.js reads them off the page)


def ox(bd):
    return OC + u_of(bd) * OH


def oxu(u):
    return OC + u * OH


def esc(t):
    from html import escape
    return escape(t)


def text(x, y, s, cls="o-word", anchor="middle", extra=""):
    return '<text class="%s" x="%s" y="%s" text-anchor="%s"%s>%s</text>' % (cls, n(x), n(y), anchor, extra, s)


def svg(h, body, live=None, cls="", label=None, defs=""):
    rows = [] if live is None else (live if isinstance(live, list) else [live])
    lv = "".join('<path class="spec-live" d="" data-row="%d" data-top="%s" data-base="%s" data-x0="%s" data-x1="%s"/>'
                 % (i, t, b, FX0, FX1) for i, (t, b) in enumerate(rows))
    aria = ' role="img" aria-hidden="true"' if label is None else ' role="img" aria-label="%s"' % esc(label)
    return '<div class="orc-wide"><svg class="orc-svg%s" viewBox="0 0 %d %d"%s>%s%s%s</svg></div>' % (
        (" " + cls) if cls else "", W, h, aria, defs, body, lv)


def hatches(key):
    """The two overlaps' hatching, for one diagram (an id of its own)."""
    return ('<defs>'
            '<pattern id="%s-dm" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            '<rect class="o-fill-dark" width="7" height="7"/><rect class="o-fill-mid" width="3.5" height="7"/></pattern>'
            '<pattern id="%s-bm" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'
            '<rect class="o-fill-bright" width="7" height="7"/><rect class="o-fill-mid" width="3.5" height="7"/></pattern>'
            '</defs>') % (key, key)


# The five stretches of the axis, each in its region's colour (an overlap in
# the hatching of the two it shares).
PARTS = [("abs-dark", -8192, -256, "dark"), ("dark-mid", -256, -32, "dm"), ("abs-mid", -32, 32, "mid"),
         ("bright-mid", 32, 256, "bm"), ("abs-bright", 256, 8192, "bright")]


def part_fill(kind, key):
    return {"dark": 'class="o-fill-dark"', "mid": 'class="o-fill-mid"', "bright": 'class="o-fill-bright"',
            "dm": 'fill="url(#%s-dm)"' % key, "bm": 'fill="url(#%s-bm)"' % key}[kind]


# ---------------------------------------------------------- the FRC's frame
TICKS = [(20, "20"), (50, "50"), (100, "100"), (200, "200"), (500, "500"),
         (1000, "1k"), (2000, "2k"), (5000, "5k"), (10000, "10k"), (20000, "20k")]


def x_of(f):
    return FX0 + (FX1 - FX0) * math.log10(f / F0) / math.log10(F1 / F0)


def f_of(t):
    return F0 * (F1 / F0) ** t


def frc_frame(top, base, db=False, words=True):
    """The axes of a frequency response curve: how loud up the left (the
    word "louder" on every one, the owner's), the pitch along the bottom."""
    out = ['<path class="o-axis" d="M%s %s V%s H%s"/>' % (FX0, top - 10, base, FX1)]
    out.append('<path class="o-arrow" d="M%s %s l-4 8 h8 z"/>' % (FX0, top - 16))
    if not db:
        # the template's faint lines, without its numbers (the owner: "make
        # sure the curves follow the template")
        for k in range(1, 7):
            y = base - k / 6 * (base - top)
            out.append('<path class="o-grid" d="M%s %s H%s"/>' % (FX0, n(y), FX1))
    if db:
        for k in range(0, 7):
            y = base - k / 6 * (base - top)
            if k:
                out.append('<path class="o-grid" d="M%s %s H%s"/>' % (FX0, n(y), FX1))
            out.append(text(FX0 - 12, y + 4.5, "%d" % (k * 10), "o-num", "end"))
        out.append(text(FX0 - 12, top - 22, "louder (dB)", "o-word", "end"))
    else:
        out.append(text(FX0 - 12, top + 2, "louder", "o-word", "end"))
    out.append('<g class="o-ticks">' + "".join('<path d="M%s %s v6"/>' % (n(x_of(f)), base) for f, _ in TICKS) + "</g>")
    out += [text(x_of(f), base + 22, t, "o-num") for f, t in TICKS]
    out.append(text(FX1 + 22, base + 22, "Hz", "o-num", "start"))
    if words:
        out.append(text(FX0, base + 46, "← deep", "o-word", "start"))
        out.append(text(FX1, base + 46, "bright →", "o-word", "end"))
    return "".join(out)


def frc_area(fn, top, base, cls="o-curve", steps=400):
    pts = []
    for i in range(steps + 1):
        f = f_of(i / steps)
        a = max(0.0, min(1.0, fn(f)))
        pts.append((x_of(f), base - a * (base - top)))
    line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in pts)
    fill = line + " L%s %s L%s %s Z" % (n(FX1), n(base), n(FX0), n(base))
    return '<path class="%s-fill" d="%s"/><path class="%s" d="%s"/>' % (cls, fill, cls, line)


def hill(fc, h, s, flat=2):
    lc = math.log10(fc)
    return lambda f: h * math.exp(-0.5 * abs((math.log10(f) - lc) / s) ** flat)


def frc_line(f, h, top, base, cls="o-line"):
    x, y = x_of(f), base - h * (base - top)
    return ('<path class="%s" d="M%s %s V%s"/><circle class="%s-dot" cx="%s" cy="%s" r="3.4"/>'
            % (cls, n(x), base, n(y), cls, n(x), n(y)))


def panels_frc(rows, h=150, gap=64, top0=44, db=False):
    """Frequency curves one under another, each a whole frame of its own."""
    out, places = [], []
    for i, draw in enumerate(rows):
        top = top0 + i * (h + gap)
        base = top + h - 70
        places.append((top, base))
        out.append(frc_frame(top, base, db=db, words=(i == len(rows) - 1)))
        out.append(draw(top, base))
    return "".join(out), places, top0 + len(rows) * (h + gap) - gap + 10


# ------------------------------------------------------------------ FRCs
def frc_template():
    top, base = 56, 300
    parts = [hill(110, 0.58, 0.32), hill(900, 0.46, 0.5, 3), hill(5200, 0.52, 0.16), hill(14000, 0.2, 0.12)]

    def fn(f):
        v = sum(p(f) for p in parts) - 0.16 * math.exp(-0.5 * ((math.log10(f) - math.log10(2500)) / 0.09) ** 2)
        return max(0.02, min(0.92, v))
    out = frc_frame(top, base, db=True) + frc_area(fn, top, base)
    out += text(FX1, top - 22, "pitch (Hz) along the bottom", "o-word", "end")
    return svg(base + 62, out, label="A frequency response curve: pitch in hertz from 20 to 20000 along the bottom, intensity in decibels going up, and a curve with a peak in the deep end, a dip, and a peak in the bright end")


def frc_pitch():
    """The pitch is exponential: every step along it doubles the hertz.
    (2026-12-15 — the owner: "make image 4 two separate diagrams"; this and
    frc_intensity were one, Diagram 2, until then; and no title over it —
    "remove the titles of the graphs".)"""
    out = []
    base = 96
    fs = [55, 110, 220, 440, 880, 1760, 3520, 7040, 14080]
    xs = {f: FX0 + 20 + i * (FX1 - FX0 - 40) / (len(fs) - 1) for i, f in enumerate(fs)}
    out.append('<path class="o-axis" d="M%s %s H%s"/>' % (FX0, base, FX1))
    for f in fs:
        out.append('<path class="o-tick" d="M%s %s v-8"/>' % (n(xs[f]), base))
        out.append(text(xs[f], base + 24, str(f), "o-num"))
    out.append(text(FX1 + 10, base + 24, "Hz", "o-num", "start"))
    for a, b in [(440, 880), (880, 1760)]:
        xa, xb = xs[a] + 3, xs[b] - 3
        out.append('<path class="o-brace" d="M%s %s v-7 H%s v7"/>' % (n(xa), base - 22, n(xb)))
        out.append(text((xa + xb) / 2, base - 36, "×2", "o-call"))
    out.append(text(OC, base + 62, "440 → 880 is the same step as 880 → 1760", "o-word"))
    return svg(base + 90, "".join(out),
               label="The pitch: 55 to 14080 hertz, every doubling the same width, so 440 to 880 is the same step as 880 to 1760")


def frc_intensity():
    """The intensity is exponential too: every 10 dB up is ten times the
    intensity."""
    out = []
    y0 = 6
    rows = [(10, 1, y0 + 54), (20, 10, y0 + 120), (30, 100, y0 + 186)]
    per, pitch, x0 = 20, 12, 300
    for db, k, yy in rows:
        out.append(text(x0 - 56, yy + 5, "%d dB" % db, "o-call", "end"))
        out.append(text(x0 - 16, yy + 5, "×%d" % k, "o-num", "end"))
        for j in range(k):
            cx = x0 + (j % per) * pitch
            cy = yy - 4 + (j // per) * pitch
            out.append('<rect class="o-sq" x="%s" y="%s" width="8.5" height="8.5"/>' % (cx, cy))
    (_, _, y1), (_, _, y2), (_, _, y3) = rows
    # +10 dB: on the right, joining the first row to the second
    bx = x0 + per * pitch + 24
    out.append('<path class="o-brace" d="M%s %s h8 V%s h-8"/>' % (bx, y1 + 1, y2 + 1))
    out.append(text(bx + 22, (y1 + y2) / 2 + 6, "+10 dB:", "o-call", "start"))
    out.append(text(bx + 22, (y1 + y2) / 2 + 26, "ten times the intensity", "o-word", "start"))
    # +20 dB: on the left, joining the first row to the third
    lx = x0 - 110
    out.append('<path class="o-brace" d="M%s %s h-8 V%s h8"/>' % (lx, y1 + 1, y3 + 1))
    out.append(text(lx - 22, (y1 + y3) / 2 - 4, "+20 dB:", "o-call", "end"))
    out.append(text(lx - 22, (y1 + y3) / 2 + 16, "a hundred times", "o-word", "end"))
    return svg(y3 + 96, "".join(out),
               label="The intensity: 10, 20 and 30 decibels, one square, ten squares and a hundred squares; every 10 decibels up is ten times the intensity")


def frc_drag():
    top, base = 56, 236
    out = [frc_frame(top, base)]
    x = x_of(440)
    y = base - 0.6 * (base - top)
    out.append('<rect class="orc-drag-hit" x="%s" y="%s" width="%s" height="%s"/>' % (FX0, top - 12, FX1 - FX0, base - top + 12))
    out.append('<g class="orc-drag-tone" data-f="440" data-x0="%s" data-x1="%s" data-f0="%s" data-f1="%s">'
               '<path class="o-line" d="M%s %s V%s"/>'
               '<circle class="orc-drag-ring" cx="%s" cy="%s" r="13"/><circle class="o-line-dot" cx="%s" cy="%s" r="4.5"/>'
               '<text class="o-call orc-drag-say" x="%s" y="%s" text-anchor="middle">440 Hz</text></g>'
               % (FX0, FX1, n(F0), n(F1), n(x), base, n(y), n(x), n(y), n(x), n(y), n(x), n(y - 22)))
    return svg(base + 62, "".join(out), (top, base), cls="orc-drag",
               label="A pure tone at 440 hertz, one line, which can be dragged deeper to the left or brighter to the right")


def frc_5k():
    def row(a, say):
        return lambda top, base: (
            frc_line(5000, a, top, base)
            + '<path class="o-lead" d="M%s %s H%s"/>' % (FX0, n(base - a * (base - top)), n(x_of(5000)))
            + text(FX0 + 8, base - a * (base - top) - 10, say, "o-call", "start")
            + text(FX1, top - 18, "5000 Hz · intensity " + say, "o-title", "end"))
    body, places, h = panels_frc([row(0.36, "x"), row(0.72, "2x")], h=200, gap=60)
    return svg(h, body, places, label="Two curves, each one line at 5000 hertz: the first as tall as x, the second twice as tall, 2x")


def frc_600_6000():
    top, base = 56, 236
    a = 0.55
    out = frc_frame(top, base) + frc_line(600, a, top, base) + frc_line(6000, a, top, base)
    y = base - a * (base - top)
    out += '<path class="o-lead" d="M%s %s H%s"/>' % (FX0, n(y), n(x_of(6000)))
    out += text(x_of(600), y - 14, "600 Hz", "o-call") + text(x_of(6000), y - 14, "6000 Hz", "o-call")
    return svg(base + 62, out, (top, base), label="One curve with two lines of the same height, at 600 and at 6000 hertz")


def frc_band():
    top, base = 66, 246
    fn = hill(1000, 0.66, 0.26, 3)
    out = frc_frame(top, base) + frc_area(fn, top, base)
    out += text(x_of(1000), base - 0.66 * (base - top) - 16, "a band: many frequencies at once", "o-call")
    return svg(base + 62, out, (top, base), label="A band: a hill of sound round 1000 hertz, covering the frequencies either side of it")


def legend(x, y, items):
    """A key at the right of a graph: a swatch of each curve, and what it is."""
    out = []
    for i, (cls, say) in enumerate(items):
        yy = y + i * 22
        out.append('<rect class="%s" x="%s" y="%s" width="22" height="9" rx="2"/>' % (cls, n(x), n(yy - 8)))
        out.append(text(x + 30, yy + 1, say, "o-word", "start"))
    return "".join(out)


def frc_band_vary():
    def intensity(top, base):
        return (frc_area(hill(1000, 0.3, 0.26, 3), top, base, "o-faint")
                + frc_area(hill(1000, 0.78, 0.26, 3), top, base)
                + text(FX0 + 4, top - 22, "THE INTENSITY CHANGING", "o-title", "start")
                + legend(FX1 - 150, top - 26, [("o-swatch-faint", "quiet"), ("o-swatch", "intense")]))

    def width(top, base):
        return (frc_area(hill(1000, 0.62, 0.1, 3), top, base, "o-faint")
                + frc_area(hill(1000, 0.62, 0.42, 3), top, base)
                + text(FX0 + 4, top - 22, "THE SHAPE OR WIDTH CHANGING", "o-title", "start")
                + legend(FX1 - 150, top - 26, [("o-swatch-faint", "narrow"), ("o-swatch", "wide")]))
    body, places, h = panels_frc([intensity, width], h=230, gap=90, top0=64)
    return svg(h, body, places, label="Two pairs of bands. The intensity changing: a quiet band, faint, and an intense one. The shape or width changing: a narrow band, faint, and a wide one")


def frc_sum():
    """Two sounds of intensity x, and the two together: where they overlap
    they add up, louder (the owner: "remove the plus and equal sign")."""
    a = hill(620, 0.36, 0.17, 3)
    b = hill(1150, 0.36, 0.17, 3)

    def level(top, base, v, say):
        y = base - v * (base - top)
        return ('<path class="o-lead" d="M%s %s H%s"/>' % (FX0, n(y), FX1)
                + text(FX1 + 8, y + 5, say, "o-call", "start"))

    def one(fn, say):
        return lambda top, base: (level(top, base, 0.36, "x") + frc_area(fn, top, base)
                                  + text(FX0 + 4, top - 22, say, "o-title", "start"))

    def both(top, base):
        fx = math.sqrt(620 * 1150)
        peak = a(fx) + b(fx)
        return (level(top, base, 0.36, "x") + level(top, base, 0.72, "2x")
                + frc_area(a, top, base, "o-faint") + frc_area(b, top, base, "o-faint")
                + frc_area(lambda f: a(f) + b(f), top, base)
                + text(FX0 + 4, top - 22, "TOGETHER", "o-title", "start")
                + text(x_of(1500), base - 0.54 * (base - top) + 5, "← where they overlap: louder", "o-call", "start"))
    body, places, h = panels_frc([one(a, "THE FIRST SOUND · INTENSITY X"), one(b, "THE SECOND SOUND · INTENSITY X"), both],
                                 h=220, gap=74, top0=64)
    return svg(h, body, places,
               label="Two bands, each of intensity x, one round 620 hertz and one round 1150. Together, where they overlap, they add up and are louder, nearly 2x")


# ---------------------------------------------------------- the ORC's frame
XT = [-8192, -2048, -256, -32, 0, 32, 256, 2048, 8192]


def orc_frame(top, base, key, labels=True, words=False, grid=True, strip=True, lane=0):
    """The Olfactory Response Curve's frame: Intensity % up the left, its
    name turned up the side (it was "AI %" over the axis until 2026-12-14),
    every 10% a faint line; BD along the bottom with a tick for every
    doubling; the axis at 0; and under it THE STRIP — the five stretches of
    the axis in their regions' colours — then the numbers. Nothing written
    under them since 2026-12-14 (the owner: "make sure that the dark/bright
    that exists below the x axis of some graphs ... is consistent and doesnt
    exist there"): the strip says it. (`words` is kept so callers need not
    change, and does nothing.)"""
    out = []
    if grid:
        for k in range(10, 101, 10):
            y = base - k / 100 * (base - top)
            out.append('<path class="o-grid" d="M%s %s H%s"/>' % (OX0, n(y), OX1))
    for k in range(0, 101, 20):
        y = base - k / 100 * (base - top)
        out.append(text(OX0 - 12, y + 4.5, "%d" % k, "o-num", "end"))
    ym = (top + base) / 2
    out.append(text(OX0 - 54, ym, "Intensity %", "o-word", "middle", ' transform="rotate(-90 %s %s)"' % (n(OX0 - 54), n(ym))))
    out.append('<path class="o-axis" d="M%s %s V%s"/>' % (OX0, base, top - 6))
    out.append('<path class="o-axis" d="M%s %s H%s"/>' % (OX0, base, OX1))
    out.append('<path class="o-zero" d="M%s %s V%s"/>' % (n(OC), base, top - 6))
    tk = []
    for k in range(0, 14):
        for sgn in (1, -1):
            tk.append('<path d="M%s %s v5"/>' % (n(ox(sgn * 2 ** k)), base))
    tk.append('<path d="M%s %s v7"/>' % (n(OC), base))
    out.append('<g class="o-ticks">' + "".join(tk) + "</g>")
    y = base + 8
    if strip:
        out.append('<g class="o-strip">')
        for name, a, b, kind in PARTS:
            out.append('<rect %s x="%s" y="%s" width="%s" height="6"/>' % (part_fill(kind, key), n(ox(a)), y, n(ox(b) - ox(a))))
        out.append('</g>')
        y += 6
    if labels:
        out.append(bd_numbers(y))
        y += 18
    return "".join(out), y


def bd_numbers(y, cls="o-num"):
    """The BD numbers under an ORC's strip (its top at y)."""
    out = [text(ox(v), y + 18, ("−%d" % -v) if v < 0 else str(v), cls) for v in XT]
    out.append(text(OX1 + 26, y + 18, "BD", cls, "start"))
    return "".join(out)


def pts(ys, top, base):
    return [(oxu(u), base - y / 100 * (base - top)) for u, y in zip(US, ys)]


def orc_curve(ys, top, base, cls="o-curve", fill=True, whole=False):
    p = pts(ys, top, base)
    nz = [i for i, y in enumerate(ys) if y > 0.05]
    if not nz and not whole:
        return ""
    a, b = (0, N - 1) if whole else (max(0, nz[0] - 1), min(N - 1, nz[-1] + 1))
    line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in p[a:b + 1])
    out = ""
    if fill:
        out += '<path class="%s-fill" d="%s L%s %s L%s %s Z"/>' % (cls, line, n(p[b][0]), base, n(p[a][0]), base)
    return out + '<path class="%s" d="%s"/>' % (cls, line)


def shade(ys, a, b, top, base, attr):
    """The area under ys from a to b BD, filled."""
    ua, ub = sorted((u_of(a), u_of(b)))

    def at(u):
        return float(np.interp(u, US, ys))
    us = [ua] + [u for u in US if ua < u < ub] + [ub]
    line = " L".join("%s %s" % (n(oxu(u)), n(base - at(u) / 100 * (base - top))) for u in us)
    return '<path %s d="M%s %s L%s L%s %s Z"/>' % (attr, n(oxu(ua)), base, line, n(oxu(ub)), base)


def marks(items, top, base):
    """Dashed lines up from the axis, each named in the lane over the graph —
    never on a line: a name that would run into the one before goes a row up."""
    out, placed = [], []
    for v, say in items:
        x = ox(v)
        out.append('<path class="o-threshold" d="M%s %s V%s"/>' % (n(x), base + 4, top - 4))
        if not say:
            continue
        wdt = 8 * len(say) + 10
        row = 0
        while any(abs(px - x) < (wdt + pw) / 2 and pr == row for px, pr, pw in placed):
            row += 1
        placed.append((x, row, wdt))
        # a name at either end of the axis is set beside its line rather
        # than over it, so it never runs past the frame into its numbers
        if x - wdt / 2 < OX0 + 4:
            out.append(text(x - 4, top - 12 - row * 20, say, "o-call", "start"))
        elif x + wdt / 2 > OX1 - 4:
            out.append(text(x + 4, top - 12 - row * 20, say, "o-call", "end"))
        else:
            out.append(text(x, top - 12 - row * 20, say, "o-call"))
    return "".join(out)


def orc_graph(key, ys=None, top=70, h=230, shades=(), marked=(), title=None, extra="", curve_cls="o-curve",
              whole=False, behind=""):
    """One Olfactory Response Curve on the template, at the size every one
    is drawn at."""
    base = top + h
    frame, y = orc_frame(top, base, key)
    out = [behind, frame]
    for a, b, attr in shades:
        out.append(shade(ys, a, b, top, base, attr))
    if ys is not None:
        out.append(orc_curve(ys, top, base, curve_cls, fill=not shades, whole=whole))
    out.append(marks(marked, top, base))
    out.append(extra)
    return "".join(out), y, base


def overlap_zones(key, top, base, words=False, y_word=None):
    """The two overlaps as hatched columns behind a graph."""
    out = []
    for a, b, kind in [(-256, -32, "dm"), (32, 256, "bm")]:
        out.append('<rect %s class="o-zone" x="%s" y="%s" width="%s" height="%s"/>' % (
            part_fill(kind, key), n(ox(a)), top, n(ox(b) - ox(a)), base - top))
    return "".join(out)


# ------------------------------------------------------------ ORC: 1 to 5
def orc_reflect():
    """The frequency curve's own axis, 20 to 20000 Hz, reflected so the deep
    end is the far negative: dark on the left, intermediate at 0, bright on
    the right."""
    key = "rf"
    y = 120
    gap = 46                          # from 0 to ±20 Hz, either side
    half = OH - gap

    def at(f):
        u = math.log10(abs(f) / F0) / math.log10(F1 / F0)
        return OC + math.copysign(gap + u * half, f)
    out = []
    # the regions, as a band of colour under the axis
    out.append('<defs><linearGradient id="%s-g" x1="0" x2="1"><stop offset="0" class="o-stop-dark"/>'
               '<stop offset="0.5" class="o-stop-mid"/><stop offset="1" class="o-stop-bright"/></linearGradient></defs>' % key)
    out.append('<rect x="%s" y="%s" width="%s" height="12" rx="3" fill="url(#%s-g)"/>' % (OX0, y + 52, OX1 - OX0, key))
    out.append('<path class="o-axis" d="M%s %s H%s"/>' % (OX0, y, OX1))
    out.append('<path class="o-zero" d="M%s %s V%s"/>' % (n(OC), y + 8, y - 60))
    minor = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000]
    for f in minor:
        for sgn in (1, -1):
            out.append('<path class="o-tick" d="M%s %s v-8"/>' % (n(at(sgn * f)), y))
    for f, say in [(20, "20"), (200, "200"), (2000, "2k"), (20000, "20k")]:
        out.append(text(at(f), y + 26, say, "o-num"))
        out.append(text(at(-f), y + 26, "−" + say, "o-num"))
    out.append(text(OC, y + 26, "0", "o-num"))
    out.append(text(OX1 + 26, y + 26, "Hz", "o-num", "start"))
    out.append(text(OX0, y + 96, "dark: the negative values", "o-word o-dark-ink", "start"))
    out.append(text(OC, y + 96, "intermediate: 0", "o-word o-mid-ink"))
    out.append(text(OX1, y + 96, "bright: the positive values", "o-word o-bright-ink", "end"))
    out.append(text(at(-2000), y - 30, "the deep end, now on the far left", "o-word", "middle"))
    out.append(text(at(2000), y - 30, "the bright end, on the right", "o-word", "middle"))
    return svg(y + 130, "".join(out),
               label="A frequency response curve's axis from minus 20000 to 20000 hertz: the dark on the negative side, intermediate at 0 and the bright on the positive side")


def orc_scales():
    """The same values spaced three ways; every one says its number when it
    is pointed at."""
    out = []
    rows = [("LOGARITHMIC REPRESENTATION", "log"), ("LINEAR: TRUE DISTANCES*", "lin"),
            ("A VISUALLY APPEALING INTERMEDIATE", "mine")]
    vals = [2 ** k for k in range(0, 14)]
    gap = 190                     # 130 until 2026-12-15: "it looks too crowded"
    for i, (name, how) in enumerate(rows):
        y = 84 + i * gap
        out.append(text(OX0, y - 46, name, "o-title" + (" o-mid-ink" if how == "mine" else ""), "start"))
        out.append('<path class="o-axis" d="M%s %s H%s"/>' % (OX0, y, OX1))

        def at(v):
            if v == 0:
                return OC
            sgn = 1 if v > 0 else -1
            a = abs(v)
            if how == "log":
                u = (math.log2(a) + 1) / 14
            elif how == "lin":
                u = a / 8192
            else:
                u = u_of(a)
            return OC + sgn * u * OH
        for v in vals:
            for sgn in (1, -1):
                x = at(sgn * v)
                say = ("−%d" % v) if sgn < 0 else str(v)
                out.append('<g class="orc-node" tabindex="0" data-value="%s"><title>%s</title>'
                           '<circle class="orc-node-hit" cx="%s" cy="%s" r="9"/>'
                           '<circle class="%s" cx="%s" cy="%s" r="3.3"/></g>'
                           % (say, say, n(x), y, "o-dot-mine" if how == "mine" else "o-dot", n(x), y))
        out.append('<g class="orc-node" tabindex="0" data-value="0"><title>0</title><circle class="orc-node-hit" cx="%s" cy="%s" r="9"/>'
                   '<circle class="o-dot-zero" cx="%s" cy="%s" r="4.8"/></g>' % (n(OC), y, n(OC), y))
        shown = {"log": [1, 16, 256, 8192], "lin": [2048, 4096, 8192], "mine": [32, 256, 2048, 8192]}[how]
        for v in shown:
            out.append(text(at(v), y + 32, str(v), "o-num"))
            out.append(text(at(-v), y + 32, "−%d" % v, "o-num"))
        out.append(text(OC, y + 32, "0", "o-num"))
        if how == "lin":
            out.append(text(OC, y + 68, "* here, ±1 to ±512 all stand within a few pixels of 0", "o-word"))
    return svg(84 + 2 * gap + 70, "".join(out),
               label="The same values, plus and minus 1 to 8192, on three rulers: logarithmic, where they stand evenly; linear, where they crowd at 0; and a visually appealing intermediate, the cube root")


def orc_axes():
    key = "ax"
    top, h = 40, 280
    body, y, base = orc_graph(key, top=top, h=h)
    out = [body]
    # one step along: ×2
    xa, xb = ox(256), ox(512)
    out.append('<path class="o-brace" d="M%s %s v-8 H%s v8"/>' % (n(xa), base - 16, n(xb)))
    out.append(text((xa + xb) / 2, base - 32, "one step: ×2", "o-call"))
    # one step up: ×10
    ya, yb = base - 0.4 * h, base - 0.5 * h
    out.append('<path class="o-brace" d="M%s %s h8 V%s h-8"/>' % (OX0 + 14, n(ya), n(yb)))
    out.append(text(OX0 + 32, (ya + yb) / 2 + 5, "10% up: ten times the intensity", "o-call", "start"))
    return svg(y + 24, "".join(out), defs=hatches(key),
               label="The new axes. Along the bottom, Bright Dark units from minus 8192 to 8192, every tick double the one before. Going up, Intensity from 0 to 100 percent in steps of 10, each ten times the one under it")


def orc_thresholds():
    """The thresholds as three bars, the overlaps hatched behind — and since
    2026-12-14 (the owner: "make diagram 12 show all of these areas ... above
    the graph, put there labels (kind of like brackets that looks like
    /------------\\ above each of the increments)") the five parts they make
    bracketed above them, dark to bright, each named: the absolute three on
    the first row, the two overlaps a row higher, on leaders that pass
    between the names under them."""
    key = "th"
    yb = 112                       # the brackets' line
    top, base = 142, 352
    out = [overlap_zones(key, top, base)]
    parts = [(-8192, -256, "dark", ["absolute", "dark"], 1), (-256, -32, "dm", ["dark–intermediate", "overlap"], 2),
             (-32, 32, "mid", ["absolute", "intermediate"], 1), (32, 256, "bm", ["bright–intermediate", "overlap"], 2),
             (256, 8192, "bright", ["absolute", "bright"], 1)]
    for a0, b0, kind, words, row in parts:
        x0, x1 = ox(a0) + 3, ox(b0) - 3
        cx = (x0 + x1) / 2
        out.append('<path class="o-bracket o-br-%s" d="M%s %s L%s %s H%s L%s %s"/>' % (
            kind, n(x0), yb + 8, n(x0 + 5), yb, n(x1 - 5), n(x1), yb + 8))
        ink = {"dark": "o-dark-ink", "mid": "o-mid-ink", "bright": "o-bright-ink"}.get(kind, "")
        if row == 1:
            out.append(text(cx, yb - 32, words[0], "o-word " + ink))
            out.append(text(cx, yb - 12, words[1], "o-word " + ink))
        else:
            out.append('<path class="o-lead" d="M%s %s V%s"/>' % (n(cx), yb - 2, yb - 50))
            out.append(text(cx, yb - 78, words[0], "o-word"))
            out.append(text(cx, yb - 58, words[1], "o-word"))
    # 2026-12-15 — "remove the number of steps after "dark" bright or
    # intermediate. also label them "(Total) Dark" and do the same for the
    # other two"
    rows = [("dark", -8192, -32, "dark", "(Total) Dark: −8192 to −32", "right"),
            ("intermediate", -256, 256, "mid", "(Total) Intermediate: −256 to 256", "right"),
            ("bright", 32, 8192, "bright", "(Total) Bright: 32 to 8192", "left")]
    for i, (name, a, b, kind, say, side) in enumerate(rows):
        yy = top + 26 + i * 62
        out.append('<rect %s x="%s" y="%s" width="%s" height="22" rx="3"/>' % (part_fill(kind, key), n(ox(a)), yy, n(ox(b) - ox(a))))
        if side == "right":
            out.append(text(ox(b) + 12, yy + 16, say, "o-word o-%s-ink" % kind, "start"))
        else:
            out.append(text(ox(a) - 12, yy + 16, say, "o-word o-%s-ink" % kind, "end"))
    out.append('<path class="o-axis" d="M%s %s H%s"/>' % (OX0, base, OX1))
    for k in range(0, 14):
        for sgn in (1, -1):
            out.append('<path class="o-tick" d="M%s %s v6"/>' % (n(ox(sgn * 2 ** k)), base))
    for v in XT:
        out.append(text(ox(v), base + 24, ("−%d" % -v) if v < 0 else str(v), "o-num"))
    out.append(text(OX1 + 26, base + 24, "BD", "o-num", "start"))
    # the overlaps named under the axis, in a row of their own
    for a, b, say, anchor in [(-256, -32, "dark–intermediate overlap", "end"), (32, 256, "bright–intermediate overlap", "start")]:
        cx = (ox(a) + ox(b)) / 2
        out.append('<path class="o-lead" d="M%s %s V%s"/>' % (n(cx), base + 32, base + 48))
        out.append(text(cx + (8 if anchor == "start" else -8), base + 62, say, "o-word", anchor))
    return svg(base + 80, "".join(out), defs=hatches(key),
               label="The thresholds. Total dark from minus 8192 to minus 32; total bright from 32 to 8192; total intermediate from minus 256 to 256. Between minus 256 and minus 32, and between 32 and 256, intermediate overlaps the dark and the bright. Above, the five parts they make, bracketed from dark to bright: absolute dark, the dark-intermediate overlap, absolute intermediate, the bright-intermediate overlap and absolute bright")


def hot(say, body, cls=""):
    """Something in a diagram that says what it is when pointed at."""
    return ('<g class="orc-hot%s" tabindex="0" data-explain="%s"><title>%s</title>%s</g>'
            % ((" " + cls) if cls else "", esc(say), esc(say), body))


def orc_final():
    key = "fn"
    top, h = 70, 280
    base = top + h
    body, y, _ = orc_graph(key, top=top, h=h, behind=overlap_zones(key, top, base))
    out = [body]
    # the hint, right over the graph (2026-12-14 — "move Point at anything on
    # the graph to have it explained. exactly above the graph please and
    # remove that logo thing that comes before it"); orc.js words it for a
    # finger on a touch screen
    out.append(text(OX0, top - 40, "Point at anything on the graph to have it explained.", "o-hint orc-hint", "start", ' aria-hidden="true"'))
    out.append(hot("The X axis: Bright Dark units (BD). Negative is dark, positive is bright, 0 is intermediate. "
                   "Every step along doubles the BD: one step darker or brighter.",
                   '<path class="orc-hot-line" d="M%s %s H%s"/><rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="44"/>'
                   % (OX0, base, OX1, OX0, base - 4, OX1 - OX0)))
    out.append(hot("The Y axis: Arbitrary Intensity, or simply Intensity (I), as a percentage. Like the decibel, each 10% up is ten "
                   "times the intensity, so 40% to 60% is ten times harder than 40% to 50%.",
                   '<path class="orc-hot-line" d="M%s %s V%s"/><rect class="orc-hot-pad" x="%s" y="%s" width="76" height="%s"/>'
                   % (OX0, base, top - 6, OX0 - 70, top - 10, h + 10)))
    for (a, b, kind, say) in [(-8192, -256, "dark", "Absolutely dark: from −8192 to −256 BD, where only the dark region reaches."),
                              (-256, -32, "dm", "The dark-intermediate overlap: from −256 to −32 BD, where the dark and the intermediate bleed into one another."),
                              (-32, 32, "mid", "Absolutely intermediate: from −32 to 32 BD."),
                              (32, 256, "bm", "The bright-intermediate overlap: from 32 to 256 BD, where the intermediate and the bright bleed into one another."),
                              (256, 8192, "bright", "Absolutely bright: from 256 to 8192 BD, where only the bright region reaches.")]:
        out.append(hot(say, '<rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="%s"/>' % (n(ox(a)), top, n(ox(b) - ox(a)), h)))
    return svg(y + 24, "".join(out), cls="orc-explained", defs=hatches(key),
               label="The Olfactory Response Curve: Bright Dark units from minus 8192 to 8192 along the bottom, Intensity from 0 to 100 percent going up, the dark, intermediate and bright regions in their colours and their overlaps hatched")


# ------------------------------------------------------------- application
def dior(which):
    """Since 2026-12-14 (the owner: "shift the curves a little more medially?
    so they will have a little overlap with the center ... i want the
    cologne to reach more into the higher parts of the ORC compared to the
    parfum to the low parts"): each band runs a little past 0, the
    Cologne's out to the very bright end, the Parfum's not so far into the
    dark."""
    key = "d" + which[0]
    if which == "cologne":
        ys, say, at, span = band_bd(-3, 6000, 78, 0.045), "Dior Homme Cologne", 1500, "a little under 0 to 6000 BD, bright, and nothing dark"
    else:
        ys, say, at, span = band_bd(-2600, 3, 70, 0.045), "Dior Homme Parfum", -900, "minus 2600 to a little over 0 BD, dark, and nothing bright"
    top, h = 40, 240
    body, y, base = orc_graph(key, ys, top=top, h=h)
    yv = base - float(np.interp(u_of(at), US, ys)) / 100 * h
    body += text(ox(at), yv - 18, say, "o-call")
    return svg(y + 24, body, defs=hatches(key), label="The Olfactory Response Curve of %s: a band from %s" % (say, span))


# ----------------------------------------------------- what is in an ORC
# 2026-12-14 (the owner's "Content of an ORC"): a note, three, many — and the
# perfume with a gap, under "For gaps".
LEMON = (u_of(2600), 70, 0.035)


def labelled(key, ys, names, label="", behind="", faint=()):
    """One curve on the template, each name over its own hill (no title over
    it since 2026-12-15 — "remove the titles of the graphs")."""
    top, h = 40, 240
    base = top + h
    frame, y = orc_frame(top, base, key)
    out = [behind, frame]
    for f in faint:
        out.append(orc_curve(f, top, base, "o-faint", fill=False))
    out.append(orc_curve(ys, top, base, whole=True))
    for name, u, anchor, dy in names:
        yv = base - float(np.interp(u, US, ys)) / 100 * h
        out.append(text(oxu(u) + (8 if anchor == "start" else -8 if anchor == "end" else 0), yv - 16 + dy, name, "o-call", anchor))
    return svg(y + 24, "".join(out), defs=hatches(key), label=label)


def orc_lemon():
    u, hgt, w = LEMON
    ys = bump(u, hgt, w)
    return labelled("lm", ys, [("Amalfi lemon", u, "middle", 0)],
                    "An Amalfi lemon note on its own: a narrow peak in the bright, near 2600 BD")


def orc_three():
    u, hgt, w = LEMON
    oud = bump(u_of(-1500), 52, 0.09)
    van = bump(u_of(-8), 60, 0.18, 4)
    ys = np.clip(oud + van + bump(u, hgt, w), 0, 100)
    return labelled("th3", ys, [("oud", u_of(-1500), "middle", 0), ("vanilla, a band", u_of(-8), "middle", 0),
                                ("Amalfi lemon", u, "middle", 0)],
                    "Oud as a hill in the dark near minus 1500 BD, vanilla as a wide band in the intermediate, and the Amalfi lemon as a narrow peak in the bright")


FULLER = [(-5200, 26, 0.06), (-1500, 40, 0.09), (-600, 34, 0.07), (-250, 30, 0.08), (-40, 34, 0.15),
          (12, 24, 0.07), (90, 22, 0.08), (700, 30, 0.07), (2600, 36, 0.04), (5600, 20, 0.05)]


def orc_fuller():
    comps = [bump(u_of(bd), hgt, w) for bd, hgt, w in FULLER]
    ys = np.clip(sum(comps), 0, 100)
    return labelled("fu", ys, [], "Ten notes and accords, each a faint hill across the axis, and the fuller curve they add up to, drawn bold, from the dark end to the bright", faint=comps)


def gap_dark():
    """The oud-centred perfume of the rant's Diagram 9, as an ORC (the owner:
    "adjust everything to the templates in theory 4 ... it should show an ORC
    not an FRC. also switch the spices and myrrh, labdanum ... remove the
    text 'a gap: nothing bright'"): the oud far in the dark, a gap, the
    myrrh and labdanum, the spices going off into the intermediate, and
    nothing bright."""
    oud = bump(u_of(-3500), 50, 0.07)
    myrrh = bump(u_of(-350), 66, 0.1)
    spice = bump(u_of(-40), 32, 0.07)
    ys = np.clip(oud + myrrh + spice, 0, 100)
    return labelled("gd", ys, [("oud", u_of(-3500), "middle", 0), ("myrrh, labdanum", u_of(-350), "middle", 0),
                               ("spices", u_of(-30), "start", 4)],
                    "An oud-centred perfume: oud far in the dark, a gap, myrrh and labdanum, the spices going off towards the intermediate, and nothing in the bright")


def pinned(key, ys, notes):
    """A curve with its notes let down under it as labels on thin lines, in
    rows with room between them. Since 2026-12-15 (the owner: "make sure
    that you can see at least some part of the notes lines and make them
    somewhat continuous. if you can make the X axis semi-opaque or
    something") every line runs on unbroken from its note on the curve to
    its name, over the strip — let down to half its strength in these two
    (`orc-pinned`) — and under the axis's numbers, each of which stands on
    a little of the page's own ground so a line passes behind it."""
    top, h = 40, 240
    base = top + h
    frame, y = orc_frame(top, base, key, labels=False)
    out = [frame, orc_curve(ys, top, base)]
    lane = y + 18 + 30
    placed, lines, names = [], [], []
    for name, bd, *rest in sorted(notes, key=lambda t: t[1]):
        x = ox(bd)
        wdt = 8.2 * len(name) + 16
        row = 0
        while any(abs(px - x) < (wdt + pw) / 2 + 10 and pr == row for px, pr, pw in placed):
            row += 1
        placed.append((x, row, wdt))
        yv = base - float(np.interp(u_of(bd), US, ys)) / 100 * h
        ly = lane + 18 + row * 30
        dashed = bool(rest and rest[0] == "dashed")
        cls = "orc-pin%s" % (" orc-pin-dashed" if dashed else "")
        lines.append('<path class="%s" d="M%s %s V%s"/>' % (cls, n(x), n(yv), n(ly - 14)))
        lines.append('<circle class="orc-pin-head" cx="%s" cy="%s" r="3"/>' % (n(x), n(yv)))
        names.append(text(x, ly, name, "o-word orc-pin-name" + (" orc-pin-say" if dashed else "")))
    out += lines
    out.append(bd_numbers(y, "o-num o-halo"))
    out += names
    deepest = max(r for _, r, _ in placed)
    return "".join(out), lane + 18 + deepest * 30 + 24


def naxos():
    notes = [(nm, place("naxos", px)) for nm, px in NAXOS_NOTES]
    body, h = pinned("nx", CURVES["naxos"], notes)
    return svg(h, body, cls="orc-pinned", defs=hatches("nx"), label="Xerjoff Naxos on the Olfactory Response Curve: a broad hill across the middle, darker on the left with tobacco leaf, tonka bean, vanilla, honey and cinnamon, and brighter on the right with jasmine sambac, cashmeran, lavender, bergamot and lemon")


def black_sea():
    notes = [(nm, place("black-sea", px)) for nm, px in BLACK_SEA_NOTES]
    notes.append(("ambroxan", bd_of(0.7), "dashed"))
    body, h = pinned("bs", CURVES["black-sea"], notes)
    return svg(h, body, cls="orc-pinned", defs=hatches("bs"), label="Black Sea by Lorenzo Pazzaglia on the Olfactory Response Curve: a tall hill on the dark side with salt, ambergris, the ozonic, watery and sea notes, oakmoss, algae, patchouli and white musk; a middle height round ylang-ylang and orange blossom; and a low hill on the bright side with myrtle and bergamot, its upper end the ambroxan")


# ------------------------------------------------------------------ areas
def arbitrary():
    return np.clip(bump(-0.52, 58, 0.2) + bump(-0.08, 36, 0.12) + bump(0.5, 44, 0.16) + bump(-0.95, 9, 0.05), 0, 100)


def auc_graph(key, ys, shades, marked=(), label="Arbitrary curve", legend_items=None):
    top, h = 76, 240
    body, y, base = orc_graph(key, ys, top=top, h=h, shades=shades, marked=marked)
    out = [body]
    if legend_items:
        x = OX0
        yy = y + 34
        for i, (attr, say) in enumerate(legend_items):
            if x + 230 > OX1 + 40:
                x = OX0
                yy += 26
            out.append('<rect %s x="%s" y="%s" width="22" height="12" rx="2"/>' % (attr, n(x), n(yy - 10)))
            out.append(text(x + 30, yy + 1, say, "o-word", "start"))
            x += 30 + 8.2 * len(say) + 26
        y = yy + 6
    return svg(y + 24, "".join(out), defs=hatches(key), label=label)


def pct(a, b):
    return 100.0 * a / b if b else 0.0


# ---------------------------------------------------------------- mean curve
# THE MEAN, worked out at EVERY WHOLE BD FROM −8192 TO 8192 (16,385 of them;
# the owner, 2026-12-12: "i actually want you to do that for all BD values,
# even despite the fact that the screen doesnt have them ... while keeping
# error minimal"), and at the 561 points the graph is drawn with, by one rule
# (orc.js keeps the same, and footnote 6 says it in words):
#   * a layer is read at a BD along the straight line between the two drawn
#     points either side of it (it is drawn as those points, so reading it
#     any other way would be inventing it);
#   * the layers' heights there are averaged, a layer at 0 left out (the
#     owner's rule), a layer only just above 0 counting in proportion to its
#     height, in full from SOFT, so a note rising from the axis eases into
#     the average instead of halving it at once;
#   * and that is smoothed by a bell SMOOTH drawn points wide (in the graph's
#     own spacing), worked out by adding up KERNEL readings across it at
#     every BD — exact for the bell, not rounded to the drawn points.
SOFT = 10.0      # AI%: from here up a layer counts in full
SMOOTH = 4.0     # the bell's width (sigma), in drawn points
KERNEL = 41      # readings across the bell, ±3 sigma
STEP_U = 2.0 / (N - 1)
SIGMA_U = SMOOTH * STEP_U
BD_ALL = np.arange(-8192, 8193)


def raw_mean_at(layers, u):
    """The owner's average, softened at 0, at places u (any array)."""
    uc = np.clip(u, -1, 1)
    num = np.zeros_like(uc, dtype=float)
    den = np.zeros_like(uc, dtype=float)
    for ys in layers:
        v = np.interp(uc, US, ys)
        w = np.clip(v / SOFT, 0, 1)
        num += w * v
        den += w
    return np.where(den > 1e-9, num / np.maximum(den, 1e-9), 0.0)


def mean_at(layers, u):
    d = np.linspace(-3 * SIGMA_U, 3 * SIGMA_U, KERNEL)
    k = np.exp(-0.5 * (d / SIGMA_U) ** 2)
    k /= k.sum()
    vals = raw_mean_at(layers, u[:, None] + d[None, :])
    return (vals * k[None, :]).sum(axis=1)


def mean_of(layers):
    """The mean at the drawn points (what is drawn)."""
    return mean_at(layers, US)


def mean_every(layers):
    """The mean at every whole BD from −8192 to 8192."""
    u = np.sign(BD_ALL) * np.abs(BD_ALL) ** (1 / 3) / PMAX
    return mean_at(layers, u)


def mean_blank():
    key = "mb"
    top, h = 56, 220
    body, y, base = orc_graph(key, top=top, h=h)
    yy = y + 30
    body += '<rect class="orc-label-box" x="%s" y="%s" width="360" height="38" rx="3"/>' % (n(OC - 180), yy)
    body += text(OC - 164, yy + 24, "note or accord:", "o-word", "start")
    body += '<path class="orc-label-line" d="M%s %s H%s"/>' % (n(OC - 30), yy + 27, n(OC + 164))
    return svg(yy + 62, body, defs=hatches(key), label="An empty Olfactory Response Curve, with a box under it to name the note or accord it is for")


def kbump(uc, h, w):
    """A hill that is nothing outside uc ± w, as a drawn note is."""
    t = (US - uc) / w
    return np.where(np.abs(t) < 1, h * (1 - t * t) ** 2, 0.0)


SAMPLE_LAYERS = [("Vanilla", kbump(-0.42, 56, 0.34)),
                 ("Iris", kbump(-0.02, 44, 0.36)),
                 ("Bergamot", kbump(0.55, 62, 0.28))]


def stacked(key, items, h=200, gap=56, top0=44, cls="o-curve"):
    """Curves one under another, each on the whole template, at full size,
    named over its top left."""
    out = []
    y0 = top0
    for i, (name, ys) in enumerate(items):
        top = y0 + 40
        base = top + h
        frame, y = orc_frame(top, base, key, words=(i == len(items) - 1))
        out.append(frame)
        out.append(orc_curve(ys, top, base, cls))
        out.append(text(OX0, y0 + 4, name, "o-title", "start"))
        y0 = y + gap
    return "".join(out), y0 - gap + 20


def mean_layers3():
    body, h = stacked("ml", [("NOTE OR ACCORD: " + name.upper(), ys) for name, ys in SAMPLE_LAYERS], h=170)
    return svg(h, body, defs=hatches("ml"), label="Three Olfactory Response Curves, one for each note: vanilla on the dark side, iris in the middle and bergamot on the bright side")


MEAN_EXAMPLE = {}
MEAN_DP = []


def mean_average():
    key = "ma"
    top, h = 40, 260
    base = top + h
    frame, y = orc_frame(top, base, key)
    out = [frame]
    for name, ys in SAMPLE_LAYERS:
        out.append(orc_curve(ys, top, base, "o-faint"))
    m = mean_of([ys for _, ys in SAMPLE_LAYERS])
    out.append(orc_curve(m, top, base, "o-curve", fill=False, whole=True))
    # one X, and the Y of each curve there
    u = -0.26
    x = oxu(u)
    vals = [float(np.interp(u, US, ys)) for _, ys in SAMPLE_LAYERS]
    out.append('<path class="o-threshold" d="M%s %s V%s"/>' % (n(x), base + 4, top - 2))
    # (no names on the curves, and no readings written beside the line, since
    # 2026-12-15 — "remove everything in image 1 (and also the iris and
    # bergamot labels of the other peaks too)": the writing under it says
    # them)
    for (name, _), v in zip(SAMPLE_LAYERS, vals):
        yv = base - v / 100 * h
        out.append('<circle class="orc-pin-head" cx="%s" cy="%s" r="3.6"/>' % (n(x), n(yv)))
    nz = [v for v in vals if v > 0.5]
    mv = sum(nz) / len(nz)
    yv = base - mv / 100 * h
    out.append('<circle class="orc-mean-dot" cx="%s" cy="%s" r="5"/>' % (n(x), n(yv)))
    MEAN_EXAMPLE.update(u=u, bd=bd_of(u), vals=vals, mean=mv)
    return svg(y + 24, "".join(out), defs=hatches(key), label="The three notes' curves faintly, one place along the bottom marked on all three — vanilla, iris, and bergamot, which is 0 there — and the mean of those that are not 0 drawn bold")


DP_NOTES = [("chrysanthemums", "Chrysanthemums"), ("green-notes", "Green Notes"), ("violets", "Violets"),
            ("soil-tincture", "Soil Tincture"), ("incense", "Incense"), ("plum-tree", "Plum Tree")]


def dp_notes():
    body, h = stacked("dp", [(name.upper(), CURVES[key]) for key, name in DP_NOTES], h=180, gap=64)
    return svg(h, body, defs=hatches("dp"),
               label="De Profundis' six notes, each on an Olfactory Response Curve of its own with its increments, as the owner drew them: chrysanthemums, green notes, violets, soil tincture, incense and plum tree")


def dp_mean():
    key = "dm"
    top, h = 40, 280
    base = top + h
    frame, y = orc_frame(top, base, key)
    out = [frame]
    for k, _ in DP_NOTES:
        out.append(orc_curve(CURVES[k], top, base, "o-faint", fill=False))
    m = mean_of([CURVES[k] for k, _ in DP_NOTES])
    MEAN_DP[:] = list(m)
    out.append(orc_curve(m, top, base, whole=True))
    return svg(y + 24, "".join(out), defs=hatches(key), label="De Profundis: its six notes' curves faintly, and their mean curve drawn over them")


# --------------------------------------------------------------- the page
def build():
    global CURVES
    CURVES = {k: owner(k) for k in FILES}
    # Black Sea: "add some middle height to the middle of it, near the
    # ylang ylang" — the drop after the ylang-ylang held up at a middle
    # height, easing down into the low hill of the bright side.
    bs = CURVES["black-sea"]
    hold = 34 * (1 / (1 + np.exp(-(US - 0.0) / 0.02))) * (1 / (1 + np.exp((US - 0.3) / 0.04)))
    CURVES["black-sea"] = np.maximum(bs, hold)

    ys = arbitrary()
    A = {key: area(ys, a, b) for key, _, a, b in REGIONS}
    total = area(ys, -8192, 8192)
    sel = area(ys, -8192, -32)
    note1 = area(ys, 500, 1000)
    note2 = area(ys, -8000, -7000)
    nums = {
        "sel": "%.1f" % sel, "total": "%.1f" % total, "sel-pct": "%.1f%%" % pct(sel, total),
        "overlap": "%.1f" % A["dark-mid"], "overlap-pct": "%.1f%%" % pct(A["dark-mid"], total),
        "abs-dark": "%.1f" % A["abs-dark"], "abs-dark-pct": "%.1f%%" % pct(A["abs-dark"], total),
        "note1": "%.1f" % note1, "note1-pct": "%.1f%%" % pct(note1, total),
        "note2": "%.1f" % note2,
        "note2-of-dark": "%.1f%%" % pct(note2, A["total-dark"]),
        "note2-of-abs": "%.1f%%" % pct(note2, A["abs-dark"]),
        "sel-frac": "%.3f" % (sel / total), "note2-frac-dark": "%.3f" % (note2 / A["total-dark"]),
        "note2-frac-abs": "%.3f" % (note2 / A["abs-dark"]), "note1-frac": "%.3f" % (note1 / total),
    }
    for key, label, a, b in REGIONS:
        nums["part-" + key] = "%.1f%%" % pct(A[key], total)

    def fill(kind, key):
        return part_fill(kind, key)
    parts_legend = lambda key: [(fill(kind, key), "%s %.1f%%" % (
        {"abs-dark": "absolute dark", "dark-mid": "dark–intermediate", "abs-mid": "absolute intermediate",
         "bright-mid": "bright–intermediate", "abs-bright": "absolute bright"}[name], pct(A[name], total)))
        for name, a, b, kind in PARTS]

    D = {
        "frc-template": frc_template, "frc-pitch": frc_pitch, "frc-intensity": frc_intensity, "frc-drag": frc_drag, "frc-5k": frc_5k,
        "frc-600-6000": frc_600_6000, "frc-band": frc_band, "frc-band-vary": frc_band_vary, "frc-sum": frc_sum,
        "orc-reflect": orc_reflect, "orc-scales": orc_scales, "orc-axes": orc_axes,
        "orc-thresholds": orc_thresholds, "orc-final": orc_final,
        "orc-lemon": orc_lemon, "orc-three": orc_three, "orc-fuller": orc_fuller, "gap-dark": gap_dark,
        "dior-cologne": lambda: dior("cologne"), "dior-parfum": lambda: dior("parfum"),
        "naxos": naxos, "black-sea": black_sea,
        "auc-dark": lambda: auc_graph("a1", ys, [(-8192, -32, 'class="o-fill-dark o-shade"')], [(-32, "−32 BD")],
                                      "An arbitrary curve, its area under −32 BD shaded"),
        "auc-ratio": lambda: auc_graph("a3", ys, [(-8192, 8192, 'class="o-shade-all"'), (-8192, -32, 'class="o-fill-dark o-shade"')],
                                       [(-32, "−32 BD")], "The selected region, under −32 BD, %s of the whole area" % nums["sel-pct"]),
        "auc-overlap": lambda: auc_graph("a4", ys, [(-256, -32, 'fill="url(#a4-dm)" class="o-shade"')], [(-256, "−256"), (-32, "−32")],
                                         "The dark–intermediate overlap, from −256 to −32 BD, shaded"),
        "auc-parts": lambda: auc_graph("a5", ys, [(a, b, fill(kind, "a5") + ' class="o-shade"' if kind in ("dm", "bm") else 'class="o-fill-%s o-shade"' % kind)
                                                  for name, a, b, kind in PARTS],
                                       [(-256, "−256"), (-32, "−32"), (32, "32"), (256, "256")], "The five parts of the area, each shaded in its own colour",
                                       legend_items=parts_legend("a5")),
        "auc-note": lambda: auc_graph("a6", ys, [(500, 1000, 'class="o-fill-note o-shade"')], [(500, "500"), (1000, "1000")],
                                      "A note between 500 and 1000 BD, shaded"),
        "auc-note-dark": lambda: auc_graph("a7", ys, [(-8192, -32, 'class="o-fill-dark o-shade-soft"'), (-8000, -7000, 'class="o-fill-note o-shade"')],
                                           [(-8000, "−8000"), (-7000, ""), (-32, "−32")],
                                           "A note between −8000 and −7000 BD, shaded, within the whole dark area"),
        "mean-blank": mean_blank, "mean-layers": mean_layers3, "mean-average": mean_average,
        "dp-notes": dp_notes, "dp-mean": dp_mean,
    }
    out = {k: f() for k, f in D.items()}
    nums.update({
        "mean-u-bd": ("%d" % round(MEAN_EXAMPLE["bd"])).replace("-", "\u2212"),
        "mean-vanilla": "%.0f%%" % MEAN_EXAMPLE["vals"][0], "mean-iris": "%.0f%%" % MEAN_EXAMPLE["vals"][1],
        "mean-vanilla-n": "%.0f" % MEAN_EXAMPLE["vals"][0], "mean-iris-n": "%.0f" % MEAN_EXAMPLE["vals"][1],
        "mean-bergamot": "0%", "mean-value": "%.0f%%" % MEAN_EXAMPLE["mean"],
    })
    every = mean_every([CURVES[k] for k, _ in DP_NOTES])
    examples = {
        "layers": [{"label": name, "y": [round(float(v), 2) for v in CURVES[key]]} for key, name in DP_NOTES],
        "naxos": {"label": "Xerjoff Naxos", "y": [round(float(v), 2) for v in CURVES["naxos"]],
                  "notes": [{"name": nm, "bd": round(place("naxos", px), 1)} for nm, px in NAXOS_NOTES]},
        "blackSea": {"label": "Black Sea", "y": [round(float(v), 2) for v in CURVES["black-sea"]],
                     "notes": [{"name": nm, "bd": round(place("black-sea", px), 1)} for nm, px in BLACK_SEA_NOTES]},
        "arbitrary": [round(float(v), 2) for v in ys],
        "n": N,
        # De Profundis' mean at a few whole BD, to hold the calculator to the
        # tool's own arithmetic (a test reads it)
        "meanCheck": [[int(b), round(float(every[b + 8192]), 4)] for b in (-8192, -4000, -900, -200, -33, -1, 0, 1, 7, 64, 700, 3000, 8192)],
    }
    return out, nums, examples


# The appendix's pictures: a small copy and a large one of each, made from
# the owner's files (the Paint ones cut to what is drawn on them).
WEB = {
    "naxos-curve": "naxos curve.png", "black-sea-curve": "black Sea curve.png",
    "chrysanthemums": "De Profundis/Chrysanthemums.png", "green-notes": "De Profundis/Green Notes.png",
    "violets": "De Profundis/violets.png", "soil-tincture": "De Profundis/soil tincture.png",
    "incense": "De Profundis/Incense.png", "plum-tree": "De Profundis/plum tree.png",
    "notes-1": "My own notes/_DSF6606-watermarked-compressed.webp",
    "notes-2": "My own notes/_DSF6607-watermarked-compressed.webp",
    "notes-3": "My own notes/_DSF6608-watermarked-compressed.webp",
    "notes-4": "My own notes/_DSF6609-watermarked-compressed.webp",
}


def pictures():
    out_dir = os.path.join(PICS, "web")
    os.makedirs(out_dir, exist_ok=True)
    made = 0
    for name, src in WEB.items():
        path = os.path.join(PICS, src)
        big, small = os.path.join(out_dir, name + ".webp"), os.path.join(out_dir, name + "-small.webp")
        if os.path.exists(big) and os.path.exists(small) and os.path.getmtime(big) >= os.path.getmtime(path):
            continue
        im = Image.open(path).convert("RGB")
        if src.endswith(".png"):
            a = np.asarray(im).astype(int)
            ink = np.where((a.min(axis=2) < 235))
            y0, y1, x0, x1 = ink[0].min(), ink[0].max(), ink[1].min(), ink[1].max()
            m = 30
            im = im.crop((max(0, x0 - m), max(0, y0 - m), min(im.width, x1 + m), min(im.height, y1 + m)))
        b = im.copy()
        b.thumbnail((1600, 1600), Image.LANCZOS)
        b.save(big, "WEBP", quality=82, method=6)
        s = im.copy()
        s.thumbnail((440, 440), Image.LANCZOS)
        s.save(small, "WEBP", quality=80, method=6)
        made += 1
    return made


def main():
    print("pictures made: %d" % pictures())
    out, nums, examples = build()
    with open(PAGE, encoding="utf-8") as fh:
        page = fh.read()
    seen = []

    def put(m):
        seen.append(m.group(1))
        return "<!-- ORC %s -->%s<!-- /ORC -->" % (m.group(1), out[m.group(1)])
    page = re.sub(r"<!-- ORC ([\w-]+) -->.*?<!-- /ORC -->", put, page, flags=re.S)
    missing = set(out) - set(seen)
    if missing:
        raise SystemExit("no marker in the page for: " + ", ".join(sorted(missing)))

    def num(m):
        if m.group(2) not in nums:
            raise SystemExit("no number for " + m.group(2))
        return m.group(1) + nums[m.group(2)] + m.group(3)
    page = re.sub(r'(<span class="orc-num" data-orc="([\w-]+)">)[^<]*(</span>)', num, page)
    data = json.dumps(examples, separators=(",", ":"))
    page = re.sub(r"<!-- ORC-DATA -->.*?<!-- /ORC-DATA -->",
                  lambda m: '<!-- ORC-DATA --><script type="application/json" id="orc-examples">%s</script><!-- /ORC-DATA -->' % data,
                  page, flags=re.S)
    with open(PAGE, "w", encoding="utf-8") as fh:
        fh.write(page)
    print("wrote %d diagrams and %d numbers into %s" % (len(seen), len(nums), os.path.relpath(PAGE, ROOT)))
    for k in sorted(nums):
        print("  %-18s %s" % (k, nums[k]))


if __name__ == "__main__":
    main()
