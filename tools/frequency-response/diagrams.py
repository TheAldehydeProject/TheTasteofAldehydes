#!/usr/bin/env python3
"""THE DIAGRAMS OF "A RANT ABOUT FREQUENCY RESPONSE CURVES AND PERFUMES" (2026-12-10;
"oscilloscopes" until the owner's word later that day).

    python3 tools/frequency-response/diagrams.py

Writes every <svg> of works/a-rant-about-frequency-response-curves-and-perfumes.html
between its markers — <!-- SPECTRUM name --> and <!-- /SPECTRUM --> — so the
page's diagrams are never drawn by hand. Needs nothing installed.

Every diagram is a spectrum as the owner describes the frequency response
curve (an oscilloscope, until their word of 2026-12-10, later): the
frequencies of a sound from 20 to 20,000 hertz (the range of human hearing)
along the bottom, deep on the left and bright on the right, and how loud each
is going up. The bottom is drawn on a scale where every doubling of the
frequency is the same width, as a spectrum analyser draws it — on a straight
scale 440 Hz would stand in the first fiftieth of the width, and everything a
perfume is compared with here would be squeezed against the left edge.

What each diagram shows is only what the writing beside it says:

  sine      a single frequency, a sine at 440 Hz: one line
  band      something wider: human speech, a band between 90 and 240 Hz,
            with the voices' typical ranges from the footnote (adult men
            ~93-135 Hz, women ~162-238 Hz) marked in it
  noise     white noise, the whole spectrum from 20 to 20000 Hz
  sum       two sounds, and the two recorded together: additive
  axis      the X axis, from deep to high and bright
  lemon     Amalfi lemon, a peak in the upper ranges
  lemon-oud lemon and western oud, two peaks, the lemon the more dominant
  vanilla   vanilla, a band between the oud and the lemon
  gap       an oud centred perfume of spices and dark resins: left dominant,
            and a gap in its upper ends

Where a note stands on the bottom is the owner's idea of it, not a
measurement: the writing says only "upper ranges", "significantly lower and
deeper", "somewhere in between".
"""
import math
import os
import random
import re

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PAGE = os.path.join(ROOT, "works", "a-rant-about-frequency-response-curves-and-perfumes.html")

W = 640
X0, X1 = 58, 604             # the spectrum's left and right ends
F0, F1 = 20.0, 20000.0
TICKS = [(20, "20"), (50, "50"), (100, "100"), (200, "200"), (500, "500"),
         (1000, "1k"), (2000, "2k"), (5000, "5k"), (10000, "10k"), (20000, "20k")]


def x_of(f):
    return X0 + (X1 - X0) * math.log10(f / F0) / math.log10(F1 / F0)


def f_of(u):
    """The frequency u of the way along (0 to 1)."""
    return F0 * (F1 / F0) ** u


def n(v):
    return ("%.1f" % v).rstrip("0").rstrip(".")


def peak(fc, h, s, flat=2):
    """A hill round fc, h high, s decades wide; flat > 2 gives it a flatter top."""
    lc = math.log10(fc)
    return lambda f: h * math.exp(-0.5 * abs((math.log10(f) - lc) / s) ** flat)


def area(fn, top, base, cls, steps=320):
    """The filled shape under fn (0 to 1 of the height), from end to end."""
    pts = []
    for i in range(steps + 1):
        f = f_of(i / steps)
        a = max(0.0, min(1.0, fn(f)))
        pts.append((x_of(f), base - a * (base - top)))
    line = "M" + " L".join("%s %s" % (n(x), n(y)) for x, y in pts)
    fill = line + " L%s %s L%s %s Z" % (n(X1), n(base), n(X0), n(base))
    return ('<path class="%s-fill" d="%s"/>' % (cls, fill)
            + '<path class="%s" d="%s"/>' % (cls, line))


def frame(top, base, ticks=True, loud=True):
    """The axes: loudness up the left, the frequencies along the bottom."""
    out = ['<path class="ed-axis" d="M%s %s V%s H%s"/>' % (X0, top - 8, base, X1)]
    if loud:
        out.append('<text class="ed-tiny" x="%s" y="%s" text-anchor="end">louder</text>' % (X0 - 8, top + 3))
        out.append('<path class="ed-arrow-s" d="M%s %s l-3 6 h6 z"/>' % (X0, top - 12))
    if ticks:
        out.append('<g class="ed-ticks">' + "".join(
            '<path d="M%s %s v5"/>' % (n(x_of(f)), base) for f, _ in TICKS) + "</g>")
        out += ['<text class="ed-tiny" x="%s" y="%s" text-anchor="middle">%s</text>' % (n(x_of(f)), base + 18, t)
                for f, t in TICKS]
        out.append('<text class="ed-tiny" x="%s" y="%s">Hz</text>' % (X1 + 14, base + 18))
        out.append('<text class="ed-small" x="%s" y="%s">← deep</text>' % (X0, base + 38))
        out.append('<text class="ed-small" x="%s" y="%s" text-anchor="end">bright →</text>' % (X1, base + 38))
    return "".join(out)


def svg(h, body, live=None):
    """A diagram; `live`, a (top, base) or a list of them, the places
    spectrum.js draws what is heard while a sound plays — one to a row,
    the row a button names in its data-row."""
    rows = [] if live is None else (live if isinstance(live, list) else [live])
    lv = "".join('<path class="spec-live" d="" data-row="%d" data-top="%s" data-base="%s"/>' % (i, t, b)
                 for i, (t, b) in enumerate(rows))
    return ('<svg viewBox="0 0 %d %d" role="img" aria-hidden="true">%s%s</svg>' % (W, h, body, lv))


def label(x, y, text, cls="ed-accent", anchor="middle"):
    return '<text class="%s" x="%s" y="%s" text-anchor="%s">%s</text>' % (cls, n(x), n(y), anchor, text)


def line_at(f, h, top, base, cls="ed-spec-line", dot=True):
    x, y = x_of(f), base - h * (base - top)
    out = '<path class="%s" d="M%s %s V%s"/>' % (cls, n(x), base, n(y))
    if dot:
        out += '<circle class="%s-dot" cx="%s" cy="%s" r="2.6"/>' % (cls, n(x), n(y))
    return out


TOP, BASE = 34, 160          # one spectrum's top and bottom
H1 = 212                     # its height, with the axis' words


def sine():
    return svg(H1, frame(TOP, BASE) + line_at(440, 0.72, TOP, BASE)
               + label(x_of(440) + 8, BASE - 0.72 * (BASE - TOP) - 8, "440 Hz", anchor="start"), (TOP, BASE))


VOICES = [("men", 93, 135, 116, 0.24), ("women", 162, 238, 205, 0.42)]


def band():
    """Speech: a flat-topped hill from 90 to 240 Hz, bleeding a little either
    side; inside it a bracket for each voice's typical range, a dot at its
    mean, named off to the right."""
    lo, hi, h = 90, 240, 0.62
    fn = peak(math.sqrt(lo * hi), h, 0.15, flat=4)
    out = frame(TOP, BASE) + area(fn, TOP, BASE, "ed-spec")
    out += label(x_of(math.sqrt(lo * hi)), BASE - h * (BASE - TOP) - 12, "speech: a band from 90 to 240 Hz")
    for name, f0, f1, mean, at in VOICES:
        y = BASE - at * (BASE - TOP)
        x0, x1 = x_of(f0), x_of(f1)
        out += '<path class="ed-voice" d="M%s %s v-5 H%s v5"/>' % (n(x0), n(y + 2.5), n(x1))
        out += '<circle class="ed-voice-dot" cx="%s" cy="%s" r="2.2"/>' % (n(x_of(mean)), n(y - 2.5))
        lx = x_of(330)
        out += '<path class="ed-lead" d="M%s %s H%s" stroke-dasharray="2 3"/>' % (n(x1 + 4), n(y - 2.5), n(lx - 6))
        out += label(lx, y + 1, "%s ~%d–%d Hz" % (name, f0, f1), "ed-small", "start")
    return svg(H1, out, (TOP, BASE))


def noise():
    rnd = random.Random(20261210)
    steps = 320
    vals = [0.5 + 0.12 * (rnd.random() - 0.5) for _ in range(steps + 1)]
    smooth = [(vals[max(0, i - 1)] + 2 * vals[i] + vals[min(steps, i + 1)]) / 4 for i in range(steps + 1)]

    def fn(f):
        u = math.log10(f / F0) / math.log10(F1 / F0)
        return smooth[min(steps, int(round(u * steps)))]
    return svg(H1, frame(TOP, BASE) + area(fn, TOP, BASE, "ed-spec", steps)
               + label((X0 + X1) / 2, BASE - 0.62 * (BASE - TOP) - 8, "every frequency at once"), (TOP, BASE))


def sum_():
    rows = [("first sound", [(220, 0.42, "dim"), (660, 0.42, "dim")]),
            ("second sound", [(660, 0.42, "dim"), (1980, 0.42, "dim")]),
            ("together", [(220, 0.42, "dim"), (660, 0.84, "lit"), (1980, 0.42, "dim")])]
    out, places = [], []
    h, gap, top0 = 62, 32, 30
    for i, (name, lines) in enumerate(rows):
        top = top0 + i * (h + gap)
        base = top + h
        places.append((top, base))
        last = i == len(rows) - 1
        out.append(frame(top, base, ticks=last, loud=(i == 0)))
        out.append(label(X1, top + 2, name, "ed-label", "end"))
        for f, a, how in lines:
            out.append(line_at(f, a, top, base, "ed-spec-line" if how == "lit" else "ed-spec-mute"))
        if last:
            out.append(label(x_of(660) + 8, base - 0.84 * h + 4, "in both: louder", anchor="start"))
        if i < len(rows) - 1:
            out.append('<text class="ed-plus" x="%s" y="%s" text-anchor="middle">%s</text>'
                       % (n(X0 - 30), n(base + gap / 2 + 8), "+" if i == 0 else "="))
    return svg(top0 + 3 * h + 2 * gap + 52, "".join(out), places)


def axis():
    """The bottom alone, with a wave drawn at five places: slow on the left, quick on the right."""
    top, base = 30, 132
    out = [frame(top, base, loud=False)]
    for f, cycles in [(40, 1), (160, 2), (800, 4), (4000, 8), (16000, 15)]:
        cx, wdt, amp, mid = x_of(f), 64, 20, (top + base) / 2 - 6
        pts = ["%s %s" % (n(cx - wdt / 2 + wdt * k / 120), n(mid - amp * math.sin(2 * math.pi * cycles * k / 120)))
               for k in range(121)]
        out.append('<path class="ed-spec-wave" d="M%s"/>' % " L".join(pts))
        out.append(label(cx, base - 10, "%s Hz" % (("%dk" % (f // 1000)) if f >= 1000 else f), "ed-tiny"))
    out.append('<path class="spec-head" d="M%s %s V%s"/>' % (X0, top - 6, base))
    return svg(base + 52, "".join(out))


def lemon_fn():
    return peak(8000, 0.72, 0.07)


def oud_fn():
    return peak(90, 0.42, 0.08)


def lemon():
    return svg(H1, frame(TOP, BASE) + area(lemon_fn(), TOP, BASE, "ed-spec")
               + label(x_of(8000), BASE - 0.72 * (BASE - TOP) - 10, "Amalfi lemon"))


def lemon_oud():
    out = frame(TOP, BASE) + area(oud_fn(), TOP, BASE, "ed-spec") + area(lemon_fn(), TOP, BASE, "ed-spec")
    out += label(x_of(90), BASE - 0.42 * (BASE - TOP) - 10, "western oud")
    out += label(x_of(8000), BASE - 0.72 * (BASE - TOP) - 10, "Amalfi lemon")
    # how intense: each peak's height read off the left
    for a in (0.42, 0.72):
        y = BASE - a * (BASE - TOP)
        out += '<path class="ed-lead" d="M%s %s H%s" stroke-dasharray="2 4"/>' % (X0, n(y), n(X1))
    return svg(H1, out)


def vanilla():
    van = peak(900, 0.5, 0.34, flat=3)
    out = frame(TOP, BASE) + area(oud_fn(), TOP, BASE, "ed-spec-dim") + area(lemon_fn(), TOP, BASE, "ed-spec-dim")
    out += area(van, TOP, BASE, "ed-spec")
    out += label(x_of(90), BASE - 0.42 * (BASE - TOP) - 10, "oud", "ed-small")
    out += label(x_of(8000), BASE - 0.72 * (BASE - TOP) - 10, "lemon", "ed-small")
    out += label(x_of(900), BASE - 0.5 * (BASE - TOP) - 10, "vanilla, a band")
    return svg(H1, out)


def gap():
    parts = [peak(90, 0.7, 0.1), peak(240, 0.5, 0.17), peak(380, 0.42, 0.22)]

    def total(f):
        return min(0.92, sum(p(f) for p in parts))
    out = frame(TOP, BASE) + area(total, TOP, BASE, "ed-spec")
    out += label(x_of(80), BASE - 0.86 * (BASE - TOP) - 8, "oud", "ed-small")
    # the resins on the hill and the spices on its tail, swapped at the
    # owner's word (2026-12-14, with Theory 4's version of this diagram)
    out += label(x_of(250), BASE - 0.74 * (BASE - TOP) - 12, "myrrh, labdanum", "ed-small")
    out += label(x_of(640), BASE - 0.36 * (BASE - TOP), "spices", "ed-small", "start")
    # the gap: nothing in the bright end
    gx0, gx1, gy = x_of(2400), X1 - 4, BASE - 0.5 * (BASE - TOP)
    out += '<path class="ed-gap" d="M%s %s v-8 H%s v8"/>' % (n(gx0), n(gy), n(gx1))
    out += label((gx0 + gx1) / 2, gy - 16, "a gap: nothing bright")
    return svg(H1, out)


DIAGRAMS = {"sine": sine, "band": band, "noise": noise, "sum": sum_, "axis": axis,
            "lemon": lemon, "lemon-oud": lemon_oud, "vanilla": vanilla, "gap": gap}


def main():
    with open(PAGE, encoding="utf-8") as fh:
        page = fh.read()
    seen = []

    def put(m):
        name = m.group(1)
        seen.append(name)
        return "<!-- SPECTRUM %s -->%s<!-- /SPECTRUM -->" % (name, DIAGRAMS[name]())
    page = re.sub(r"<!-- SPECTRUM ([\w-]+) -->.*?<!-- /SPECTRUM -->", put, page, flags=re.S)
    missing = set(DIAGRAMS) - set(seen)
    if missing:
        raise SystemExit("no marker in the page for: " + ", ".join(sorted(missing)))
    with open(PAGE, "w", encoding="utf-8") as fh:
        fh.write(page)
    print("wrote %d diagrams into %s" % (len(seen), os.path.relpath(PAGE, ROOT)))


if __name__ == "__main__":
    main()
