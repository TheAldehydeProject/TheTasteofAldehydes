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
//   THE MORPH       The two big circled arrows at the middle of the left
//                   and right, fixed so they stay as the page is scrolled,
//                   go from one house to the next (the keys and a sideways
//                   swipe too) — not as a wipe since 2026-12-09 but as a
//                   MORPH through water: the house left sinks where it
//                   stands as a sunk paragraph does, blurring, fading and
//                   swaying, the next surfaces out of the same water, the
//                   grounds dissolve into each other, and every particle of
//                   the jungle is carried on a current to its place in the
//                   next house's (`morph`, MORPH_MS). Each house keeps
//                   where you were in it.
//   THE WATER       The description is the same on all four — the head and
//                   the introduction, copied to the top of each (`copyOfTop`)
//                   — and on each, its own house's paragraph comes up to the
//                   surface while the others SINK UNDER WATER, the owner's
//                   words (`surface`). The first, about Prin Lomros himself,
//                   stays up on all of them.
//   THE JUNGLE      Behind it, each house on a ground of its own — lightest
//                   Strangers, darker Prissana, darkest PRIN, DeuxTrois a
//                   blue grey — and in it a jungle entirely of particles,
//                   standing down the WHOLE PAGE at three depths, so that
//                   scrolling goes down through it, from the canopy and its
//                   sky at the head of the page, down the trees, to the
//                   floor at its foot. Darker house by house: day, flowers
//                   and butterflies in Strangers; bark, moss, the first
//                   webs and fireflies, mud and a pond in Prissana; two
//                   trunks, webs, many fireflies, deep mud and a black pool
//                   in PRIN. Only the fireflies move of themselves; the
//                   hand is a light that pushes nothing, and each thing it
//                   is on answers in its own way (a fern shakes, a web
//                   shimmers, a firefly goes out, a mushroom opens); the
//                   scroll trails what hangs. Its shapes are made with
//                   image-js (tools/prin-lomros/jungle.mjs, lomros-shapes.js)
//                   and drawn by three.js's particles, or on a plain canvas
//                   until three.js has come or where it cannot draw.
//
// ONE CLOCK. The morph and the gate's opening are moved by this file's own
// frame (`tick`), the same frame that draws the jungle, so the grounds, the
// writing and the particles always stand exactly together. A frame is drawn
// only when something has changed.
//
// house.js counts one house at a time: told by `house:volume` which house
// is shown, the rank down the side and the reading count only its
// fragrances. notes.js files each fragrance under its house's `data-notes`.
//
// WITH REDUCED MOTION: the gate is there, but a choice opens its house at
// once; a morph is a change; the description simply stands as it is for the
// house; the jungle stands still, carried by the scroll and nothing else.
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
  const MORPH_MS = 1500;           // one morph, house to house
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

  // THE DESCRIPTION IS ONE THING HANDED FROM HOUSE TO HOUSE, so it carries
  // no way in of its own: the house script's rise (`human-rises`) is done
  // with at once, as its copies have none — or, handed to a house, it rose
  // in again after it had landed.
  top.querySelectorAll(".human-rises").forEach((el) => el.classList.add("arrived"));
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
  // THE GROUNDS — behind everything, fixed to the window: the grounds,
  // then the jungle's canvases (THE JUNGLE, below), then the writing.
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
  main.before(groundBox);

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
  let opening = null;              // the gate opening: { k, from }
  let moving = null;               // a morph: { from, to, dir, start }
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
      for it, the foot with it, the rank counting it. `settled`: it came by
      a morph, which brought its description up already — nothing moves. */
  function land(to, sinkAfter, settled) {
    houses.forEach((house, n) => {
      house.classList.toggle("is-on", n === to);
      house.classList.remove("is-moving");
      house.style.transform = "";
      house.style.filter = "";
      house.style.opacity = "";
      bodies[n].style.transform = "";
    });
    grounds.forEach((ground, n) => {
      ground.classList.toggle("is-on", n === to);
      ground.classList.remove("is-moving");
      ground.style.transform = "";
      ground.style.clipPath = "";
      ground.style.opacity = "";
      ground.style.zIndex = "";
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
    lastScroll = window.scrollY || 0;      // a house come to is not a scroll
    laidAt = -1;
    placeFloor(true);
    document.dispatchEvent(new CustomEvent("house:volume", { detail: { root: houses[to] } }));
    sayArrows();
    if (REDUCE || settled) surface(top, KEYS[to], true);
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
  // THE MORPH — from one house to the next (2026-12-09 — the owner: "no
  // longer should it be a wipe, but rather a morph, and let it include the
  // water effect that was done using the text"). Nothing slides: the house
  // being left SINKS where it stands, as a sunk paragraph does — blurring,
  // fading, going down a little and swaying — while the next SURFACES in
  // its place out of the same water; the grounds dissolve one into the
  // other, and every particle of the jungle seen is carried on a current to
  // a place in the next house's (`drawMorph`). The keys and a swipe too.
  // Each house keeps where you were in it.
  // ============================================================
  function step(dir) {
    if (on < 0) return;
    morph((on + dir + 4) % 4, dir);
  }

  function morph(to, dir) {
    if (on < 0 || to === on) return;
    if (moving) { queued = dir; return; }
    const from = on;
    kept[from] = window.scrollY || window.pageYOffset || 0;
    if (REDUCE) { land(to); return; }
    // THE INCOMING DESCRIPTION SURFACES ALREADY AS IT WILL STAND — its own
    // house's paragraph up, the rest sunk — so that once it has landed,
    // and the real description has taken the copy's place, nothing moves
    // (2026-12-09 — "keep recreating and fixing until nothing actually
    // moves"; it settled for its house after landing until then).
    const box = slots[to].firstElementChild;
    if (box) surface(box, KEYS[to], true);
    // Where the two houses stand on the window, read before either moves.
    const fromTop = houses[from].getBoundingClientRect().top;
    const pageTop = fromTop + kept[from];
    main.style.minHeight = main.offsetHeight + "px";
    [from, to].forEach((n) => { houses[n].classList.add("is-moving"); grounds[n].classList.add("is-moving"); });
    const tall = bodies[to].offsetHeight;
    const most = Math.max(0, pageTop + tall - window.innerHeight);
    const toAt = Math.min(kept[to], most);
    kept[to] = toAt;
    bodies[from].style.transform = "translate3d(0," + fromTop + "px,0)";
    bodies[to].style.transform = "translate3d(0," + (pageTop - toAt) + "px,0)";
    grounds[to].style.zIndex = "1";
    // ITS FRAGRANCES IN THE WINDOW ARE THERE ALREADY as it surfaces: those
    // not yet come up (a house not seen before) are brought up at once,
    // unseen, rather than rising in after it has landed.
    houses[to].classList.add("lom-instant");
    houses[to].querySelectorAll(".human-part:not(.arrived)").forEach((part) => {
      const r = part.getBoundingClientRect();
      if (r.bottom > -40 && r.top < window.innerHeight + 40) part.classList.add("arrived");
    });
    void houses[to].offsetWidth;
    houses[to].classList.remove("lom-instant");
    // The jungle: what is seen of this house, and what will be of the next,
    // that one at rest; this one put at rest for when it is come back to.
    const sa = scenes[KEYS[from]], sb = scenes[KEYS[to]];
    morphA.n = 0; morphB.n = 0;
    if (sa) gather(sa, kept[from], morphA, { lit: 1, clip: null, hand: true });
    rest(sa); rest(sb);
    if (sb) gather(sb, toAt, morphB, { lit: 1, clip: null, hand: false });
    pairs = pairUp(morphA, morphB);
    moving = { from: from, to: to, dir: dir, start: performance.now(), swapped: false };
    page.classList.add("lom-morphing");
    placeMorph(0);
    need();
  }

  /** One house under the water: 0 at the surface, 1 sunk. */
  function underWater(el, k, T, phase) {
    if (k <= 0.001) { el.style.opacity = ""; el.style.filter = ""; el.style.transform = ""; return; }
    const sway = Math.sin(T * Math.PI * 2.3 + phase) * k;
    el.style.opacity = String(1 - k);
    el.style.filter = "blur(" + (k * k * 9).toFixed(2) + "px) saturate(" + (1 - 0.45 * k).toFixed(3) + ")";
    el.style.transform = "translate3d(" + (sway * 7).toFixed(2) + "px," + (k * 30).toFixed(2) + "px,0) skewX(" +
      (sway * 1.2).toFixed(3) + "deg) scale(" + (1 - 0.014 * k).toFixed(4) + ")";
  }

  function placeMorph(T) {
    const { from, to } = moving;
    // The one left sinks over the first three fifths; the next surfaces
    // from a third of the way, so for a moment both are under the water.
    underWater(houses[from], ease(clamp01(T / 0.62)), T, 0);
    underWater(houses[to], 1 - ease(clamp01((T - 0.32) / 0.68)), T, 1.4);
    const g = ease(T);
    grounds[from].style.opacity = String(1 - g * 0.999);
    grounds[to].style.opacity = String(g);
    // The fixed chrome — the Menu, the reading — takes the new house's
    // colours half way through.
    if (!moving.swapped && T >= 0.5) { moving.swapped = true; chrome(to); }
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
  // 2026-12-09 — the owner: "move less spontaneously ... i want the
  // movements to be strictly if you hover ... they should change with
  // scrolling, so it should not be fixed elements on the page as you
  // scroll. i want it to be continious ... darker and darker elements in
  // theme going from strangers to prissana to prin; where you start adding
  // bark for example, and fireflies and mud ... use image.js and other
  // particle engines you can find. work with particles, and if there will
  // be particles make them morph ... make sure that when you click on the
  // tab after being on another the elements dont move."
  //
  // A WORLD DOWN THE WHOLE PAGE. Each house's jungle stands in the page
  // itself, at three depths (LAYERS): the nearest carried by the scroll
  // exactly as the writing is, the farther ones by less of it, so going
  // down the page is going down through the jungle, and it goes on as long
  // as the page does. It is made a TILE at a time as the scroll comes to
  // it, every tile the same each time it is made (seeded by its house, its
  // depth and its place), and the floor stands at the foot of the page.
  //
  // A JUNGLE THAT MAKES SENSE (2026-12-09, later — "connect the vines to
  // something ... the mushrooms should also be on the floor ... ferns to the
  // bottom"): read down the page as a forest is read up from its floor. THE
  // CANOPY at the head of the page (`canopy`): the sky through the leaves —
  // day's motes, dusk's first stars, night's stars and a crescent moon — and
  // clusters of leaves with vines let down from them. THE TREES down the
  // page (`fillTile`): trunks of bark standing the page's height, boughs off
  // them and off the page's edges, and everything that hangs hung from
  // something — a vine from a bough, a liana between two, moss from a
  // branch, a web strung in the fork of a bough and its trunk, a flower on
  // a vine (until 2026-12-10), a butterfly settled on a leaf. THE FLOOR at
  // the foot (`buildFloor`): a meadow, mud, deep mud, its water (a stream, a
  // pond, a black pool), roots off the trunks' feet, moss, grass, ferns with
  // their own fronds, the flowers (on the floor alone since 2026-12-10) and
  // the mushrooms. The trunks part into limbs under the canopy (`limb`), and
  // their boughs leave them in a collar (`bough`).
  //
  // IT MOVES OF ITSELF ONLY GENTLY (2026-12-10 — "i also want some
  // spontaneous movements"; until then only the fireflies did): the yellow
  // fireflies, each on a path of its own (`flyClock`); a breeze through the
  // vines, leaves, ferns and grass, leaves falling, a butterfly opening its
  // wings now and then, the water's glints (`airClock`) — both clocks
  // running only while the page is seen.
  //
  // THE HAND IS A LIGHT AND PUSHES NOTHING: what is near it is lit (LAMP,
  // more in the darker houses), and the thing it is on ANSWERS IN ITS OWN
  // WAY (R): a flower blooms, a mushroom spreads its cap and glows, a
  // butterfly opens and beats its wings, a fern shakes, a vine, a liana or
  // moss sways, a web shimmers, a firefly goes out and comes back once the
  // hand has gone, water ripples out from it, wet mud and moss glint with
  // dew, a root's light runs along it, grass rustles, the stars and the moon
  // twinkle, the canopy's leaves tremble — and on the water rings spread out
  // where the hand has been, each wobbling and dying away by itself (as
  // water does, since 2026-12-10). THE SCROLL: what hangs trails a
  // little behind a quick scroll and settles. A tab left and come back to
  // shows the page as it was (`rest`).
  //
  // DARKER HOUSE BY HOUSE (CAST): Strangers by day — a slim tree, shafts of
  // sun, vines, flowers, butterflies, a meadow and a stream; Prissana at
  // dusk — a trunk of bark and a far one, moss, the first webs and
  // fireflies, mud, a pond, more mushrooms; PRIN at night — two trunks and
  // two far ones, mossy, webs, many fireflies, deep mud with wet rims and a
  // black pool.
  //
  // THE SHAPES are lomros-shapes.js, made with image-js by
  // tools/prin-lomros/jungle.mjs. THE DRAWING is three.js's particles
  // (Points, fetched from the same address as the home page's) on the
  // graphics card; until it has come, and wherever it cannot draw, the same
  // particles on a plain canvas (`draw2d`). Each frame what is near enough
  // to be seen is worked out here (`gather`) and handed to whichever draws
  // — and a frame is drawn only when something has changed.
  //
  // THE CANVASES STAND IN THE PAGE (`.lom-jungle-box`), laid where the page
  // was scrolled when they were drawn, so between two frames they go with
  // the page and the nearest depth never trails the writing.
  // ============================================================
  const SHAPES = window.LOMROS_SHAPES || {};
  const COLUMN = 940;              // the writing's measure
  const QUIET = 0.2;               // what is left of a speck over the writing
  const SOFT = 110;                // how far outside the column it eases in over
  const TILE = 900;                // the page a tile covers, at its depth
  const LAYERS = [0.55, 0.8, 1];   // how much of the scroll each depth is carried by
  const LAMP = 230;                // px the hand's light reaches
  const DT_MOST = 1 / 30;
  const CANOPY = 430;              // px of canopy and sky at the head of the page
  const FLOOR = 380;               // px of forest floor at its foot
  const BARK_NEAR = 46, BARK_FAR = 120;   // px² of bark to a speck, near and far
  const THREE_SRC = "https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js";

  // THE COLOURS, by name, for each house: its light falling from day to night.
  const C = { LEAF: 0, FERN: 1, LIGHT: 2, FLOWER: 3, WING: 4, BARK: 5, MOSS: 6, GLOW: 7, MUD: 8, WET: 9, STAR: 10, WEB: 11, CAP: 12, HEART: 13, WATER: 14, SKY: 15 };
  const INKS = {
    strangers: [[0.80, 0.90, 0.72], [0.70, 0.86, 0.64], [1.0, 0.93, 0.70], [0.99, 0.72, 0.66], [1.0, 0.86, 0.52], [0.66, 0.62, 0.52],
      [0.70, 0.82, 0.56], [1.0, 0.88, 0.34], [0.54, 0.46, 0.36], [0.80, 0.88, 0.90], [1.0, 0.97, 0.86], [0.88, 0.92, 0.94], [0.82, 0.92, 0.84], [1.0, 0.85, 0.46],
      [0.74, 0.90, 0.94], [1.0, 0.95, 0.80]],
    prissana: [[0.72, 0.80, 0.58], [0.62, 0.74, 0.52], [0.98, 0.80, 0.52], [0.92, 0.62, 0.54], [0.95, 0.78, 0.45], [0.62, 0.53, 0.42],
      [0.62, 0.70, 0.44], [1.0, 0.86, 0.30], [0.48, 0.40, 0.30], [0.68, 0.78, 0.82], [0.96, 0.92, 0.82], [0.80, 0.84, 0.86], [0.62, 0.88, 0.80], [0.96, 0.78, 0.42],
      [0.62, 0.78, 0.82], [0.98, 0.72, 0.46]],
    prin: [[0.58, 0.70, 0.52], [0.50, 0.64, 0.46], [0.72, 0.80, 0.88], [0.80, 0.52, 0.52], [0.80, 0.70, 0.50], [0.56, 0.48, 0.39],
      [0.50, 0.60, 0.40], [1.0, 0.84, 0.28], [0.42, 0.34, 0.26], [0.64, 0.76, 0.84], [0.86, 0.90, 1.0], [0.78, 0.82, 0.86], [0.50, 0.92, 0.82], [0.90, 0.70, 0.40],
      [0.52, 0.68, 0.80], [0.70, 0.76, 0.92]],
    deuxtrois: Array.from({ length: 16 }, () => [0.11, 0.15, 0.19]),
  };
  // How strongly each is drawn, and how much the hand's light brings up.
  const HOUSE = {
    strangers: { gain: 1, lamp: 0.55, dark: false },
    prissana: { gain: 0.92, lamp: 1.1, dark: false },
    prin: { gain: 0.86, lamp: 2.1, dark: false },
    deuxtrois: { gain: 0.9, lamp: 0.9, dark: true },
  };
  // WHAT LIVES IN EACH — the sky over it, its trees and what grows on them
  // (a tile at a time), and its floor.
  const CAST = {
    strangers: { sky: "day", shafts: 3, motes: 120, trunks: 1, far: 1, slim: 0.55, branches: 1.4, edge: 1.2, lianas: 0.6,
      moss: 0, mossBark: 0, webs: 0, butterflies: 0.7, flies: 1.2, falls: 2.4,
      floor: { ground: "meadow", water: "stream", ferns: 4, mushrooms: 1, roots: 1, grass: 1, flowers: 11, flies: 3 } },
    prissana: { sky: "dusk", shafts: 1, motes: 44, trunks: 1, far: 1, slim: 0.8, branches: 1.8, edge: 0.8, lianas: 0.5,
      moss: 0.6, mossBark: 1.5, webs: 0.35, butterflies: 0, flies: 5, falls: 1.4,
      floor: { ground: "mud", water: "pond", ferns: 6, mushrooms: 3, roots: 1, grass: 0.5, flowers: 3, flies: 5 } },
    prin: { sky: "night", shafts: 0, motes: 24, trunks: 2, far: 2, slim: 1, branches: 2.4, edge: 0.5, lianas: 0.4,
      moss: 1, mossBark: 2.5, webs: 0.8, butterflies: 0, flies: 12, falls: 0.8,
      floor: { ground: "deep", water: "black", ferns: 7, mushrooms: 5, roots: 2, grass: 0.25, flowers: 0, flies: 8 } },
    deuxtrois: { grid: true, motes: 24 },
  };
  // What a particle is, for the tests and for how it answers.
  const K = { MOTE: 0, BARK: 1, BRANCH: 2, VINE: 3, LEAF: 4, MOSS: 5, FERN: 6, FLY: 7, WEB: 8, ROOT: 9, MUD: 10, FLOWER: 11, WING: 12, CAP: 13, WATER: 14, GRID: 15, BLADE: 16, STAR: 17, CANOPY: 18, MOON: 19 };
  const KIND_NAMES = Object.keys(K).map((n) => n.toLowerCase());
  // HOW EACH THING ANSWERS THE HAND (2026-12-09 — the owner: "it shouldnt
  // move the particles away from it. the way the mushrooms reacted was the
  // best thing yet, so can you come up with a similar reaction (but
  // different for each of the elements involved)? ... the ferns, they can
  // shake, the spider web it can shimmer or something, hovering the
  // fireflies turns them off"). Each thing is a group; the hand on it brings
  // its reaction up (`act`), and it dies away when the hand leaves.
  // (FALL is a leaf falling of itself, which the hand does not stop.)
  const R = { BLOOM: 1, CAP: 2, FLAP: 3, SHAKE: 4, SWAY: 5, SHIMMER: 6, FLY: 7, RIPPLE: 8, DEW: 9, PULSE: 10, RUSTLE: 11, TWINKLE: 12, FALL: 13 };
  const R_NAMES = ["", "bloom", "cap", "flap", "shake", "sway", "shimmer", "fly", "ripple", "dew", "pulse", "rustle", "twinkle", "fall"];
  // How quickly each comes up under the hand, and how slowly it goes.
  const R_RATE = [[0, 0], [2.6, 1.3], [2.6, 1.3], [2.6, 1.3], [5, 1.1], [2.4, 0.8], [3, 1], [6, 0.4], [3.4, 0.7], [3, 1], [3, 0.9], [3.4, 1.1], [3, 1], [1, 1]];
  // Those that go on moving while they are up.
  const R_LIVES = new Set([R.FLAP, R.SHAKE, R.SWAY, R.SHIMMER, R.RIPPLE, R.DEW, R.PULSE, R.RUSTLE, R.TWINKLE]);

  let seed = 1;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const between = (a, b) => a + (b - a) * random();
  const seedFor = (k, L, i) => {
    seed = (Math.imul(k + 1, 73856093) ^ Math.imul(L + 1, 19349663) ^ Math.imul(i + 7, 83492791)) >>> 0;
    random(); random();
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hash = (n) => { const h = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return h - Math.floor(h); };

  let width = 0, height = 0, ratio = 1;
  const scenes = {};

  // ------------------------------------------------------------
  // A TILE is its particles, in arrays: where (x, y, in its depth's own
  // page), how large and strong, its colour and kind, whether it glows, how
  // much it trails the scroll (swing), the thing it belongs to (g), where
  // it goes when that thing opens (ax, ay), and how far along that thing
  // it stands (u, 0 at its root or anchor, 1 at its tip).
  function Builder() {
    this.x = []; this.y = []; this.s = []; this.a = []; this.c = []; this.k = [];
    this.glow = []; this.swing = []; this.g = []; this.ax = []; this.ay = []; this.u = [];
    this.groups = [];
  }
  Builder.prototype.add = function (x, y, s, a, c, k, glow, swing, g, ax, ay, u) {
    this.x.push(x); this.y.push(y); this.s.push(s); this.a.push(a); this.c.push(c); this.k.push(k);
    this.glow.push(glow ? 1 : 0); this.swing.push(swing || 0); this.g.push(g === undefined ? -1 : g);
    this.ax.push(ax || 0); this.ay.push(ay || 0); this.u.push(u || 0);
    if (g >= 0) {
      const G = this.groups[g];
      const x1 = x + (ax || 0), y1 = y + (ay || 0);
      if (x < G.x0) G.x0 = x; if (x > G.x1) G.x1 = x; if (y < G.y0) G.y0 = y; if (y > G.y1) G.y1 = y;
      if (x1 < G.x0) G.x0 = x1; if (x1 > G.x1) G.x1 = x1; if (y1 < G.y0) G.y0 = y1; if (y1 > G.y1) G.y1 = y1;
    }
  };
  /** A thing that answers the hand, as one: `type` from R. */
  Builder.prototype.group = function (type, extra) {
    // `ph`: its own phase in the air's slow movements, so no two move together.
    const g = { type: type, x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, act: 0, want: 0, clock: 0, eff: 0, flap: 0, amp: 1, hx: 0, hy: 0, ph: random() * 6.2832 };
    if (type === R.RIPPLE) g.drops = [];
    if (extra) Object.assign(g, extra);
    this.groups.push(g);
    return this.groups.length - 1;
  };
  Builder.prototype.done = function (y0, y1) {
    const n = this.x.length;
    return {
      n: n, y0: y0, y1: y1,
      x: Float32Array.from(this.x), y: Float32Array.from(this.y), s: Float32Array.from(this.s), a: Float32Array.from(this.a),
      c: Uint8Array.from(this.c), k: Uint8Array.from(this.k), glow: Uint8Array.from(this.glow),
      swing: Float32Array.from(this.swing), g: Int16Array.from(this.g), ax: Float32Array.from(this.ax), ay: Float32Array.from(this.ay),
      u: Float32Array.from(this.u),
      groups: this.groups, busy: false,
    };
  };

  // A SHAPE laid down: its particles turned by `rot`, scaled by `s` (its
  // 1000 units to px), mirrored by `flip`, at (x, y). `o.keep` thins it;
  // `o.g` is the thing it belongs to and `o.u` how far along it each
  // particle stands (a number, or worked out from where it lies).
  function stamp(b, flat, x, y, s, rot, flip, o) {
    if (!flat) return;
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const keep = o.keep || 1;
    for (let i = 0; i < flat.length; i += 3) {
      if (keep < 1 && random() > keep) continue;
      const lu = flat[i] * s * flip, v = flat[i + 1] * s, w = flat[i + 2] / 9;
      const px = x + lu * cos - v * sin, py = y + lu * sin + v * cos;
      const col = o.colOf ? o.colOf(w) : o.col;
      const u = typeof o.u === "function" ? o.u(px, py, flat[i], flat[i + 1]) : (o.u || 0);
      b.add(px, py, o.size * (0.75 + 0.4 * w), o.alpha * (0.3 + 0.7 * w), col, o.kind, o.glow,
        typeof o.swing === "function" ? o.swing(py) : (o.swing || 0), o.g, 0, 0, u);
    }
  }

  // A MORPH laid down: the pair's `from` where it stands, its `to` where
  // each particle goes as the thing opens.
  function morphOf(b, pair, x, y, s, rot, flip, o, type) {
    if (!pair) return -1;
    const g = b.group(type);
    const cos = Math.cos(rot), sin = Math.sin(rot);
    const from = pair.from, to = pair.to;
    for (let i = 0; i < from.length; i += 3) {
      const u0 = from[i] * s * flip, v0 = from[i + 1] * s;
      const u1 = to[i] * s * flip, v1 = to[i + 1] * s;
      const w = to[i + 2] / 9;
      const x0 = x + u0 * cos - v0 * sin, y0 = y + u0 * sin + v0 * cos;
      const x1 = x + u1 * cos - v1 * sin, y1 = y + u1 * sin + v1 * cos;
      const col = o.colOf ? o.colOf(w, to[i], to[i + 1], i / 3) : o.col;
      const glow = o.glowEvery ? (i / 3) % o.glowEvery === 0 : false;
      b.add(x0, y0, o.size * (0.8 + 0.35 * w), o.alpha * (0.4 + 0.6 * w), col, o.kind, glow, 0, g, x1 - x0, y1 - y0, 0);
    }
    return g;
  }

  // ------------------------------------------------------------
  // WHERE THINGS STAND ACROSS THE WINDOW, for one house: the margins
  // either side of the writing, the trunks in them, the shafts of light.
  function layoutFor(key, W) {
    const m = Math.max(0, (W - COLUMN) / 2);
    const wide = m > 150;
    const cast = CAST[key];
    const trunks = [];
    const slim = cast.slim || 1;
    seedFor(KEYS.indexOf(key), 7, 3);
    const firstLeft = key !== "strangers";          // Strangers' one tree stands on the right
    if (cast.trunks >= 1) {
      const left = firstLeft;
      trunks.push(wide ? { x: left ? m * 0.46 : W - m * 0.44, w: clamp(m * 0.4 * slim, 30, 130), L: 2 }
        : { x: left ? 8 : W - 8, w: 40 * slim, L: 2 });
    }
    if (cast.trunks >= 2) trunks.push(wide ? { x: W - m * 0.42, w: clamp(m * 0.34, 42, 116), L: 2 } : { x: W - 8, w: 36, L: 2 });
    for (let f = 0; f < (cast.far || 0); f++) {
      // the first far tree on the side the first near one is not, the next
      // on the other side (they stood both on the left in PRIN until
      // 2026-12-10)
      const left = f % 2 === 0 ? !firstLeft : firstLeft;
      trunks.push(wide ? { x: left ? m * 0.9 : W - m * 0.92, w: clamp(m * 0.15 * slim, 18, 58), L: 0 }
        : { x: left ? W * 0.22 : W * 0.8, w: 18, L: 0 });
    }
    const shafts = [];
    for (let i = 0; i < (cast.shafts || 0); i++) {
      shafts.push({ x0: W * (0.12 + 0.76 * (i + between(0.2, 0.8)) / cast.shafts), lean: between(-0.2, -0.1), wide: between(60, 130) * (wide ? 1 : 0.7) });
    }
    return { W: W, m: m, wide: wide, z: W < 700 ? 0.7 : 1, trunks: trunks, shafts: shafts };
  }

  function sceneFor(key, k) {
    return { key: key, k: k, ink: INKS[key], house: HOUSE[key], cast: CAST[key], lay: layoutFor(key, width),
      tiles: [new Map(), new Map(), new Map()], floor: null, floorTop: -1, floorBorn: 0, settling: new Map() };
  }

  const inMargin = (lay, left, inset) => {
    const pad = inset || 10;
    if (lay.wide) return left ? between(pad, lay.m - 24) : lay.W - between(pad, lay.m - 24);
    return left ? between(2, lay.W * 0.15) : lay.W - between(2, lay.W * 0.15);
  };

  // ------------------------------------------------------------
  // THE THINGS OF THE JUNGLE.
  /** A vine let down from (x, y) — a bough, the canopy, a branch — its
      leaves along it, swaying from where it hangs when the hand is on it. */
  function vine(b, x, y, len, z) {
    const g = b.group(R.SWAY, { amp: 11 * z });
    const wave = between(4, 12) * z, wl = between(70, 150), ph = between(0, 6.3);
    let side = random() < 0.5 ? -1 : 1;
    let next = between(12, 20);
    let px = x, py = y;
    for (let d = 0; d <= len; d += 5) {
      px = x + Math.sin(d / wl + ph) * wave * (d / len); py = y + d;
      const u = d / len;
      b.add(px, py, 1.2, 0.42 * (d > len - 20 ? (len - d) / 20 : 1), C.LEAF, K.VINE, false, u, g, 0, 0, u);
      if (d >= next && SHAPES.leaf) {
        stamp(b, SHAPES.leaf.pts, px, py, between(11, 17) * z / 1000, Math.PI / 2 + side * between(0.6, 1.1), 1,
          { size: 1.1, alpha: 0.46, col: C.LEAF, kind: K.LEAF, swing: u, keep: 0.42, g: g, u: u });
        side = -side;
        next = d + between(22, 34);
      }
    }
    return [px, py];
  }

  /** A liana draped from one anchor to another, sagging between them. */
  function liana(b, x0, y0, x1, y1, z) {
    const g = b.group(R.SWAY, { amp: 7 * z });
    const len = Math.hypot(x1 - x0, y1 - y0);
    const sag = len * between(0.18, 0.3);
    const n = Math.max(8, Math.round(len / 5));
    let next = between(14, 24);
    for (let j = 0; j <= n; j++) {
      const t = j / n;
      const px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t + Math.sin(Math.PI * t) * sag;
      const u = Math.sin(Math.PI * t);
      b.add(px, py, 1.25, 0.4, C.LEAF, K.VINE, false, u * 0.6, g, 0, 0, u);
      if (t * len >= next && SHAPES.leaf) {
        stamp(b, SHAPES.leaf.pts, px, py, between(9, 14) * z / 1000, Math.PI / 2 + between(-0.9, 0.9), 1,
          { size: 1.05, alpha: 0.4, col: C.LEAF, kind: K.LEAF, keep: 0.4, g: g, u: u, swing: u * 0.6 });
        next = t * len + between(26, 40);
      }
    }
  }

  /** Moss let down from a branch, swaying as a vine does. */
  function mossHang(b, x, y, z) {
    if (!SHAPES.moss) return;
    const h = between(80, 160) * z;
    const g = b.group(R.SWAY, { amp: 6 * z });
    stamp(b, SHAPES.moss.pts, x, y, h / 1000, 0, 1,
      { size: 1.1, alpha: 0.42, col: C.MOSS, kind: K.MOSS, keep: 0.8, g: g, u: (px, py) => (py - y) / h, swing: (py) => (py - y) / h });
  }

  /** Moss on bark or a root: a patch of specks hugging it, its dew glinting
      under the hand. */
  function mossPatch(b, x, y, wx, hy, z) {
    const g = b.group(R.DEW);
    const n = Math.round(between(30, 70) * z);
    for (let j = 0; j < n; j++) {
      const px = x + (random() + random() - 1) * wx, py = y + (random() + random() - 1) * hy;
      const dew = random() < 0.18;
      b.add(px, py, dew ? 1.4 : 1.15, dew ? 0.5 : between(0.22, 0.42), dew ? C.WET : C.MOSS, K.MOSS, false, 0, g, 0, 0, dew ? 1 : 0);
    }
  }

  /** A bough out of a trunk or the window's edge, as a bough grows: it
      leaves the trunk wide, in a collar that flares into the bark (`collar`,
      2026-12-10 — the owner: "make the transition into the branches more
      smooth"), heading up out of it and levelling, then thinning and
      drooping to its tip — both its edges a line of specks and its inside
      filled thinly, a ridge of light along its upper side; leaves at its tip
      that tremble under the hand; what hangs from it. Returns where along it
      things can hang. */
  function bough(b, x, y, toward, len, z, sc, o) {
    const droop = between(0.05, 0.22);
    const thick = (o && o.thick) || between(3, 6) * z;
    const collar = (o && o.collar) || thick * 0.9;
    const rise = between(0.45, 0.85);
    const along = [];
    const step = 2.4;
    let px = x, py = y;
    for (let d = 0; d <= len; d += step) {
      const t = d / len;
      // Its heading: up out of the trunk, levelling, drooping towards the tip.
      const head = -rise * Math.exp(-t * 4.5) + droop * t * 1.5;
      const dx = toward * Math.cos(head), dy = Math.sin(head);
      px += dx * step; py += dy * step;
      // As wide as it is, with the collar flaring where it leaves.
      const w = thick * (1 - t * 0.8) + collar * Math.exp(-d / (16 * z));
      const nx = -dy, ny = dx;                     // across it
      const up = ny < 0 ? 1 : -1;                  // which edge is the upper
      const fade = 1 - t * 0.35;
      for (let e = -1; e <= 1; e += 2) {
        const ox = nx * e * w * 0.5 + Math.sin(d * 0.21 + e) * 0.4, oy = ny * e * w * 0.5;
        b.add(px + ox, py + oy, 1.25 * (1 - t * 0.3), (e === up ? 0.46 : 0.3) * fade, C.BARK, K.BRANCH, false, 0, -1, 0, 0, 0);
      }
      const fill = Math.max(0, Math.round(w / 2.6) - 1);
      for (let f = 0; f < fill; f++) {
        const q = random() - 0.5;
        b.add(px + nx * q * w, py + ny * q * w, 1.1, between(0.12, 0.26) * fade, C.BARK, K.BRANCH, false, 0, -1, 0, 0, 0);
      }
      if (t > 0.2) along.push([px, py + w * 0.4]);
    }
    // Leaves at its end, trembling together.
    if (SHAPES.leaf) {
      const tip = along.length ? along[along.length - 1] : [px, py];
      const g = b.group(R.SHAKE, { amp: 1.6 });
      const nl = Math.round(between(4, 8));
      for (let j = 0; j < nl; j++) {
        stamp(b, SHAPES.leaf.pts, tip[0] - toward * between(0, 26) * z, tip[1] + between(-6, 8) * z, between(10, 16) * z / 1000,
          (toward > 0 ? 0 : Math.PI) + between(-1.1, 1.1), 1, { size: 1.05, alpha: 0.44, col: C.LEAF, kind: K.LEAF, keep: 0.5, g: g, u: 1 });
      }
    }
    return along;
  }

  /** A limb at the top of a trunk, where it parts into the canopy: from the
      trunk's crown up and out into the leaves, as wide as a third of the
      trunk where it parts and thinning to a twig, both its edges a line,
      its inside filled, its furrows running up it — and leaves at its tip. */
  function limb(b, x0, y0, x1, y1, w0, near, z) {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const step = near ? 2.4 : 3.2;
    const bow = between(-0.18, 0.18) * len;
    for (let d = 0; d <= len; d += step) {
      const t = d / len;
      // A gentle S: up out of the crown, bending out, and up again.
      const bx = x0 + (x1 - x0) * Math.pow(t, 0.8) + Math.sin(Math.PI * t) * bow;
      const by = y0 + (y1 - y0) * t;
      const w = w0 * (1 - t * 0.85);
      for (let e = -1; e <= 1; e += 2) {
        b.add(bx + e * w * 0.5 + Math.sin(d * 0.17 + e * 2) * 0.6, by, near ? 1.3 : 1.05, (near ? 0.44 : 0.22) * (e < 0 ? 1 : 0.72) * (1 - t * 0.3),
          C.BARK, K.BARK, false, 0, -1, 0, 0, 0);
      }
      const fill = Math.max(0, Math.round(w / (near ? 3 : 4.5)) - 1);
      for (let f = 0; f < fill; f++) {
        const q = random() - 0.5;
        b.add(bx + q * w, by + between(-1, 1), near ? 1.1 : 0.95, between(0.1, 0.24) * (near ? 1 : 0.6), C.BARK, K.BARK, false, 0, -1, 0, 0, 0);
      }
    }
    if (SHAPES.leaf && near) {
      const g = b.group(R.SHAKE, { amp: 1.4 });
      for (let j = 0; j < 7; j++) {
        stamp(b, SHAPES.leaf.pts, x1 + between(-22, 22) * z, y1 + between(-14, 16) * z, between(12, 20) * z / 1000, Math.PI / 2 + between(-1.4, 1.4), 1,
          { size: 1.1, alpha: 0.42, col: C.LEAF, kind: K.CANOPY, keep: 0.55, g: g, u: 1 });
      }
    }
  }

  function hangFrom(b, along, z, sc, count) {
    for (let j = 0; j < count && along.length; j++) {
      const at = along[Math.floor(between(0.15, 1) * (along.length - 1))];
      if (sc.cast.moss && random() < sc.cast.moss * 0.5) mossHang(b, at[0], at[1], z);
      else vine(b, at[0], at[1], between(110, 320) * z, z);
    }
  }

  /** A web in the fork of a trunk and a bough, tied to both by threads,
      shimmering under the hand. */
  function web(b, cx, cy, r, anchors) {
    if (!SHAPES.web) return;
    const g = b.group(R.SHIMMER);
    stamp(b, SHAPES.web.pts, cx, cy, r / 500, between(0, 6.3), 1,
      { size: 1, alpha: 0.2, col: C.WEB, kind: K.WEB, keep: 0.85, g: g, u: (px, py) => Math.hypot(px - cx, py - cy) / r });
    anchors.forEach(([ax, ay]) => {
      const d = Math.hypot(ax - cx, ay - cy);
      for (let s = r * 0.9; s < d; s += 4) {
        const t = s / d;
        b.add(cx + (ax - cx) * t, cy + (ay - cy) * t, 0.9, 0.16, C.WEB, K.WEB, false, 0, g, 0, 0, s / r);
      }
    });
  }

  /** A firefly: a glow that drifts round where it lives, and goes out when
      the hand comes to it, coming back when it has gone. */
  function firefly(b, x, y) {
    const g = b.group(R.FLY, {
      hx: x, hy: y,
      f1: between(0.12, 0.3), f2: between(0.25, 0.55), f3: between(0.1, 0.26), f4: between(0.3, 0.6),
      p1: between(0, 6.3), p2: between(0, 6.3), p3: between(0, 6.3), p4: between(0, 6.3),
      r1: between(18, 46), r2: between(6, 16), r3: between(14, 36), r4: between(4, 12),
      bl: between(0.6, 1.4), pb: between(0, 6.3),
    });
    b.add(x, y, 2, between(0.5, 0.7), C.GLOW, K.FLY, true, 0, g, 0, 0, 0);
    // The box it may be found in, all round its wandering.
    const G = b.groups[g];
    G.x0 = x - 70; G.x1 = x + 70; G.y0 = y - 55; G.y1 = y + 55;
  }

  /** A LEAF FALLING of itself (2026-12-10 — "i also want some spontaneous
      movements"): let go high up, drifting down a few hundred pixels,
      swinging side to side and turning over as it goes, coming and going at
      either end of its fall, and let go again — on the air's own clock,
      which runs only while the page is seen. The hand only lights it. */
  function fallingLeaf(b, x, y, dist, z, col) {
    if (!SHAPES.leaf) return;
    const g = b.group(R.FALL, { hx: x, hy: y, dist: dist, per: between(14, 26), off: random(),
      sway: between(16, 38) * z, spin: between(0.6, 1.5), tum: between(1.1, 2.2) });
    stamp(b, SHAPES.leaf.pts, x, y, between(11, 16) * z / 1000, between(0, 6.3), 1,
      { size: 1.1, alpha: 0.5, col: col, kind: K.LEAF, keep: 0.7, g: g, u: 1 });
    const G = b.groups[g];
    G.x0 = x - 60; G.x1 = x + 60; G.y0 = y - 20; G.y1 = y + dist + 20;
  }

  /** A FERN as a fern grows (2026-12-10 — the owner: "make sure ... that
      the ferns have their own fronds and all"): a clump of fronds out of one
      crown on the ground, each a stem (the rachis) arching up and over, its
      leaflets (pinnae) in pairs along it — small at its foot, longest a
      third of the way up, tapering to its tip — each leaflet notched into
      little lobes; and in most clumps a frond still curled, a fiddlehead.
      The clump shakes under the hand, the tips most, and nods in the air. */
  function fern(b, x, y, left, z, len, alpha) {
    const g = b.group(R.SHAKE, { amp: 2.6 });
    const a = (alpha || 0.4) * 1.2;
    const fronds = Math.round(between(5, 8));
    const lean = (left ? -1 : 1) * between(0.05, 0.25);
    const curled = random() < 0.7 ? Math.floor(between(0, fronds)) : -1;
    for (let f = 0; f < fronds; f++) {
      const across = fronds > 1 ? (f / (fronds - 1)) * 2 - 1 : 0;      // -1 … 1 across the clump
      const th0 = across * between(0.85, 1.15) + lean + between(-0.1, 0.1);
      const bx = x + across * 5 * z;
      if (f === curled) { fiddlehead(b, bx, y, th0 * 0.5, len * between(0.24, 0.34), z, a, g); continue; }
      const L = len * (0.62 + 0.38 * (1 - Math.abs(across))) * between(0.85, 1.05);
      const arch = (th0 >= 0 ? 1 : -1) * between(0.5, 1.0) * (0.45 + Math.abs(across));
      const pairs = Math.max(7, Math.round(L / (11 * z)));
      let px = bx, py = y, th = th0, s = 0;
      let nextPair = 1 / (pairs + 1), side = 0;
      const ds = 2.4;
      for (let d = 0; d <= L; d += ds) {
        s = d / L;
        th = th0 + arch * s * s;
        px += Math.sin(th) * ds; py -= Math.cos(th) * ds;
        b.add(px, py, 1.1, a * (1 - s * 0.35), C.FERN, K.FERN, false, s * 0.3, g, 0, 0, s);
        // A pair of leaflets here.
        while (s >= nextPair && nextPair < 0.98) {
          const taper = Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * nextPair)), 0.85) * (1 - 0.4 * nextPair);
          const pl = L * 0.18 * taper;
          for (let e = -1; e <= 1; e += 2) {
            // Out from the stem, swept towards its tip, drooping a little.
            const pa = th + e * (Math.PI / 2 - 0.5) + 0.12 * Math.sin(th);
            const ux = Math.sin(pa), uy = -Math.cos(pa);
            const vx = -uy, vy = ux;
            const n = Math.max(2, Math.round(pl / 2.8));
            for (let j = 1; j <= n; j++) {
              const q = j / n;
              const lx = px + ux * pl * q, ly = py + uy * pl * q + q * q * pl * 0.18;
              b.add(lx, ly, 1, a * 0.8 * (1 - q * 0.4), C.FERN, K.FERN, false, s * 0.3, g, 0, 0, Math.min(1, s + q * 0.15));
              // its lobes, a notch either side of every other step
              if (j % 3 === 1 && pl > 10 && q < 0.8) {
                const lobe = 1.6 * (1 - q) * Math.min(1, pl / 14);
                b.add(lx + vx * lobe, ly + vy * lobe, 0.95, a * 0.6, C.FERN, K.FERN, false, s * 0.3, g, 0, 0, s);
                b.add(lx - vx * lobe, ly - vy * lobe, 0.95, a * 0.6, C.FERN, K.FERN, false, s * 0.3, g, 0, 0, s);
              }
            }
          }
          side++;
          nextPair += (1 / (pairs + 1)) * (0.92 + 0.16 * (side % 2));
        }
      }
    }
  }

  /** A frond not yet open: a short stem rising out of the crown and rolled
      up at its top in a spiral, a few small leaflets folded along it. */
  function fiddlehead(b, x, y, th0, L, z, a, g) {
    let px = x, py = y, th = th0;
    const dir = th0 >= 0 ? 1 : -1;
    const ds = 1.8;
    let d = 0;
    for (; d <= L; d += ds) {
      const s = d / L;
      px += Math.sin(th) * ds; py -= Math.cos(th) * ds;
      b.add(px, py, 1.1, a, C.FERN, K.FERN, false, s * 0.3, g, 0, 0, s * 0.7);
      if (s > 0.25 && s < 0.85 && Math.round(d / ds) % 4 === 0) {
        for (let e = -1; e <= 1; e += 2) {
          const pa = th + e * 0.9;
          for (let j = 1; j <= 3; j++) b.add(px + Math.sin(pa) * j * 1.8 * z, py - Math.cos(pa) * j * 1.8 * z, 0.95, a * 0.7, C.FERN, K.FERN, false, s * 0.3, g, 0, 0, s * 0.7);
        }
      }
    }
    // The curl: tighter and tighter as it rolls in.
    let r = Math.max(4, L * 0.16), ang = th - dir * Math.PI / 2;
    const cx0 = px + Math.cos(ang + Math.PI) * 0, cy0 = py;
    let cx = cx0 + Math.sin(th + dir * Math.PI / 2) * r, cy = cy0 - Math.cos(th + dir * Math.PI / 2) * r;
    let phi = Math.atan2(cy0 - cy, cx0 - cx);
    for (let k = 0; k < 90 && r > 0.8; k++) {
      phi -= dir * 0.17;
      r *= 0.975;
      b.add(cx + Math.cos(phi) * r, cy + Math.sin(phi) * r, 1.15, a * 1.1, C.FERN, K.FERN, false, 0.3, g, 0, 0, 0.8);
    }
  }

  function mushrooms(b, x, y, n, z, sc) {
    for (let j = 0; j < n; j++) {
      const s = between(0.045, 0.08) * z;
      morphOf(b, SHAPES.mushroom, x + j * between(14, 26) * z * (random() < 0.5 ? -1 : 1), y + between(-3, 3), s, between(-0.12, 0.12), 1,
        { size: 1.15, alpha: 0.5, col: C.CAP, kind: K.CAP, glowEvery: sc.key === "prin" ? 6 : 0 }, R.CAP);
    }
  }

  function flower(b, x, y, z, stemLen) {
    const stem = stemLen === undefined ? between(24, 60) * z : stemLen;
    if (stem > 0) {
      for (let d = 0; d <= stem; d += 3) b.add(x + Math.sin(d * 0.04) * 3, y + d, 1.15, 0.42, C.LEAF, K.VINE, false, 0, -1, 0, 0, 0);
      if (SHAPES.leaf) stamp(b, SHAPES.leaf.pts, x, y + stem * 0.6, between(10, 14) * z / 1000, between(0.3, 1.0) * (random() < 0.5 ? 1 : -1) + Math.PI / 2, 1,
        { size: 1.05, alpha: 0.36, col: C.LEAF, kind: K.LEAF });
    }
    morphOf(b, SHAPES.flower, x, y, between(0.04, 0.062) * z, between(-0.3, 0.3), 1,
      { size: 1.2, alpha: 0.62, kind: K.FLOWER, colOf: (w, tx, ty) => (Math.hypot(tx, ty) < 95 ? C.HEART : C.FLOWER) }, R.BLOOM);
  }

  function butterfly(b, x, y, z) {
    morphOf(b, SHAPES.butterfly, x, y, between(0.034, 0.046) * z, between(-0.4, 0.4), 1,
      { size: 1.1, alpha: 0.6, col: C.WING, kind: K.WING }, R.FLAP);
  }

  /** A root along the ground from a trunk's foot, a light running along it
      under the hand. */
  function rootOf(b, x, y, out, a, len, z) {
    if (!SHAPES.root) return;
    const g = b.group(R.PULSE);
    stamp(b, SHAPES.root.pts, x, y, len / 1000, out < 0 ? -a : a, out,
      { size: 1.2, alpha: 0.32, col: C.BARK, kind: K.ROOT, keep: 0.85, g: g, u: (px, py, fx) => clamp(fx / 1000, 0, 1) });
  }

  // ------------------------------------------------------------
  // THE SKY AND THE CANOPY, at the head of the page.
  // Where the moon stands in PRIN's sky, and how large: high in the open sky
  // over the right of the writing's column, clear of every tree and its
  // limbs (2026-12-10 — "move the moon from behind a tree"; it stood in the
  // right margin, behind the trunk there), in a gap the canopy leaves.
  const moonOf = (lay) => (lay.wide ? { x: lay.W - lay.m - 84 * lay.z, y: CANOPY * 0.16, r: 19 * lay.z }
    : { x: lay.W * 0.62, y: CANOPY * 0.13, r: 15 * lay.z });
  function canopy(b, sc, L, y0, y1) {
    const lay = sc.lay, W = lay.W, z = lay.z, cast = sc.cast;
    if (y0 > CANOPY) return;
    if (L === 0) {
      // THE SKY through the leaves: sun in Strangers, dusk in Prissana,
      // night in PRIN — its stars twinkling under the hand, a few to a group.
      if (cast.sky === "day") {
        for (let j = 0; j < 46; j++) {
          b.add(between(0, W), between(0, CANOPY * 0.55), between(1.2, 2.6), between(0.08, 0.2), C.SKY, K.STAR, true, 0, -1, 0, 0, 0);
        }
      } else {
        const stars = cast.sky === "night" ? 150 : 40;
        let g = -1;
        for (let j = 0; j < stars; j++) {
          if (j % 7 === 0) g = b.group(R.TWINKLE);
          b.add(between(0, W), between(0, CANOPY * (cast.sky === "night" ? 0.8 : 0.45)), between(0.9, 1.8),
            between(0.18, 0.55) * (cast.sky === "night" ? 1 : 0.6), C.STAR, K.STAR, random() < 0.12, 0, g, 0, 0, hash(j));
        }
        if (cast.sky === "dusk") {
          for (let j = 0; j < 160; j++) {
            const yy = Math.pow(random(), 1.6) * CANOPY * 0.5;
            b.add(between(0, W), yy, between(1, 2), between(0.05, 0.16) * (1 - yy / (CANOPY * 0.5)), C.SKY, K.STAR, false, 0, -1, 0, 0, 0);
          }
        }
        if (cast.sky === "night") {
          // A MOON, a crescent high in the right margin, in a gap the canopy
          // leaves for it (MOON), with a faint halo.
          const mn = moonOf(lay), mr = mn.r;
          const g2 = b.group(R.TWINKLE);
          let put = 0;
          for (let j = 0; j < 4000 && put < 420; j++) {
            const x = between(-mr, mr), y = between(-mr, mr);
            if (x * x + y * y > mr * mr) continue;
            const sx = x + mr * 0.42, sy = y + mr * 0.1;
            if (sx * sx + sy * sy < mr * mr * 0.74) continue;     // the shadow that makes it a crescent
            const rim = Math.sqrt(x * x + y * y) / mr;
            b.add(mn.x + x, mn.y + y, 1.1, 0.34 + 0.3 * rim, C.STAR, K.MOON, put % 11 === 0, 0, g2, 0, 0, random());
            put++;
          }
          for (let j = 0; j < 70; j++) {
            const a = between(0, Math.PI * 2), rr = mr * between(1.25, 2.1);
            b.add(mn.x + Math.cos(a) * rr, mn.y + Math.sin(a) * rr, between(1.2, 2.2), 0.05, C.STAR, K.MOON, true, 0, -1, 0, 0, 0);
          }
        }
      }
    } else if (L === 1) {
      // THE CANOPY: leaves across the top, thick in the margins and thin
      // over the writing so the sky shows there, each cluster trembling
      // under the hand; vines let down from it.
      if (!SHAPES.leaf) return;
      const step = lay.wide ? 24 : 20;
      for (let x = -10; x < W + 10; x += step * between(0.7, 1.3)) {
        const edge = lay.wide ? Math.min(x, W - x) / lay.m : Math.min(x, W - x) / (W * 0.18);
        const thick = clamp(1.3 - edge * 0.55, 0.12, 1.3);
        if (random() > thick) continue;
        if (cast.sky === "night" && Math.abs(x - moonOf(lay).x) < 58 * z && random() < 0.85) continue;   // the gap for the moon
        const g = b.group(R.SHAKE, { amp: 1.4 });
        const n = Math.round(2 + thick * 4);
        for (let j = 0; j < n; j++) {
          stamp(b, SHAPES.leaf.pts, x + between(-14, 14), between(-16, 70 * thick) * z, between(12, 22) * z / 1000, Math.PI / 2 + between(-1.4, 1.4), 1,
            { size: 1.1, alpha: 0.4, col: C.LEAF, kind: K.CANOPY, keep: 0.55, g: g, u: 1 });
        }
        if (random() < 0.22 * thick && x > 0 && x < W) vine(b, x, 30 * z, between(120, 360) * z, z);
      }
    }
  }

  function fillTile(sc, L, i) {
    const b = new Builder();
    const cast = sc.cast, lay = sc.lay, W = lay.W, z = lay.z;
    const y0 = i * TILE, y1 = y0 + TILE;
    seedFor(sc.k, L, i);
    const few = (n) => {
      const f = (n || 0) * (lay.wide ? 1 : 0.8);
      return Math.floor(f) + (random() < f % 1 ? 1 : 0);
    };
    const below = Math.max(y0, CANOPY * 0.75);      // the trees' business starts under the canopy
    const anyY = () => between(below, y1);

    if (cast.grid) {
      // DeuxTrois, coming soon: a squared ground and a few motes.
      if (L === 2) {
        for (let y = Math.ceil(y0 / 46) * 46; y < y1; y += 46) {
          for (let x = 23; x < W; x += 46) b.add(x, y, 1.3, 0.13, 0, K.GRID, false, 0, -1, 0, 0, 0);
        }
      } else if (L === 1) {
        for (let n = 0; n < few(cast.motes); n++) b.add(between(0, W), between(y0, y1), between(0.9, 1.6), between(0.1, 0.25), 0, K.MOTE, false, 0, -1, 0, 0, 0);
      }
      return b.done(y0, y1);
    }

    // THE BARK of the trunks standing at this depth, continuous down the
    // page: the bark's tile repeated, thinned to the trunk's width; moss on
    // it in the darker houses.
    lay.trunks.forEach((t) => {
      if (t.L !== L || !SHAPES.bark) return;
      const s = t.w / 1000, bh = 4000 * s;
      const keep = Math.min(1, (t.w * t.w) / (287 * (L === 2 ? BARK_NEAR : BARK_FAR)));
      const flat = SHAPES.bark.pts;
      // ITS CROWN, where it parts into limbs under the canopy: the trunk's
      // body thins out above it as the limbs take over (2026-12-10).
      const crown = CANOPY * (L === 2 ? 0.92 : 0.84), top = crown - 70;
      const body = (y) => (y >= crown ? 1 : y <= top ? 0 : (y - top) / 70);
      for (let rep = Math.floor(y0 / bh); rep * bh < y1; rep++) {
        for (let j = 0; j < flat.length; j += 3) {
          const py = rep * bh + flat[j + 1] * s;
          if (py < y0 || py >= y1 || random() > keep * body(py)) continue;
          const w = flat[j + 2] / 9;
          b.add(t.x - t.w / 2 + flat[j] * s, py, (L === 2 ? 1.45 : 1.1) * (0.8 + 0.4 * w), (L === 2 ? 0.5 : 0.24) * (0.45 + 0.55 * w),
            C.BARK, K.BARK, false, 0, -1, 0, 0, 0);
        }
      }
      // ITS OUTLINE AND ITS FURROWS, so it reads as a trunk and not as a
      // column of dust: both its sides as a line of specks wandering a
      // pixel or two, and furrows running down it, broken into plates, lit
      // from the left — each a function of where it is down the page, so a
      // trunk goes on unbroken from one tile into the next.
      const near = L === 2;
      const step = near ? 2.6 : 3.6;
      const side = (y, o) => 1.7 * Math.sin(y * 0.013 + t.x * 0.1 + o) + 0.9 * Math.sin(y * 0.047 + o * 3);
      for (let y = Math.ceil(y0 / step) * step; y < y1; y += step) {
        const k = body(y);
        if (k <= 0) continue;
        for (let o = -1; o <= 1; o += 2) {
          b.add(t.x + o * t.w / 2 + side(y, o), y, near ? 1.35 : 1.05, (near ? 0.42 : 0.2) * (o < 0 ? 1 : 0.7) * k, C.BARK, K.BARK, false, 0, -1, 0, 0, 0);
        }
      }
      const furrows = Math.max(2, Math.round(t.w / (near ? 15 : 20)));
      const fs = near ? 3.2 : 4.4;
      for (let j = 0; j < furrows; j++) {
        const u0 = (j + 0.5) / furrows;
        const lit = 0.5 + 0.5 * Math.max(0, Math.cos((u0 - 0.3) * 2.6));
        for (let y = Math.ceil(y0 / fs) * fs; y < y1; y += fs) {
          if (body(y) < 0.5) continue;
          if (Math.sin(y * 0.011 + j * 2.3) + 0.6 * Math.sin(y * 0.037 + j * 5.1) < -0.55) continue;   // between two plates
          const u = u0 + 0.045 * Math.sin(y * 0.019 + j * 1.7) + 0.025 * Math.sin(y * 0.071 + j);
          b.add(t.x - t.w / 2 + t.w * clamp(u, 0.04, 0.96), y, near ? 1.15 : 0.95, (near ? 0.3 : 0.15) * lit, C.BARK, K.BARK, false, 0, -1, 0, 0, 0);
        }
      }
      // ITS LIMBS, out of the crown and up into the leaves — two or three,
      // each as wide as a third of the trunk where it parts.
      if (y0 < crown) {
        const nl = near ? 3 : 2;
        for (let j = 0; j < nl; j++) {
          const at = j - (nl - 1) / 2;
          const bx = t.x + at * t.w * 0.3;
          const tx = clamp(bx + at * t.w * between(0.8, 1.5) + between(-0.2, 0.2) * t.w, 4, W - 4);
          limb(b, bx, crown + 24, tx, between(-10, CANOPY * 0.22), t.w * (nl === 3 ? 0.42 : 0.5), near, z);
        }
      }
      if (L === 2) {
        for (let n = 0; n < few(cast.mossBark); n++) {
          const side = random() < 0.5 ? -1 : 1;
          mossPatch(b, t.x + side * t.w * between(0.25, 0.48), anyY(), t.w * 0.18, between(16, 40) * z, z);
        }
      }
    });

    if (L === 0) {
      canopy(b, sc, 0, y0, y1);
      // THE MOTES — in the shafts of light where there are shafts (each a
      // band leaning down the whole page), and about the room.
      for (let n = 0; n < few(cast.motes); n++) {
        const y = between(y0, y1);
        let x, a;
        if (lay.shafts.length && random() < 0.75) {
          const sh = lay.shafts[Math.floor(random() * lay.shafts.length)];
          const off = (random() + random() - 1);
          const span = W + 400;
          x = ((sh.x0 + sh.lean * y + off * sh.wide * 0.5) % span + span) % span - 200;
          a = 0.12 + 0.42 * (1 - Math.abs(off));
        } else {
          x = between(0, W);
          a = between(0.06, 0.2);
        }
        b.add(x, y, between(0.9, 1.9), a, C.LIGHT, K.MOTE, false, 0, -1, 0, 0, 0);
      }
    } else if (L === 1) {
      canopy(b, sc, 1, y0, y1);
      // BOUGHS FROM THE WINDOW'S EDGE where no tree stands on that side,
      // with vines let down from them; FIREFLIES drifting in the air.
      const treeSide = (left) => lay.trunks.some((t) => t.L === 2 && (t.x < W / 2) === left);
      for (let n = 0; n < few(cast.edge); n++) {
        const left = random() < 0.5;
        if (treeSide(left) && random() < 0.7) continue;
        const along = bough(b, left ? -6 : W + 6, anyY(), left ? 1 : -1, lay.wide ? between(0.35, 0.8) * lay.m : between(40, 90), z, sc);
        hangFrom(b, along, z, sc, 1 + Math.floor(random() * 2));
      }
      for (let n = 0; n < few(cast.flies); n++) {
        const left = random() < 0.5;
        firefly(b, random() < 0.82 ? inMargin(lay, left) : between(0, W), anyY());
      }
      // LEAVES FALLING of themselves, in the margins, each its whole fall
      // inside this stretch of the page.
      for (let n = 0; n < few(cast.falls); n++) {
        const dist = between(260, 520) * z;
        const fy = between(Math.max(y0, CANOPY * 0.3), Math.max(Math.max(y0, CANOPY * 0.3) + 1, y1 + 90 - dist));
        fallingLeaf(b, random() < 0.85 ? inMargin(lay, random() < 0.5, 20) : between(0, W), fy, dist, z, random() < 0.3 ? C.FERN : C.LEAF);
      }
    } else {
      // NEAR: what grows on the trunks — boughs with vines, moss, leaves and
      // flowers; lianas draped from a bough to the window's edge; webs in
      // the forks; butterflies resting.
      const near = lay.trunks.filter((t) => t.L === 2);
      for (let n = 0; n < few(cast.branches); n++) {
        if (!near.length) break;
        const t = near[Math.floor(random() * near.length)];
        const left = t.x < W / 2;
        const toward = left ? 1 : -1;
        const reach = lay.wide ? between(0.35, 0.85) * lay.m : between(40, 90);
        const by = anyY();
        const along = bough(b, t.x + toward * t.w * 0.3, by, toward, reach, z, sc, { thick: between(4, 7) * z, collar: clamp(t.w * 0.26, 8, 30) });
        hangFrom(b, along, z, sc, 1 + Math.floor(random() * 2.5));
        if (along.length && cast.webs && random() < cast.webs) {
          const fork = along[Math.floor(along.length * 0.35)];
          const r = between(28, 52) * z;
          web(b, t.x + toward * (t.w * 0.5 + r * 1.1), by + r * 1.25, r, [[t.x + toward * t.w * 0.45, by + r * 2.6], fork]);
        }
        if (along.length && cast.lianas && random() < cast.lianas) {
          const end = along[along.length - 1];
          liana(b, end[0], end[1], left ? -4 : W + 4, end[1] + between(-60, 120) * z, z);
        }
        if (along.length && cast.butterflies && random() < cast.butterflies) {
          const at = along[Math.floor(along.length * between(0.5, 0.95))];
          butterfly(b, at[0], at[1] - 10 * z, z);
        }
      }
    }
    return b.done(y0, y1);
  }

  // THE FLOOR at the foot of the page: a meadow and a stream in Strangers,
  // mud and a pond in Prissana, deep mud and black water in PRIN — and what
  // grows on it: ferns, mushrooms, the trees' roots, grass, moss, flowers.
  function buildFloor(sc, top) {
    const b = new Builder();
    const lay = sc.lay, W = lay.W, z = lay.z, cast = sc.cast, fl = cast.floor;
    seedFor(sc.k, 9, 0);
    if (!fl) return b.done(top - 120, top + FLOOR + 60);
    const ground = top + FLOOR * 0.62;
    // THE GROUND: mud, its wet rims glinting under the hand, or soil.
    if (SHAPES.mud) {
      const s = (fl.ground === "deep" ? 0.15 : fl.ground === "mud" ? 0.11 : 0.08) * z;
      const flat = SHAPES.mud.pts;
      for (let x0 = -between(0, 4000 * s); x0 < W; x0 += 4000 * s) {
        const g = b.group(R.DEW);
        for (let j = 0; j < flat.length; j += 3) {
          const w = flat[j + 2];
          const wet = w >= 9 && fl.ground !== "meadow";
          const keep = fl.ground === "meadow" ? 0.35 : 1;
          if (random() > keep) continue;
          b.add(x0 + flat[j] * s, ground - 1000 * s * 0.22 + flat[j + 1] * s, wet ? 1.2 : 1.35,
            wet ? 0.6 : (0.14 + 0.05 * w) * (fl.ground === "meadow" ? 0.7 : 1), wet ? C.WET : C.MUD, K.MUD, false, 0, wet ? g : -1, 0, 0, wet ? 1 : 0);
        }
      }
    }
    // THE WATER, lying in the ground, rippling out from the hand.
    if (SHAPES.water && fl.water) {
      const span = lay.wide ? W * between(0.34, 0.5) : W * 0.6;
      const cx = lay.wide ? W * between(0.36, 0.64) : W * 0.5;
      const s = 0.034 * z * (fl.water === "stream" ? 1 : 1.15);
      const flat = SHAPES.water.pts;
      const g = b.group(R.RIPPLE);
      const wy = ground + 6 * z;
      for (let x0 = cx - span / 2 - between(0, 4000 * s); x0 < cx + span / 2; x0 += 4000 * s) {
        for (let j = 0; j < flat.length; j += 3) {
          const x = x0 + flat[j] * s;
          const off = Math.abs(x - cx) / (span / 2);
          if (off > 1) continue;
          const depth = flat[j + 1] / 750;
          if (depth > Math.sqrt(1 - off * off) * 0.95) continue;       // an oval pool
          const w = flat[j + 2] / 9;
          b.add(x, wy + flat[j + 1] * s, 1.1, (0.18 + 0.32 * w) * (fl.water === "black" ? 0.75 : 1), C.WATER, K.WATER, false, 0, g, 0, 0, 0);
        }
      }
    }
    // THE ROOTS of the trees, out along the ground from their feet.
    lay.trunks.filter((t) => t.L === 2).forEach((t) => {
      for (let j = 0; j < (fl.roots || 1) + 1; j++) {
        const out = j % 2 === 0 ? (t.x < W / 2 ? -1 : 1) : (t.x < W / 2 ? 1 : -1);
        rootOf(b, t.x + out * t.w * 0.2, ground - between(4, 16) * z, out, between(0.05, 0.35), between(160, 300) * z, z);
      }
      if (cast.mossBark) for (let j = 0; j < 3; j++) mossPatch(b, t.x + between(-1, 1) * t.w * 0.6, ground - between(0, 30) * z, t.w * 0.3, 10 * z, z);
    });
    // GRASS, rustling in a wave under the hand.
    if (SHAPES.blade && fl.grass) {
      const n = Math.round(W / (lay.wide ? 9 : 12) * fl.grass);
      let g = -1, gx = -1e9;
      for (let j = 0; j < n; j++) {
        const x = (j + random()) * W / n;
        if (x - gx > 140) { g = b.group(R.RUSTLE); gx = x; }
        const h = between(26, 64) * z;
        stamp(b, SHAPES.blade.pts, x, ground + between(-4, 8), h / 1000, -Math.PI / 2 + between(-0.4, 0.4), 1,
          { size: 1, alpha: 0.3, col: C.FERN, kind: K.BLADE, keep: 0.7, g: g, u: (px, py) => clamp((ground - py) / h, 0, 1) });
      }
    }
    // FERNS, mostly in the margins, shaking under the hand.
    for (let j = 0; j < (lay.wide ? fl.ferns : Math.ceil(fl.ferns * 0.6)); j++) {
      const left = j % 2 === 0;
      const x = random() < 0.8 ? inMargin(lay, left, 0) : between(0, W);
      fern(b, x, ground + between(-2, 6), x < W / 2, z, between(80, 165) * z, 0.4);
    }
    // MUSHROOMS on the ground, at the trees' feet and among the ferns.
    for (let j = 0; j < (lay.wide ? fl.mushrooms : Math.ceil(fl.mushrooms * 0.6)); j++) {
      const near = lay.trunks.filter((t) => t.L === 2);
      const at = near.length && random() < 0.6 ? near[j % near.length].x + between(-1, 1) * 50 * z : inMargin(lay, j % 2 === 1);
      mushrooms(b, at, ground + between(0, 6) * z, 1 + Math.floor(random() * 3), z, sc);
    }
    // FLOWERS, growing out of the ground and nowhere else (2026-12-10 —
    // "make sure that the flowers are on the floor"): in twos and threes,
    // each on its stem down to the soil, among the grass and by the water;
    // and a butterfly settled on one.
    const heads = [];
    const nf = lay.wide ? fl.flowers : Math.ceil(fl.flowers * 0.5);
    for (let j = 0; j < nf;) {
      const cx = random() < 0.75 ? inMargin(lay, j % 2 === 0, 0) : between(0, W);
      const tuft = Math.min(nf - j, 1 + Math.floor(random() * 3));
      for (let q = 0; q < tuft; q++, j++) {
        const h = between(26, 84) * z;
        const fx = cx + (q - (tuft - 1) / 2) * between(12, 22) * z;
        flower(b, fx, ground + between(0, 5) - h, z, h);
        heads.push([fx, ground - h]);
      }
    }
    if (fl.flowers && cast.butterflies && heads.length) {
      const at = heads[Math.floor(random() * heads.length)];
      butterfly(b, at[0], at[1] - 9 * z, z);
    }
    // FIREFLIES, low over the floor.
    for (let j = 0; j < (lay.wide ? fl.flies || 0 : Math.ceil((fl.flies || 0) * 0.6)); j++) {
      firefly(b, random() < 0.7 ? inMargin(lay, j % 2 === 0) : between(0, W), ground - between(30, 170) * z);
    }
    // FALLEN LEAVES, lying.
    if (SHAPES.leaf) {
      for (let j = 0; j < (lay.wide ? 14 : 6); j++) {
        stamp(b, SHAPES.leaf.pts, between(0, W), ground + between(-2, 14) * z, between(10, 16) * z / 1000, between(-0.3, 0.3) + (random() < 0.5 ? 0 : Math.PI), 1,
          { size: 1, alpha: 0.26, col: fl.ground === "meadow" ? C.LEAF : C.MUD, kind: K.LEAF, keep: 0.6 });
      }
    }
    return b.done(top - 160, top + FLOOR + 60);
  }

  function tileAt(sc, L, i) {
    let t = sc.tiles[L].get(i);
    if (!t) { t = fillTile(sc, L, i); sc.tiles[L].set(i, t); }
    return t;
  }

  // Every tile of a scene the window shows at this scroll (its floor too).
  function forVisible(sc, scroll, fn) {
    for (let L = 0; L < 3; L++) {
      const d = LAYERS[L];
      const from = scroll * d - 120, to = scroll * d + height + 120;
      for (let i = Math.max(0, Math.floor(from / TILE)); i <= Math.floor(to / TILE); i++) fn(tileAt(sc, L, i), d);
    }
    if (sc.floor && sc.floor.y1 - scroll > -60 && sc.floor.y0 - scroll < height + 60) fn(sc.floor, 1);
  }

  /** At rest at once: nothing reacting — while unseen. */
  function rest(sc) {
    if (!sc) return;
    const one = (t) => {
      t.groups.forEach((g) => { g.act = 0; g.want = 0; g.eff = 0; g.flap = 0; g.clock = 0; if (g.drops) g.drops.length = 0; });
      t.busy = false;
    };
    sc.tiles.forEach((map) => map.forEach(one));
    if (sc.floor) one(sc.floor);
    sc.settling.clear();
  }

  // ------------------------------------------------------------
  // THE QUIET COMES IN AS THE GATE GOES: on the gate there is no writing to
  // keep clear; once a house is open, over the writing a speck is QUIET of
  // itself.
  let calm = 0;
  // THE QUIET behind the writing, which stops where the writing stops: the
  // floor below the last line stands in the page's own clear room at its
  // foot, at full strength.
  let quietScroll = 0, writingEnd = 1e9;       // the page's y where the writing stops
  let wordsAt = null;              // on a phone, where the words are, read once a frame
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
    if (wordsAt) q *= wordsAt(x, y);
    const below = y + quietScroll - writingEnd;
    if (below > 0) q += (1 - q) * Math.min(1, below / 70);
    return 1 + (q - 1) * calm;
  }

  // ------------------------------------------------------------
  // THE HAND. Its place, and how present it is (eased in and out). It is a
  // light: what is near it is brought up, and nothing is pushed by it.
  const hand = { x: -9999, y: -9999, seen: false, in: 0 };
  let hoverClock = 0;              // runs only while the hand is there
  let flyClock = 0;                // the fireflies' own time: runs only while the page is seen
  // THE AIR'S OWN TIME (2026-12-10 — "i also want some spontaneous
  // movements"): a breeze through the vines, the ferns, the grass and the
  // leaves, leaves falling, a butterfly opening its wings now and then, the
  // water's glints — all of it worked out from this clock, which runs only
  // while the page is seen, so a tab come back to finds everything exactly
  // where it was.
  let airClock = 0, gust = 0.6;
  let frozen = false;              // the tests hold both clocks still
  let lag = 0, lagV = 0;           // what hangs, trailing the scroll

  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  function groupAlpha(g) {
    if (g.type === R.CAP) return 0.7 + 0.3 * g.eff;
    if (g.type === R.BLOOM || g.type === R.FLAP) return 0.8 + 0.2 * Math.min(1, g.act * 1.4);
    return 1;
  }
  // A butterfly opening its wings of itself: every nine to fifteen seconds,
  // for two, a few slow beats.
  function selfFlap(g) {
    const per = 9 + 6 * hash(g.ph * 3.1);
    const cyc = (airClock + g.ph * 2) % per;
    if (cyc > 2.2) return 0;
    return Math.sin(Math.PI * cyc / 2.2) * (0.3 + 0.4 * Math.abs(Math.cos(airClock * 6 + g.ph)));
  }
  // Where a firefly is now, about where it lives.
  const flyX = (g) => g.hx + Math.sin(flyClock * g.f1 + g.p1) * g.r1 + Math.sin(flyClock * g.f2 + g.p2) * g.r2;
  const flyY = (g) => g.hy + Math.cos(flyClock * g.f3 + g.p3) * g.r3 + Math.sin(flyClock * g.f4 + g.p4) * g.r4;

  /** What the hand does to one tile's things this frame. Returns whether
      anything in it is still moving. */
  function stepTile(t, d, scroll, there, dt) {
    let busy = false;
    const dy = scroll * d;
    for (let n = 0; n < t.groups.length; n++) {
      const g = t.groups[n];
      let want = 0;
      if (g.type === R.FALL) { g.act = 0; continue; }
      if (there && hand.in > 0.4) {
        if (g.type === R.FLY) {
          want = Math.hypot(flyX(g) - hand.x, flyY(g) - dy - hand.y) < 48 ? 1 : 0;
        } else {
          const pad = g.type === R.BLOOM || g.type === R.CAP || g.type === R.FLAP ? 70 : 18;
          want = hand.x > g.x0 - pad && hand.x < g.x1 + pad && hand.y > g.y0 - dy - pad && hand.y < g.y1 - dy + pad ? 1 : 0;
        }
        if (want && g.type === R.RIPPLE) {
          // A RING let fall where the hand is on the water, and another
          // each time it has moved on a little or lingered (2026-12-10 —
          // "make the ripples in the water less regular and more like actual
          // water"): each spreads, wobbling, and dies away by itself.
          const hx = hand.x, hy = hand.y + dy;
          const last = g.drops.length ? g.drops[g.drops.length - 1] : null;
          if (!last || Math.hypot(hx - last.x, (hy - last.y) * 2.6) > 22 || last.age > 0.7) {
            g.drops.push({ x: hx, y: hy, age: 0, s: hash(hx * 0.37 + hy * 1.3) * 6.28, k: 0.75 + 0.5 * hash(hx + hy * 7.1) });
            if (g.drops.length > 8) g.drops.shift();
          }
          g.hx = hx; g.hy = hy;
        }
      }
      if (g.type === R.RIPPLE && g.drops.length) {
        for (let q = g.drops.length - 1; q >= 0; q--) {
          g.drops[q].age += dt;
          if (g.drops[q].age > 3.6) g.drops.splice(q, 1);
        }
        busy = true;
      }
      g.want = want;
      if (Math.abs(want - g.act) > 0.002) {
        const rate = R_RATE[g.type][want > g.act ? 0 : 1];
        g.act += (want - g.act) * Math.min(1, dt * rate * 2);
        busy = true;
      } else g.act = want;
      if (g.act > 0.002 && R_LIVES.has(g.type)) { g.clock += dt; busy = true; }
      else if (g.act <= 0.002) g.clock = 0;
      if (g.type === R.FLAP) {
        if (g.act > 0.01) g.flap += dt * (want ? 11 : 6); else g.flap = 0;
        g.eff = g.act * (0.45 + 0.55 * Math.abs(Math.cos(g.flap)));
      } else g.eff = easeOut(g.act);
    }
    t.busy = busy;
    return busy;
  }

  /** What the hand does to a scene this frame — and what it set going that
      has since gone off the window goes on coming to rest there, so nothing
      is found still moving when it is scrolled back to. */
  function stepHand(sc, scroll, dt) {
    let busy = false;
    const there = hand.in > 0.01 && !REDUCE;
    const seen = new Set();
    forVisible(sc, scroll, (t, d) => {
      seen.add(t);
      if (stepTile(t, d, scroll, there, dt)) { busy = true; sc.settling.set(t, d); } else sc.settling.delete(t);
    });
    sc.settling.forEach((d, t) => {
      if (seen.has(t)) return;
      if (stepTile(t, d, scroll, false, dt)) busy = true; else sc.settling.delete(t);
    });
    return busy;
  }

  // ------------------------------------------------------------
  // A SINK: the particles to draw this frame, worked out — on the window,
  // their size, colour and strength, and whether they glow.
  function Sink() { this.n = 0; this.cap = 0; this.grow(4096); }
  Sink.prototype.grow = function (cap) {
    const keep = this.n ? this : null;
    const f = (old) => { const a = new Float32Array(cap); if (old) a.set(old.subarray(0, this.n)); return a; };
    this.x = f(keep && keep.x); this.y = f(keep && keep.y); this.s = f(keep && keep.s);
    this.r = f(keep && keep.r); this.g = f(keep && keep.g); this.b = f(keep && keep.b); this.a = f(keep && keep.a);
    const gl = new Uint8Array(cap);
    if (keep) gl.set(this.glow.subarray(0, this.n));
    this.glow = gl;
    this.cap = cap;
  };
  Sink.prototype.push = function (x, y, s, r, g, b, a, glow) {
    if (this.n === this.cap) this.grow(this.cap * 2);
    const n = this.n++;
    this.x[n] = x; this.y[n] = y; this.s[n] = s; this.r[n] = r; this.g[n] = g; this.b[n] = b; this.a[n] = a; this.glow[n] = glow;
  };

  // Is (x, y) inside a band's outline? (convex; its edges worked out once)
  function edgesOf(poly) {
    if (!poly || poly.length < 3) return null;
    let area = 0;
    poly.forEach((p, n) => { const q = poly[(n + 1) % poly.length]; area += p[0] * q[1] - q[0] * p[1]; });
    const sign = area >= 0 ? 1 : -1;
    return poly.map((p, n) => {
      const q = poly[(n + 1) % poly.length];
      return [p[0], p[1], (q[0] - p[0]) * sign, (q[1] - p[1]) * sign];
    });
  }
  function inside(edges, x, y) {
    for (let n = 0; n < edges.length; n++) {
      const e = edges[n];
      if (e[2] * (y - e[1]) - e[3] * (x - e[0]) < 0) return false;
    }
    return true;
  }

  /** The particles of a scene the window shows at `scroll`, into `sink`:
      each where it stands (a firefly where it has wandered to), moved and
      lit by how the thing it belongs to is answering the hand, and lit by
      the hand's own light. */
  function gather(sc, scroll, sink, o) {
    const ink = sc.ink, hs = sc.house;
    const air = REDUCE ? 0 : 1;
    quietScroll = scroll;
    wordsAt = width < 700 && window.Writing ? (window.Writing.sampler ? window.Writing.sampler() : (x, y) => window.Writing.under(x, y)) : null;
    const lamp = o.hand && hand.in > 0.01 && !REDUCE;
    const floorFade = sc.floor ? clamp((performance.now() - sc.floorBorn) / 700, 0, 1) : 1;
    // THE GROUND, on the window: nothing of the trees goes on under it.
    const ground = sc.floor ? sc.floorTop + FLOOR * 0.62 - scroll : 1e9;
    forVisible(sc, scroll, (t, d) => {
      const dy = scroll * d;
      const onFloor = t === sc.floor;
      const fade = onFloor ? floorFade : 1;
      for (let p = 0; p < t.n; p++) {
        let sx = t.x[p], sy = t.y[p] - dy;
        const sw = t.swing[p];
        if (sw !== 0) { sy += lag * sw; sx += lag * sw * 0.35 * ((p % 7) - 3) / 3; }
        let af = fade, s = t.s[p];
        const gi = t.g[p];
        if (gi >= 0) {
          const g = t.groups[gi];
          const a = g.act, u = t.u[p], c = g.clock;
          switch (g.type) {
            case R.BLOOM: case R.CAP: {
              // A flower stands half open, and opens all the way under the
              // hand; its head nods a little in the air.
              const e = g.type === R.BLOOM ? 0.4 + 0.6 * g.eff : g.eff;
              sx += t.ax[p] * e; sy += t.ay[p] * e;
              if (air && g.type === R.BLOOM) sx += Math.sin(airClock * 0.8 + g.ph) * 1.4 * gust;
              af *= groupAlpha(g);
              // PRIN's glowing caps breathe a little of themselves.
              if (g.type === R.CAP && t.glow[p]) af *= (1 + 1.4 * g.eff) * (1 + air * 0.3 * Math.sin(airClock * 0.8 + g.ph));
              break;
            }
            case R.FLAP: {
              // ...and a butterfly opens its wings now and then of itself.
              const e = Math.max(g.eff, air * selfFlap(g));
              sx += t.ax[p] * e; sy += t.ay[p] * e;
              af *= 0.8 + 0.2 * Math.min(1, Math.max(g.act * 1.4, e));
              break;
            }
            case R.FLY: {
              sx = flyX(g); sy = flyY(g) - dy;
              const blink = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(flyClock * g.bl + g.pb)), 2);
              af *= blink * (1 - 0.95 * a);
              break;
            }
            case R.SHAKE:
              if (a > 0.002) {
                sx += Math.sin(c * 36 + p * 0.9) * g.amp * a * u;
                sy += Math.cos(c * 29 + p * 1.3) * g.amp * 0.4 * a * u;
              }
              if (air) {
                if (t.k[p] === K.FERN) {
                  // a fern nods in the air, its fronds' tips the most
                  const n = Math.sin(airClock * 0.9 + g.ph + u * 0.7) * gust;
                  sx += n * 2.6 * u * u; sy += Math.abs(n) * 0.7 * u * u;
                } else sx += Math.sin(airClock * 2.1 + g.ph + p * 0.37) * 0.7 * gust * u;   // leaves flutter
              }
              break;
            case R.SWAY:
              if (a > 0.002) sx += Math.sin(c * 2.6 - u * 1.4) * g.amp * a * u;
              if (air) sx += Math.sin(airClock * 0.75 + g.ph - u * 1.3) * g.amp * 0.3 * gust * u;    // the breeze
              break;
            case R.RUSTLE:
              if (a > 0.002) sx += Math.sin(c * 5.5 - t.x[p] * 0.035) * 3.2 * a * u;
              if (air) sx += Math.sin(airClock * 1.6 - t.x[p] * 0.02 + g.ph) * 1.5 * gust * u;      // a wave through the grass
              break;
            case R.SHIMMER:
              if (a > 0.002) af *= 1 + a * 3.2 * Math.pow(Math.max(0, Math.sin(c * 6 - u * 9)), 6);
              if (air) sx += Math.sin(airClock * 0.6 + g.ph) * 0.8 * Math.min(1, u) * gust;
              break;
            case R.PULSE:
              if (a > 0.002) {
                const q = (c * 0.55) % 1.3 - 0.15;
                af *= 1 + a * 3 * Math.exp(-Math.pow((u - q) * 7, 2));
              }
              break;
            case R.DEW: case R.TWINKLE:
              if (a > 0.002) {
                const k = Math.pow(Math.max(0, Math.sin(c * 4.2 + hash(p) * 6.28)), 10) * (g.type === R.DEW ? (u > 0 ? 1 : 0.25) : 1);
                af *= 1 + a * 3.5 * k;
                s *= 1 + a * 0.6 * k;
              }
              if (air && g.type === R.TWINKLE) af *= 0.84 + 0.16 * Math.sin(airClock * 1.7 + u * 40);
              break;
            case R.RIPPLE: {
              const x = t.x[p], y = t.y[p];
              // the water never quite still: a slow swell, glints drifting
              if (air) {
                sy += Math.sin(airClock * 1.3 + x * 0.045 + y * 0.21) * 0.45;
                const gl = Math.sin(airClock * 0.9 + x * 0.031 - y * 0.12 + hash(p) * 2.2);
                if (gl > 0.9) af *= 1 + (gl - 0.9) * 8;
              }
              // the rings the hand let fall, each spreading, wobbling out of
              // round, a short train of ripples dying away as it goes
              if (g.drops.length) {
                let w = 0;
                for (let q = 0; q < g.drops.length; q++) {
                  const d = g.drops[q];
                  const ddx = x - d.x, ddy = (y - d.y) * 2.6;
                  let dd = Math.sqrt(ddx * ddx + ddy * ddy);
                  const r = (10 + d.age * 58) * d.k;
                  if (Math.abs(dd - r) > 48) continue;
                  const an = Math.atan2(ddy, ddx);
                  dd += Math.sin(an * 3 + d.s) * 3.4 + Math.sin(an * 5 - d.s * 2) * 1.8 + Math.sin(an * 2 + d.age * 1.7 + d.s) * 2.4;
                  const off = dd - r;
                  w += Math.sin(off * 0.36 - d.age * 1.5) * Math.exp(-d.age * 1.15) * Math.exp(-off * off / 300) * Math.min(1, d.age * 6);
                }
                sy += w * 2.4;
                af *= 1 + Math.max(0, w) * 1.7;
              }
              break;
            }
            case R.FALL: {
              if (!air) { af = 0; break; }
              const cyc = (airClock / g.per + g.off) % 1;
              const fd = Math.min(1, cyc / 0.12, (1 - cyc) / 0.18);
              const an = cyc * g.spin * 6.2832 + g.ph;
              const tum = Math.cos(airClock * g.tum + g.ph);            // turning over as it falls
              const ox = t.x[p] - g.hx, oy = t.y[p] - g.hy;
              const ca = Math.cos(an), sa = Math.sin(an);
              sx = g.hx + Math.sin(cyc * 6.2832 * 1.4 + g.ph) * g.sway + (ox * ca - oy * sa) * (0.25 + 0.75 * Math.abs(tum));
              sy = g.hy + cyc * g.dist + ox * sa + oy * ca - dy;
              af *= fd * (0.6 + 0.4 * Math.abs(tum));
              break;
            }
          }
        }
        if (sy < -30 || sy > height + 30 || sx < -30 || sx > width + 30) continue;
        if (!onFloor && sy > ground - 8) {
          const k = t.k[p];
          if (k !== K.FLY && k !== K.MOTE && k !== K.STAR) {
            af *= 1 - (sy - ground + 8) / 18;
            if (af <= 0) continue;
          }
        }
        if (o.clip && !inside(o.clip, sx, sy)) continue;
        // (the moon stands in the open sky over the column, never quieted)
        let a = t.a[p] * hs.gain * af * o.lit * (t.k[p] === K.MOON ? 1 : quietAt(sx, sy));
        if (lamp) {
          const ddx = sx - hand.x, ddy = sy - hand.y, d2 = ddx * ddx + ddy * ddy;
          if (d2 < LAMP * LAMP) {
            const f = 1 - Math.sqrt(d2) / LAMP;
            const lit = f * f * hand.in;
            a *= 1 + hs.lamp * lit * (t.c[p] === C.WEB ? 2.4 : 1);
            s *= 1 + 0.3 * lit;
          }
        }
        if (a < 0.008 && !o.all) continue;
        if (t.k[p] === K.FLY) fliesSeen++;
        const col = ink[t.c[p]];
        sink.push(sx, sy, s, col[0], col[1], col[2], a > 1 ? 1 : a, t.glow[p]);
      }
    });
  }
  let fliesSeen = 0;

  // ------------------------------------------------------------
  // THE MORPH'S PARTICLES: what was seen of the house being left, and what
  // will be seen of the one arriving, paired near to near (both put in the
  // order of a curve that keeps neighbours together, a Morton order), each
  // carried from the one to the other on a current, as if under water.
  const morphA = new Sink(), morphB = new Sink();
  let pairs = null;
  const MORPH_SPREAD = 0.38;       // how far apart in time the particles set off

  function mortonOrder(sink) {
    const n = sink.n;
    const key = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      let x = clamp(Math.round(sink.x[i] / 20) + 64, 0, 1023), y = clamp(Math.round(sink.y[i] / 20) + 64, 0, 1023);
      let k = 0;
      for (let bit = 0; bit < 10; bit++) k |= ((x >> bit) & 1) << (2 * bit) | ((y >> bit) & 1) << (2 * bit + 1);
      key[i] = k;
    }
    const order = Array.from({ length: n }, (_, i) => i);
    order.sort((p, q) => key[p] - key[q]);
    return order;
  }
  function pairUp(A, B) {
    const oa = mortonOrder(A), ob = mortonOrder(B);
    const n = Math.max(A.n, B.n);
    const ia = new Int32Array(n), ib = new Int32Array(n), delay = new Float32Array(n), turn = new Float32Array(n);
    for (let k = 0; k < n; k++) {
      ia[k] = A.n ? oa[Math.floor(k * A.n / n)] : -1;
      ib[k] = B.n ? ob[Math.floor(k * B.n / n)] : -1;
      const h = Math.sin(k * 12.9898) * 43758.5453;
      delay[k] = (h - Math.floor(h)) * MORPH_SPREAD;
      turn[k] = Math.sin(k * 0.37) * 3.1;
    }
    return { n: n, ia: ia, ib: ib, delay: delay, turn: turn, kA: A.n / Math.max(1, n), kB: B.n / Math.max(1, n) };
  }
  function drawMorph(T, sink) {
    const P = pairs, A = morphA, B = morphB;
    if (!P) return;
    for (let k = 0; k < P.n; k++) {
      let u = clamp((T - P.delay[k]) / (1 - MORPH_SPREAD), 0, 1);
      u = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const a = P.ia[k], b = P.ib[k];
      const wave = Math.sin(Math.PI * u);
      if (a < 0) {
        sink.push(B.x[b], B.y[b] + (1 - u) * 14, B.s[b], B.r[b], B.g[b], B.b[b], B.a[b] * u, B.glow[b]);
        continue;
      }
      if (b < 0) {
        sink.push(A.x[a], A.y[a] + u * 14, A.s[a], A.r[a], A.g[a], A.b[a], A.a[a] * (1 - u), A.glow[a]);
        continue;
      }
      const th = Math.sin(A.x[a] * 0.0047 + A.y[a] * 0.0031) * 2.4 + P.turn[k];
      const x = A.x[a] + (B.x[b] - A.x[a]) * u + Math.cos(th) * wave * 30;
      const y = A.y[a] + (B.y[b] - A.y[a]) * u + Math.sin(th) * wave * 22 + wave * 12;
      const v = 1 - u;
      const alpha = (A.a[a] * P.kA * v + B.a[b] * P.kB * u) * (1 - 0.3 * wave);
      sink.push(x, y, A.s[a] * v + B.s[b] * u, A.r[a] * v + B.r[b] * u, A.g[a] * v + B.g[b] * u, A.b[a] * v + B.b[b] * u,
        alpha, u < 0.5 ? A.glow[a] : B.glow[b]);
    }
  }

  // ------------------------------------------------------------
  // THE DRAWING. Two canvases in a box laid over the whole page; whichever
  // draws is shown (`data-engine` on the box: three or canvas).
  const jungleBox = document.createElement("div");
  jungleBox.className = "lom-jungle-box";
  jungleBox.setAttribute("aria-hidden", "true");
  const canvas = document.createElement("canvas");
  canvas.className = "lom-jungle";
  const glCanvas = document.createElement("canvas");
  glCanvas.className = "lom-jungle lom-jungle-gl";
  glCanvas.hidden = true;
  jungleBox.append(canvas, glCanvas);
  main.before(jungleBox);
  const ink = canvas.getContext("2d");
  const sink = new Sink();
  let gfx = null;                  // three.js, once it has come
  let laidAt = -1;                 // where the canvases were laid on the page

  // ON A PLAIN CANVAS: a speck is a square, a glow a soft sprite; colours
  // cached as strings, a few dozen of them.
  const styles = new Map(), sprites = new Map();
  const keyOf = (r, g, b) => ((r * 31 + 0.5) | 0) << 10 | ((g * 31 + 0.5) | 0) << 5 | ((b * 31 + 0.5) | 0);
  function styleOf(key) {
    let s = styles.get(key);
    if (!s) {
      s = "rgb(" + Math.round(((key >> 10) & 31) / 31 * 255) + "," + Math.round(((key >> 5) & 31) / 31 * 255) + "," + Math.round((key & 31) / 31 * 255) + ")";
      styles.set(key, s);
    }
    return s;
  }
  function spriteOf(key) {
    let c = sprites.get(key);
    if (!c) {
      c = document.createElement("canvas");
      c.width = c.height = 48;
      const g = c.getContext("2d");
      const rgb = styleOf(key).slice(4, -1);
      const f = g.createRadialGradient(24, 24, 0, 24, 24, 24);
      f.addColorStop(0, "rgba(" + rgb + ",0.9)");
      f.addColorStop(0.25, "rgba(" + rgb + ",0.3)");
      f.addColorStop(1, "rgba(" + rgb + ",0)");
      g.fillStyle = f;
      g.fillRect(0, 0, 48, 48);
      sprites.set(key, c);
    }
    return c;
  }
  function draw2d(S, dark) {
    if (!ink) return;
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.globalCompositeOperation = "source-over";
    ink.globalAlpha = 1;
    ink.clearRect(0, 0, width, height);
    let last = -1;
    for (let i = 0; i < S.n; i++) {
      if (S.glow[i]) continue;
      const key = keyOf(S.r[i], S.g[i], S.b[i]);
      if (key !== last) { ink.fillStyle = styleOf(key); last = key; }
      ink.globalAlpha = S.a[i];
      const s = S.s[i];
      ink.fillRect(S.x[i] - s / 2, S.y[i] - s / 2, s, s);
    }
    ink.globalCompositeOperation = dark ? "source-over" : "lighter";
    for (let i = 0; i < S.n; i++) {
      if (!S.glow[i]) continue;
      const key = keyOf(S.r[i], S.g[i], S.b[i]);
      const s = S.s[i] * 7;
      ink.globalAlpha = S.a[i] * 0.6;
      ink.drawImage(spriteOf(key), S.x[i] - s, S.y[i] - s, s * 2, s * 2);
      ink.globalAlpha = S.a[i];
      ink.fillStyle = styleOf(key);
      ink.fillRect(S.x[i] - 0.8, S.y[i] - 0.8, 1.6, 1.6);
    }
  }

  // ON THE GRAPHICS CARD, with three.js: two clouds of points, the specks
  // (laid over what is behind them) and the glows (added to it), their
  // buffers rewritten with what this frame shows.
  const VERT = "attribute float aSize; attribute vec4 aColor; uniform float uRatio; uniform float uGrow; varying vec4 vColor;" +
    "void main(){ vColor = aColor; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);" +
    " gl_PointSize = max(1.0, aSize * uRatio * uGrow); }";
  const FRAG = "varying vec4 vColor; void main(){ gl_FragColor = vec4(vColor.rgb * vColor.a, vColor.a); }";
  const FRAG_GLOW = "varying vec4 vColor; void main(){ vec2 c = gl_PointCoord - 0.5; float r = length(c) * 2.0;" +
    " float f = exp(-r * r * 6.0) * 0.55 + smoothstep(0.16, 0.0, r); gl_FragColor = vec4(vColor.rgb * vColor.a * f, 0.0); }";
  function makeGL(T) {
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: glCanvas, alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true, powerPreference: "low-power" });
    } catch (e) { return null; }
    const gl = renderer.getContext();
    if (!gl) return null;
    renderer.setClearColor(0x000000, 0);
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(0, 1, 0, 1, -10, 10);
    const cloud = (glow) => {
      const geo = new T.BufferGeometry();
      const mat = new T.ShaderMaterial({
        uniforms: { uRatio: { value: 1 }, uGrow: { value: glow ? 14 : 1 } },
        vertexShader: VERT, fragmentShader: glow ? FRAG_GLOW : FRAG,
        transparent: true, depthTest: false, depthWrite: false,
        blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: glow ? T.OneFactor : T.OneMinusSrcAlphaFactor,
      });
      const pts = new T.Points(geo, mat);
      pts.frustumCulled = false;
      scene.add(pts);
      return { geo: geo, mat: mat, cap: 0, pos: null, col: null, size: null };
    };
    const base = cloud(false), glows = cloud(true);
    const room = (c, n) => {
      if (n <= c.cap) return;
      let cap = 1024;
      while (cap < n) cap *= 2;
      c.cap = cap;
      c.pos = new Float32Array(cap * 3); c.col = new Float32Array(cap * 4); c.size = new Float32Array(cap);
      ["position", "aColor", "aSize"].forEach((name, j) => {
        const attr = new T.BufferAttribute([c.pos, c.col, c.size][j], [3, 4, 1][j]);
        attr.setUsage(T.DynamicDrawUsage);
        c.geo.setAttribute(name, attr);
      });
    };
    let compiled = false;
    return {
      size(W, H, r) {
        renderer.setPixelRatio(r);
        renderer.setSize(W, H, false);
        camera.right = W; camera.bottom = H; camera.updateProjectionMatrix();
        base.mat.uniforms.uRatio.value = r; glows.mat.uniforms.uRatio.value = r;
      },
      draw(S, dark) {
        let nb = 0, ng = 0;
        for (let i = 0; i < S.n; i++) if (S.glow[i]) ng++; else nb++;
        room(base, nb); room(glows, ng);
        let jb = 0, jg = 0;
        for (let i = 0; i < S.n; i++) {
          const c = S.glow[i] ? glows : base;
          const j = S.glow[i] ? jg++ : jb++;
          c.pos[j * 3] = S.x[i]; c.pos[j * 3 + 1] = S.y[i]; c.pos[j * 3 + 2] = 0;
          c.col[j * 4] = S.r[i]; c.col[j * 4 + 1] = S.g[i]; c.col[j * 4 + 2] = S.b[i]; c.col[j * 4 + 3] = S.glow[i] ? S.a[i] * (dark ? 0.5 : 1) : S.a[i];
          c.size[j] = S.s[i];
        }
        [[base, nb], [glows, ng]].forEach(([c, n]) => {
          c.geo.setDrawRange(0, n);
          if (!c.cap) return;
          c.geo.attributes.position.needsUpdate = true;
          c.geo.attributes.aColor.needsUpdate = true;
          c.geo.attributes.aSize.needsUpdate = true;
        });
        renderer.render(scene, camera);
        if (!compiled) {
          compiled = true;
          // A shader that would not compile leaves nothing drawn: step aside.
          const programs = renderer.info.programs || [];
          if (programs.some((p) => p.diagnostics && !p.diagnostics.runnable)) return false;
        }
        return true;
      },
      lost: () => gl.isContextLost(),
    };
  }
  function upgrade() {
    if (gfx || !window.THREE || new URLSearchParams(window.location.search).get("gl") === "off") return;
    const made = makeGL(window.THREE);
    if (!made) return;
    gfx = made;
    gfx.size(width, height, ratio);
    jungleBox.dataset.engine = "three";
    need();
  }
  glCanvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    gfx = null;
    jungleBox.dataset.engine = "canvas";
    canvas.hidden = false; glCanvas.hidden = true;
    need();
  });
  glCanvas.addEventListener("webglcontextrestored", () => { upgrade(); });
  function loadThree() {
    jungleBox.dataset.engine = "canvas";
    if (window.THREE) { upgrade(); return; }
    const script = document.createElement("script");
    script.src = THREE_SRC;
    script.async = true;
    script.onload = upgrade;
    document.head.appendChild(script);
  }

  let drawnFrames = 0, signature = 0;
  function render(scroll) {
    const dark = sceneShown() ? sceneShown().house.dark : false;
    // Laid where the page is scrolled now, so it goes with the page.
    if (scroll !== laidAt) {
      laidAt = scroll;
      const t = "translate3d(0," + scroll + "px,0)";
      canvas.style.transform = t;
      glCanvas.style.transform = t;
    }
    let ok = false;
    if (gfx) {
      ok = gfx.draw(sink, dark);
      if (!ok) gfx = null;
    }
    canvas.hidden = ok;
    glCanvas.hidden = !ok;
    if (!ok) draw2d(sink, dark);
    jungleBox.dataset.engine = ok ? "three" : "canvas";
    drawnFrames++;
    let sum = 0;
    for (let i = 0; i < sink.n; i += 7) sum += sink.x[i] * 0.31 + sink.y[i] * 0.17 + sink.a[i];
    signature = Math.round(sum * 100) / 100;
  }
  const sceneShown = () => (on >= 0 ? scenes[KEYS[on]] : null);

  // ------------------------------------------------------------
  function sizeAll() {
    const w = window.innerWidth, h = window.innerHeight;
    ratio = Math.min(w < 700 ? 1.5 : 2, window.devicePixelRatio || 1);
    const same = w === width;
    width = w; height = h;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    glCanvas.style.width = w + "px";
    glCanvas.style.height = h + "px";
    if (gfx) gfx.size(w, h, ratio);
    if (!same || !scenes[KEYS[0]]) {
      KEYS.forEach((key, k) => { scenes[key] = sceneFor(key, k); });
      placeFloor(true);
    }
    if (on < 0 && !gate.hidden) layGate(opening ? openingE() : 0);
    laidAt = -1;
    need();
  }

  // THE FLOOR stands at the foot of the page shown, and moves when the page
  // grows or shrinks (a fragrance opened, a fold).
  function placeFloor(force) {
    if (on < 0 || moving) return;
    const sc = scenes[KEYS[on]];
    if (!sc) return;
    const top = document.documentElement.scrollHeight - FLOOR;
    const foot = document.querySelector(".human-foot") || houses[on];
    writingEnd = foot ? foot.getBoundingClientRect().bottom + (window.scrollY || 0) : 1e9;
    if (!force && Math.abs(sc.floorTop - top) < 24) return;
    const visible = sc.floor && sc.floor.y1 - window.scrollY > 0 && sc.floor.y0 - window.scrollY < height;
    sc.floor = buildFloor(sc, top);
    sc.floorTop = top;
    sc.floorBorn = visible || !sc.floor ? 0 : performance.now();
    need();
  }
  if (window.ResizeObserver) new ResizeObserver(() => placeFloor(false)).observe(main);

  // ============================================================
  // THE FRAME — drawn only when something has changed: the hand, the
  // scroll, a morph, the gate, something still settling.
  // ============================================================
  let frame = 0, lastNow = 0;
  let lastScroll = window.scrollY || 0;
  const lit = [1, 1, 1, 1];        // each band's light on the gate, eased
  function need() {
    if (!frame) frame = requestAnimationFrame(tick);
  }

  function openingE() {
    return clamp01((performance.now() - opening.from) / OPEN_MS);
  }

  function tick(now) {
    frame = 0;
    // A HIDDEN PAGE DRAWS NOTHING AND ITS TIME DOES NOT RUN (the page's
    // frames are kept going by nav.js while it is away): so the fireflies
    // are where they were when it comes back.
    if (document.hidden) { lastNow = 0; return; }
    // WHEN ONLY THE AIR IS MOVING (nothing under the hand, no scroll, no
    // morph) a frame is drawn about thirty times a second, which is smooth
    // for what moves that slowly, and half the work.
    if (airOnly && !handMoved && lastNow && now - lastNow < 31 && (window.scrollY || 0) === lastScroll && !moving && !opening) {
      need();
      return;
    }
    handMoved = false;
    const dt = Math.min(DT_MOST, lastNow ? (now - lastNow) / 1000 : 1 / 60);
    // the time a slow frame really took (a busy machine's 1/5 s), so what
    // trails the scroll settles in the same time however few frames are
    // drawn (2026-12-12); past 0.3 s it is a pause, not a slow frame
    const gone = Math.min(0.3, lastNow ? (now - lastNow) / 1000 : 1 / 60);
    lastNow = now;
    let busy = false;
    if (!REDUCE && !frozen) {
      flyClock += dt;
      airClock += dt;
      // how strong the breeze is now: it rises and falls of itself
      gust = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(airClock * 0.23)) * (0.65 + 0.35 * Math.sin(airClock * 0.091 + 1.7));
    }
    fliesSeen = 0;
    const handWant = hand.seen && !REDUCE ? 1 : 0;
    if (Math.abs(handWant - hand.in) > 0.003) {
      hand.in += (handWant - hand.in) * Math.min(1, dt * 5);
      busy = true;
    } else hand.in = handWant;
    if (hand.seen) hoverClock += dt;

    // THE GATE OPENING.
    let gating = on < 0 && !gate.hidden;
    if (opening) {
      const raw = openingE();
      layGate(ease(raw));
      if (raw > 0.42 && !opening.shown) {
        opening.shown = true;
        page.classList.add("lom-chosen");
        land(opening.k, OPEN_MS * 0.58 + 520);
        gating = true;
      }
      if (raw >= 1) {
        const k = opening.k;
        opening = null;
        gateGone();
        grounds.forEach((ground, n) => { ground.style.clipPath = ""; ground.style.opacity = ""; ground.classList.toggle("is-on", n === k); });
        gating = false;
      }
    }

    // A MORPH from one house to the next.
    let morphT = -1;
    if (moving) {
      const raw = clamp01((now - moving.start) / MORPH_MS);
      placeMorph(raw);
      morphT = raw;
      if (raw >= 1) {
        const to = moving.to;
        moving = null;
        pairs = null;
        page.classList.remove("lom-morphing");
        land(to, 0, true);
        morphT = -1;
        if (queued) { const dir = queued; queued = 0; window.setTimeout(() => step(dir), 40); }
      }
    }

    const wasCalm = calm;
    calm = REDUCE ? (gating ? 0 : 1) : calm + ((gating ? 0 : 1) - calm) * Math.min(1, dt * 1.6);
    if (Math.abs(calm - wasCalm) > 0.0005) busy = true;

    // WHAT HANGS TRAILS A QUICK SCROLL, and settles.
    const y = window.scrollY || 0;
    const v = dt > 0 ? (y - lastScroll) / dt : 0;
    const scrolled = y !== lastScroll;
    lastScroll = y;
    if (frozen) { lag = 0; lagV = 0; }          // held still for a test: nothing moves of itself
    else if (!REDUCE && morphT < 0) {
      const want = clamp(-v * 0.01, -12, 12);
      // the spring stepped through all the time the frame took, in steps
      // of DT_MOST (a slow frame ran it at a fraction of its speed)
      for (let left = Math.max(dt, gone); left > 1e-6; left -= DT_MOST) {
        const h = Math.min(DT_MOST, left);
        lagV += ((want - lag) * 38 - lagV * 8.5) * h;
        lag += lagV * h;
      }
      if (Math.abs(lag) > 0.03 || Math.abs(lagV) > 0.03) busy = true;
      else { lag = 0; lagV = 0; }
    }

    // THE JUNGLE.
    sink.n = 0;
    if (morphT >= 0) {
      drawMorph(morphT, sink);
    } else if (gating && gateShapes) {
      for (let n = 0; n < 4; n++) {
        const want = opening ? (n === opening.k ? 1.15 : 1 - ease(openingE())) : (hover < 0 ? 1 : hover === n ? 1.45 : 0.78);
        if (Math.abs(want - lit[n]) > 0.003) { lit[n] += (want - lit[n]) * Math.min(1, dt * 6); busy = true; }
        const sc = scenes[KEYS[n]];
        if (!sc || lit[n] < 0.02) continue;
        if (stepHand(sc, 0, dt)) busy = true;
        gather(sc, 0, sink, { lit: lit[n], clip: edgesOf(gateShapes[n]), hand: true });
      }
    } else if (on >= 0) {
      const sc = scenes[KEYS[on]];
      if (sc) {
        if (stepHand(sc, y, dt)) busy = true;
        gather(sc, y, sink, { lit: 1, clip: null, hand: true });
        if (sc.floor && sc.floorBorn && performance.now() - sc.floorBorn < 760) busy = true;
      }
    }
    render(y);
    // THE AIR goes on moving while a house (or the gate) is seen: the
    // fireflies, the breeze, the falling leaves.
    const shown = on >= 0 ? scenes[KEYS[on]] : null;
    const airy = !REDUCE && !frozen && (gating || (shown && !shown.cast.grid));
    airOnly = airy && !(busy || opening || moving || scrolled);
    if (busy || opening || moving || scrolled || airy) need();
  }
  let airOnly = false, handMoved = false;

  // NOTHING MOVES WHILE THE PAGE IS AWAY, AND NOTHING WHEN IT COMES BACK:
  // hidden, everything is put at rest at once, unseen, and the clock starts
  // again from nothing.
  document.addEventListener("visibilitychange", () => {
    lastNow = 0;
    if (document.hidden) {
      hand.seen = false; hand.in = 0;
      lag = 0; lagV = 0;
      KEYS.forEach((key) => rest(scenes[key]));
    }
    lastScroll = window.scrollY || 0;
    need();
  });

  // The hand, wherever it is on the window. A finger is a hand for a moment.
  let letGo = 0;
  const handAt = (event) => {
    hand.x = event.clientX; hand.y = event.clientY; hand.seen = true;
    handMoved = true;
    window.clearTimeout(letGo);
    need();
  };
  window.addEventListener("pointermove", (event) => { if (event.pointerType !== "touch") handAt(event); }, { passive: true });
  window.addEventListener("pointerdown", handAt, { passive: true });
  window.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") letGo = window.setTimeout(() => { hand.seen = false; need(); }, 1100);
  }, { passive: true });
  window.addEventListener("pointercancel", () => { hand.seen = false; need(); }, { passive: true });
  document.addEventListener("pointerleave", () => { hand.seen = false; need(); });
  window.addEventListener("blur", () => { hand.seen = false; need(); });
  window.addEventListener("scroll", need, { passive: true });
  window.addEventListener("resize", () => {
    sizeAll();
    if (moving) placeMorph(clamp01((performance.now() - moving.start) / MORPH_MS));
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
  loadThree();
  need();

  // For the tests: where the page stands.
  window.PrinLomros = {
    on: () => (on < 0 ? null : KEYS[on]),
    gated: () => on < 0 && !gate.hidden,
    moving: () => !!(moving || opening),
    choose: (key) => choose(KEYS.indexOf(key)),
    push: (dir) => step(dir),
    morph: (dir) => step(dir),
    // Hold the air's and the fireflies' clocks still (true), or let them run.
    freeze: (still) => { frozen = !!still; need(); return frozen; },
    // What lives in each house's jungle: its particles by kind, over its
    // first two windows of page at every depth (made if not made yet).
    scenes: () => KEYS.map((key) => {
      const sc = scenes[key];
      if (!sc) return null;
      const kinds = {};
      KIND_NAMES.forEach((name) => { kinds[name] = 0; });
      const reactions = new Set();
      const count = (t) => {
        for (let p = 0; p < t.n; p++) kinds[KIND_NAMES[t.k[p]]]++;
        t.groups.forEach((g) => reactions.add(R_NAMES[g.type]));
      };
      for (let L = 0; L < 3; L++) for (let i = 0; i < 2; i++) count(tileAt(sc, L, i));
      const trees = Object.assign({}, kinds);
      count(sc.floor || buildFloor(sc, 4000));
      return { key: key, kinds: kinds, trees: trees, reactions: [...reactions].sort(), trunks: sc.lay.trunks.length, floor: sc.cast.floor ? sc.cast.floor.ground : null };
    }),
    // How the jungle is drawn, how many frames so far, a sum of where what
    // was last drawn stands (the same while nothing moves), and how far each
    // kind of reaction is up in the house shown.
    jungle: () => {
      const acts = {};
      let open = 0;
      const sc = sceneShown();
      const all = (t) => t.groups.forEach((g) => {
        const name = R_NAMES[g.type];
        acts[name] = Math.max(acts[name] || 0, g.act);
        if (g.type !== R.FLY) open = Math.max(open, g.act);
      });
      if (sc) { sc.tiles.forEach((m) => m.forEach(all)); if (sc.floor) all(sc.floor); }
      return { engine: jungleBox.dataset.engine, frames: drawnFrames, drawn: sink.n, still: signature, hand: hand.seen,
        open: open, acts: acts, flyClock: flyClock, airClock: airClock, flies: fliesSeen };
    },
    // Where every particle of the house shown stands now, faint or not, as
    // one sum (the same as long as nothing has moved, whatever the light).
    placed: () => {
      const sc = sceneShown();
      if (!sc) return 0;
      const keep = fliesSeen, t = new Sink();
      gather(sc, window.scrollY || 0, t, { hand: true, lit: 1, all: true });
      fliesSeen = keep;
      let at = 0;
      for (let i = 0; i < t.n; i++) at += t.x[i] * 0.31 + t.y[i] * 0.17;
      return Math.round(at * 100) / 100;
    },
    // Where on the window the first thing of a kind of reaction stands, in
    // the house shown (for the tests to put the hand on it).
    where: (name) => {
      const sc = sceneShown();
      const type = R_NAMES.indexOf(name);
      if (!sc || type < 1) return null;
      const y = window.scrollY || 0;
      let found = null;
      const look = (t, d) => t.groups.forEach((g) => {
        if (found || g.type !== type) return;
        const cx = g.type === R.FLY ? flyX(g) : (g.x0 + g.x1) / 2;
        const cy = (g.type === R.FLY ? flyY(g) : (g.y0 + g.y1) / 2) - y * d;
        if (cx > 20 && cx < width - 20 && cy > 20 && cy < height - 20) found = { x: cx, y: cy };
      });
      forVisible(sc, y, look);
      return found;
    },
    // Where PRIN's moon stands and where every tree stands, across the window.
    moon: () => {
      const sc = scenes.prin;
      return sc ? { at: moonOf(sc.lay), trunks: sc.lay.trunks.map((t) => ({ x: t.x, w: t.w, near: t.L === 2 })), W: sc.lay.W } : null;
    },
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
