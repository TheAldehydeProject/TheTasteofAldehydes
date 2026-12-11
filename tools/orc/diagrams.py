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
width — on the same scale (X0, X1, F0, F1), so spectrum.js can play the
sounds under them and draw what is heard over them. An OLFACTORY RESPONSE
CURVE (ORC) is the owner's: Bright Dark units (BD) from -8192 to 8192 along
the bottom, spaced by THE CUBE ROOT ("my version": neither the logarithm nor
a straight line, in between), and Arbitrary Intensity (AI) from 0 to 100%
going up, on the axis at 0.

WHERE A CURVE COMES FROM. Naxos, Black Sea and De Profundis' six notes are
the owner's own curves, drawn in Paint (images/Theories/Theory 4/), read off
the pictures here (`digitise`): the black cross is the axes, the grey line
is the curve, the dark boxes are notes and never the curve. Each side of the
cross is read as the half of the axis it is (the owner drew the right a
little longer), and the top of the upright line is 100%.

AREAS ARE MEASURED ON THE GRAPH AS IT IS DRAWN: across, in the cube root of
BD (the width from 0 to 1 BD is one), up, in AI%. A "square unit" is one of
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

W = 640
OX0, OX1 = 56, 604
OC = (OX0 + OX1) / 2
OH = (OX1 - OX0) / 2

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


def ox(bd):
    return OC + u_of(bd) * OH


def oxu(u):
    return OC + u * OH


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


# ------------------------------------------------------------- the FRC scale
X0, X1 = 58, 604
F0, F1 = 20.0, 20000.0
TICKS = [(20, "20"), (50, "50"), (100, "100"), (200, "200"), (500, "500"),
         (1000, "1k"), (2000, "2k"), (5000, "5k"), (10000, "10k"), (20000, "20k")]


def x_of(f):
    return X0 + (X1 - X0) * math.log10(f / F0) / math.log10(F1 / F0)


def f_of(t):
    return F0 * (F1 / F0) ** t


def hot(say, body, cls=""):
    """Something in a diagram that says what it is when pointed at."""
    from html import escape
    return ('<g class="orc-hot%s" tabindex="0" data-explain="%s"><title>%s</title>%s</g>'
            % ((" " + cls) if cls else "", escape(say), escape(say), body))


def svg(h, body, live=None, cls="", label=None):
    rows = [] if live is None else (live if isinstance(live, list) else [live])
    lv = "".join('<path class="spec-live" d="" data-row="%d" data-top="%s" data-base="%s"/>' % (i, t, b)
                 for i, (t, b) in enumerate(rows))
    aria = ' role="img" aria-hidden="true"' if label is None else ' role="img" aria-label="%s"' % label
    return '<svg class="orc-svg%s" viewBox="0 0 %d %d"%s>%s%s</svg>' % (
        (" " + cls) if cls else "", W, h, aria, body, lv)


def text(x, y, s, cls="ed-small", anchor="middle", extra=""):
    return '<text class="%s" x="%s" y="%s" text-anchor="%s"%s>%s</text>' % (cls, n(x), n(y), anchor, extra, s)


def frc_frame(top, base, ticks=True, db=False, loud=True):
    out = ['<path class="ed-axis" d="M%s %s V%s H%s"/>' % (X0, top - 8, base, X1)]
    if db:
        for k in range(0, 7):
            y = base - k / 6 * (base - top)
            out.append('<path class="orc-grid" d="M%s %s H%s"/>' % (X0, n(y), X1))
            out.append(text(X0 - 8, y + 3, "%d" % (k * 10), "ed-tiny", "end"))
        out.append(text(X0 - 8, top - 14, "dB", "ed-tiny", "end"))
    elif loud:
        out.append(text(X0 - 8, top + 3, "louder", "ed-tiny", "end"))
        out.append('<path class="ed-arrow-s" d="M%s %s l-3 6 h6 z"/>' % (X0, top - 12))
    if ticks:
        out.append('<g class="ed-ticks">' + "".join('<path d="M%s %s v5"/>' % (n(x_of(f)), base) for f, _ in TICKS) + "</g>")
        out += [text(x_of(f), base + 18, t, "ed-tiny") for f, t in TICKS]
        out.append(text(X1 + 14, base + 18, "Hz", "ed-tiny", "start"))
        out.append(text(X0, base + 38, "← deep", "ed-small", "start"))
        out.append(text(X1, base + 38, "bright →", "ed-small", "end"))
    return "".join(out)


def frc_area(fn, top, base, cls="ed-spec", steps=320):
    pts = []
    for i in range(steps + 1):
        f = f_of(i / steps)
        a = max(0.0, min(1.0, fn(f)))
        pts.append((x_of(f), base - a * (base - top)))
    line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in pts)
    fill = line + " L%s %s L%s %s Z" % (n(X1), n(base), n(X0), n(base))
    return '<path class="%s-fill" d="%s"/><path class="%s" d="%s"/>' % (cls, fill, cls, line)


def hill(fc, h, s, flat=2):
    lc = math.log10(fc)
    return lambda f: h * math.exp(-0.5 * abs((math.log10(f) - lc) / s) ** flat)


def slope(fc, h, s_lo, s_hi):
    """A hill steep below fc and long above it."""
    lc = math.log10(fc)
    return lambda f: h * math.exp(-0.5 * ((math.log10(f) - lc) / (s_lo if f < fc else s_hi)) ** 2)


def frc_line(f, h, top, base, cls="ed-spec-line"):
    x, y = x_of(f), base - h * (base - top)
    return ('<path class="%s" d="M%s %s V%s"/><circle class="%s-dot" cx="%s" cy="%s" r="2.6"/>'
            % (cls, n(x), base, n(y), cls, n(x), n(y)))


def plays(*buttons):
    """The sounds under a diagram, for spectrum.js (hidden without it)."""
    return '<p class="spec-plays">%s</p>' % "".join(
        '<button class="spec-play" type="button" data-play="%s"%s hidden>%s</button>'
        % (spec, (' data-row="%d"' % row) if row else "", say) for spec, say, row in buttons)


TOP, BASE = 34, 160
H1 = 212


def frc_template():
    """The template: a sound's curve, everything in it saying what it is."""
    top, base = 40, 206
    parts = [hill(110, 0.58, 0.32), hill(900, 0.46, 0.5, 3), hill(5200, 0.52, 0.16), hill(14000, 0.2, 0.12)]

    def fn(f):
        v = sum(p(f) for p in parts) - 0.16 * math.exp(-0.5 * ((math.log10(f) - math.log10(2500)) / 0.09) ** 2)
        return max(0.02, min(0.92, v))
    out = [frc_frame(top, base, db=True)]
    out.append(hot("The X axis: pitch, in hertz (Hz). Deep sounds on the left, bright ones on the right. "
                   "Every doubling of the hertz is one equal step to the right.",
                   '<path class="orc-hot-line" d="M%s %s H%s"/>' % (X0, base, X1) +
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="26"/>' % (X0, base - 4, X1 - X0)))
    out.append(hot("The Y axis: intensity, in decibels (dB). Higher means more intense. "
                   "Every 10 dB up is ten times the intensity.",
                   '<path class="orc-hot-line" d="M%s %s V%s"/>' % (X0, base, top - 8) +
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="44" height="%s"/>' % (X0 - 40, top - 22, base - top + 22)))
    out.append(hot("The curve: how intense the sound is at every pitch. Read it like a landscape: "
                   "the higher the line above a pitch, the more of the sound is there.",
                   frc_area(fn, top, base, "ed-spec")))
    for f, h, say in [(110, None, "A peak in the deep end: a lot of low, deep sound (the bass)."),
                      (2500, None, "A dip: less of the sound at these pitches than either side of them."),
                      (5200, None, "A peak in the bright end: a lot of high, bright sound.")]:
        y = base - fn(f) * (base - top)
        out.append(hot(say, '<circle class="orc-hot-dot" cx="%s" cy="%s" r="5"/>' % (n(x_of(f)), n(y))))
    out.append(hot("20 Hz: about the deepest sound a person can hear.",
                   text(x_of(20), base + 18, "20", "ed-tiny orc-hot-text") +
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="22" height="18"/>' % (n(x_of(20) - 11), base + 5)))
    out.append(hot("20,000 Hz (20k): about the highest sound a person can hear.",
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="26" height="18"/>' % (n(x_of(20000) - 13), base + 5)))
    out.append(hot("Each line across is 10 dB: ten times the intensity of the line under it.",
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="30" height="%s"/>' % (X0 - 30, top - 2, base - top + 4)))
    return svg(base + 50, "".join(out), cls="orc-explained",
               label="A frequency response curve: pitch in hertz from 20 to 20000 along the bottom, intensity in decibels going up, and a curve with a peak in the deep end, a dip, and a peak in the bright end")


def frc_axes():
    """Both axes exponential: the pitch doubling at every step, the decibels
    ten times the intensity at every ten."""
    out = []
    # the pitch: 55 Hz to 14080 Hz, every octave the same width
    base = 70
    fs = [55, 110, 220, 440, 880, 1760, 3520, 7040, 14080]
    out.append('<path class="ed-axis" d="M%s %s H%s"/>' % (X0, base, X1))
    out.append(text(X0, 22, "pitch (the X axis)", "ed-label", "start"))
    for f in fs:
        x = x_of(f)
        out.append('<path class="orc-tick" d="M%s %s v-6"/>' % (n(x), base))
        out.append(text(x, base + 16, str(f), "ed-tiny"))
    for a, b in [(440, 880), (880, 1760)]:
        xa, xb = x_of(a) + 2, x_of(b) - 2
        out.append('<path class="orc-brace" d="M%s %s v-5 H%s v5"/>' % (n(xa), base - 14, n(xb)))
        out.append(text((xa + xb) / 2, base - 23, "×2", "ed-accent"))
    out.append(text((x_of(440) + x_of(1760)) / 2, base + 36, "440 → 880 is the same step as 880 → 1760", "ed-small"))
    # the decibels: 10, 20, 30 dB and the intensity they stand for, in squares
    y0 = 140
    out.append(text(X0, y0 - 6, "intensity (the Y axis)", "ed-label", "start"))
    rows = [(10, 1), (20, 10), (30, 100)]
    for i, (db, k) in enumerate(rows):
        yy = y0 + 22 + i * 64
        out.append(text(X0 + 30, yy + 4, "%d dB" % db, "ed-accent", "end"))
        out.append(text(X0 + 30, yy + 18, "×%d" % k if k > 1 else "×1", "ed-tiny", "end"))
        cols = 25
        for j in range(k):
            cx, cy = X0 + 46 + (j % cols) * 9, yy - 8 + (j // cols) * 9
            out.append('<rect class="orc-sq" x="%s" y="%s" width="6" height="6"/>' % (cx, n(cy)))
    out.append(text(X0 + 290, y0 + 62, "+10 dB: ten times the intensity", "ed-small", "start"))
    out.append(text(X0 + 290, y0 + 80, "+20 dB: a hundred times", "ed-small", "start"))
    return svg(y0 + 22 + 2 * 64 + 40, "".join(out),
               label="Two rulers. The pitch: 55 to 14080 hertz, every doubling the same width, so 440 to 880 is the same step as 880 to 1760. The intensity: 10, 20 and 30 decibels, one square, ten squares and a hundred squares")


def frc_drag():
    """One pure tone, to be dragged along the pitch and played."""
    top, base = TOP, BASE
    out = [frc_frame(top, base)]
    x = x_of(440)
    y = base - 0.6 * (base - top)
    out.append('<rect class="orc-drag-hit" x="%s" y="%s" width="%s" height="%s"/>' % (X0, top - 10, X1 - X0, base - top + 10))
    out.append('<g class="orc-drag-tone" data-f="440" data-x0="%s" data-x1="%s" data-f0="%s" data-f1="%s">'
               '<path class="ed-spec-line" d="M%s %s V%s"/>'
               '<circle class="orc-drag-ring" cx="%s" cy="%s" r="11"/><circle class="ed-spec-line-dot" cx="%s" cy="%s" r="4"/>'
               '<text class="ed-accent orc-drag-say" x="%s" y="%s" text-anchor="middle">440 Hz</text></g>'
               % (X0, X1, n(F0), n(F1), n(x), base, n(y), n(x), n(y), n(x), n(y), n(x), n(y - 18)))
    return svg(H1, "".join(out), (top, base), cls="orc-drag",
               label="A pure tone at 440 hertz, one line, which can be dragged deeper to the left or brighter to the right")


def frc_80():
    rows = [("intensity x", 0.36), ("intensity 2x", 0.72)]
    out, places = [], []
    h, gap, top0 = 70, 40, 28
    for i, (name, a) in enumerate(rows):
        top = top0 + i * (h + gap)
        base = top + h
        places.append((top, base))
        out.append(frc_frame(top, base, ticks=(i == 1), loud=False))
        out.append(text(X0 - 8, base - a * h + 4, "2x" if i else "x", "ed-accent", "end"))
        out.append('<path class="ed-lead" d="M%s %s H%s" stroke-dasharray="2 4"/>' % (X0, n(base - a * h), n(x_of(80))))
        out.append(frc_line(80, a, top, base))
        out.append(text(X1, top + 2, "80 Hz, %s" % name, "ed-label", "end"))
    return svg(top0 + 2 * h + gap + 52, "".join(out), places,
               label="Two curves, each one line at 80 hertz: the first as tall as x, the second twice as tall, 2x")


def frc_60_600():
    out = frc_frame(TOP, BASE) + frc_line(60, 0.55, TOP, BASE) + frc_line(600, 0.55, TOP, BASE)
    y = BASE - 0.55 * (BASE - TOP)
    out += '<path class="ed-lead" d="M%s %s H%s" stroke-dasharray="2 4"/>' % (X0, n(y), n(x_of(600)))
    out += text(x_of(60) + 8, y - 8, "60 Hz", "ed-accent", "start") + text(x_of(600) + 8, y - 8, "600 Hz", "ed-accent", "start")
    return svg(H1, out, (TOP, BASE), label="One curve with two lines of the same height, at 60 and at 600 hertz")


def frc_band():
    fn = hill(1000, 0.66, 0.26, 3)
    out = frc_frame(TOP, BASE) + frc_area(fn, TOP, BASE)
    out += text(x_of(1000), BASE - 0.66 * (BASE - TOP) - 10, "a band: many frequencies at once", "ed-accent")
    return svg(H1, out, (TOP, BASE), label="A band: a hill of sound round 1000 hertz, covering the frequencies either side of it")


def frc_band_vary():
    panels = [
        ("width", [hill(1000, 0.6, 0.1, 3)], [hill(1000, 0.6, 0.42, 3)], "narrow", "wide"),
        ("intensity", [hill(1000, 0.3, 0.26, 3)], [hill(1000, 0.78, 0.26, 3)], "quiet", "intense"),
        ("shape", [hill(1000, 0.6, 0.26, 2)], [slope(450, 0.7, 0.08, 0.5)], "a bell", "a slope"),
    ]
    out, places = [], []
    h, gap, top0 = 74, 46, 30
    for i, (name, a, b, sa, sb) in enumerate(panels):
        top = top0 + i * (h + gap)
        base = top + h
        places.append((top, base))
        out.append(frc_frame(top, base, ticks=(i == len(panels) - 1), loud=(i == 0)))
        out.append(text(X0, top - 12, "the %s changes" % name, "ed-label", "start"))
        out.append(frc_area(a[0], top, base, "ed-spec-dim"))
        out.append(frc_area(b[0], top, base, "ed-spec"))
        out.append(text(X1, top + 6, "%s (faint) · %s" % (sa, sb), "ed-small", "end"))
    return svg(top0 + 3 * h + 2 * gap + 52, "".join(out), places,
               label="Three pairs of bands. The width changes: a narrow band and a wide one. The intensity changes: a quiet band and an intense one. The shape changes: a bell and a slope")


def frc_sum():
    a = hill(500, 0.36, 0.2, 3)
    b = hill(1400, 0.36, 0.2, 3)
    rows = [("first sound, x", [a], None), ("second sound, x", [b], None), ("together", [a, b], True)]
    out, places = [], []
    h, gap, top0 = 70, 34, 28
    for i, (name, fns, both) in enumerate(rows):
        top = top0 + i * (h + gap)
        base = top + h
        places.append((top, base))
        out.append(frc_frame(top, base, ticks=(i == 2), loud=(i == 0)))
        out.append(text(X1, top + 2, name, "ed-label", "end"))
        if both:
            out.append(frc_area(a, top, base, "ed-spec-dim"))
            out.append(frc_area(b, top, base, "ed-spec-dim"))
            out.append(frc_area(lambda f: a(f) + b(f), top, base))
            fx = math.sqrt(500 * 1400)
            yy = base - (a(fx) + b(fx)) * h
            out.append(text(fx and x_of(fx), yy - 10, "the overlap: x + x = 2x", "ed-accent"))
        else:
            out.append(frc_area(fns[0], top, base))
        if i < 2:
            out.append('<text class="ed-plus" x="%s" y="%s" text-anchor="middle">%s</text>' % (n(X0 - 30), n(base + gap / 2 + 8), "+" if i == 0 else "="))
    return svg(top0 + 3 * h + 2 * gap + 52, "".join(out), places,
               label="Two bands, each of intensity x, one round 500 hertz and one round 1400. Together their overlap adds up: x plus x is 2x")


# --------------------------------------------------------------- ORC frames
XT = [-8192, -2048, -256, -32, 0, 32, 256, 2048, 8192]


def orc_frame(top, base, labels=True, ticks=True, ai=True, words=True, small=False):
    out = ['<path class="ed-axis" d="M%s %s H%s"/>' % (OX0, base, OX1)]
    out.append('<path class="ed-axis orc-zero" d="M%s %s V%s"/>' % (n(OC), base, top - 8))
    if ticks:
        tk = []
        for k in range(0, 14):
            for s in (1, -1):
                tk.append('<path d="M%s %s v4"/>' % (n(ox(s * 2 ** k)), base))
        tk.append('<path d="M%s %s v6"/>' % (n(OC), base))
        out.append('<g class="ed-ticks">' + "".join(tk) + "</g>")
    if labels:
        for v in XT:
            out.append(text(ox(v), base + 17, ("−%d" % -v) if v < 0 else str(v), "ed-tiny"))
        out.append(text(OX1 + 18, base + 17, "BD", "ed-tiny", "start"))
    if words:
        out.append(text(OX0, base + (34 if labels else 18), "← dark", "ed-small", "start"))
        out.append(text(OC, base + (34 if labels else 18), "intermediate", "ed-small"))
        out.append(text(OX1, base + (34 if labels else 18), "bright →", "ed-small", "end"))
    if ai:
        step = 20 if not small else 50
        for k in range(10, 101, 10):
            y = base - k / 100 * (base - top)
            out.append('<path class="orc-tick" d="M%s %s h-4"/>' % (n(OC), n(y)))
            if k % step == 0:
                out.append(text(OC - 7, y + 3, "%d" % k, "ed-tiny", "end"))
        out.append(text(OC + 6, top - 6, "AI %", "ed-tiny", "start"))
    return "".join(out)


def pts(ys, top, base):
    return [(oxu(u), base - y / 100 * (base - top)) for u, y in zip(US, ys)]


def orc_curve(ys, top, base, cls="ed-spec", fill=True, whole=False):
    p = pts(ys, top, base)
    # leave the flat zero either side off the line, so it does not sit on the
    # axis — but a mean is drawn the whole way, every point worked out
    nz = [i for i, y in enumerate(ys) if y > 0.05]
    if not nz and not whole:
        return ""
    a, b = (0, N - 1) if whole else (max(0, nz[0] - 1), min(N - 1, nz[-1] + 1))
    line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in p[a:b + 1])
    out = ""
    if fill:
        out += '<path class="%s-fill" d="%s L%s %s L%s %s Z"/>' % (cls, line, n(p[b][0]), base, n(p[a][0]), base)
    return out + '<path class="%s" d="%s"/>' % (cls, line)


def shade(ys, a, b, top, base, cls="orc-shade"):
    """The area under ys from a to b BD, filled."""
    ua, ub = sorted((u_of(a), u_of(b)))

    def at(u):
        return float(np.interp(u, US, ys))
    us = [ua] + [u for u in US if ua < u < ub] + [ub]
    line = " L".join("%s %s" % (n(oxu(u)), n(base - at(u) / 100 * (base - top))) for u in us)
    return '<path class="%s" d="M%s %s L%s L%s %s Z"/>' % (cls, n(oxu(ua)), base, line, n(oxu(ub)), base)


def mark_at(bd, top, base, say, cls="orc-threshold"):
    x = ox(bd)
    return ('<path class="%s" d="M%s %s V%s"/>' % (cls, n(x), base + 4, top - 4) +
            text(x, top - 10, say, "ed-accent"))


# ------------------------------------------------------------------ ORC: 1-5
def orc_reflect():
    out = []
    # the positive axis alone, as sound has it: 0 to 8192, dark at the low end
    y1 = 58
    xa, xb = OC - 4, OX1
    out.append(text(OX0, 22, "before: one side, as in sound", "ed-label", "start"))
    out.append('<path class="ed-axis" d="M%s %s H%s"/>' % (n(OX0 + 60), y1, OX1))

    def half(v):  # 0..8192 across the whole width (cube root)
        return OX0 + 60 + (u_of(v) if v > 0 else 0) * (OX1 - OX0 - 60)
    for k in [0, 1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096, 8192]:
        out.append('<path class="orc-tick" d="M%s %s v-5"/>' % (n(half(k)), y1))
    for k in [0, 64, 512, 4096, 8192]:
        out.append(text(half(k), y1 + 15, str(k), "ed-tiny"))
    out.append(text(half(0), y1 + 32, "dark here: low on the positive scale", "ed-small", "start"))
    out.append(text(OX1, y1 - 12, "bright", "ed-small", "end"))
    # the mirror
    y2 = 170
    out.append(text(OX0, y2 - 60, "after: reflected through 0", "ed-label", "start"))
    out.append('<path class="ed-axis" d="M%s %s H%s"/>' % (OX0, y2, OX1))
    out.append('<path class="ed-axis orc-zero" d="M%s %s V%s"/>' % (n(OC), y2 + 6, y2 - 44))
    for k in [2 ** j for j in range(14)]:
        for s in (1, -1):
            out.append('<path class="orc-tick" d="M%s %s v-5"/>' % (n(ox(s * k)), y2))
    for k in [64, 512, 4096, 8192]:
        out.append(text(ox(k), y2 + 15, str(k), "ed-tiny"))
        out.append(text(ox(-k), y2 + 15, "−%d" % k, "ed-tiny"))
    for k in [64, 512, 4096]:
        xa, xb = ox(-k), ox(k)
        out.append('<path class="orc-mirror" d="M%s %s Q%s %s %s %s"/>' % (
            n(xa), y2 - 8, n(OC), n(y2 - 8 - 0.16 * (xb - xa)), n(xb), y2 - 8))
    out.append(text(OC, y2 + 15, "0", "ed-tiny"))
    out.append(text(OX0, y2 + 34, "← dark: now the negative values", "ed-accent", "start"))
    out.append(text(OC, y2 + 52, "intermediate: 0", "ed-small"))
    out.append(text(OX1, y2 + 34, "bright: the positive →", "ed-accent", "end"))
    return svg(y2 + 64, "".join(out),
               label="Before: one axis from 0 to 8192, dark at its low end and bright at its high end. After: the axis reflected through 0, from minus 8192 to 8192, the dark now on the negative side, intermediate at 0 and bright on the positive side")


def orc_scales():
    out = []
    rows = [("Log-spaced: every tick doubles", "log"), ("Linear: true distances", "lin"), ("My version", "mine")]
    vals = [2 ** k for k in range(0, 14)]
    for i, (name, how) in enumerate(rows):
        y = 52 + i * 84
        out.append(text(OX0, y - 26, name, "ed-label" if how != "mine" else "ed-label orc-mine", "start"))
        out.append('<path class="ed-axis" d="M%s %s H%s"/>' % (OX0, y, OX1))

        def at(v):
            if v == 0:
                return OC
            s = 1 if v > 0 else -1
            a = abs(v)
            if how == "log":
                u = (math.log2(a) + 1) / 14
            elif how == "lin":
                u = a / 8192
            else:
                u = u_of(a)
            return OC + s * u * OH
        for v in vals:
            for s in (1, -1):
                cls = "orc-dot-mine" if how == "mine" else "orc-dot"
                out.append('<circle class="%s" cx="%s" cy="%s" r="2.3"/>' % (cls, n(at(s * v)), y))
        out.append('<circle class="orc-dot-zero" cx="%s" cy="%s" r="3.4"/>' % (n(OC), y))
        shown = {"log": [1, 16, 256, 8192], "lin": [1024, 2048, 4096, 8192], "mine": [32, 256, 2048, 8192]}[how]
        for v in shown:
            out.append(text(at(v), y + 17, str(v), "ed-tiny"))
            out.append(text(at(-v), y + 17, "−%d" % v, "ed-tiny"))
        out.append(text(OC, y + 17, "0", "ed-tiny"))
        if how == "lin":
            out.append(text(OC, y + 34, "here, ±1 to ±512 all stand within a few pixels of 0", "ed-small"))
    return svg(52 + 2 * 84 + 40, "".join(out),
               label="The same values, plus and minus 1 to 8192, on three rulers: log-spaced, where every tick doubles and they stand evenly; linear, where they crowd at 0; and my version, the cube root, in between")


def orc_axes():
    top, base = 36, 236
    out = [orc_frame(top, base, words=True)]
    for k in range(10, 101, 10):
        y = base - k / 100 * (base - top)
        out.append('<path class="orc-grid" d="M%s %s H%s"/>' % (OX0, n(y), OX1))
    out.append(text(OX1, top + 16, "each 10% up: ten times the intensity", "ed-small", "end"))
    out.append(text(OX1, base - 10, "each step along: ×2", "ed-small", "end"))
    return svg(base + 50, "".join(out),
               label="The new axes. Along the bottom, Bright Dark units from minus 8192 to 8192, every tick double the one before, spaced by my version. Going up at 0, Arbitrary Intensity from 0 to 100 percent in steps of 10, each ten times the one under it")


def region_bars(y0, small=False):
    """The three regions as bars under an axis, their overlaps marked."""
    out = []
    rows = [("dark", -8192, -32, 0), ("intermediate", -256, 256, 1), ("bright", 32, 8192, 0)]
    for name, a, b, lvl in rows:
        y = y0 + lvl * 16
        out.append('<path class="orc-region orc-region-%s" d="M%s %s H%s"/>' % (name, n(ox(a)), n(y), n(ox(b))))
        out.append('<path class="orc-region-end" d="M%s %s v-5 M%s %s v-5"/>' % (n(ox(a)), n(y + 2.5), n(ox(b)), n(y + 2.5)))
    return "".join(out)


def orc_thresholds():
    top, base = 30, 150
    out = [orc_frame(top, base, ai=False, words=False)]
    y0 = base + 40
    out.append(region_bars(y0))
    out.append(text(ox(-1100), y0 - 10, "dark: −8192 to −32 · 8 steps", "ed-accent"))
    out.append(text(OC, y0 + 36, "intermediate: −256 to 256 · 18 steps", "ed-accent"))
    out.append(text(ox(1100), y0 - 10, "bright: 32 to 8192 · 8 steps", "ed-accent"))
    for a, b in [(-256, -32), (32, 256)]:
        out.append('<rect class="orc-overlap" x="%s" y="%s" width="%s" height="%s"/>' % (
            n(ox(a)), top, n(ox(b) - ox(a)), base - top))
    out.append(text(ox(-90), top + 14, "overlap", "ed-tiny"))
    out.append(text(ox(90), top + 14, "overlap", "ed-tiny"))
    for v in (-256, -32, 32, 256):
        out.append('<path class="orc-threshold" d="M%s %s V%s"/>' % (n(ox(v)), top, base))
    return svg(y0 + 50, "".join(out),
               label="The thresholds. Dark from minus 8192 to minus 32, eight steps; bright from 32 to 8192, eight steps; intermediate from minus 256 to 256, eighteen steps. Between minus 256 and minus 32, and between 32 and 256, intermediate overlaps the dark and the bright")


def orc_final():
    top, base = 36, 236
    out = [orc_frame(top, base)]
    y0 = base + 58
    out.append(region_bars(y0))
    out.append(text(ox(-1100), y0 - 10, "dark", "ed-accent"))
    out.append(text(OC, y0 + 32, "intermediate", "ed-accent"))
    out.append(text(ox(1100), y0 - 10, "bright", "ed-accent"))
    out.append(hot("The X axis: Bright Dark units (BD). Negative is dark, positive is bright, 0 is intermediate. "
                   "Every step along doubles the BD: one step darker or brighter.",
                   '<path class="orc-hot-line" d="M%s %s H%s"/><rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="24"/>'
                   % (OX0, base, OX1, OX0, base - 4, OX1 - OX0)))
    out.append(hot("The Y axis: Arbitrary Intensity (AI), as a percentage. Like the decibel, each 10% up is ten "
                   "times the intensity, so 40% to 60% is ten times harder than 40% to 50%.",
                   '<path class="orc-hot-line" d="M%s %s V%s"/><rect class="orc-hot-pad" x="%s" y="%s" width="30" height="%s"/>'
                   % (n(OC), base, top - 8, n(OC - 26), top - 12, base - top + 12)))
    out.append(hot("The dark region: from −8192 to −32 BD, eight steps.",
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="18"/>' % (n(ox(-8192)), y0 - 18, n(ox(-32) - ox(-8192)))))
    out.append(hot("The intermediate region: from −256 to 256 BD, eighteen steps. It overlaps the dark and the bright on purpose: "
                   "the regions bleed into one another.",
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="34"/>' % (n(ox(-256)), y0 + 6, n(ox(256) - ox(-256)))))
    out.append(hot("The bright region: from 32 to 8192 BD, eight steps.",
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="%s" height="18"/>' % (n(ox(32)), y0 - 18, n(ox(8192) - ox(32)))))
    for v, say in [(-256, "−256 BD: where the absolutely dark ends and the dark-intermediate overlap begins."),
                   (-32, "−32 BD: where the dark ends and the absolutely intermediate begins."),
                   (32, "32 BD: where the bright begins and the absolutely intermediate ends."),
                   (256, "256 BD: where the bright-intermediate overlap ends and the absolutely bright begins.")]:
        out.append(hot(say, '<path class="orc-threshold" d="M%s %s V%s"/><rect class="orc-hot-pad" x="%s" y="%s" width="10" height="%s"/>'
                       % (n(ox(v)), top, base, n(ox(v) - 5), top, base - top)))
    out.append(hot("±8192 BD (2 to the 13th): the darkest and the brightest the graph goes.",
                   '<rect class="orc-hot-pad" x="%s" y="%s" width="30" height="18"/><rect class="orc-hot-pad" x="%s" y="%s" width="30" height="18"/>'
                   % (n(ox(-8192) - 15), base + 5, n(ox(8192) - 15), base + 5)))
    return svg(y0 + 44, "".join(out), cls="orc-explained",
               label="The Olfactory Response Curve: Bright Dark units from minus 8192 to 8192 along the bottom, Arbitrary Intensity from 0 to 100 percent going up at 0, and under it the dark, intermediate and bright regions with their overlaps")


# ------------------------------------------------------------- application
def dior(which):
    top, base = 36, 196
    if which == "cologne":
        ys = band_bd(256, 7000, 78)
        say, at = "Dior Homme Cologne", 1600
    else:
        ys = band_bd(-7000, -256, 70)
        say, at = "Dior Homme Parfum", -1600
    out = orc_frame(top, base) + orc_curve(ys, top, base)
    out += text(ox(at), base - float(np.interp(u_of(at), US, ys)) / 100 * (base - top) - 10, say, "ed-accent")
    return svg(base + 46, out, label="The Olfactory Response Curve of %s: a band from %s" % (
        say, "256 to 7000 BD, bright, and nothing dark" if which == "cologne" else "minus 7000 to minus 256 BD, dark, and nothing bright"))


def pinned(ys, notes, top, base, rows=3, faint=None):
    """A curve with its notes let down under it as labels on thin lines."""
    out = [orc_frame(top, base, labels=True, words=False)]
    out.append(orc_curve(ys, top, base))
    lane = base + 30
    placed = []   # (x, row)
    items = sorted(notes, key=lambda t: t[1])
    for name, bd, *rest in items:
        x = ox(bd)
        wdt = 6.4 * len(name) + 10
        row = 0
        while any(abs(px - x) < (wdt + pw) / 2 + 4 and pr == row for px, pr, pw in placed):
            row += 1
        placed.append((x, row, wdt))
        yv = base - float(np.interp(u_of(bd), US, ys)) / 100 * (base - top)
        ly = lane + 14 + row * 20
        dashed = bool(rest and rest[0] == "dashed")
        out.append('<path class="orc-pin%s" d="M%s %s V%s"/>' % (" orc-pin-dashed" if dashed else "", n(x), n(yv), n(ly - 10)))
        out.append('<circle class="orc-pin-head" cx="%s" cy="%s" r="2.4"/>' % (n(x), n(yv)))
        out.append(text(x, ly, name, "ed-small orc-pin-name" + (" orc-pin-say" if dashed else "")))
    deepest = max(r for _, r, _ in placed)
    out.append(text(OX0, base + 17, "", "ed-tiny"))
    return "".join(out), lane + 14 + deepest * 20 + 28


def naxos():
    ys = CURVES["naxos"]
    notes = [(nm, place("naxos", px)) for nm, px in NAXOS_NOTES]
    body, h = pinned(ys, notes, 30, 190)
    return svg(h, body, label="Xerjoff Naxos on the Olfactory Response Curve: a broad hill across the middle, darker on the left with tobacco leaf, tonka bean, vanilla, honey and cinnamon, and brighter on the right with jasmine sambac, cashmeran, lavender, bergamot and lemon")


def black_sea():
    ys = CURVES["black-sea"]
    notes = [(nm, place("black-sea", px)) for nm, px in BLACK_SEA_NOTES]
    notes.append(("ambroxan", bd_of(0.7), "dashed"))
    body, h = pinned(ys, notes, 30, 190)
    return svg(h, body, label="Black Sea by Lorenzo Pazzaglia on the Olfactory Response Curve: a tall hill on the dark side with salt, ambergris, the ozonic, watery and sea notes, oakmoss, algae, patchouli and white musk; a middle height round ylang-ylang and orange blossom; and a low hill on the bright side with myrtle and bergamot, its upper end the ambroxan")


# ------------------------------------------------------------------ areas
def arbitrary():
    return np.clip(bump(-0.52, 58, 0.2) + bump(-0.08, 36, 0.12) + bump(0.5, 44, 0.16) + bump(-0.95, 9, 0.05), 0, 100)


AUC_TOP, AUC_BASE = 62, 222


def auc_graph(ys, shades, marks=(), say="Arbitrary curve", h=None, extra=""):
    top, base = AUC_TOP, AUC_BASE
    out = [orc_frame(top, base)]
    for a, b, cls in shades:
        out.append(shade(ys, a, b, top, base, cls))
    out.append(orc_curve(ys, top, base, fill=False))
    for item in marks:
        v, s = item[0], item[1]
        anchor = item[2] if len(item) > 2 else "middle"
        x = ox(v)
        out.append('<path class="orc-threshold" d="M%s %s V%s"/>' % (n(x), base + 4, top - 4))
        if s:
            dx = {"end": -3, "start": 3}.get(anchor, 0)
            out.append(text(x + dx, top - 10, s, "ed-accent", anchor))
    out.append(text(OX1, 18, say, "ed-label", "end"))
    out.append(extra)
    return svg(base + 46, "".join(out), label=say)


def pct(a, b):
    return 100.0 * a / b if b else 0.0


# ---------------------------------------------------------------- mean curve
ZERO = 0.5      # AI% under which a curve is nothing there (orc.js keeps the same)


# THE MEAN, at every one of the N points from −8192 to 8192 (orc.js keeps
# the same, and footnote 6 of the page says it in words):
#   * at each point, the layers' heights there are averaged, and a layer
#     that is 0 there is left out (the owner's rule);
#   * a layer only just above 0 counts in proportion to its height, up to
#     SOFT, so that a note's curve rising from the axis eases into the
#     average instead of halving it at once — which made the mean jump
#     wherever a note began or ended;
#   * and the result is smoothed over its neighbours, a gentle bell SMOOTH
#     points wide either way, so no jump is left.
SOFT = 8.0       # AI%: from here up a layer counts in full
SMOOTH = 2.0     # points: the smoothing bell's width (sigma)
SMOOTH_REACH = 6


def mean_of(layers):
    stack = np.array(layers, dtype=float)
    w = np.clip(stack / SOFT, 0, 1)
    tot = (w * stack).sum(axis=0)
    wt = w.sum(axis=0)
    raw = np.where(wt > 1e-9, tot / np.maximum(wt, 1e-9), 0.0)
    k = np.exp(-0.5 * (np.arange(-SMOOTH_REACH, SMOOTH_REACH + 1) / SMOOTH) ** 2)
    k /= k.sum()
    pad = np.pad(raw, SMOOTH_REACH, mode="edge")
    return np.convolve(pad, k, mode="valid")


def mean_blank():
    top, base = 30, 170
    out = orc_frame(top, base, ai=True)
    y = base + 56
    out += '<rect class="orc-label-box" x="%s" y="%s" width="300" height="30" rx="2"/>' % (n(OC - 150), y)
    out += text(OC - 138, y + 19, "note or accord:", "ed-small", "start")
    out += '<path class="orc-label-line" d="M%s %s H%s"/>' % (n(OC - 22), y + 21, n(OC + 138))
    return svg(y + 44, out, label="An empty Olfactory Response Curve, with a box under it to name the note or accord it is for")


def kbump(uc, h, w):
    """A hill that is nothing outside uc ± w, as a drawn note is."""
    t = (US - uc) / w
    return np.where(np.abs(t) < 1, h * (1 - t * t) ** 2, 0.0)


SAMPLE_LAYERS = [("Vanilla", kbump(-0.42, 56, 0.34)),
                 ("Iris", kbump(-0.02, 44, 0.36)),
                 ("Bergamot", kbump(0.55, 62, 0.28))]


def mean_layers():
    out, wd = [], 640
    k = len(SAMPLE_LAYERS)
    for i, (name, ys) in enumerate(SAMPLE_LAYERS):
        dx, dy = i * 26, (k - 1 - i) * 26
        top, base = 26 + dy, 150 + dy
        g = ('<g class="orc-paper" transform="translate(%s 0)">' % dx +
             '<rect class="orc-paper-sheet" x="%s" y="%s" width="%s" height="%s"/>' % (OX0 - 10, top - 18, OX1 - OX0 - 40, base - top + 44) +
             '<path class="ed-axis" d="M%s %s H%s"/>' % (OX0, base, OX1 - 50) +
             '<path class="ed-axis" d="M%s %s V%s"/>' % (n(OC - 25), base, top) +
             text(OX0, top - 4, name, "ed-label", "start") + "</g>")
        out.append(g)
    # the last, in front, with its curve
    name, ys = SAMPLE_LAYERS[-1]
    return svg(220, "".join(out))


def panels(items, h=150, gap=30, cls="ed-spec"):
    """Curves one under another, each on the whole template — its ticks, its
    numbers, its AI% — and named over its top left."""
    out = []
    for i, (name, ys) in enumerate(items):
        y0 = 18 + i * (h + gap)
        top, base = y0 + 26, y0 + h - 34
        last = i == len(items) - 1
        out.append(orc_frame(top, base, labels=True, words=last, small=True))
        out.append(orc_curve(ys, top, base, cls))
        out.append(text(OX0, y0 + 8, name, "ed-label", "start"))
    return "".join(out), 18 + len(items) * (h + gap) - gap + 18


def mean_layers2():
    """Three ORCs, one for each note, side by side."""
    out = []
    cw = 196
    for i, (name, ys) in enumerate(SAMPLE_LAYERS):
        x0 = 14 + i * (cw + 14)
        top, base = 34, 144
        out.append('<rect class="orc-paper-sheet" x="%s" y="10" width="%s" height="170"/>' % (x0, cw))
        c = x0 + cw / 2
        hw = cw / 2 - 10
        out.append('<path class="ed-axis" d="M%s %s H%s"/>' % (x0 + 10, base, x0 + cw - 10))
        out.append('<path class="ed-axis" d="M%s %s V%s"/>' % (n(c), base, top - 4))
        p = [(c + u * hw, base - y / 100 * (base - top)) for u, y in zip(US, ys)]
        nz = [j for j, y in enumerate(ys) if y > 0.05]
        a, b = nz[0], nz[-1]
        line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in p[a:b + 1])
        out.append('<path class="ed-spec-fill" d="%s L%s %s L%s %s Z"/><path class="ed-spec" d="%s"/>' % (
            line, n(p[b][0]), base, n(p[a][0]), base, line))
        out.append(text(x0 + 12, 166, "note or accord:", "ed-tiny", "start"))
        out.append(text(x0 + cw - 12, 166, name, "ed-accent", "end"))
    return svg(190, "".join(out), label="Three Olfactory Response Curves, one for each note: vanilla on the dark side, iris in the middle and bergamot on the bright side")


def mean_layers3():
    body, h = panels([("note or accord: " + name, ys) for name, ys in SAMPLE_LAYERS])
    return svg(h, body, label="Three Olfactory Response Curves, one for each note, each with its increments: vanilla on the dark side, iris in the middle and bergamot on the bright side")


def mean_average():
    top, base = 36, 210
    out = [orc_frame(top, base)]
    for name, ys in SAMPLE_LAYERS:
        out.append(orc_curve(ys, top, base, "ed-spec-dim"))
    m = mean_of([ys for _, ys in SAMPLE_LAYERS])
    out.append(orc_curve(m, top, base, "ed-spec", fill=False, whole=True))
    # one X, and the Y of each curve there
    u = -0.26
    x = oxu(u)
    vals = [float(np.interp(u, US, ys)) for _, ys in SAMPLE_LAYERS]
    out.append('<path class="orc-threshold" d="M%s %s V%s"/>' % (n(x), base + 4, top - 2))
    for (name, _), v in zip(SAMPLE_LAYERS, vals):
        y = base - v / 100 * (base - top)
        out.append('<circle class="orc-pin-head" cx="%s" cy="%s" r="3"/>' % (n(x), n(y)))
        out.append(text(x - 8, y + 3, "%s %s" % (name, "%.0f%%" % v if v > 0.5 else "0"), "ed-tiny", "end"))
    nz = [v for v in vals if v > 0.5]
    mv = sum(nz) / len(nz)
    y = base - mv / 100 * (base - top)
    out.append('<circle class="orc-mean-dot" cx="%s" cy="%s" r="4"/>' % (n(x), n(y)))
    out.append(text(x + 10, y + 4, "mean %.0f%%" % mv, "ed-accent", "start"))
    MEAN_EXAMPLE.update(u=u, bd=bd_of(u), vals=vals, mean=mv)
    out.append(text(OX1, 14, "the three notes, and their mean", "ed-label", "end"))
    return svg(base + 46, "".join(out), label="The three notes' curves faintly, one place along the bottom marked on all three — vanilla, iris, and bergamot, which is 0 there — and the mean of those that are not 0 drawn bold")


MEAN_EXAMPLE = {}
MEAN_DP = []

DP_NOTES = [("chrysanthemums", "Chrysanthemums"), ("green-notes", "Green Notes"), ("violets", "Violets"),
            ("soil-tincture", "Soil Tincture"), ("incense", "Incense"), ("plum-tree", "Plum Tree")]


def dp_notes_old():
    out = []
    cw, chh = 300, 150
    for i, (key, name) in enumerate(DP_NOTES):
        col, row = i % 2, i // 2
        x0, y0 = 14 + col * (cw + 12), 8 + row * (chh + 16)
        top, base = y0 + 30, y0 + chh - 30
        c, hw = x0 + cw / 2, cw / 2 - 14
        out.append('<rect class="orc-paper-sheet" x="%s" y="%s" width="%s" height="%s"/>' % (x0, y0, cw, chh))
        out.append('<path class="ed-axis" d="M%s %s H%s"/>' % (n(c - hw), base, n(c + hw)))
        out.append('<path class="ed-axis" d="M%s %s V%s"/>' % (n(c), base, top - 6))
        ys = CURVES[key]
        p = [(c + u * hw, base - y / 100 * (base - top) * 1.0) for u, y in zip(US, ys)]
        nz = [j for j, y in enumerate(ys) if y > 0.05]
        a, b = nz[0], nz[-1]
        line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in p[a:b + 1])
        out.append('<path class="ed-spec-fill" d="%s L%s %s L%s %s Z"/><path class="ed-spec" d="%s"/>' % (
            line, n(p[b][0]), base, n(p[a][0]), base, line))
        out.append(text(x0 + 12, y0 + 18, name, "ed-label", "start"))
        out.append(text(c - hw, base + 16, "dark", "ed-tiny", "start"))
        out.append(text(c + hw, base + 16, "bright", "ed-tiny", "end"))
    return svg(8 + 3 * (chh + 16), "".join(out),
               label="De Profundis' six notes, each on an Olfactory Response Curve of its own, as the owner drew them: chrysanthemums, green notes, violets, soil tincture, incense and plum tree")


def dp_notes():
    """De Profundis' six notes, each on the whole template, as the owner drew
    them (at their word: "add them to the template that you made for the
    ORC. it shouldnt just be lines, add the increments and stuff")."""
    body, h = panels([(name, CURVES[key]) for key, name in DP_NOTES])
    return svg(h, body, label="De Profundis' six notes, each on an Olfactory Response Curve of its own with its increments, as the owner drew them: chrysanthemums, green notes, violets, soil tincture, incense and plum tree")


def dp_mean():
    top, base = 36, 210
    out = [orc_frame(top, base)]
    for key, _ in DP_NOTES:
        out.append(orc_curve(CURVES[key], top, base, "ed-spec-dim", fill=False))
    m = mean_of([CURVES[k] for k, _ in DP_NOTES])
    MEAN_DP[:] = list(m)
    out.append(orc_curve(m, top, base, whole=True))
    out.append(text(OX1, 14, "De Profundis, the mean curve", "ed-label", "end"))
    return svg(base + 46, "".join(out), label="De Profundis: its six notes' curves faintly, and their mean curve drawn over them")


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

    partition = [("abs-dark", -8192, -256, "orc-shade-1"), ("dark-mid", -256, -32, "orc-shade-2"),
                 ("abs-mid", -32, 32, "orc-shade-3"), ("bright-mid", 32, 256, "orc-shade-2"),
                 ("abs-bright", 256, 8192, "orc-shade-1")]
    parts_extra = ""
    for key, a, b, _ in partition:
        mid = bd_of((u_of(a) + u_of(b)) / 2)
        parts_extra += text(ox(mid), AUC_BASE - 7, "%.0f%%" % pct(A[key], total), "ed-tiny orc-part-say")

    D = {
        "frc-template": frc_template, "frc-axes": frc_axes, "frc-drag": frc_drag, "frc-80": frc_80,
        "frc-60-600": frc_60_600, "frc-band": frc_band, "frc-band-vary": frc_band_vary, "frc-sum": frc_sum,
        "orc-reflect": orc_reflect, "orc-scales": orc_scales, "orc-axes": orc_axes,
        "orc-thresholds": orc_thresholds, "orc-final": orc_final,
        "dior-cologne": lambda: dior("cologne"), "dior-parfum": lambda: dior("parfum"),
        "naxos": naxos, "black-sea": black_sea,
        "auc-dark": lambda: auc_graph(ys, [(-8192, -32, "orc-shade")], [(-32, "−32 BD")],
                                      "Arbitrary curve, shaded under −32 BD"),
        "auc-total": lambda: auc_graph(ys, [(-8192, 8192, "orc-shade-all")], [], "the whole area: 100%"),
        "auc-ratio": lambda: auc_graph(ys, [(-8192, 8192, "orc-shade-all"), (-8192, -32, "orc-shade")], [(-32, "−32 BD")],
                                       "%s of the whole" % nums["sel-pct"]),
        "auc-overlap": lambda: auc_graph(ys, [(-256, -32, "orc-shade")], [(-256, "−256", "end"), (-32, "−32", "start")],
                                         "the dark-intermediate overlap"),
        "auc-parts": lambda: auc_graph(ys, [(a, b, c) for _, a, b, c in partition],
                                       [(-256, "−256", "end"), (-32, "−32", "start"), (32, "32", "end"), (256, "256", "start")],
                                       "the five parts", extra=parts_extra.replace('y="196"', 'y="196"')),
        "auc-note": lambda: auc_graph(ys, [(500, 1000, "orc-shade")], [(500, "500", "end"), (1000, "1000", "start")],
                                      "a note between 500 and 1000 BD"),
        "auc-note-dark": lambda: auc_graph(ys, [(-8192, -32, "orc-shade-all"), (-8000, -7000, "orc-shade")],
                                           [(-8000, "−8000 to −7000", "start"), (-7000, ""), (-32, "−32")],
                                           "a note between −8000 and −7000 BD"),
        "mean-blank": mean_blank, "mean-layers": mean_layers3, "mean-average": mean_average,
        "dp-notes": dp_notes, "dp-mean": dp_mean,
    }
    out = {k: f() for k, f in D.items()}
    nums.update({
        "mean-u-bd": "%d" % round(MEAN_EXAMPLE["bd"]),
        "mean-vanilla": "%.0f%%" % MEAN_EXAMPLE["vals"][0], "mean-iris": "%.0f%%" % MEAN_EXAMPLE["vals"][1],
        "mean-bergamot": "0", "mean-value": "%.0f%%" % MEAN_EXAMPLE["mean"],
    })
    examples = {
        "layers": [{"label": name, "y": [round(float(v), 2) for v in CURVES[key]]} for key, name in DP_NOTES],
        "naxos": {"label": "Xerjoff Naxos", "y": [round(float(v), 2) for v in CURVES["naxos"]],
                  "notes": [{"name": nm, "bd": round(place("naxos", px), 1)} for nm, px in NAXOS_NOTES]},
        "blackSea": {"label": "Black Sea", "y": [round(float(v), 2) for v in CURVES["black-sea"]],
                     "notes": [{"name": nm, "bd": round(place("black-sea", px), 1)} for nm, px in BLACK_SEA_NOTES]},
        "arbitrary": [round(float(v), 2) for v in ys],
        "n": N,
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
