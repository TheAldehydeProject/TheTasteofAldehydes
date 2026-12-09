// ============================================================
// THE HOUSE SHAPE — the behaviour every house page shares
//
// Pineward, ADAR and Almost Human each carry their own copy of this,
// because each of those pages was built on its own and the copy was
// the honest price of keeping page scripts standalone. By the fourth
// house it was not: Ataraxia, Grande Parfums and Les Abstraits arrived
// together, and three more copies of the same two hundred lines would
// have been four to fix every time one of them was wrong.
//
// SO THIS IS THE SHAPE WITHOUT THE GROUND. What it does:
//
//   THE PARTS      Each fragrance is a real <details>. This gives it a
//                  measured open and close so the page does not jump
//                  under what is being read, and brings each one up as
//                  it is reached.
//   THE RANK       The scale down the side: the fill is how far down
//                  the page you are, the ticks are how many fragrances
//                  you have been past. Two readings, said separately,
//                  the same as the three older houses.
//   THE PICTURES   A photograph that is not there yet is taken off the
//                  page, so the hatched placeholder shows instead of a
//                  broken-image mark.
//
// WHAT IT DOES NOT DO is draw anything. A house's ground is its own
// script and its own canvas — Ataraxia has ataraxia.js and the other
// two have nothing yet — and the two never speak to each other. They
// simply stand on the same page.
//
// IT USES THE `human-` CLASS NAMES. They were written for Almost Human
// and are the house shape's names now: `.human-page`, `.human-part`,
// `.human-body`, `.human-rank` and the rest. Renaming them would touch
// three working pages and their tests to no end; the prefix is where
// they were born, not what they mean.
//
// WITHOUT THIS SCRIPT a house page is all of its writing: every part
// is a real <details> that opens, and nothing is hidden.
// ============================================================
(function () {
  const page = document.querySelector(".human-page");
  if (!page) return;
  // EVERY FRAGRANCE ON THE PAGE, and the ones the rank counts. They are the
  // same on every house but one: Prin Lomros' page (2026-12-08) holds four
  // houses side by side and shows one at a time, and lomros.js says which
  // with a `house:volume` event — the rank, the reading and the parts
  // coming up then count that house alone (`adopt`, below).
  const allParts = [...document.querySelectorAll(".human-part")];
  if (!allParts.length) return;
  let parts = allParts;

  const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const RISE_STEP = 90;      // how far apart two parts arrive, in ms
  const OPEN_MS = 760;
  const SHUT_MS = 620;
  const PART_EASE = "cubic-bezier(0.42, 0.02, 0.24, 1)";

  // ============================================================
  // A PHOTOGRAPH THAT IS NOT THERE YET
  //
  // Taken off the page rather than left to fail, so what shows is the
  // hatched placeholder every unfinished plate on this site shows. A
  // broken-image mark reads as a fault rather than as work still to
  // come, and a house should be publishable one photograph at a time.
  // ============================================================
  document.querySelectorAll(".human-part img, .human-hero img").forEach((picture) => {
    picture.addEventListener("error", () => picture.remove());
    // Decoded off the page's own thread, so a page of a thousand pictures
    // arriving as it is scrolled does not stop to decode each (2026-10-11).
    picture.decoding = "async";
    // AND THE ONES THAT HAVE ALREADY FAILED BY NOW. A picture whose
    // file is missing usually errors before this script has run at all,
    // and an `error` listener added afterwards never hears about it —
    // so on a house with no photographs yet every placeholder stayed
    // hidden behind a broken picture. `complete` with no width is a
    // picture the browser has finished with and got nothing from.
    if (picture.complete && !picture.naturalWidth) picture.remove();
  });

  // ============================================================
  // THE RANK — the scale down the side, and the reading
  // ============================================================
  const rank = document.createElement("div");
  rank.className = "human-rank";
  rank.setAttribute("aria-hidden", "true");
  rank.innerHTML =
    '<span class="human-rank-line"><span class="human-rank-fill"></span></span>';
  const ticks = document.createElement("div");
  ticks.className = "human-ticks";
  parts.forEach(() => {
    const tick = document.createElement("span");
    tick.className = "human-tick";
    ticks.appendChild(tick);
  });
  rank.appendChild(ticks);
  page.appendChild(rank);

  const readout = document.createElement("p");
  readout.className = "human-readout";
  readout.innerHTML =
    '<span class="human-readout-no">00</span>' +
    '<span class="human-readout-of"> / ' +
      String(parts.length).padStart(2, "0") + "</span>" +
    '<span class="human-readout-where">Introduction</span>';
  page.appendChild(readout);

  let tickAt = Array.from(ticks.children);
  const rankFill = rank.querySelector(".human-rank-fill");
  const readNo = readout.querySelector(".human-readout-no");
  const readWhere = readout.querySelector(".human-readout-where");

  /** How much of the WINDOW this thing is filling, in pixels. */
  function filling(el) {
    const box = el.getBoundingClientRect();
    return Math.max(0, Math.min(box.bottom, window.innerHeight) - Math.max(box.top, 0));
  }

  const NAMES_IT = 0.45;

  function nameOf(part) {
    const title = part.querySelector(".human-title");
    return title ? title.textContent.trim() : "";
  }

  // A THOUSAND FRAGRANCES (2026-10-11 — the owner expects about that many
  // on the individual fragrances page): where you are is found by halving
  // (`firstWhere`) rather than by measuring every fragrance from the first
  // on every scroll, and only the ticks that change are touched.
  /** The first part `test` is true of, the parts being in page order. */
  function firstWhere(test) {
    let lo = 0, hi = parts.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (test(parts[mid].getBoundingClientRect())) hi = mid; else lo = mid + 1; }
    return lo;
  }
  let said = "", passedTo = -1;
  function reckon() {
    const line = window.innerHeight * 0.34;
    let at = firstWhere((r) => r.top > line) - 1;
    const down = window.scrollY || window.pageYOffset || 0;
    const room = Math.max(0,
      document.documentElement.scrollHeight - window.innerHeight);
    // AT THE FOOT OF THE PAGE, EVERYTHING HAS BEEN PASSED. The last
    // fragrances never reach a line a third of the way down the window,
    // because the page runs out before they can. All three older houses
    // had that fault and all three have this rule.
    if (room > 0 && down >= room - 2) at = parts.length - 1;
    for (let n = Math.min(at, passedTo) + 1; n <= Math.max(at, passedTo); n++) {
      if (tickAt[n]) tickAt[n].classList.toggle("passed", n <= at);
    }
    passedTo = at;

    if (rankFill) {
      const filled = room > 0 ? Math.max(0, Math.min(1, down / room)) : 0;
      rankFill.style.transform = "scaleY(" + filled.toFixed(4) + ")";
    }

    // The one filling most of the window is among those on it.
    let most = 0, biggest = null;
    for (let n = firstWhere((r) => r.bottom > 0); n < parts.length; n++) {
      if (parts[n].getBoundingClientRect().top >= window.innerHeight) break;
      const got = filling(parts[n]);
      if (got > most) { most = got; biggest = parts[n]; }
    }
    // WHAT YOU ARE LOOKING AT. An open fragrance filling enough of the
    // window names itself; otherwise the answer is the introduction
    // until you have passed the first fragrance, and the house after
    // that. Asked of the COUNT rather than of what is filling the
    // window, because a short house still has its introduction on
    // screen at the foot of the page.
    const names = biggest && biggest.open && most >= window.innerHeight * NAMES_IT;
    const where = names ? nameOf(biggest) : (at < 0 ? "Introduction" : "The house");
    const now = String(at + 1) + "|" + where;
    if (now === said) return;
    said = now;
    readNo.textContent = String(Math.max(0, at + 1)).padStart(2, "0");
    readWhere.textContent = where;
  }

  // ============================================================
  // ONE HOUSE OF SEVERAL — what lomros.js says when a house of Prin Lomros'
  // page is the one shown (`detail.root`, its <section>; none while the
  // page is choosing). The ticks are made again for its fragrances, the
  // reading counts them, and those in the window come up.
  // ============================================================
  let lookAgain = () => {};
  function adopt(list) {
    parts = list;
    ticks.textContent = "";
    parts.forEach(() => {
      const tick = document.createElement("span");
      tick.className = "human-tick";
      ticks.appendChild(tick);
    });
    tickAt = Array.from(ticks.children);
    readout.querySelector(".human-readout-of").textContent =
      " / " + String(parts.length).padStart(2, "0");
    said = "";
    passedTo = -1;
    reckon();
    lookAgain();
  }
  document.addEventListener("house:volume", (event) => {
    const root = event.detail && event.detail.root;
    adopt(root ? [...root.querySelectorAll(".human-part")] : []);
  });

  // ============================================================
  // THE PARTS — coming up as they are reached, and opening on a
  // measured height so the page does not jump under what is being
  // read. The owner's words for it, on the first house: "smooth and
  // gradual, not so sudden".
  // ============================================================
  if (!REDUCE_MOTION && "IntersectionObserver" in window) {
    // PUT ON BEFORE ANYTHING IS WATCHED, because this is the class that
    // holds the parts back. Nothing is hidden until the script says it
    // is watching, so a blocked script leaves every one of them on the
    // page — and putting it on late would show them and then take them
    // away again.
    page.classList.add("human-ready");
    let due = 0;
    const watcher = new IntersectionObserver(
      (seen) => {
        const now = performance.now();
        if (now > due) due = now;
        seen.forEach((one) => {
          if (!one.isIntersecting) return;
          const wait = Math.max(0, due - now);
          due += RISE_STEP;
          setTimeout(() => one.target.classList.add("arrived"), wait);
          watcher.unobserve(one.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    // THE PARTS THEMSELVES are found in view by halving, a scroll at a time
    // (2026-10-11): watched by the browser one by one, a thousand of them
    // were a thousand intersections worked out every frame of a scroll.
    // A part comes up once at least a twelfth of it is in the window, above
    // its foot's last twelfth — as the watcher had it.
    const up = new Set();
    let looking = 0;
    const arriveInView = () => {
      looking = 0;
      if (up.size === allParts.length) return;
      const h = window.innerHeight, now = performance.now();
      if (now > due) due = now;
      for (let n = firstWhere((r) => r.bottom > 0); n < parts.length; n++) {
        const part = parts[n], r = part.getBoundingClientRect();
        if (r.top >= h * 0.92) break;
        if (up.has(part)) continue;
        const need = r.height * 0.08;
        if (r.bottom < need || r.top > h * 0.92 - need) continue;
        up.add(part);
        const wait = Math.max(0, due - now);
        due += RISE_STEP;
        setTimeout(() => part.classList.add("arrived"), wait);
      }
    };
    const lookSoon = () => { if (!looking) looking = requestAnimationFrame(arriveInView); };
    lookAgain = lookSoon;
    window.addEventListener("scroll", lookSoon, { passive: true });
    window.addEventListener("resize", lookSoon);
    window.addEventListener("load", lookSoon);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(lookSoon);
    lookSoon();
    document.querySelectorAll(".human-intro").forEach((one) => {
      one.classList.add("human-rises");
      watcher.observe(one);
    });
  } else {
    allParts.forEach((part) => part.classList.add("arrived"));
  }

  allParts.forEach((part) => measured(part, part.querySelector(".human-body"), part.querySelector(".human-cue")));
  // A FOLD — <details class="human-fold">, a dropdown in a house's writing
  // (2026-10-10, Om Parfums: "make the following a collapse-able text that
  // if you click it, then you reveal it", with "a sub-drop down window"
  // inside it). It opens and shuts on a measured height exactly as a part
  // does, a fold inside a fold too; without this script it is a plain
  // dropdown.
  document.querySelectorAll(".human-fold").forEach((fold) =>
    measured(fold, fold.querySelector(":scope > .human-fold-text"), null));

  function measured(part, body, cue) {
    const summary = part.querySelector(":scope > summary");
    if (!body || !summary) return;
    let moving = false;
    let pending = false;

    const say = () => { if (cue) cue.textContent = part.open ? "Close" : "Open"; };
    part.addEventListener("toggle", say);

    // Read off the stylesheet rather than written here, so the two
    // cannot disagree: the padding has to travel with the height, or
    // the last frame of closing is an empty box that then disappears.
    // Read the first time the part opens or shuts, not as the page opens:
    // read of a thousand shut parts (2026-10-11), it held the page up for
    // half a second — the browser has to work out the style of writing it
    // is not showing, one part at a time.
    let padTop = null, padBottom = null;
    const pads = () => {
      if (padTop !== null) return;
      const cs = getComputedStyle(body);
      padTop = cs.paddingTop;
      padBottom = cs.paddingBottom;
    };

    const settle = () => {
      body.style.transition = "";
      body.style.height = "";
      body.style.opacity = "";
      body.style.transform = "";
      body.style.overflow = "";
      body.style.paddingTop = "";
      body.style.paddingBottom = "";
      moving = false;
    };

    const drain = () => {
      if (!pending) return;
      pending = false;
      act();
    };

    function act() {
      moving = true;

      if (!part.open) {
        // Opened at once, because its contents have to be on the page
        // to be measured, and then run from nothing to the height they
        // want.
        part.open = true;
        pads();
        const to = body.scrollHeight;
        body.style.overflow = "hidden";
        body.style.height = "0px";
        body.style.paddingTop = "0px";
        body.style.paddingBottom = "0px";
        body.style.opacity = "0";
        body.style.transform = "translateY(8px)";
        requestAnimationFrame(() => {
          body.style.transition =
            "height " + OPEN_MS + "ms " + PART_EASE + ", " +
            "opacity " + Math.round(OPEN_MS * 0.7) + "ms " + PART_EASE + " " +
              Math.round(OPEN_MS * 0.3) + "ms, " +
            "transform " + Math.round(OPEN_MS * 0.8) + "ms " + PART_EASE + " " +
              Math.round(OPEN_MS * 0.25) + "ms, " +
            "padding " + OPEN_MS + "ms " + PART_EASE;
          body.style.height = to + "px";
          body.style.paddingTop = padTop;
          body.style.paddingBottom = padBottom;
          body.style.opacity = "1";
          body.style.transform = "none";
        });
        window.setTimeout(() => { settle(); reckon(); drain(); }, OPEN_MS + 60);
        return;
      }

      // Closing, the writing goes first and the box follows it down —
      // shut the element first and the browser takes the contents off
      // the page in that frame, which is the cut this exists to avoid.
      pads();
      const from = body.getBoundingClientRect().height;
      body.style.overflow = "hidden";
      body.style.height = from + "px";
      body.style.paddingTop = padTop;
      body.style.paddingBottom = padBottom;
      body.style.opacity = "1";
      requestAnimationFrame(() => {
        body.style.transition =
          "height " + SHUT_MS + "ms " + PART_EASE + ", " +
          "opacity " + Math.round(SHUT_MS * 0.55) + "ms " + PART_EASE + ", " +
          "transform " + Math.round(SHUT_MS * 0.6) + "ms " + PART_EASE + ", " +
          "padding " + SHUT_MS + "ms " + PART_EASE;
        body.style.height = "0px";
        body.style.paddingTop = "0px";
        body.style.paddingBottom = "0px";
        body.style.opacity = "0";
        body.style.transform = "translateY(6px)";
      });
      window.setTimeout(() => {
        part.open = false;
        settle();
        say();
        reckon();
        drain();
      }, SHUT_MS + 40);
    }

    summary.addEventListener("click", (event) => {
      if (REDUCE_MOTION) return;
      event.preventDefault();
      // A click that lands while the box is still moving is REMEMBERED,
      // not dropped — and only one is kept, so hammering the summary
      // does at most one more thing rather than queueing up a pile.
      if (moving) { pending = true; return; }
      act();
    });
  }

  // ============================================================
  // A SPOILER — <details class="human-spoiler">, the owner's for Spinal
  // Fluid: "a dropdown paragraph with the button saying 'spoiler
  // alert'. And even when you click it, the paragraph should be blurry,
  // covered with the words 'are you sure?', which if you click yes,
  // then it will unblur it, and if you click no, then it will collapse
  // it". Every time it is opened it asks again. Without this script it
  // is a plain dropdown that opens onto the paragraphs.
  // ============================================================
  document.querySelectorAll(".human-spoiler").forEach((spoiler) => {
    const text = spoiler.querySelector(".human-spoiler-text");
    const ask = spoiler.querySelector(".human-spoiler-ask");
    if (!text || !ask) return;
    spoiler.classList.add("is-asking");
    const hide = () => {
      spoiler.classList.remove("is-sure");
      ask.hidden = false;
      text.setAttribute("aria-hidden", "true");
      text.inert = true;
    };
    hide();
    spoiler.addEventListener("toggle", () => { if (spoiler.open) hide(); });
    ask.addEventListener("click", (event) => {
      const answer = event.target.closest("button");
      if (!answer) return;
      if (answer.dataset.answer === "yes") {
        spoiler.classList.add("is-sure");
        ask.hidden = true;
        text.removeAttribute("aria-hidden");
        text.inert = false;
      } else {
        spoiler.open = false;
        spoiler.querySelector("summary").focus();
      }
    });
  });

  // ============================================================
  // THE VIEWER — a picture in the writing made bigger when it is pressed
  // (2026-12-09, Prin Lomros: the Hayra, and Eshu — "allow it to be made
  // bigger if you click on it"). A row of them is a <div class="human-
  // gallery">, each an <a class="human-gallery-open"> round its small
  // picture, its href the large one, its credit in the figcaption beside
  // it. Pressed, the picture grows out of where it stood to the middle of
  // the window over a dark veil, its credit under it, an arrow either side
  // through the rest of its row; Escape, the close or the veil put it
  // back where it came from. Without this script the link opens the large
  // picture on its own. A key or a swipe while it is open goes to it and
  // to nothing behind it (Prin Lomros' page has its own keys and swipes).
  // ============================================================
  const shots = Array.from(document.querySelectorAll(".human-gallery-open"));
  if (shots.length) {
    const box = document.createElement("div");
    box.className = "house-viewer dark-surface";
    box.hidden = true;
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Picture");
    box.innerHTML =
      '<div class="house-viewer-veil"></div>' +
      '<figure class="house-viewer-figure"><img alt=""><figcaption>' +
      '<span class="house-viewer-count"></span><span class="house-viewer-credit"></span>' +
      '</figcaption></figure>' +
      '<button class="house-viewer-step house-viewer-prev" type="button" aria-label="The picture before">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5"/></svg></button>' +
      '<button class="house-viewer-step house-viewer-next" type="button" aria-label="The next picture">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>' +
      '<button class="house-viewer-close" type="button" aria-label="Close the picture">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
    document.body.appendChild(box);
    const img = box.querySelector("img");
    const figure = box.querySelector(".house-viewer-figure");
    const count = box.querySelector(".house-viewer-count");
    const credit = box.querySelector(".house-viewer-credit");
    const GROW_MS = REDUCE_MOTION ? 0 : 420;
    let row = [];
    let at = 0;
    let from = null;          // the link it was opened from, to go back to
    let shutting = 0;

    const rowOf = (a) => Array.from((a.closest(".human-gallery") || document).querySelectorAll(".human-gallery-open"));

    // From the small picture's box to where the large one stands: a scale
    // and a move laid on the figure, then taken off over GROW_MS.
    function grow(a, back) {
      if (!GROW_MS || !a) return;
      const small = (a.querySelector("img") || a).getBoundingClientRect();
      const big = img.getBoundingClientRect();
      if (!big.width || !small.width) return;
      const k = small.width / big.width;
      const dx = small.left + small.width / 2 - (big.left + big.width / 2);
      const dy = small.top + small.height / 2 - (big.top + big.height / 2);
      const there = "translate(" + dx + "px," + dy + "px) scale(" + k + ")";
      img.animate(back ? [{ transform: "none" }, { transform: there }] : [{ transform: there }, { transform: "none" }],
        { duration: GROW_MS, easing: "cubic-bezier(.22,.7,.2,1)", fill: back ? "forwards" : "none" });
    }

    // As large as the window lets it, a small picture made up to GROW_MOST
    // times its own size and no more, so it is bigger without going soft.
    const GROW_MOST = 2.4;
    let natural = [0, 0];
    function fit() {
      const [nw, nh] = natural;
      if (!nw) return;
      const phone = innerWidth <= 700;
      const aw = Math.min(innerWidth * (phone ? 0.94 : 0.86), 1400);
      const ah = innerHeight - (phone ? 190 : 150);
      const k = Math.min(aw / nw, ah / nh, GROW_MOST);
      img.style.width = Math.round(nw * k) + "px";
      img.style.height = Math.round(nh * k) + "px";
    }
    window.addEventListener("resize", () => { if (!box.hidden) fit(); });

    function show(i, a) {
      at = (i + row.length) % row.length;
      const n = at;
      const link = row[at];
      const want = link.getAttribute("href");
      const pre = new Image();
      const put = () => {
        if (n !== at || box.hidden) return;
        const small = link.querySelector("img");
        natural = [pre.naturalWidth, pre.naturalHeight];
        img.src = want;
        img.alt = small ? small.alt : "";
        const cap = link.closest("figure") && link.closest("figure").querySelector("figcaption");
        credit.innerHTML = cap ? cap.innerHTML : "";
        count.textContent = row.length > 1 ? String(at + 1).padStart(2, "0") + " / " + String(row.length).padStart(2, "0") : "";
        fit();
        if (a) grow(a, false);
        else if (GROW_MS) figure.animate([{ opacity: 0.2, transform: "scale(0.985)" }, { opacity: 1, transform: "none" }], { duration: 300, easing: "ease-out" });
      };
      box.classList.toggle("is-single", row.length < 2);
      pre.onload = put;
      pre.onerror = put;
      pre.src = want;
      if (pre.complete && pre.naturalWidth) { pre.onload = null; put(); }
    }

    function open(a) {
      clearTimeout(shutting);
      img.getAnimations().forEach((x) => x.cancel());
      from = a;
      row = rowOf(a);
      box.hidden = false;
      document.documentElement.classList.add("viewer-open");
      show(row.indexOf(a), a);
      requestAnimationFrame(() => box.classList.add("is-open"));
      box.querySelector(".house-viewer-close").focus({ preventScroll: true });
    }

    function shut() {
      if (box.hidden || !box.classList.contains("is-open")) return;
      box.classList.remove("is-open");
      grow(row[at], true);
      document.documentElement.classList.remove("viewer-open");
      const back = row[at] || from;
      shutting = setTimeout(() => {
        box.hidden = true;
        img.getAnimations().forEach((x) => x.cancel());
        img.removeAttribute("src");
      }, GROW_MS + 60);
      if (back) back.focus({ preventScroll: true });
    }

    shots.forEach((a) => a.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button) return;
      event.preventDefault();
      open(a);
    }));
    box.querySelector(".house-viewer-veil").addEventListener("click", shut);
    box.querySelector(".house-viewer-close").addEventListener("click", shut);
    box.querySelector(".house-viewer-prev").addEventListener("click", () => show(at - 1));
    box.querySelector(".house-viewer-next").addEventListener("click", () => show(at + 1));
    window.addEventListener("keydown", (event) => {
      if (box.hidden || !box.classList.contains("is-open")) return;
      if (event.key === "Escape") shut();
      else if (event.key === "ArrowLeft" && row.length > 1) show(at - 1);
      else if (event.key === "ArrowRight" && row.length > 1) show(at + 1);
      else if (event.key === "Tab") {
        const keys = Array.from(box.querySelectorAll("button, a[href]")).filter((b) => b.offsetParent);
        const i = keys.indexOf(document.activeElement);
        if (event.shiftKey && i <= 0) { event.preventDefault(); keys[keys.length - 1].focus(); }
        else if (!event.shiftKey && i === keys.length - 1) { event.preventDefault(); keys[0].focus(); }
        return;
      } else return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }, true);
    // A swipe on it steps through the row and never reaches the page.
    let swipeX = null;
    box.addEventListener("touchstart", (event) => { swipeX = event.touches[0].clientX; event.stopPropagation(); }, { passive: true });
    box.addEventListener("touchmove", (event) => { event.stopPropagation(); }, { passive: true });
    box.addEventListener("touchend", (event) => {
      event.stopPropagation();
      if (swipeX === null || row.length < 2) return;
      const dx = event.changedTouches[0].clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 48) show(at + (dx < 0 ? 1 : -1));
    });
    box.addEventListener("wheel", (event) => { event.preventDefault(); event.stopPropagation(); }, { passive: false });
    window.HouseViewer = { open: (i) => open(shots[i] || shots[0]), shut, at: () => (box.hidden ? -1 : at), shown: () => !box.hidden && box.classList.contains("is-open") };
  }

  // A result on the search page links straight at one fragrance, and
  // being shown a closed list with it somewhere inside is not an
  // answer. `SiteSearch` is only on the pages that load it; without it
  // this does nothing and the link still lands on the right part of the
  // page.
  if (window.SiteSearch) window.SiteSearch.openFromHash(".human-part");

  window.addEventListener("resize", reckon);
  window.addEventListener("scroll", reckon, { passive: true });
  reckon();
})();
