// ============================================================
// SHARED SITE NAVIGATION
// Builds the "Menu" button and overlay that appears the same
// way on every page. Include it like this, near the top of
// <body>, on every page you create:
//
//   <script>window.SITE_ROOT = "../";</script>
//   <script src="../nav.js"></script>
//
// SITE_ROOT tells this script how many folders deep the current
// page is, so links work correctly wherever the page lives:
//   - on index.html (at the root itself), use ""
//   - on a page a folder in — every Menu page (/theories/,
//     /note-library/ …), a house, a piece in /works/ — use "../"
//
// THE MENU'S PAGES ARE AT ADDRESSES OF THEIR OWN NAMES (2026-10-01: "I
// want the page to be thetasteofaldehydes.com/x where x is the name of the
// thing on the menu"): each is the index.html of a folder of that name,
// and its link is the folder ("theories/"); the old addresses forward.
//
// To add or rename a page in the menu, edit the SITE_LINKS list
// below — that's the only place it needs to change.
// ============================================================

// ============================================================
// THE PAGE KEEPS ITS OWN TIME — "please make the animations in RE and in
// the test site clusters animate even when you click off of the page. as
// a matter of fact do that with all animations on the page please"
// (2026-09-28).
//
// Every drawing on the site moves a frame at a time, asking the browser
// for the next one (`requestAnimationFrame`) — and a browser holds those
// back from a page it thinks is not being looked at: in a tab behind
// another one, in a window gone to the background, and in some browsers
// in a window that is simply not the one in front. So a page clicked off
// stood still where it was, and picked up from there when it was looked
// at again.
//
// So this stands in for the browser when it will not give a frame. While
// the window is not the one in front, or the page is hidden, every frame
// asked for is also promised by a timer (`STAND_IN_MS`); whichever comes
// first draws it and the other is let go. In front and looked at, nothing
// changes: the browser's own frames, and no timer at all. A hidden page's
// timers are run at most about once a second by the browser, so what is
// drawn meanwhile moves slowly there — and the drawings that move by the
// clock rather than by the frame (the Explorations field, the test page's
// turning, the house pages' bands and crests) are exactly where they would
// have been when the page is looked at again.
//
// It is here because every page loads nav.js before anything that draws.
// `window.KeepTime.standIn` is true while a timer's frame is being drawn,
// for a drawing that measures its own frames (the test page's).
// ============================================================
(function () {
  const native = window.requestAnimationFrame && window.requestAnimationFrame.bind(window);
  const cancelNative = window.cancelAnimationFrame && window.cancelAnimationFrame.bind(window);
  if (!native || !cancelNative) return;
  const STAND_IN_MS = 40;              // a frame promised this soon, while not in front
  const KeepTime = (window.KeepTime = { standIn: false, frames: 0 });
  const waiting = new Map();           // id → { raf, timer }
  let next = 1;
  const inFront = () => !document.hidden && (typeof document.hasFocus !== "function" || document.hasFocus());

  window.requestAnimationFrame = function (callback) {
    const id = next++;
    const one = { raf: 0, timer: 0 };
    const run = (t, standIn) => {
      if (!waiting.has(id)) return;
      waiting.delete(id);
      if (one.raf) cancelNative(one.raf);
      if (one.timer) window.clearTimeout(one.timer);
      if (standIn) { KeepTime.standIn = true; KeepTime.frames++; }
      try { callback(t); } finally { KeepTime.standIn = false; }
    };
    one.promise = () => { if (!one.timer) one.timer = window.setTimeout(() => run(performance.now(), true), STAND_IN_MS); };
    waiting.set(id, one);
    // Handed on under the drawing's own name, so anything that tells the
    // drawings' frames apart by it (the landing page's tests do) still can.
    const given = (t) => run(t, false);
    try { Object.defineProperty(given, "name", { value: callback.name || "" }); } catch (e) { /* a name is only a courtesy */ }
    one.raf = native(given);
    if (!inFront()) one.promise();
    return id;
  };
  // A frame asked for while the page was in front, and not yet given when
  // it is clicked off, is promised then.
  const promiseAll = () => { if (!inFront()) waiting.forEach((one) => one.promise()); };
  window.addEventListener("blur", promiseAll);
  document.addEventListener("visibilitychange", promiseAll);
  window.cancelAnimationFrame = function (id) {
    const one = waiting.get(id);
    if (!one) return;
    waiting.delete(id);
    if (one.raf) cancelNative(one.raf);
    if (one.timer) window.clearTimeout(one.timer);
  };
})();

// ============================================================
// HOW SHARP A 3D DRAWING IS (2026-10-01 — "sometimes the note library
// looks really not HD on the phone ... check every other 3D render")
//
// As sharp as the screen allows, up to two device pixels a point — a
// phone too, which had 1.5 and showed it. And on a machine that cannot
// keep up at that (the middle of ninety frames over 21ms apart), a step
// softer at a time — an eighth — to three quarters of it at most, and
// never below the screen's own pixel; back up a step at a time once its
// frames are quick again (under 17.5ms), unless going up has just brought
// the slowness back, when it stays. The opening's frames are not judged.
//
// Here because every page loads nav.js before anything that draws. A
// drawing asks for one — `const sharp = window.Sharpness(resize)` — reads
// `sharp.ratio` when it sizes its canvas, and calls `sharp.frame(now)` at
// the head of every frame it draws, BEFORE it draws: a step is taken
// there, by calling `resize`, so the canvas is never left blank between
// frames. The Note Library has its own (network.js), from which this is
// taken. `sharp.judge(ms, times)` is for the tests.
// ============================================================
window.Sharpness = function (resize) {
  const MOST = Math.min(window.devicePixelRatio || 1, 2);
  const LEAST = Math.max(Math.min(MOST, 1), MOST * 0.75);
  const STEP = MOST / 8;
  const gaps = new Float32Array(90);
  let ratio = MOST, n = 0, last = 0, from = 0, lowered = 0, raised = 0, hold = false, clock = 0;
  function frame(t) {
    if (!from) from = t + 1500;
    if ((window.KeepTime && window.KeepTime.standIn) || t < from) { last = 0; n = 0; return; }
    if (last && t - last < 200) gaps[n++ % gaps.length] = t - last;
    last = t;
    if (n < gaps.length || n % 30 !== 0) return;
    const mid = Array.from(gaps).sort((a, b) => a - b)[gaps.length >> 1];
    if (mid > 21 && ratio > LEAST) {
      if (raised && t - raised < 6000) hold = true;
      ratio = Math.max(LEAST, ratio - STEP); lowered = t; n = 0; resize();
    } else if (mid < 17.5 && ratio < MOST && !hold && t - lowered > 4000) {
      ratio = Math.min(MOST, ratio + STEP); raised = t; n = 0; resize();
    }
  }
  return {
    get ratio() { return ratio; },
    frame,
    judge(ms, times = 1) {
      for (let k = 0; k < times; k++) {
        let t = clock = Math.max(performance.now(), clock, from) + 10000;
        last = 0;
        for (let i = 0; i <= gaps.length; i++) { frame(t); t += ms; }
        clock = t;
      }
      return ratio;
    },
  };
};

// ============================================================
// WHERE THE WRITING IS (2026-10-12 — the house pages' drawings "fade
// them under the words": "Keep every drawing, but let it go very faint
// wherever it passes behind writing")
//
// A drawing that keeps quiet over the writing asked only how far across
// the window a thing stood — over the column, or in the margins. On a
// phone there are no margins: the writing runs from one edge nearly to
// the other, so the whole drawing stood at its quiet, and that quiet,
// behind every word, was still plainly there. This says where the
// writing itself stands — every run of words on the page, measured off
// the words themselves (a Range round each run of text), in the page's
// own coordinates, and measured again when the page changes (it is
// resized, a part opens, the fonts or the pictures arrive) — so a
// drawing can go faint behind the words and stay as it is in the gaps
// between them. Nothing fixed to the window is writing (the Menu, a
// scale's reading, a button standing in a corner), nor anything hidden.
//
// Two ways to ask, both cheap:
//   Writing.at(x, y)          how much writing is at that point of the
//                             window, 0 to 1, soft at the edges
//                             (`FEATHER`) — for a drawing of specks, each
//                             asked as it is drawn.
//   Writing.hush(ctx, opts)   for a drawing of lines: at the end of its
//                             frame, what it has drawn behind the writing
//                             is taken back to `keep` of itself (0.3), in
//                             soft steps at the edges (`feather`) — and ONLY
//                             inside `regions` (boxes on the window), the
//                             room the drawing actually stands in, never
//                             laid over the whole window.
// Here because every page loads nav.js before anything that draws; it
// measures nothing until a drawing first asks.
// ============================================================
window.Writing = (function () {
  const FEATHER = 24;              // px over which the quiet comes on at the writing's edge
  const CELL = 6;                  // px, the squares `at` is read off
  const KEEP = 0.3;                // what is left of a drawing behind the words
  let boxes = [];                  // in the page's own coordinates
  let version = 0, watching = false, soon = 0;
  const fixed = new WeakMap();
  const SKIP = "script, style, noscript, template, canvas, [aria-hidden='true'], .visually-hidden";

  function standsFixed(el) {
    const chain = [];
    let found = false;
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      if (fixed.has(e)) { found = fixed.get(e); break; }
      chain.push(e);
      const cs = getComputedStyle(e);
      if (cs.position === "fixed" || cs.position === "sticky" || cs.visibility === "hidden") { found = true; break; }
    }
    chain.forEach((e) => fixed.set(e, found));
    return found;
  }

  function measure() {
    if (!document.body) return;
    const out = [];
    const sx = window.scrollX, sy = window.scrollY;
    const range = document.createRange();
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!/\S/.test(n.nodeValue)) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p || p.closest(SKIP) || standsFixed(p)) return NodeFilter.FILTER_REJECT;
        // Inside a part or a fold that is shut, nothing but its summary is
        // read — though the browser still measures the rest where it would
        // stand, and every house's drawing went quiet over that (2026-10-20).
        const shut = p.closest("details:not([open])");
        if (shut && !(p.closest("summary") && p.closest("summary").parentElement === shut)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      out.push({ l: r.left + sx, t: r.top + sy, r: r.right + sx, b: r.bottom + sy });
    }
    // The runs of one paragraph (broken by an <em> or a link) made one box.
    out.sort((a, b) => a.t - b.t || a.l - b.l);
    const merged = [];
    out.forEach((b) => {
      const m = merged[merged.length - 1];
      if (m && b.t <= m.b + 2 && b.l <= m.r && b.r >= m.l) {
        m.l = Math.min(m.l, b.l); m.r = Math.max(m.r, b.r); m.b = Math.max(m.b, b.b);
      } else merged.push({ ...b });
    });
    boxes = merged;
    version++;
  }

  function later(ms) {
    clearTimeout(soon);
    soon = setTimeout(measure, ms);
  }
  function watch() {
    if (watching) return;
    watching = true;
    measure();
    window.addEventListener("resize", () => later(120));
    window.addEventListener("load", () => { measure(); setTimeout(measure, 1200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
    // A part or a fold opening grows on a measured height: measured as it
    // goes and once it is open.
    document.addEventListener("toggle", () => { later(60); setTimeout(measure, 450); setTimeout(measure, 1000); }, true);
    if (window.ResizeObserver) new ResizeObserver(() => later(150)).observe(document.body);
    // The parts rise into place as the page arrives.
    setTimeout(measure, 1500);
    setTimeout(measure, 3200);
  }

  // THE SQUARES `at` reads, made again whenever the page has moved under
  // the window or been measured again.
  // (What it was laid for is kept as numbers, not a string made on every
  // call: a drawing asks for every speck, and the string was most of the
  // cost — 2026-12-10.)
  let grid = null, cols = 0, rows = 0;
  let forW = -1, forH = -1, forX = NaN, forY = NaN, forV = -1;
  function lay() {
    const W = window.innerWidth, H = window.innerHeight, sx = window.scrollX, sy = window.scrollY;
    if (W === forW && H === forH && sx === forX && sy === forY && version === forV) return;
    forW = W; forH = H; forX = sx; forY = sy; forV = version;
    cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
    if (!grid || grid.length !== cols * rows) grid = new Float32Array(cols * rows);
    else grid.fill(0);
    for (const b of boxes) {
      const l = b.l - sx, t = b.t - sy, r = b.r - sx, bt = b.b - sy;
      if (bt < -FEATHER || t > H + FEATHER || r < -FEATHER || l > W + FEATHER) continue;
      const c0 = Math.max(0, Math.floor((l - FEATHER) / CELL)), c1 = Math.min(cols - 1, Math.floor((r + FEATHER) / CELL));
      const r0 = Math.max(0, Math.floor((t - FEATHER) / CELL)), r1 = Math.min(rows - 1, Math.floor((bt + FEATHER) / CELL));
      for (let j = r0; j <= r1; j++) {
        const y = (j + 0.5) * CELL, dy = Math.max(t - y, 0, y - bt);
        for (let i = c0; i <= c1; i++) {
          const x = (i + 0.5) * CELL, dx = Math.max(l - x, 0, x - r);
          const v = 1 - Math.hypot(dx, dy) / FEATHER;
          const k = j * cols + i;
          if (v > grid[k]) grid[k] = v;
        }
      }
    }
  }

  return {
    KEEP,
    /** How much writing there is at (x, y) on the window: 0 to 1. */
    at(x, y) {
      watch();
      lay();
      const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
      if (i < 0 || j < 0 || i >= cols || j >= rows) return 0;
      return grid[j * cols + i];
    },
    /** What is left of a speck at (x, y): 1 clear of the writing, `keep` behind it. */
    under(x, y, keep = KEEP) {
      return 1 - (1 - keep) * this.at(x, y);
    },
    /** `under` for a drawing that asks for thousands of specks in one frame
        (Prin Lomros' jungle, 2026-12-10): the squares laid once, for where
        the page stands now, and a function reading them that asks nothing
        of the window — use it for that frame only. */
    sampler(keep = KEEP) {
      watch();
      lay();
      const g = grid, c = cols, r = rows, k = 1 - keep;
      return (x, y) => {
        const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
        return i < 0 || j < 0 || i >= c || j >= r ? 1 : 1 - k * g[j * c + i];
      };
    },
    /** Take back what `ctx` has drawn behind the writing, inside `regions`
        (boxes on the window: {l, t, r, b}), to `keep` of itself. The
        canvas is taken to stand at the window's top left, its transform
        set to the window's own pixels. */
    hush(ctx, opts = {}) {
      watch();
      const keep = opts.keep == null ? KEEP : opts.keep;
      if (keep >= 1) return;
      const W = window.innerWidth, H = window.innerHeight, sx = window.scrollX, sy = window.scrollY;
      const regions = (opts.regions || [{ l: 0, t: 0, r: W, b: H }])
        .map((g) => ({ l: Math.max(0, g.l), t: Math.max(0, g.t), r: Math.min(W, g.r), b: Math.min(H, g.b) }))
        .filter((g) => g.r > g.l && g.b > g.t);
      if (!regions.length) return;
      // A soft light wants a wider edge than a line does (`feather`), or the
      // edge of the writing shows through it as a seam.
      const feather = opts.feather || FEATHER;
      const STEPS = Math.max(4, Math.min(12, Math.round(feather / 4)));
      const each = 1 - Math.pow(Math.max(0.001, keep), 1 / STEPS);
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = "#000";
      ctx.globalAlpha = each;
      for (let s = 0; s < STEPS; s++) {
        const pad = feather * (STEPS - 1 - s) / (STEPS - 1);
        ctx.beginPath();
        let any = false;
        for (const b of boxes) {
          const l0 = b.l - sx - pad, t0 = b.t - sy - pad, r0 = b.r - sx + pad, b0 = b.b - sy + pad;
          if (b0 < 0 || t0 > H) continue;
          for (const g of regions) {
            const l = Math.max(l0, g.l), t = Math.max(t0, g.t), r = Math.min(r0, g.r), bt = Math.min(b0, g.b);
            if (r > l && bt > t) { ctx.rect(l, t, r - l, bt - t); any = true; }
          }
        }
        if (any) ctx.fill();
      }
      ctx.restore();
    },
    /** For the tests: the boxes of writing on the window now. */
    boxes() {
      watch();
      const sx = window.scrollX, sy = window.scrollY;
      return boxes.map((b) => ({ l: b.l - sx, t: b.t - sy, r: b.r - sx, b: b.b - sy }));
    },
    measure,
  };
})();

const SITE_LINKS = [
  { label: "Home", href: "" },
  { label: "Scent Descriptions", href: "scent-descriptions/" },
  { label: "Theories", href: "theories/" },
  { label: "Explorations & Researches", href: "explorations-and-researches/" },
  { label: "Favourites", href: "favourites/" },
  { label: "Note Library", href: "note-library/" },
  { label: "Perfumers", href: "perfumers/" },
  { label: "Search", href: "search/" },
  { label: "Contact", href: "contact/" },
];

// ============================================================
// THE TAB, WHILE IT IS NOT BEING LOOKED AT — "when you click off of the
// tab, then the tab should be called 'The Taste of Aldehydes'"
// (2026-09-27). Gone to another tab, every page's tab says the site's
// name; come back, and it says the page's own title again.
// ============================================================
(function () {
  const SITE_NAME = "The Taste of Aldehydes";
  let own = document.title;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (document.title !== SITE_NAME) own = document.title;
      document.title = SITE_NAME;
    } else if (document.title === SITE_NAME) {
      document.title = own;
    }
  });
})();

(function () {
  const root = typeof window.SITE_ROOT === "string" ? window.SITE_ROOT : "";
  // WHICH PAGE THIS IS, by its whole address. Every page in the Menu is a
  // folder of its own name since 2026-10-01 (thetasteofaldehydes.com/theories/,
  // served as its index.html), so the name on the end of the address says
  // nothing — every one of them ends in "/" — and "/x/" and "/x/index.html"
  // are the same page.
  const same = (path) => path.replace(/index\.html$/, "");
  const currentPath = same(window.location.pathname);

  // THE MENU'S OWN FACE (2026-10-01 — "change it to a more minimalist
  // font. not robotic or whatever, but slimmer maybe"): Jost, light — a
  // slim geometric sans — asked for here, once, rather than on every page,
  // since the Menu is on every page and only the Menu sets in it. Until it
  // arrives (or if it cannot) the names stand in the site's own face.
  if (!document.querySelector("link[data-menu-face]")) {
    const face = document.createElement("link");
    face.rel = "stylesheet";
    face.href = "https://fonts.googleapis.com/css2?family=Jost:wght@300;400&display=swap";
    face.dataset.menuFace = "";
    document.head.appendChild(face);
  }

  const trigger = document.createElement("button");
  trigger.className = "menu-trigger";
  trigger.type = "button";
  trigger.textContent = "Menu";
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", "site-menu-overlay");

  const overlay = document.createElement("div");
  overlay.className = "menu-overlay dark-surface";
  overlay.id = "site-menu-overlay";

  const list = document.createElement("ul");
  list.className = "menu-list";

  SITE_LINKS.forEach((link) => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    // (Home is the site's own address: the root, or "./" from the root)
    a.href = root + link.href || "./";
    a.textContent = link.label;
    if (same(new URL(a.href, window.location.href).pathname) === currentPath) a.classList.add("menu-current");
    li.appendChild(a);
    list.appendChild(li);
  });

  // THE SITE'S NAVIGATION, said as such to a screen reader: the links
  // stand in a <nav> (2026-09-27; they stood in a plain box).
  const nav = document.createElement("nav");
  nav.className = "menu-nav";
  nav.setAttribute("aria-label", "Site");
  nav.appendChild(list);
  overlay.appendChild(nav);
  document.body.appendChild(trigger);
  document.body.appendChild(overlay);

  // The trigger's word changes mid-transition rather than the instant
  // you click, and fades out and back in as it does — swapping the text
  // instantly is the one thing that still read as abrupt.
  let labelTimer = null;
  function setLabel(text) {
    clearTimeout(labelTimer);
    trigger.classList.add("label-swap");
    labelTimer = setTimeout(function () {
      trigger.textContent = text;
      trigger.classList.remove("label-swap");
    }, 200);
  }

  function setOpen(open) {
    overlay.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    setLabel(open ? "Close" : "Menu");
    trigger.setAttribute("aria-expanded", String(open));
  }

  trigger.addEventListener("click", () => setOpen(!overlay.classList.contains("open")));
  window.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });
  list.addEventListener("click", (e) => { if (e.target.tagName === "A") setOpen(false); });
})();

// ============================================================
// THE SMELL OF ALDEHYDES, on the right of the menu (2026-09-29 — the
// owner: "add some typography in the menu for the smell of aldehydes on
// the right side ... on theme (minimalist, particulate and/or geometric).
// if you want, code several variations, send me screenshots and then ill
// decide"). Three were made — the word in fizzing specks, a type specimen
// in five faces, and this — and the owner chose THE MOLECULE; the other
// two were taken out.
//
// The aldehyde itself, R–C(=O)–H, drawn in hairlines as a chemistry book
// draws it (the site's own icon's molecule), in a cloud of specks in the
// home page's colours; under it, three words for what it smells of. SVG,
// one small canvas and the stylesheet, in the site's own two faces.
//
// THE CLOUD (2026-09-30: "i dont want the circuling text around it; i want
// it to have particles similar in colour to that in the home page. not
// identical, but in general. if you want to keep text then keep metallic
// cold and soapy"): specks in the home page's warm grey, gold and violet —
// the gold round the double bond, the violet in two lobes off the oxygen —
// each turning slowly about its place and twinkling, drawn only while the
// menu is open. It is not the home page's cloud (that is the real one,
// solved): it only says the same thing in the same colours. The ring of
// words that turned round it — metallic, cold, fizzing, soapy, waxy, clean
// linen, snuffed candle, orange peel — is gone; METALLIC, COLD and SOAPY
// stand still under it.
//
// THE SPHERE (2026-10-01: "the aldehyde in the menu shouldnt have particles
// coming up exclusively; i want them to be around it and kind of exist in a
// sphere around it"): the vapour that rose off the oxygen is gone, and the
// specks round the molecule stand in a sphere about it instead, most of them
// out towards its two rings and some within, turning slowly about a leaning
// axis — the nearer side larger and brighter, the far side faint — each
// breathing a little in and out of its place.
//
// AN ELECTRON CLOUD (2026-10-01, later: "add particles to it and make them
// many more but also smaller. I want it to be like an electron cloud"):
// three times the specks — some 2,900 in the lobes and 1,900 in the sphere —
// at half the size, so it reads as a density rather than as dots: thick where the electrons are most often found and
// thinning out from there. Drawn a colour at a time with each speck's
// strength as the pen's alpha (no colour written out for every speck), and
// as small squares, which at this size are the same as round ones. Half as
// many on a phone.
//
// It is ornament, and is kept from a screen reader. It stands only where
// there is room for it — beside the list on a wide window, in the corner
// under it on a tall phone. With motion turned off it stands still.
// ============================================================
(function () {
  const overlay = document.getElementById("site-menu-overlay");
  if (!overlay) return;

  // What an aldehyde smells of, as a perfumer says it: the three the owner kept.
  const WORDS = ["metallic", "cold", "soapy"];

  const aside = document.createElement("div");
  aside.className = "menu-aldehydes";
  aside.setAttribute("aria-hidden", "true");
  aside.innerHTML =
    '<canvas class="ma-cloud"></canvas>' +
    '<svg class="ma-mol" viewBox="0 0 400 400">' +
      '<circle class="ma-orbit" cx="200" cy="200" r="150"/>' +
      '<circle class="ma-orbit ma-orbit-2" cx="200" cy="200" r="186"/>' +
      // The bonds: C to O twice (a double bond), C to R and C to H at 120
      // degrees below, stopping short of every letter.
      '<g class="ma-bonds">' +
        '<line x1="194" y1="176" x2="194" y2="120"/><line x1="206" y1="176" x2="206" y2="120"/>' +
        '<line x1="188" y1="214" x2="140" y2="242"/><line x1="212" y1="214" x2="260" y2="242"/>' +
      "</g>" +
      '<g class="ma-atoms">' +
        '<text x="200" y="203">C</text><text x="200" y="111">O</text>' +
        '<text x="126" y="259">R</text><text x="274" y="259">H</text>' +
      "</g>" +
    "</svg>" +
    '<p class="ma-words">' + WORDS.map((w) => "<span>" + w + "</span>").join("") + "</p>" +
    // the name on the left and the formula on the right (2026-10-01; the
    // other way round until then)
    '<p class="ma-caption"><span>The smell of aldehydes</span><span>R–CHO</span></p>';
  overlay.appendChild(aside);

  // UNDER THE LIST ON A PHONE (2026-10-14): in the corner at the foot of the
  // window, never higher than the last name — made smaller until it fits
  // (`--ma-k`, a scale about its bottom right corner), and not there at all
  // if it would be under 60% of itself. It was pinned to the corner at one
  // size whatever the list did, and on a smaller phone (360 × 780, 375 ×
  // 812), or where a long name runs onto two lines, it rose beside the last
  // two names. On a 390 × 844 phone it fits as it always stood.
  const FIT_GAP = 12;              // px its top stands below the last name's top, at the least
  function fitUnderList() {
    aside.classList.remove("ma-no-room");
    aside.style.removeProperty("--ma-k");
    if (window.innerWidth > 700) return;
    const last = overlay.querySelector(".menu-list li:last-child");
    if (!last || !aside.offsetHeight) return;
    // Where the last name stands, as laid out (its rise as the menu opens
    // left out of it).
    let top = 0;
    for (let el = last; el && el !== overlay; el = el.offsetParent) top += el.offsetTop;
    const foot = overlay.clientHeight - 16;           // `bottom: 16px`
    const k = Math.min(1, (foot - (top + FIT_GAP)) / aside.offsetHeight);
    if (k < 0.6) aside.classList.add("ma-no-room");
    else if (k < 1) aside.style.setProperty("--ma-k", k.toFixed(3));
  }
  new MutationObserver(() => { if (overlay.classList.contains("open")) fitUnderList(); })
    .observe(overlay, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", fitUnderList);
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", fitUnderList);

  // THE CLOUD, on its canvas under the drawing, in the drawing's own 400 ×
  // 400: where each speck belongs, in which colour, and its own clock.
  const canvas = aside.querySelector(".ma-cloud");
  const ctx = canvas.getContext && canvas.getContext("2d");
  if (!ctx) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const GREY = "186,178,167", GOLD = "224,178,82", VIOLET = "169,138,216";
  const TONES = [GREY, GOLD, VIOLET];
  let s = 17;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd() * 0.999)) * Math.cos(2 * Math.PI * rnd());
  const MANY = window.innerWidth < 700 ? 0.5 : 1;       // half as many on a phone
  const specks = [];
  const add = (n, tone, at, sx, sy, alpha) => {
    for (let i = 0, all = Math.round(n * MANY); i < all; i++) {
      specks.push({
        x: at[0] + gauss() * sx, y: at[1] + gauss() * sy, tone,
        r: 0.28 + rnd() * 0.5, a: alpha * (0.45 + rnd() * 0.55),
        turn: (rnd() < 0.5 ? -1 : 1) * (0.1 + rnd() * 0.3), orbit: 1.5 + rnd() * 5, ph: rnd() * 6.283,
      });
    }
  };
  // the double bond: two lobes either side of C=O, in gold
  add(600, GOLD, [176, 146], 13, 22, 1);
  add(600, GOLD, [224, 146], 13, 22, 1);
  // the lone pair: two lobes off the oxygen, up and out, in violet
  add(440, VIOLET, [164, 86], 17, 13, 1);
  add(440, VIOLET, [236, 86], 17, 13, 1);
  // a little of everything else close round the bonds, in the warm grey
  add(480, GREY, [200, 196], 48, 46, 0.55);
  add(160, GREY, [140, 246], 20, 16, 0.6);
  add(160, GREY, [260, 246], 20, 16, 0.6);

  // THE SPHERE round it all: a place on a sphere about the drawing's middle
  // for each speck (as many out towards its rings as within), in three
  // dimensions, turned each frame about a leaning axis and seen in a gentle
  // perspective.
  const MID = [200, 196], R = 168, FOCAL = 760, TILT = 0.42, TURN = 0.11;
  const sphere = [];
  for (let i = 0, all = Math.round(1900 * MANY); i < all; i++) {
    const u = rnd() * 2 - 1, th = rnd() * 6.283, w = Math.sqrt(1 - u * u);
    // most near the shell, some well within it
    const r = R * (rnd() < 0.72 ? 0.84 + rnd() * 0.2 : 0.38 + rnd() * 0.46);
    const pick = rnd();
    sphere.push({
      x: r * w * Math.cos(th), y: r * u, z: r * w * Math.sin(th),
      tone: pick < 0.16 ? GOLD : pick < 0.3 ? VIOLET : GREY,
      size: 0.22 + rnd() * 0.45, a: 0.32 + rnd() * 0.55,
      breathe: 0.02 + rnd() * 0.04, ph: rnd() * 6.283,
    });
  }
  const cosT = Math.cos(TILT), sinT = Math.sin(TILT);

  let raf = 0, born = 0, size = 0, ratio = 1;
  function frame(now) {
    raf = 0;
    const open = overlay.classList.contains("open");
    const box = canvas.getBoundingClientRect();
    if (!open || box.width < 2) return;          // shut, or no room for it
    if (Math.round(box.width) !== size) {
      size = Math.round(box.width);
      ratio = Math.min(window.devicePixelRatio || 1, 2);    // a phone too, since 2026-10-01: a 3D drawing as sharp as the screen, up to two
      canvas.width = Math.round(size * ratio);
      canvas.height = Math.round(size * ratio);
    }
    const k = (size / 400) * ratio;
    const t = still.matches ? 0 : (now - born) / 1000;
    ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, 400, 400);
    ctx.globalCompositeOperation = "lighter";
    // (light added to light, so the order they are drawn in does not show:
    // a colour at a time)
    // the sphere: the far side faint and small, the near side brighter
    const spin = 0.6 + t * TURN, cs = Math.cos(spin), sn = Math.sin(spin);
    for (const tone of TONES) {
      ctx.fillStyle = "rgb(" + tone + ")";
      for (const p of sphere) {
        if (p.tone !== tone) continue;
        const b = 1 + (still.matches ? 0 : p.breathe * Math.sin(t * 0.8 + p.ph));
        // turned about the upright, then leant towards you
        const x1 = (p.x * cs + p.z * sn) * b, z1 = (-p.x * sn + p.z * cs) * b, y1 = p.y * b;
        const y2 = y1 * cosT - z1 * sinT, z2 = y1 * sinT + z1 * cosT;
        const f = FOCAL / (FOCAL - z2);
        const near = (z2 / R + 1) / 2;                    // 0 the far side, 1 the near
        const twinkle = still.matches ? 1 : 0.75 + 0.25 * Math.sin(t * 1.3 + p.ph * 5);
        const r = p.size * f * (0.7 + 0.5 * near);
        ctx.globalAlpha = p.a * (0.22 + 0.78 * near) * twinkle;
        ctx.fillRect(MID[0] + x1 * f - r, MID[1] + y2 * f - r, r * 2, r * 2);
      }
      for (const p of specks) {
        if (p.tone !== tone) continue;
        const a = p.ph + t * p.turn;
        const x = p.x + Math.cos(a) * p.orbit + (still.matches ? 0 : Math.sin(p.y * 0.05 + t * 0.5) * 1.6);
        const y = p.y + Math.sin(a) * p.orbit * 0.8;
        const twinkle = still.matches ? 1 : 0.7 + 0.3 * Math.sin(t * 1.5 + p.ph * 7);
        ctx.globalAlpha = p.a * twinkle;
        ctx.fillRect(x - p.r, y - p.r, p.r * 2, p.r * 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    if (!still.matches) raf = requestAnimationFrame(frame);
  }
  const wake = () => { if (!raf && overlay.classList.contains("open")) { born = born || performance.now(); raf = requestAnimationFrame(frame); } };
  new MutationObserver(wake).observe(overlay, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("resize", () => { size = 0; wake(); });
})();

// ============================================================
// THE CURSOR
// Lives here rather than in its own file purely so it reaches
// every page without a script tag on each one — nav.js is
// already the shared site chrome.
//
// A hollow square with a dot in the middle. The dot is exactly
// where the pointer is; the square follows a beat behind, which
// is what makes it stretch when you move quickly and settle
// square when you stop. Over anything clickable it closes in and
// the dot opens up.
// ============================================================
(function () {
  // Nothing to replace on a touch screen, and no way to track it.
  if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;

  const LAG = 0.16;        // how far behind the square runs
  const STRETCH = 0.055;   // how much speed pulls it out of square

  const ring = document.createElement("div");
  ring.className = "cursor-ring";
  const dot = document.createElement("div");
  dot.className = "cursor-dot";
  document.body.appendChild(ring);
  document.body.appendChild(dot);
  document.documentElement.classList.add("has-cursor");

  let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
  let rx = tx, ry = ty;
  let awake = false;
  let lastUnder = null;

  // Rather than trusting a .dark-surface class to have been put on
  // everything dark, this reads the actual colour underneath: walk up
  // from whatever is under the pointer until something is painting an
  // opaque background, and go light if that colour is dark. The class
  // is still honoured, as a shortcut for panels whose own background
  // is transparent. Only re-checked when the element underneath
  // changes, so getComputedStyle isn't called on every mouse move.
  /** A computed background colour as three 0-255 numbers and an alpha,
      or null if there is no colour there.

      IT HAS TO READ `color()` AS WELL AS `rgb()`, and that is not
      fussiness. A background written with `color-mix()` — which is how
      Pineward's ground is mixed — computes to `color(srgb 0.96 0.97
      0.96)`, whose components run 0 to 1 rather than 0 to 255. Pulling
      the numbers out and treating them as 0-255 reads a white page as
      very nearly black, so the cursor went WHITE ON WHITE and could not
      be seen at all. That shipped; this is the fix. */
  function colourOf(computed) {
    const parts = computed && computed.match(/[\d.]+/g);
    if (!parts || parts.length < 3) return null;
    const nums = parts.map(Number);
    const scale = /^color\(/.test(computed.trim()) ? 255 : 1;
    return {
      r: nums[0] * scale, g: nums[1] * scale, b: nums[2] * scale,
      a: nums.length > 3 ? nums[3] : 1,
    };
  }

  /* WHAT A PICTURE IS, UNDER THE POINTER. A background colour is not
     the whole of what can be dark: a photograph paints no background at
     all, so over a dark bottle on the contact sheet, or over Haxan's
     pictures, the walk above went straight through the picture to the
     white page behind it and the cursor stayed black ON black. This
     reads the picture itself — a small patch of it round the point, at
     the picture's own resolution, honouring `object-fit` — and returns
     its lightness, or null if it cannot be read (not loaded yet, or from
     another site, which the browser will not let a page read). */
  const probe = document.createElement("canvas");
  probe.width = probe.height = 5;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  function lightOfImage(img, x, y) {
    if (!img.complete || !img.naturalWidth) return null;
    const box = img.getBoundingClientRect();
    if (!box.width || !box.height) return null;
    const nw = img.naturalWidth, nh = img.naturalHeight;
    const fit = getComputedStyle(img).objectFit;
    let sx = nw / box.width, sy = nh / box.height, ox = 0, oy = 0;
    if (fit === "cover" || fit === "contain") {
      const s = fit === "cover"
        ? Math.min(nw / box.width, nh / box.height)
        : Math.max(nw / box.width, nh / box.height);
      sx = sy = s;
      ox = (nw - box.width * s) / 2;
      oy = (nh - box.height * s) / 2;
    }
    const px = ox + (x - box.left) * sx, py = oy + (y - box.top) * sy;
    if (px < 0 || py < 0 || px >= nw || py >= nh) return null;
    const half = Math.max(2, 3 * sx);
    try {
      probeCtx.clearRect(0, 0, 5, 5);
      probeCtx.drawImage(img, px - half, py - half, half * 2, half * 2, 0, 0, 5, 5);
      const d = probeCtx.getImageData(0, 0, 5, 5).data;
      let sum = 0, weight = 0;
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3] / 255;
        sum += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) * a;
        weight += a;
      }
      // A transparent patch (a logo on nothing) says nothing about the
      // colour; let whatever is behind it answer instead.
      if (weight < 12) return null;
      return sum / weight;
    } catch (err) {
      return null;
    }
  }

  // Everything under the point, from the top down — rather than the
  // top element and its parents — so a picture that stands BEHIND a
  // transparent link or caption is still found and read.
  function isDarkAt(x, y) {
    const stack = document.elementsFromPoint(x, y);
    for (const node of stack) {
      if (node === ring || node === dot) continue;
      if (node.classList && node.classList.contains("dark-surface")) return true;
      if (node.tagName === "IMG") {
        const light = lightOfImage(node, x, y);
        if (light !== null) return light < 115;
      }
      // A DRAWING THAT SAYS WHERE IT IS DARK (2026-11-11): a canvas paints
      // no background, so a dark shape drawn on it on a pale page left the
      // cursor black on black — the Perfumers page's blobs. A canvas may
      // carry `darkAt(x, y)`, true where what it draws there is dark, false
      // where it is light, null where it has nothing to say.
      if (node.tagName === "CANVAS" && typeof node.darkAt === "function") {
        const said = node.darkAt(x, y);
        if (said === true || said === false) return said;
      }
      const found = colourOf(getComputedStyle(node).backgroundColor);
      if (found && found.a > 0.5) {
        return 0.2126 * found.r + 0.7152 * found.g + 0.0722 * found.b < 115;
      }
    }
    return false;
  }

  // Re-read when what is underneath changes, or when the pointer has
  // moved far enough to be over a different part of a picture, whose
  // colour changes from one point to the next.
  let readAt = { x: -99, y: -99 };
  function reread(force) {
    const under = document.elementFromPoint(tx, ty);
    const moved = Math.abs(tx - readAt.x) + Math.abs(ty - readAt.y);
    if (!force && under === lastUnder && moved <= 6) return;
    lastUnder = under;
    readAt = { x: tx, y: ty };
    const onDark = isDarkAt(tx, ty);
    ring.classList.toggle("on-dark", onDark);
    dot.classList.toggle("on-dark", onDark);
  }

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    tx = e.clientX;
    ty = e.clientY;
    if (!awake) {
      awake = true;
      rx = tx; ry = ty;
      document.documentElement.classList.add("cursor-awake");
    }
    dot.style.transform = "translate(" + tx + "px," + ty + "px) translate(-50%,-50%)";
    // pointer-events:none on the ring/dot means elementFromPoint sees
    // straight through them to whatever's actually underneath. Read once a
    // frame, at its head (`follow`), not on every movement: a mouse reports
    // more often than the screen draws, and asking what is under a point
    // makes the browser lay the page out first if anything has changed.
    readWanted = true;
  }, { passive: true });
  let readWanted = false;

  // A page that moves under a still pointer — scrolling, a picture
  // arriving, a drawing opening over the page — changes what is under
  // it without a pointermove, so it is read again every so often too.
  setInterval(() => { if (awake) reread(true); }, 400);

  document.addEventListener("mouseleave", () => document.documentElement.classList.remove("cursor-awake"));
  document.addEventListener("mouseenter", () => { if (awake) document.documentElement.classList.add("cursor-awake"); });

  document.addEventListener("mouseover", (e) => {
    const target = e.target.closest && e.target.closest("a, button, [role='button'], input, textarea, select");
    ring.classList.toggle("near", !!target);
    dot.classList.toggle("near", !!target);
  });

  // Held rather than reset to 0 below the speed threshold: the ring is
  // still visibly stretched at that point (pull isn't quite zero yet),
  // so snapping the angle back to 0 there showed as a little flick
  // right as the cursor settled. Holding the last real direction lets
  // the stretch relax away to nothing before its angle stops mattering.
  let ringAngle = 0;

  let wrote = "";
  function follow() {
    requestAnimationFrame(follow);
    if (readWanted) { readWanted = false; reread(false); }
    const dx = tx - rx;
    const dy = ty - ry;
    // (still, and settled: nothing to write — the ring stays where it is)
    if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && wrote) return;
    rx += dx * LAG;
    ry += dy * LAG;

    // Pulled along its own direction of travel, by however far it is
    // currently behind.
    const speed = Math.min(60, Math.hypot(dx, dy));
    if (speed > 1) ringAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
    const pull = speed * STRETCH;
    const t = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px) translate(-50%,-50%)" +
      " rotate(" + ringAngle.toFixed(1) + "deg) scale(" + (1 + pull * 0.16).toFixed(3) + "," + (1 - pull * 0.1).toFixed(3) + ")";
    if (t !== wrote) { ring.style.transform = t; wrote = t; }
  }
  requestAnimationFrame(follow);
})();
