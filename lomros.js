// ============================================================
// PRIN LOMROS — houses/prin-lomros.html
//
// The fourteenth house in Scent Descriptions (2026-12-08), and the only
// page that is four houses at once: the four houses of the perfumer Prin
// Lomros — Strangers Parfumerie, Parfum Prissana, PRIN and DeuxTrois, which
// is coming soon. The owner's words for all of it are in the page's own
// head comment; this file is what moves.
//
//   THE GATE        The page opens on the window cut into four by three
//                   diagonals at 30° from the upright (LEAN), a house to
//                   each, its name WRITTEN OUT in its band as the page
//                   arrives, one band after another — and nothing scrolls
//                   until one is chosen. Chosen, its band opens over the
//                   whole window and the other three are pushed off either
//                   side and recede (`choose`, OPEN_MS).
//   THE PUSH        The four houses stand side by side. The two big circled
//                   arrows at the middle of the left and right, fixed so
//                   they stay as the page is scrolled, go from one house to
//                   the next as a presentation's PUSH does: the next slides
//                   in from one side, pushing this one out of the other —
//                   the keys and a sideways swipe too (`push`, PUSH_MS). Each
//                   house keeps where you were in it.
//   THE WATER       The description is the same on all four — the head and
//                   the introduction, copied to the top of each (`copyOfTop`)
//                   — and on each, its own house's paragraph comes up to the
//                   surface while the others SINK UNDER WATER, the owner's
//                   words (`surface`). The first, about Prin Lomros himself,
//                   stays up on all of them.
//   THE JUNGLE      Behind it, each house on a ground of its own — lightest
//                   Strangers, darker Prissana, darkest PRIN, DeuxTrois a
//                   blue grey — and in it a jungle drawn entirely in specks
//                   (`scene`): light coming down through the canopy as
//                   shafts of floating motes, vines hanging from the top of
//                   the window, ferns rising from its foot, leaves falling,
//                   mist along the floor, and each house its own creatures:
//                   butterflies in Strangers, fireflies in Prissana and more
//                   of them in PRIN, where now and then a pair of eyes opens
//                   in the ferns. Lowkey, the owner asked, but there, and
//                   PART OF THE PLACE: the vines and the ferns swing as a
//                   house is pushed in or out and give way to the hand, the
//                   leaves are blown by it and lifted by the scroll, the
//                   fireflies scatter from it, the butterflies come to it,
//                   and the eyes close and go when it comes near.
//
// ONE CLOCK. The push and the gate's opening are moved by this file's own
// frame (`tick`), the same frame that draws the jungle, so the grounds, the
// writing and the specks always stand exactly together — a transition
// left to the stylesheet runs on a clock of its own and the drawing behind
// it trails a frame. The houses travel by transform alone.
//
// house.js counts one house at a time: told by `house:volume` which house
// is shown, the rank down the side and the reading count only its
// fragrances. notes.js files each fragrance under its house's `data-notes`.
//
// WITH REDUCED MOTION: the gate is there, but a choice opens its house at
// once; a push is a change; the description simply stands as it is for the
// house; the jungle is drawn once, still.
//
// WITHOUT THIS SCRIPT the page is the four houses one under the other,
// every word of them there, the description once at the top.
// ============================================================
(function () {
  const page = document.querySelector("body.lomros-page");
  if (!page) return;
  const main = page.querySelector(".page-main");
  const houses = [...document.querySelectorAll(".lom-house")];
  const head = document.querySelector(".lom-head");
  const about = document.querySelector(".lom-about");
  if (!main || houses.length !== 4 || !head || !about) return;

  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const KEYS = houses.map((house) => house.dataset.house);

  // ============================================================
  // TUNING
  // ============================================================
  const LEAN = 30;                 // degrees from the upright — the owner's
  const DEG = Math.PI / 180;
  const WRITE_FROM = 420;          // ms before the first name is written
  const WRITE_GAP = 360;           // ms between one band's name and the next
  const WRITE_EACH = 62;           // ms a letter
  const LABEL_AT = [0.40, 0.47, 0.53, 0.60];   // where down each band its name stands
  const FIT_LEAST = 0.6;           // the smallest a name is drawn, where its band is narrow
  const OPEN_MS = 1250;            // the chosen house opening over the window
  const PUSH_MS = 900;             // one push
  const SINK_AFTER = 260;          // ms after landing before the water moves
  const SWIPE = 64;                // px sideways a finger must go to push

  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const clamp01 = (t) => Math.max(0, Math.min(1, t));

  // ============================================================
  // THE PAGE, LAID OUT FOR FOUR
  //
  // The head and the introduction are taken into one box (`top`) and stood
  // at the head of whichever house is shown; every other house carries a
  // copy of it — the same words, not read twice by a screen reader (inert,
  // hidden from it, its ids and its heading's rank taken off). A house's
  // contents are wrapped (`.lom-house-body`) so the house can be cut to the
  // window and its writing moved inside it while it is pushed.
  // ============================================================
  const top = document.createElement("div");
  top.className = "lom-top";
  head.before(top);
  top.append(head, about);

  const bodies = [];
  const slots = [];
  houses.forEach((house) => {
    const body = document.createElement("div");
    body.className = "lom-house-body";
    while (house.firstChild) body.appendChild(house.firstChild);
    const slot = document.createElement("div");
    slot.className = "lom-slot";
    body.prepend(slot);
    house.appendChild(body);
    bodies.push(body);
    slots.push(slot);
  });

  // THE WATER needs each paragraph's words wrapped once, so the paragraph
  // can sink (its own transition) while what is in it sways (an animation
  // of its own) — one element cannot be given both.
  about.querySelectorAll(".lom-say").forEach((say, n) => {
    const water = document.createElement("span");
    water.className = "lom-say-water";
    while (say.firstChild) water.appendChild(say.firstChild);
    say.appendChild(water);
    say.style.setProperty("--n", n);
  });

  function copyOfTop() {
    const copy = top.cloneNode(true);
    copy.classList.add("lom-top-copy");
    copy.setAttribute("aria-hidden", "true");
    copy.inert = true;
    copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
    copy.querySelectorAll("[aria-labelledby]").forEach((el) => el.removeAttribute("aria-labelledby"));
    copy.querySelectorAll(".human-rises").forEach((el) => el.classList.remove("human-rises"));
    const h1 = copy.querySelector("h1");
    if (h1) {
      const title = document.createElement("p");
      title.className = "lom-h1";
      title.innerHTML = h1.innerHTML;
      h1.replaceWith(title);
    }
    return copy;
  }

  slots[0].appendChild(top);
  for (let k = 1; k < 4; k++) {
    const copy = copyOfTop();
    slots[k].appendChild(copy);
    surface(copy, KEYS[k], true);
  }
  surface(top, "all", true);

  // THE FOOT — the credit and the way on — travels with the house shown.
  const tail = [document.querySelector(".house-credit"), document.querySelector(".human-foot")].filter(Boolean);

  // ============================================================
  // THE WATER — which paragraph is up
  // ============================================================
  /** Bring `key`'s paragraph to the surface of this copy of the
      description and sink the rest. `still`: at once, with no movement. */
  function surface(box, key, still) {
    const pool = box.querySelector(".lom-pool");
    if (!pool) return;
    if (still || REDUCE) pool.classList.add("lom-still");
    pool.dataset.surface = key;
    pool.querySelectorAll(".lom-say").forEach((say) => {
      const whose = say.dataset.for;
      say.classList.toggle("is-sunk", key !== "all" && whose !== "all" && whose !== key);
      say.classList.toggle("is-up", key !== "all" && whose === key);
    });
    if (still || REDUCE) {
      void pool.offsetWidth;
      pool.classList.remove("lom-still");
    }
  }

  // ============================================================
  // THE GROUNDS AND THE JUNGLE'S CANVAS — behind everything, in the
  // order the page paints them: the grounds, the specks, the writing.
  // ============================================================
  const groundBox = document.createElement("div");
  groundBox.className = "lom-grounds";
  groundBox.setAttribute("aria-hidden", "true");
  const grounds = KEYS.map((key) => {
    const ground = document.createElement("div");
    ground.className = "lom-ground";
    ground.dataset.house = key;
    groundBox.appendChild(ground);
    return ground;
  });
  const canvas = document.createElement("canvas");
  canvas.className = "lom-jungle";
  canvas.setAttribute("aria-hidden", "true");
  main.before(groundBox, canvas);
  const ink = canvas.getContext("2d");

  // ============================================================
  // THE GATE
  // ============================================================
  const gate = document.createElement("div");
  gate.className = "lom-gate";
  gate.setAttribute("role", "group");
  gate.setAttribute("aria-label", "Prin Lomros: choose a house");
  const lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  lines.setAttribute("class", "lom-gate-lines");
  lines.setAttribute("aria-hidden", "true");
  const seams = [0, 1, 2].map(() => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    lines.appendChild(line);
    return line;
  });
  gate.appendChild(lines);

  const gateHead = document.createElement("p");
  gateHead.className = "lom-gate-head";
  gateHead.innerHTML = '<span class="lom-gate-kicker">Scent Descriptions · 14</span>' +
    '<span class="lom-gate-title">Prin Lomros</span>';
  gate.appendChild(gateHead);

  const bands = houses.map((house, k) => {
    const named = house.querySelector(".lom-house-head h2");
    const name = named ? named.textContent.trim() : KEYS[k];
    const mark = house.querySelector(".lom-house-head .human-section-mark");
    const year = mark ? (mark.textContent.split("·")[1] || "").trim() : "";
    const soon = house.classList.contains("lom-soon");
    const band = document.createElement("button");
    band.type = "button";
    band.className = "lom-band";
    band.dataset.house = KEYS[k];
    band.setAttribute("aria-label", name + (soon ? ", coming soon" : ""));
    const label = document.createElement("span");
    label.className = "lom-band-label";
    label.setAttribute("aria-hidden", "true");
    const written = document.createElement("span");
    written.className = "lom-band-name";
    // THE NAME, WRITTEN OUT a letter at a time: every letter its own,
    // each word its own line, every letter's moment worked out here.
    let at = 0;
    name.split(" ").forEach((word) => {
      const line = document.createElement("span");
      line.className = "lom-band-word";
      [...word].forEach((ch) => {
        const letter = document.createElement("span");
        letter.className = "lom-ch";
        letter.textContent = ch;
        letter.style.setProperty("--d", (WRITE_FROM + k * WRITE_GAP + at * WRITE_EACH) + "ms");
        at += 1;
        line.appendChild(letter);
      });
      at += 2;
      written.appendChild(line);
    });
    const done = WRITE_FROM + k * WRITE_GAP + at * WRITE_EACH;
    const rule = document.createElement("span");
    rule.className = "lom-band-rule";
    rule.style.setProperty("--d", done + "ms");
    const sub = document.createElement("span");
    sub.className = "lom-band-sub";
    sub.textContent = soon ? "Coming soon" : year;
    sub.style.setProperty("--d", (done + 120) + "ms");
    const ring = document.createElement("span");
    ring.className = "lom-band-ring";
    ring.style.setProperty("--d", (done + 220) + "ms");
    label.append(written, rule, sub, ring);
    band.appendChild(label);
    gate.appendChild(band);
    return { band: band, label: label, soon: soon };
  });

  const gateFoot = document.createElement("p");
  gateFoot.className = "lom-gate-foot";
  gateFoot.innerHTML = '<a class="lom-gate-back" href="../scent-descriptions/#house-14">Back to the houses</a>' +
    '<span class="lom-gate-hint">Choose a house</span>';
  gate.appendChild(gateFoot);
  page.appendChild(gate);

  // ============================================================
  // THE ARROWS
  // ============================================================
  function arrow(way) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "lom-arrow lom-arrow-" + way;
    button.innerHTML =
      '<span class="lom-arrow-ring" aria-hidden="true"><svg viewBox="0 0 24 24">' +
      (way === "prev" ? '<path d="M14.6 4.8 7.4 12l7.2 7.2"/>' : '<path d="M9.4 4.8 16.6 12l-7.2 7.2"/>') +
      '</svg></span><span class="lom-arrow-say" aria-hidden="true"></span>';
    page.appendChild(button);
    return button;
  }
  const prevButton = arrow("prev");
  const nextButton = arrow("next");
  prevButton.addEventListener("click", () => step(-1));
  nextButton.addEventListener("click", () => step(1));

  const nameOf = (k) => {
    const named = houses[k].querySelector(".lom-house-head h2");
    return named ? named.textContent.trim() : KEYS[k];
  };
  function sayArrows() {
    if (on < 0) return;
    const back = (on + 3) % 4, on1 = (on + 1) % 4;
    prevButton.setAttribute("aria-label", "Back a house: " + nameOf(back));
    nextButton.setAttribute("aria-label", "On a house: " + nameOf(on1));
    prevButton.querySelector(".lom-arrow-say").textContent = nameOf(back);
    nextButton.querySelector(".lom-arrow-say").textContent = nameOf(on1);
  }

  // ============================================================
  // WHERE THINGS STAND
  // ============================================================
  let on = -1;                     // the house shown; -1 while choosing
  const kept = [0, 0, 0, 0];       // where each house was scrolled to
  const offset = [0, 0, 0, 0];     // where each house's ground stands across the window
  let opening = null;              // the gate opening: { k, from }
  let moving = null;               // a push: { from, to, dir, start }
  let queued = 0;                  // one more push asked for while one runs

  const root = document.documentElement;

  function lock(locked) {
    root.classList.toggle("lom-gated", locked);
  }

  function chrome(k) {
    KEYS.forEach((key, n) => page.classList.toggle("lom-at-" + key, n === k));
    page.classList.toggle("dark-surface", KEYS[k] !== "deuxtrois");
  }

  /** The house shown is `to`: in the page's flow, the description up
      for it, the foot with it, the rank counting it. */
  function land(to, sinkAfter) {
    houses.forEach((house, n) => {
      house.classList.toggle("is-on", n === to);
      house.classList.remove("is-moving");
      house.style.transform = "";
      bodies[n].style.transform = "";
    });
    grounds.forEach((ground, n) => {
      ground.classList.toggle("is-on", n === to);
      ground.classList.remove("is-moving");
      ground.style.transform = "";
      ground.style.clipPath = "";
      ground.style.opacity = "";
      offset[n] = 0;
    });
    const was = top.parentNode;
    if (was !== slots[to]) {
      const copy = slots[to].firstElementChild;
      slots[to].replaceChildren(top);
      if (copy && was) {
        was.replaceChildren(copy);
        surface(copy, KEYS[slots.indexOf(was)], true);
      }
    }
    tail.forEach((el) => bodies[to].appendChild(el));
    on = to;
    page.dataset.house = KEYS[to];
    chrome(to);
    main.style.minHeight = "";
    window.scrollTo(0, kept[to]);
    document.dispatchEvent(new CustomEvent("house:volume", { detail: { root: houses[to] } }));
    sayArrows();
    if (REDUCE) surface(top, KEYS[to], true);
    else window.setTimeout(() => { if (on === to && !moving) surface(top, KEYS[to]); }, sinkAfter || SINK_AFTER);
    need();
  }

  // ============================================================
  // CHOOSING
  // ============================================================
  /** The gate is gone, for good. */
  function gateGone() {
    gate.hidden = true;
    gate.classList.remove("is-choosing", "is-writing");
    page.classList.remove("lom-gate-up");
    page.classList.add("lom-chosen");
    lock(false);
  }

  function choose(k) {
    if (on >= 0 || opening || k < 0) return;
    if (REDUCE) {
      gateGone();
      land(k);
      return;
    }
    opening = { k: k, from: performance.now() };
    gate.classList.add("is-choosing");
    bands[k].band.classList.add("is-chosen");
    lock(false);
    window.scrollTo(0, 0);
    need();
  }

  bands.forEach((one, k) => {
    one.band.addEventListener("click", () => choose(k));
    one.band.addEventListener("pointerenter", () => { hover = k; });
    one.band.addEventListener("pointerleave", () => { if (hover === k) hover = -1; });
    one.band.addEventListener("focus", () => { hover = k; });
    one.band.addEventListener("blur", () => { if (hover === k) hover = -1; });
  });
  let hover = -1;

  // The keys on the gate go from band to band.
  gate.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft" &&
        event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const at = bands.findIndex((one) => one.band === document.activeElement);
    const go = (event.key === "ArrowRight" || event.key === "ArrowDown") ? 1 : -1;
    bands[((at < 0 ? (go > 0 ? -1 : 0) : at) + go + 4) % 4].band.focus();
    event.preventDefault();
  });

  // Nothing scrolls until a house is chosen — the owner's. The page's own
  // overflow is shut (`lom-gated`); a wheel or a finger is held too, for the
  // browsers that scroll a shut page all the same.
  const hold = (event) => { if (root.classList.contains("lom-gated")) event.preventDefault(); };
  window.addEventListener("wheel", hold, { passive: false });
  window.addEventListener("touchmove", hold, { passive: false });

  // ============================================================
  // THE PUSH
  // ============================================================
  function step(dir) {
    if (on < 0) return;
    push((on + dir + 4) % 4, dir);
  }

  function push(to, dir) {
    if (on < 0 || to === on) return;
    if (moving) { queued = dir; return; }
    const from = on;
    kept[from] = window.scrollY || window.pageYOffset || 0;
    if (REDUCE) { land(to); return; }
    // THE INCOMING DESCRIPTION STANDS AS THIS ONE DOES, so what arrives
    // is the same water; it settles for its own house once it has landed.
    const box = slots[to].firstElementChild;
    if (box) surface(box, top.querySelector(".lom-pool").dataset.surface, true);
    // Where the two houses stand on the window, read before either moves.
    const fromTop = houses[from].getBoundingClientRect().top;
    const pageTop = fromTop + kept[from];
    main.style.minHeight = main.offsetHeight + "px";
    houses[to].classList.add("is-moving");
    houses[from].classList.add("is-moving");
    grounds[to].classList.add("is-moving");
    grounds[from].classList.add("is-moving");
    const tall = bodies[to].offsetHeight;
    const most = Math.max(0, pageTop + tall - window.innerHeight);
    const toAt = Math.min(kept[to], most);
    kept[to] = toAt;
    bodies[from].style.transform = "translate3d(0," + fromTop + "px,0)";
    bodies[to].style.transform = "translate3d(0," + (pageTop - toAt) + "px,0)";
    moving = { from: from, to: to, dir: dir, start: performance.now(), swapped: false };
    page.classList.add("lom-pushing");
    placePush(0);
    need();
  }

  function placePush(t) {
    const w = window.innerWidth;
    const p = ease(t);
    const { from, to, dir } = moving;
    const fx = -dir * p * w;
    const tx = dir * (1 - p) * w;
    houses[from].style.transform = "translate3d(" + fx + "px,0,0)";
    houses[to].style.transform = "translate3d(" + tx + "px,0,0)";
    grounds[from].style.transform = "translate3d(" + fx + "px,0,0)";
    grounds[to].style.transform = "translate3d(" + tx + "px,0,0)";
    offset[from] = fx;
    offset[to] = tx;
    // The fixed chrome — the Menu, the reading — takes the new house's
    // colours half way across.
    if (!moving.swapped && p >= 0.5) { moving.swapped = true; chrome(to); }
  }

  // The keys: left and right, when nothing is being typed into.
  window.addEventListener("keydown", (event) => {
    if (on < 0 || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const where = document.activeElement;
    if (where && (where.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(where.tagName))) return;
    if (document.querySelector(".note-panel.is-up")) return;
    step(event.key === "ArrowRight" ? 1 : -1);
    event.preventDefault();
  });

  // A sideways swipe — plainly sideways, so reading down the page never
  // pushes a house by accident.
  let swipe = null;
  window.addEventListener("touchstart", (event) => {
    if (on < 0 || event.touches.length !== 1) { swipe = null; return; }
    const t = event.touches[0];
    swipe = { x: t.clientX, y: t.clientY, at: performance.now() };
  }, { passive: true });
  window.addEventListener("touchend", (event) => {
    if (!swipe || on < 0) return;
    const t = event.changedTouches[0];
    const dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
    const quick = performance.now() - swipe.at < 700;
    swipe = null;
    if (quick && Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 2.2) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ============================================================
  // AN ADDRESS — a fragrance (#part-27) or a house (#prin) opens straight
  // into its house, without the gate; once on the page, pushes there.
  // ============================================================
  function houseFor(id) {
    if (!id) return -1;
    const named = KEYS.indexOf(id);
    if (named >= 0) return named;
    const el = document.getElementById(id);
    const house = el && el.closest(".lom-house");
    return house ? houses.indexOf(house) : -1;
  }
  const hashed = () => decodeURIComponent((window.location.hash || "").slice(1));

  window.addEventListener("hashchange", () => {
    const id = hashed();
    const k = houseFor(id);
    if (k < 0) return;
    if (on < 0) { if (opening) return; gateGone(); land(k); }
    else if (k !== on) push(k, k > on ? 1 : -1);
    const part = document.getElementById(id);
    if (part && part.matches(".human-part")) {
      const show = () => {
        if (moving) { window.setTimeout(show, 120); return; }
        part.scrollIntoView({ block: "center", behavior: REDUCE ? "auto" : "smooth" });
      };
      window.setTimeout(show, 320);
    }
  });

  // ============================================================
  // THE GATE'S SHAPE
  //
  // Worked out along two axes: ACROSS the bands (`u`) and ALONG the
  // diagonals (`v`). On a window wide enough for four bands across, u is
  // the width and v the height, and the lines lean 30° from the upright.
  // On a window too narrow for that — a phone, a tablet stood up — the four
  // are stacked down the window instead, each line 30° off the level (the
  // same drawing turned a quarter), as a band only a few pixels wide at
  // one end could hold no name.
  // ============================================================
  function shape() {
    const W = gate.clientWidth || window.innerWidth;
    const H = gate.clientHeight || window.innerHeight;
    if (shaped && shaped.W === W && shaped.H === H) return shaped;
    const tan = Math.tan(LEAN * DEG);
    const way = (tall) => {
      const U = tall ? H : W, V = tall ? W : H;
      const g = { W: W, H: H, tall: tall, U: U, V: V, L: tan * V / 2, tan: tan };
      g.cut = cutsFor(g);
      return g;
    };
    // WHICH WAY: the lines 30° from the upright, as the owner drew them,
    // wherever the four names stand inside their bands that way at least
    // as well as stacked; stacked, the lines 30° off the level, where they
    // stand better so — a phone, a tablet stood up, a near-square window.
    // (Until the names can be measured, the rule it was: stacked where a
    // band would be under 40px wide at its narrow end.)
    const rows = bands.map((b) => rowsOf(b.label));
    let g;
    if (rows.every(Boolean)) {
      const wide = way(false), tall = way(true);
      wide.rows = tall.rows = rows;
      // Weighed down past the smallest a name is drawn, so that two ways
      // both too narrow are still told apart.
      wide.fit = [0, 1, 2, 3].map((n) => fitOf(wide, n, 0.2));
      tall.fit = [0, 1, 2, 3].map((n) => fitOf(tall, n, 0.2));
      g = Math.min(...wide.fit) >= Math.min(...tall.fit) ? wide : tall;
      // One size for all four, the size the narrowest band allows: names
      // of different sizes would read as an accident.
      const one = Math.max(FIT_LEAST, Math.min(...g.fit));
      g.fit = g.fit.map(() => one);
    } else {
      g = way(W / 4 - tan * H / 2 < 40);
      g.rows = rows;
      g.fit = [1, 1, 1, 1];
    }
    if (rows.every(Boolean)) shaped = g;
    return g;
  }
  let shaped = null;
  // Fonts arriving change the names' size: measure again.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { shaped = null; if (on < 0 && !gate.hidden && !opening) layGate(0); });

  /** A name's parts — the name, its rule, its year, its ring — as boxes
      about the name's middle, or null while it cannot be measured. */
  function rowsOf(label) {
    const w = label.offsetWidth, h = label.offsetHeight;
    if (!w || !h) return null;
    return [...label.children].filter((r) => r.offsetWidth && r.offsetHeight).map((r) => [
      r.offsetLeft - w / 2, r.offsetTop - h / 2, r.offsetLeft + r.offsetWidth - w / 2, r.offsetTop + r.offsetHeight - h / 2]);
  }
  /** Band n's room at a point on the window, `pad` in from its edges: inside
      its two lines (or the window's edge, and on the stacked gate the head
      and the foot), and inside the window. */
  function holds(g, n, x, y, pad) {
    const u = g.tall ? y : x, v = g.tall ? x : y;
    if (v < pad || v > g.V - pad) return false;
    const s = g.L * (1 - 2 * v / g.V);
    const lo = n === 0 ? (g.tall ? 90 : 0) : Math.max(0, g.cut[n] + s);
    const hi = n === 3 ? g.U - (g.tall ? 50 : 0) : Math.min(g.U, g.cut[n + 1] + s);
    return u >= lo + pad && u <= hi - pad;
  }
  /** Where band n's name stands, at rest: the middle of its band at its
      own height (LABEL_AT down the band). */
  function labelAt(g, n) {
    const v = LABEL_AT[n] * g.V;
    // Stacked down a phone, the first and last bands run up under the
    // gate's head and down to its foot: their names are kept clear of both.
    // (Kept inside the window, where a line runs off its edge.)
    const lo = n === 0 ? (g.tall ? 96 : 0) : Math.max(0, g.cut[n] + g.L * (1 - 2 * v / g.V));
    const hi = n === 3 ? g.U - (g.tall ? 56 : 0) : Math.min(g.U, g.cut[n + 1] + g.L * (1 - 2 * v / g.V));
    return { u: (lo + hi) / 2, v: v };
  }
  /** The largest size, from the whole of it down to `least`, at which
      band n's name stands inside its band — every corner of every part. */
  function fitOf(g, n, least) {
    const rows = g.rows && g.rows[n];
    if (!rows) return 1;
    const p = labelAt(g, n);
    const [cx, cy] = at(g, p.u, p.v);
    for (let f = 1; f >= least; f -= 0.02) {
      const inside = rows.every(([l, t, r, b]) =>
        [[l, t], [r, t], [l, b], [r, b]].every(([px, py]) => holds(g, n, cx + px * f, cy + py * f, 6)));
      if (inside) return f;
    }
    return least;
  }

  // FOUR EQUAL PARTS ON EVERY WINDOW — the owner, 2026-12-08: "make sure
  // that they are divided equally on all screen types". Each line crosses
  // the middle of the window (along v) at `cut[i]` along u. Where the lines
  // stay inside the window — a laptop, a phone — the quarters are simply
  // U/4 apart and every band is a quarter. On a squarish window (a tablet
  // turned on its side, a desktop window near square) a line at U/4 runs off
  // the window's edge, the band beyond it is cut short there, and the outer
  // two came out larger than the middle two. So each line is placed where
  // the part of the window before it is exactly i quarters of the whole:
  // the window's share left of a line through c, along u, averaged down v,
  // is (F(c + L) − F(c − L)) / 2L, F the running area under clamp(t, 0, U).
  function cutsFor(g) {
    const U = g.U, V = g.V, L = g.L;
    const F = (t) => (t <= 0 ? 0 : t <= U ? t * t / 2 : U * U / 2 + U * (t - U));
    const before = (c) => (L < 0.5 ? Math.min(U, Math.max(0, c)) * V : (V / (2 * L)) * (F(c + L) - F(c - L)));
    const cut = [0];
    for (let i = 1; i < 4; i++) {
      if (L <= U / 4) { cut.push(i * U / 4); continue; }
      const want = i * U * V / 4;
      let lo = -L, hi = U + L;
      for (let n = 0; n < 48; n++) {
        const mid = (lo + hi) / 2;
        if (before(mid) < want) lo = mid; else hi = mid;
      }
      cut.push((lo + hi) / 2);
    }
    cut.push(U);
    return cut;
  }
  // A point (u, v) on the window.
  const at = (g, u, v) => (g.tall ? [v, u] : [u, v]);

  /** Band k's outline: its two edges, each moved by its own shift along u. */
  function bandShape(g, k, left, right) {
    const far = g.L * 2 + 40;
    const lo = k === 0 ? -far : g.cut[k];
    const hi = k === 3 ? g.U + far : g.cut[k + 1];
    const edge = (b, s, v) => (b === -far || b === g.U + far ? b : b + g.L * (1 - 2 * v / g.V)) + s;
    return [
      at(g, edge(lo, left, 0), 0),
      at(g, edge(hi, right, 0), 0),
      at(g, edge(hi, right, g.V), g.V),
      at(g, edge(lo, left, g.V), g.V),
    ];
  }

  /** How far each band's edges have gone as band `k` opens, `e` 0 to 1. */
  function shifts(g, k, e) {
    const out = [];
    const away = e * (g.cut[k] + g.L + 6);
    const awayR = e * (g.U - g.cut[k + 1] + g.L + 6);
    for (let n = 0; n < 4; n++) {
      if (n < k) out.push([-away, -away]);
      else if (n > k) out.push([awayR, awayR]);
      else out.push([k === 0 ? 0 : -away, k === 3 ? 0 : awayR]);
    }
    return out;
  }

  let gateShapes = null;           // the four outlines last laid, for the drawing
  function layGate(e) {
    const g = shape();
    const k = opening ? opening.k : -1;
    const moved = k >= 0 ? shifts(g, k, e) : [[0, 0], [0, 0], [0, 0], [0, 0]];
    gateShapes = [];
    for (let n = 0; n < 4; n++) {
      const outline = bandShape(g, n, moved[n][0], moved[n][1]);
      gateShapes.push(outline);
      const clip = "polygon(" + outline.map((p) => p[0].toFixed(1) + "px " + p[1].toFixed(1) + "px").join(",") + ")";
      grounds[n].style.clipPath = clip;
      bands[n].band.style.clipPath = clip;
      // The receding three go a little darker and out of focus as they go.
      const fade = n === k ? 1 : 1 - clamp01(e * 1.4);
      grounds[n].style.opacity = fade.toFixed(3);
      // Where its name stands, carried with its band as it goes; and a
      // little smaller where the band is too narrow for the whole of it.
      const p = labelAt(g, n);
      const [x, y] = at(g, p.u + (moved[n][0] + moved[n][1]) / 2, p.v);
      const label = bands[n].label;
      const fit = g.fit[n];
      label.style.left = x.toFixed(1) + "px";
      label.style.top = y.toFixed(1) + "px";
      label.style.setProperty("--fit", fit.toFixed(3));
      if (k >= 0) {
        label.style.opacity = n === k ? (1 - clamp01((e - 0.35) / 0.4)).toFixed(3) : fade.toFixed(3);
        if (n === k) label.style.transform = "translate(-50%, -50%) scale(" + (fit * (1 + e * 0.12)).toFixed(3) + ")";
      }
    }
    // The three seams, each riding the edge it stands on.
    for (let i = 0; i < 3; i++) {
      const s = moved[i + 1][0];
      const b = g.cut[i + 1];
      const [x1, y1] = at(g, b + g.L + s, 0);
      const [x2, y2] = at(g, b - g.L + s, g.V);
      seams[i].setAttribute("x1", x1.toFixed(1));
      seams[i].setAttribute("y1", y1.toFixed(1));
      seams[i].setAttribute("x2", x2.toFixed(1));
      seams[i].setAttribute("y2", y2.toFixed(1));
      seams[i].style.opacity = k >= 0 ? (1 - clamp01(e * 1.8)).toFixed(3) : "";
    }
    lines.setAttribute("viewBox", "0 0 " + g.W + " " + g.H);
    gate.classList.toggle("is-tall", g.tall);
  }

  // ============================================================
  // THE JUNGLE
  //
  // A SCENE is one house's jungle, built for the window's size (and
  // rebuilt when it changes) and moved only while its house is on the
  // window. Everything in it is specks — `fillRect`s of a pixel or two, a
  // colour set once and the strength varied — and the few soft things
  // (the mist, a firefly's glow) are one drawn sprite laid down scaled.
  // ============================================================
  const PALETTE = {
    strangers: { ink: [214, 234, 196], warm: [255, 230, 168], blend: "lighter", gain: 1 },
    prissana: { ink: [198, 212, 162], warm: [240, 196, 118], blend: "lighter", gain: 0.95 },
    prin: { ink: [150, 186, 140], warm: [236, 170, 88], blend: "lighter", gain: 0.9 },
    deuxtrois: { ink: [28, 38, 48], warm: [255, 255, 255], blend: "source-over", gain: 0.8 },
  };
  // WHAT LIVES IN EACH — the owner's gradient said as weather too: the
  // lightest house the most sun, the darkest the most night.
  const CAST = {
    strangers: { rays: 4, motes: 150, vines: 6, fronds: 6, leaves: 9, flies: 0, butterflies: 3, eyes: 0, mist: 10 },
    prissana: { rays: 3, motes: 110, vines: 8, fronds: 7, leaves: 7, flies: 12, butterflies: 0, eyes: 0, mist: 16 },
    prin: { rays: 2, motes: 70, vines: 9, fronds: 8, leaves: 5, flies: 26, butterflies: 0, eyes: 1, mist: 22 },
    deuxtrois: { rays: 0, motes: 50, vines: 4, fronds: 4, leaves: 3, flies: 0, butterflies: 0, eyes: 0, mist: 6, grid: true },
  };

  const COLUMN = 940;              // the writing's measure
  const QUIET = 0.2;               // what is left of a speck over the writing
  const SOFT = 110;                // how far outside the column it eases in over
  const GRAVITY = 900;             // px/s², the vines
  const LINK = 13;                 // px between two knots of a vine
  const HAND = 110;                // px the hand reaches into the vines and ferns
  const DT_MOST = 1 / 30;

  let seed = 1;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const between = (a, b) => a + (b - a) * random();

  function sprite(rgb) {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size; c.height = size;
    const g = c.getContext("2d");
    if (!g) return c;
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, "rgba(" + rgb + ",0.9)");
    f.addColorStop(0.3, "rgba(" + rgb + ",0.32)");
    f.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = f;
    g.fillRect(0, 0, size, size);
    return c;
  }

  // A LEAF, as a shape of specks: an outline and a midrib, in its own
  // units (u along it, w across), drawn turned and flipped.
  const LEAF = (() => {
    const pts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const w = Math.sin(u * Math.PI) * 0.36 * (1 - u * 0.25);
      pts.push([u, w], [u, -w]);
      if (i % 2 === 0 && i > 0 && i < 10) pts.push([u, 0]);
    }
    return pts;
  })();

  // A FERN'S LEAFLET (a pinna): narrow, pointed, its midrib down it.
  const PINNA = [[0.18, 0.1], [0.18, -0.1], [0.42, 0.15], [0.42, -0.15], [0.66, 0.13], [0.66, -0.13],
    [0.86, 0.07], [0.86, -0.07], [1, 0], [0.3, 0], [0.55, 0], [0.78, 0]];

  let width = 0, height = 0, ratio = 1;
  const scenes = {};

  function build(key, k) {
    seed = 7919 * (k + 3);
    const cast = CAST[key];
    const W = width, H = height;
    const small = W < 700 ? 0.6 : 1;
    const many = (n) => Math.max(0, Math.round(n * small));
    const pal = PALETTE[key];
    const scene = {
      key: key, pal: pal,
      inkStyle: "rgb(" + pal.ink.join(",") + ")",
      warmStyle: "rgb(" + pal.warm.join(",") + ")",
      glowInk: sprite(pal.ink.join(",")),
      glowWarm: sprite(pal.warm.join(",")),
      rays: [], motes: [], vines: [], fronds: [], leaves: [], flies: [], butterflies: [], eyes: null, mist: [], grid: !!cast.grid,
      lastX: 0, vx: 0, ax: 0, clock: between(0, 100),
    };
    // THE SHAFTS: light coming down through the canopy, each a slanted
    // band from a point above the window; seen only by the motes in it.
    for (let i = 0; i < cast.rays; i++) {
      const x = W * (0.08 + 0.84 * (i + between(0.15, 0.85)) / cast.rays);
      scene.rays.push({ x: x, lean: between(-0.42, -0.18), wide: between(50, 120) * (small < 1 ? 0.7 : 1) });
    }
    // THE MOTES: most of them in the shafts, the rest anywhere.
    for (let i = 0; i < many(cast.motes); i++) {
      const ray = scene.rays.length && random() < 0.75 ? scene.rays[Math.floor(random() * scene.rays.length)] : null;
      let x, y;
      if (ray) { y = between(-20, H); x = ray.x + ray.lean * y + (random() + random() - 1) * ray.wide * 0.5; }
      else { x = between(0, W); y = between(0, H); }
      scene.motes.push({ x: x, y: y, ray: ray, size: between(0.8, 1.9), base: between(0.12, 0.42),
        phase: between(0, 6.3), rate: between(0.15, 0.5), drift: between(3, 9) });
    }
    // THE VINES: hung from the top of the window, more of them in the
    // margins than over the writing.
    const margin = Math.max(0, (W - COLUMN) / 2);
    for (let i = 0; i < many(cast.vines) || (i < cast.vines && small < 1 && i < 3); i++) {
      let x;
      if (margin > 120 && random() < 0.78) x = random() < 0.5 ? between(18, margin - 10) : between(W - margin + 10, W - 18);
      else x = between(W * 0.04, W * 0.96);
      const length = between(0.22, 0.62) * H;
      const n = Math.max(6, Math.round(length / LINK));
      const knots = [];
      for (let j = 0; j < n; j++) knots.push({ x: x, y: -6 + j * LINK, px: x, py: -6 + j * LINK });
      const leaves = [];
      for (let j = 2; j < n; j += 2 + Math.floor(random() * 2)) {
        leaves.push({ at: j, side: random() < 0.5 ? -1 : 1, size: between(7, 13), turn: between(0.5, 1.1) });
      }
      scene.vines.push({ x: x, knots: knots, leaves: leaves, phase: between(0, 6.3),
        sway: between(14, 30), alpha: between(0.32, 0.58) });
    }
    // THE FERNS: rising from the foot of the window, in its corners.
    for (let i = 0; i < many(cast.fronds) || (i < 2 && cast.fronds); i++) {
      const left = i % 2 === 0;
      const x = left ? between(-W * 0.02, W * 0.16) : between(W * 0.84, W * 1.02);
      const length = between(0.16, 0.34) * H * (small < 1 ? 0.8 : 1);
      scene.fronds.push({ x: x, y: H + 8, length: length,
        angle: (left ? 1 : -1) * between(0.12, 0.62), bend: (left ? 1 : -1) * between(0.2, 0.55),
        pinnae: Math.round(between(13, 18)), phase: between(0, 6.3), rate: between(0.25, 0.45),
        alpha: between(0.32, 0.55), give: 0, swing: 0, swingV: 0 });
    }
    // THE LEAVES, falling.
    for (let i = 0; i < many(cast.leaves); i++) {
      scene.leaves.push(newLeaf(scene, true));
    }
    // FIREFLIES.
    for (let i = 0; i < many(cast.flies); i++) {
      scene.flies.push({ x: between(0, W), y: between(H * 0.25, H), vx: 0, vy: 0,
        phase: between(0, 6.3), rate: between(0.25, 0.7), wander: between(0, 6.3) });
    }
    // BUTTERFLIES.
    for (let i = 0; i < cast.butterflies; i++) {
      scene.butterflies.push({ x: between(W * 0.1, W * 0.9), y: between(H * 0.2, H * 0.8), vx: 0, vy: 0,
        heading: between(0, 6.3), flap: between(0, 6.3), size: between(7, 10) });
    }
    // THE EYES.
    if (cast.eyes) scene.eyes = { x: 0, y: 0, shown: 0, want: 0, next: between(6, 12), until: 0, blink: 0 };
    // THE MIST along the floor.
    for (let i = 0; i < many(cast.mist) + (cast.mist ? 2 : 0); i++) {
      scene.mist.push({ x: between(-W * 0.1, W * 1.1), y: between(H * 0.78, H * 1.05),
        r: between(80, 190) * (small < 1 ? 0.7 : 1), drift: between(-6, 6) || 2, alpha: between(0.035, 0.08) });
    }
    return scene;
  }

  function newLeaf(scene, anywhere) {
    return {
      x: between(0, width), y: anywhere ? between(-40, height) : between(-90, -20),
      vx: 0, vy: between(14, 30), turn: between(0, 6.3), spin: between(-0.9, 0.9),
      flip: between(0, 6.3), flipRate: between(0.8, 1.9), size: between(9, 16),
      sway: between(10, 26), phase: between(0, 6.3), alpha: between(0.3, 0.55),
    };
  }

  function sizeAll() {
    const w = window.innerWidth, h = window.innerHeight;
    ratio = Math.min(w < 700 ? 1.5 : 2, window.devicePixelRatio || 1);
    const same = w === width && Math.abs(h - height) < 80;
    width = w; height = h;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    if (!same || !scenes[KEYS[0]]) KEYS.forEach((key, k) => { scenes[key] = build(key, k); });
    if (on < 0 && !gate.hidden) layGate(opening ? openingE() : 0);
    need();
  }

  // THE QUIET COMES IN AS THE GATE GOES: on the gate there is no writing to
  // keep clear, and a speck over the middle of the window is at its whole
  // strength; once a house is open, over the writing it is QUIET of it.
  let calm = 0;

  /** What is left of a speck where it stands, for the writing's sake. */
  function quietAt(x, y) {
    if (calm <= 0.001) return 1;
    const edge = width > COLUMN ? (width - COLUMN) / 2 : 0;
    const soft = Math.min(SOFT, width * 0.14);
    const from = edge - soft, to = width - edge + soft;
    let q = 1;
    if (x > from && x < to) {
      const inside = Math.min(x - from, to - x) / soft;
      q = QUIET + (1 - QUIET) * Math.max(0, 1 - Math.min(1, inside));
    }
    if (width < 700 && window.Writing) q *= window.Writing.under(x, y);
    return 1 + (q - 1) * calm;
  }

  // ============================================================
  // MOVING A SCENE ON
  // ============================================================
  let handX = -9999, handY = -9999, handSeen = 0;
  let scrolled = 0, lastScroll = window.scrollY || 0;

  function stepScene(s, dt, x0) {
    s.clock += dt;
    const t = s.clock;
    // HOW THE HOUSE IS MOVING across the window — what a push does to
    // the things hanging and floating in it: they lag behind it, and
    // swing when it stops.
    // A scene coming back onto the window starts from rest, not from a
    // leap across it.
    if (!s.awake) { s.awake = true; s.lastX = x0; s.vx = 0; }
    const vx = dt > 0 ? (x0 - s.lastX) / dt : 0;
    s.ax = dt > 0 ? (vx - s.vx) / dt : 0;
    s.vx = vx;
    s.lastX = x0;
    const hx = handX - x0, hy = handY;
    const lift = scrolled;

    // Motes drift down their shafts and wander.
    s.motes.forEach((m) => {
      m.y += (m.drift * 0.35) * dt - lift * 0.04;
      m.x += Math.sin(t * m.rate + m.phase) * 4 * dt - s.ax * 0.00003;
      const dx = m.x - hx, dy = m.y - hy, d2 = dx * dx + dy * dy;
      if (d2 < 90 * 90) { const d = Math.sqrt(d2) || 1; m.x += dx / d * 20 * dt; m.y += dy / d * 20 * dt; }
      if (m.y > height + 20) {
        m.y = -10;
        if (m.ray) m.x = m.ray.x + m.ray.lean * m.y + (random() + random() - 1) * m.ray.wide * 0.5;
      }
      if (m.y < -30) m.y = height + 10;
    });

    // Vines: a rope of knots under gravity, a slow wind, the hand, the push.
    s.vines.forEach((vine) => {
      const knots = vine.knots;
      const wind = Math.sin(t * 0.32 + vine.phase) * vine.sway + Math.sin(t * 0.81 + vine.phase * 2) * vine.sway * 0.35;
      for (let j = 1; j < knots.length; j++) {
        const kn = knots[j];
        const vxk = (kn.x - kn.px) * 0.985, vyk = (kn.y - kn.py) * 0.985;
        kn.px = kn.x; kn.py = kn.y;
        kn.x += vxk + (wind * (j / knots.length) - s.ax * 0.04) * dt * dt;
        kn.y += vyk + GRAVITY * dt * dt + lift * 0.0025 * (j / knots.length);
        const dx = kn.x - hx, dy = kn.y - hy, d2 = dx * dx + dy * dy;
        if (d2 < HAND * HAND) {
          const d = Math.sqrt(d2) || 1, push = (HAND - d) * 0.08;
          kn.x += dx / d * push; kn.y += dy / d * push * 0.5;
        }
      }
      knots[0].x = vine.x; knots[0].y = -6;
      for (let pass = 0; pass < 3; pass++) {
        for (let j = 1; j < knots.length; j++) {
          const a = knots[j - 1], b = knots[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          const diff = (d - LINK) / d;
          if (j === 1) { b.x -= dx * diff; b.y -= dy * diff; }
          else { a.x += dx * diff * 0.5; a.y += dy * diff * 0.5; b.x -= dx * diff * 0.5; b.y -= dy * diff * 0.5; }
        }
        knots[0].x = vine.x; knots[0].y = -6;
      }
    });

    // Ferns: sway, give way to the hand, swing on a spring as a house is
    // pushed.
    s.fronds.forEach((f) => {
      const tipX = f.x + Math.sin(f.angle) * f.length * 0.7, tipY = f.y - Math.cos(f.angle) * f.length * 0.7;
      const dx = tipX - hx, dy = tipY - hy;
      const d = Math.sqrt(dx * dx + dy * dy);
      const want = d < HAND * 1.6 ? (dx < 0 ? -1 : 1) * (1 - d / (HAND * 1.6)) * 0.45 : 0;
      f.give += (want - f.give) * Math.min(1, dt * 5);
      f.swingV += (-f.swing * 26 - f.swingV * 3.2 - s.ax * 0.0005) * dt;
      f.swing += f.swingV * dt;
    });

    // Leaves fall, sway, tumble; the hand blows them, the scroll lifts them.
    s.leaves.forEach((leaf, n) => {
      leaf.turn += leaf.spin * dt;
      leaf.flip += leaf.flipRate * dt;
      leaf.vx += (-s.ax * 0.002 - leaf.vx * 0.8) * dt;
      const dx = leaf.x - hx, dy = leaf.y - hy, d2 = dx * dx + dy * dy;
      if (d2 < 130 * 130) { const d = Math.sqrt(d2) || 1; leaf.vx += dx / d * 260 * dt; leaf.vy += dy / d * 90 * dt; }
      leaf.vy += (between(14, 30) - leaf.vy) * 0.4 * dt;
      leaf.x += (leaf.vx + Math.sin(t * 0.9 + leaf.phase) * leaf.sway) * dt;
      leaf.y += leaf.vy * dt - lift * 0.18;
      if (leaf.y > height + 40 || leaf.x < -120 || leaf.x > width + 120 || leaf.y < -160) s.leaves[n] = newLeaf(s, false);
    });

    // Fireflies wander, and scatter from the hand.
    s.flies.forEach((f) => {
      f.wander += (random() - 0.5) * 2.4 * dt;
      f.vx += Math.cos(f.wander) * 14 * dt - f.vx * 0.6 * dt - s.ax * 0.0012 * dt;
      f.vy += Math.sin(f.wander) * 10 * dt - f.vy * 0.6 * dt;
      const dx = f.x - hx, dy = f.y - hy, d2 = dx * dx + dy * dy;
      if (d2 < 150 * 150) { const d = Math.sqrt(d2) || 1; f.vx += dx / d * 140 * dt; f.vy += dy / d * 140 * dt; }
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.x < -20) f.x = width + 20; if (f.x > width + 20) f.x = -20;
      if (f.y < height * 0.12) f.vy += 12 * dt; if (f.y > height + 10) f.y = height * 0.3;
    });

    // Butterflies flutter about, and come to the hand.
    s.butterflies.forEach((b) => {
      const near = handSeen > 0.5 && Math.hypot(b.x - hx, b.y - hy) < 320;
      if (near) {
        const want = Math.atan2(hy - 46 - b.y, hx + 30 - b.x);
        let turn = want - b.heading;
        turn = Math.atan2(Math.sin(turn), Math.cos(turn));
        b.heading += turn * Math.min(1, dt * 2.4);
      } else {
        b.heading += (random() - 0.5) * 3 * dt;
        if (b.x < width * 0.05) b.heading = 0; if (b.x > width * 0.95) b.heading = Math.PI;
        if (b.y < height * 0.12) b.heading = Math.PI / 2; if (b.y > height * 0.88) b.heading = -Math.PI / 2;
      }
      const speed = near && Math.hypot(b.x - hx, b.y - hy) < 70 ? 10 : 46;
      b.vx += (Math.cos(b.heading) * speed - b.vx) * Math.min(1, dt * 2) - s.ax * 0.0014 * dt;
      b.vy += (Math.sin(b.heading) * speed - b.vy) * Math.min(1, dt * 2);
      b.flap += dt * (near ? 9 : 13);
      b.x += b.vx * dt; b.y += (b.vy + Math.sin(b.flap * 0.5) * 12) * dt;
    });

    // The eyes, opening now and then in the ferns, gone when the hand comes.
    const e = s.eyes;
    if (e) {
      e.next -= dt;
      if (e.want === 0 && e.next <= 0 && s.fronds.length) {
        const f = s.fronds[Math.floor(random() * s.fronds.length)];
        e.x = Math.max(30, Math.min(width - 30, f.x + Math.sin(f.angle) * f.length * between(0.25, 0.5) + between(-30, 30)));
        e.y = height - f.length * between(0.18, 0.4);
        e.want = 1; e.until = between(3.2, 5.5); e.blink = between(0.8, 2);
      }
      if (e.want) {
        e.until -= dt;
        e.blink -= dt;
        if (e.blink < -0.16) e.blink = between(1.2, 2.6);
        if (e.until <= 0 || (handSeen > 0.3 && Math.hypot(e.x - hx, e.y - hy) < 170)) {
          e.want = 0; e.next = between(9, 20);
        }
      }
      e.shown += (e.want - e.shown) * Math.min(1, dt * (e.want ? 1.6 : 6));
    }

    s.mist.forEach((m) => {
      m.x += (m.drift - s.ax * 0.0006) * dt;
      if (m.x < -m.r * 1.5) m.x = width + m.r; if (m.x > width + m.r * 1.5) m.x = -m.r;
    });
  }

  // ============================================================
  // DRAWING A SCENE
  // ============================================================
  function drawScene(s, x0, reading, lit, clip) {
    const pal = s.pal;
    const gain = pal.gain * lit;
    ink.save();
    ink.translate(x0, 0);
    if (clip) {
      ink.beginPath();
      clip.forEach((p, n) => (n ? ink.lineTo(p[0] - x0, p[1]) : ink.moveTo(p[0] - x0, p[1])));
      ink.closePath();
      ink.clip();
    } else {
      ink.beginPath();
      ink.rect(0, 0, width, height);
      ink.clip();
    }
    ink.globalCompositeOperation = pal.blend;
    const t = s.clock;
    const q = (x, y) => quietAt(x + x0, y);

    // The mist.
    s.mist.forEach((m) => {
      const a = m.alpha * gain * (pal.blend === "lighter" ? 1 : 1.4);
      if (a < 0.004) return;
      ink.globalAlpha = a * q(m.x, m.y);
      ink.drawImage(pal.blend === "lighter" ? s.glowInk : s.glowWarm, m.x - m.r, m.y - m.r * 0.55, m.r * 2, m.r * 1.1);
    });

    // The grid (DeuxTrois' minimal ground).
    if (s.grid) {
      ink.fillStyle = s.inkStyle;
      const cell = 46;
      for (let y = cell / 2; y < height; y += cell) {
        for (let x = cell / 2; x < width; x += cell) {
          const d = Math.hypot(x - (handX - x0), y - handY);
          const near = d < 180 ? 1 - d / 180 : 0;
          ink.globalAlpha = (0.1 + near * 0.35) * gain * q(x, y);
          const sz = 1.2 + near * 1.4;
          ink.fillRect(x - sz / 2, y - sz / 2, sz, sz);
        }
      }
    }

    // The motes, lit where the shafts are.
    ink.fillStyle = s.warmStyle;
    s.motes.forEach((m) => {
      let light = 0.25;
      if (m.ray) {
        const along = m.ray.x + m.ray.lean * m.y;
        const off = Math.abs(m.x - along) / (m.ray.wide * 0.5);
        light = Math.max(0.15, 1 - off) * (1 - Math.max(0, m.y) / height * 0.55);
      }
      const tw = 0.75 + 0.25 * Math.sin(t * m.rate * 3 + m.phase);
      const a = m.base * light * tw * gain;
      if (a < 0.01) return;
      ink.globalAlpha = Math.min(1, a * q(m.x, m.y));
      ink.fillRect(m.x, m.y, m.size, m.size);
    });

    // The vines and their leaves.
    ink.fillStyle = s.inkStyle;
    s.vines.forEach((vine) => {
      const knots = vine.knots;
      for (let j = 1; j < knots.length; j++) {
        const a = knots[j - 1], b = knots[j];
        const fade = j > knots.length - 4 ? (knots.length - j) / 4 : 1;
        for (let h = 0; h < 2; h++) {
          const f = h / 2;
          const x = a.x + (b.x - a.x) * f, y = a.y + (b.y - a.y) * f;
          ink.globalAlpha = vine.alpha * fade * gain * q(x, y);
          ink.fillRect(x - 0.6, y - 0.6, 1.3, 1.3);
        }
      }
      vine.leaves.forEach((leaf) => {
        const a = knots[leaf.at - 1], b = knots[leaf.at];
        if (!a || !b) return;
        const ang = Math.atan2(b.y - a.y, b.x - a.x) + leaf.side * leaf.turn;
        const cos = Math.cos(ang), sin = Math.sin(ang);
        const alpha = vine.alpha * 0.85 * gain * q(b.x, b.y);
        if (alpha < 0.01) return;
        ink.globalAlpha = alpha;
        for (let i = 0; i < LEAF.length; i++) {
          const u = LEAF[i][0] * leaf.size, w = LEAF[i][1] * leaf.size;
          ink.fillRect(b.x + u * cos - w * sin - 0.5, b.y + u * sin + w * cos - 0.5, 1.1, 1.1);
        }
      });
    });

    // The ferns: a curved stem, its pinnae either side, longest in its
    // middle, the whole bending further towards its tip.
    s.fronds.forEach((f) => {
      const sway = Math.sin(t * f.rate + f.phase) * 0.05 + f.give + f.swing;
      let x = f.x, y = f.y;
      let ang = f.angle;
      const seg = f.length / f.pinnae;
      for (let i = 0; i < f.pinnae; i++) {
        const u = i / f.pinnae;
        ang += (f.bend + sway * 1.6) / f.pinnae;
        const nx = x + Math.sin(ang) * seg, ny = y - Math.cos(ang) * seg;
        const alpha = f.alpha * gain * q(nx, ny) * (u > 0.85 ? (1 - u) / 0.15 : 1);
        if (alpha > 0.01) {
          ink.globalAlpha = alpha;
          ink.fillRect(nx - 0.7, ny - 0.7, 1.5, 1.5);
          ink.fillRect((x + nx) / 2 - 0.6, (y + ny) / 2 - 0.6, 1.2, 1.2);
          const reach = seg * 2.6 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.08)), 0.8);
          ink.globalAlpha = alpha * 0.85;
          for (let side = -1; side <= 1; side += 2) {
            // Each leaflet points out and a little up the stem, drooping
            // the more the further out it is.
            const pa = ang + side * (1.15 - u * 0.35) - sway * 0.4;
            const ps = Math.sin(pa), pc = Math.cos(pa);
            for (let p = 0; p < PINNA.length; p++) {
              const r = PINNA[p][0] * reach, w = PINNA[p][1] * reach;
              const droop = r * r * 0.0035;
              ink.fillRect(nx + ps * r + pc * w - 0.5, ny - pc * r + ps * w + droop - 0.5, 1.1, 1.1);
            }
          }
        }
        x = nx; y = ny;
      }
    });

    // The falling leaves.
    s.leaves.forEach((leaf) => {
      const alpha = leaf.alpha * gain * q(leaf.x, leaf.y);
      if (alpha < 0.01) return;
      ink.globalAlpha = alpha;
      const cos = Math.cos(leaf.turn), sin = Math.sin(leaf.turn);
      const squash = Math.cos(leaf.flip);
      for (let i = 0; i < LEAF.length; i++) {
        const u = (LEAF[i][0] - 0.5) * leaf.size, w = LEAF[i][1] * leaf.size * squash;
        ink.fillRect(leaf.x + u * cos - w * sin - 0.5, leaf.y + u * sin + w * cos - 0.5, 1.1, 1.1);
      }
    });

    // The butterflies: two pairs of wings, beating.
    ink.fillStyle = s.warmStyle;
    s.butterflies.forEach((b) => {
      const alpha = 0.7 * gain * q(b.x, b.y);
      if (alpha < 0.01) return;
      ink.globalAlpha = alpha;
      const open = 0.25 + 0.75 * Math.abs(Math.sin(b.flap));
      const dir = Math.atan2(b.vy, b.vx) + Math.PI / 2;
      const cos = Math.cos(dir), sin = Math.sin(dir);
      for (let side = -1; side <= 1; side += 2) {
        for (let i = 0; i < 9; i++) {
          const ring = i / 9 * Math.PI * 2;
          const fore = Math.sin(ring) > -0.2;
          const r = b.size * (fore ? 1 : 0.7);
          const wx = side * (0.2 + Math.abs(Math.cos(ring))) * r * open;
          const wy = Math.sin(ring) * r * 0.75 - (fore ? 1 : -2);
          ink.fillRect(b.x + wx * cos - wy * sin - 0.6, b.y + wx * sin + wy * cos - 0.6, 1.3, 1.3);
        }
      }
      ink.fillRect(b.x - 0.6, b.y - 0.6, 1.3, 1.3);
    });

    // The fireflies, each a point and a glow, blinking.
    s.flies.forEach((f) => {
      const blink = Math.pow(Math.max(0, Math.sin(t * f.rate * 2 + f.phase)), 3);
      const alpha = (0.18 + blink * 0.82) * gain * q(f.x, f.y);
      if (alpha < 0.02) return;
      ink.globalAlpha = alpha * 0.55;
      ink.drawImage(s.glowWarm, f.x - 9, f.y - 9, 18, 18);
      ink.globalAlpha = alpha;
      ink.fillRect(f.x - 0.8, f.y - 0.8, 1.6, 1.6);
    });

    // The eyes.
    const e = s.eyes;
    if (e && e.shown > 0.02) {
      const shut = e.blink < 0 ? 0.15 : 1;
      const alpha = e.shown * gain * q(e.x, e.y);
      ink.globalAlpha = alpha * 0.5;
      ink.drawImage(s.glowWarm, e.x - 12, e.y - 8, 14, 14);
      ink.drawImage(s.glowWarm, e.x - 2, e.y - 8, 14, 14);
      ink.globalAlpha = alpha;
      ink.fillRect(e.x - 6, e.y - 1 * shut, 2.2, 2 * shut);
      ink.fillRect(e.x + 4, e.y - 1 * shut, 2.2, 2 * shut);
    }

    ink.restore();
  }

  // ============================================================
  // THE FRAME
  // ============================================================
  let frame = 0, lastNow = 0;
  const lit = [1, 1, 1, 1];        // each band's light on the gate, eased
  function need() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function openingE() {
    return clamp01((performance.now() - opening.from) / OPEN_MS);
  }

  function tick(now) {
    frame = 0;
    const dt = Math.min(DT_MOST, lastNow ? (now - lastNow) / 1000 : 0.016);
    lastNow = now;
    const y = window.scrollY || 0;
    scrolled = REDUCE ? 0 : y - lastScroll;
    lastScroll = y;
    handSeen += ((handX > -9000 ? 1 : 0) - handSeen) * Math.min(1, dt * 4);

    // THE GATE OPENING.
    let gating = on < 0 && !gate.hidden;
    if (opening) {
      const raw = openingE();
      const e = ease(raw);
      layGate(e);
      if (raw > 0.42 && !opening.shown) {
        opening.shown = true;
        page.classList.add("lom-chosen");
        // The water moves once the gate has gone, so it is seen.
        land(opening.k, OPEN_MS * 0.58 + 520);
        gating = true;           // the gate still stands over it, going
      }
      if (raw >= 1) {
        const k = opening.k;
        opening = null;
        gateGone();
        grounds.forEach((ground, n) => { ground.style.clipPath = ""; ground.style.opacity = ""; ground.classList.toggle("is-on", n === k); });
        gating = false;
      }
    }

    // A PUSH.
    if (moving) {
      const raw = clamp01((now - moving.start) / PUSH_MS);
      placePush(raw);
      if (raw >= 1) {
        const to = moving.to;
        moving = null;
        page.classList.remove("lom-pushing");
        land(to);
        if (queued) { const dir = queued; queued = 0; window.setTimeout(() => step(dir), 40); }
      }
    }

    calm = REDUCE ? (gating ? 0 : 1) : calm + ((gating ? 0 : 1) - calm) * Math.min(1, dt * 1.6);

    // THE JUNGLE.
    if (ink) {
      ink.setTransform(ratio, 0, 0, ratio, 0, 0);
      ink.globalCompositeOperation = "source-over";
      ink.globalAlpha = 1;
      ink.clearRect(0, 0, width, height);
      const go = REDUCE ? 0 : dt;
      const drawn = new Set();
      if (gating && gateShapes) {
        for (let n = 0; n < 4; n++) {
          const want = opening ? (n === opening.k ? 1.15 : 1 - ease(openingE())) : (hover < 0 ? 1 : hover === n ? 1.45 : 0.78);
          lit[n] += (want - lit[n]) * Math.min(1, dt * 6);
          const s = scenes[KEYS[n]];
          if (!s || lit[n] < 0.02) continue;
          stepScene(s, go, 0);
          drawn.add(s);
          drawScene(s, 0, false, lit[n], gateShapes[n]);
        }
      } else {
        for (let n = 0; n < 4; n++) {
          const showing = n === on || (moving && (n === moving.from || n === moving.to));
          if (!showing) continue;
          const s = scenes[KEYS[n]];
          if (!s) continue;
          const x0 = moving ? offset[n] : 0;
          stepScene(s, go, x0);
          drawn.add(s);
          drawScene(s, x0, true, 1, null);
        }
      }
      KEYS.forEach((key) => { if (scenes[key] && !drawn.has(scenes[key])) scenes[key].awake = false; });
    }

    // Again — unless nothing moves: with reduced motion only what has
    // changed is drawn, and a hidden tab draws nothing.
    if (!REDUCE && !document.hidden) need();
    else if (opening || moving) need();
  }

  document.addEventListener("visibilitychange", () => { if (!document.hidden) { lastNow = 0; need(); } });

  // The hand, wherever it is on the window.
  window.addEventListener("pointermove", (event) => { handX = event.clientX; handY = event.clientY; if (REDUCE) need(); }, { passive: true });
  window.addEventListener("pointerdown", (event) => { handX = event.clientX; handY = event.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { handX = -9999; handY = -9999; });
  window.addEventListener("blur", () => { handX = -9999; handY = -9999; });
  window.addEventListener("resize", () => {
    sizeAll();
    if (moving) placePush(clamp01((performance.now() - moving.start) / PUSH_MS));
  });

  // ============================================================
  // OPENING
  // ============================================================
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  page.classList.add("lom-laid");
  sizeAll();
  const first = houseFor(hashed());
  if (first >= 0) {
    gateGone();
    calm = 1;
    land(first);
  } else {
    lock(true);
    page.classList.add("lom-gate-up");
    window.scrollTo(0, 0);
    layGate(0);
    if (!REDUCE) {
      gate.classList.add("is-writing");
      // Once every name is written the letters are let go of their
      // animation, so the hand's answers to them are their own.
      window.setTimeout(() => gate.classList.remove("is-writing"),
        WRITE_FROM + 3 * WRITE_GAP + 24 * WRITE_EACH + 900);
    }
    document.dispatchEvent(new CustomEvent("house:volume", { detail: { root: null } }));
  }
  root.classList.remove("js-coming");
  need();

  // For the tests: where the page stands.
  window.PrinLomros = {
    on: () => (on < 0 ? null : KEYS[on]),
    gated: () => on < 0 && !gate.hidden,
    moving: () => !!(moving || opening),
    choose: (key) => choose(KEYS.indexOf(key)),
    push: (dir) => step(dir),
    scenes: () => KEYS.map((key) => {
      const s = scenes[key];
      return s ? { key: key, vines: s.vines.length, fronds: s.fronds.length, leaves: s.leaves.length,
        flies: s.flies.length, butterflies: s.butterflies.length, motes: s.motes.length, eyes: !!s.eyes } : null;
    }),
    surface: () => top.querySelector(".lom-pool").dataset.surface,
    // Each band's share of the window, its outline cut to the window.
    areas: () => {
      const g = shape();
      const clip = (poly, inside, cross) => {
        const out = [];
        poly.forEach((p, i) => {
          const q = poly[(i + 1) % poly.length];
          if (inside(p)) { out.push(p); if (!inside(q)) out.push(cross(p, q)); }
          else if (inside(q)) out.push(cross(p, q));
        });
        return out;
      };
      const atX = (x) => (p, q) => [x, p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0])];
      const atY = (y) => (p, q) => [p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]), y];
      return [0, 1, 2, 3].map((n) => bandShape(g, n, 0, 0)).map((poly) => {
        let c = clip(poly, (p) => p[0] >= 0, atX(0));
        c = clip(c, (p) => p[0] <= g.W, atX(g.W));
        c = clip(c, (p) => p[1] >= 0, atY(0));
        c = clip(c, (p) => p[1] <= g.H, atY(g.H));
        let a2 = 0;
        c.forEach((p, i) => { const q = c[(i + 1) % c.length]; a2 += p[0] * q[1] - q[0] * p[1]; });
        return Math.abs(a2) / 2 / (g.W * g.H);
      });
    },
  };
})();
