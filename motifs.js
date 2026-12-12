// ============================================================
// THE MOTIFS — what comes up over the Houses view while you rest
// on a house (scent-descriptions/index.html)
//
// The owner, 2026-09-23: "whenever you hover one of them, motifs from
// that page start occuring and appearing on the SD Houses page, while
// everything else kinda blurs out, and when you unhover, the motifs
// fade gradually, they dont disappear."
//
// So each house has a small set of things of its own, taken from its
// own page — Pineward's trees and needles, ADAR's black holes and dust,
// Almost Human's clouded figures glitching into being and its rain,
// Ataraxia's bands of particles running as waves and shaking the air
// round them, Grande's particles rising and bursting, Les Abstraits'
// old armoire drawn in lines with irises at its feet and a drip
// filling a beaker, Tale's doodles, Tombstone's roots and flowers, and
// Qimu & Musicians' music — real music, silent — written out on short
// staves and loose on the page; Om Parfums' grand figure merging out of
// its pieces, its rings merging into one and throwing sparks, and โอม
// tracing itself in; Outsider Parfums' door, ajar, with its light coming
// through; Lost Tribe's flock, falling leaves and rising pollen;
// Apoteker Tepe's hill in pieces; and Prin Lomros' jungle — vines let
// down, fiddleheads unrolling, spores.
//
// THEY GATHER RATHER THAN APPEAR. Nothing is there the moment a house
// is rested on: things are born one at a time and each comes up over
// its own second or so, so the page fills rather than switches.
// THEY FADE RATHER THAN VANISH. Leaving a house stops anything new
// being born and lets everything already there fade out over
// `FADE_OUT_MS` — each from wherever it had got to.
//
// contact-sheet.js decides WHEN (after the pointer has rested) and
// WHICH (the frame's `data-motif`); this file only draws. It keeps
// clear of the house being rested on, so its picture is never drawn
// over.
//
// window.HouseMotifs = { start(key, frame, around), stop(now), census(), music() } — `around`
// is the boxes of the houses on the page, which writing is kept off.
// ============================================================
(function () {
  const stage = document.querySelector(".sheet-stage");
  if (!stage) return;

  const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ============================================================
  // TUNING
  // ============================================================
  const FADE_IN_MS = 900;      // how long one thing takes to come up
  const FADE_OUT_MS = 1700;    // how long everything takes to go, on leaving
  const CLEAR = 26;            // how far everything keeps off the house itself

  // The house's own colours, where it has any. Pineward's pair is the
  // one pineward.js and the stylesheet keep; Tale's are its labels'.
  const INK = "23, 23, 15";
  const PINE_GREEN = "26, 74, 44";
  const PINE_BARK = "74, 52, 34";
  const TALE_GREEN = "207, 227, 194";
  const TALE_PEACH = "246, 201, 168";
  const PETAL = "155, 43, 43";
  const QIMU_BLUE = "44, 62, 99";

  const canvas = document.createElement("canvas");
  canvas.className = "sheet-motifs";
  canvas.setAttribute("aria-hidden", "true");
  stage.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  // WHERE THE HAND IS, on the motifs' own canvas (2026-10-11, later), for
  // the one motif that answers it: Lost Tribe's flock scatters from it, as
  // the flock on the house's own page does. Off the window, nowhere.
  const hand = { x: -99999, y: -99999 };
  const handAt = (e) => {
    const r = canvas.getBoundingClientRect();
    hand.x = (e.clientX - r.left) / SMALL;
    hand.y = (e.clientY - r.top) / SMALL;
  };
  window.addEventListener("pointermove", handAt, { passive: true });
  window.addEventListener("pointerdown", handAt, { passive: true });
  document.addEventListener("pointerleave", () => { hand.x = -99999; hand.y = -99999; });

  // ON A PHONE EVERYTHING HERE IS DRAWN SMALLER (2026-10-12 — "less
  // cluttered ... i want the effects to be smaller ... make all the
  // pqrticles smaller on the page"): every motif is laid out on a window
  // 1 / MOTIF_SMALL as large as the phone's and drawn down to fit it, so a
  // tree, a speck, a stave, a door and the gap between them all come out
  // MOTIF_SMALL of their size, and as many of each stand at once on a
  // window with more room round them. `W` and `H` are that larger window;
  // what comes in from the page (the hand, the house, the way round) is
  // divided by SMALL, and what goes out (ADAR's field, the tests' readings)
  // multiplied by it. Below 700px only: on a wider window SMALL is 1.
  const MOTIF_SMALL = 0.6;
  // AND FEWER of whatever comes in swarms (ten or more at once — needles,
  // dust, rain, specks, petals, pollen): three fifths as many on a phone.
  const FEWER_PHONE = 0.6;
  let SMALL = 1, PHONE = false;
  // Nothing is placed in the band across the top where the Menu, the
  // two buttons and the search stand — only things that fall in from
  // above the window (which say so with a fromY below nought) start there.
  const CHROME_PX = 64;
  let CHROME = CHROME_PX;
  let W = 0, H = 0;
  function size() {
    PHONE = window.innerWidth < 700;
    SMALL = PHONE ? MOTIF_SMALL : 1;
    CHROME = CHROME_PX / SMALL;
    // A little over half the fill below 700px, as every canvas on the
    // site draws there.
    const ratio = Math.min(window.devicePixelRatio || 1, PHONE ? 1.5 : 2);
    W = window.innerWidth / SMALL;
    H = window.innerHeight / SMALL;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    ctx.setTransform(ratio * SMALL, 0, 0, ratio * SMALL, 0, 0);
  }
  size();
  window.addEventListener("resize", size);

  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

  // The house being rested on, as a box on the window, grown by CLEAR.
  let avoid = null;
  function clearOf(x, y, r) {
    if (!avoid) return true;
    return x + r < avoid.left || x - r > avoid.right || y + r < avoid.top || y - r > avoid.bottom;
  }
  /** A point on the window that is not on the house, tried a few times. */
  function spot(r, fromY, toY) {
    for (let i = 0; i < 12; i++) {
      const low = fromY == null ? CHROME + r : fromY < 0 ? fromY : Math.max(fromY, CHROME + r);
      const x = rand(0, W), y = rand(low, toY == null ? H : toY);
      if (clearOf(x, y, r)) return { x, y };
    }
    return null;
  }

  // ============================================================
  // THE HOUSES
  // Each is a list of kinds; a kind is how often one is born, how many
  // may stand at once, and how to make one. A thing made is an object
  // with a `life` in ms (or none, to live until the house is left) and a
  // `draw(ctx, age, alpha)`.
  // ============================================================

  // ---------- PINEWARD: trees growing, needles falling ----------
  function tree() {
    const h = rand(70, 170);
    const at = spot(h * 0.4, H * 0.3, H + h * 0.2);
    if (!at) return null;
    const tiers = Math.round(h / 9);
    const lean = rand(-0.05, 0.05);
    const needles = [];
    for (let t = 0; t < tiers; t++) {
      const up = (t + 1) / (tiers + 1);
      const reach = (1 - up) * h * 0.36 + 5;
      [-1, 1].forEach((side) => {
        const n = Math.round(reach / 3);
        for (let k = 1; k <= n; k++) needles.push({ t, side, k: k / n, reach, up, j: rand(-1.4, 1.4) });
      });
    }
    return {
      life: rand(5200, 8200),
      draw(c, age, a) {
        const grow = ease(age / 1900);
        const x0 = at.x, y0 = at.y;
        c.strokeStyle = "rgba(" + PINE_BARK + "," + (0.55 * a) + ")";
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(x0, y0);
        c.lineTo(x0 + lean * h * grow, y0 - h * grow);
        c.stroke();
        needles.forEach((nd) => {
          if (nd.up > grow) return;
          const bx = x0 + lean * h * nd.up, by = y0 - h * nd.up;
          const px = bx + nd.side * nd.reach * nd.k;
          const py = by + nd.reach * nd.k * 0.42 + nd.j;
          const mix = nd.k;
          c.fillStyle = "rgba(" + (mix > 0.3 ? PINE_GREEN : PINE_BARK) + "," + (0.85 * a) + ")";
          c.fillRect(px - 1.1, py - 1.1, 2.2, 2.2);
        });
      },
    };
  }
  function needle() {
    const at = spot(4, -20, H * 0.7);
    if (!at) return null;
    const turn = rand(-0.002, 0.002), drift = rand(-0.012, 0.012), fall = rand(0.018, 0.04);
    let angle = rand(0, Math.PI);
    return {
      life: rand(4000, 7000),
      draw(c, age, a) {
        const x = at.x + drift * age + Math.sin(age / 600) * 6, y = at.y + fall * age;
        angle += turn * 16;
        c.strokeStyle = "rgba(" + PINE_GREEN + "," + (0.6 * a) + ")";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(x - Math.cos(angle) * 5, y - Math.sin(angle) * 5);
        c.lineTo(x + Math.cos(angle) * 5, y + Math.sin(angle) * 5);
        c.stroke();
      },
    };
  }

  // ---------- ADAR: black holes, their waves, and dust ----------
  // The void off its own page, rung round with soundings, and dust
  // falling — and then, the night of 2026-09-25: "make the waves of the
  // dots that form from the hover of adar larger, and distortive of the
  // page. Where they appear, let them have a black hole effect on
  // anything they touch."
  //
  // So each void is A WELL now. It forms over a second and a half: a
  // hole of ink, a thin ring hugging it and a dotted one further out,
  // drawn as a diagram draws them, and a disk of specks tipped towards
  // you, turning round it — faster the nearer they are — and spiralling
  // in, the back half behind the hole and the front half across it.
  // Out of it, WAVES OF DOTS ring out much further than the soundings
  // did (`WELL_REACH` of the window), and as each passes it bends what
  // it crosses — a ripple that pushes out ahead of it and draws in
  // behind it. For a round (2026-09-26) the waves were taken out for a
  // broad, steady pull with specks drawn in from all round — "less of
  // waves of effects and rather a general constant (almost constant
  // pull)" — and the owner then asked for it back: "revert the black
  // hole to the undulating version". This is that version.
  //
  // AND IT PULLS. Every well puts itself on `wells`, and
  // `HouseMotifs.bend()` hands contact-sheet.js the field they make
  // together, which the Houses view draws itself through: the axis
  // bends, the helix, the dust and the tethers are drawn in towards the
  // hole, turned round it, shrunk as they near it and gone at its edge,
  // and the houses lean in, turn and shrink after them — all but the one
  // being rested on, which is under the pointer and has to stay there.
  // The page's own squares bend in with them (`spacetime`), darker the
  // more they are pulled — a well drawn as the diagram of one is drawn.
  // Nothing of it reaches past its own reach, so the page is whole again
  // the moment it has gone.
  const WELL_REACH = 0.44;           // of the window's shorter side, how far a well reaches
  const WELL_REACH_MOST = 380;       // px
  const WELL_FORM = 1500;            // ms to form
  const WELL_PULL = 0.82;            // how far in (of the way to the hole) a point near it is drawn
  const WELL_SWIRL = 1.15;           // radians a point near it is turned
  const RING_SPEED = 0.085;          // px a ms, how fast the waves ring out
  const RING_COUNT = 4;
  const RING_PUSH = 13;              // px, how far a wave pushes what it crosses
  const RING_BAND = 17;              // px, and over how wide a band
  const DISK_SPECKS = 120;
  const WELL_APART = 0.55;           // of the window's shorter side, the least distance between two wells
  const wells = [];
  const smooth = (a, b, x) => ease((x - a) / (b - a));
  const bent = { x: 0, y: 0, s: 1, a: 1, turn: 0, cover: 0 };
  /** Where a point on the window is drawn once every well has had it:
      moved, scaled, faded and turned. The one object, reused. */
  function bendPoint(x, y) {
    let sc = 1, al = 1, turn = 0, cover = 0;
    for (let i = 0; i < wells.length; i++) {
      const w = wells[i];
      let dx = x - w.x, dy = y - w.y;
      const d = Math.hypot(dx, dy);
      if (d > w.R || d < 0.001 || w.s < 0.002) continue;
      const win = 1 - smooth(w.R * 0.55, w.R, d);
      cover = Math.max(cover, win * Math.min(1, w.s * 2));
      const k = w.s * Math.exp(-d / (w.R * 0.34)) * win;
      let r = d - k * WELL_PULL * Math.max(0, d - w.h * 0.45);
      // The waves: out ahead of each, in behind it.
      let mag = 1;
      for (let j = 0; j < w.rings.length; j++) {
        const g = w.rings[j], u = (d - g.r) / RING_BAND;
        if (u > 3 || u < -3) continue;
        const e = Math.exp(-u * u);
        r += RING_PUSH * w.s * g.f * u * e * 2.33 * win;
        mag += 0.4 * w.s * g.f * e * win;
      }
      const spin = WELL_SWIRL * w.s * Math.exp(-d / (w.R * 0.26)) * win;
      const c = Math.cos(spin), sn = Math.sin(spin);
      const ux = dx / d, uy = dy / d;
      const rx = ux * c - uy * sn, ry = ux * sn + uy * c;
      x = w.x + rx * r;
      y = w.y + ry * r;
      sc *= Math.pow(Math.max(0.05, r / d), 0.85) * mag;
      al *= smooth(w.h * 0.8, w.h * 2, r);
      turn += spin;
    }
    bent.x = x; bent.y = y; bent.s = sc; bent.a = al; bent.turn = turn; bent.cover = cover;
    return bent;
  }
  /** The same, for a point given on the window itself — what the Houses
      view hands in — where the motifs are drawn at SMALL (a phone). */
  function bendOnWindow(x, y) {
    const p = bendPoint(x / SMALL, y / SMALL);
    p.x *= SMALL; p.y *= SMALL;
    return p;
  }
  /** THE PAGE'S SQUARES, bent. Inside a well's reach the page's own grid
      is covered over in the page's colour and drawn again through the
      field — exactly as faint as the page's where it is barely moved,
      darker the further it is pulled — so the squares themselves are
      seen to bend, rather than a second grid over the first. Drawn once
      for all of them, so two wells side by side bend one grid. */
  const CELL = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--grid-cell")) || 46;
  const PAPER = (() => {
    const hex = getComputedStyle(document.body).getPropertyValue("--bg").trim();
    const m = /^#([0-9a-f]{6})$/i.exec(hex);
    return m ? [0, 2, 4].map((k) => parseInt(m[1].slice(k, k + 2), 16)).join(", ") : "255, 255, 255";
  })();
  const GRID_INK = 0.035;                // the page's own grid, as style.css draws it
  const GRID_DARK = 0.2;                 // and at its darkest, pulled furthest
  function spacetime(c) {
    if (!wells.length) return;
    let l = Infinity, t = Infinity, r = -Infinity, b = -Infinity;
    wells.forEach((w) => {
      l = Math.min(l, w.x - w.R); r = Math.max(r, w.x + w.R); t = Math.min(t, w.y - w.R); b = Math.max(b, w.y + w.R);
      // The cover, fading out as the field does.
      const k = Math.min(1, w.s * 2);
      if (k < 0.01) return;
      const g = c.createRadialGradient(w.x, w.y, 0, w.x, w.y, w.R);
      [[0, 1], [0.55, 1], [0.6625, 0.844], [0.775, 0.5], [0.8875, 0.156], [1, 0]].forEach(([at, v]) =>
        g.addColorStop(at, "rgba(" + PAPER + "," + v * k + ")"));
      c.fillStyle = g;
      c.fillRect(w.x - w.R, w.y - w.R, w.R * 2, w.R * 2);
    });
    l = Math.max(0, l); t = Math.max(0, t); r = Math.min(W, r); b = Math.min(H, b);
    const LEVELS = 12, paths = Array.from({ length: LEVELS }, () => []);
    const run = (x0, y0, x1, y1) => {
      const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 7));
      let px = 0, py = 0;
      for (let i = 0; i <= n; i++) {
        const q = i / n, ox = x0 + (x1 - x0) * q, oy = y0 + (y1 - y0) * q;
        const p = bendPoint(ox, oy);
        const moved = Math.min(1, Math.hypot(p.x - ox, p.y - oy) / 26);
        const k = (GRID_INK * p.cover + (GRID_DARK - GRID_INK) * moved * moved) * p.a;
        const lvl = Math.round((k / GRID_DARK) * (LEVELS - 1));
        if (i && lvl > 0) paths[Math.min(LEVELS - 1, lvl)].push(px, py, p.x, p.y);
        px = p.x; py = p.y;
      }
    };
    // The page's squares stand where they do on the window, whatever
    // SMALL the motifs are drawn at.
    const cell = CELL / SMALL, off = 0.5 / SMALL;
    for (let x = Math.ceil(l / cell) * cell + off; x < r; x += cell) run(x, t, x, b);
    for (let y = Math.ceil(t / cell) * cell + off; y < b; y += cell) run(l, y, r, y);
    c.lineWidth = 1 / SMALL;
    paths.forEach((segs, lvl) => {
      if (!segs.length) return;
      c.strokeStyle = "rgba(" + INK + "," + (GRID_DARK * lvl) / (LEVELS - 1) + ")";
      c.beginPath();
      for (let i = 0; i < segs.length; i += 4) { c.moveTo(segs[i], segs[i + 1]); c.lineTo(segs[i + 2], segs[i + 3]); }
      c.stroke();
    });
  }
  /** A place for a well: clear of every house on the page if it can be,
      so its hole is not hidden behind one. */
  // AND NEVER NEXT TO ANOTHER: a well is not born within `WELL_APART` of
  // the window's shorter side of one already standing — the owner's
  // "create a minimum distance of were the black holes cannot spawn next
  // to each other". Where there is no such room, none is born this time.
  function wellSpot(R) {
    const apart = Math.min(W, H) * WELL_APART;
    const clear = (x, y) => wells.every((w) => Math.hypot(w.x - x, w.y - y) >= apart);
    for (let i = 0; i < 24; i++) {
      // Not under the way round, at the right of a wide window.
      const x = rand(R * 0.3, W - (W * SMALL > 700 ? Math.max(R * 0.3, 200) : R * 0.3)), y = rand(CHROME + 40, H - 40);
      if (!clear(x, y)) continue;
      if (readAround.every((b) => x < b.left - 60 || x > b.right + 60 || y < b.top - 60 || y > b.bottom + 60)) return { x, y };
    }
    for (let i = 0; i < 12; i++) {
      const at = spot(40);
      if (at && clear(at.x, at.y)) return at;
    }
    return null;
  }
  function sounding() {
    // Its reach is of the window's own shorter side — on a phone, where the
    // motifs are laid out on a window larger than it, that much of it again
    // smaller (SMALL), as everything else is.
    const R = Math.min(WELL_REACH_MOST, Math.min(W, H) * SMALL * WELL_REACH);
    const at = wellSpot(R);
    if (!at) return null;
    const hole = rand(13, 19) * Math.max(0.7, R / WELL_REACH_MOST);
    const tilt = rand(-0.45, 0.45), flat = rand(0.24, 0.36);
    const disk = Array.from({ length: DISK_SPECKS }, () => ({ q: Math.random(), a: rand(0, Math.PI * 2), size: rand(0.8, 2), lit: rand(0.4, 1) }));
    // On the list from the moment it is made, so the next is kept from it.
    const well = { x: at.x, y: at.y, R, h: 0, s: 0, rings: [], seen: performance.now() };
    wells.push(well);
    let lastAge = 0;
    return {
      life: rand(6500, 8500),
      well,
      draw(c, age, a) {
        const dt = Math.min(64, age - lastAge);
        lastAge = age;
        const s = a * ease(age / WELL_FORM);
        const h = hole * Math.sqrt(s);
        well.s = s; well.h = h; well.seen = performance.now();
        well.rings = Array.from({ length: RING_COUNT }, (_, k) => {
          const r = h + ((age * RING_SPEED + (k * R) / RING_COUNT) % R);
          return { r, f: (1 - r / R) * smooth(h, h * 5, r) };
        });
        if (!wells.includes(well)) wells.push(well);

        // THE WAVES, in dots, each bent by the field it makes.
        c.fillStyle = "rgb(" + INK + ")";
        well.rings.forEach((g) => {
          if (g.f < 0.01) return;
          const n = Math.max(12, Math.round((Math.PI * 2 * g.r) / 8));
          for (let i = 0; i < n; i++) {
            const t = (i / n) * Math.PI * 2 + age / 4000;
            const p = bendPoint(well.x + Math.cos(t) * g.r, well.y + Math.sin(t) * g.r);
            const k = 0.7 * a * g.f * p.a;
            if (k < 0.01) continue;
            const z = 1.3 + 1.1 * g.f;
            c.globalAlpha = Math.min(1, k);
            c.fillRect(p.x - z / 2, p.y - z / 2, z, z);
          }
        });
        c.globalAlpha = 1;

        // THE DISK: specks turning round the hole, tipped towards you,
        // spiralling in. The half behind the hole is drawn before it.
        const inner = h * 1.25, outer = h * 5.2;
        const speck = (p, front) => {
          const rho = inner + (outer - inner) * p.q;
          const ex = Math.cos(p.a) * rho, ey = Math.sin(p.a) * rho * flat;
          if ((ey > 0) !== front) return;
          const x = well.x + ex * Math.cos(tilt) - ey * Math.sin(tilt);
          const y = well.y + ex * Math.sin(tilt) + ey * Math.cos(tilt);
          const k = s * p.lit * (0.35 + 0.65 * (1 - p.q)) * smooth(0, 0.08, p.q);
          c.fillStyle = "rgba(" + INK + "," + k + ")";
          c.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
        };
        disk.forEach((p) => {
          p.a += (dt / 1000) * 3.2 / Math.pow(0.25 + p.q, 1.5);
          p.q -= (dt / 1000) * 0.06;
          if (p.q < 0) { p.q = 1; p.a = rand(0, Math.PI * 2); }
          speck(p, false);
        });
        // The hole, the thin ring hugging it, and a dotted one further out.
        c.fillStyle = "rgba(" + INK + "," + (0.92 * s) + ")";
        c.beginPath(); c.arc(well.x, well.y, h, 0, Math.PI * 2); c.fill();
        c.strokeStyle = "rgba(" + INK + "," + (0.55 * s) + ")";
        c.lineWidth = 0.8;
        c.beginPath(); c.arc(well.x, well.y, h * 1.45, 0, Math.PI * 2); c.stroke();
        c.setLineDash([1.5, 4]);
        c.strokeStyle = "rgba(" + INK + "," + (0.4 * s) + ")";
        c.beginPath(); c.arc(well.x, well.y, h * 3, 0, Math.PI * 2); c.stroke();
        c.setLineDash([]);
        disk.forEach((p) => speck(p, true));
      },
    };
  }
  function dust() {
    const at = spot(2, -10, H);
    if (!at) return null;
    const fall = rand(0.01, 0.03), size = rand(1.2, 2.4);
    return {
      life: rand(4000, 7000),
      draw(c, age, a) {
        // Falling, and drawn in by any well it comes near.
        const p = bendPoint(at.x + Math.sin(age / 900 + at.y) * 3, at.y + fall * age);
        const z = size * p.s;
        c.fillStyle = "rgba(" + INK + "," + (0.7 * a * p.a) + ")";
        c.fillRect(p.x - z / 2, p.y - z / 2, z, z);
      },
    };
  }

  // ---------- ALMOST HUMAN: clouded figures glitching into being, rain ----------
  // Two rounds of this before. First a figure gathered most of the way
  // into a person and came apart again; then, asked for "humans
  // glitching into existence and then after a brief delay glitching
  // out", it was a figure cut into bands thrown sideways — which the
  // owner called a "mid glitch effect". And they asked for the figure
  // itself to be "made of particles, and not look exactly like a human
  // ... the look of a cloudy human (unclear and blurry), that kinda
  // glitches then appears".
  //
  // THE CLOUD. A figure is not traced: it is volumes — a head, a torso,
  // two arms and two legs, each a capsule, posed a little differently
  // every time — filled with specks, and every speck then thrown off its
  // place by a soft random amount (`FIG_BLUR`) and a few by a great deal.
  // Dense in the middle of a limb, thin at its edges, no outline
  // anywhere: a person seen through frosted glass, breathing slightly.
  //
  // THE GLITCH IN is a broken signal finding itself, in three of the
  // things a real one does rather than in slices:
  //   STUTTER     it flickers — there on one step, gone on the next — the
  //               steps coming more often there than not as it settles;
  //   SPLIT       its colour comes apart: a red copy to one side and a
  //               cyan one to the other, closing on the figure as it
  //               arrives (a colour channel out of register);
  //   SMEAR       a band of it is dragged sideways into streaks, as a
  //               frame's rows are when the data under them breaks;
  //   INTERLACE   every other line of it missing, alternating each step.
  // Then it STANDS, whole and blurred. Then it GOES as an old screen
  // turned off does: pressed into a bright line across and then to a
  // point, gone (`FIG_OUT`).
  const FIG_SPECKS = 560;
  const FIG_BLUR = 2.3;                  // the soft throw, in the figure's own hundredths
  const FIG_IN = 950;                    // ms, glitching in
  const FIG_HOLD = [1500, 2600];         // ms, standing
  const FIG_OUT = 480;                   // ms, going out
  const FIG_STEP = 65;                   // ms from one glitch frame to the next
  const SPLIT_RED = "210, 48, 70";
  const SPLIT_CYAN = "0, 150, 196";
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 0.58;
  function figure() {
    const h = rand(110, 170);
    const at = spot(h * 0.4, h * 0.55, H - h * 0.45);
    if (!at) return null;
    const u = h / 100;
    // The volumes, in hundredths of the figure's height from its feet:
    // [x1, y1, x2, y2, radius]. The arms and the stance are its own.
    // Shoulders wider than the hips, the head clear of them on its neck,
    // the arms held a little off the body and the legs a little apart,
    // so that even blurred the shape is a person's.
    const armL = rand(0.18, 0.55), armR = rand(0.18, 0.55), stance = rand(7, 12);
    const parts = [
      [0, -90, 0, -88, 7.4],
      [0, -80, 0, -76, 2.6],
      [-12, -71, 12, -71, 3.6],
      [0, -68, 0, -46, 8.6],
      [-14, -70, -14 - 31 * Math.sin(armL), -70 + 31 * Math.cos(armL), 3.1],
      [14, -70, 14 + 31 * Math.sin(armR), -70 + 31 * Math.cos(armR), 3.1],
      [-5, -44, -stance, 0, 3.8],
      [5, -44, stance, 0, 3.8],
    ];
    const weight = parts.map((p) => Math.hypot(p[2] - p[0], p[3] - p[1]) * p[4] * 2 + Math.PI * p[4] * p[4]);
    const total = weight.reduce((a, b) => a + b, 0);
    const specks = [];
    for (let i = 0; i < FIG_SPECKS; i++) {
      let r = Math.random() * total, k = 0;
      while (r > weight[k] && k < parts.length - 1) r -= weight[k++];
      const p = parts[k], t = Math.random();
      const ang = rand(0, Math.PI * 2), rad = Math.sqrt(Math.random()) * p[4];
      const far = Math.random() < 0.08 ? 3 : 1;
      const x = (p[0] + (p[2] - p[0]) * t + Math.cos(ang) * rad + gauss() * FIG_BLUR * far) * u;
      const y = (p[1] + (p[3] - p[1]) * t + Math.sin(ang) * rad + gauss() * FIG_BLUR * far) * u;
      specks.push({ x, y, s: rand(1.1, 2.1), tone: far > 1 ? rand(0.12, 0.3) : rand(0.3, 0.72), ph: rand(0, 6.3) });
    }
    const middle = -45 * u;
    const hold = rand(FIG_HOLD[0], FIG_HOLD[1]);
    const life = FIG_IN + hold + FIG_OUT;
    let stepAt = -1, g = null;
    return {
      life: life,
      sharp: true,
      draw(c, age, a) {
        if (age >= life) return;
        const step = Math.floor(age / FIG_STEP);
        const going = age > FIG_IN + hold;
        // How broken: all the way at the first step, nothing once it
        // stands.
        const broken = going ? 0 : 1 - ease(age / FIG_IN);
        if (step !== stepAt) {
          stepAt = step;
          g = {
            on: Math.random() < 0.3 + 0.7 * (1 - broken),
            split: broken * rand(4, 13) * (Math.random() < 0.5 ? -1 : 1),
            smearFrom: rand(-100, -10) * u, smearTall: rand(8, 22) * u, smear: broken * rand(8, 34),
            jump: Math.random() < 0.2 * broken ? rand(-6, 6) : 0,
            odd: step % 2,
          };
        }
        const breathe = (sp) => Math.sin(age / 700 + sp.ph) * 0.7;
        // GOING: pressed flat into a line, and the line to a point.
        if (going) {
          const q = (age - FIG_IN - hold) / FIG_OUT;
          const flat = q < 0.6 ? 1 - ease(q / 0.6) * 0.97 : 0.03;
          const thin = q < 0.6 ? 1 + q * 0.5 : (1.3) * (1 - ease((q - 0.6) / 0.4));
          const bright = q < 0.6 ? 1 : 1 - ease((q - 0.6) / 0.4);
          c.fillStyle = "rgba(" + INK + "," + (0.75 * a * bright) + ")";
          specks.forEach((sp) => c.fillRect(at.x + sp.x * thin, at.y + middle + (sp.y - middle) * flat, sp.s, sp.s));
          if (q < 0.35) {
            c.fillStyle = "rgba(" + SPLIT_RED + "," + (0.3 * a) + ")";
            specks.forEach((sp) => c.fillRect(at.x + sp.x * thin - 5, at.y + middle + (sp.y - middle) * flat, sp.s, sp.s));
            c.fillStyle = "rgba(" + SPLIT_CYAN + "," + (0.3 * a) + ")";
            specks.forEach((sp) => c.fillRect(at.x + sp.x * thin + 5, at.y + middle + (sp.y - middle) * flat, sp.s, sp.s));
          }
          return;
        }
        if (!g.on) return;
        const y0 = at.y + g.jump;
        if (broken > 0.04 && Math.abs(g.split) > 0.6) {
          c.fillStyle = "rgba(" + SPLIT_RED + "," + (0.42 * broken * a) + ")";
          specks.forEach((sp) => c.fillRect(at.x + sp.x - g.split, y0 + sp.y, sp.s, sp.s));
          c.fillStyle = "rgba(" + SPLIT_CYAN + "," + (0.42 * broken * a) + ")";
          specks.forEach((sp) => c.fillRect(at.x + sp.x + g.split, y0 + sp.y, sp.s, sp.s));
        }
        specks.forEach((sp) => {
          // INTERLACE, while it is still mostly broken.
          if (broken > 0.35 && Math.floor((sp.y + 200) / 3) % 2 === g.odd) return;
          const tone = sp.tone * (1 - broken * 0.35);
          c.fillStyle = "rgba(" + INK + "," + (tone * a) + ")";
          const inSmear = broken > 0.05 && sp.y > g.smearFrom && sp.y < g.smearFrom + g.smearTall;
          if (inSmear) c.fillRect(at.x + sp.x, y0 + sp.y, sp.s + g.smear * (0.4 + (sp.ph % 1)), 1);
          else c.fillRect(at.x + sp.x, y0 + sp.y + breathe(sp), sp.s, sp.s);
        });
      },
    };
  }
  function rain() {
    const at = spot(3, -40, H * 0.6);
    if (!at) return null;
    const speed = rand(0.25, 0.42);
    return {
      life: rand(1600, 2600),
      draw(c, age, a) {
        c.fillStyle = "rgba(" + INK + "," + (0.55 * a) + ")";
        for (let k = 0; k < 5; k++) c.fillRect(at.x, at.y + speed * age - k * 4, 1.2, 1.6);
      },
    };
  }

  // ---------- ATARAXIA: bands of particles on a wave, shaking the air round them ----------
  // The house's own page is crossed by bands of light. Here they were
  // first too faint, then carried a grey haze (a "random beam"), then
  // cast a soft shadow from every particle — which the owner found
  // "really ugly" and asked to have undone: "maybe give them a wavelike
  // quality, where they cause vibrations around them. Make the particles
  // just particles otherwise, quite uncomplicated."
  //
  // So a band is plain square specks, one ink, and it MOVES AS A WAVE: a
  // travelling ripple runs along its length, swelling where a crest
  // passes (`WAVE_*`), and the band's specks ride it across the band.
  // And the air either side of it — a looser scatter of fainter specks —
  // is SHAKEN by it: each of those trembles quickly about its own place,
  // hardest where the crest is and nearest the band, still further out
  // and away from it. No shadow, no mote, no haze, no stroke.
  //
  // SMOOTHER (2026-10-03: "make the movements of the streaks in the
  // ataraxia SD page smoother"): the air SWAYS rather than trembles — once
  // every one to two seconds, where it shook three to six times a second
  // (`rate`) — the ripple and the swell travel along the band a little more
  // slowly, and the band is drawn in one ink set once, how much of it each
  // speck shows being `globalAlpha` — it wrote a colour out as words for
  // every one of thousands of specks a frame, which dropped frames, and a
  // dropped frame is a jolt.
  const WAVE_LENGTH = [240, 420];        // px from one ripple to the next
  const WAVE_HEIGHT = [5, 9];            // px either side, at a crest
  const WAVE_SPEED = [0.05, 0.08];       // px per ms, the ripple along the band (0.08 to 0.13 until 2026-10-03)
  const CREST_SPEED = [0.18, 0.28];      // px per ms, the swell along it (0.26 to 0.4)
  const SHAKE_REACH = 3.2;               // the shaken air, in band-widths either side
  const SWAY_RATE = [0.0035, 0.0065];    // the air's sway, radians per ms (0.018 to 0.04, a tremble, until 2026-10-03)
  // AND IT COMES UP SLOWLY: a band takes BAND_IN to appear rather than the
  // FADE_IN_MS everything else does — the owner, 2026-10-01: "make the
  // cross streaks appear slower".
  const BAND_IN = 2600;                  // ms
  function band() {
    const angle = rand(6, 22) * (Math.random() < 0.5 ? -1 : 1) * Math.PI / 180;
    const cy = rand(H * 0.12, H * 0.88);
    const len = Math.hypot(W, H) + 200;
    const wide = rand(10, 15);
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const x0 = -100, y0 = cy - (len / 2) * sin;
    const lambda = rand(WAVE_LENGTH[0], WAVE_LENGTH[1]);
    const height = rand(WAVE_HEIGHT[0], WAVE_HEIGHT[1]);
    const omega = (Math.PI * 2 * rand(WAVE_SPEED[0], WAVE_SPEED[1])) / lambda;
    const crestSpeed = rand(CREST_SPEED[0], CREST_SPEED[1]);
    const specks = [];
    for (let s = 0; s < len; s += rand(0.7, 1.5)) {
      specks.push({ s, off: gauss() * wide * 0.55, size: rand(1.3, 2.3), tone: rand(0.55, 0.9) });
    }
    const air = [];
    for (let s = 0; s < len; s += rand(2.2, 4.5)) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const out = wide * (0.9 + Math.pow(Math.random(), 1.6) * SHAKE_REACH);
      air.push({ s, off: side * out, size: rand(1, 1.7), tone: rand(0.2, 0.44),
        rate: rand(SWAY_RATE[0], SWAY_RATE[1]), ph: rand(0, 6.3), fall: Math.exp(-(out - wide) / (wide * 1.6)) });
    }
    return {
      life: rand(8500, 12000),
      fadeIn: BAND_IN,
      draw(c, age, a) {
        const crest = (age * crestSpeed) % (len + 600) - 300;
        const swell = (s) => 0.4 + 0.6 * Math.exp(-Math.pow((s - crest) / 260, 2));
        const at = (s, off) => [x0 + s * cos - off * sin, y0 + s * sin + off * cos];
        const was = c.globalAlpha;
        c.fillStyle = "rgb(30, 31, 36)";
        specks.forEach((p) => {
          const lift = height * swell(p.s) * Math.sin((Math.PI * 2 * p.s) / lambda - age * omega);
          const [x, y] = at(p.s, p.off + lift);
          if (!clearOf(x, y, 2)) return;
          c.globalAlpha = was * a * p.tone;
          c.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
        });
        air.forEach((p) => {
          const sw = swell(p.s);
          const lift = height * sw * Math.sin((Math.PI * 2 * p.s) / lambda - age * omega) * p.fall;
          const shake = height * 0.55 * sw * p.fall * Math.sin(age * p.rate + p.ph);
          const [x, y] = at(p.s + shake * 0.3, p.off + lift + shake);
          if (!clearOf(x, y, 2)) return;
          c.globalAlpha = was * a * p.tone * (0.6 + 0.4 * sw);
          c.fillRect(x - p.size / 2, y - p.size / 2, p.size, p.size);
        });
        c.globalAlpha = was;
      },
    };
  }

  // ---------- GRANDE PARFUMS: particles, rising and bursting ----------
  // It was the house's own drift, and then — asked for "the particles
  // that come up to sort of bubble", twice as many — rings that rose and
  // popped. The owner then asked for "particles, not bubbles bubbles":
  // so each is a plain speck again, rising with a little sway, and at the
  // top of its rise it BURSTS into a small spray of finer specks that fly
  // out, slow, and fade — the same thing the house's own page does now.
  const BURST_MS = 900;
  function rise() {
    const at = spot(3, H * 0.2, H + 20);
    if (!at) return null;
    const big = Math.random() < 0.1;
    const size = big ? rand(2.3, 3.2) : rand(1.1, 2.1);
    const up = rand(0.018, 0.042);
    const sway = rand(2, 6), swayRate = rand(380, 720), phase = rand(0, Math.PI * 2);
    const burstAt = rand(4200, 8200);
    const bits = [];
    const n = big ? 7 + Math.floor(Math.random() * 4) : 3 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) bits.push({ a: (i / n) * Math.PI * 2 + rand(-0.4, 0.4), far: rand(7, 16) * (big ? 1.6 : 1), s: rand(0.55, 1) });
    return {
      life: burstAt + BURST_MS,
      draw(c, age, a) {
        const t = Math.min(age, burstAt);
        const x = at.x + Math.sin(t / swayRate + phase) * sway;
        const y = at.y - up * t;
        if (age < burstAt) {
          c.fillStyle = "rgba(" + INK + "," + (0.5 * a) + ")";
          c.fillRect(x - size / 2, y - size / 2, size, size);
          return;
        }
        const q = (age - burstAt) / BURST_MS;
        if (q >= 1) return;
        const out = 1 - Math.pow(1 - q, 3);
        c.fillStyle = "rgba(" + INK + "," + (0.5 * Math.pow(1 - q, 1.4) * a) + ")";
        bits.forEach((b) => c.fillRect(x + Math.cos(b.a) * b.far * out - b.s / 2,
          y + Math.sin(b.a) * b.far * out - q * 6 - b.s / 2, b.s, b.s));
      },
    };
  }

  // ---------- LES ABSTRAITS: an old armoire with irises at its feet, and a drip ----------
  // Four rounds before this — smoke, compositions, a point and a line,
  // and droplets gathering into the house's own logo, which set solid.
  // The owner did not want it "to ever turn into the actual picture",
  // and asked for the hover to follow the house's own page instead: "an
  // old armoire on one of the sides, which feels old, and has some iris
  // notes in it ... like the perfume belle ame ... On the other side ...
  // a dripping effect from the top of the page to the bottom, where there
  // will be a puddle ... start off as nonexistent ... larger and larger
  // (capping at a specific size)".
  //
  // THEN (2026-09-25, night): "I want that to be less particular dense,
  // and more geometric (and the violets should be more natural, anbd
  // coming out from the legs of it, like real flowers would)" — and asked
  // which, they kept the flowers IRISES, Belle Âme's orris. So:
  //
  // THE ARMOIRE is plain geometry in walnut hairlines, where it was
  // thousands of specks: a carcass on four tapered legs (two in front,
  // two seen behind them) with a shallow V of an apron, a drawer with two
  // knobs, a shut left door with its panels and a diamond set in the
  // upper one, a stepped cornice, a broken pediment in two straight rakes
  // with a diamond finial. Its right door stands ajar, and through the
  // gap the inside is drawn in perspective — the back set in, the corners
  // run to it, two shelves — on a faint tone. Specks are only ACCENTS: one
  // at every joint, and the orris powder, about half as much as before,
  // drifting out of the gap. It DRAWS ITSELF UP FROM THE FLOOR, every line
  // growing from its lower end.
  // THE IRISES grow at its feet, a clump at each front leg, as they would
  // come up round the legs of a piece of furniture left in a garden: a
  // fan of sword leaves, some bending over, and a stem or two rising past
  // them, leaning out, each opening into three falls hanging down and out
  // with the gold beard on them and three standards cupped upright — and
  // one bud in each clump left shut. The leaves come up first, then the
  // stems, then the flowers open, and all of it sways a little from the
  // ground.
  // THE DRIP is on the other side: a bead gathering at the very top of
  // the window, swelling, falling the whole height, and landing — since
  // the night of 2026-09-25 — in A BEAKER standing on a short bench at the
  // foot of the window, where the puddle was: "I want the puddle to be
  // more realistic, not just a circle of water. I want it to fall into a
  // beaker, once the beaker starts overflowing, let it drip from that
  // too." It is drawn by beaker.js, as a diagram — the same beaker as the
  // house's own page — filling with every drop (`BEAKER_FILL` to its
  // brim) and then overflowing from its spout onto the bench.
  const WALNUT = "88, 62, 44";
  const IRIS = "112, 94, 156";
  const ORRIS = "150, 136, 176";
  const STEM = "96, 112, 88";
  const BEARD = "184, 128, 46";
  const LEAF_TONES = ["96, 112, 88", "84, 104, 76", "110, 124, 96", "92, 108, 70", "104, 116, 84"];
  const DRY = "152, 132, 98";            // a leaf's browned tip, and old leaf on the ground
  const SOIL = "98, 86, 72";
  const DRIP_INK = "104, 92, 132";
  const ARMOIRE_BUILD = 1800;            // ms, drawn up from the floor
  const IRIS_FROM = 600;                 // ms, the leaves start once the legs stand
  const IRIS_STEMS_AFTER = 700;          // ms after the leaves, the stems
  const IRIS_OPEN_AFTER = 1900;          // ms after the leaves, the flowers open
  const IRIS_SWAY = 2.4;                 // px at the top of a stem, either way
  const POWDER_EVERY = 100;              // ms between specks of orris powder
  // Slower, and filling less, at the owner's word (2026-09-25, night):
  // a drop every one and a half to two and a half seconds, gathering
  // longer, falling for over a second, and twelve to the brim.
  const DRIP_EVERY = [1500, 2400];       // ms from one drop to the next
  const DRIP_HANG = [650, 950];          // ms a drop gathers before it lets go
  const DRIP_FALL = 1150;                // ms, the whole height of the window
  const BEAKER_FILL = 24;                // drops to fill the beaker to its brim — half as fast as 12 (2026-09-25)
  const BEAKER_SPILL_MOST = 44;          // px, half the spill's length at most
  let abstraitSide = -1;                 // where the armoire stands: -1 left, 1 right

  const arcPts = (cx, cy, r, from, to, n) => Array.from({ length: n + 1 }, (_, i) => {
    const t = from + (to - from) * (i / n);
    return [cx + Math.cos(t) * r, cy + Math.sin(t) * r];
  });

  function armoire() {
    // On the left: the way round stands at the right of the window, and
    // the armoire is too large to stand behind it.
    abstraitSide = -1;
    const tall = Math.max(220, Math.min(H * 0.56, 420));
    const wide = tall * 0.5;
    const baseY = H - Math.max(18, H * 0.04);
    const left = abstraitSide < 0 ? Math.max(14, W * 0.1 - wide / 2) : Math.min(W - wide - 14, W * 0.9 - wide / 2);
    const lean = rand(-0.004, 0.004);
    // In the armoire's own frame: x from 0 to `wide`, y from 0 at the
    // floor up to -tall.
    const legH = tall * 0.13, body = tall * 0.72, crown = tall * 0.05;
    const bottom = -legH, top = -(legH + body), mid = wide / 2;
    const drawerH = body * 0.13;
    const doorTop = top + 8, doorBot = bottom - drawerH - 5;

    // EVERY LINE, with how far up the armoire it starts and ends, so it
    // can be drawn from the floor up.
    const lines = [];
    const put = (pts, weight, bare) => {
      let len = 0;
      const at = [0];
      for (let i = 1; i < pts.length; i++) {
        len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        at.push(len);
      }
      const ys = pts.map((p) => -p[1] / tall);
      lines.push({ pts, at, len: Math.max(0.01, len), from: Math.min(...ys), to: Math.max(...ys), weight: weight || 1, bare: !!bare });
    };
    // A box as four lines: its sides rising from its foot, then across.
    const box = (x1, y1, x2, y2, weight) => {
      put([[x1, y2], [x1, y1]], weight); put([[x2, y2], [x2, y1]], weight);
      put([[x1, y2], [x2, y2]], weight); put([[x1, y1], [x2, y1]], weight);
    };
    const diamond = (cx, cy, rx, ry, weight) => put([[cx, cy + ry], [cx + rx, cy], [cx, cy - ry], [cx - rx, cy], [cx, cy + ry]], weight);

    // THE LEGS: two in front, tapering to the floor, and two behind them,
    // set in and standing a little higher, as the far pair would.
    const legAt = [wide * 0.07, wide * 0.93];
    legAt.forEach((lx) => {
      put([[lx - 2.5, 0], [lx - 6, bottom]]);
      put([[lx + 2.5, 0], [lx + 6, bottom]]);
      put([[lx - 2.5, 0], [lx + 2.5, 0]]);
    });
    [wide * 0.22, wide * 0.78].forEach((lx) => put([[lx, -5], [lx, bottom + 8]], 0.5));
    // The apron: a shallow V under the carcass between the front legs.
    put([[legAt[0] + 6, bottom], [mid - wide * 0.16, bottom + 6], [mid, bottom + 10], [mid + wide * 0.16, bottom + 6], [legAt[1] - 6, bottom]]);
    // The carcass, and a plinth line along its foot.
    box(0, top, wide, bottom);
    put([[-3, bottom - 4], [wide + 3, bottom - 4]], 0.7);
    // The drawer, and its two knobs.
    box(8, bottom - drawerH, wide - 8, bottom - 8, 0.8);
    [wide * 0.3, wide * 0.7].forEach((kx) => put(arcPts(kx, bottom - 8 - (drawerH - 8) / 2, 2.4, 0, Math.PI * 2, 10), 0.8, true));
    // The left door, shut: an upper panel with a diamond set in it, a
    // lower one, and the keyhole.
    const dl = 8, dr = mid - 2;
    box(dl, doorTop, dr, doorBot);
    const pMid = doorTop + (doorBot - doorTop) * 0.58;
    box(dl + 9, doorTop + 12, dr - 9, pMid, 0.7);
    diamond((dl + dr) / 2, (doorTop + 12 + pMid) / 2, (dr - dl - 18) * 0.32, (pMid - doorTop - 12) * 0.3, 0.7);
    box(dl + 9, pMid + 10, dr - 9, doorBot - 10, 0.7);
    put(arcPts(dr - 7, pMid + 5, 1.8, 0, Math.PI * 2, 8), 0.8, true);
    put([[dr - 7, pMid + 7], [dr - 7, pMid + 12]], 0.8);
    // THE RIGHT DOOR, ajar: swung out on its hinge at the right edge, so
    // it is seen narrow and in perspective beyond the carcass.
    const hinge = wide - 8;
    const openW = (hinge - mid - 2) * 0.46, skew = tall * 0.035;
    put([[hinge, doorBot], [hinge + openW, doorBot + skew]]);
    put([[hinge + openW, doorBot + skew], [hinge + openW, doorTop - skew]]);
    put([[hinge, doorTop], [hinge + openW, doorTop - skew]]);
    put([[hinge + openW * 0.3, doorBot + skew * 0.3 - 10], [hinge + openW * 0.3, doorTop - skew * 0.3 + 10]], 0.6);
    // Through the gap, the inside in perspective: its back set in, the
    // corners run back to it, a shelf near the top and a hanging rail under
    // it — "put folded clothes and hangers with something on it in the
    // armoire" (2026-09-25, night). The shelf was half way down, under
    // short clothes, until the clothes were made their real size
    // (2026-10-01): an armoire is about two metres tall (`cm`), and a
    // dress needs most of its height to hang in.
    const inL = mid + 2, inR = hinge, bL = inL + 10, bR = inR - 5, bT = doorTop + 10, bB = doorBot - 7;
    const cm = tall / 210;
    box(bL, bT, bR, bB, 0.45);
    put([[inL, doorBot], [bL, bB]], 0.45); put([[inR, doorBot], [bR, bB]], 0.45);
    put([[inL, doorTop], [bL, bT]], 0.45); put([[inR, doorTop], [bR, bT]], 0.45);
    const shelfY = bT + 16 * cm;
    put([[inL, shelfY + 6], [bL, shelfY]], 0.45);
    put([[bL, shelfY], [bR, shelfY]], 0.45);
    put([[bR, shelfY], [inR, shelfY + 6]], 0.45);
    // THE RAIL, half way back, on a small bracket at either wall.
    const railY = shelfY + 10 * cm, railL = (inL + bL) / 2, railR = (inR + bR) / 2;
    put([[railL, railY], [railR, railY]], 0.9);
    put([[railL, railY - 5], [railL, railY + 3]], 0.7); put([[railR, railY - 5], [railR, railY + 3]], 0.7);
    put(arcPts(railL + 2, railY, 1.6, 0, Math.PI * 2, 8), 0.7, true);
    put(arcPts(railR - 2, railY, 1.6, 0, Math.PI * 2, 8), 0.7, true);
    // The crown: a cornice in two steps, and a broken pediment — two
    // straight rakes stopping short of the middle — with a diamond finial.
    const c1 = top - crown * 0.45, c2 = top - crown;
    put([[-5, top], [-5, c1]], 0.9); put([[wide + 5, top], [wide + 5, c1]], 0.9);
    put([[-5, top], [wide + 5, top]], 0.9);
    put([[-10, c1], [-10, c2]]); put([[wide + 10, c1], [wide + 10, c2]]);
    put([[-10, c1], [wide + 10, c1]]); put([[-10, c2], [wide + 10, c2]]);
    const rise = tall * 0.1, gapHalf = 14;
    const rake = (x) => c2 - rise * (1 - Math.abs(x - mid) / (mid + 10));
    put([[-10, c2], [mid - gapHalf, rake(mid - gapHalf)]]);
    put([[wide + 10, c2], [mid + gapHalf, rake(mid + gapHalf)]]);
    put([[4, c2], [mid - gapHalf, rake(mid - gapHalf) + 7]], 0.55);
    put([[wide - 4, c2], [mid + gapHalf, rake(mid + gapHalf) + 7]], 0.55);
    put([[mid, c2], [mid, c2 - rise * 0.5]], 0.8);
    diamond(mid, c2 - rise * 0.5 - 7, 6, 7, 0.9);

    // THE JOINTS, one speck each — the only specks the armoire has.
    const joints = [];
    const seen = new Set();
    lines.forEach((l) => l.pts.forEach((p, i) => {
      const key = Math.round(p[0]) + "," + Math.round(p[1]);
      if (seen.has(key) || l.weight < 0.6 || l.bare) return;
      seen.add(key);
      joints.push({ x: p[0], y: p[1], l, at: l.at[i] });
    }));

    // THE IRISES: a TUFT at each front leg — "less regular, i want them to
    // appear almost real. especially the base, I want it to be like a
    // tuft, rather than emerging from a horizontal line". So every leaf
    // comes out of one small crown, a hair above or below its neighbours,
    // and nothing about one leaf is quite what the next one is: its lean,
    // its length, its breadth, how it bends through the middle and again
    // towards the tip, its green; a few flop over part of the way up, some
    // are browned at the tip, some show a paler midrib, a few are short
    // new ones still. Round the crown: soil, a few blades of grass and a
    // dry bit of old leaf lying on the ground.
    const pick = (list) => list[Math.floor(Math.random() * list.length)];
    const clumps = [
      { x: legAt[0] + 3, out: -0.5, big: 1, stems: 3 },
      { x: legAt[1] - 2, out: 1, big: 0.88, stems: 2 },
    ].map((cl) => {
      const n = 9 + Math.floor(Math.random() * 4);
      const fan = Array.from({ length: n }, () => rand(-1, 1)).sort((p, q) => p - q);
      const leaves = fan.map((f) => {
        const young = Math.random() < 0.22;
        return {
          x: cl.x + f * 3 + rand(-1.2, 1.2),
          y: -rand(0, 4),
          tilt: f * rand(0.35, 0.6) + cl.out * 0.08 + rand(-0.1, 0.1),
          long: tall * (0.3 - Math.abs(f) * 0.12) * rand(0.65, 1.15) * cl.big * (young ? 0.4 : 1),
          broad: rand(3.4, 6.8),
          c1: f * rand(0.1, 0.35) + rand(-0.15, 0.15),
          c2: f * rand(0.2, 0.6) + rand(-0.25, 0.25),
          flop: !young && Math.random() < 0.2 ? { at: rand(0.5, 0.78), by: Math.sign(f || cl.out) * rand(0.9, 1.7) } : null,
          tone: pick(LEAF_TONES),
          dry: !young && Math.random() < 0.3 ? rand(0.08, 0.22) : 0,
          rib: Math.random() < 0.45,
          shade: rand(0.22, 0.36),
          delay: Math.abs(f) * 380 + rand(0, 160),
          phase: rand(0, 6.3),
        };
      });
      const grass = Array.from({ length: 5 }, () => ({ x: cl.x + rand(-13, 13), long: rand(6, 16), tilt: rand(-0.6, 0.6), bend: rand(-0.5, 0.5) }));
      const soil = Array.from({ length: 16 }, () => {
        const u = rand(-1, 1);
        return { x: cl.x + u * 13, y: -Math.max(0, (1 - u * u) * rand(0, 3.2)), s: rand(0.8, 1.8), k: rand(0.25, 0.6) };
      });
      const litter = Array.from({ length: 2 }, () => ({ x: cl.x + rand(-15, 15), long: rand(6, 11), ang: rand(-0.3, 0.3), curl: rand(-3, 3) }));
      // STEMS rising past the leaves, each its own height and lean; the
      // last in each tuft stays a bud. Every petal is its own size and
      // angle, so no flower is drawn twice.
      const stems = Array.from({ length: cl.stems }, (_, i) => ({
        x: cl.x + rand(-3, 3) + cl.out * 3,
        tilt: cl.out * rand(0.08, 0.28) + rand(-0.08, 0.08),
        long: tall * (i === 0 ? rand(0.33, 0.4) : rand(0.22, 0.32)) * cl.big,
        bend: rand(-0.14, 0.14),
        bract: rand(0.38, 0.58),
        bud: i === cl.stems - 1,
        size: rand(14, 18) * cl.big,
        turn: rand(-0.22, 0.22),
        falls: [-1, 0, 1].map((k) => ({ k, ang: rand(-0.14, 0.14), long: rand(0.85, 1.15), fat: rand(0.42, 0.56), wave: rand(-1.5, 2) })),
        stds: [-1, 0, 1].map((k) => ({ k, ang: rand(-0.1, 0.1), long: rand(0.85, 1.12), fat: rand(0.26, 0.34) })),
        delay: i * rand(220, 520),
        phase: rand(0, 6.3),
      }));
      return { x: cl.x, leaves, grass, soil, litter, stems };
    });

    // THE CLOTHES — since 2026-10-01 a pair of TROUSERS, a DRESS and a
    // BLAZER ("i want there to be pants, a dress and some blazer"), at
    // their REAL SIZES against a two-metre armoire (`cm`: a blazer 44cm
    // across the shoulders and 74 long, a dress 75 long, trousers folded
    // over a hanger's bar, half their length) — so they are wide, and
    // stand overlapping, back to front, the one behind cut off by the one
    // in front and by the edge of the opening, as clothes seen through a
    // door left ajar are. AND EACH HANGER IS INSIDE ITS GARMENT, as it is
    // in life: drawn first, under the garment, so only its hook over the
    // rail shows above the collar — and the triangle above the trousers,
    // which hang over its bar. ("make the clothes hanger disappear behind
    // the clothes (the same way they would in real life)".) Folded clothes
    // stand in stacks on the shelf above, and one on the floor of it, every
    // fold its own width, its own colour, set a little off the one under
    // it. Drawn as the rest of it is — hairlines, a flat tone — in front
    // of the inside, and they come in from the floor up once the door is
    // drawn.
    const room = railR - railL, gs = room / 84;
    const CLOTH = ["206, 196, 178", "150, 136, 176", "118, 128, 142", "176, 150, 120", "224, 220, 212", "104, 112, 96", "168, 120, 112"];
    // Where each hangs along the rail, in cm from the opening's left edge,
    // back to front. They hang a little turned, as clothes on a rail do
    // (`TURNED`, how much of their width is seen), or no two would show
    // through a door half a metre wide.
    const TURNED = 0.74;
    const garments = [
      { kind: "blazer", x: inL + 9 * cm, tone: "92, 98, 114", at: 1650 },
      { kind: "dress", x: inL + 27.5 * cm, tone: "150, 136, 176", at: 1800 },
      { kind: "trousers", x: inL + 40 * cm, tone: "176, 156, 128", at: 1950 },
    ].map((g) => ({ ...g, phase: rand(0, 6.3), sway: rand(0.006, 0.011) }));
    const fold = (x, base, width, n, at) => {
      const out = [];
      let y = base;
      for (let i = 0; i < n; i++) {
        const h = rand(5, 7.5) * Math.max(0.7, gs), w = width * rand(0.86, 1), off = rand(-2.2, 2.2);
        out.push({ x: x + off + (width - w) / 2, y, w, h, tone: CLOTH[Math.floor(Math.random() * CLOTH.length)], at: at + i * 90, open: Math.random() < 0.5 ? -1 : 1 });
        y -= h;
      }
      return out;
    };
    const stackW = Math.min(40, room * 0.42);
    const folded = [
      ...fold(bL + 3, shelfY + 3, stackW, 2 + Math.floor(Math.random() * 2), 1350),
      ...fold(bR - 3 - stackW * 0.92, shelfY + 3, stackW * 0.92, 2 + Math.floor(Math.random() * 2), 1420),
    ];
    const floorStack = fold(inL + 3, doorBot - 3, stackW * 1.05, 2 + Math.floor(Math.random() * 2), 1200);

    /** A quadratic curve, as points. */
    const qb = (a0, a1, a2, n) => Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n, u = 1 - t;
      return [u * u * a0[0] + 2 * u * t * a1[0] + t * t * a2[0], u * u * a0[1] + 2 * u * t * a1[1] + t * t * a2[1]];
    });

    /** One garment: its hanger first — so the garment hides it, as it
        does in life, all but its hook — then its outline, filled (the
        paper first, so what is behind it is behind it), and its seams.
        Laid out in cm from the hook (`P`). */
    function garment(c, g, k, age, a) {
      const drop = (1 - k) * -6;
      const ang = Math.sin(age / 2600 + g.phase) * g.sway;
      const cs = Math.cos(ang), sn = Math.sin(ang), hx = g.x, hy = railY;
      const at = (p) => {
        const dx = p[0] - hx, dy = p[1] - hy;
        return [hx + dx * cs - dy * sn, hy + drop + dx * sn + dy * cs];
      };
      const tw = (p) => toWindow(...at(p));
      const P = (x, y) => [hx + x * cm * TURNED, hy + y * cm];
      const path = (pts, close) => {
        c.beginPath();
        pts.forEach((p, i) => { const [x, y] = tw(p); if (i) c.lineTo(x, y); else c.moveTo(x, y); });
        if (close) c.closePath();
      };
      const mirror = (pts) => pts.map(([x, y]) => [2 * hx - x, y]);
      let body = [], behind = null, inner = null, seams = [], dots = [], hw = 20, bar = false;
      if (g.kind === "blazer") {
        hw = 20.5;
        // Half of it, from the back of the collar round to the middle of
        // the hem, and the other half its mirror.
        const half = [
          P(-3.5, 3.6), P(-7.5, 5), P(-15, 7.6), P(-22, 10.4),
          ...qb(P(-22, 10.4), P(-25, 32), P(-24.2, 69), 6).slice(1),
          P(-12.5, 70.5), P(-13, 66), P(-21.6, 66.5),
          ...qb(P(-21.6, 66.5), P(-22.4, 74), P(-21.8, 79.5), 3).slice(1),
          ...qb(P(-21.8, 79.5), P(-10, 80.5), P(-4.5, 79.5), 4).slice(1),
          ...qb(P(-4.5, 79.5), P(-1, 78.5), P(0, 76), 3).slice(1),
        ];
        body = half.concat(mirror(half).reverse().slice(1));
        seams = [
          // The sleeves' inner edges, and their cuffs.
          ...[-1, 1].map((sd) => qb(P(sd * 17, 29), P(sd * 14, 50), P(sd * 12.6, 70.2), 5)),
          ...[-1, 1].map((sd) => [P(sd * 12.8, 66.6), P(sd * 24.4, 65.6)]),
          // The lapels: down from the collar to the notch, out to the
          // point, and in to the button where the fronts cross.
          ...[-1, 1].map((sd) => [P(sd * 3.5, 3.6), P(sd * 5.4, 17), P(sd * 8.6, 18.6), P(sd * 10.8, 20.4), P(sd * 1.2, 44)]),
          [P(-5.4, 17), P(-7.4, 16.4)], [P(5.4, 17), P(7.4, 16.4)],
          // The front edge below the button, curving away to the hem.
          qb(P(0.8, 44), P(0.4, 70), P(-4.5, 79.5), 5),
          // Flap pockets, and the breast pocket's welt.
          [P(-18.6, 57.6), P(-9.4, 57.6), P(-9.4, 61), P(-18.6, 61), P(-18.6, 57.6)],
          [P(9.4, 57.6), P(18.6, 57.6), P(18.6, 61), P(9.4, 61), P(9.4, 57.6)],
          [P(9, 31), P(16, 30.4)],
        ];
        dots = [P(1.2, 44), P(1.2, 54.5)];
      } else if (g.kind === "dress") {
        hw = 16.5;
        // Short sleeves, a scooped neck, fitted to the waist and falling
        // to a full skirt.
        const half = [
          P(-6.5, 4.8), P(-11.5, 7), P(-18, 9.4), P(-21, 19.5), P(-15.4, 21.6),
          ...qb(P(-15.4, 21.6), P(-14, 30), P(-13, 39), 3).slice(1),
          ...qb(P(-13, 39), P(-21, 60), P(-27, 80), 5).slice(1),
          ...qb(P(-27, 80), P(-13, 82.2), P(0, 82.4), 4).slice(1),
        ];
        body = half.concat(mirror(half).reverse().slice(1), qb(P(6.5, 4.8), P(0, 17), P(-6.5, 4.8), 5).slice(1));
        // Through the scooped front, the back of it — higher at the neck,
        // and over the hanger.
        inner = [...qb(P(-6.5, 4.8), P(0, 7.2), P(6.5, 4.8), 5), ...qb(P(6.5, 4.8), P(0, 17), P(-6.5, 4.8), 5).slice(1)];
        seams = [
          qb(P(-13, 39), P(0, 41), P(13, 39), 5),
          [P(-18, 9.4), P(-15.6, 21)], [P(18, 9.4), P(15.6, 21)],
          ...[-0.5, -0.17, 0.17, 0.5].map((f) => qb(P(f * 22, 41), P(f * 30, 62), P(f * 46, 81.6), 5)),
        ];
      } else {
        hw = 20; bar = true;
        // Folded over the bar at the knee, the two legs side by side: the
        // halves with the hems hanging in front, a little apart at the
        // foot, and the halves with the waistband behind them, shorter.
        behind = [P(-13, 15), P(15.6, 15), P(15.2, 57), P(-12.6, 57)];
        body = [
          ...qb(P(-14, 17), P(-14, 12.8), P(-10, 12.8), 3),
          P(10, 12.8), ...qb(P(10, 12.8), P(14, 12.8), P(14, 17), 3).slice(1),
          P(12.6, 65), P(1.5, 65), P(0, 30), P(-1.5, 65), P(-12.6, 65),
        ];
        seams = [
          // Each leg's crease, and its hem turned up.
          [P(-7.2, 15.5), P(-7, 64.8)], [P(7.2, 15.5), P(7, 64.8)],
          [P(-12.6, 62.4), P(-1.4, 62.4)], [P(1.4, 62.4), P(12.6, 62.4)],
        ];
      }
      c.lineJoin = "round";
      // THE HANGER, under all of it: its hook over the rail, its two
      // shoulders and — for the trousers — the bar they hang over.
      c.strokeStyle = "rgba(" + WALNUT + "," + 0.78 * k * a + ")";
      c.lineWidth = 0.9;
      path([P(-hw, 14), P(0, 4.6), P(hw, 14), P(-hw, 14)]);
      c.stroke();
      const [kx, ky] = tw(P(0, 4.6)), [ox, oy] = tw([hx, hy - 3]);
      c.beginPath(); c.moveTo(kx, ky); c.lineTo(ox, oy + 1.5); c.arc(ox + 2.4, oy + 1.5, 2.4, Math.PI, Math.PI * 2.1); c.stroke();
      const solid = (pts, tone, lift) => {
        path(pts, true);
        c.fillStyle = "rgba(250, 248, 244," + 0.96 * k * a + ")";
        c.fill();
        c.fillStyle = "rgba(" + tone + "," + lift * k * a + ")";
        c.fill();
        c.strokeStyle = "rgba(" + WALNUT + "," + 0.6 * k * a + ")";
        c.lineWidth = 0.8;
        c.stroke();
      };
      if (behind) {
        solid(behind, g.tone, 0.5);
        // The waistband, and its loops.
        c.strokeStyle = "rgba(" + WALNUT + "," + 0.34 * k * a + ")";
        c.lineWidth = 0.6;
        path([P(-12.8, 53.4), P(15.4, 53.4)]); c.stroke();
        [-8, 1.5, 11].forEach((x) => { path([P(x, 53.4), P(x, 57)]); c.stroke(); });
      }
      solid(body, g.tone, 0.42);
      if (inner) solid(inner, g.tone, 0.62);
      c.strokeStyle = "rgba(" + WALNUT + "," + 0.34 * k * a + ")";
      c.lineWidth = 0.6;
      seams.forEach((sm) => { path(sm); c.stroke(); });
      c.fillStyle = "rgba(" + WALNUT + "," + 0.6 * k * a + ")";
      dots.forEach((d) => { const [x, y] = tw(d); c.fillRect(x - 0.9, y - 0.9, 1.8, 1.8); });
      // Over the bar, the fold of the trousers is round it: the bar shows
      // either side of them and not through them.
      if (bar) {
        c.strokeStyle = "rgba(" + WALNUT + "," + 0.3 * k * a + ")";
        c.lineWidth = 0.6;
        path(qb(P(-13.6, 15.6), P(0, 17.4), P(13.6, 15.6), 4)); c.stroke();
      }
    }
    /** The opening the clothes are seen through: what of them is past
        its edges is behind the doors. */
    function opening(c) {
      const corners = [[inL, doorTop], [inR, doorTop], [inR, doorBot], [inL, doorBot]].map((p) => toWindow(...p));
      c.beginPath();
      corners.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.clip();
    }

    /** One folded thing: a flat block with its folded edge rounded at one
        end, and the fold across it. */
    function folded1(c, f, k, a) {
      const drop = (1 - k) * -5;
      const [x1, y1] = toWindow(f.x, f.y - f.h + drop), [x2, y2] = toWindow(f.x + f.w, f.y + drop);
      const L = Math.min(x1, x2), R = Math.max(x1, x2), r = Math.min(3, f.h / 2);
      c.beginPath();
      if (f.open < 0) { c.moveTo(L + r, y1); c.lineTo(R, y1); c.lineTo(R, y2); c.lineTo(L + r, y2); c.arc(L + r, (y1 + y2) / 2, (y2 - y1) / 2, Math.PI / 2, Math.PI * 1.5); }
      else { c.moveTo(R - r, y1); c.lineTo(L, y1); c.lineTo(L, y2); c.lineTo(R - r, y2); c.arc(R - r, (y1 + y2) / 2, (y2 - y1) / 2, Math.PI / 2, -Math.PI / 2, true); }
      c.closePath();
      c.fillStyle = "rgba(250, 248, 244," + 0.94 * k * a + ")";
      c.fill();
      c.fillStyle = "rgba(" + f.tone + "," + 0.5 * k * a + ")";
      c.fill();
      c.strokeStyle = "rgba(" + WALNUT + "," + 0.56 * k * a + ")";
      c.lineWidth = 0.7;
      c.stroke();
      // The fold: a line along the middle from the folded edge.
      c.strokeStyle = "rgba(" + WALNUT + "," + 0.26 * k * a + ")";
      c.beginPath();
      const my = (y1 + y2) / 2 + 0.5;
      if (f.open < 0) { c.moveTo(L + r + 2, my); c.lineTo(L + (R - L) * 0.62, my); }
      else { c.moveTo(R - r - 2, my); c.lineTo(R - (R - L) * 0.62, my); }
      c.stroke();
    }

    const powder = [];
    let lastPuff = 0;
    // On the right of the window it is drawn the other way round, so its
    // open door always faces into the page.
    const toWindow = (x, y) => [left + (abstraitSide < 0 ? x : wide - x) + (y * lean), baseY + y];
    const sway = (age, phase, up) => Math.sin(age / 2100 + phase) * IRIS_SWAY * up;
    const rgba = (tone, k) => "rgba(" + tone + "," + k + ")";

    /** The ground a tuft stands in: a little shadow, soil, grass, and a
        dry bit of old leaf. */
    function ground(c, cl, grown, a) {
      if (grown <= 0) return;
      const [cx, cy] = toWindow(cl.x, 0);
      c.fillStyle = rgba("58, 56, 44", 0.16 * grown * a);
      c.beginPath(); c.ellipse(cx, cy, 12, 2.4, 0, 0, Math.PI * 2); c.fill();
      cl.soil.forEach((p) => {
        const [x, y] = toWindow(p.x, p.y);
        c.fillStyle = rgba(SOIL, p.k * grown * a);
        c.fillRect(x - p.s / 2, y - p.s / 2, p.s, p.s);
      });
      c.lineWidth = 0.7;
      c.strokeStyle = rgba(DRY, 0.5 * grown * a);
      cl.litter.forEach((l) => {
        const [x1, y1] = toWindow(l.x, -0.5);
        const [x2, y2] = toWindow(l.x + Math.cos(l.ang) * l.long, -0.5 + Math.sin(l.ang) * l.long * 0.3);
        c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + l.curl, x2, y2); c.stroke();
      });
      c.strokeStyle = rgba(STEM, 0.42 * grown * a);
      c.lineWidth = 0.6;
      cl.grass.forEach((g) => {
        const len = g.long * grown;
        const [x1, y1] = toWindow(g.x, 0);
        const [x2, y2] = toWindow(g.x + Math.sin(g.tilt) * len + g.bend * len * 0.4, -Math.cos(g.tilt) * len);
        const [mx, my] = toWindow(g.x + Math.sin(g.tilt) * len * 0.5 + g.bend * len * 0.3, -Math.cos(g.tilt) * len * 0.5);
        c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
      });
    }

    /** A sword leaf out of the crown: a centre line bending twice (and
        flopping over, for some), a blade narrow at the base, broad a
        little way up and tapering to the tip, browned at the tip for
        some, a paler midrib for others. */
    function leaf(c, lf, grown, age, a) {
      const len = lf.long * grown;
      if (len < 2) return;
      const N = 12, sw = Math.sin(age / 2100 + lf.phase) * 0.035;
      const pts = [[lf.x, lf.y, lf.tilt]];
      let x = lf.x, y = lf.y;
      for (let i = 1; i <= N; i++) {
        const t = i / N;
        let ang = lf.tilt + lf.c1 * t + lf.c2 * t * t + sw * t;
        if (lf.flop && t > lf.flop.at) ang += lf.flop.by * ease(((t - lf.flop.at) / (1 - lf.flop.at)) * 1.6);
        x += (Math.sin(ang) * len) / N;
        y -= (Math.cos(ang) * len) / N;
        pts.push([x, y, ang]);
      }
      const half = (t) => (lf.broad * (0.3 + 0.7 * Math.min(1, t / 0.18)) * Math.pow(1 - t, 0.75)) / 2;
      const L = [], R = [];
      pts.forEach(([px, py, ang], i) => {
        const w = half(i / N), nx = Math.cos(ang), ny = Math.sin(ang);
        L.push(toWindow(px - nx * w, py - ny * w));
        R.push(toWindow(px + nx * w, py + ny * w));
      });
      const outline = (from) => {
        c.beginPath();
        c.moveTo(L[from][0], L[from][1]);
        for (let i = from + 1; i <= N; i++) c.lineTo(L[i][0], L[i][1]);
        for (let i = N; i >= from; i--) c.lineTo(R[i][0], R[i][1]);
        c.closePath();
      };
      outline(0);
      c.fillStyle = rgba(lf.tone, lf.shade * a);
      c.fill();
      c.strokeStyle = rgba(lf.tone, (lf.shade + 0.3) * a);
      c.lineWidth = 0.7;
      c.stroke();
      if (lf.dry && grown > 0.9) {
        outline(Math.round(N * (1 - lf.dry)));
        c.fillStyle = rgba(DRY, 0.5 * a);
        c.fill();
      }
      if (lf.rib) {
        c.strokeStyle = rgba("196, 204, 176", 0.3 * a);
        c.lineWidth = 0.6;
        c.beginPath();
        for (let i = 1; i < N - 1; i++) {
          const [px, py] = toWindow(pts[i][0], pts[i][1]);
          if (i === 1) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
    }

    /** One petal from the heart of the flower: broad a little way out,
        its end a little waved. */
    function petal(c, x, y, ang, long, fat, wave) {
      const ca = Math.cos(ang), sa = Math.sin(ang), px = -sa, py = ca, w = long * fat;
      const tip = [x + ca * long, y + sa * long];
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + ca * long * 0.45 + px * w, y + sa * long * 0.45 + py * w, tip[0] + px * w * 0.45, tip[1] + py * w * 0.45);
      c.quadraticCurveTo(tip[0] + ca * (w * 0.35 + wave), tip[1] + sa * (w * 0.35 + wave), tip[0] - px * w * 0.45, tip[1] - py * w * 0.45);
      c.quadraticCurveTo(x + ca * long * 0.45 - px * w, y + sa * long * 0.45 - py * w, x, y);
      c.fill();
      c.stroke();
    }

    /** A stem rising past the leaves, a bract part way up it, and what is
        at the top of it. */
    function stem(c, st, grown, open, age, a) {
      const len = st.long * grown;
      if (len < 2) return;
      const s = sway(age, st.phase, len / (tall * 0.3));
      const dx = Math.sin(st.tilt), dy = -Math.cos(st.tilt);
      const at = (t) => toWindow(st.x + dx * len * t + st.bend * len * 0.3 * Math.sin(t * Math.PI * 0.9) + s * t * t, dy * len * t);
      const [bx, by] = at(0), [cx2, cy2] = at(0.5), [tx, ty] = at(1);
      c.strokeStyle = rgba(STEM, 0.62 * a);
      c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(cx2 * 2 - (bx + tx) / 2, cy2 * 2 - (by + ty) / 2, tx, ty); c.stroke();
      // The bract, clasping the stem part way up.
      if (grown > st.bract) {
        const [kx, ky] = at(st.bract);
        const side = st.tilt >= 0 ? 1 : -1;
        c.fillStyle = rgba(STEM, 0.3 * a);
        c.beginPath(); c.moveTo(kx, ky + 6); c.quadraticCurveTo(kx + side * 5, ky - 4, kx + side * 3, ky - 14); c.quadraticCurveTo(kx + side * 1, ky - 3, kx, ky + 6); c.fill(); c.stroke();
      }
      if (grown < 0.98) return;
      // The spathe: a small sheath where the flower leaves the stem.
      c.fillStyle = rgba(STEM, 0.4 * a);
      c.beginPath(); c.moveTo(tx - 2, ty + 9); c.lineTo(tx + 1.5, ty - 2); c.lineTo(tx + 3.5, ty + 7); c.closePath(); c.fill(); c.stroke();
      const r = st.size;
      if (st.bud || open < 0.35) {
        // SHUT: a furled bud, pointing up, a little twisted.
        const h = r * (0.9 + (st.bud ? 0 : open * 0.6));
        c.fillStyle = rgba(IRIS, 0.34 * a);
        c.strokeStyle = rgba(IRIS, 0.7 * a);
        c.lineWidth = 0.9;
        c.beginPath();
        c.moveTo(tx, ty);
        c.quadraticCurveTo(tx - r * 0.34, ty - h * 0.5, tx + st.turn * 6, ty - h);
        c.quadraticCurveTo(tx + r * 0.3, ty - h * 0.45, tx, ty);
        c.fill(); c.stroke();
        c.strokeStyle = rgba(IRIS, 0.4 * a);
        c.beginPath(); c.moveTo(tx + 0.5, ty - 2); c.quadraticCurveTo(tx + r * 0.12, ty - h * 0.5, tx + st.turn * 6, ty - h); c.stroke();
        return;
      }
      // OPEN: three falls hanging down and out, veined, the gold beard
      // on each and a pale style arm over it; three standards cupped
      // upright. Each its own length and angle.
      const o = (open - 0.35) / 0.65;
      const fx = tx, fy = ty - r * 0.35;
      c.lineWidth = 0.9;
      st.falls.forEach((f) => {
        const ang = Math.PI / 2 + f.k * (0.55 + 0.45 * o) + st.turn + f.ang;
        const long = r * (f.k ? 1.35 : 1.05) * f.long * (0.5 + 0.5 * o);
        c.fillStyle = rgba(IRIS, 0.3 * a);
        c.strokeStyle = rgba(IRIS, 0.72 * a);
        petal(c, fx, fy, ang, long, f.fat, f.wave);
        // Veins, and the beard.
        c.strokeStyle = rgba(IRIS, 0.42 * a * o);
        c.lineWidth = 0.5;
        [-0.16, 0, 0.16].forEach((v) => {
          c.beginPath(); c.moveTo(fx + Math.cos(ang) * long * 0.2, fy + Math.sin(ang) * long * 0.2);
          c.lineTo(fx + Math.cos(ang + v) * long * 0.62, fy + Math.sin(ang + v) * long * 0.62); c.stroke();
        });
        c.lineWidth = 0.9;
        c.fillStyle = rgba(BEARD, 0.6 * a * o);
        for (let d = 0.16; d < 0.5; d += 0.07) {
          const j = Math.sin(d * 97 + f.ang * 40) * 0.8;
          c.fillRect(fx + Math.cos(ang) * long * d - 0.6 + j, fy + Math.sin(ang) * long * d - 0.6 - j, 1.2, 1.2);
        }
        c.fillStyle = rgba("214, 206, 230", 0.4 * a * o);
        c.strokeStyle = rgba(IRIS, 0.4 * a * o);
        petal(c, fx, fy, ang, long * 0.5, 0.22, 0);
      });
      st.stds.forEach((f) => {
        const ang = -Math.PI / 2 + f.k * 0.32 * o + st.turn + f.ang;
        c.fillStyle = rgba(IRIS, 0.2 * a);
        c.strokeStyle = rgba(IRIS, 0.66 * a);
        petal(c, fx, fy, ang, r * (f.k ? 1.05 : 1.25) * f.long * (0.6 + 0.4 * o), f.fat, -0.5);
      });
    }

    return {
      box: { left: left - 30, right: left + wide + 40, top: baseY - tall - 40, bottom: baseY },
      draw(c, age, a) {
        c.save();
        const built = ease(age / ARMOIRE_BUILD);
        const reach = built * 1.15;
        // THE ARMOIRE, each line grown from its lower end as far as the
        // build has reached.
        c.lineCap = "round";
        lines.forEach((l) => {
          const k = Math.max(0, Math.min(1, (reach - l.from) / Math.max(0.06, l.to - l.from)));
          l.k = k;
          if (k <= 0) return;
          const upTo = l.len * k;
          c.strokeStyle = "rgba(" + WALNUT + "," + (0.66 * l.weight * a) + ")";
          c.lineWidth = 1.1;
          c.beginPath();
          let [x, y] = toWindow(l.pts[0][0], l.pts[0][1]);
          c.moveTo(x, y);
          for (let i = 1; i < l.pts.length; i++) {
            const seg = l.at[i] - l.at[i - 1];
            if (l.at[i] <= upTo || seg <= 0) {
              [x, y] = toWindow(l.pts[i][0], l.pts[i][1]);
              c.lineTo(x, y);
              continue;
            }
            const t = (upTo - l.at[i - 1]) / seg;
            [x, y] = toWindow(l.pts[i - 1][0] + (l.pts[i][0] - l.pts[i - 1][0]) * t, l.pts[i - 1][1] + (l.pts[i][1] - l.pts[i - 1][1]) * t);
            c.lineTo(x, y);
            break;
          }
          c.stroke();
        });
        // The inside, a faint tone once the door has been drawn.
        const door = ease((reach - (-doorBot / tall)) / 0.3);
        if (door > 0) {
          const [x1, y1] = toWindow(inL, doorTop), [x2, y2] = toWindow(inR, doorBot);
          c.fillStyle = "rgba(20, 16, 14," + (0.05 * door * a) + ")";
          c.fillRect(x1, y1, x2 - x1, y2 - y1);
          // THE CLOTHES: the folded ones on the shelf, the three on their
          // hangers back to front, seen through the opening, and the
          // stack on the floor in front of them.
          folded.forEach((f) => { const k = ease((age - f.at) / 450); if (k > 0) folded1(c, f, k, a * door); });
          c.save();
          opening(c);
          garments.forEach((g) => { const k = ease((age - g.at) / 550); if (k > 0) garment(c, g, k, age, a * door); });
          c.restore();
          floorStack.forEach((f) => { const k = ease((age - f.at) / 450); if (k > 0) folded1(c, f, k, a * door); });
        }
        // A speck at every joint the lines have reached.
        c.fillStyle = "rgba(" + WALNUT + "," + (0.85 * a) + ")";
        joints.forEach((j) => {
          if (j.l.k <= 0 || j.at > j.l.len * j.l.k + 0.01) return;
          const [x, y] = toWindow(j.x, j.y);
          c.fillRect(x - 1, y - 1, 2, 2);
        });

        // THE IRISES: the ground, the leaves, then the stems, then the
        // flowers opening.
        const since = age - IRIS_FROM;
        if (since > 0) clumps.forEach((cl) => {
          ground(c, cl, ease(since / 700), a);
          cl.leaves.forEach((lf) => leaf(c, lf, ease((since - lf.delay) / 1500), age, a));
          cl.stems.forEach((st) => stem(c, st,
            ease((since - IRIS_STEMS_AFTER - st.delay) / 1500),
            ease((since - IRIS_OPEN_AFTER - st.delay) / 1400), age, a));
        });

        // THE ORRIS POWDER, out of the gap: a speck at a time, drifting
        // out and up, slowing, fading.
        if (door > 0.8 && age - lastPuff > POWDER_EVERY) {
          lastPuff = age;
          const gy = rand(doorTop + 20, doorBot - 20);
          powder.push({ x: hinge + rand(0, 4), y: gy, born: age, vx: rand(0.008, 0.03), vy: -rand(0.004, 0.016), s: rand(0.9, 1.8), life: rand(3000, 5200) });
        }
        for (let i = powder.length - 1; i >= 0; i--) {
          const p = powder[i], t = age - p.born;
          if (t > p.life) { powder.splice(i, 1); continue; }
          const k = 1 - Math.exp(-t / 1600);
          const [x, y] = toWindow(p.x + p.vx * 1600 * k * 3 + Math.sin(t / 600 + p.y) * 3, p.y + p.vy * 1600 * k * 3);
          const q = t / p.life;
          c.fillStyle = "rgba(" + ORRIS + "," + (0.72 * a * Math.min(1, t / 400) * (1 - q)) + ")";
          c.fillRect(x, y, p.s, p.s);
        }
        c.restore();
      },
    };
  }

  function drip() {
    const x = (abstraitSide < 0 ? W * 0.86 : W * 0.14) + rand(-12, 12);
    // THE BEAKER at the foot of the window — the same one, drawn by the
    // same script (beaker.js), as the house's own page has at the foot of
    // its drip.
    const floor = H - Math.max(26, H * 0.05);
    const beaker = window.Beaker ? window.Beaker.make({ width: Math.max(44, Math.min(66, W * 0.045)), fill: BEAKER_FILL, spillMost: BEAKER_SPILL_MOST, wet: DRIP_INK }) : null;
    const top = beaker ? floor - beaker.height : floor;
    const g = (2 * (top - 12)) / (DRIP_FALL * DRIP_FALL);
    const drops = [];
    let next = 500;
    return {
      draw(c, age, a) {
        const wet = (k) => "rgba(" + DRIP_INK + "," + (k * a) + ")";
        // A drop is born at the top every so often: it gathers, then
        // lets go.
        if (age >= next) {
          drops.push({ born: age, hang: rand(DRIP_HANG[0], DRIP_HANG[1]) });
          next = age + rand(DRIP_EVERY[0], DRIP_EVERY[1]);
        }
        // What clings along the top edge, always.
        c.fillStyle = wet(0.4);
        c.beginPath(); c.ellipse(x, 0, 6, 3, 0, 0, Math.PI * 2); c.fill();
        c.fillRect(x - 0.6, 0, 1.2, 9);
        const surface = beaker ? beaker.surface(floor) : floor;
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i], t = age - d.born;
          if (t < d.hang) {
            const r = 1 + 2.6 * ease(t / d.hang);
            c.fillStyle = wet(0.5);
            c.beginPath(); c.ellipse(x, 9 + r, r * 0.85, r * 1.1, 0, 0, Math.PI * 2); c.fill();
            continue;
          }
          const f = t - d.hang;
          const y = 12 + 0.5 * g * f * f;
          if (y >= surface) {
            drops.splice(i, 1);
            if (beaker) beaker.land(age);
            continue;
          }
          if (window.Beaker) window.Beaker.drop(c, x, y, a, g * f * 6, 1, DRIP_INK);
        }
        if (beaker) beaker.draw(c, x, floor, age, a, 1);
      },
    };
  }

  // ---------- TALE PARFUMS: doodles, drawing themselves in ----------
  const DOODLES = {
    star: () => { const p = []; for (let i = 0; i <= 10; i++) { const r = i % 2 ? 20 : 48; const t = -Math.PI / 2 + (i * Math.PI) / 5; p.push([50 + Math.cos(t) * r, 52 + Math.sin(t) * r]); } return [p]; },
    heart: () => { const p = []; for (let i = 0; i <= 28; i++) { const t = (i / 28) * Math.PI * 2; p.push([50 + 16 * Math.pow(Math.sin(t), 3) * 2.4, 48 - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 2.4]); } return [p]; },
    moon: () => { const p = []; for (let i = 0; i <= 20; i++) { const t = -Math.PI / 2 + (i / 20) * Math.PI; p.push([50 + Math.cos(t) * 40, 50 + Math.sin(t) * 40]); } for (let i = 20; i >= 0; i--) { const t = -Math.PI / 2 + (i / 20) * Math.PI; p.push([40 + Math.cos(t) * 26, 50 + Math.sin(t) * 40]); } return [p]; },
    spiral: () => { const p = []; for (let i = 0; i <= 40; i++) { const t = i / 40 * Math.PI * 5; const r = 4 + i * 1.05; p.push([50 + Math.cos(t) * r, 50 + Math.sin(t) * r]); } return [p]; },
    flower: () => { const s = []; for (let k = 0; k < 5; k++) { const p = []; const c = (k / 5) * Math.PI * 2; for (let i = 0; i <= 12; i++) { const t = (i / 12) * Math.PI * 2; const x = 18 + Math.cos(t) * 16, y = Math.sin(t) * 9; p.push([50 + Math.cos(c) * x - Math.sin(c) * y, 50 + Math.sin(c) * x + Math.cos(c) * y]); } s.push(p); } return s; },
    sparkle: () => [[[50, 8], [50, 92]], [[8, 50], [92, 50]], [[24, 24], [76, 76]], [[76, 24], [24, 76]]],
    drop: () => { const p = [[50, 10]]; for (let i = 0; i <= 16; i++) { const t = Math.PI * (i / 16); p.push([50 + Math.cos(t) * 24, 62 + Math.sin(t) * 24]); } p.push([50, 10]); return [p]; },
  };
  function doodle() {
    const size = rand(34, 64);
    const at = spot(size * 0.6);
    if (!at) return null;
    const name = pick(Object.keys(DOODLES));
    const strokes = DOODLES[name]().map((line) => line.map(([x, y]) => [x + rand(-2.4, 2.4), y + rand(-2.4, 2.4)]));
    const fill = name === "heart" ? TALE_PEACH : name === "flower" || name === "drop" ? TALE_GREEN : null;
    const tilt = rand(-0.3, 0.3);
    return {
      life: rand(5000, 7500),
      draw(c, age, a) {
        const drawn = ease(age / 1100);
        c.save();
        c.translate(at.x, at.y);
        c.rotate(tilt);
        c.scale(size / 100, size / 100);
        c.translate(-50, -50);
        if (fill) {
          c.fillStyle = "rgba(" + fill + "," + (0.8 * a * drawn) + ")";
          strokes.forEach((line) => { c.beginPath(); line.forEach(([x, y], k) => (k ? c.lineTo(x + 3, y + 3) : c.moveTo(x + 3, y + 3))); c.fill(); });
        }
        c.strokeStyle = "rgba(43, 38, 34," + (0.8 * a) + ")";
        c.lineWidth = 2.6 * 100 / size;
        c.lineCap = "round";
        c.lineJoin = "round";
        strokes.forEach((line) => {
          const upto = Math.max(1, Math.round(line.length * drawn));
          c.beginPath();
          for (let k = 0; k < upto; k++) (k ? c.lineTo : c.moveTo).call(c, line[k][0], line[k][1]);
          c.stroke();
        });
        c.restore();
      },
    };
  }

  // ---------- TOMBSTONE: roots, flowers ----------
  // It was stones standing up out of mist for a round; the owner asked
  // for "something different". So: roots creeping in from the edges of
  // the page with small red flowers opening at their tips — the house's
  // card for Evergrow, "Fade and flourish, forever growing".
  //
  // THE NAMES ARE GONE. For three rounds the house's own five names were
  // cut into the wall letter by letter, as an epitaph is, and worn away
  // again — each once, kept off the houses and apart from each other. The
  // owner, the night of 2026-09-25: "Remove the names of the fragrances
  // that pop up with the tombstone hover". Nothing of it is left here
  // (no `epitaph`, `EPITAPHS` or `NAME_APART`).
  //
  // `readAround` is the boxes of the houses on the page, handed in by the
  // page that asks for the motifs; ADAR's wells keep clear of them.
  let readAround = [];
  function roots() {
    // In from one of the four edges, mostly the bottom.
    const edge = Math.random() < 0.55 ? "bottom" : pick(["left", "right", "top"]);
    let x, y, dir;
    if (edge === "bottom") { x = rand(0, W); y = H + 4; dir = -Math.PI / 2; }
    // From the top, from the very top edge of the window — the owner's
    // picture showed them starting below it, where the chrome's band ends.
    else if (edge === "top") { x = rand(0, W); y = -4; dir = Math.PI / 2; }
    else if (edge === "left") { x = -4; y = rand(CHROME, H); dir = 0; }
    else { x = W + 4; y = rand(CHROME, H); dir = Math.PI; }
    // The whole root is worked out at birth, as segments with the time
    // each is reached; drawing it is drawing the segments reached so far.
    const segs = [];
    const tips = [];
    const grow = (px, py, d, len, width, at, depth) => {
      let cx = px, cy = py, t = at;
      const steps = Math.round(len / 7);
      for (let s = 0; s < steps; s++) {
        d += (Math.random() - 0.5) * 0.5;
        const nx = cx + Math.cos(d) * 7, ny = cy + Math.sin(d) * 7;
        segs.push({ x0: cx, y0: cy, x1: nx, y1: ny, t, w: width * (1 - s / steps * 0.7) });
        cx = nx; cy = ny; t += 38;
        if (depth < 3 && Math.random() < 0.09) {
          grow(cx, cy, d + (Math.random() < 0.5 ? -1 : 1) * rand(0.5, 1.1), len * rand(0.35, 0.6), width * 0.6, t, depth + 1);
        }
      }
      tips.push({ x: cx, y: cy, t, bloom: Math.random() < 0.55 });
    };
    grow(x, y, dir, rand(140, 300), rand(1.6, 2.6), 0, 0);
    return {
      flowers: tips,   // where its petals fall from — see petal()
      life: rand(7000, 9500),
      draw(c, age, a) {
        c.lineCap = "round";
        for (const s of segs) {
          if (s.t > age) continue;
          if (!clearOf((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, 2)) continue;
          c.strokeStyle = "rgba(92, 70, 52," + (0.7 * a) + ")";
          c.lineWidth = s.w;
          c.beginPath();
          c.moveTo(s.x0, s.y0);
          c.lineTo(s.x1, s.y1);
          c.stroke();
        }
        for (const tip of tips) {
          if (!tip.bloom || tip.t > age || !clearOf(tip.x, tip.y, 6)) continue;
          const open = ease((age - tip.t) / 900);
          for (let k = 0; k < 5; k++) {
            const pa = (k / 5) * Math.PI * 2 + tip.x;
            c.fillStyle = "rgba(" + PETAL + "," + (0.78 * a) + ")";
            c.beginPath();
            c.ellipse(tip.x + Math.cos(pa) * 3 * open, tip.y + Math.sin(pa) * 3 * open, 2.8 * open, 1.6 * open, pa, 0, Math.PI * 2);
            c.fill();
          }
          c.fillStyle = "rgba(60, 30, 20," + (0.8 * a) + ")";
          c.fillRect(tip.x - 1, tip.y - 1, 2, 2);
        }
      },
    };
  }
  // PETALS, falling from the flowers and gathering on the ground. The
  // owner: "I want some of the red petals to fall, and then not be removed
  // Unless hovered away, so that if you keep hovering tombstone, then the
  // red petals will eventually be collected on the ground." So a petal has
  // no life of its own: it leaves an open flower, tumbles down, and once
  // it has landed it lies there until the house is left. `heap` is how
  // high the pile already stands every few pixels across, so a petal
  // lands ON the ones before it and the pile grows into a drift along the
  // foot of the window.
  const HEAP_STEP = 6;
  let heap = [];
  function petal() {
    const now = performance.now();
    const open = [];
    things.forEach((t) => {
      if (!t.flowers || t.ending) return;
      t.flowers.forEach((tip) => { if (tip.bloom && now - t.born > tip.t + 900 && tip.y < H) open.push(tip); });
    });
    if (!open.length) return null;
    const from = pick(open);
    const fall = rand(40, 70), sway = rand(8, 20), spin = rand(1.5, 3.5), phase = rand(0, 6.28);
    const tilt = rand(0, Math.PI);
    let landed = null;
    return {
      petal: true,
      draw(c, age, a) {
        let x, y, turn, flat;
        if (landed) {
          ({ x, y, turn } = landed);
          flat = 1;
        } else {
          const s = age / 1000;
          y = Math.max(from.y, 0) + s * fall;
          x = Math.min(W - 2, Math.max(2, from.x + Math.sin(s * 1.6 + phase) * sway));
          turn = tilt + s * spin;
          flat = Math.abs(Math.cos(s * spin * 1.3 + phase));
          const b = Math.floor(x / HEAP_STEP);
          const ground = H - 3 - (heap[b] || 0);
          if (y >= ground) {
            // It lands on the pile, and the pile rises there — a little
            // to either side as well, so it heaps rather than stacks.
            heap[b] = (heap[b] || 0) + 1.2;
            heap[b - 1] = (heap[b - 1] || 0) + 0.45;
            heap[b + 1] = (heap[b + 1] || 0) + 0.45;
            landed = { x, y: ground, turn: rand(-0.6, 0.6) };
            ({ x, y, turn } = landed);
            flat = 1;
          }
        }
        c.fillStyle = "rgba(" + PETAL + "," + ((landed ? 0.72 : 0.82) * a) + ")";
        c.beginPath();
        c.ellipse(x, y, 3.1, 1.8 * Math.max(0.22, flat), turn, 0, Math.PI * 2);
        c.fill();
      },
    };
  }
  function soil() {
    const at = spot(2, H * 0.3, H);
    if (!at) return null;
    return {
      life: rand(3000, 5000),
      draw(c, age, a) {
        c.fillStyle = "rgba(92, 70, 52," + (0.45 * a) + ")";
        c.fillRect(at.x + Math.sin(age / 600 + at.y) * 3, at.y - age * 0.006, 1.6, 1.6);
      },
    };
  }

  // ---------- QIMU & MUSICIANS: real music, written out on short staves and loose on the page ----------
  // The owner, first: "make it so that it is 5 lines like music sheets,
  // and add ephemeral notes to that"; then "more subtle and way less
  // movement"; then "make it complex ... sometimes they are in the 5 line
  // grid, while othertimes it is just complex notes popping up
  // spontaneously". Then, of the staves that ran the width of the window
  // with every marking a score can carry: "make it shorter lines, so it
  // dosnt span across the entire page ... more subtle ... not so in your
  // face. also remove all the dynamic elements of the compositions, such
  // as the trills and whatnot." Then (2026-09-27), once the house's own
  // page had been made real music that plays: "Real music, silent". And
  // last (2026-09-28), of the house's page: "actually find sheet music
  // from some obscure piano pieces and display that". So:
  //
  //   THE STAVES are short — a phrase, a few bars, never more than about
  //   a third of the window — and written out left to right as a score is
  //   read: a clef, a key signature and a time signature, and then bars
  //   of A REAL PIECE, note for note as its score has them — the same
  //   pieces as the house's own page (qimu-pieces.js: since 2026-10-01
  //   pieces from all over the world — for the piano, the guitar on its
  //   octave treble, and drum grooves on a percussion stave), from a bar
  //   of its opening, engraved by the house page's
  //   own engraver (`qimu.js`), copied here word for word because no page
  //   script knows about another (a test keeps the two the same). Now and
  //   then two staves braced — a piano's grand staff — carrying both
  //   hands. Every accidental, beam, tie and slur the score has; NO
  //   EXPRESSION MARKS — no dynamics, trills or tempo words. The notes,
  //   their rhythm, and the lines they stand on.
  //   THE LOOSE MUSIC is a bar of the right hand of one of them with no
  //   staff, popping up on the page and gone again.
  //   SILENT, and nameless. Nothing here sounds, and no piece is named:
  //   the house's own page is where a stave pointed at plays, and says
  //   what it is.
  //   THE TWO TAKE TURNS (`QIMU_STAVES_MS`, `QIMU_LOOSE_MS`).
  //
  // All of it faint (`QIMU_LINE`, `QIMU_INK`) and still: a thing is
  // written where it stands and stays there until it goes. All of it
  // drawn here in paths, because a music font cannot be counted on.
  // Without qimu-pieces.js, Qimu is rested on to nothing.
  const PIECES = window.QIMU_PIECES || [];
  const staves = [];                     // standing now, kept clear of each other
  const passages = [];                   // and the loose music, likewise
  const GAP = 7;                         // between one line of a stave and the next
  const QIMU_STAVES_MS = 9000;
  const QIMU_LOOSE_MS = 6000;
  const QIMU_WRITE_MS = 2600;            // a stave written out, end to end
  const QIMU_LINE = 0.18;                // how strong a stave's lines are
  const QIMU_INK = 0.3;                  // and what is written on it
  const QIMU_LONG = [0.2, 0.32];         // a stave's length, of the window's width
  const QIMU_GRAND = 0.35;               // how many staves are a braced pair
  let qimuSince = 0;
  const qimuMode = () => ((performance.now() - qimuSince) % (QIMU_STAVES_MS + QIMU_LOOSE_MS)) < QIMU_STAVES_MS ? "staves" : "loose";

  // ============================================================
  // THE ENGRAVER — from here to "THE ENGRAVER ENDS", word for word the
  // same in qimu.js and motifs.js. The two pages engrave the same music
  // and no page script knows about another, so it is written twice, and a
  // test keeps the two the same: a fix to one is a fix to both. What is
  // outside it is each page's own — the size of a stave (`GAP`), where the
  // staves stand, and how they are drawn and played.
  //
  // THE MUSIC is `QIMU_PIECES` (qimu-pieces.js): the openings of pieces
  // from all over the world — for the piano, for the guitar, and grooves
  // for the drums — note for note as their scores have them (or, for the
  // drums, as they were played). A PITCH is a STEP — how many letters
  // above middle C (C4 is 0, D4 1, C5 7, B3 −1) — and an ALTER (−1 a
  // flat, 1 a sharp), printed where the step stands on its stave with
  // whatever sign the score puts before it. Each hand is in a CLEF
  // (`clef`, a letter a hand: G the treble, F the bass, g a guitar's
  // treble, sounding an octave under where it is written, X a drum
  // stave's); a DRUM's note says which drum (`dr`), stands where a drum
  // stave puts it, and is drawn as a cross where it is a cymbal, in
  // brackets where it is a ghost. Everything is drawn in paths, because a
  // music font cannot be counted on.
  // ============================================================
  const RX = GAP * 0.6, RY = GAP * 0.42;
  const yAt = (top, p) => top + 4 * GAP - p * GAP / 2;   // p: 0 the bottom line, 8 the top
  const mLine = (c, x1, y1, x2, y2, w) => { c.lineWidth = w || 1; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
  function mHead(c, x, y, open) {
    c.beginPath();
    c.ellipse(x, y, RX, RY, -0.35, 0, Math.PI * 2);
    if (open) { c.lineWidth = 1; c.stroke(); } else c.fill();
  }
  function mWhole(c, x, y) {
    c.lineWidth = 1.2;
    c.beginPath();
    c.ellipse(x, y, RX * 1.15, RY * 1.05, 0, 0, Math.PI * 2);
    c.stroke();
  }
  function mBeamLine(c, x1, y1, x2, y2) {
    c.beginPath();
    c.moveTo(x1, y1 - 1.1); c.lineTo(x2, y2 - 1.1); c.lineTo(x2, y2 + 1.1); c.lineTo(x1, y1 + 1.1);
    c.closePath();
    c.fill();
  }
  function mFlag(c, x, y, up, n) {
    c.lineWidth = 1;
    for (let i = 0; i < n; i++) {
      const y0 = y + (up ? 1 : -1) * i * GAP * 0.6;
      c.beginPath();
      c.moveTo(x, y0);
      c.bezierCurveTo(x + GAP * 0.9, y0 + (up ? 1 : -1) * GAP * 0.8, x + GAP * 0.9, y0 + (up ? 1 : -1) * GAP * 1.6, x + GAP * 0.5, y0 + (up ? 1 : -1) * GAP * 2.2);
      c.stroke();
    }
  }
  function mDot(c, x, y) {
    c.beginPath(); c.arc(x, y, 1.1, 0, Math.PI * 2); c.fill();
  }
  function mSharp(c, x, y) {
    mLine(c, x - 1.3, y - GAP * 1.2, x - 1.3, y + GAP * 1.3, 0.8);
    mLine(c, x + 1.3, y - GAP * 1.35, x + 1.3, y + GAP * 1.15, 0.8);
    mLine(c, x - 2.6, y - GAP * 0.35 + 0.9, x + 2.6, y - GAP * 0.35 - 0.9, 1.6);
    mLine(c, x - 2.6, y + GAP * 0.4 + 0.9, x + 2.6, y + GAP * 0.4 - 0.9, 1.6);
  }
  function mFlat(c, x, y) {
    mLine(c, x - 1.6, y - GAP * 1.8, x - 1.6, y + GAP * 0.5, 0.9);
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(x - 1.6, y + GAP * 0.5);
    c.bezierCurveTo(x + 4, y - GAP * 0.1, x + 2.2, y - GAP * 0.9, x - 1.6, y - GAP * 0.1);
    c.stroke();
  }
  function mNatural(c, x, y) {
    mLine(c, x - 1.4, y - GAP * 1.3, x - 1.4, y + GAP * 0.5, 0.8);
    mLine(c, x + 1.4, y - GAP * 0.5, x + 1.4, y + GAP * 1.3, 0.8);
    mLine(c, x - 1.4, y - GAP * 0.3 + 0.7, x + 1.4, y - GAP * 0.3 - 0.7, 1.5);
    mLine(c, x - 1.4, y + GAP * 0.35 + 0.7, x + 1.4, y + GAP * 0.35 - 0.7, 1.5);
  }
  /** A rest worth `value` semiquavers, standing where rests stand; a
      whole bar's rest is a semibreve's, whatever the bar. */
  function mRest(c, x, top, value, dotted) {
    const y = top + GAP * 2;
    const eighth = (ex, ey, tails) => {
      for (let i = 0; i < tails; i++) {
        const dy = i * GAP;
        c.beginPath(); c.arc(ex - 1.4 - i * 0.9, ey - GAP * 0.55 + dy, 1.3, 0, Math.PI * 2); c.fill();
        c.lineWidth = 1;
        c.beginPath(); c.moveTo(ex - 1.4 - i * 0.9, ey - GAP * 0.55 + dy); c.quadraticCurveTo(ex, ey - GAP * 0.35 + dy, ex + 1.6 - i * 0.9, ey - GAP * 0.8 + dy); c.stroke();
      }
      mLine(c, ex + 1.6, ey - GAP * 0.8, ex - 0.9 - (tails - 1) * 0.9, ey + GAP * (0.9 + (tails - 1) * 0.8), 1);
    };
    if (value >= 16) c.fillRect(x - 3.5, top + GAP, 7, GAP * 0.5);
    else if (value >= 8) c.fillRect(x - 3.5, y - GAP * 0.5, 7, GAP * 0.5);
    else if (value >= 4) {
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(x - 1.3, y - GAP * 1.5); c.lineTo(x + 1.9, y - GAP * 0.7); c.lineTo(x - 1.3, y + GAP * 0.1);
      c.lineTo(x + 1.9, y + GAP * 0.8); c.quadraticCurveTo(x - 2.6, y + GAP * 0.9, x, y + GAP * 1.6);
      c.stroke();
    } else if (value >= 2) eighth(x, y, 1);
    else if (value >= 1) eighth(x, y, 2);
    else eighth(x, y, 3);
    if (dotted) mDot(c, x + 5, y - GAP * 0.5);
  }
  /** A slur from one note to another, bowed clear of every note between
      them: its middle at least as far out as `clear`. */
  function mSlur(c, x1, y1, x2, y2, below, clear) {
    const lift = (below ? 1 : -1) * Math.min(GAP * 1.6, 4 + (x2 - x1) * 0.12);
    let a = y1 + lift, b = y2 + lift;
    if (clear !== undefined) {
      const k = (8 * clear - y1 - y2) / 6, now = (a + b) / 2;
      if (below ? k > now : k < now) { a += k - now; b += k - now; }
    }
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x1, y1);
    c.bezierCurveTo(x1 + (x2 - x1) * 0.25, a, x1 + (x2 - x1) * 0.75, b, x2, y2);
    c.stroke();
  }
  /** A tie: a short, flat bow from one head to the same note after it. */
  function mTie(c, x1, x2, y, below) {
    const lift = (below ? 1 : -1) * Math.min(GAP * 0.9, 2 + (x2 - x1) * 0.1);
    c.lineWidth = 0.9;
    c.beginPath();
    c.moveTo(x1, y);
    c.bezierCurveTo(x1 + (x2 - x1) * 0.2, y + lift, x1 + (x2 - x1) * 0.8, y + lift, x2, y);
    c.stroke();
  }
  function mText(c, t, x, y, px, style) {
    c.font = (style || "bold") + " " + px + "px Georgia, 'Times New Roman', serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(t, x, y);
  }
  function mTime(c, t, x, top) {
    mText(c, t[0], x, top + GAP, GAP * 2.1);
    mText(c, t[1], x, top + GAP * 3, GAP * 2.1);
  }
  function mTreble(c, x, top) {
    const G = GAP;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(x - 0.35 * G, top + 5.4 * G);
    c.quadraticCurveTo(x + 0.4 * G, top + 5.8 * G, x + 0.2 * G, top + 4.6 * G);
    c.lineTo(x - 0.05 * G, top - 1.2 * G);
    c.bezierCurveTo(x + 0.1 * G, top - 2.2 * G, x + 0.9 * G, top - 1.4 * G, x + 0.3 * G, top - 0.2 * G);
    c.bezierCurveTo(x - 0.4 * G, top + 1.0 * G, x - 1.0 * G, top + 1.9 * G, x - 0.9 * G, top + 2.9 * G);
    c.bezierCurveTo(x - 0.8 * G, top + 4.0 * G, x + 0.9 * G, top + 4.0 * G, x + 0.9 * G, top + 3.0 * G);
    c.bezierCurveTo(x + 0.9 * G, top + 2.1 * G, x - 0.3 * G, top + 2.0 * G, x - 0.25 * G, top + 2.9 * G);
    c.stroke();
    c.beginPath(); c.arc(x - 0.35 * G, top + 5.3 * G, 0.3 * G, 0, Math.PI * 2); c.fill();
  }
  /** A guitar's treble clef: the treble with an 8 under it, because it
      sounds an octave lower than it is written. */
  function mTreble8(c, x, top) {
    mTreble(c, x, top);
    mText(c, "8", x - GAP * 0.35, top + GAP * 6.4, GAP * 1.15, "normal");
  }
  /** A drum stave's clef: two thick strokes across its middle. */
  function mPerc(c, x, top) {
    c.fillRect(x - GAP * 0.55, top + GAP, GAP * 0.38, GAP * 2);
    c.fillRect(x + GAP * 0.17, top + GAP, GAP * 0.38, GAP * 2);
  }
  /** A cymbal's note: a cross where a head would be. */
  function mCross(c, x, y) {
    mLine(c, x - RX * 0.95, y - RY * 1.25, x + RX * 0.95, y + RY * 1.25, 1.1);
    mLine(c, x - RX * 0.95, y + RY * 1.25, x + RX * 0.95, y - RY * 1.25, 1.1);
  }
  /** A ghost note, barely played: its head in brackets. */
  function mGhost(c, x, y) {
    c.lineWidth = 0.8;
    c.beginPath(); c.arc(x + RX * 0.9, y, RY * 2.1, Math.PI * 0.72, Math.PI * 1.28); c.stroke();
    c.beginPath(); c.arc(x - RX * 0.9, y, RY * 2.1, -Math.PI * 0.28, Math.PI * 0.28); c.stroke();
  }
  function mBass(c, x, top) {
    const G = GAP;
    c.lineWidth = 1.3;
    c.beginPath();
    c.moveTo(x - 0.5 * G, top + 1.0 * G);
    c.bezierCurveTo(x - 0.5 * G, top - 0.1 * G, x + 1.1 * G, top - 0.2 * G, x + 1.0 * G, top + 1.2 * G);
    c.bezierCurveTo(x + 0.9 * G, top + 2.4 * G, x, top + 3.2 * G, x - 0.7 * G, top + 3.6 * G);
    c.stroke();
    c.beginPath(); c.arc(x - 0.45 * G, top + 1.0 * G, 0.32 * G, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 1.5 * G, top + 0.5 * G, 1, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(x + 1.5 * G, top + 1.5 * G, 1, 0, Math.PI * 2); c.fill();
  }

  // THE NOTES, and what a written note is worth.
  const SEMIS = [0, 2, 4, 5, 7, 9, 11];            // C D E F G A B
  const letterOf = (d) => ((d % 7) + 7) % 7;
  const midiOf = (d, alter) => 60 + 12 * Math.floor(d / 7) + SEMIS[letterOf(d)] + alter;
  // Where a step stands on its stave: the treble's bottom line is E4,
  // the bass's is G2; a guitar's music is written on the treble, and a
  // drum stave's notes stand where the treble's would.
  const posOf = (d, cf) => (cf === "F" ? d + 10 : d - 2);
  // Every length here is a whole number of 240240ths of a semiquaver — a
  // triplet's third, a quintuplet's fifth, a septuplet's seventh, the
  // eleventh and thirteenth of Liszt's runs and a demisemiquaver's half
  // all are — so a length read off the file is put back exactly on it.
  const exact = (v) => Math.round(v * 240240) / 240240;
  const DOTTED = [0.75, 1.5, 3, 6, 12, 24];
  const TWICE = [0.875, 1.75, 3.5, 7, 14, 28];
  const dotsOf = (e) => (e.trip || e.tu ? 0 : DOTTED.includes(e.dur) ? 1 : TWICE.includes(e.dur) ? 2 : 0);
  const isDotted = (e) => dotsOf(e) > 0;
  // What a note is written as: a triplet quaver is a quaver, a quintuplet
  // semiquaver a semiquaver, a dotted crotchet a crotchet with a dot.
  const valueOf = (e) => exact(e.tu ? e.dur * e.tu[0] / e.tu[1] : e.trip ? e.dur * 1.5
    : dotsOf(e) === 2 ? e.dur / 1.75 : dotsOf(e) ? e.dur / 1.5 : e.dur);
  const tailsOf = (e) => { const v = valueOf(e); return v >= 4 ? 0 : v >= 2 ? 1 : v >= 1 ? 2 : 3; };

  // A DRUM'S SOUND, as a General MIDI drum: which is struck.
  const KIT = { kick: 36, snare: 38, side: 37, tom1: 48, tom2: 45, tom3: 43, hh: 42, hho: 46, hhp: 44, crash: 49, ride: 51, bell: 53 };
  const CROSSED = new Set(["hh", "hho", "hhp", "crash", "ride", "bell", "side"]);
  /** What a note of a chord sounds: its pitch (a guitar's an octave
      under where it is written), or the drum it strikes. */
  const soundOf = (e, i) => (e.kit ? KIT[e.kit[i]] : midiOf(e.ds[i], e.alter[i]) + e.oct);

  /** Bar `n` of a piece as EVENTS to lay out and engrave: each hand one
      or two VOICES — the right hand alone on a single stave, both on a
      braced pair (a guitar and a drum kit have the one). */
  function barOf(piece, n, grand) {
    const src = piece.bars[n];
    const num = Number(piece.meter[0]), den = Number(piece.meter[1]);
    const clef = piece.clef || "GF", oct = piece.inst === "guitar" ? -12 : 0;
    // The beat: a dotted crotchet in 3/8, 6/8, 9/8 and 12/8; the lower
    // number otherwise.
    const beat = den === 8 && num % 3 === 0 ? 6 : 16 / den;
    const voices = [];
    (grand && src.left ? ["right", "left"] : ["right"]).forEach((hand, h) => {
      const low = hand === "left", two = src[hand].length > 1, cf = clef[h] || (low ? "F" : "G");
      src[hand].forEach((list, vi) => voices.push({ low, vi, two, cf, list: list.map((e) => ({
        t: exact(e.t), dur: exact(e.dur), ds: e.ds || [], alter: e.al || (e.ds || []).map(() => 0), acc: e.acc || [],
        rest: !!e.rest, hidden: !!e.hidden, trip: !!e.trip, tu: e.tu || null, cf, oct,
        kit: e.dr || null, vel: e.vl || null, ghost: e.gh || null,
        // Two voices on one stave: the upper's stems up, the lower's down.
        up: two ? vi === 0 : e.up === undefined ? null : !!e.up,
        beam: e.beam ? hand + vi + ":" + e.beam : null,
        tie: !!e.tie, tied: !!e.tied, slur: !!e.slur, slurEnd: !!e.slurEnd,
        low, vi, strong: exact(e.t / beat) % 1 === 0,
      })) }));
    });
    return { n, units: src.units, pickup: !!src.pickup, meter: piece.meter, voices };
  }

  // A chord's accidentals, side by side where they would touch: which
  // column each stands in, counted out from the heads.
  function signCols(e) {
    const cols = [], col = new Map();
    e.ds.map((d, i) => [posOf(d, e.cf), i]).filter(([, i]) => e.acc[i]).sort((p, q) => q[0] - p[0]).forEach(([p, i]) => {
      let k = 0;
      while (cols[k] && cols[k].some((q) => Math.abs(q - p) < 6)) k++;
      (cols[k] = cols[k] || []).push(p);
      col.set(i, k);
    });
    return { n: cols.length, col };
  }
  const hasSecond = (e) => {
    const ps = e.ds.map((d) => posOf(d, e.cf)).sort((a, b) => a - b);
    return ps.some((p, i) => i && p - ps[i - 1] === 1);
  };

  // ============================================================
  // THE LAYOUT of a bar: where each event stands across it. Both hands
  // and all their voices share their onsets, so what sounds together
  // stands together.
  // ============================================================
  const spacing = (g) => GAP * (0.82 + 0.62 * Math.sqrt(g));
  function layBar(bar) {
    const all = bar.voices.flatMap((v) => v.list).filter((e) => !e.hidden);
    const onsets = [...new Set(all.map((e) => e.t))].sort((a, b) => a - b);
    const xs = new Map();
    let x = 8;
    onsets.forEach((t, i) => {
      const here = all.filter((e) => e.t === t);
      const signs = Math.max(0, ...here.filter((e) => !e.rest).map((e) => signCols(e).n));
      x += signs * 5.5;
      xs.set(t, x);
      const next = i + 1 < onsets.length ? onsets[i + 1] : bar.units;
      const dotted = Math.max(0, ...here.map(dotsOf)), seconds = here.some((e) => !e.rest && hasSecond(e));
      x += spacing(next - t) + dotted * 3 + (seconds ? RX * 1.4 : 0);
    });
    bar.width = x + 4;
    // A whole bar's rest stands in the middle of the bar.
    bar.voices.forEach((v) => v.list.forEach((e) => {
      e.x = e.rest && !bar.pickup && e.t === 0 && e.dur === bar.units ? bar.width / 2 : xs.get(e.t);
    }));
  }

  // ============================================================
  // ENGRAVING one bar's events into MARKS — each a thing drawn, `put` at
  // the x it stands at so a stave can be written out left to right, and
  // for a note, what it sounds (`put`'s third argument; a page that does
  // not sound takes no notice of it). `staff` false is loose music, which
  // has no lines to stand on and so no ledger lines either.
  // ============================================================
  function engrave(bar, ox, tops, put, staff) {
    let deep = tops[tops.length - 1] + 4 * GAP;
    // Which way a note's or a group's stems go: the score's own say where
    // it has one, and otherwise away from the note furthest from the
    // middle line, as an engraver's rule has it.
    const dirOf = (list, v) => {
      const said = list.find((e) => e.up !== null);
      if (said) return said.up;
      const ps = list.flatMap((e) => e.ds.map((d) => posOf(d, e.cf)));
      return ps.reduce((a, p) => (Math.abs(p - 4) > Math.abs(a - 4) ? p : a), 4) < 4;
    };
    // The heads of a note or chord, from the lowest: the upper of a
    // second stands on the far side of its stem, as it is engraved.
    const headsOf = (e, hx, top, up) => {
      const order = e.ds.map((d, i) => i).sort((i, j) => e.ds[i] - e.ds[j]);
      const ps = order.map((i) => posOf(e.ds[i], e.cf));
      const off = ps.map(() => 0);
      if (up) { for (let k = 1; k < ps.length; k++) if (ps[k] - ps[k - 1] === 1 && !off[k - 1]) off[k] = 1; }
      else { for (let k = ps.length - 2; k >= 0; k--) if (ps[k + 1] - ps[k] === 1 && !off[k + 1]) off[k] = -1; }
      return ps.map((p, k) => ({ p, i: order[k], off: off[k], x: hx + off[k] * RX * 1.85, y: yAt(top, p) }));
    };
    const signs = (e, hs, hx) => {
      const { col } = signCols(e);
      const left = hs.some((h) => h.off < 0) ? RX * 1.85 : 0;
      hs.forEach((h) => {
        const a = e.acc[h.i];
        if (!a) return;
        const ax = hx - RX - 4.5 - left - col.get(h.i) * 5.5, ay = h.y;
        put(ax, (c) => (a === "sharp" ? mSharp(c, ax, ay) : a === "flat" ? mFlat(c, ax, ay) : mNatural(c, ax, ay)));
      });
    };
    const ledgers = (hs, hx, top) => {
      if (!staff) return;
      const lo = Math.min(...hs.map((h) => h.p)), hi = Math.max(...hs.map((h) => h.p));
      const x1 = Math.min(...hs.map((h) => h.x)) - RX * 1.7, x2 = Math.max(...hs.map((h) => h.x)) + RX * 1.7;
      for (let q = -2; q >= lo; q -= 2) { const y = yAt(top, q); put(hx, (c) => mLine(c, x1, y, x2, y, 0.8)); }
      for (let q = 10; q <= hi; q += 2) { const y = yAt(top, q); put(hx, (c) => mLine(c, x1, y, x2, y, 0.8)); }
    };
    const dots = (c, e, hs) => {
      const n = dotsOf(e);
      if (!n) return;
      const dx = Math.max(...hs.map((h) => h.x)) + RX + 3;
      hs.forEach((h) => { for (let k = 0; k < n; k++) mDot(c, dx + k * 3, h.y - (h.p % 2 === 0 ? GAP / 2 : 0)); });
    };
    // A head: a cymbal's a cross, a ghost's in brackets — and over an
    // open hi-hat, a small ring.
    const head = (c, e, h, open, whole) => {
      if (e.kit && CROSSED.has(e.kit[h.i])) mCross(c, h.x, h.y);
      else if (whole) mWhole(c, h.x, h.y);
      else mHead(c, h.x, h.y, open);
      if (e.ghost && e.ghost[h.i]) mGhost(c, h.x, h.y);
    };
    const ring = (c, e, x, y) => {
      if (!e.kit || !e.kit.includes("hho")) return;
      c.lineWidth = 0.8;
      c.beginPath(); c.arc(x, y, GAP * 0.38, 0, Math.PI * 2); c.stroke();
    };
    const sounds = (e, hs, hx, draw) => put(hx, draw, {
      pitches: hs.map((h) => soundOf(e, h.i)),
      kit: e.kit ? hs.map((h) => e.kit[h.i]) : null,
      vel: e.vel ? hs.map((h) => e.vel[h.i]) : null,
      heads: hs.map((h) => [h.x, h.y]),
      at: e.at, dur: e.dur, hold: e.hold || 0, struck: e.struck !== false, low: e.low, strong: e.strong,
    });
    function rest(e, top, v) {
      const hx = ox + e.x;
      const whole = !bar.pickup && e.t === 0 && e.dur === bar.units;
      // Two voices on a stave: the upper's rests stand higher, the lower's lower.
      const lift = v.two ? (v.vi === 0 ? -GAP * 1.5 : GAP * 1.5) : 0;
      put(hx, (c) => mRest(c, hx, top + lift, whole ? 16 : valueOf(e), !whole && isDotted(e)));
    }
    function single(e, top, v) {
      const hx = ox + e.x;
      const up = dirOf([e], v);
      const hs = headsOf(e, hx, top, up);
      const value = valueOf(e), tails = tailsOf(e), open = value >= 8, stem = value < 16;
      signs(e, hs, hx);
      ledgers(hs, hx, top);
      const ys = hs.map((h) => h.y), lo = Math.max(...ys), hi = Math.min(...ys);
      const vx = hx + (up ? RX * 0.92 : -RX * 0.92), mid = yAt(top, 4);
      // A stem an octave long, and at least to the middle line off a
      // note far from its stave.
      const tip = up ? Math.min(hi - GAP * 3.4, mid) : Math.max(lo + GAP * 3.4, mid);
      e.hs = hs; e.stemUp = up;
      deep = Math.max(deep, lo + RY, stem && !up ? tip : 0);
      sounds(e, hs, hx, (c) => {
        hs.forEach((h) => head(c, e, h, open, value >= 16));
        if (stem) mLine(c, vx, up ? lo : hi, vx, tip, 0.9);
        if (tails) mFlag(c, vx, tip, up, tails);
        dots(c, e, hs);
        ring(c, e, up ? vx : hx, up ? tip - GAP * 1.1 : hi - GAP * 1.4);
      });
    }
    function beamed(list, top, v) {
      const up = dirOf(list, v);
      const xs = list.map((e) => ox + e.x);
      const hss = list.map((e, i) => headsOf(e, xs[i], top, up));
      const sx = xs.map((hx) => hx + (up ? RX * 0.92 : -RX * 0.92));
      // The head nearest the beam, and the one its stem leaves from.
      const near = hss.map((hs) => (up ? Math.min : Math.max)(...hs.map((h) => h.y)));
      const far = hss.map((hs) => (up ? Math.max : Math.min)(...hs.map((h) => h.y)));
      const tails = list.map(tailsOf);
      const L = GAP * 3.3, need = L * 0.8 + (Math.max(...tails) - 1) * GAP * 0.6;
      let b1 = near[0] + (up ? -L : L), b2 = near[near.length - 1] + (up ? -L : L);
      if (Math.abs(b2 - b1) > GAP) b2 = b1 + Math.sign(b2 - b1) * GAP;
      const beamY = (x) => b1 + (b2 - b1) * (x - sx[0]) / Math.max(1, sx[sx.length - 1] - sx[0]);
      // Every stem long enough for its beams, the beam moved out to allow
      // it; and a beam off notes far from the stave reaches its middle line.
      let shift = 0;
      sx.forEach((x, i) => { const room = up ? beamY(x) - (near[i] - need) : (near[i] + need) - beamY(x); if (room > shift) shift = room; });
      b1 += up ? -shift : shift; b2 += up ? -shift : shift;
      const mid = yAt(top, 4);
      const past = up ? Math.max(b1, b2) - mid : mid - Math.min(b1, b2);
      if (past > 0) { b1 += up ? -past : past; b2 += up ? -past : past; }
      const step = (up ? 1 : -1) * GAP * 0.6;          // from one beam to the next, in towards the heads
      list.forEach((e, i) => {
        const hs = hss[i];
        e.hs = hs; e.stemUp = up;
        signs(e, hs, xs[i]);
        ledgers(hs, xs[i], top);
        deep = Math.max(deep, far[i] + RY, up ? 0 : beamY(sx[i]));
        sounds(e, hs, xs[i], (c) => {
          hs.forEach((h) => head(c, e, h, false, false));
          mLine(c, sx[i], far[i], sx[i], beamY(sx[i]), 0.9);
          dots(c, e, hs);
          ring(c, e, sx[i], up ? beamY(sx[i]) - GAP * 1.1 : near[i] - GAP * 1.4);
        });
      });
      const last = xs[xs.length - 1];
      put(last, (c) => {
        mBeamLine(c, sx[0], beamY(sx[0]), sx[sx.length - 1], beamY(sx[sx.length - 1]));
        // A semiquaver's second beam and a demisemiquaver's third: between
        // two notes that both carry it, or as a stub towards the note
        // beside a lone one.
        for (let k = 2; k <= 3; k++) {
          const dy = step * (k - 1);
          list.forEach((e, i) => {
            if (tails[i] < k) return;
            if (i + 1 < list.length && tails[i + 1] >= k) { mBeamLine(c, sx[i], beamY(sx[i]) + dy, sx[i + 1], beamY(sx[i + 1]) + dy); return; }
            if (i && tails[i - 1] >= k) return;
            const x2 = sx[i] + (i ? -1 : 1) * RX * 2.2;
            const a = Math.min(sx[i], x2), b = Math.max(sx[i], x2);
            mBeamLine(c, a, beamY(a) + dy, b, beamY(b) + dy);
          });
        }
      });
      // A triplet's number on the beam's side: 3, or 6 over six of them —
      // and a quintuplet's 5, a septuplet's 7.
      const runs = [];
      list.forEach((e, i) => {
        if (!e.trip && !e.tu) return;
        const run = runs[runs.length - 1];
        if (run && run.to === i - 1 && !!run.tu === !!e.tu) run.to = i; else runs.push({ from: i, to: i, tu: e.tu });
      });
      runs.forEach((r) => {
        const x = (sx[r.from] + sx[r.to]) / 2, y = beamY(x) + (up ? -GAP * 1.3 : GAP * 1.3);
        const label = r.tu ? String(r.tu[0]) : r.to - r.from === 5 ? "6" : "3";
        if (!up) deep = Math.max(deep, y + GAP);
        put(xs[r.to], (c) => mText(c, label, x, y, GAP * 1.3, "italic"));
      });
    }
    bar.voices.forEach((v) => {
      const top = v.low ? tops[1] : tops[0];
      const list = v.list.filter((e) => !e.hidden);
      const done = new Set();
      list.forEach((e) => {
        if (done.has(e)) return;
        if (e.rest) { rest(e, top, v); return; }
        // The notes under one beam in the score, beamed together.
        const group = e.beam && tailsOf(e) ? list.filter((o) => o.beam === e.beam && !o.rest && tailsOf(o)) : [e];
        group.forEach((o) => done.add(o));
        if (group.length > 1) beamed(group, top, v); else single(e, top, v);
      });
    });
    bar.deep = deep;
  }

  /** A stave's head — its clef or clefs, the key signature and the time
      signature — and where its first bar begins. */
  function heading(piece, tops, put) {
    const order = piece.sharps ? [8, 5, 9, 6, 3] : [4, 7, 3, 6, 2];
    const tx = GAP * 4.6 + piece.count * GAP * 0.85;
    const clef = piece.clef || "GF";
    tops.forEach((top, i) => {
      const cf = clef[i] || (i ? "F" : "G"), low = cf === "F";
      put(GAP * 1.4, (c) => (low ? mBass(c, GAP * 1.5, top) : cf === "X" ? mPerc(c, GAP * 1.6, top)
        : cf === "g" ? mTreble8(c, GAP * 1.7, top) : mTreble(c, GAP * 1.7, top)));
      for (let k = 0; k < piece.count; k++) {
        const kx = GAP * 4 + k * GAP * 0.85, ky = yAt(top, order[k] - (low ? 2 : 0));
        put(kx, (c) => (piece.sharps ? mSharp(c, kx, ky) : mFlat(c, kx, ky)));
      }
      put(tx, (c) => mTime(c, piece.meter, tx, top));
    });
    return tx + GAP * (piece.meter[0].length > 1 ? 2.3 : 1.7);
  }

  /** Each voice of each hand, its notes in order across a run of bars. */
  function threadsOf(bars) {
    const lines = new Map();
    bars.forEach((bar) => bar.voices.forEach((v) => {
      const k = (v.low ? "L" : "R") + v.vi;
      if (!lines.has(k)) lines.set(k, []);
      v.list.forEach((e) => { if (!e.rest && !e.hidden) lines.get(k).push(e); });
    }));
    return [...lines.values()];
  }

  /** THE TIES AND SLURS of a run of engraved bars: from a note to the one
      it is tied or slurred to in the same voice — or, where that is past
      the last bar written, a little way on, as a score continues. */
  function curves(bars, put) {
    threadsOf(bars).forEach((list) => list.forEach((e, i) => {
      if (!e.hs) return;
      const below = e.stemUp;
      if (e.tie) {
        const next = list[i + 1];
        const x1 = Math.max(...e.hs.map((h) => h.x)) + RX + 1;
        const x2 = next && next.tied && next.hs ? Math.min(...next.hs.map((h) => h.x)) - RX - 1 : x1 + GAP * 2.2;
        e.hs.forEach((h) => {
          const y = h.y + (below ? GAP * 0.7 : -GAP * 0.7);
          put(x2, (c) => mTie(c, x1, x2, y, below));
        });
      }
      if (e.slur) {
        let j = i + 1;
        while (j < list.length - 1 && !list[j].slurEnd) j++;
        const end = list[j];
        if (!end || !end.hs) return;
        const edge = (o) => (below ? Math.max(...o.hs.map((h) => h.y)) + GAP * 1.1 : Math.min(...o.hs.map((h) => h.y)) - GAP * 1.1);
        const span = list.slice(i, j + 1).filter((o) => o.hs).map(edge);
        const clear = below ? Math.max(...span) + GAP * 0.4 : Math.min(...span) - GAP * 0.4;
        const x1 = e.hs[0].x, x2 = end.hs[0].x, y1 = edge(e), y2 = edge(end);
        put(x2, (c) => mSlur(c, x1, y1, x2, y2, below, clear));
      }
    }));
  }

  /** What a stave of it is, for the tests: the piece, the time signature
      written on it, and every bar — which of the piece's it is, its
      length, how long each voice of each hand lasts in it, and its
      pitches. */
  function scoreOf(piece, bars) {
    const sum = (list) => Math.round(list.reduce((n, e) => n + e.dur, 0) * 1000) / 1000;
    const hand = (bar, low) => bar.voices.filter((v) => v.low === low).map((v) => sum(v.list));
    return {
      composer: piece.composer, title: piece.title, file: piece.file,
      inst: piece.inst || "piano", clef: piece.clef || "GF",
      written: [piece.meter.join("/")],
      bars: bars.map((bar) => ({
        n: bar.n, meter: bar.meter.join("/"), units: bar.units, pickup: bar.pickup,
        right: hand(bar, false), left: bar.voices.some((v) => v.low) ? hand(bar, true) : null,
        pitches: bar.voices.flatMap((v) => v.list).filter((e) => !e.rest).map((e) => e.ds.map((d, i) => soundOf(e, i))),
      })),
    };
  }
  // ============================================================
  // THE ENGRAVER ENDS
  // ============================================================

  // A bar in which the right hand plays, and whether it keeps to the
  // treble stave (never more than a ledger line under it) — a right hand
  // written low is given both hands, or reads as a thicket of ledgers.
  const rightPlays = (bar) => bar.right.some((v) => v.some((e) => !e.rest));
  const rightHigh = (bar) => bar.right.every((v) => v.every((e) => e.rest || Math.min(...e.ds) >= -1));

  // A STAVE'S MUSIC: its head (clef, key, time), then as many of a
  // piece's bars as fit in about `long`, from a bar of its opening,
  // justified so the last bar line stands at its end. In the stave's own
  // coordinates: x from its left edge, y from its top line.
  function composeScore(long, grand) {
    const piece = pick(PIECES);
    const from = Math.floor(Math.random() * piece.bars.length);
    const shown = piece.bars.slice(from);
    // A guitar and a drum kit have one stave; a piano's right hand, written
    // low or silent, both.
    if (!piece.bars[0].left) grand = false;
    else if (!shown.some(rightPlays) || !shown.every(rightHigh)) grand = true;
    const marks = [];
    const tops = grand ? [0, GAP * 10] : [0];
    const put = (x, fn) => marks.push({ x, fn });
    const start = heading(piece, tops, put);
    const room = long - 10 - start;
    const bars = [];
    let used = 0;
    for (let n = from; n < piece.bars.length; n++) {
      const bar = barOf(piece, n, grand);
      layBar(bar);
      if (used + bar.width > room / 0.85 && bars.length) break;
      bars.push(bar);
      used += bar.width;
      if (used > room) break;
    }
    const stretch = Math.min(1.9, room / used);
    const edges = [];
    let x = start;
    bars.forEach((bar) => {
      bar.voices.forEach((v) => v.list.forEach((e) => { if (e.x !== undefined) e.x *= stretch; }));
      engrave(bar, x, tops, put, true);
      x += bar.width * stretch;
      edges.push(x);
    });
    curves(bars, put);
    return { marks, tops, grand, bars: edges, end: x, tall: grand ? GAP * 14 : GAP * 4,
      music: scoreOf(piece, bars) };
  }

  // A STAVE, or a grand staff, standing on the page.
  function stave() {
    if (qimuMode() !== "staves" || !PIECES.length) return null;
    // Forget the staves that have gone.
    for (let i = staves.length - 1; i >= 0; i--) if (!things.includes(staves[i])) staves.splice(i, 1);
    const long = Math.max(170, Math.min(460, W * rand(QIMU_LONG[0], QIMU_LONG[1])));
    const score = composeScore(long, Math.random() < QIMU_GRAND);
    const grand = score.grand;
    const wide = score.end, tall = score.tall;
    if (wide > W - 30) return null;
    // Kept clear of the other staves standing, so two never print over
    // each other.
    let y = null, x0 = 0;
    for (let i = 0; i < 16; i++) {
      const tryY = rand(CHROME + 30, H - 40 - tall), tryX = rand(16, Math.max(20, W - wide - 16));
      if (staves.concat(passages).every((s) => s.ending || tryY > s.y + s.tall + GAP * 7 || tryY + tall + GAP * 7 < s.y ||
        tryX > s.x1 + 30 || tryX + wide + 30 < s.x0)) { y = tryY; x0 = tryX; break; }
    }
    if (y === null) return null;
    const foot = score.tops[score.tops.length - 1] + 4 * GAP;
    const one = {
      y: y, tall: tall, x0: x0, x1: x0 + wide, grand: grand, music: score.music,
      life: rand(8000, 11000),
      draw(c, age, a) {
        const reach = wide * ease(age / QIMU_WRITE_MS);
        c.save();
        c.translate(x0, y);
        c.strokeStyle = "rgba(" + QIMU_BLUE + "," + (QIMU_LINE * a) + ")";
        score.tops.forEach((top) => {
          for (let k = 0; k < 5; k++) mLine(c, 0, top + k * GAP, reach, top + k * GAP, 0.8);
        });
        // The bar lines, through both staves of a grand staff, and the
        // brace that holds the two together. It ends on a plain bar line:
        // the piece goes on past it.
        score.bars.forEach((bx) => { if (bx <= reach + 1) mLine(c, bx, 0, bx, foot, 0.8); });
        if (grand && reach > 8) {
          mLine(c, 0, 0, 0, foot, 0.8);
          c.lineWidth = 1.4;
          c.beginPath();
          const bx = -5, mid = foot / 2;
          c.moveTo(bx + 3, 0);
          c.bezierCurveTo(bx - 3, 8, bx + 3, mid - 10, bx - 3, mid);
          c.bezierCurveTo(bx + 3, mid + 10, bx - 3, foot - 8, bx + 3, foot);
          c.stroke();
        }
        c.fillStyle = c.strokeStyle = "rgba(" + QIMU_BLUE + "," + (QIMU_INK * a) + ")";
        score.marks.forEach((m) => { if (m.x <= reach) m.fn(c); });
        c.restore();
      },
    };
    staves.push(one);
    return one;
  }

  // LOOSE MUSIC: a bar of one of the pieces — the right hand, where it
  // plays — with no staff, popping up on the page and gone.
  function passage() {
    if (qimuMode() !== "loose" || !PIECES.length) return null;
    for (let i = passages.length - 1; i >= 0; i--) if (!things.includes(passages[i])) passages.splice(i, 1);
    const piece = pick(PIECES);
    const playing = piece.bars.map((b, n) => n).filter((n) => rightPlays(piece.bars[n]));
    if (!playing.length) return null;
    const bar = barOf(piece, pick(playing), false);
    layBar(bar);
    // Kept off the staves still standing and the other passages, so it
    // is never printed over another piece of music.
    const half = bar.width / 2 + 16, reach = GAP * 7;
    let at = null;
    for (let i = 0; i < 10 && !at; i++) {
      const tryAt = spot(50, CHROME + 50, H - 50);
      if (!tryAt) continue;
      const clear = staves.concat(passages).every((s) => s.ending ||
        tryAt.x + half < s.x0 || tryAt.x - half > s.x1 || tryAt.y + reach < s.y || tryAt.y - reach > s.y + s.tall);
      if (clear) at = tryAt;
    }
    if (!at) return null;
    const marks = [];
    const put = (x, fn) => marks.push({ x, fn });
    engrave(bar, at.x - bar.width / 2, [at.y - GAP * 2], put, false);
    curves([bar], put);
    const one = {
      x0: at.x - half, x1: at.x + half, y: at.y - reach, tall: reach * 2,
      life: rand(3000, 4800),
      sharp: true,
      music: scoreOf(piece, [bar]),
      draw(c, age, a) {
        // It POPS UP rather than fading slowly in, and it stays where it
        // was put.
        const shown = a * ease(age / 220);
        c.fillStyle = c.strokeStyle = "rgba(" + QIMU_BLUE + "," + (QIMU_INK * shown) + ")";
        marks.forEach((m) => m.fn(c));
      },
    };
    passages.push(one);
    return one;
  }

  // ---------- OM PARFUMS: rings converging in three dimensions, โอม ----------
  // (2026-10-10) The house's page opens cracked into shards of itself round
  // โอม, a sling ring's sparks flying off a ring. Here, from 2026-10-11, a
  // grand figure merged out of its pieces and two rings slid together; and
  // since later that day — "lets focus on the two circles that converge
  // together while rotating in 3D; i want you to make copies of those and
  // focus on that. make the circles unique every time thet generate" — THE
  // RINGS ARE THE MOTIF: several at once on the page, each two (now and
  // then three) circles TRULY IN THREE DIMENSIONS — every one a circle about
  // its own axis, the axes turning, drawn in perspective with the far side
  // of each ring fainter than the near — closing in on one another, each
  // turning round on the way, until they lie on one circle and are one ring,
  // which goes on turning in depth and throws sparks off its rim. AND EACH
  // ONE NEW (`ringStyle`): its size, how many and how drawn — dashed,
  // ticked as a dial, beaded with specks, doubled, notched at its quarters,
  // dotted — how many ticks and how long, whether it is marked at its
  // cardinal points, how it closes in (straight, or spiralling round), how
  // fast it turns and the gold it is drawn in. The grand figure (`omMerge`)
  // is gone. And the word still traces itself in, now and then.
  // In golds dark enough for the white paper.
  const OM_GOLD = "168, 124, 52";
  const OM_GOLDS = ["168, 124, 52", "150, 104, 40", "184, 142, 66", "132, 96, 44", "176, 120, 60"];
  const RING_MEET_MS = [2600, 4200];     // how long the circles take to become one
  const RING_FOCAL = 900;                // px, the eye's distance, for the perspective
  const ringsLive = [];                  // where the rings standing now are, to keep the next clear of them

  /** A 3D vector's few needs. */
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    scale: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  };
  /** `a` turned by `angle` about the unit axis `k` (Rodrigues). */
  function turnAbout(a, k, angle) {
    const c = Math.cos(angle), sn = Math.sin(angle), d = v3.dot(k, a), x = v3.cross(k, a);
    return [a[0] * c + x[0] * sn + k[0] * d * (1 - c), a[1] * c + x[1] * sn + k[1] * d * (1 - c), a[2] * c + x[2] * sn + k[2] * d * (1 - c)];
  }
  /** Between two unit vectors, `f` of the way, on the sphere. */
  function slerp(a, b, f) {
    const d = Math.max(-1, Math.min(1, v3.dot(a, b))), w = Math.acos(d);
    if (w < 1e-4) return a;
    const s0 = Math.sin((1 - f) * w) / Math.sin(w), s1 = Math.sin(f * w) / Math.sin(w);
    return v3.norm(v3.add(v3.scale(a, s0), v3.scale(b, s1)));
  }
  const randomAxis = () => v3.norm([rand(-1, 1), rand(-1, 1), rand(-1, 1)]);

  /** How ONE circle is drawn, rolled afresh for every ring. */
  function ringStyle() {
    return {
      line: pick(["solid", "dashed", "dotted", "none"]),
      dash: [rand(4, 16), rand(3, 10)],
      ticks: pick([0, 12, 24, 36, 48, 60, 72]),
      tickLong: rand(0.03, 0.08),
      major: pick([2, 3, 4, 6]),
      beads: Math.random() < 0.45 ? pick([24, 36, 60, 90]) : 0,
      double: Math.random() < 0.3 ? rand(0.88, 0.95) : 0,
      cardinals: Math.random() < 0.4 ? pick([3, 4, 6, 8]) : 0,
      gold: pick(OM_GOLDS),
      width: rand(0.8, 1.4),
      roll: rand(-0.7, 0.7),           // how fast it turns about its own axis, round a second
    };
  }

  function omRing() {
    const r = rand(70, 175);
    let at = null;
    const now = performance.now();
    for (let i = ringsLive.length - 1; i >= 0; i--) if (ringsLive[i].until < now) ringsLive.splice(i, 1);
    for (let tries = 0; tries < 10 && !at; tries++) {
      const p = spot(r * 0.7);
      if (!p) continue;
      p.x = Math.max(r + 10, Math.min(W - r - 10, p.x));
      p.y = Math.max(CHROME + r * 0.8, Math.min(H - r * 0.8, p.y));
      if (ringsLive.every((o) => Math.hypot(o.x - p.x, o.y - p.y) > (o.r + r) * 1.05)) at = p;
    }
    if (!at) return null;
    const life = rand(9000, 12500);
    ringsLive.push({ x: at.x, y: at.y, r: r, until: now + life + 1400 });

    const count = Math.random() < 0.25 ? 3 : 2;
    const meet = rand(RING_MEET_MS[0], RING_MEET_MS[1]);
    const spiral = Math.random() < 0.5 ? rand(-2.4, 2.4) : 0;   // how far round each goes as it closes in
    const final = randomAxis();                                 // the axis they all come to share
    const precess = { axis: randomAxis(), rate: rand(0.18, 0.42) * (Math.random() < 0.5 ? -1 : 1) };
    const circles = [];
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + rand(-0.5, 0.5);
      const far = r * rand(0.7, 1.25);
      circles.push({
        from: [Math.cos(a) * far, Math.sin(a) * far * 0.8, rand(-r, r) * 0.8],
        normal: randomAxis(),
        size: k === 0 ? 1 : rand(0.82, 1.18),
        style: ringStyle(),
        phase: rand(0, Math.PI * 2),
      });
    }
    const sparks = [];
    let last = 0;

    // A circle about `normal` through `centre`, of radius `R`, as points on
    // the window, each with its depth (a little nearer, larger and brighter).
    function project(centre, normal, R, roll, n) {
      const u = v3.norm(v3.cross(normal, Math.abs(normal[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
      const w = v3.cross(normal, u);
      const pts = [];
      for (let i = 0; i <= n; i++) {
        const th = roll + (i / n) * Math.PI * 2;
        const p = v3.add(centre, v3.add(v3.scale(u, Math.cos(th) * R), v3.scale(w, Math.sin(th) * R)));
        const k = RING_FOCAL / (RING_FOCAL + p[2]);
        pts.push({ x: at.x + p[0] * k, y: at.y + p[1] * k, z: p[2], k: k, th: th, ox: p[0], oy: p[1] });
      }
      return pts;
    }
    const nearOf = (z) => 0.45 + 0.55 * Math.max(0, Math.min(1, 0.5 - z / (2 * r)));

    function drawCircle(c, centre, normal, R, st, roll, alpha) {
      const pts = project(centre, normal, R, roll, 96);
      c.lineWidth = st.width;
      // THE LINE, in short pieces, each as bright as it is near.
      if (st.line !== "none") {
        if (st.line === "dashed") c.setLineDash(st.dash);
        else if (st.line === "dotted") c.setLineDash([1.2, 4.5]);
        for (let i = 0; i < pts.length - 1; i += 4) {
          const a = pts[i], b = pts[Math.min(pts.length - 1, i + 4)];
          c.strokeStyle = "rgba(" + st.gold + "," + (0.62 * alpha * nearOf((a.z + b.z) / 2)).toFixed(3) + ")";
          c.beginPath();
          c.moveTo(a.x, a.y);
          for (let q = i + 1; q <= Math.min(pts.length - 1, i + 4); q++) c.lineTo(pts[q].x, pts[q].y);
          c.stroke();
        }
        c.setLineDash([]);
      }
      if (st.double) {
        const inner = project(centre, normal, R * st.double, roll, 96);
        c.strokeStyle = "rgba(" + st.gold + "," + (0.32 * alpha) + ")";
        c.beginPath();
        inner.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
        c.stroke();
      }
      // THE TICKS, standing out from the rim in the circle's own plane.
      if (st.ticks) {
        const tk = project(centre, normal, R, roll, st.ticks);
        const out = project(centre, normal, R * (1 + st.tickLong), roll, st.ticks);
        const outMajor = project(centre, normal, R * (1 + st.tickLong * 2), roll, st.ticks);
        for (let i = 0; i < st.ticks; i++) {
          const major = i % st.major === 0;
          const o = major ? outMajor[i] : out[i];
          c.strokeStyle = "rgba(" + st.gold + "," + ((major ? 0.6 : 0.4) * alpha * nearOf(tk[i].z)).toFixed(3) + ")";
          c.beginPath(); c.moveTo(tk[i].x, tk[i].y); c.lineTo(o.x, o.y); c.stroke();
        }
      }
      // THE BEADS, specks along it, larger the nearer.
      if (st.beads) {
        const bd = project(centre, normal, R, roll + 0.03, st.beads);
        c.fillStyle = "rgb(" + st.gold + ")";
        for (let i = 0; i < st.beads; i++) {
          const p = bd[i], sz = 1.1 + 1.3 * p.k * nearOf(p.z);
          c.globalAlpha = Math.min(1, 0.8 * alpha * nearOf(p.z));
          c.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
        }
        c.globalAlpha = 1;
      }
      // THE CARDINAL MARKS, a small diamond at each.
      if (st.cardinals) {
        const cd = project(centre, normal, R, roll, st.cardinals);
        for (let i = 0; i < st.cardinals; i++) {
          const p = cd[i], d = 3.2 * p.k;
          c.strokeStyle = "rgba(" + st.gold + "," + (0.7 * alpha * nearOf(p.z)).toFixed(3) + ")";
          c.beginPath(); c.moveTo(p.x, p.y - d); c.lineTo(p.x + d, p.y); c.lineTo(p.x, p.y + d); c.lineTo(p.x - d, p.y); c.closePath(); c.stroke();
        }
      }
    }

    return {
      life: life,
      rings: circles.map((cl) => cl.style),
      draw(c, age, alpha) {
        const t = age / 1000, dt = Math.min(0.05, Math.max(0, t - last));
        last = t;
        const k = ease(age / meet);
        // The shared axis, itself turning slowly in depth.
        const shared = turnAbout(final, precess.axis, precess.rate * t);
        let centreOne = null;
        circles.forEach((cl, i) => {
          // Closing in — straight, or spiralling round — and turning to the
          // shared axis as it comes.
          const go = 1 - k;
          const sp = spiral * go;
          const fx = cl.from[0] * Math.cos(sp) - cl.from[1] * Math.sin(sp), fy = cl.from[0] * Math.sin(sp) + cl.from[1] * Math.cos(sp);
          const centre = [fx * go, fy * go, cl.from[2] * go];
          const own = turnAbout(cl.normal, precess.axis, precess.rate * t * 1.6 + i);
          const normal = slerp(own, shared, k);
          const R = r * (cl.size + (1 - cl.size) * k);
          const roll = cl.phase + cl.style.roll * t;
          // Once they are one, the others fade into the first.
          const a = i === 0 ? alpha : alpha * (1 - Math.max(0, (k - 0.85) / 0.15) * 0.85);
          drawCircle(c, centre, normal, R, cl.style, roll, a);
          if (i === 0) centreOne = { normal: normal, R: R, roll: roll };
        });
        if (k < 1 || !centreOne) return;
        // THE SPARKS, off the rim, along it, once they are one.
        const rim = project([0, 0, 0], centreOne.normal, centreOne.R, centreOne.roll, 48);
        for (let i = 0; i < 3; i++) if (Math.random() < 0.55) {
          const q = Math.floor(Math.random() * 48), p = rim[q], n = rim[q + 1];
          sparks.push({ x: p.x, y: p.y, dx: n.x - p.x, dy: n.y - p.y, v: rand(50, 140), age: 0, life: rand(0.4, 1), gold: circles[0].style.gold });
        }
        c.lineWidth = 1.2;
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.age += dt;
          if (sp.age > sp.life) { sparks.splice(i, 1); continue; }
          const l = Math.hypot(sp.dx, sp.dy) || 1, ux = sp.dx / l, uy = sp.dy / l, gox = sp.v * sp.age;
          const x = sp.x + ux * gox, y = sp.y + uy * gox;
          c.strokeStyle = "rgba(" + sp.gold + "," + ((1 - sp.age / sp.life) * 0.85 * alpha).toFixed(3) + ")";
          c.beginPath(); c.moveTo(x - ux * 6, y - uy * 6); c.lineTo(x, y); c.stroke();
        }
      },
    };
  }
  /** โอม, tracing itself in, in specks, its heads made circles (om-glyph.js). */
  function omWord() {
    const G = window.OM_GLYPH;
    if (!G) return null;
    const s = Math.min(W * 0.075, 92);
    const at = spot(s * 2.2);
    if (!at) return null;
    // The whole word on the window, however near its edge it was put.
    at.x = Math.max(s * 1.9, Math.min(W - s * 1.9, at.x));
    const pts = [];
    G.letters.forEach((L) => L.contours.forEach((cn) => { for (let i = 0; i < cn.length; i += 2) pts.push([cn[i], cn[i + 1]]); }));
    const oy = ((G.box[1] + G.box[3]) / 2);
    return {
      life: 8200,
      draw(c, age, alpha) {
        const t = age / 1000, into = Math.min(1, t / 1.8);
        c.fillStyle = "rgba(" + OM_GOLD + "," + (0.9 * alpha) + ")";
        const upto = Math.floor(pts.length * into);
        for (let i = 0; i < upto; i++) {
          const x = at.x + pts[i][0] * s + Math.sin(t * 1.3 + i) * 0.5, y = at.y + (pts[i][1] - oy) * s + Math.cos(t * 1.1 + i * 0.7) * 0.5;
          c.fillRect(x - 0.9, y - 0.9, 1.8, 1.8);
        }
        if (into < 0.5) return;
        c.lineWidth = 1;
        c.strokeStyle = "rgba(" + OM_GOLD + "," + (0.8 * alpha * (into - 0.5) * 2) + ")";
        G.letters.forEach((L) => L.heads.forEach(([hx, hy, hr]) => {
          const x = at.x + hx * s, y = at.y + (hy - oy) * s;
          c.beginPath(); c.arc(x, y, hr * s, 0, Math.PI * 2); c.stroke();
          c.beginPath(); c.moveTo(x - hr * s * 0.5, y); c.lineTo(x + hr * s * 0.5, y); c.moveTo(x, y - hr * s * 0.5); c.lineTo(x, y + hr * s * 0.5); c.stroke();
        }));
        c.setLineDash([2, 5]);
        c.strokeStyle = "rgba(" + OM_GOLD + "," + (0.35 * alpha) + ")";
        c.beginPath();
        [0, 1].forEach((y) => { c.moveTo(at.x + (G.box[0] - 0.4) * s, at.y + (y - oy) * s); c.lineTo(at.x + (G.box[2] + 0.4) * s, at.y + (y - oy) * s); });
        c.stroke();
        c.setLineDash([]);
      },
    };
  }

  // ---------- OUTSIDER PARFUMS: a window, its light on the floor, and incense ----------
  // (2026-10-11) A door ajar, its light through it — "a door that is slightly
  // ajar, with a small ught coming from that door" — on the view's own white
  // paper; on 2026-10-12 a window beside it in the same wall, under one light
  // ("make sure that the light sources agree with one another"). Since
  // 2026-11-03 — "complicate the window in the SD page when selecting
  // outsider parfumerie, and remove the door. Add another element on the
  // bottom left that is small" — THE DOOR IS GONE (on this view; the house's
  // own page keeps its door) and the window is the motif:
  //   THE WINDOW  high on the right, clear of the way round (`casement`) —
  //               the owner's own picture of the window meant (the same day,
  //               after "Nono too much for the window; i want you to model it
  //               after the old windows with blinds like in italy or spain";
  //               an arch with tracery stood for a round, then shutters seen
  //               from inside): a window in an old Italian street SEEN FROM
  //               OUTSIDE — a grey plaster surround, deeper under the sill, the
  //               reveal's shadow under its head, a white window of two leaves
  //               of three panes (the top one the tallest), a stone sill with
  //               two boxes of marigolds behind a thin rail, the shutters'
  //               iron catches on the wall — in ink hairlines with a speck at
  //               every joint, drawn up from the sill; and TWO LOUVRED
  //               SHUTTERS, in the house's green, shut over it at first, then
  //               swung out towards us on their hinges and folded back flat
  //               against the wall, the left a beat before the right, on a
  //               damped spring that never swings past (`CASE_*`) — a breath
  //               of a draft now and then, and off the wall a little with the
  //               hand near.
  //   THE ROOM    behind the glass, lit in the house's green (the light the
  //               house's own page has through its door): brightest low in
  //               the middle, a cane blind let half down inside, a still
  //               reflection across the glass, a little of it on the sill.
  //   THE INCENSE small, at the bottom left (`incense`): a stick in a little
  //               boat of a holder, its ember breathing, and a thread of smoke
  //               rising from it, curling and coming apart as it goes — the
  //               house's Dragon's Breath — pushed aside by the hand.
  const OUT_GREEN = "58, 132, 92";       // the house's green, deep enough to read on white
  const OUT_PALE = "214, 236, 220";      // and paled, where the light is strongest
  const LIGHT_A = 0.8;                   // how strongly the room's light is drawn
  const CASE_BUILD = 1700;               // ms, the window drawn up from its sill
  const CASE_OPEN_AT = 1500;             // when the shutters are let open
  const CASE_OPEN_MS = 3400;             // and how long it takes, easing, to come to rest
  const CASE_REST = Math.PI - 0.07;      // radians a shutter rests at: folded back, nearly flat to the wall
  const CASE_HAND = 0.16;                // radians off the wall it comes with the hand near
  const CASE_SPRING = 5;                 // how hard it is drawn to where it is going
  const CASE_DAMP = 2 * Math.sqrt(5);    // and damped just enough that it never swings past
  const CASE_FOCAL = 1500;               // px, the eye's distance
  const SMOKE_EVERY = 0.03;              // s between specks of the smoke's thread
  const SMOKE_LIFE = 6.5;                // s a speck of it lasts
  // Where a line drawn up from its foot has got to, for a build.
  function strokeBuilt(c, l, reach, colour, alpha) {
    const k = Math.max(0, Math.min(1, (reach - l.from) / Math.max(0.06, l.to - l.from)));
    l.k = k;
    if (k <= 0) return;
    const upTo = l.len * k;
    c.strokeStyle = "rgba(" + colour + "," + alpha.toFixed(3) + ")";
    c.beginPath();
    c.moveTo(l.pts[0][0], l.pts[0][1]);
    for (let i = 1; i < l.pts.length; i++) {
      const seg = l.at[i] - l.at[i - 1];
      if (l.at[i] <= upTo || seg <= 0) { c.lineTo(l.pts[i][0], l.pts[i][1]); continue; }
      const q = (upTo - l.at[i - 1]) / seg;
      c.lineTo(l.pts[i - 1][0] + (l.pts[i][0] - l.pts[i - 1][0]) * q, l.pts[i - 1][1] + (l.pts[i][1] - l.pts[i - 1][1]) * q);
      break;
    }
    c.stroke();
  }
  function casement() {
    // THE WINDOW'S PLACE: high on the right, clear of the way round (read
    // off the page) — across the foot of a phone, so there it stands high.
    const nav = document.querySelector(".sheet-nav");
    const navBox = nav ? nav.getBoundingClientRect() : null;
    const navLeft = !PHONE && navBox ? navBox.left / SMALL : W;
    const ww = PHONE ? Math.min(150, W * 0.22) : Math.max(120, Math.min(170, W * 0.105));
    const wh = ww * 1.45;                            // the opening
    const sb = ww * 0.17;                            // the grey surround, and more of it under the sill
    const gap = ww * 0.06;                           // between the surround and a shutter's hinge
    const sw = ww * 0.55, sh = wh * 1.04;            // a shutter, a little taller than the opening
    const wr = Math.min(W - sw - gap - sb - 30, navLeft - sw - gap - sb - 34), wl = wr - ww;
    const wt = Math.max(CHROME + 40, H * (PHONE ? 0.16 : 0.13)), wb = wt + wh;
    const mx = (wl + wr) / 2, my = (wt + wb) / 2;
    const st = wt + (wh - sh) / 2;                   // a shutter's top
    // The eye, square on to the window: a shutter swung towards it grows,
    // and is seen edge on half way.
    const proj = (x, y, z) => { const k = CASE_FOCAL / (CASE_FOCAL + z); return [mx + (x - mx) * k, my + (y - my) * k]; };

    // THE LINES, each drawn up from its lower end as the window is built.
    const lines = [];
    const foot = wb + sb * 1.9, high = wh + sb * 3;
    const put = (pts, weight) => {
      let len = 0;
      const at = [0];
      for (let i = 1; i < pts.length; i++) { len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); at.push(len); }
      const ys = pts.map((q) => (foot - q[1]) / high);
      lines.push({ pts, at, len: Math.max(0.01, len), from: Math.min(...ys), to: Math.max(...ys), weight: weight || 1 });
    };
    const rect = (x0, y0, x1, y1, w) => put([[x0, y1], [x0, y0], [x1, y0], [x1, y1], [x0, y1]], w);
    // the grey surround, deeper under the sill, and the opening in it
    rect(wl - sb, wt - sb, wr + sb, wb + sb * 1.9, 0.55);
    rect(wl, wt, wr, wb, 0.9);
    // the reveal: the opening's depth, seen as a band under its head
    const rv = ww * 0.09;
    put([[wl, wt + rv], [wr, wt + rv]], 0.45);
    // the window in it: its frame, two leaves meeting at the middle, three
    // panes each, the top one the tallest
    const fi = ww * 0.06, X1 = wl + fi, X2 = wr - fi, Y1 = wt + rv + fi * 0.4, Y2 = wb - fi * 0.3;
    rect(X1, Y1, X2, Y2, 0.85);
    const lw = ww * 0.035;
    put([[mx - lw, Y2], [mx - lw, Y1]], 0.75); put([[mx + lw, Y2], [mx + lw, Y1]], 0.75);
    const rowAt = [Y1 + lw, Y1 + (Y2 - Y1) * 0.37, Y1 + (Y2 - Y1) * 0.685, Y2 - lw];
    const panes = [];
    [[X1 + lw, mx - lw * 2], [mx + lw * 2, X2 - lw]].forEach(([a, b]) => {
      for (let r = 0; r < 3; r++) {
        const y0 = rowAt[r] + (r ? lw * 0.6 : 0), y1 = rowAt[r + 1] - (r < 2 ? lw * 0.6 : 0);
        rect(a, y0, b, y1, 0.55);
        panes.push([a, y0, b, y1]);
      }
    });
    // the sill, proud of the surround, and its thickness
    const sy = wb + ww * 0.02, sl = wl - ww * 0.06, sr = wr + ww * 0.06, sth = ww * 0.06;
    put([[sl, sy], [sr, sy]]); put([[sl, sy + sth], [sr, sy + sth]], 0.8);
    put([[sl, sy], [sl, sy + sth]], 0.7); put([[sr, sy], [sr, sy + sth]], 0.7);
    // two boxes of flowers on it, behind a thin rail
    const boxes = [[wl + ww * 0.05, mx - ww * 0.03], [mx + ww * 0.03, wr - ww * 0.05]];
    const bh = ww * 0.1;
    boxes.forEach(([a, b]) => put([[a, sy - bh], [a + ww * 0.012, sy], [b - ww * 0.012, sy], [b, sy - bh], [a, sy - bh]], 0.7));
    put([[wl - ww * 0.01, sy - bh * 0.55], [wr + ww * 0.01, sy - bh * 0.55]], 0.45);
    // the shutters' catches on the wall, below where they stand open
    const catches = [[wl - gap - sw + ww * 0.06, st + sh + ww * 0.05], [wr + gap + sw - ww * 0.06, st + sh + ww * 0.05]];
    catches.forEach(([x, y]) => put([[x, y + ww * 0.08], [x, y], [x + (x < mx ? ww * 0.04 : -ww * 0.04), y - ww * 0.02]], 0.6));

    const joints = [];
    const seen = new Set();
    lines.forEach((l) => l.pts.forEach((p, i) => {
      if (l.weight < 0.6) return;
      const key = Math.round(p[0]) + "," + Math.round(p[1]);
      if (seen.has(key)) return;
      seen.add(key);
      joints.push({ x: p[0], y: p[1], l, at: l.at[i] });
    }));

    // THE FLOWERS in the boxes, each its own: a head of petals on a stem,
    // among leaves, swaying a little
    const flowers = [];
    boxes.forEach(([a, b]) => {
      const n = Math.max(4, Math.round((b - a) / (ww * 0.07)));
      for (let i = 0; i < n; i++) {
        const x = a + (b - a) * ((i + 0.5) / n) + rand(-2, 2);
        flowers.push({ x, y: sy - bh, h: ww * rand(0.07, 0.15), r: ww * rand(0.018, 0.03), ph: rand(0, 6.3), leaf: rand(-1, 1), open: Math.random() < 0.8 });
      }
    });

    // THE SHUTTERS, each on its outer hinge: shut over the window at first,
    // then swung out towards us and folded back flat against the wall, on a
    // damped spring that never swings past — the left a beat before the
    // right; a breath of a draft now and then, and off the wall a little
    // with the hand near.
    const leaves = [
      { hinge: wl - gap, dir: 1, angle: 0, spin: 0, delay: 0 },
      { hinge: wr + gap, dir: -1, angle: 0, spin: 0, delay: 280 },
    ];
    // a point on a shutter, d from its hinge across, at height y
    const onLeaf = (lf, d, y) => [lf.hinge + lf.dir * d * Math.cos(lf.angle), y, -d * Math.sin(lf.angle)];
    let lastAge = 0, handGive = 0, nextDraft = rand(9, 15);
    const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
    const slatPitch = Math.max(4.5, sh / 34);
    const louvreTop = st + sw * 0.13, louvreBottom = st + sh * 0.82;

    return {
      fadeIn: 1,
      swing: () => ({ angle: leaves[1].angle, left: leaves[0].angle, spin: leaves[1].spin, rest: CASE_REST, most: CASE_REST,
        window: { left: wl - gap - sw, right: wr + gap + sw, top: wt - sb, bottom: wb + sb * 1.9 } }),
      draw(c, age, a) {
        const dt = Math.min(0.05, Math.max(0, (age - lastAge) / 1000));
        lastAge = age;
        const reach = ease(age / CASE_BUILD) * 1.1;
        if (reach <= 0) return;
        const built = Math.min(1, reach);

        // THE SWING
        nextDraft -= dt;
        const near = hand.x > wl - sw * 1.4 && hand.x < wr + sw * 1.4 && hand.y > wt - 40 && hand.y < wb + 60 ? 1 : 0;
        handGive += (near - handGive) * Math.min(1, dt * 1.5);
        const draft = nextDraft <= 0;
        if (draft) nextDraft = rand(9, 15);
        leaves.forEach((lf) => {
          const opened = ease((age - CASE_OPEN_AT - lf.delay) / CASE_OPEN_MS);
          if (draft && opened >= 1) lf.spin -= rand(0.02, 0.05);
          const target = CASE_REST * opened - CASE_HAND * handGive * opened;
          lf.spin += (-CASE_SPRING * (lf.angle - target) - CASE_DAMP * lf.spin) * dt;
          lf.angle = Math.max(0, Math.min(CASE_REST, lf.angle + lf.spin * dt));
        });

        c.save();
        c.lineCap = "round";
        c.lineJoin = "round";
        const L = LIGHT_A * a * Math.max(0, Math.min(1, (built - 0.55) / 0.35));

        // THE SURROUND, faintly grey, as the plaster round the window is,
        // and the reveal's shadow under the head
        c.fillStyle = "rgba(" + INK + "," + (0.035 * a * built).toFixed(3) + ")";
        c.fillRect(wl - sb, wt - sb, ww + sb * 2, wh + sb * 2.9);
        c.fillStyle = "rgba(" + INK + "," + (0.06 * a * built).toFixed(3) + ")";
        c.fillRect(wl, wt, ww, rv);
        // THE ROOM BEHIND THE GLASS, lit in the house's green: brightest low
        // in the middle; a blind let half down inside; a reflection across
        if (L > 0.002) {
          const g = c.createRadialGradient(mx, Y2 - (Y2 - Y1) * 0.25, 0, mx, Y2 - (Y2 - Y1) * 0.25, (Y2 - Y1) * 0.85);
          g.addColorStop(0, "rgba(" + OUT_PALE + "," + (0.7 * L).toFixed(3) + ")");
          g.addColorStop(0.6, "rgba(" + OUT_GREEN + "," + (0.2 * L).toFixed(3) + ")");
          g.addColorStop(1, "rgba(" + OUT_GREEN + "," + (0.1 * L).toFixed(3) + ")");
          c.fillStyle = g;
          panes.forEach(([x0, y0, x1, y1]) => c.fillRect(x0 + 1, y0 + 1, x1 - x0 - 2, y1 - y0 - 2));
          // the blind, a cane one let half down, seen through the glass
          c.strokeStyle = "rgba(" + INK + "," + (0.16 * a).toFixed(3) + ")";
          c.lineWidth = 0.8;
          c.beginPath();
          const blind = Y1 + (Y2 - Y1) * 0.55;
          panes.forEach(([x0, y0, x1, y1]) => {
            for (let y = Math.max(y0 + 2, blind); y < y1 - 1; y += 3.2) { c.moveTo(x0 + 2, y); c.lineTo(x1 - 2, y); }
          });
          c.stroke();
          // a reflection across the glass, still
          c.save();
          c.beginPath(); panes.forEach(([x0, y0, x1, y1]) => c.rect(x0, y0, x1 - x0, y1 - y0)); c.clip();
          c.fillStyle = "rgba(255, 255, 255," + (0.35 * a).toFixed(3) + ")";
          c.beginPath();
          c.moveTo(X1, Y1 + (Y2 - Y1) * 0.18); c.lineTo(X1 + ww * 0.42, Y1); c.lineTo(X1 + ww * 0.55, Y1); c.lineTo(X1, Y1 + (Y2 - Y1) * 0.3);
          c.closePath(); c.fill();
          c.restore();
          // its light on the sill, a little
          const sg = c.createLinearGradient(0, sy - bh, 0, sy + sth * 4);
          sg.addColorStop(0, "rgba(" + OUT_GREEN + "," + (0.12 * L).toFixed(3) + ")");
          sg.addColorStop(1, "rgba(" + OUT_GREEN + ",0)");
          c.fillStyle = sg;
          c.fillRect(wl, sy - bh, ww, bh + sth * 4);
        }

        // THE LINES, drawn up from the sill in ink, a speck at every joint.
        c.lineWidth = 1;
        lines.forEach((l) => strokeBuilt(c, l, reach, INK, 0.5 * l.weight * a));
        joints.forEach((jn) => {
          if (!jn.l.k || jn.at > jn.l.len * jn.l.k + 0.01) return;
          c.fillStyle = "rgba(" + INK + "," + (0.66 * a).toFixed(3) + ")";
          c.fillRect(jn.x - 1.1, jn.y - 1.1, 2.2, 2.2);
        });

        // THE FLOWERS, as the boxes are drawn
        if (built > 0.75) {
          const up = Math.min(1, (built - 0.75) / 0.25) * a, t = age / 1000;
          c.lineWidth = 0.9;
          flowers.forEach((f) => {
            const sway = Math.sin(t * 0.9 + f.ph) * 1.6;
            const hx = f.x + sway, hy = f.y - f.h * up;
            c.strokeStyle = "rgba(" + OUT_GREEN + "," + (0.6 * up).toFixed(3) + ")";
            c.beginPath();
            c.moveTo(f.x, f.y); c.quadraticCurveTo(f.x + sway * 0.3, (f.y + hy) / 2, hx, hy);
            // a leaf either side
            const ly = f.y - f.h * 0.4;
            c.moveTo(f.x + sway * 0.2, ly); c.quadraticCurveTo(f.x + 6 * f.leaf, ly - 3, f.x + 8 * f.leaf + sway * 0.4, ly - 1);
            c.moveTo(f.x + sway * 0.25, ly + 2); c.quadraticCurveTo(f.x - 5 * f.leaf, ly - 1, f.x - 7 * f.leaf + sway * 0.4, ly + 1);
            c.stroke();
            if (!f.open) return;
            // the head: petals in a ring round a dot, in a marigold's yellow
            c.fillStyle = "rgba(226, 170, 52," + (0.6 * up).toFixed(3) + ")";
            c.beginPath();
            for (let k = 0; k < 7; k++) { const q = (k / 7) * Math.PI * 2 + f.ph; c.moveTo(hx + Math.cos(q) * f.r, hy + Math.sin(q) * f.r * 0.8); c.arc(hx + Math.cos(q) * f.r, hy + Math.sin(q) * f.r * 0.8, f.r * 0.55, 0, Math.PI * 2); }
            c.fill();
            c.fillStyle = "rgba(" + INK + "," + (0.5 * up).toFixed(3) + ")";
            c.fillRect(hx - 0.9, hy - 0.9, 1.8, 1.8);
          });
        }

        // THE SHUTTERS, last: over the window while shut, then swung out and
        // folded back against the wall — green, their frames, the louvres,
        // the solid panel at their foot, the hinges
        if (built > 0.6) {
          const up = Math.min(1, (built - 0.6) / 0.4) * a;
          // the one swung out furthest from the wall drawn last
          leaves.slice().sort((p, q) => Math.abs(Math.PI / 2 - q.angle) - Math.abs(Math.PI / 2 - p.angle)).forEach((lf) => {
            const P = (d, y) => proj(...onLeaf(lf, d, y));
            const corners = [P(0, st), P(sw, st), P(sw, st + sh), P(0, st + sh)];
            c.fillStyle = "rgba(255, 255, 255," + (0.92 * up).toFixed(3) + ")";
            poly(c, corners); c.fill();
            c.fillStyle = "rgba(" + OUT_GREEN + "," + (0.2 * up).toFixed(3) + ")";
            poly(c, corners); c.fill();
            c.strokeStyle = "rgba(" + INK + "," + (0.6 * up).toFixed(3) + ")";
            c.lineWidth = 1.1;
            poly(c, corners); c.stroke();
            const f2 = sw * 0.13;
            c.strokeStyle = "rgba(" + INK + "," + (0.38 * up).toFixed(3) + ")";
            c.lineWidth = 1;
            poly(c, [P(f2, louvreTop), P(sw - f2, louvreTop), P(sw - f2, louvreBottom), P(f2, louvreBottom)]); c.stroke();
            poly(c, [P(f2, louvreBottom + sh * 0.03), P(sw - f2, louvreBottom + sh * 0.03), P(sw - f2, st + sh - f2 * 0.8), P(f2, st + sh - f2 * 0.8)]); c.stroke();
            // the louvres, each a slat and its shadow
            c.strokeStyle = "rgb(" + OUT_GREEN + ")";
            c.globalAlpha = 0.55 * up;
            c.beginPath();
            for (let y = louvreTop + slatPitch; y < louvreBottom - 1; y += slatPitch) { const p0 = P(f2, y), p1 = P(sw - f2, y); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); }
            c.stroke();
            c.globalAlpha = 0.22 * up;
            c.beginPath();
            for (let y = louvreTop + slatPitch * 1.45; y < louvreBottom - 1; y += slatPitch) { const p0 = P(f2, y), p1 = P(sw - f2, y); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); }
            c.stroke();
            c.globalAlpha = 1;
            // its hinges, iron, at the head and the foot
            c.fillStyle = "rgba(" + INK + "," + (0.7 * up).toFixed(3) + ")";
            [st + sh * 0.1, st + sh * 0.9].forEach((y) => { const p = P(0, y); c.fillRect(p[0] - 2, p[1] - 4, 4, 8); });
            // its edge, as thick as a shutter is, while it is turned
            const s = Math.sin(lf.angle);
            if (s > 0.08) {
              const t2 = ww * 0.025, e0 = P(sw, st), e1 = P(sw, st + sh);
              const off = proj(...((() => { const p = onLeaf(lf, sw, st); return [p[0] + lf.dir * -t2 * s * 0.5, p[1], p[2] + t2]; })()));
              c.strokeStyle = "rgba(" + INK + "," + (0.35 * up * s).toFixed(3) + ")";
              c.beginPath(); c.moveTo(e0[0], e0[1]); c.lineTo(off[0], off[1]); c.moveTo(e1[0], e1[1]); c.lineTo(off[0], e1[1] + (off[1] - e0[1])); c.stroke();
            }
          });
        }
        c.restore();
      },
    };
  }
  // THE INCENSE: small, at the bottom left — a stick in a little boat of a
  // holder, its ember breathing, and a thread of smoke rising and curling,
  // coming apart as it goes, pushed aside by the hand.
  function incense() {
    const s = 1;
    // (on a phone, above the way round across its foot)
    const nav = PHONE ? document.querySelector(".sheet-nav") : null;
    const navTop = nav ? nav.getBoundingClientRect().top / SMALL : H;
    const baseX = Math.max(30, W * (PHONE ? 0.08 : 0.07));
    const baseY = Math.min(H - Math.max(40, H * 0.065), navTop - 36);
    const boat = 46 * s;
    const lean = 1.2;                                // radians up from flat: leaning a little right
    const stick = 58 * s;
    const foot = [baseX - boat * 0.22, baseY - 4 * s];
    const tip = [foot[0] + Math.cos(lean) * stick, foot[1] - Math.sin(lean) * stick];
    const specks = [];
    let carry = 0, lastAge = 0, built = 0;
    return {
      fadeIn: 1,
      incense: () => ({ x: baseX, y: baseY, tip: { x: tip[0], y: tip[1] }, smoke: specks.length }),
      draw(c, age, a) {
        const dt = Math.min(0.05, Math.max(0, (age - lastAge) / 1000));
        lastAge = age;
        built = ease(age / 1200);
        c.save();
        c.lineCap = "round"; c.lineJoin = "round";
        // the holder: a shallow boat, its two ends turned up
        c.strokeStyle = "rgba(" + INK + "," + (0.55 * a * built).toFixed(3) + ")";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(baseX - boat * 0.5, baseY - 6 * s);
        c.quadraticCurveTo(baseX - boat * 0.42, baseY + 2 * s, baseX, baseY + 2 * s);
        c.quadraticCurveTo(baseX + boat * 0.42, baseY + 2 * s, baseX + boat * 0.5, baseY - 6 * s);
        c.moveTo(baseX - boat * 0.44, baseY - 3 * s); c.lineTo(baseX + boat * 0.44, baseY - 3 * s);
        c.stroke();
        c.fillStyle = "rgba(" + INK + "," + (0.6 * a * built).toFixed(3) + ")";
        [[baseX - boat * 0.5, baseY - 6 * s], [baseX + boat * 0.5, baseY - 6 * s], [baseX, baseY + 2 * s]].forEach(([x, y]) => c.fillRect(x - 1.1, y - 1.1, 2.2, 2.2));
        // its ash, a few specks along the holder
        c.fillStyle = "rgba(" + INK + "," + (0.22 * a * built).toFixed(3) + ")";
        [0.55, 0.68, 0.74, 0.86].forEach((u, i) => c.fillRect(baseX - boat * 0.4 + boat * 0.8 * u, baseY - 4 * s - (i % 2), 1.4, 1.4));
        // the stick, drawn up from its foot, and its ember
        const k = Math.min(1, Math.max(0, (built - 0.2) / 0.6));
        c.strokeStyle = "rgba(" + INK + "," + (0.6 * a).toFixed(3) + ")";
        c.lineWidth = 1.3;
        c.beginPath(); c.moveTo(foot[0], foot[1]); c.lineTo(foot[0] + (tip[0] - foot[0]) * k, foot[1] + (tip[1] - foot[1]) * k); c.stroke();
        if (k >= 1) {
          const glow = 0.55 + 0.45 * Math.sin(age / 700);
          const gr = c.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 7 * s);
          gr.addColorStop(0, "rgba(" + OUT_GREEN + "," + (0.55 * glow * a).toFixed(3) + ")");
          gr.addColorStop(1, "rgba(" + OUT_GREEN + ",0)");
          c.fillStyle = gr;
          c.fillRect(tip[0] - 8, tip[1] - 8, 16, 16);
          c.fillStyle = "rgba(" + OUT_GREEN + "," + ((0.6 + 0.4 * glow) * a).toFixed(3) + ")";
          c.beginPath(); c.arc(tip[0], tip[1], 1.6 * s, 0, Math.PI * 2); c.fill();
          // THE SMOKE: specks let go from the ember one after another,
          // rising, swaying on a slow air, spreading and fading; drawn as
          // the thread they make, broken where it has come apart.
          carry += dt;
          while (carry > SMOKE_EVERY) {
            carry -= SMOKE_EVERY;
            specks.push({ x: tip[0], y: tip[1] - 1, vx: rand(-1, 1), vy: -rand(30, 36), age: 0, ph: age / 1000 });
          }
        }
        const t = age / 1000;
        for (let i = specks.length - 1; i >= 0; i--) {
          const p = specks[i];
          p.age += dt;
          if (p.age > SMOKE_LIFE) { specks.splice(i, 1); continue; }
          const rise = baseY - p.y;
          // a slow sideways air, stronger as it rises, and curls in it
          const curl = Math.sin(t * 0.9 + rise * 0.05) * 13 + Math.sin(t * 0.37 + rise * 0.016) * 18 + Math.sin(t * 1.7 + rise * 0.11) * 5;
          p.vx += (curl * Math.min(1.4, rise / 120) - p.vx) * Math.min(1, dt * 1.8);
          // the hand pushes it aside
          const dx = p.x - hand.x, dy = p.y - hand.y, d2 = dx * dx + dy * dy;
          if (d2 < 3600) { const f = (1 - d2 / 3600) * 90; p.vx += (dx / Math.sqrt(d2 + 1)) * f * dt; }
          p.vy *= 1 - dt * 0.1;
          p.x += p.vx * dt; p.y += p.vy * dt;
        }
        c.strokeStyle = "rgb(" + INK + ")";
        for (let i = 1; i < specks.length; i++) {
          const p0 = specks[i - 1], p1 = specks[i];
          const life = p1.age / SMOKE_LIFE;
          // it comes apart as it rises: gaps open, then more than thread
          const gone = life > 0.45 && Math.sin(i * 0.9 + p1.ph * 3) > 1.6 - life * 2.2;
          if (gone) continue;
          c.globalAlpha = Math.min(1, 0.42 * a * (1 - life) * (1 - life) * Math.min(1, p1.age * 3));
          c.lineWidth = 0.7 + life * 2.2;
          c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
        }
        c.globalAlpha = 1;
        c.restore();
      },
    };
  }

  // ---------- LOST TRIBE: a flock, leaves, pollen ----------
  // (2026-10-10) The house's page is a naturalist's field notes on linen,
  // with pollen drifting and a flock now and then crossing the window; so
  // here a flock crosses, leaves fall turning, and pollen rises — in the
  // copper and slate of the house's mark.
  const TRIBE_COPPER = "176, 118, 72";
  const TRIBE_SLATE = "86, 86, 132";
  /** THE FLOCK, flown as the house's own page flies it (2026-10-11, later —
      "why when you click the birds they disappear and restart? dont do
      that? animate them the same way as inside the page please"): each bird
      steering for its place behind and beside the lead, keeping off its
      neighbours, and TURNING FROM THE HAND — scattering, flapping faster —
      then finding its place again as the flock flies on. It goes when every
      bird has left the window. (It was a drawing on a clock: every bird at
      a fixed place in a shape crossing the window, which nothing answered.) */
  const FLEE = 170;                // px: how near the hand a bird turns from it
  function flock() {
    const fromLeft = Math.random() < 0.5;
    const y0 = rand(CHROME + 40, H * 0.6);
    const lead = { x: fromLeft ? -60 : W + 60, y: y0, vx: (fromLeft ? 1 : -1) * rand(80, 120), wave: rand(0.4, 0.9), amp: rand(20, 50) };
    const birds = [];
    const n = 7 + Math.floor(Math.random() * 5);
    for (let i = 0; i < n; i++) {
      birds.push({ x: lead.x - lead.vx * 0.2 * i + rand(-30, 30), y: y0 + rand(-30, 30), vx: lead.vx, vy: 0, flap: rand(0, 6.3), rate: rand(7, 10) });
    }
    let last = 0;
    const thing = {
      life: 120000,
      fadeIn: 200,
      flock: birds,
      draw(c, age, alpha) {
        const t = age / 1000, dt = Math.min(0.05, Math.max(0, t - last));
        last = t;
        lead.x += lead.vx * dt;
        const ly = lead.y + Math.sin(t * lead.wave) * lead.amp;
        let gone = true;
        birds.forEach((b, i) => {
          // Towards a place in the flock, behind and beside the lead.
          const tx = lead.x - Math.sign(lead.vx) * (i % 4) * 26, ty = ly + ((i % 3) - 1) * 22 + Math.floor(i / 3) * 14;
          let ax = (tx - b.x) * 1.3 - b.vx * 0.6 + lead.vx * 0.6, ay = (ty - b.y) * 1.3 - b.vy * 0.8;
          birds.forEach((o) => {
            if (o === b) return;
            const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy);
            if (d < 18 && d > 0.1) { ax += (dx / d) * 260; ay += (dy / d) * 260; }
          });
          if (hand.x > -9000) {
            const dx = b.x - hand.x, dy = b.y - hand.y, d = Math.hypot(dx, dy);
            if (d < FLEE && d > 0.1) { const f = (1 - d / FLEE) * 2600; ax += (dx / d) * f; ay += (dy / d) * f; b.rate = 14; }
          }
          b.vx += ax * dt; b.vy += ay * dt;
          const sp = Math.hypot(b.vx, b.vy), most = 260;
          if (sp > most) { b.vx *= most / sp; b.vy *= most / sp; }
          b.x += b.vx * dt; b.y += b.vy * dt;
          b.rate += (8.5 - b.rate) * dt;
          b.flap += b.rate * dt;
          if (b.x > -80 && b.x < W + 80 && b.y > -80 && b.y < H + 80) gone = false;
        });
        // Every bird off the window and the lead well past it: it is done.
        if (gone && (lead.x < -200 || lead.x > W + 200)) thing.life = Math.min(thing.life, age);
        c.strokeStyle = "rgba(" + TRIBE_SLATE + "," + (0.7 * alpha) + ")";
        c.lineWidth = 1.2;
        c.lineCap = "round";
        birds.forEach((b) => {
          const dir = Math.atan2(b.vy, b.vx), up = Math.sin(b.flap) * 0.7, w = 7;
          c.save();
          c.translate(b.x, b.y);
          c.rotate(dir + (b.vx < 0 ? Math.PI : 0));
          c.scale(b.vx < 0 ? -1 : 1, 1);
          c.beginPath();
          c.moveTo(-w, -w * (0.35 + up));
          c.quadraticCurveTo(-w * 0.4, -w * 0.1, 0, 0);
          c.quadraticCurveTo(w * 0.4, -w * 0.1, w, -w * (0.35 + up));
          c.stroke();
          c.restore();
        });
      },
    };
    return thing;
  }
  function leafFall() {
    const at = spot(20, -40, 0);
    if (!at) return null;
    const len = rand(16, 30), fall = rand(36, 70), sway = rand(20, 50), spin = rand(-1.2, 1.2), ph = rand(0, 6.3);
    return {
      life: ((H + 80) / fall) * 1000,
      draw(c, age, alpha) {
        const t = age / 1000;
        const x = at.x + Math.sin(t * 0.9 + ph) * sway, y = at.y + fall * t;
        c.save();
        c.translate(x, y);
        c.rotate(spin * t + Math.sin(t * 1.4 + ph) * 0.6);
        c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(t * 1.1 + ph)));
        c.strokeStyle = "rgba(" + TRIBE_COPPER + "," + (0.75 * alpha) + ")";
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(0, -len / 2);
        c.quadraticCurveTo(len * 0.42, 0, 0, len / 2);
        c.quadraticCurveTo(-len * 0.42, 0, 0, -len / 2);
        c.moveTo(0, -len / 2); c.lineTo(0, len / 2 + 4);
        for (let k = 1; k < 4; k++) { const yy = -len / 2 + (k / 4) * len; c.moveTo(0, yy); c.lineTo(len * 0.22, yy - len * 0.12); c.moveTo(0, yy); c.lineTo(-len * 0.22, yy - len * 0.12); }
        c.stroke();
        c.restore();
      },
    };
  }
  function pollenRise() {
    const at = spot(4, H * 0.3, H);
    if (!at) return null;
    const rise = rand(10, 26), sway = rand(6, 16), ph = rand(0, 6.3), size = rand(1.2, 2.4), colour = Math.random() < 0.6 ? TRIBE_COPPER : TRIBE_SLATE;
    return {
      life: rand(5000, 8000),
      draw(c, age, alpha) {
        const t = age / 1000;
        c.fillStyle = "rgba(" + colour + "," + (0.7 * alpha) + ")";
        c.fillRect(at.x + Math.sin(t * 0.8 + ph) * sway, at.y - rise * t, size, size);
      },
    };
  }

  // ---------- APOTEKER TEPE: the hill, in pieces ----------
  // Since 2026-10-28 ("i want there to be design elements of this mountain
  // on the houses page ... nothing too fancy"): the house's own hill, as its
  // page draws it, in two kinds of piece. A stretch of THE RIDGE — the
  // owner's mountain's own skyline, hill.py's, every other point — drawn in
  // a hairline left to right, its contour lines drawing in over it one after
  // another, fainter and gentler the further off, and the summit's small
  // mark on its highest point. And now and then THE CORE: the split's eight
  // juices in a short leaning strip, Kogen's olive gold at its head to After
  // the Flood's pale green at its foot, hairline strata across it, growing
  // down out of nothing as the split opens, and its section line drawn up
  // out of its head to an arrow and A. Each comes up, stands a while and
  // goes; none on another, nor on the house at the front.
  const TEPE_INK = "31, 42, 32";
  const TEPE_JUICES = ["150, 140, 66", "150, 80, 26", "172, 96, 56", "214, 168, 52", "222, 186, 86", "230, 214, 128", "212, 192, 98", "190, 206, 162"];
  const TEPE_RIDGE = [[0, 0.3567], [0.047, 0.3577], [0.071, 0.3653], [0.095, 0.3601], [0.142, 0.3416], [0.19, 0.3306],
    [0.237, 0.315], [0.285, 0.297], [0.295, 0.2979], [0.301, 0.3083], [0.313, 0.2965], [0.332, 0.287], [0.342, 0.2827],
    [0.349, 0.2941], [0.351, 0.3202], [0.361, 0.3292], [0.38, 0.3235], [0.403, 0.3178], [0.427, 0.3202], [0.451, 0.3321],
    [0.474, 0.3425], [0.522, 0.3435], [0.546, 0.3416], [0.569, 0.3354], [0.593, 0.3269], [0.617, 0.3283], [0.64, 0.3235],
    [0.664, 0.3174], [0.688, 0.306], [0.707, 0.2965], [0.723, 0.287], [0.752, 0.2832], [0.771, 0.2728], [0.787, 0.2585],
    [0.797, 0.2438], [0.811, 0.2405], [0.83, 0.2467], [0.854, 0.2547], [0.878, 0.2557], [0.897, 0.2524], [0.901, 0.2353],
    [0.925, 0.2372], [0.972, 0.2111], [1, 0.1921]];   // across and down, both in the photograph's widths
  const TEPE_LINES = [[0, 0.62], [9, 0.38], [19, 0.24], [31, 0.13]];   // the ridge, then each contour: how far above, how strong
  const TEPE_DRAW_MS = 1300;               // a line drawn in, left to right
  const TEPE_LEAN = 0.4;                   // the core leans as the fault does (22° off upright)
  const tepeBoxes = () => things.filter((t) => t.tepe && !t.ending).map((t) => t.tepe);
  function tepeRoom(w, h) {
    // A place for a piece w by h whose box is clear of the house at the
    // front and of every piece of the hill standing.
    for (let i = 0; i < 16; i++) {
      const at = spot(Math.max(w, h) * 0.5);
      if (!at) continue;
      const box = { left: at.x - w / 2 - 14, right: at.x + w / 2 + 14, top: at.y - h / 2 - 14, bottom: at.y + h / 2 + 14 };
      if (box.top < CHROME || box.bottom > H || box.left < 0 || box.right > W) continue;
      // not under the way round — at the right of a wide window, across
      // the foot of a phone's
      if (W * SMALL > 700 ? box.right > W - 200 : box.bottom > H - 110 / SMALL) continue;
      const off = (b) => box.right < b.left || box.left > b.right || box.bottom < b.top || box.top > b.bottom;
      if (avoid && !off(avoid)) continue;
      if (!readAround.every(off) || !tepeBoxes().every(off)) continue;
      return { x: at.x, y: at.y, box };
    }
    return null;
  }
  function hillRidge() {
    // A stretch of the ridge, a third of it or so, at its own shape.
    const len = rand(0.26, 0.42), from = rand(0, 1 - len), w = rand(190, 300), k = w / len;
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = from + (len * i) / 40;
      let j = 1;
      while (j < TEPE_RIDGE.length - 1 && TEPE_RIDGE[j][0] < u) j++;
      const [x0, y0] = TEPE_RIDGE[j - 1], [x1, y1] = TEPE_RIDGE[j];
      pts.push([(u - from) * k, (y0 + ((y1 - y0) * (u - x0)) / (x1 - x0 || 1)) * k]);
    }
    const top = Math.min(...pts.map((p) => p[1])), low = Math.max(...pts.map((p) => p[1]));
    pts.forEach((p) => { p[1] -= top; });
    const h = low - top + TEPE_LINES[TEPE_LINES.length - 1][0] + 26;
    const room = tepeRoom(w, h);
    if (!room) return null;
    // Each contour the ridge's upper envelope over a stretch rounded off by
    // a mean over the same, lifted — gentle domes, never touching it.
    const lines = TEPE_LINES.map(([off, ink], n) => {
      const reach = 1 + n * 4;
      const env = pts.map((_, i) => Math.min(...pts.slice(Math.max(0, i - reach), i + reach + 1).map((p) => p[1])));
      const soft = env.map((_, i) => { const s = env.slice(Math.max(0, i - reach), i + reach + 1); return s.reduce((a, b) => a + b, 0) / s.length; });
      return { ink, pts: pts.map((p, i) => [p[0], (n ? Math.min(soft[i], p[1]) : p[1]) - off]) };
    });
    const peak = pts.reduce((a, p) => (p[1] < a[1] ? p : a), pts[0]);
    const ox = room.x - w / 2, oy = room.y - h / 2 + TEPE_LINES[TEPE_LINES.length - 1][0] + 18;
    return {
      tepe: room.box,
      life: rand(7000, 9500),
      draw(c, age, a) {
        c.save();
        c.translate(ox, oy);
        c.lineWidth = 1;
        c.lineJoin = "round";
        // every line let go at both ends, so a piece is a stretch of the
        // hill and not a cut-out of it
        const thin = c.createLinearGradient(0, 0, w, 0);
        thin.addColorStop(0, "rgba(" + TEPE_INK + ", 0)");
        thin.addColorStop(0.16, "rgba(" + TEPE_INK + ", 1)");
        thin.addColorStop(0.84, "rgba(" + TEPE_INK + ", 1)");
        thin.addColorStop(1, "rgba(" + TEPE_INK + ", 0)");
        c.strokeStyle = thin;
        lines.forEach((line, n) => {
          const drawn = ease((age - n * 260) / TEPE_DRAW_MS);
          if (drawn <= 0) return;
          const upto = drawn * (line.pts.length - 1);
          c.globalAlpha = line.ink * a;
          c.beginPath();
          for (let i = 0; i <= upto; i++) (i ? c.lineTo : c.moveTo).call(c, line.pts[i][0], line.pts[i][1]);
          const i = Math.floor(upto), f = upto - i;
          if (f > 0 && i + 1 < line.pts.length) c.lineTo(line.pts[i][0] + (line.pts[i + 1][0] - line.pts[i][0]) * f, line.pts[i][1] + (line.pts[i + 1][1] - line.pts[i][1]) * f);
          c.stroke();
        });
        // the summit's mark, once the ridge is drawn
        const mark = ease((age - TEPE_DRAW_MS) / 500);
        if (mark > 0) {
          c.strokeStyle = "rgb(" + TEPE_INK + ")";
          c.globalAlpha = 0.6 * a * mark;
          c.beginPath();
          c.moveTo(peak[0] + 0.5, peak[1] - 4);
          c.lineTo(peak[0] + 0.5, peak[1] - 22);
          c.stroke();
          c.strokeRect(peak[0] - 2.5, peak[1] - 28.5, 6, 6);
        }
        c.restore();
      },
    };
  }
  function hillCore() {
    // The split's juices in a short leaning strip, its section line above.
    const len = rand(70, 110), wide = 7, up = rand(30, 44);
    const w = len * TEPE_LEAN + 40, h = len + up + 16;
    const room = tepeRoom(w, h);
    if (!room) return null;
    // the strip's head: its foot is LEAN of its length to the left
    const hx = room.x + (len * TEPE_LEAN) / 2, hy = room.y - h / 2 + up + 16;
    return {
      tepe: room.box,
      life: rand(7500, 9500),
      draw(c, age, a) {
        const grown = ease(age / 1400), lined = ease((age - 1100) / 900), lettered = ease((age - 1800) / 600);
        c.save();
        c.translate(hx, hy);
        // the juices, down the strip as far as it has grown, let go at its foot
        const n = TEPE_JUICES.length, seg = len / n;
        for (let i = 0; i < n; i++) {
          const y0 = i * seg, y1 = Math.min((i + 1) * seg, len * grown);
          if (y1 <= y0) break;
          c.globalAlpha = 0.9 * a * (i < n - 2 ? 1 : i === n - 2 ? 0.75 : 0.45);
          c.fillStyle = "rgb(" + TEPE_JUICES[i] + ")";
          c.beginPath();
          c.moveTo(-y0 * TEPE_LEAN, y0);
          c.lineTo(-y0 * TEPE_LEAN + wide, y0);
          c.lineTo(-y1 * TEPE_LEAN + wide, y1 + 0.6);
          c.lineTo(-y1 * TEPE_LEAN, y1 + 0.6);
          c.fill();
        }
        // the strata, hairlines across it
        c.strokeStyle = "rgb(30, 40, 28)";
        c.lineWidth = 0.8;
        for (let i = 1; i < n; i++) {
          const y = i * seg;
          if (y > len * grown) break;
          c.globalAlpha = 0.35 * a;
          c.beginPath();
          c.moveTo(-y * TEPE_LEAN, y);
          c.lineTo(-y * TEPE_LEAN + wide, y + 1.2);
          c.stroke();
        }
        // the section line, a long and short dash up out of its head
        if (lined > 0) {
          const mx = wide / 2, reach = up * lined;
          c.strokeStyle = "rgb(" + TEPE_INK + ")";
          c.lineWidth = 1;
          c.globalAlpha = 0.5 * a;
          c.setLineDash([9, 3, 2, 3]);
          c.beginPath();
          c.moveTo(mx, -2);
          c.lineTo(mx + reach * TEPE_LEAN, -2 - reach);
          c.stroke();
          c.setLineDash([]);
          if (lettered > 0) {
            const ex = mx + up * TEPE_LEAN, ey = -2 - up, ang = Math.atan(TEPE_LEAN);
            c.globalAlpha = 0.6 * a * lettered;
            c.translate(ex, ey);
            c.rotate(ang);
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(-16, 0);
            c.stroke();
            c.fillStyle = "rgb(" + TEPE_INK + ")";
            c.beginPath();
            c.moveTo(-18, 0); c.lineTo(-13, -2.6); c.lineTo(-13, 2.6);
            c.fill();
            c.rotate(-ang);
            c.font = "9px \"IBM Plex Mono\", ui-monospace, monospace";
            c.fillText("A", -24, -10);
          }
        }
        c.restore();
      },
    };
  }

  // How often each is born (per second), and how many may stand at once.
  // ---------- PRIN LOMROS: the jungle, in its houses' greens ----------
  // (2026-12-08) The house's own page stands in a jungle drawn in specks —
  // vines hanging, ferns, leaves falling, motes in shafts of light — on
  // grounds that darken from Strangers to Prissana to PRIN. Here, on the
  // Houses view's white, three things of it in those greens (and DeuxTrois'
  // blue-grey, now and then): A VINE let down from the top of the window,
  // swaying, its leaves budding along it as it lowers and the hand pushing
  // it aside; A FIDDLEHEAD at the foot, a fern's curled head rising and
  // unrolling into its frond, a leaflet opening either side as it uncurls;
  // and SPORES drifting up through it. None on the house at the front.
  const LOM_GREENS = ["52, 67, 59", "31, 41, 36", "18, 26, 22", "88, 104, 114"];
  const LOM_LEAF = "74, 112, 82";
  const lomGreen = () => (Math.random() < 0.12 ? LOM_GREENS[3] : LOM_GREENS[Math.floor(Math.random() * 3)]);
  // Not under the way round: at the right of a wide window, across the
  // foot of a phone's.
  const lomRight = () => (W * SMALL > 700 ? W - 220 / SMALL : W - 20);
  const lomFoot = () => (W * SMALL > 700 ? H : H - 110 / SMALL);
  const lomStanding = (what) => things.filter((t) => t.lom === what && !t.ending);
  function lomX(r, list, fits) {
    // Somewhere across the window clear of the house at the front and of
    // the others of its kind, and where it `fits` (how long it may be
    // there, or nought).
    for (let i = 0; i < 18; i++) {
      const x = rand(20 + r, lomRight() - r);
      if (avoid && x + r > avoid.left && x - r < avoid.right) continue;
      if (list.some((t) => Math.abs(t.at - x) < r * 2.2)) continue;
      const room = fits(x);
      if (room) return { x, room };
    }
    return null;
  }
  // The boxes across the window's head a vine must not hang down through
  // on a wide window: the Menu, the two buttons and the search.
  const lomChrome = () => [...document.querySelectorAll(".menu-trigger, .sheet-filter, .sheet-search")]
    .map((e) => e.getBoundingClientRect()).filter((b) => b.width && b.top < 160)
    .map((b) => ({ left: b.left / SMALL, right: b.right / SMALL }));
  const across = (x, r, b) => x + r > b.left && x - r < b.right;
  function lomVine() {
    const chrome = PHONE ? [] : lomChrome();
    const got = lomX(40, lomStanding("vine"), (x) => {
      // (On a phone the chrome stands on a ground of its own, which hides it.)
      if (chrome.some((b) => across(x, 26, b))) return 0;
      // It stops short of the first house it would hang into.
      let most = rand(0.28, 0.6) * H;
      readAround.forEach((b) => { if (across(x, 40, b) && b.bottom > 0) most = Math.min(most, b.top - 34); });
      return most < 70 ? 0 : most;
    });
    if (!got) return null;
    const x0 = got.x, len = got.room, amp = rand(8, 22), ph = rand(0, 6.3), wave = rand(0.006, 0.012);
    const green = lomGreen();
    const N = Math.max(18, Math.round(len / 9));
    // Its leaves: every so often down it, either side by turns.
    const leaves = [];
    for (let y = rand(30, 50), side = Math.random() < 0.5 ? -1 : 1; y < len - 10; y += rand(22, 38), side = -side) {
      leaves.push({ at: y / len, side, size: rand(7, 13) * (0.7 + 0.5 * (y / len)), tilt: rand(0.5, 0.9) });
    }
    const push = new Float32Array(N + 1);
    let last = 0;
    const thing = {
      life: rand(9000, 13000),
      lom: "vine", at: x0,
      draw(c, age, a) {
        const t = age / 1000, dt = Math.min(0.05, Math.max(0, t - last));
        last = t;
        const grow = ease(age / 2600);
        const pts = [];
        for (let i = 0; i <= N; i++) {
          const k = i / N, y = -10 + len * k * grow;
          // it sways most at its free end, and a little along it
          let x = x0 + Math.sin(y * wave + ph) * amp * k + Math.sin(t * 0.55 + ph) * 14 * Math.pow(k, 1.6) + Math.sin(t * 1.3 + ph + k * 3) * 2.4 * k;
          // the hand pushes it aside, and it comes back slowly
          const dx = x + push[i] - hand.x, dy = y - hand.y, d = Math.hypot(dx, dy);
          const want = d < 90 && d > 0.1 ? (dx / d) * (1 - d / 90) * 46 * k : 0;
          push[i] += (want - push[i]) * Math.min(1, dt * (want ? 6 : 1.4));
          pts.push([x + push[i], y]);
        }
        c.save();
        c.lineCap = "round";
        c.strokeStyle = "rgba(" + green + "," + (0.6 * a).toFixed(3) + ")";
        c.lineWidth = 1.3;
        c.beginPath();
        pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
        // its leaves, each opening as the vine has lowered past it
        leaves.forEach((lf) => {
          const open = ease((grow - lf.at) / 0.12);
          if (open <= 0) return;
          const j = Math.min(N - 1, Math.floor(lf.at * N)), f = lf.at * N - j;
          const x = pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, y = pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f;
          const r = lf.size * open;
          c.save();
          c.translate(x, y);
          c.rotate(lf.side * lf.tilt + Math.sin(t * 0.9 + lf.at * 9) * 0.12);
          // a heart-shaped leaf on its stalk, hanging
          c.beginPath();
          c.moveTo(0, 0); c.lineTo(lf.side * r * 0.35, r * 0.35);
          c.translate(lf.side * r * 0.35, r * 0.35);
          c.moveTo(0, 0);
          c.bezierCurveTo(r * 0.75, -r * 0.2, r * 0.6, r * 0.95, 0, r * 1.5);
          c.bezierCurveTo(-r * 0.6, r * 0.95, -r * 0.75, -r * 0.2, 0, 0);
          c.fillStyle = "rgba(" + LOM_LEAF + "," + (0.16 * a).toFixed(3) + ")";
          c.fill();
          c.strokeStyle = "rgba(" + green + "," + (0.55 * a).toFixed(3) + ")";
          c.lineWidth = 0.9;
          c.stroke();
          c.beginPath(); c.moveTo(0, r * 0.1); c.lineTo(0, r * 1.25);
          c.lineWidth = 0.6;
          c.stroke();
          c.restore();
        });
        c.restore();
      },
    };
    return thing;
  }
  /** A FIDDLEHEAD: a fern's curled head rising out of the ground and
      unrolling, from its foot to its tip, into a frond — a leaflet opening
      either side of the stem wherever it has uncurled. */
  function lomFern() {
    const foot = lomFoot() + 6, lean = rand(-0.35, 0.35), dir = Math.random() < 0.5 ? -1 : 1;
    const got = lomX(50, lomStanding("fern"), (x) => {
      // It stops short of the first house it would grow into.
      let tall = rand(90, 170);
      readAround.forEach((b) => { if (across(x, 70, b) && b.top < foot) tall = Math.min(tall, (foot - b.bottom - 30) / 1.1); });
      return tall < 50 ? 0 : tall;
    });
    if (!got) return null;
    const x0 = got.x, tall = got.room;
    const green = lomGreen();
    const N = 46, step = tall / N * 1.15;
    const thing = {
      life: rand(9000, 12000),
      lom: "fern", at: x0,
      draw(c, age, a) {
        const t = age / 1000;
        const rise = ease(age / 1400);                 // the stem coming up
        const unroll = ease((age - 700) / 4200);       // and the head unrolling
        // walk the spine from the foot: each piece turns more the nearer
        // the tip, and less as the frond has unrolled past it
        let x = x0, y = foot, ang = -Math.PI / 2 + lean + Math.sin(t * 0.7 + x0) * 0.04;
        const pts = [[x, y, ang, 0]];
        const shown = Math.max(2, Math.round(N * (0.35 + 0.65 * rise)));
        for (let i = 1; i <= shown; i++) {
          const k = i / N;
          const curled = Math.max(0, Math.min(1, (k - unroll * 1.05) / 0.25));    // 0 where it has unrolled
          ang += dir * (0.012 + 0.42 * Math.pow(k, 2.2) * curled + 0.004 * Math.sin(t + k * 6));
          x += Math.cos(ang) * step; y += Math.sin(ang) * step;
          pts.push([x, y, ang, k, 1 - curled]);
        }
        c.save();
        c.lineCap = "round";
        c.strokeStyle = "rgba(" + green + "," + (0.62 * a).toFixed(3) + ")";
        c.lineWidth = 1.4;
        c.beginPath();
        pts.forEach(([px, py], i) => (i ? c.lineTo(px, py) : c.moveTo(px, py)));
        c.stroke();
        // the leaflets, where it has opened: longest a third of the way up
        c.lineWidth = 0.9;
        c.beginPath();
        pts.forEach(([px, py, pa, k, open], i) => {
          if (i < 6 || i % 2 || !open) return;
          const long = Math.sin(Math.PI * Math.min(1, (k - 0.08) / 0.92)) * 26 * open * (0.85 + 0.15 * Math.sin(t * 1.1 + k * 7));
          if (long < 1.5) return;
          [-1, 1].forEach((side) => {
            const la = pa + side * (1.05 - 0.25 * k);
            c.moveTo(px, py);
            c.quadraticCurveTo(px + Math.cos(la) * long * 0.55, py + Math.sin(la) * long * 0.55,
              px + Math.cos(la - side * 0.25) * long, py + Math.sin(la - side * 0.25) * long);
          });
        });
        c.stroke();
        c.restore();
      },
    };
    return thing;
  }
  function lomSpore() {
    const at = spot(4, H * 0.25, H);
    if (!at || at.x > lomRight()) return null;
    const rise = rand(8, 22), sway = rand(5, 14), ph = rand(0, 6.3), size = rand(1.1, 2.2), green = lomGreen();
    return {
      life: rand(5000, 9000),
      lom: "spore",
      draw(c, age, a) {
        const t = age / 1000;
        c.fillStyle = "rgba(" + green + "," + (0.55 * a * (0.6 + 0.4 * Math.sin(t * 2.3 + ph))).toFixed(3) + ")";
        c.fillRect(at.x + Math.sin(t * 0.7 + ph) * sway, at.y - rise * t, size, size);
      },
    };
  }

  const HOUSES = {
    pineward: [{ make: tree, rate: 2, most: 16 }, { make: needle, rate: 5, most: 50 }],
    // Fewer wells than there were soundings, and much larger — and a third
    // fewer again since the night of 2026-09-25 (0.45 a second, now 0.3).
    adar: [{ make: sounding, rate: 0.3, most: 3, first: 1 }, { make: dust, rate: 22, most: 160 }],
    "almost-human": [{ make: figure, rate: 1.2, most: 6 }, { make: rain, rate: 26, most: 80 }],
    ataraxia: [{ make: band, rate: 0.75, most: 6, first: 2 }],
    grande: [{ make: rise, rate: 90, most: 640 }],
    // One armoire and one drip, standing until the house is left; the
    // armoire first, since the drip stands on whichever side it does not.
    "les-abstraits": [{ make: armoire, rate: 5, most: 1, first: 1 }, { make: drip, rate: 5, most: 1, first: 1 }],
    tale: [{ make: doodle, rate: 2.6, most: 20 }],
    tombstone: [{ make: roots, rate: 1.6, most: 11 }, { make: soil, rate: 6, most: 40 },
      { make: petal, rate: 2.6, most: 360 }],
    // `first`: how many are there at once when the house is rested on.
    qimu: [{ make: stave, rate: 0.6, most: 4, first: 2 }, { make: passage, rate: 0.9, most: 4 }],
    // Om: a grand figure merging out of its pieces, rings merging into one,
    // and the word now and then (2026-10-11; loose shards, gone).
    om: [{ make: omRing, rate: 0.55, most: 4, first: 2 }, { make: omWord, rate: 0.05, most: 1 }],
    // Outsider: one window and one stick of incense, standing until the
    // house is left, as Les Abstraits' armoire does (a door stood with the
    // window until 2026-11-03).
    outsider: [{ make: casement, rate: 5, most: 1, first: 1 }, { make: incense, rate: 5, most: 1, first: 1 }],
    "lost-tribe": [{ make: flock, rate: 0.22, most: 2, first: 1 }, { make: leafFall, rate: 1.1, most: 10 }, { make: pollenRise, rate: 12, most: 70 }],
    // Apoteker Tepe: its hill in pieces, since 2026-10-28 (its fragments of
    // the 3D mountain stood here until 2026-10-22, "remove the mountain").
    "apoteker-tepe": [{ make: hillRidge, rate: 0.45, most: 3, first: 2 }, { make: hillCore, rate: 0.16, most: 1, first: 1 }],
    // Prin Lomros: vines let down from the top, fiddleheads unrolling at
    // the foot, spores drifting up (2026-12-08).
    "prin-lomros": [{ make: lomVine, rate: 0.5, most: 5, first: 2 }, { make: lomFern, rate: 0.32, most: 3, first: 1 },
      { make: lomSpore, rate: 7, most: 45 }],
  };

  // ============================================================
  // THE LOOP — it runs only while there is something to draw
  // ============================================================
  let things = [];
  let house = null;
  let owed = new Map();
  let last = 0;
  let running = false;

  function frame(now) {
    // What has come due is counted in real time, not in frames: on a busy
    // machine a frame can take a fifth of a second, and capped at 64ms the
    // motifs came up at a third of their pace (Qimu's staves were half
    // written when they should have been whole — a test of them failed now
    // and then on a slow machine, 2026-12-12). Past half a second it is a
    // pause (a tab put away), not a slow frame, and is not paid back.
    const dt = Math.min(500, now - (last || now));
    last = now;
    if (house && HOUSES[house]) {
      HOUSES[house].forEach((kind) => {
        const due = (owed.get(kind) || 0) + (kind.rate * dt) / 1000;
        let n = Math.floor(due);
        owed.set(kind, due - n);
        const standing = things.filter((t) => t.kind === kind && !t.ending).length;
        const most = PHONE && kind.most >= 10 ? Math.round(kind.most * FEWER_PHONE) : kind.most;
        n = Math.min(n, most - standing);
        for (let k = 0; k < n; k++) {
          const one = kind.make();
          if (one) { one.kind = kind; one.born = now; things.push(one); }
        }
      });
    }

    // Held where they stand while the Houses view fades out into the
    // Fragrances (2026-12-12), as the helix is (contact-sheet.js).
    const view = canvas.closest && canvas.closest(".view");
    if (view && view.classList.contains("crossing") && document.body.classList.contains("view-fragrances")) {
      requestAnimationFrame(frame);
      return;
    }
    ctx.clearRect(0, 0, W, H);
    // A well not drawn for a moment has gone.
    for (let i = wells.length - 1; i >= 0; i--) if (now - wells[i].seen > 150) wells.splice(i, 1);
    spacetime(ctx);
    things = things.filter((t) => {
      const age = now - t.born;
      // A thing that has lived its life fades on its own clock; one
      // whose house has been left fades on FADE_OUT_MS from where it had
      // got to.
      if (t.life && age > t.life && !t.ending) t.ending = { at: now, from: t.shown || 0, over: 1100 };
      // A thing that arrives by its own means (`sharp`: Almost Human's
      // figures glitch in) is not faded up as well.
      let alpha = t.sharp ? 1 : ease(age / (t.fadeIn || FADE_IN_MS));
      if (t.ending) alpha = t.ending.from * (1 - ease((now - t.ending.at) / t.ending.over));
      else t.shown = alpha;
      if (t.ending && now - t.ending.at >= t.ending.over) {
        if (t.well && wells.includes(t.well)) wells.splice(wells.indexOf(t.well), 1);
        if (t.end) t.end();
        return false;
      }
      if (alpha > 0.002) t.draw(ctx, age, alpha);
      return true;
    });

    if (things.length || house) requestAnimationFrame(frame);
    else { running = false; last = 0; }
  }
  function run() {
    if (running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  window.HouseMotifs = {
    start(key, el, around) {
      if (REDUCE_MOTION) return;
      house = HOUSES[key] ? key : null;
      // A first handful straight away — each still comes up on its own
      // FADE_IN_MS — so the page is not empty for the first second.
      owed = new Map((HOUSES[key] || []).map((kind) => [kind, Math.min(kind.most, Math.max(kind.first || 0, kind.rate * 0.8))]));
      // Qimu's music starts on its staves, every time it is rested on.
      if (key === "qimu") qimuSince = performance.now();
      // The pile starts again from the ground once the last one has gone.
      if (!things.some((t) => t.petal)) heap = [];
      readAround = (around || []).map((b) => (SMALL === 1 ? b
        : { left: b.left / SMALL, right: b.right / SMALL, top: b.top / SMALL, bottom: b.bottom / SMALL }));
      // Handed the house, the motifs keep clear of it; handed nothing,
      // they have the whole page — which is how the Houses view asks for
      // them now that they stand BEHIND the houses rather than over them.
      if (el) {
        const r = el.getBoundingClientRect();
        avoid = { left: r.left / SMALL - CLEAR, right: r.right / SMALL + CLEAR, top: r.top / SMALL - CLEAR, bottom: r.bottom / SMALL + CLEAR };
      } else {
        avoid = null;
      }
      // What was still fading from another house keeps fading; this
      // house's own come up among it.
      if (house) run();
    },
    // What is standing on the page, by kind — for anything that needs to
    // know (the tests), since the drawing itself cannot be asked.
    // How Outsider's window stands and its shutters swing, and where its
    // incense stands, for the tests.
    windows() {
      const k = (b) => ({ left: b.left * SMALL, right: b.right * SMALL, top: b.top * SMALL, bottom: b.bottom * SMALL });
      return things.filter((t) => t.swing && !t.ending).map((t) => {
        const d = t.swing();
        d.window = k(d.window);
        return d;
      });
    },
    incense() {
      return things.filter((t) => t.incense && !t.ending).map((t) => {
        const d = t.incense();
        return { x: d.x * SMALL, y: d.y * SMALL, tip: { x: d.tip.x * SMALL, y: d.tip.y * SMALL }, smoke: d.smoke };
      });
    },
    // How each of Om's rings standing now is drawn, for the tests.
    rings() {
      return things.filter((t) => t.rings && !t.ending).map((t) => t.rings);
    },
    // Where Apoteker Tepe's pieces of the hill stand, box by box, for the tests.
    hills() {
      return things.filter((t) => t.tepe && !t.ending).map((t) => ({ kind: t.kind.make.name, left: t.tepe.left * SMALL, right: t.tepe.right * SMALL, top: t.tepe.top * SMALL, bottom: t.tepe.bottom * SMALL }));
    },
    // Prin Lomros' vines and fiddleheads standing now, and its spores, for the tests.
    jungle() {
      const of = (what) => things.filter((t) => t.lom === what && !t.ending).map((t) => ({ x: t.at * SMALL }));
      return { vines: of("vine"), ferns: of("fern"), spores: things.filter((t) => t.lom === "spore" && !t.ending).length };
    },
    // Where Lost Tribe's birds are, flock by flock, for the tests.
    flocks() {
      return things.filter((t) => t.flock && !t.ending).map((t) => t.flock.map((b) => ({ x: b.x * SMALL, y: b.y * SMALL, vx: b.vx * SMALL, vy: b.vy * SMALL, rate: b.rate })));
    },
    // The scale the motifs are drawn at: three fifths on a phone, else 1.
    drawnAt() {
      return SMALL;
    },
    // (`census(true)` counts those fading out as well)
    census(fading) {
      const out = {};
      things.forEach((t) => { if ((fading || !t.ending) && t.kind) out[t.kind.make.name] = (out[t.kind.make.name] || 0) + 1; });
      return out;
    },
    // What Qimu & Musicians' music standing on the page is — its key, the
    // times written on it and every bar's metre, length in each hand and
    // pitches — for the tests, since the drawing itself cannot be asked.
    music() {
      return things.filter((t) => t.music && !t.ending).map((t) => ({ kind: t.kind.make.name, grand: !!t.grand, ...t.music }));
    },
    // THE FIELD the wells make together, for contact-sheet.js to draw the
    // Houses view through: a function from a point on the window to where
    // it is drawn (`x`, `y`), how big (`s`), how strongly (`a`) and how
    // far turned (`turn`, radians) — or null while there is no well.
    bend() {
      return wells.length ? (SMALL === 1 ? bendPoint : bendOnWindow) : null;
    },
    // Where ADAR's wells stand now, how far each reaches and how strong it
    // has come up (0 to 1) — for the tests, like `census`.
    wellsAt() {
      return wells.map((w) => ({ x: w.x * SMALL, y: w.y * SMALL, R: w.R * SMALL, s: w.s }));
    },
    stop(now) {
      house = null;
      const t = performance.now();
      things.forEach((one) => {
        if (!one.ending) one.ending = { at: t, from: one.shown || 0, over: now ? 1 : FADE_OUT_MS };
      });
      if (things.length) run();
    },
  };
})();
