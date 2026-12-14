// ============================================================
// THE OLFACTORY RESPONSE CURVE CALCULATOR — works/theory-04.html
// (2026-12-11, the owner's: "Create a calculator, and allow several sections
// to be made")
//
// IT STANDS IN THE SAME PAGE as the theory, as theory-03's does (the same
// way in, the same `calc-on`, the same #calculator), so the field behind it
// is never thrown away. Its arithmetic is orc.js's (window.ORC), which is
// the arithmetic tools/orc/diagrams.py wrote the page's numbers with.
//
// THREE SECTIONS, each built once and kept — switching between them hides
// one and shows another, so nothing drawn in one is lost by going to
// another and coming back:
//
//   1 DEFAULT — draw a curve with the mouse or a finger (the page does not
//     scroll while a finger draws on it, as a signature pad), erase, start
//     over, draw over to change it; one value of Y for every X, so drawing
//     over a stretch writes over what was there. Notes put on it as PINS,
//     let down under the graph on thin lines, each with its own BLEED, which
//     widens it from a pure tone into a range. Saved and opened again as an
//     .orc.json file, written out as a table (.csv) or a picture (.png).
//
//   2 AREA UNDER THE CURVE — the same drawing, and its areas worked out: the
//     total dark, bright and intermediate, the absolute dark, bright and
//     intermediate, and the two overlaps, each as a share of the whole; each
//     pressed shades its area. A custom area, from one BD to another, as a
//     share of the whole and — if it lies inside one of the eight — of that
//     one (if it does not, it says so). (A scientific calculator stood under
//     it, "just in case", until the owner's "remove the calculator just in
//     case part", 2026-12-12.)
//
//   3 MEAN-CURVE — layers: "Add new layer" makes a curve to draw and to
//     label with its note or accord; New note keeps it and starts another,
//     Done keeps it and stops. Every one kept stands at the right of the
//     window as a stack of papers, each pulled out into a window of its own
//     (dragged by its bar, as a plugin's window is in FL Studio), to look at,
//     edit or throw away. Generate Mean Curve averages them at every whole BD
//     from −8192 to 8192, every 0 left out (orc.js's meanEvery); Show
//     constituent ORCs takes it apart into its layers in three dimensions,
//     each on its own axis with its increments, scrolled through a layer at a
//     time, a rail on the right saying which; and the area under the mean's
//     curve can be worked out as in 2. Saved and opened as an .orc.json (the
//     mean written at every whole BD).
//
// ITS COLOURS ARE THE PAGE'S (2026-12-12): the curve, the notes and the three
// regions — dark, intermediate, bright, the overlaps hatched in the two they
// share — read off the page's CSS variables, so a colour template chosen at
// the top right draws them again ("orc:palette").
//
// Pointed at, every section and every control says what it does.
//
// WITHOUT THIS SCRIPT the button does nothing and the theory is unharmed.
// ============================================================
(function () {
  const page = document.querySelector("body.orc-page");
  const enter = document.getElementById("calc-enter");
  const ORC = window.ORC;
  if (!page || !enter || !ORC) return;

  const { N, REGIONS, uOf, bdOf, area, meanOf, meanEvery, inside } = ORC;
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  };
  const fmt = (v, d) => (isFinite(v) ? v.toFixed(d === undefined ? 1 : d) : "—");
  const fmtBD = (v) => {
    const r = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10;
    return (r < 0 ? "−" + Math.abs(r) : String(r));
  };
  const parseBD = (s) => {
    const v = parseFloat(String(s).replace(/−/g, "-").replace(/,/g, ""));
    return isFinite(v) ? Math.max(-ORC.MAX, Math.min(ORC.MAX, v)) : NaN;
  };
  const empty = (ys) => !ys.some((v) => v > ORC.ZERO);

  // ============================================================
  // THE MATHS, said where it is pointed at, and written out in full at the
  // foot of the calculator (the owner: "the math should also be explained
  // when you hover it in the calculator, and if its too long then at the
  // bottom of the page").
  // ============================================================
  const MEAN_SAY = "The mean: at every whole BD from \u22128192 to 8192, the layers\u2019 heights are averaged, a layer that is 0 there left out; a layer just above 0 counts in proportion to its height (in full from 10%), and the result is smoothed over the places around it, so it has no jumps. The whole of it is written out under \u2018How the calculator works its numbers out\u2019 at the foot of the calculator.";
  const AREA_SAY = "The area: the curve is read at 561 points from \u22128192 to 8192, and the area between two of them is the average of their heights times the distance between them, added up over the stretch (in square units: across in the steps of the axis, up in Intensity %). The whole of it is written out under \u2018How the calculator works its numbers out\u2019 at the foot of the calculator.";
  // A dropdown since 2026-12-12 (the owner: "\u201cHow the calculator works its
  // numbers out\u201d should be a dropdown thing").
  const MATHS =
    '<details class="orc-maths">' +
      '<summary class="orc-part-name orc-maths-name">How the calculator works its numbers out</summary>' +
      "<h4>The points</h4>" +
      "<p>Every curve is read at 561 points, spread evenly along the axis as it is drawn, from \u22128192 to 8192 BD. The axis is drawn by the cube root of the BD (a visually appealing intermediate between the logarithm and a straight line), so a point is the cube root of its BD over the cube root of 8192, which is about 20.16: 0 BD is the middle, 1 BD is one step out from it, 8 BD two, 64 BD four, 512 BD eight and 8192 BD about twenty. Drawing writes one height for each point, so there is only ever one value of Y for every X.</p>" +
      "<h4>The areas</h4>" +
      "<p>The area under a curve from one BD to another is measured on the graph as it is drawn: across in those steps (from 0 to 1 BD is one), and up in Intensity %. Between two neighbouring points the area is the average of their two heights times the distance between them (the trapezoid rule), and these are added up along the stretch; where the stretch begins or ends between two points, the height there is read off the straight line between them. A square unit is one step across by 1% up. Each of the eight regions is the area over its own stretch, and a share of the whole is that area over the area of the whole curve, from \u22128192 to 8192, times 100.</p>" +
      "<h4>A ratio</h4>" +
      "<p>A custom area set against one of the eight regions is its area over that region\u2019s area, times 100 \u2014 but only if it lies inside the region\u2019s own limits: total bright 32 to 8192, total dark \u22128192 to \u221232, total intermediate \u2212256 to 256, absolute dark \u22128192 to \u2212256, absolute intermediate \u221232 to 32, absolute bright 256 to 8192, the dark-intermediate overlap \u2212256 to \u221232 and the bright-intermediate overlap 32 to 256. Outside them, it says it cannot be worked out.</p>" +
      "<h4>The mean curve</h4>" +
      "<p>The mean is worked out at every whole BD from \u22128192 to 8192 \u2014 all 16,385 of them \u2014 even where the screen is too small to show them apart; the graph is drawn through 561 of them. At each BD every layer is read where it stands, between the two points it was drawn through, along the straight line joining them, and the heights of the layers there are averaged, a layer that is 0 there being left out: 10, 20, 30, 40 and 0 average to (10 + 20 + 30 + 40) \u00f7 4 = 25. Leaving the zeros out on its own makes the mean jump wherever a layer begins or ends, because the number of layers being averaged changes there, so two things smooth it:</p>" +
      "<ol><li>A layer only just above 0 counts in proportion to its height, in full from 10% upwards: at 2.5% it counts a quarter. The mean at a BD is then the sum of each height times how much it counts, over the sum of how much they count. A layer rising from the axis eases into the average rather than halving it at once; wherever every layer there is above 10%, this is the plain average of the ones that are not 0.</li>" +
      "<li>The result is then smoothed: each BD is averaged with the places around it, out to about twelve drawn points either side, the nearer counting more (a bell curve four drawn points wide), worked out from 41 readings across the bell at every BD, so nothing is rounded off to the drawn points and no jump is left.</li></ol>" +
      "<p>Export writes the mean at every whole BD, as well as the layers. The layers shown apart in depth are the same layers, set one behind the other; nothing about them is changed.</p>" +
    "</details>";

  // ============================================================
  // THE CALCULATOR'S SHELL
  // ============================================================
  const calc = el("section", "calc orc-calc");
  calc.id = "calculator";
  calc.hidden = true;
  calc.setAttribute("aria-labelledby", "orc-calc-title");
  calc.innerHTML =
    '<header class="calc-head">' +
      '<p class="essay-kicker">Theories &middot; 04 &middot; Calculator</p>' +
      '<h2 id="orc-calc-title">The Olfactory Response Curve &mdash; Calculator</h2>' +
      '<p class="calc-lede">Draw an Olfactory Response Curve, measure the area under it, or build one from its notes. ' +
        'Choose a section below; each keeps what you have done in it while you are in another.</p>' +
    "</header>" +
    '<div class="calc-models orc-modes" role="tablist" aria-label="The sections of the calculator">' +
      '<button class="calc-model orc-mode-tab" type="button" role="tab" data-mode="draw" data-say="1, Default: draw your own Olfactory Response Curve and put notes on it as pins, each with a bleed that widens it from a single line into a range. Save it, and open it again later.">1 &middot; Default</button>' +
      '<button class="calc-model orc-mode-tab" type="button" role="tab" data-mode="area" data-say="2, Area under the Curve: draw a curve and see how much of it is dark, bright and intermediate, absolutely and in the overlaps, or measure any stretch of it you choose, and set it against one of the eight.">2 &middot; Area under the Curve</button>' +
      '<button class="calc-model orc-mode-tab" type="button" role="tab" data-mode="mean" data-say="3, Mean-Curve: draw one curve for each note or accord, label them, and average them into one mean curve, which can be taken apart into its layers in three dimensions.">3 &middot; Mean-Curve</button>' +
    "</div>" +
    '<p class="calc-say orc-say" aria-live="polite">Point at a section to see what it does.</p>' +
    '<div class="orc-panels"></div>' +
    MATHS +
    '<footer class="calc-foot">' +
      '<button class="calc-back" type="button">&larr; Back to the theory</button>' +
    "</footer>";
  (document.querySelector("main") || document.body).appendChild(calc);
  const panels = calc.querySelector(".orc-panels");
  const say = calc.querySelector(".orc-say");

  // SAYING WHAT A THING DOES, when it is pointed at or focused (the owner:
  // "add explanations if you hover any of the 1 or 2 or 3 stuff").
  //
  // A LINE KEEPS THE HEIGHT OF ITS LONGEST EXPLANATION, so nothing under it
  // moves when it changes: a shorter one under the hand moved the button
  // the hand was on out from under it, the longer one came back and moved
  // it back, and the two took turns every frame.
  let sayDefault = say.textContent;
  const lines = new Set();
  function reserve(line) {
    if (!line.isConnected || !line.offsetParent) return;
    const probe = line.cloneNode(false);
    probe.style.cssText = "position:absolute;visibility:hidden;left:0;top:0;min-height:0;width:" + line.clientWidth + "px";
    line.parentElement.appendChild(probe);
    let most = 0;
    [line.dataset.rest || "", ...(line._says || [])].forEach((t) => { probe.textContent = t || "\u00a0"; most = Math.max(most, probe.offsetHeight); });
    probe.remove();
    line.style.minHeight = most + "px";
  }
  const reserveAll = () => lines.forEach(reserve);
  window.addEventListener("resize", () => window.requestAnimationFrame(reserveAll));
  function explains(node, line) {
    (line._says || (line._says = new Set())).add(node.dataset.say);
    lines.add(line);
    node.addEventListener("pointerenter", () => { line.textContent = node.dataset.say; line.classList.add("calc-say-on"); });
    node.addEventListener("focus", () => { line.textContent = node.dataset.say; line.classList.add("calc-say-on"); });
    const back = () => { line.textContent = line.dataset.rest || ""; line.classList.remove("calc-say-on"); };
    node.addEventListener("pointerleave", back);
    node.addEventListener("blur", back);
  }

  // ============================================================
  // GOING IN AND COMING BACK — as theory-03's calculator.
  // ============================================================
  let showing = false;
  function enterCalc() {
    if (showing) return;
    showing = true;
    page.classList.add("calc-going");
    const swap = () => {
      page.classList.remove("calc-going");
      page.classList.add("calc-on");
      calc.hidden = false;
      window.scrollTo(0, 0);
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", "#calculator");
      const h = calc.querySelector("h2");
      h.setAttribute("tabindex", "-1");
      h.focus({ preventScroll: true });
      if (!mode) choose("draw");
      Object.values(sections).forEach((s) => s && s.resize && s.resize());
      stack.sync();
    };
    if (REDUCE) swap(); else window.setTimeout(swap, 420);
  }
  function leave() {
    if (!showing) return;
    showing = false;
    calc.classList.add("calc-going-out");
    const swap = () => {
      calc.classList.remove("calc-going-out");
      calc.hidden = true;
      page.classList.remove("calc-on");
      stack.sync();
      windows.slice().forEach((w) => w.close());
      if (window.history && window.history.replaceState) window.history.replaceState(null, "", window.location.pathname);
      enter.focus();
      enter.scrollIntoView({ block: "center" });
    };
    if (REDUCE) swap(); else window.setTimeout(swap, 320);
  }
  enter.addEventListener("click", enterCalc);
  calc.querySelector(".calc-back").addEventListener("click", leave);
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || calc.hidden) return;
    if (windows.length) { windows[windows.length - 1].close(); return; }
    if (e.target && e.target.closest && e.target.closest("input, select, textarea")) return;
    leave();
  });

  // ============================================================
  // THE GRAPH — one Olfactory Response Curve on a canvas: its frame, its
  // curve, what is shaded, its pins; drawn on by the hand when it may be.
  // ============================================================
  // ============================================================
  // THE PAGE'S COLOURS, read off its CSS variables (a colour template chosen
  // at the top right changes them, and every graph is drawn again).
  // ============================================================
  const COL = {};
  const rgbOf = (hex, d) => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex).trim());
    if (!m) return d;
    const v = parseInt(m[1], 16);
    return ((v >> 16) & 255) + "," + ((v >> 8) & 255) + "," + (v & 255);
  };
  function readColours() {
    const cs = getComputedStyle(page);
    const get = (n, d) => rgbOf(cs.getPropertyValue(n), d);
    COL.accent = get("--orc-accent", "142,180,226");
    COL.curve = get("--orc-curve", "196,216,241");
    COL.ink = get("--orc-ink", "227,232,240");
    COL.ink2 = get("--orc-ink-2", "174,182,196");
    COL.dark = get("--orc-dark", "91,103,184");
    COL.mid = get("--orc-mid", "142,180,226");
    COL.bright = get("--orc-bright", "230,238,250");
    COL.note = get("--orc-note", "217,180,106");
    // the word "dark" in the dark's colour, lifted so it can be read
    COL.darkInk = COL.dark.split(",").map((v) => Math.round(+v + (255 - v) * 0.35)).join(",");
    hatchCache.clear();
  }
  const rgba = (k, a) => "rgba(" + COL[k] + "," + a + ")";
  // An overlap, hatched in the two colours it shares.
  const hatchCache = new Map();
  function hatch(c, kind, a) {
    const key = kind + a;
    if (hatchCache.has(key)) return hatchCache.get(key);
    const t = document.createElement("canvas");
    t.width = t.height = 8;
    const x = t.getContext("2d");
    x.fillStyle = rgba(kind === "dm" ? "dark" : "bright", a);
    x.fillRect(0, 0, 8, 8);
    x.strokeStyle = rgba("mid", Math.min(1, a * 1.3));
    x.lineWidth = 3;
    x.beginPath();
    for (let k = -8; k <= 16; k += 8) { x.moveTo(k, 8); x.lineTo(k + 8, 0); }
    x.stroke();
    const pat = c.createPattern(t, "repeat");
    hatchCache.set(key, pat);
    return pat;
  }
  // The five stretches of the axis, each in its region's colour.
  const PARTS = [[-8192, -256, "dark"], [-256, -32, "dm"], [-32, 32, "mid"], [32, 256, "bm"], [256, 8192, "bright"]];
  const paintOf = (c, kind, a) => (kind === "dm" || kind === "bm" ? hatch(c, kind, a) : rgba(kind, a));
  const GRAPHS = new Set(), DEPTHS = new Set();
  readColours();
  window.addEventListener("orc:palette", () => {
    readColours();
    GRAPHS.forEach((g) => g.draw());
    DEPTHS.forEach((d) => d.draw());
    try { stack.sync(); } catch (e) { /* the stack is not made yet */ }
  });
  const TICKS = [-8192, -2048, -256, -32, 0, 32, 256, 2048, 8192];
  const BLEED_MOST = 0.32;   // a bleed of 100 is this much of the half-width either side

  function Graph(host, opts) {
    const o = Object.assign({ editable: true, pins: false, height: 0.46, small: false }, opts || {});
    const wrap = el("div", "orc-graph" + (o.small ? " orc-graph-small" : ""));
    const canvas = el("canvas", "orc-canvas");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", o.label || "An Olfactory Response Curve");
    wrap.appendChild(canvas);
    const lane = o.pins ? el("div", "orc-lane") : null;
    if (lane) wrap.appendChild(lane);
    host.appendChild(wrap);
    if (o.editable) canvas.classList.add("is-drawable");

    const g = {
      wrap, canvas, lane,
      ys: new Float32Array(N),
      pins: [],
      ghosts: [],          // faint curves behind (the layers, behind a mean)
      shades: [],          // [{a, b, strong}]
      tool: "draw",
      onChange: null,
      W: 0, H: 0,
    };
    const ctx = canvas.getContext("2d");
    GRAPHS.add(g);
    let dpr = 1;
    const M = o.small ? { l: 14, r: 14, t: 14, b: 18 } : { l: 58, r: 44, t: 24, b: 42 };
    let cx = 0, hw = 0, top = 0, base = 0;
    const xOfU = (u) => cx + u * hw;
    const uOfX = (x) => (x - cx) / hw;
    const yOfV = (v) => base - (v / 100) * (base - top);
    const vOfY = (y) => ((base - y) / (base - top)) * 100;

    g.resize = function () {
      const w = Math.max(200, wrap.clientWidth || host.clientWidth || 600);
      const h = Math.round(Math.max(o.small ? 90 : 230, Math.min(o.small ? 200 : 420, w * o.height)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = h + "px";
      g.W = w; g.H = h;
      cx = (M.l + (w - M.r)) / 2; hw = (w - M.r - M.l) / 2; top = M.t; base = h - M.b;
      g.draw();
    };

    function frame(c) {
      // the regions, faintly, in their colours: dark, the overlaps, bright
      PARTS.forEach(([a, b, kind]) => {
        c.fillStyle = paintOf(c, kind, 0.06);
        c.fillRect(xOfU(uOf(a)), top, xOfU(uOf(b)) - xOfU(uOf(a)), base - top);
      });
      // the grid, every 10%
      c.strokeStyle = rgba("ink2", 0.12);
      c.lineWidth = 1;
      c.beginPath();
      for (let k = 10; k <= 100; k += 10) { const y = Math.round(yOfV(k)) + 0.5; c.moveTo(xOfU(-1), y); c.lineTo(xOfU(1), y); }
      c.stroke();
      // the axes
      c.strokeStyle = rgba("ink2", 0.7);
      c.beginPath();
      c.moveTo(xOfU(-1), Math.round(base) + 0.5); c.lineTo(xOfU(1), Math.round(base) + 0.5);
      c.moveTo(Math.round(xOfU(-1)) + 0.5, base); c.lineTo(Math.round(xOfU(-1)) + 0.5, top - 6);
      // the ticks, every doubling either side
      for (let k = 0; k <= 13; k++) {
        for (const s of [1, -1]) {
          const x = Math.round(xOfU(uOf(s * Math.pow(2, k)))) + 0.5;
          c.moveTo(x, base); c.lineTo(x, base + 4);
        }
      }
      c.stroke();
      // 0, dotted, up the middle
      c.setLineDash([2, 3]);
      c.beginPath(); c.moveTo(Math.round(cx) + 0.5, base); c.lineTo(Math.round(cx) + 0.5, top - 4); c.stroke();
      c.setLineDash([]);
      // the strip under the axis: the five parts in their colours
      PARTS.forEach(([a, b, kind]) => {
        c.fillStyle = paintOf(c, kind, 0.9);
        c.fillRect(xOfU(uOf(a)), base + 6, xOfU(uOf(b)) - xOfU(uOf(a)), o.small ? 3 : 5);
      });
      if (o.small) return;
      c.fillStyle = rgba("ink", 0.92);
      c.font = "11.5px 'IBM Plex Mono', monospace";
      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      TICKS.forEach((v) => c.fillText(v < 0 ? "−" + -v : String(v), xOfU(uOf(v)), base + 26));
      c.textAlign = "left"; c.fillText("BD", xOfU(1) + 22, base + 26);
      // (nothing written under the axis since 2026-12-14, as on the page's
      // diagrams: the strip says which side is which)
      c.fillStyle = rgba("ink", 0.85);
      c.font = "11px 'IBM Plex Mono', monospace";
      c.textAlign = "right";
      for (let k = 0; k <= 100; k += 20) c.fillText(String(k), xOfU(-1) - 8, yOfV(k) + 4);
      // its name turned up the side, as the page's diagrams have it
      c.save();
      c.translate(xOfU(-1) - 42, (top + base) / 2);
      c.rotate(-Math.PI / 2);
      c.textAlign = "center";
      c.font = "12px 'IBM Plex Sans', sans-serif";
      c.fillText("Intensity %", 0, 0);
      c.restore();
      c.textAlign = "left";
    }

    function curvePath(c, ys, whole) {
      let started = false, any = false;
      c.beginPath();
      for (let i = 0; i < N; i++) {
        const on = whole || ys[i] > 0.05 || (i > 0 && ys[i - 1] > 0.05) || (i < N - 1 && ys[i + 1] > 0.05);
        const x = xOfU(ORC.uAt(i)), y = yOfV(ys[i]);
        if (on) { if (!started) { c.moveTo(x, y); started = true; } else c.lineTo(x, y); any = true; }
        else started = false;
      }
      return any;
    }
    function fillUnder(c, ys, a, b) {
      const ua = uOf(Math.min(a, b)), ub = uOf(Math.max(a, b));
      c.beginPath();
      c.moveTo(xOfU(ua), base);
      c.lineTo(xOfU(ua), yOfV(ORC.at(ys, ua)));
      for (let i = 0; i < N; i++) {
        const u = ORC.uAt(i);
        if (u > ua && u < ub) c.lineTo(xOfU(u), yOfV(ys[i]));
      }
      c.lineTo(xOfU(ub), yOfV(ORC.at(ys, ub)));
      c.lineTo(xOfU(ub), base);
      c.closePath();
      c.fill();
    }

    g.paint = function (c, withNames) {
      frame(c);
      g.ghosts.forEach((gh) => {
        c.strokeStyle = rgba("ink2", 0.38);
        c.lineWidth = 1;
        if (curvePath(c, gh)) c.stroke();
      });
      // the whole area faintly, then what is shaded
      c.fillStyle = rgba("accent", 0.1);
      fillUnder(c, g.ys, -8192, 8192);
      g.shades.forEach((s) => {
        // a shaded area in the colours of the regions it crosses
        const lo = Math.min(s.a, s.b), hi = Math.max(s.a, s.b);
        PARTS.forEach(([a, b, kind]) => {
          const pa = Math.max(lo, a), pb = Math.min(hi, b);
          if (pb <= pa) return;
          c.fillStyle = paintOf(c, kind, s.strong ? 0.62 : 0.26);
          fillUnder(c, g.ys, pa, pb);
        });
        c.strokeStyle = rgba("accent", 1);
        c.setLineDash([4, 3]);
        c.lineWidth = 1;
        c.beginPath();
        [s.a, s.b].forEach((v) => { const x = Math.round(xOfU(uOf(v))) + 0.5; c.moveTo(x, base + 3); c.lineTo(x, top - 2); });
        c.stroke();
        c.setLineDash([]);
      });
      // the pins: each a thin line from the curve down past the axis, its
      // bleed a band under the curve
      g.pins.forEach((p) => {
        const u = uOf(p.bd);
        const w = (p.bleed / 100) * BLEED_MOST;
        if (w > 0.002) {
          c.fillStyle = rgba("note", 0.24);
          fillUnder(c, g.ys, bdOf(Math.max(-1, u - w)), bdOf(Math.min(1, u + w)));
        }
        const x = xOfU(u), y = yOfV(ORC.at(g.ys, u));
        c.strokeStyle = rgba("note", 0.85);
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, g.H); c.stroke();
        c.fillStyle = rgba("note", 1);
        c.beginPath(); c.arc(x, y, 3, 0, Math.PI * 2); c.fill();
      });
      if (withNames) {
        c.fillStyle = rgba("ink", 1);
        c.font = "11px 'IBM Plex Mono', monospace";
        c.textAlign = "center";
        g.pins.forEach((p, i) => c.fillText(p.name || "note", xOfU(uOf(p.bd)), g.H - 4 - (i % 2) * 13));
      }
      // the curve
      c.strokeStyle = o.accent || rgba("curve", 1);
      c.lineWidth = o.small ? 1.4 : 2;
      c.lineJoin = "round";
      if (curvePath(c, g.ys, o.whole)) c.stroke();
    };

    g.draw = function () {
      if (!g.W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, g.W, g.H);
      g.paint(ctx, false);
      if (lane) layLane();
    };

    // ---- THE PINS' LABELS, let down under the graph ----
    function layLane() {
      lane.innerHTML = "";
      const placed = [];
      const CARD = 132;
      [...g.pins].map((p, i) => ({ p, i, x: xOfU(uOf(p.bd)) }))
        .sort((a, b) => a.x - b.x)
        .forEach(({ p, i, x }) => {
          let row = 0;
          while (placed.some((q) => q.row === row && Math.abs(q.x - x) < CARD + 8)) row++;
          placed.push({ x, row });
          const card = el("div", "orc-pin-card");
          const left = Math.max(0, Math.min(g.W - CARD, x - CARD / 2));
          card.style.left = left + "px";
          card.style.top = (12 + row * 86) + "px";
          const stem = el("span", "orc-pin-stem");
          stem.style.left = x + "px";
          stem.style.height = (12 + row * 86) + "px";
          lane.appendChild(stem);
          const w = (p.bleed / 100) * BLEED_MOST;
          const range = w > 0.002
            ? fmtBD(bdOf(Math.max(-1, uOf(p.bd) - w))) + " to " + fmtBD(bdOf(Math.min(1, uOf(p.bd) + w))) + " BD"
            : fmtBD(p.bd) + " BD";
          card.innerHTML =
            '<span class="orc-pin-row"><input class="orc-pin-name" type="text" maxlength="40" aria-label="The note’s name" placeholder="note"><button class="orc-pin-cut" type="button" aria-label="Take this note off">×</button></span>' +
            '<span class="orc-pin-at">' + range + "</span>" +
            '<label class="orc-pin-bleed">bleed<input type="range" min="0" max="100" step="1" aria-label="How far the note bleeds either side"></label>';
          const name = card.querySelector(".orc-pin-name");
          name.value = p.name;
          name.addEventListener("input", () => { p.name = name.value; changed(false); });
          const bleed = card.querySelector('input[type="range"]');
          bleed.value = p.bleed;
          bleed.addEventListener("input", () => {
            p.bleed = +bleed.value;
            const ww = (p.bleed / 100) * BLEED_MOST;
            card.querySelector(".orc-pin-at").textContent = ww > 0.002
              ? fmtBD(bdOf(Math.max(-1, uOf(p.bd) - ww))) + " to " + fmtBD(bdOf(Math.min(1, uOf(p.bd) + ww))) + " BD"
              : fmtBD(p.bd) + " BD";
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, g.W, g.H);
            g.paint(ctx, false);
            changed(false);
          });
          card.querySelector(".orc-pin-cut").addEventListener("click", () => { g.pins.splice(i, 1); g.draw(); changed(true); });
          card.dataset.pin = i;
          lane.appendChild(card);
        });
      const rows = placed.length ? Math.max(...placed.map((q) => q.row)) + 1 : 0;
      lane.style.height = (rows ? 12 + rows * 86 : 0) + "px";
    }

    function changed(redraw) { if (redraw) g.draw(); if (g.onChange) g.onChange(); }
    g.changed = () => changed(false);

    // ---- DRAWING BY HAND ----
    let held = null;
    const where = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const idxOf = (x) => Math.max(0, Math.min(N - 1, Math.round(((uOfX(x) + 1) / 2) * (N - 1))));
    function writeLine(i0, v0, i1, v1) {
      if (i1 < i0) { [i0, i1] = [i1, i0]; [v0, v1] = [v1, v0]; }
      for (let i = i0; i <= i1; i++) {
        const t = i1 === i0 ? 1 : (i - i0) / (i1 - i0);
        g.ys[i] = Math.max(0, Math.min(100, v0 + (v1 - v0) * t));
      }
    }
    function eraseLine(i0, i1) {
      const R = 5;
      for (let i = Math.max(0, Math.min(i0, i1) - R); i <= Math.min(N - 1, Math.max(i0, i1) + R); i++) g.ys[i] = 0;
    }
    if (o.editable) {
      canvas.addEventListener("pointerdown", (e) => {
        if (e.button) return;
        const p = where(e);
        if (p.x < xOfU(-1) - 8 || p.x > xOfU(1) + 8) return;
        e.preventDefault();
        try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* gone */ }
        const i = idxOf(p.x), v = Math.max(0, Math.min(100, vOfY(p.y)));
        if (g.tool === "pin" && o.pins) {
          // on an existing pin, it is moved; anywhere else, a new one is put
          const near = g.pins.findIndex((q) => Math.abs(xOfU(uOf(q.bd)) - p.x) < 9);
          if (near >= 0) held = { pin: g.pins[near] };
          else {
            const pin = { name: "", bd: bdOf(uOfX(Math.max(xOfU(-1), Math.min(xOfU(1), p.x)))), bleed: 0 };
            g.pins.push(pin);
            held = { pin, fresh: true };
          }
          g.draw();
          return;
        }
        held = { i, v };
        if (g.tool === "erase") eraseLine(i, i); else writeLine(i, v, i, v);
        canvas.classList.add("is-held");
        g.draw();
      });
      canvas.addEventListener("pointermove", (e) => {
        if (!held) return;
        const p = where(e);
        if (held.pin) {
          held.pin.bd = bdOf(Math.max(-1, Math.min(1, uOfX(p.x))));
          held.moved = true;
          g.draw();
          return;
        }
        const i = idxOf(p.x), v = Math.max(0, Math.min(100, vOfY(p.y)));
        if (g.tool === "erase") eraseLine(held.i, i); else writeLine(held.i, held.v, i, v);
        held.i = i; held.v = v;
        g.draw();
      });
      const up = () => {
        if (!held) return;
        const was = held;
        held = null;
        canvas.classList.remove("is-held");
        if (was.pin && was.fresh && lane) {
          g.draw();
          const idx = g.pins.indexOf(was.pin);
          const input = lane.querySelector('.orc-pin-card[data-pin="' + idx + '"] .orc-pin-name');
          if (input) input.focus();
        }
        changed(false);
      };
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointercancel", up);
    }

    g.load = function (ys, pins) {
      g.ys = new Float32Array(N);
      if (ys) for (let i = 0; i < N; i++) g.ys[i] = Math.max(0, Math.min(100, +ys[i] || 0));
      g.pins = (pins || []).map((p) => ({ name: p.name || "", bd: +p.bd || 0, bleed: Math.max(0, Math.min(100, +p.bleed || 0)) }));
      g.draw();
      changed(false);
    };
    g.clear = function () { g.ys = new Float32Array(N); g.pins = []; g.shades = []; g.draw(); changed(false); };
    g.png = function (title) {
      const pad = 34;
      const c2 = document.createElement("canvas");
      const s = 2;
      c2.width = g.W * s; c2.height = (g.H + pad + 24) * s;
      const c = c2.getContext("2d");
      c.scale(s, s);
      c.fillStyle = "#0d1016";
      c.fillRect(0, 0, g.W, g.H + pad + 24);
      c.fillStyle = "#dbe1ea";
      c.font = "13px 'IBM Plex Mono', monospace";
      c.textAlign = "left";
      c.fillText(title || "Olfactory Response Curve", 14, 22);
      c.translate(0, pad);
      g.paint(c, true);
      return c2;
    };

    if (window.ResizeObserver) new ResizeObserver(() => { if (wrap.clientWidth && wrap.clientWidth !== g.W) g.resize(); }).observe(wrap);
    window.addEventListener("resize", () => g.resize());
    requestAnimationFrame(() => g.resize());
    return g;
  }

  // ============================================================
  // FILES: an .orc.json is a curve (or a stack of them) that can be
  // opened again; a .csv is a table; a .png is a picture.
  // ============================================================
  const TYPE_ONE = "olfactory-response-curve";
  const TYPE_MANY = "olfactory-response-curves";
  // Each point's BD to six significant figures (2026-12-12): to the
  // thousandth, the three points nearest 0 (±0.00037 BD and 0) were all
  // written as 0, and a curve opened again came back a little wrong at its
  // middle wherever it was steep there.
  const pointsOf = (ys) => Array.from(ys, (v, i) => [+bdOf(ORC.uAt(i)).toPrecision(6), Math.round(v * 100) / 100]);

  /** A curve from points of [BD, Intensity %], put onto the samples. */
  function samplesOf(points) {
    const pts = points
      .map((p) => [uOf(+p[0]), Math.max(0, Math.min(100, +p[1]))])
      .filter((p) => isFinite(p[0]) && isFinite(p[1]))
      .sort((a, b) => a[0] - b[0]);
    const ys = new Float32Array(N);
    if (!pts.length) return ys;
    let k = 0;
    for (let i = 0; i < N; i++) {
      const u = ORC.uAt(i);
      if (u < pts[0][0] || u > pts[pts.length - 1][0]) continue;
      while (k < pts.length - 2 && pts[k + 1][0] < u) k++;
      const a = pts[k], b = pts[Math.min(pts.length - 1, k + 1)];
      const t = b[0] === a[0] ? 0 : (u - a[0]) / (b[0] - a[0]);
      ys[i] = a[1] + (b[1] - a[1]) * Math.max(0, Math.min(1, t));
    }
    return ys;
  }

  function oneFile(label, g) {
    return { type: TYPE_ONE, version: 1, label: label || "", units: { x: "BD", y: "Intensity %" },
      points: pointsOf(g.ys), notes: g.pins.map((p) => ({ name: p.name, bd: Math.round(p.bd * 10) / 10, bleed: p.bleed })) };
  }
  function csvOf(ys) {
    return "BD,Intensity %\n" + pointsOf(ys).map((p) => p[0] + "," + p[1]).join("\n") + "\n";
  }
  function save(name, text, type) {
    const blob = new Blob([text], { type: type });
    const a = el("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    window.setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }
  function savePNG(name, canvas) {
    canvas.toBlob((blob) => {
      if (!blob) return;
      const a = el("a");
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      window.setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    }, "image/png");
  }
  const slug = (s) => (String(s || "curve").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "curve");

  /** What a file holds: { curves: [{label, ys, pins}] } or an error. */
  function readFile(text, name) {
    const t = String(text).trim();
    if (/^[\[{]/.test(t)) {
      let d;
      try { d = JSON.parse(t); } catch (e) { return { error: "That file could not be read: it is not a curve saved from here." }; }
      const curve = (c) => ({ label: c.label || "", ys: c.y ? Float32Array.from(c.y.slice(0, N)) : samplesOf(c.points || []),
        pins: (c.notes || []).map((p) => ({ name: p.name || "", bd: +p.bd || 0, bleed: +p.bleed || 0 })) });
      if (d && d.type === TYPE_MANY && Array.isArray(d.layers)) return { curves: d.layers.map(curve) };
      if (d && (d.type === TYPE_ONE || Array.isArray(d.points) || Array.isArray(d.y))) return { curves: [curve(d)] };
      return { error: "That file could not be read: it is not a curve saved from here." };
    }
    // a table: two numbers to a line, BD and Intensity %
    const rows = t.split(/\r?\n/).map((l) => l.split(/[,;\t]/).map((x) => parseFloat(x.replace(/−/g, "-"))))
      .filter((r) => r.length >= 2 && isFinite(r[0]) && isFinite(r[1]));
    if (rows.length < 2) return { error: "That file could not be read: a table needs two columns, BD and Intensity %." };
    return { curves: [{ label: (name || "").replace(/\.[^.]+$/, ""), ys: samplesOf(rows), pins: [] }] };
  }
  function pickFile(then) {
    const input = el("input");
    input.type = "file";
    input.accept = ".json,.csv,.txt,application/json,text/csv,text/plain";
    input.hidden = true;
    document.body.appendChild(input);
    input.addEventListener("change", () => {
      const f = input.files && input.files[0];
      input.remove();
      if (!f) return;
      f.text().then((text) => then(readFile(text, f.name)));
    });
    input.click();
  }

  // A row of tools: buttons that say what they do when pointed at.
  function toolbar(host, items, line) {
    const bar = el("div", "orc-tools");
    const made = {};
    items.forEach((it) => {
      if (it === "|") { bar.appendChild(el("span", "orc-tools-gap")); return; }
      const b = el("button", "orc-tool" + (it.cls ? " " + it.cls : ""), it.label);
      b.type = "button";
      b.dataset.say = it.say;
      if (it.key) b.dataset.tool = it.key;
      if (it.pressed !== undefined) b.setAttribute("aria-pressed", String(it.pressed));
      b.addEventListener("click", it.act);
      explains(b, line);
      bar.appendChild(b);
      made[it.name || it.key] = b;
    });
    host.appendChild(bar);
    return made;
  }
  function drawingTools(host, g, line, opts) {
    const o = opts || {};
    const pick = (t) => {
      g.tool = t;
      Object.values(made).forEach((b) => { if (b.dataset.tool) b.setAttribute("aria-pressed", String(b.dataset.tool === t)); });
      g.canvas.dataset.tool = t;
    };
    const items = [
      { key: "draw", label: "Draw", pressed: true, act: () => pick("draw"),
        say: "Draw: press on the graph and move to draw the curve. Drawing over a part of it writes over what was there: one height for every point along." },
      { key: "erase", label: "Erase", pressed: false, act: () => pick("erase"),
        say: "Erase: rub out the curve where you press and move, back down to nothing." },
    ];
    if (o.pins) items.push({ key: "pin", label: "Add note", pressed: false, act: () => pick("pin"),
      say: "Add note: press on the graph to put a note there as a pin, then name it under the graph. Press a pin to move it. Each note's bleed widens it from a single line into a range." });
    items.push({ name: "clear", label: "Start over", act: () => { g.clear(); if (o.onClear) o.onClear(); },
      say: "Start over: clear the graph, curve and notes, and begin again." });
    // THE FILES UNDER THE GRAPH (2026-12-14 — the owner: "import and export
    // should be below the graph, not above it"): their own bar, at its right.
    const files = [
      { name: "import", label: "Import", act: () => pickFile((r) => o.onImport(r)),
        say: "Import: open a curve saved from here (an .orc.json file), or a table of two columns, BD and Intensity % (a .csv file)." },
      { name: "json", label: "Export .orc.json", act: () => o.onExport("json"),
        say: "Export .orc.json: save the curve and its notes as a file that can be imported here again later." },
      { name: "csv", label: ".csv", act: () => o.onExport("csv"),
        say: "Export .csv: save the curve as a table, BD against Intensity %, for a spreadsheet." },
      { name: "png", label: ".png", act: () => o.onExport("png"),
        say: "Export .png: save a picture of the graph." },
    ];
    const made = toolbar(host, items, line);
    const fileBar = toolbar(o.filesHost || host, files, line);
    Object.assign(made, fileBar);
    const bars = (o.filesHost || host).querySelectorAll(".orc-tools");
    bars[bars.length - 1].classList.add("orc-files");
    pick("draw");
    return { pick, made };
  }
  function note(host) {
    const p = el("p", "orc-note-line");
    p.setAttribute("aria-live", "polite");
    host.appendChild(p);
    return (text, bad) => { p.textContent = text || ""; p.classList.toggle("is-bad", !!bad); };
  }

  // ============================================================
  // THE AREAS — the eight, a custom stretch, its ratio to one of the eight
  // ============================================================
  function Areas(host, g, line) {
    const box = el("div", "orc-areas");
    box.innerHTML =
      '<h3 class="orc-part-name">The areas under the curve</h3>' +
      '<p class="orc-areas-whole">Draw a curve to measure it.</p>' +
      '<div class="orc-table-wrap"><table class="orc-table"><thead><tr><th scope="col">Region</th><th scope="col">From · to (BD)</th>' +
      '<th scope="col" class="orc-num-col">Area</th><th scope="col" class="orc-num-col">Of the whole</th></tr></thead><tbody></tbody></table></div>' +
      '<p class="orc-areas-tip">Press a region to shade it on the graph. Areas are measured on the graph as it is drawn: across in the steps of the axis (from 0 to 1 BD is one), up in Intensity %.</p>' +
      '<h3 class="orc-part-name">A custom area</h3>' +
      '<div class="orc-custom">' +
        '<label class="calc-field"><span class="calc-field-name">From</span><input class="calc-input orc-from" type="text" inputmode="decimal" placeholder="−8192"><span class="calc-field-unit">BD</span></label>' +
        '<label class="calc-field"><span class="calc-field-name">To</span><input class="calc-input orc-to" type="text" inputmode="decimal" placeholder="8192"><span class="calc-field-unit">BD</span></label>' +
      "</div>" +
      '<p class="calc-result orc-custom-out"></p>' +
      '<label class="orc-ratio"><span>As a ratio of</span><select class="orc-ratio-of"><option value="">— choose one of the eight —</option>' +
        REGIONS.map((r) => '<option value="' + r.key + '">' + r.name + " (" + fmtBD(r.a) + " to " + fmtBD(r.b) + ")</option>").join("") +
      "</select></label>" +
      '<p class="calc-result orc-ratio-out" aria-live="polite"></p>';
    host.appendChild(box);
    const tbody = box.querySelector("tbody");
    const whole = box.querySelector(".orc-areas-whole");
    const from = box.querySelector(".orc-from"), to = box.querySelector(".orc-to");
    const out = box.querySelector(".orc-custom-out");
    const ratioOf = box.querySelector(".orc-ratio-of");
    const ratioOut = box.querySelector(".orc-ratio-out");
    let chosen = null;      // a region's key, or "custom"

    REGIONS.forEach((r) => {
      const tr = el("tr", "orc-region-row");
      tr.dataset.key = r.key;
      tr.tabIndex = 0;
      tr.setAttribute("role", "button");
      tr.innerHTML = "<th scope=\"row\">" + r.name + "</th><td>" + fmtBD(r.a) + " to " + fmtBD(r.b) + '</td><td class="orc-num-col orc-a"></td><td class="orc-num-col orc-p"></td>';
      tr.dataset.say = r.name + ": the area under the curve from " + fmtBD(r.a) + " to " + fmtBD(r.b) + " BD, and that area as a share of the whole. Press it to shade it. " + AREA_SAY;
      explains(tr, line);
      const pick = () => { chosen = chosen === r.key ? null : r.key; shadeChosen(); };
      tr.addEventListener("click", pick);
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
      tbody.appendChild(tr);
    });

    function shadeChosen() {
      tbody.querySelectorAll("tr").forEach((tr) => tr.classList.toggle("is-chosen", tr.dataset.key === chosen));
      g.shades = [];
      if (chosen === "custom") {
        const a = parseBD(from.value), b = parseBD(to.value);
        if (isFinite(a) && isFinite(b) && a !== b) g.shades = [{ a, b, strong: true }];
      } else if (chosen) {
        const r = REGIONS.find((x) => x.key === chosen);
        g.shades = [{ a: r.a, b: r.b, strong: true }];
      }
      g.draw();
    }

    function update() {
      const total = area(g.ys, -8192, 8192);
      const has = total > 0.05;
      whole.textContent = has ? "The whole area under the curve: " + fmt(total) + " square units, 100%." : "Draw a curve to measure it.";
      tbody.querySelectorAll("tr").forEach((tr) => {
        const r = REGIONS.find((x) => x.key === tr.dataset.key);
        const a = area(g.ys, r.a, r.b);
        tr.querySelector(".orc-a").textContent = has ? fmt(a) : "—";
        tr.querySelector(".orc-p").textContent = has ? fmt(100 * a / total) + "%" : "—";
      });
      custom(total);
    }

    function custom(total) {
      const a = parseBD(from.value), b = parseBD(to.value);
      ratioOut.textContent = "";
      ratioOut.classList.remove("is-bad");
      if (!isFinite(a) || !isFinite(b) || a === b) {
        out.textContent = from.value || to.value ? "Give two different numbers of BD, from −8192 to 8192." : "";
        if (chosen === "custom") { chosen = null; shadeChosen(); }
        return;
      }
      const lo = Math.min(a, b), hi = Math.max(a, b);
      const ar = area(g.ys, lo, hi);
      out.innerHTML = "From " + fmtBD(lo) + " to " + fmtBD(hi) + " BD: <span class=\"calc-result-value\">" + fmt(ar) + "</span> square units" +
        (total > 0.05 ? ", <span class=\"calc-result-value\">" + fmt(100 * ar / total) + "%</span> of the whole." : ".");
      chosen = "custom";
      shadeChosen();
      const key = ratioOf.value;
      if (!key) return;
      const r = REGIONS.find((x) => x.key === key);
      if (!inside(lo, hi, r)) {
        ratioOut.textContent = "This cannot be worked out: " + fmtBD(lo) + " to " + fmtBD(hi) + " BD is not inside " +
          r.name.toLowerCase() + ", which runs from " + fmtBD(r.a) + " to " + fmtBD(r.b) + " BD. Choose a stretch inside it, or another region.";
        ratioOut.classList.add("is-bad");
        return;
      }
      const ra = area(g.ys, r.a, r.b);
      ratioOut.innerHTML = ra > 0.05
        ? "Of " + r.name.toLowerCase() + " (" + fmt(ra) + " square units): <span class=\"calc-result-value\">" + fmt(100 * ar / ra) + "%</span>"
        : "There is nothing under the curve in " + r.name.toLowerCase() + " to set it against.";
    }
    [from, to].forEach((i) => i.addEventListener("input", () => update()));
    [from, to, ratioOf].forEach((i) => {
      i.dataset.say = "A custom area: the area under the curve from one BD to the other, as a share of the whole \u2014 and, set against one of the eight regions, as a share of that region, if it lies inside the region\u2019s limits. " + AREA_SAY;
      explains(i, line);
    });
    ratioOf.addEventListener("change", () => update());
    update();
    return { update, box };
  }

  // ============================================================
  // THE SECTIONS
  // ============================================================
  const sections = { draw: null, area: null, mean: null };
  let mode = null;
  const tabs = [...calc.querySelectorAll(".orc-mode-tab")];
  tabs.forEach((t) => {
    explains(t, say);
    t.addEventListener("click", () => choose(t.dataset.mode));
  });
  say.dataset.rest = sayDefault;

  function choose(m) {
    mode = m;
    if (!sections[m]) sections[m] = BUILD[m]();
    tabs.forEach((t) => {
      const on = t.dataset.mode === m;
      t.classList.toggle("chosen", on);
      t.setAttribute("aria-selected", String(on));
    });
    Object.entries(sections).forEach(([k, s]) => { if (s) s.root.hidden = k !== m; });
    sayDefault = tabs.find((t) => t.dataset.mode === m).dataset.say;
    say.dataset.rest = sayDefault;
    say.textContent = sayDefault;
    if (sections[m].resize) sections[m].resize();
    stack.sync();
    window.requestAnimationFrame(reserveAll);
  }

  const BUILD = {
    // ---- 1 · DEFAULT ----
    draw() {
      const root = el("div", "orc-section");
      root.dataset.mode = "draw";
      panels.appendChild(root);
      root.innerHTML = '<label class="orc-label"><span>Name of the curve</span><input class="calc-input orc-title" type="text" maxlength="60" placeholder="a perfume, a note, an accord"></label>';
      const title = root.querySelector(".orc-title");
      const line = el("p", "calc-say orc-tool-say");
      line.dataset.rest = "";
      const tb = el("div");
      root.appendChild(tb);
      root.appendChild(line);
      const g = Graph(root, { pins: true, label: "Your Olfactory Response Curve" });
      const filesHost = el("div");
      root.appendChild(filesHost);
      const tell = note(root);
      drawingTools(tb, g, line, {
        pins: true,
        filesHost,
        onImport: (r) => {
          if (r.error) { tell(r.error, true); return; }
          const c = r.curves.length > 1 ? { label: "the mean of " + r.curves.length + " curves", ys: meanOf(r.curves.map((x) => x.ys)), pins: [] } : r.curves[0];
          g.load(c.ys, c.pins);
          if (c.label) title.value = c.label;
          tell("Opened: " + (c.label || "a curve") + (r.curves.length > 1 ? " (a file of layers, opened as their mean)." : "."));
        },
        onExport: (how) => {
          const name = slug(title.value);
          if (how === "json") save(name + ".orc.json", JSON.stringify(oneFile(title.value, g), null, 1), "application/json");
          else if (how === "csv") save(name + ".csv", csvOf(g.ys), "text/csv");
          else savePNG(name + ".png", g.png(title.value));
        },
      });
      return { root, g, resize: () => g.resize() };
    },

    // ---- 2 · AREA UNDER THE CURVE ----
    area() {
      const root = el("div", "orc-section");
      root.dataset.mode = "area";
      panels.appendChild(root);
      const line = el("p", "calc-say orc-tool-say");
      line.dataset.rest = "";
      const tb = el("div");
      root.appendChild(tb);
      root.appendChild(line);
      const g = Graph(root, { label: "The curve to measure" });
      const filesHost = el("div");
      root.appendChild(filesHost);
      const tell = note(root);
      const areas = Areas(root, g, line);
      g.onChange = () => areas.update();
      drawingTools(tb, g, line, {
        filesHost,
        onClear: () => areas.update(),
        onImport: (r) => {
          if (r.error) { tell(r.error, true); return; }
          const c = r.curves.length > 1 ? { label: "the mean of " + r.curves.length + " curves", ys: meanOf(r.curves.map((x) => x.ys)) } : r.curves[0];
          g.load(c.ys, []);
          tell("Opened: " + (c.label || "a curve") + ".");
        },
        onExport: (how) => {
          if (how === "json") save("measured.orc.json", JSON.stringify(oneFile("", g), null, 1), "application/json");
          else if (how === "csv") save("measured.csv", csvOf(g.ys), "text/csv");
          else savePNG("measured.png", g.png("Olfactory Response Curve"));
        },
      });
      return { root, g, areas, resize: () => g.resize() };
    },

    // ---- 3 · MEAN-CURVE ----
    // Laid out in order since 2026-12-14 (the owner: "make the 3 - mean curve
    // page a little more organized"; "make it so that generate new layer and
    // generate mean curve are both equally important"; "import and export
    // should be below the graph"; "remove the option of add 6 layers of de
    // profundis"): the two things to do side by side, the same size — Add new
    // layer, Generate Mean Curve — and how many layers are kept; the layer
    // being drawn, its tools above it and its files under it; the mean curve
    // and its layers in depth; the layers' files under it; and the area under
    // it, opened and closed with a movement of its own.
    mean() {
      const root = el("div", "orc-section orc-mean");
      root.dataset.mode = "mean";
      panels.appendChild(root);
      root.innerHTML =
        '<p class="orc-mean-how">Draw a layer for each note or accord and label it; keep as many as you like, then generate their mean curve.</p>' +
        '<div class="orc-mean-actions">' +
          '<button class="orc-primary orc-add" type="button" data-say="Add new layer: start a new Olfactory Response Curve for one note or accord. A layer being drawn is kept first.">' +
            '<span class="orc-primary-mark" aria-hidden="true">+</span>Add new layer</button>' +
          '<button class="orc-primary orc-generate" type="button" data-say="' + MEAN_SAY + '">' +
            '<span class="orc-primary-mark" aria-hidden="true">&#8721;</span>Generate Mean Curve</button>' +
        '</div>' +
        '<p class="orc-layers-said" aria-live="polite"></p>' +
        '<div class="orc-editor" hidden>' +
          '<h3 class="orc-part-name orc-step-name">The layer being drawn</h3>' +
          '<div class="orc-editor-tools"></div><p class="calc-say orc-tool-say"></p>' +
          '<div class="orc-editor-graph"></div>' +
          '<div class="orc-editor-files"></div>' +
          '<label class="orc-label orc-layer-label"><span>Label note or accord</span><input class="calc-input orc-layer-name" type="text" maxlength="40" placeholder="e.g. Violets"></label>' +
          '<div class="orc-editor-go">' +
            '<button class="orc-go orc-new" type="button" data-say="New note: keep this layer in the stack on the right and start an empty one for the next note.">New note</button>' +
            '<button class="orc-go orc-done" type="button" data-say="Done: keep this layer in the stack on the right and stop adding layers.">Done</button>' +
          "</div>" +
        "</div>" +
        '<div class="orc-mean-out" hidden>' +
          '<div class="orc-mean-head"><h3 class="orc-part-name orc-step-name">The mean curve</h3>' +
            '<button class="orc-tool orc-explode" type="button" aria-pressed="false" data-say="Show constituent ORCs: take the mean curve apart into the layers it was made from, one behind the other in three dimensions. Scroll on it to go through them.">Show constituent ORCs</button></div>' +
          '<div class="orc-mean-graph"></div>' +
          '<div class="orc-depth" hidden><canvas class="orc-depth-canvas" role="img" aria-label="The layers of the mean curve, one behind the other"></canvas>' +
            '<p class="orc-depth-tip">Scroll on it, or drag, to go through the layers one at a time (on a phone, swipe sideways); the rail on the right says which is in front, and goes to any you press.</p></div>' +
        "</div>" +
        '<div class="orc-tools orc-files orc-mean-files">' +
          '<button class="orc-tool orc-io-in" type="button" data-say="Import: open layers saved from here (an .orc.json file); a single curve is added as one more layer.">Import layers</button>' +
          '<button class="orc-tool orc-io-out" type="button" data-say="Export: save every layer, and the mean at every whole BD, as an .orc.json file that can be imported here again later.">Export .orc.json</button>' +
        "</div>" +
        '<div class="orc-mean-more" hidden>' +
          '<button class="orc-tool orc-reveal" type="button" aria-expanded="false" data-say="Reveal area under the curve math: measure the mean curve as in section 2.">Reveal area under the curve math</button>' +
          '<div class="orc-reveal-box"><div class="orc-reveal-inner"><div class="orc-mean-areas"></div></div></div>' +
        "</div>";
      const line = root.querySelector(".orc-tool-say");
      line.dataset.rest = "";
      const editor = root.querySelector(".orc-editor");
      const nameIn = root.querySelector(".orc-layer-name");
      const said = root.querySelector(".orc-layers-said");
      const gen = root.querySelector(".orc-generate");
      const outBox = root.querySelector(".orc-mean-out");
      const more = root.querySelector(".orc-mean-more");
      const g = Graph(root.querySelector(".orc-editor-graph"), { label: "The layer being drawn" });
      const tell = note(root.querySelector(".orc-editor"));
      let editing = -1;          // which layer is in the editor, or -1 for a new one
      root.querySelectorAll("[data-say]").forEach((b) => explains(b, b.closest(".orc-editor") ? line : say));

      drawingTools(root.querySelector(".orc-editor-tools"), g, line, {
        filesHost: root.querySelector(".orc-editor-files"),
        onImport: (r) => importLayers(r),
        onExport: (how) => {
          const name = slug(nameIn.value || "layer");
          if (how === "json") save(name + ".orc.json", JSON.stringify(oneFile(nameIn.value, g), null, 1), "application/json");
          else if (how === "csv") save(name + ".csv", csvOf(g.ys), "text/csv");
          else savePNG(name + ".png", g.png(nameIn.value || "Layer"));
        },
      });

      function open(i) {
        editing = i;
        const L = i >= 0 ? stack.layers[i] : null;
        g.load(L ? L.ys : null, []);
        nameIn.value = L ? L.label : "";
        editor.hidden = false;
        g.resize();
        nameIn.focus({ preventScroll: true });
        editor.scrollIntoView({ block: "nearest" });
      }
      /** The layer in the editor, kept: in its own place if it was one, at
          the top of the stack if it is new. Nothing kept if nothing drawn. */
      function keep() {
        if (editor.hidden) return true;
        if (empty(g.ys)) {
          if (!nameIn.value.trim()) return true;
          tell("Draw this layer's curve first (or clear its label to leave it).", true);
          return false;
        }
        const L = { label: nameIn.value.trim() || "Layer " + (stack.layers.length + 1), ys: Float32Array.from(g.ys) };
        if (editing >= 0 && stack.layers[editing]) stack.layers[editing] = L; else stack.layers.push(L);
        editing = -1;
        tell("");
        stack.sync();
        counted();
        return true;
      }
      function counted() {
        const n = stack.layers.length;
        said.textContent = n ? n + (n === 1 ? " layer" : " layers") + " kept, in the stack on the right." : "No layers yet.";
        gen.disabled = !n && empty(g.ys);
        root.querySelector(".orc-io-out").disabled = !n;
      }
      function closeEditor() {
        editor.hidden = true;
        editing = -1;
        g.clear();
        nameIn.value = "";
      }
      root.querySelector(".orc-add").addEventListener("click", () => { if (keep()) open(-1); });
      root.querySelector(".orc-new").addEventListener("click", () => { if (keep()) open(-1); });
      root.querySelector(".orc-done").addEventListener("click", () => { if (keep()) closeEditor(); });
      g.onChange = () => counted();

      // ---- the mean ----
      const meanG = Graph(root.querySelector(".orc-mean-graph"), { editable: false, whole: true, label: "The mean curve, worked out at every whole BD from −8192 to 8192" });
      meanG.wrap.dataset.say = MEAN_SAY;
      explains(meanG.wrap, say);
      let mean = null;
      gen.addEventListener("click", () => {
        if (!editor.hidden && !empty(g.ys) && !keep()) return;
        if (!editor.hidden) closeEditor();
        const layers = stack.layers.map((l) => l.ys);
        if (!layers.length) { said.textContent = "Add a layer first."; return; }
        mean = meanOf(layers);
        meanG.ghosts = layers;
        meanG.load(mean, []);
        outBox.hidden = false;
        more.hidden = false;
        meanG.resize();
        if (areasOpen) meanAreas.update();
        if (!depthBox.hidden) depth.build(stack.layers, mean);
        outBox.scrollIntoView({ block: "start", behavior: REDUCE ? "auto" : "smooth" });
      });

      // ---- the area under the mean, opened and shut with a movement ----
      const areaHost = root.querySelector(".orc-mean-areas");
      const revealBox = root.querySelector(".orc-reveal-box");
      const meanAreas = Areas(areaHost, meanG, line);
      let areasOpen = false;
      const reveal = root.querySelector(".orc-reveal");
      reveal.addEventListener("click", () => {
        areasOpen = !areasOpen;
        reveal.setAttribute("aria-expanded", String(areasOpen));
        reveal.textContent = areasOpen ? "Hide the area under the curve math" : "Reveal area under the curve math";
        if (areasOpen) meanAreas.update();
        revealBox.classList.toggle("is-open", areasOpen);
      });

      // ---- the constituent ORCs, in depth ----
      const depthBox = root.querySelector(".orc-depth");
      const depth = Depth(depthBox.querySelector("canvas"));
      const explode = root.querySelector(".orc-explode");
      explode.addEventListener("click", () => {
        const on = depthBox.hidden;
        depthBox.hidden = !on;
        explode.setAttribute("aria-pressed", String(on));
        explode.textContent = on ? "Fold them back into the mean" : "Show constituent ORCs";
        root.querySelector(".orc-mean-graph").hidden = on;
        if (on) depth.build(stack.layers, mean); else { depth.stop(); meanG.resize(); }
      });

      // ---- files ----
      function importLayers(r) {
        if (r.error) { said.textContent = r.error; return; }
        if (!keep()) return;
        r.curves.forEach((c) => stack.layers.push({ label: c.label || "Layer " + (stack.layers.length + 1), ys: Float32Array.from(c.ys) }));
        stack.sync();
        counted();
        said.textContent = r.curves.length + (r.curves.length === 1 ? " layer" : " layers") + " opened, in the stack on the right.";
      }
      root.querySelector(".orc-io-in").addEventListener("click", () => pickFile(importLayers));
      root.querySelector(".orc-io-out").addEventListener("click", () => {
        const ls = stack.layers.map((l) => l.ys);
        const every = ls.length ? meanEvery(ls) : null;
        const data = { type: TYPE_MANY, version: 1, units: { x: "BD", y: "Intensity %" },
          layers: stack.layers.map((l) => ({ label: l.label, points: pointsOf(l.ys) })),
          mean: ls.length ? pointsOf(meanOf(ls)) : [],
          // the mean at every whole BD, from −8192 to 8192: ai[0] is −8192
          meanEveryBD: every ? { from: -ORC.MAX, to: ORC.MAX, step: 1, ai: Array.from(every, (v) => Math.round(v * 1000) / 1000) } : null };
        save("mean-curve.orc.json", JSON.stringify(data), "application/json");
      });

      counted();
      stack.onEdit = (i) => { if (!keep()) return; open(i); };
      stack.onChange = () => counted();
      return {
        root, g, meanG, depth, open, keep,
        get mean() { return mean; },
        // for the tests: what the page's own example used to load
        loadExample: () => {
          const data = examples();
          if (!data) return 0;
          data.layers.forEach((l) => stack.layers.push({ label: l.label, ys: Float32Array.from(l.y) }));
          stack.sync();
          counted();
          return data.layers.length;
        },
        resize: () => { g.resize(); meanG.resize(); if (!depthBox.hidden) depth.size(); },
      };
    },
  };

  function examples() {
    const s = document.getElementById("orc-examples");
    if (!s) return null;
    try { return JSON.parse(s.textContent); } catch (e) { return null; }
  }

  // ============================================================
  // THE STACK OF PAPERS — the layers kept, at the right of the window, and
  // the windows they are pulled out into.
  // ============================================================
  const windows = [];
  const stack = (function () {
    const box = el("aside", "orc-stack");
    box.hidden = true;
    box.setAttribute("aria-label", "The layers kept");
    box.innerHTML = '<p class="orc-stack-name">Layers</p><ol class="orc-stack-list"></ol>';
    document.body.appendChild(box);
    const list = box.querySelector(".orc-stack-list");
    const s = { layers: [], onEdit: null, onChange: null };
    s.sync = function () {
      const shown = !calc.hidden && mode === "mean" && s.layers.length > 0;
      box.hidden = !shown;
      list.innerHTML = "";
      s.layers.forEach((L, i) => {
        const li = el("li", "orc-paper-item");
        li.style.setProperty("--i", i);
        li.style.setProperty("--n", s.layers.length);
        const b = el("button", "orc-paper");
        b.type = "button";
        b.setAttribute("aria-label", "Open the layer " + L.label);
        b.innerHTML = '<canvas class="orc-paper-canvas" width="180" height="70" aria-hidden="true"></canvas><span class="orc-paper-label"></span>';
        b.querySelector(".orc-paper-label").textContent = L.label;
        thumb(b.querySelector("canvas"), L.ys);
        b.addEventListener("click", () => openWindow(i));
        li.appendChild(b);
        list.appendChild(li);
      });
      box.style.setProperty("--n", s.layers.length);
      if (s.onChange) s.onChange();
      windows.slice().forEach((w) => { if (!s.layers.includes(w.layer)) w.close(); else w.refresh(); });
    };
    return s;
  })();

  function thumb(canvas, ys) {
    const c = canvas.getContext("2d");
    const W = canvas.width, H = canvas.height;
    c.clearRect(0, 0, W, H);
    c.strokeStyle = rgba("ink2", 0.5);
    c.beginPath(); c.moveTo(6, H - 8.5); c.lineTo(W - 6, H - 8.5); c.moveTo(W / 2 + 0.5, H - 8); c.lineTo(W / 2 + 0.5, 6); c.stroke();
    PARTS.forEach(([a, b, kind]) => {
      c.fillStyle = paintOf(c, kind, 0.85);
      c.fillRect(6 + (uOf(a) + 1) / 2 * (W - 12), H - 6, (uOf(b) - uOf(a)) / 2 * (W - 12), 2.5);
    });
    c.strokeStyle = rgba("curve", 1);
    c.lineWidth = 1.5;
    c.beginPath();
    for (let i = 0; i < N; i++) {
      const x = 6 + (i / (N - 1)) * (W - 12), y = H - 8 - (ys[i] / 100) * (H - 16);
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    }
    c.stroke();
  }

  // A layer pulled out of the stack into a window of its own, dragged by
  // its bar, as a plugin's window is in FL Studio.
  function openWindow(i) {
    const L = stack.layers[i];
    const have = windows.find((w) => w.layer === L);
    if (have) { have.raise(); return; }
    const w = el("div", "orc-window");
    w.setAttribute("role", "dialog");
    w.setAttribute("aria-label", "The layer " + L.label);
    w.innerHTML =
      '<div class="orc-window-bar"><span class="orc-window-grip" aria-hidden="true"></span><span class="orc-window-name"></span>' +
        '<button class="orc-window-x" type="button" aria-label="Close">×</button></div>' +
      '<div class="orc-window-body"></div>' +
      '<div class="orc-window-go"><button class="orc-tool orc-window-edit" type="button">Edit</button>' +
        '<button class="orc-tool orc-window-cut" type="button">Remove from the stack</button></div>';
    document.body.appendChild(w);
    const n = windows.length;
    const left = Math.max(10, Math.min(window.innerWidth - 470, window.innerWidth / 2 - 220 + n * 26));
    const topY = Math.max(60, Math.min(window.innerHeight - 320, window.innerHeight / 2 - 160 + n * 26));
    w.style.left = left + "px";
    w.style.top = topY + "px";
    const gw = Graph(w.querySelector(".orc-window-body"), { editable: false, label: "The layer " + L.label, height: 0.5 });
    const W = {
      layer: L, el: w,
      refresh() { w.querySelector(".orc-window-name").textContent = L.label; gw.load(L.ys, []); },
      raise() { windows.splice(windows.indexOf(W), 1); windows.push(W); windows.forEach((x, k) => { x.el.style.zIndex = 70 + k; }); },
      close() { windows.splice(windows.indexOf(W), 1); w.remove(); },
    };
    windows.push(W);
    W.raise();
    W.refresh();
    w.addEventListener("pointerdown", () => W.raise());
    w.querySelector(".orc-window-x").addEventListener("click", () => W.close());
    w.querySelector(".orc-window-edit").addEventListener("click", () => {
      const at = stack.layers.indexOf(L);
      W.close();
      if (stack.onEdit) stack.onEdit(at);
    });
    w.querySelector(".orc-window-cut").addEventListener("click", () => {
      const at = stack.layers.indexOf(L);
      if (at >= 0) stack.layers.splice(at, 1);
      W.close();
      stack.sync();
    });
    // dragging by the bar
    const bar = w.querySelector(".orc-window-bar");
    let drag = null;
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      drag = { x: e.clientX - w.offsetLeft, y: e.clientY - w.offsetTop };
      try { bar.setPointerCapture(e.pointerId); } catch (err) { /* gone */ }
      e.preventDefault();
    });
    bar.addEventListener("pointermove", (e) => {
      if (!drag) return;
      w.style.left = Math.max(-w.offsetWidth + 80, Math.min(window.innerWidth - 80, e.clientX - drag.x)) + "px";
      w.style.top = Math.max(0, Math.min(window.innerHeight - 40, e.clientY - drag.y)) + "px";
    });
    const drop = () => { drag = null; };
    bar.addEventListener("pointerup", drop);
    bar.addEventListener("pointercancel", drop);
    requestAnimationFrame(() => { gw.resize(); w.classList.add("is-open"); });
    w.querySelector(".orc-window-x").focus({ preventScroll: true });
    return W;
  }

  // ============================================================
  // THE CONSTITUENT ORCs, IN DEPTH — the mean curve taken apart into its
  // layers, one behind the other along a Z axis, in perspective. Plain
  // canvas: no library needed for a few curves.
  //
  // Since 2026-12-12 (the owner: "make sure that the graphs are shown with
  // the increments (at least somewhat). also fix the scrolling mechanism,
  // and add a scrolling indicator on the right"):
  //   * EVERY LAYER ON ITS OWN AXIS: a tick at every doubling of the BD, the
  //     strip of the three regions under it, the Intensity % going up its left
  //     edge, and the one in front numbered (BD along, Intensity % up);
  //   * IT GOES A LAYER AT A TIME: the wheel or a trackpad carries it
  //     smoothly and it settles on the nearest layer once let go (SNAP_MS);
  //     at the first or the last, the page scrolls on; a mouse drags it up
  //     and down, a finger sideways (so the page still scrolls under a
  //     finger going up and down); the arrow keys step;
  //   * THE RAIL on its right: a mark for every layer, named, the one in
  //     front lit and a bar showing where you are, each pressed to go to it.
  // ============================================================
  function Depth(canvas) {
    const box = canvas.parentElement;
    const c = canvas.getContext("2d");
    let layers = [], mean = null, W = 0, H = 0, dpr = 1;
    let at = 0, goal = 0, open = 0, t0 = 0, raf = 0, snapT = 0, lastNames = 0, lastBoxes = [];
    const GAP = 0.9;            // between two layers, in the width of half a curve
    const SNAP_MS = 170;        // after the wheel stops, it settles on a layer
    const WHEEL_PER = 140;      // px of wheel to go one layer
    // the rail
    const rail = el("nav", "orc-depth-rail");
    rail.setAttribute("aria-label", "The layers, front to back");
    rail.innerHTML = '<span class="orc-depth-bar" aria-hidden="true"><span class="orc-depth-thumb"></span></span><ol class="orc-depth-marks"></ol><p class="orc-depth-count" aria-live="polite"></p>';
    canvas.after(rail);
    const marks = rail.querySelector(".orc-depth-marks");
    const thumbEl = rail.querySelector(".orc-depth-thumb");
    const count = rail.querySelector(".orc-depth-count");

    function size() {
      W = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
      H = Math.round(Math.max(320, Math.min(540, W * 0.66)));
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.height = H + "px";
      draw();
    }
    // A point in the world — x across (−1 to 1), y up (0 to 1), z back from
    // the layer in front — seen from in front, a little to the right and
    // above.
    const YAW = 0.42, PITCH = 0.3, DIST = 3.1;
    function project(x, y, z) {
      const zz = z;
      const cy = Math.cos(YAW), sy = Math.sin(YAW), cp = Math.cos(PITCH), sp = Math.sin(PITCH);
      const X1 = x * cy + zz * sy, Z1 = -x * sy + zz * cy;
      const Y2 = y * cp + Z1 * sp, Z2 = -y * sp + Z1 * cp;
      const Zc = Z2 + DIST;
      const f = Math.min(W * 1.05, H * 1.8) * 0.6 / Math.max(0.45, Zc);
      return [W * 0.4 + X1 * f, H * 0.84 - Y2 * f, Zc];
    }
    const line = (p, q) => { c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); };
    function draw() {
      if (!W) return;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const L = layers.length;
      if (!L) return;
      const k = REDUCE ? 1 : open;
      const ease = k < 1 ? k * k * (3 - 2 * k) : 1;
      // the Z axis, along the left foot of the layers
      const zOf = (i) => (i - at) * GAP * ease;
      const a = project(-1, 0, Math.max(-0.4, zOf(0) - 0.3)), b = project(-1, 0, zOf(L - 1) + 0.5);
      c.strokeStyle = rgba("ink2", 0.45);
      c.lineWidth = 1;
      c.beginPath(); line(a, b); c.stroke();
      c.fillStyle = rgba("ink2", 0.8);
      c.font = "11px 'IBM Plex Mono', monospace";
      c.textAlign = "left";
      c.fillText("Z", b[0] - 4, b[1] - 8);
      // back to front
      const names = [];
      const order = layers.map((l, i) => i).sort((p, q) => q - p);
      order.forEach((i) => {
        const z = zOf(i);
        if (z < -GAP * 0.95) return;                     // gone past the front
        const fade = z < 0 ? Math.max(0, 1 + z / (GAP * 0.95)) : 1;
        const near = Math.max(0, 1 - Math.abs(z) / (GAP * 1.2));
        const far = Math.max(0.25, 1 - Math.max(0, z) / (GAP * (L + 1)));
        const ink = fade * far;
        const ys = layers[i].ys;
        const f0 = project(-1, 0, z), f1 = project(1, 0, z);
        // its floor, its ticks at every doubling, and the regions' strip
        c.strokeStyle = rgba("ink2", (0.35 + 0.45 * near) * ink);
        c.lineWidth = 1;
        c.beginPath();
        line(f0, f1);
        const yTop = project(-1, 1, z);
        line(f0, yTop);
        for (let kk = 0; kk <= 13; kk++) {
          for (const sg of [1, -1]) {
            const u = uOf(sg * Math.pow(2, kk));
            line(project(u, 0, z), project(u, -0.035, z));
          }
        }
        for (let v = 0.2; v <= 1.001; v += 0.2) line(project(-1, v, z), project(-1.03, v, z));
        c.stroke();
        PARTS.forEach(([pa, pb, kind]) => {
          const p0 = project(uOf(pa), -0.05, z), p1 = project(uOf(pb), -0.05, z), p2 = project(uOf(pb), -0.075, z), p3 = project(uOf(pa), -0.075, z);
          c.fillStyle = paintOf(c, kind, 0.85 * ink);
          c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.closePath(); c.fill();
        });
        // the one in front, numbered
        if (near > 0.55) {
          c.globalAlpha = Math.min(1, (near - 0.55) / 0.35) * fade;
          c.fillStyle = rgba("ink", 0.9);
          c.font = "11px 'IBM Plex Mono', monospace";
          c.textAlign = "center";
          [-8192, -256, 0, 256, 8192].forEach((v) => {
            const p = project(uOf(v), -0.16, z);
            c.fillText(v < 0 ? "−" + -v : String(v), p[0], p[1]);
          });
          c.textAlign = "right";
          [0, 50, 100].forEach((v) => { const p = project(-1.06, v / 100, z); c.fillText(String(v), p[0], p[1] + 4); });
          const lab = project(-1.06, 1.12, z);
          c.fillText("Intensity %", lab[0], lab[1]);
          c.globalAlpha = 1;
        }
        // the curve, filled
        c.beginPath();
        c.moveTo(f0[0], f0[1]);
        for (let j = 0; j < N; j += 2) {
          const p = project(ORC.uAt(j), ys[j] / 100, z);
          c.lineTo(p[0], p[1]);
        }
        c.lineTo(f1[0], f1[1]);
        c.closePath();
        c.fillStyle = rgba("accent", (0.07 + 0.18 * near) * ink);
        c.fill();
        c.beginPath();
        for (let j = 0; j < N; j += 2) {
          const p = project(ORC.uAt(j), ys[j] / 100, z);
          if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
        }
        c.strokeStyle = rgba("curve", (0.4 + 0.6 * near) * ink);
        c.lineWidth = 1 + 1.2 * near;
        c.stroke();
        // its name, on the right of it — written once every layer is drawn
        names.push({ i: i, z: z, x: f1[0] + 12, y: f1[1] + 4, near: near, ink: ink });
      });
      // THE NAMES, NEVER ONE OVER ANOTHER (2026-12-14 — the owner: "make sure
      // the names of the notes dont blend together when there is many of
      // them"): placed from the front back, a name that would touch one
      // already placed is left out — the rail on the right names them all.
      const placed = [];
      names.sort((p, q) => Math.abs(p.z) - Math.abs(q.z)).forEach((nm) => {
        const font = (nm.near > 0.5 ? "600 " : "") + (12 + Math.round(nm.near * 2)) + "px 'IBM Plex Sans', sans-serif";
        c.font = font;
        const w = c.measureText(layers[nm.i].label).width, h = 14;
        const box = { l: nm.x - 3, r: nm.x + w + 3, t: nm.y - h, b: nm.y + 4 };
        if (box.r > W - 2) return;
        if (placed.some((q) => box.l < q.r && box.r > q.l && box.t < q.b && box.b > q.t)) return;
        placed.push(box);
        c.fillStyle = rgba(nm.near > 0.5 ? "ink" : "ink2", (0.5 + 0.5 * nm.near) * nm.ink);
        c.textAlign = "left";
        c.fillText(layers[nm.i].label, nm.x, nm.y);
      });
      lastNames = placed.length;
      lastBoxes = placed;
      // the mean, in front of them all, fading as they come apart
      if (mean && ease < 1) {
        c.beginPath();
        for (let j = 0; j < N; j += 2) {
          const p = project(ORC.uAt(j), mean[j] / 100, zOf(0) - 0.001);
          if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]);
        }
        c.strokeStyle = rgba("ink", 1 - ease);
        c.lineWidth = 2;
        c.stroke();
      }
      c.textAlign = "left";
      placeRail();
    }
    function laidRail() {
      marks.innerHTML = "";
      layers.forEach((L, i) => {
        const li = el("li");
        const b = el("button", "orc-depth-mark");
        b.type = "button";
        b.textContent = L.label;
        b.title = L.label;
        b.addEventListener("click", () => { goal = i; go(); });
        li.appendChild(b);
        marks.appendChild(li);
      });
      thumbEl.style.height = (100 / Math.max(1, layers.length)) + "%";
    }
    let shown = -1;
    function placeRail() {
      const L = layers.length;
      if (!L) return;
      thumbEl.style.top = (L > 1 ? (at / (L - 1)) * (100 - 100 / L) : 0) + "%";
      const i = Math.max(0, Math.min(L - 1, Math.round(at)));
      if (i !== shown) {
        shown = i;
        marks.querySelectorAll(".orc-depth-mark").forEach((b, k) => b.classList.toggle("is-front", k === i));
        count.textContent = (i + 1) + " / " + L + " · " + layers[i].label;
      }
    }
    function tick(now) {
      raf = 0;
      if (!t0) t0 = now;
      open = REDUCE ? 1 : Math.min(1, (now - t0) / 1100);
      at = REDUCE ? goal : at + (goal - at) * 0.18;
      if (Math.abs(goal - at) < 0.001) at = goal;
      draw();
      if (open < 1 || at !== goal) raf = requestAnimationFrame(tick);
    }
    function go() { if (!raf) raf = requestAnimationFrame(tick); }
    const most = () => Math.max(0, layers.length - 1);
    const settle = () => { goal = Math.max(0, Math.min(most(), Math.round(goal))); go(); };
    canvas.addEventListener("wheel", (e) => {
      const dy = (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1) * (Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX);
      const next = Math.max(0, Math.min(most(), goal + dy / WHEEL_PER));
      // at the first or the last layer, going further, the page scrolls on
      if (Math.abs(next - goal) < 1e-6 && (goal <= 0 || goal >= most())) return;
      e.preventDefault();
      goal = next;
      go();
      window.clearTimeout(snapT);
      snapT = window.setTimeout(settle, SNAP_MS);
    }, { passive: false });
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, g: goal, touch: e.pointerType === "touch" };
      if (!drag.touch) { try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* gone */ } }
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const d = drag.touch ? (drag.x - e.clientX) : (drag.y - e.clientY);
      goal = Math.max(0, Math.min(most(), drag.g + d / 90));
      go();
    });
    const up = () => { if (drag) { drag = null; settle(); } };
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.tabIndex = 0;
    canvas.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { goal = Math.min(most(), Math.round(goal) + 1); go(); e.preventDefault(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { goal = Math.max(0, Math.round(goal) - 1); go(); e.preventDefault(); }
      if (e.key === "Home") { goal = 0; go(); e.preventDefault(); }
      if (e.key === "End") { goal = most(); go(); e.preventDefault(); }
    });
    const d = {
      build(ls, m) { layers = ls.slice(); mean = m; at = goal = 0; open = 0; t0 = 0; shown = -1; laidRail(); size(); go(); },
      stop() { if (raf) cancelAnimationFrame(raf); raf = 0; },
      size,
      draw,
      go: (i) => { goal = Math.max(0, Math.min(most(), i)); go(); },
      get at() { return at; },
      get count() { return layers.length; },
      get named() { return lastNames; },
      get nameBoxes() { return lastBoxes.map((b) => ({ l: b.l, r: b.r, t: b.t, b: b.b })); },
    };
    DEPTHS.add(d);
    return d;
  }

  // For the tests: the sections as they stand.
  window.OrcCalc = {
    open: enterCalc,
    choose,
    section: (m) => sections[m],
    stack: () => stack.layers,
    loadExample: () => { if (!sections.mean) choose("mean"); return sections.mean.loadExample(); },
    addLayer: (label, ys) => { stack.layers.push({ label: label, ys: Float32Array.from(ys) }); stack.sync(); if (stack.onChange) stack.onChange(); return stack.layers.length; },
    windows: () => windows.length,
    read: readFile,
  };

  if (window.location.hash === "#calculator") enterCalc();
  // A link to #calculator followed from this same page opens it too.
  window.addEventListener("hashchange", () => { if (window.location.hash === "#calculator") enterCalc(); });
})();
