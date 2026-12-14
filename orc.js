// ============================================================
// THEORY 4, THE OLFACTORY RESPONSE CURVE — works/theory-04.html (2026-12-11)
//
// What the page does beyond its writing and its diagrams (which are written
// into it by tools/orc/diagrams.py, and stand without this script):
//
//   THE ARITHMETIC (window.ORC) — the axis, the areas, the mean of several
//     curves — kept here once, so the calculator (orc-calculator.js) and the
//     tests measure exactly as the tool that wrote the page's numbers does.
//
//   WHAT EXPLAINS ITSELF — the two templates (the frequency response curve
//     and the Olfactory Response Curve): "add a note to hover anything to
//     explain a feature". Each part of them that can be pointed at is an
//     `.orc-hot` with its `data-explain`; pointed at, focused or tapped, it
//     lights and its explanation is written under the graph. Without the
//     script each still carries a <title>, which a browser shows itself.
//
//   THE PURE TONE (`.orc-drag`) — "you can drag the point and play a pure
//     tone at a fixed intensity". Dragged (or moved with the arrow keys) it
//     goes along the pitch, deeper to the left and brighter to the right;
//     Play the tone sounds it, and it follows the point while it plays.
//     Quiet, and stopped when the page is hidden or another sound starts.
//
//   THE APPENDIX — each small picture opened bigger over the page, arrows
//     through its row, Escape or the veil to put it away. Without the
//     script the link opens the picture.
// ============================================================
(function () {
  // ----------------------------------------------------------------
  // THE ARITHMETIC — the same as tools/orc/diagrams.py's.
  // ----------------------------------------------------------------
  const MAX = 8192;
  const PMAX = Math.cbrt(MAX);           // the drawn half-width, in cube-root units
  const N = 561;                         // samples across, -8192 to 8192
  const P_STEP = (2 * PMAX) / (N - 1);
  const ZERO = 0.5;                      // AI% under which a curve is nothing there
  const REGIONS = [
    { key: "total-bright", name: "Total bright", a: 32, b: 8192 },
    { key: "total-dark", name: "Total dark", a: -8192, b: -32 },
    { key: "total-mid", name: "Total intermediate", a: -256, b: 256 },
    { key: "abs-dark", name: "Absolute dark", a: -8192, b: -256 },
    { key: "abs-mid", name: "Absolute intermediate", a: -32, b: 32 },
    { key: "abs-bright", name: "Absolute bright", a: 256, b: 8192 },
    { key: "dark-mid", name: "Dark-intermediate overlap", a: -256, b: -32 },
    { key: "bright-mid", name: "Bright-intermediate overlap", a: 32, b: 256 },
  ];
  const uOf = (bd) => Math.sign(bd) * Math.cbrt(Math.abs(bd)) / PMAX;
  const bdOf = (u) => Math.sign(u) * MAX * Math.pow(Math.abs(u), 3);
  const uAt = (i) => -1 + (2 * i) / (N - 1);

  /** The curve's height at u (-1 to 1), read between its samples. */
  function at(ys, u) {
    const i = (u + 1) / 2 * (N - 1);
    const k = Math.min(N - 2, Math.max(0, Math.floor(i)));
    const f = i - k;
    return ys[k] * (1 - f) + ys[k + 1] * f;
  }

  /** The area under ys from a to b BD, in square units: across in the cube
      root of the BD (0 to 1 BD is one), up in AI%. The trapezoid rule over
      the samples, each end met where it falls. */
  function area(ys, a, b) {
    let pa = uOf(a) * PMAX, pb = uOf(b) * PMAX;
    if (pb < pa) { const t = pa; pa = pb; pb = t; }
    const xs = [pa];
    for (let i = 0; i < N; i++) {
      const p = -PMAX + i * P_STEP;
      if (p > pa && p < pb) xs.push(p);
    }
    xs.push(pb);
    let tot = 0;
    for (let i = 0; i < xs.length - 1; i++) {
      tot += (at(ys, xs[i] / PMAX) + at(ys, xs[i + 1] / PMAX)) / 2 * (xs[i + 1] - xs[i]);
    }
    return tot;
  }

  /** THE MEAN of several curves — the same as tools/orc/diagrams.py's, and
      footnote 6 of the page says it in words. Worked out at EVERY WHOLE BD
      from −8192 to 8192 (`meanEvery`, 16,385 of them — the owner,
      2026-12-12: "i actually want you to do that for all BD values, even
      despite the fact that the screen doesnt have them ... while keeping
      error minimal"), and at the N points the graph is drawn through
      (`meanOf`), by one rule:
        - a layer is read where it stands, between the two points it was
          drawn through (`at`);
        - the layers' heights there are averaged, a layer at 0 left out (the
          owner: "a data set of 1, 2, 3, 4 and 0 should be averaged as
          (1+2+3+4)/4"), a layer only just above 0 counting in proportion to
          its height, in full from SOFT, so a note rising from the axis eases
          into the average rather than halving it at once (the owner,
          "smooth out any jumps");
        - and that is smoothed by a bell SMOOTH drawn points wide, added up
          from KERNEL readings across it at every BD — exact for the bell,
          nothing rounded off to the drawn points. */
  const SOFT = 10;          // AI%: from here up a layer counts in full
  const SMOOTH = 4;         // the bell's width (sigma), in drawn points
  const KERNEL = 41;        // readings across the bell, ±3 sigma
  const SIGMA_U = SMOOTH * 2 / (N - 1);
  const OFFS = [], WTS = [];
  (() => {
    let t = 0;
    for (let j = 0; j < KERNEL; j++) {
      const d = -3 * SIGMA_U + (6 * SIGMA_U * j) / (KERNEL - 1);
      const w = Math.exp(-0.5 * (d / SIGMA_U) * (d / SIGMA_U));
      OFFS.push(d); WTS.push(w); t += w;
    }
    for (let j = 0; j < KERNEL; j++) WTS[j] /= t;
  })();
  function rawMean(layers, u) {
    const uc = Math.max(-1, Math.min(1, u));
    let sum = 0, wt = 0;
    for (const ys of layers) {
      const v = at(ys, uc);
      if (!(v > 0)) continue;
      const w = Math.min(1, v / SOFT);
      sum += w * v; wt += w;
    }
    return wt > 1e-9 ? sum / wt : 0;
  }
  function meanAt(layers, u) {
    let v = 0;
    for (let j = 0; j < KERNEL; j++) v += WTS[j] * rawMean(layers, u + OFFS[j]);
    return v;
  }
  /** The mean at the N drawn points: what is drawn. */
  function meanOf(layers) {
    const out = new Float32Array(N);
    if (!layers.length) return out;
    for (let i = 0; i < N; i++) out[i] = meanAt(layers, uAt(i));
    return out;
  }
  /** The mean at every whole BD from −8192 to 8192 (index bd + 8192). */
  function meanEvery(layers) {
    const out = new Float32Array(2 * MAX + 1);
    if (!layers.length) return out;
    for (let bd = -MAX; bd <= MAX; bd++) out[bd + MAX] = meanAt(layers, uOf(bd));
    return out;
  }

  /** Which of the eight regions a range lies wholly inside. */
  const inside = (a, b, r) => Math.min(a, b) >= r.a - 1e-9 && Math.max(a, b) <= r.b + 1e-9;

  window.ORC = { MAX, PMAX, N, ZERO, SOFT, SMOOTH, KERNEL, REGIONS, uOf, bdOf, uAt, at, area, meanOf, meanEvery, meanAt, inside };

  const page = document.querySelector("body.orc-page");
  if (!page) return;
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TOUCH = window.matchMedia("(hover: none)").matches;

  // ----------------------------------------------------------------
  // WHAT EXPLAINS ITSELF
  // ----------------------------------------------------------------
  document.querySelectorAll(".orc-figure").forEach((fig) => {
    const hots = [...fig.querySelectorAll(".orc-hot")];
    const say = fig.querySelector(".orc-explain");
    if (!hots.length || !say) return;
    const hint = fig.querySelector(".orc-hint");
    if (hint && TOUCH) hint.textContent = "Tap anything on the graph to have it explained.";
    // THE LINE KEEPS THE HEIGHT OF ITS LONGEST EXPLANATION (2026-12-14 — the
    // owner: "make sure that the page doesnt jump when highlighting different
    // things on diagram 13: if you hover the Y or X axis, the text is two
    // lines and the page jumps"): its room is there from the start, unseen
    // until something is pointed at, and as tall as the tallest it will hold.
    say.hidden = false;
    say.classList.add("is-empty");
    const reserve = () => {
      const was = say.textContent;
      say.style.minHeight = "";
      let most = 0;
      hots.forEach((g) => { say.textContent = g.getAttribute("data-explain"); most = Math.max(most, say.offsetHeight); });
      say.textContent = was;
      say.style.minHeight = most + "px";
    };
    reserve();
    window.addEventListener("resize", reserve);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserve).catch(() => {});
    let on = null;
    const light = (g) => {
      if (on && on !== g) on.classList.remove("is-on");
      on = g;
      g.classList.add("is-on");
      say.classList.remove("is-empty");
      say.textContent = g.getAttribute("data-explain");
    };
    const dark = (g) => {
      // The words stay where they are, to be read; only the light goes.
      if (g) g.classList.remove("is-on");
      if (on === g) on = null;
    };
    hots.forEach((g) => {
      // The browser's own tip would stand over ours: the words are ours now.
      const t = g.querySelector("title");
      if (t) t.remove();
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", g.getAttribute("data-explain"));
      g.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") light(g); });
      g.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") dark(g); });
      g.addEventListener("focus", () => light(g));
      g.addEventListener("blur", () => dark(g));
      g.addEventListener("click", () => light(g));
    });
  });

  // ----------------------------------------------------------------
  // THE THREE RULERS' POINTS (Diagram 10 — the owner, 2026-12-12: "if you
  // hover any of the nodes it gives you the number"): each `.orc-node`
  // says its `data-value` in a small tag over it while it is pointed at,
  // focused or tapped. Without the script each carries a <title>.
  // ----------------------------------------------------------------
  document.querySelectorAll(".orc-figure").forEach((fig) => {
    const nodes = [...fig.querySelectorAll(".orc-node")];
    if (!nodes.length) return;
    const tip = document.createElement("span");
    tip.className = "orc-node-tip";
    tip.hidden = true;
    tip.setAttribute("aria-hidden", "true");
    fig.appendChild(tip);
    let on = null;
    const show = (g) => {
      if (on && on !== g) on.classList.remove("is-on");
      on = g;
      g.classList.add("is-on");
      const dot = g.querySelector("circle:not(.orc-node-hit)");
      const r = dot.getBoundingClientRect(), f = fig.getBoundingClientRect();
      tip.textContent = g.dataset.value;
      tip.style.left = (r.left + r.width / 2 - f.left) + "px";
      tip.style.top = (r.top - f.top - 8) + "px";
      tip.hidden = false;
    };
    const hide = (g) => {
      g.classList.remove("is-on");
      if (on === g) { on = null; tip.hidden = true; }
    };
    nodes.forEach((g) => {
      const t = g.querySelector("title");
      if (t) t.remove();
      g.setAttribute("aria-label", g.dataset.value);
      g.addEventListener("pointerenter", () => show(g));
      g.addEventListener("pointerleave", (e) => { if (e.pointerType !== "touch") hide(g); });
      g.addEventListener("focus", () => show(g));
      g.addEventListener("blur", () => hide(g));
      g.addEventListener("click", () => show(g));
    });
  });

  // ----------------------------------------------------------------
  // THE COLOUR TEMPLATES (2026-12-12 — the owner: "just for now, create a
  // top right selector of colour templates. I want to view different
  // templates. this one is fine, but slight variations of this please"):
  // five sets of the page's colours (style.css, body[data-palette]), chosen
  // at the top right, remembered in the browser; ?palette= on the address
  // shows one without remembering it. The diagrams, the calculator and the
  // field behind the writing all follow (an "orc:palette" event tells the
  // canvases to draw again).
  // ----------------------------------------------------------------
  const PALETTES = [
    { key: "steel", name: "Steel", sw: ["#5b67b8", "#8eb4e2", "#e6eefa"] },
    { key: "midnight", name: "Midnight", sw: ["#4c56c4", "#7ea6ec", "#e0eaff"] },
    { key: "slate", name: "Slate", sw: ["#66718c", "#a7b6c9", "#eef1f5"] },
    { key: "frost", name: "Frost", sw: ["#49799a", "#86c4d2", "#e4f6f8"] },
    { key: "dusk", name: "Dusk", sw: ["#6656ae", "#a99ddd", "#f0ebfb"] },
  ];
  const STORE = "orc-palette";
  const asked = new URLSearchParams(location.search).get("palette");
  let palette = "steel";
  try { palette = localStorage.getItem(STORE) || "steel"; } catch (err) { /* private */ }
  if (asked && PALETTES.some((p) => p.key === asked)) palette = asked;
  if (!PALETTES.some((p) => p.key === palette)) palette = "steel";
  const chooser = document.createElement("div");
  chooser.className = "orc-palette";
  chooser.setAttribute("role", "group");
  chooser.setAttribute("aria-label", "Colour template");
  chooser.innerHTML = '<span class="orc-palette-say">Colours</span>' +
    PALETTES.map((p) => '<button type="button" data-palette="' + p.key + '" aria-label="' + p.name + '" title="' + p.name +
      '" style="--sw-dark:' + p.sw[0] + ";--sw-mid:" + p.sw[1] + ";--sw-bright:" + p.sw[2] + '"></button>').join("") +
    '<span class="orc-palette-name" aria-live="polite"></span>';
  document.body.appendChild(chooser);
  function setPalette(key, keep) {
    palette = key;
    if (key === "steel") page.removeAttribute("data-palette");
    else page.setAttribute("data-palette", key);
    chooser.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.palette === key)));
    chooser.querySelector(".orc-palette-name").textContent = PALETTES.find((p) => p.key === key).name;
    if (keep) { try { localStorage.setItem(STORE, key); } catch (err) { /* private */ } }
    window.dispatchEvent(new CustomEvent("orc:palette", { detail: key }));
  }
  chooser.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-palette]");
    if (b) setPalette(b.dataset.palette, true);
  });
  setPalette(palette, false);
  window.OrcPalette = { get: () => palette, set: (k) => setPalette(k, false), all: PALETTES.map((p) => p.key) };

  // ----------------------------------------------------------------
  // THE PURE TONE
  // ----------------------------------------------------------------
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const LOUD = 0.12;
  let audio = null;

  document.querySelectorAll("svg.orc-drag").forEach((svg) => {
    const g = svg.querySelector(".orc-drag-tone");
    const fig = svg.closest("figure");
    const read = fig.querySelector(".orc-drag-read");
    const button = fig.querySelector(".orc-tone");
    const line = g.querySelector(".o-line");
    const ring = g.querySelector(".orc-drag-ring");
    const dot = g.querySelector(".o-line-dot");
    const word = g.querySelector(".orc-drag-say");
    const X0 = +g.dataset.x0, X1 = +g.dataset.x1, F0 = +g.dataset.f0, F1 = +g.dataset.f1;
    const xOf = (f) => X0 + (X1 - X0) * Math.log10(f / F0) / Math.log10(F1 / F0);
    const fOf = (x) => F0 * Math.pow(F1 / F0, (x - X0) / (X1 - X0));
    let f = +g.dataset.f || 440;
    let osc = null, gain = null;

    const say = (v) => (v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 1 : 2).replace(/\.?0+$/, "") + " kHz" : Math.round(v) + " Hz");
    function place(v) {
      f = Math.max(F0, Math.min(F1, v));
      const x = xOf(f).toFixed(1);
      line.setAttribute("d", line.getAttribute("d").replace(/^M[\d.]+/, "M" + x));
      ring.setAttribute("cx", x);
      dot.setAttribute("cx", x);
      word.setAttribute("x", x);
      word.textContent = say(f);
      read.textContent = say(f) + (f < 160 ? " · deep" : f > 3000 ? " · bright" : "");
      svg.setAttribute("aria-valuenow", Math.round(f));
      svg.setAttribute("aria-valuetext", say(f));
      g.dataset.f = Math.round(f);
      if (osc) osc.frequency.setTargetAtTime(f, audio.currentTime, 0.015);
    }

    svg.setAttribute("tabindex", "0");
    svg.setAttribute("role", "slider");
    svg.setAttribute("aria-label", "A pure tone: its pitch");
    svg.setAttribute("aria-valuemin", F0);
    svg.setAttribute("aria-valuemax", F1);

    // The point follows the hand along the pitch.
    const toX = (e) => {
      const m = svg.getScreenCTM();
      if (!m) return null;
      const p = svg.createSVGPoint();
      p.x = e.clientX; p.y = e.clientY;
      return p.matrixTransform(m.inverse()).x;
    };
    let held = false;
    svg.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      const x = toX(e);
      if (x === null) return;
      held = true;
      svg.classList.add("is-held");
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* gone */ }
      place(fOf(x));
    });
    svg.addEventListener("pointermove", (e) => {
      if (!held) return;
      const x = toX(e);
      if (x !== null) place(fOf(x));
    });
    const let_go = () => { held = false; svg.classList.remove("is-held"); };
    svg.addEventListener("pointerup", let_go);
    svg.addEventListener("pointercancel", let_go);
    svg.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 2 : Math.pow(2, 1 / 12);       // an octave, or a semitone
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { place(f * step); e.preventDefault(); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { place(f / step); e.preventDefault(); }
      else if (e.key === "Home") { place(F0); e.preventDefault(); }
      else if (e.key === "End") { place(F1); e.preventDefault(); }
      else if (e.key === " " || e.key === "Enter") { toggle(); e.preventDefault(); }
    });

    function stop() {
      if (!osc) return;
      const t = audio.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setValueAtTime(gain.gain.value, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.08);
      try { osc.stop(t + 0.12); } catch (err) { /* already */ }
      osc = null;
      button.classList.remove("is-playing");
      button.setAttribute("aria-pressed", "false");
      button.textContent = "Play the tone";
    }
    function start() {
      if (!Ctx) return;
      if (window.Spectrum) window.Spectrum.stop();
      if (!audio) {
        audio = new Ctx();
        try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (err) { /* older */ }
      }
      if (audio.state === "suspended") audio.resume();
      osc = audio.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      gain = audio.createGain();
      gain.gain.setValueAtTime(0, audio.currentTime);
      // A high pitch is heard as louder and sharper: the same intensity
      // drawn, let down a little as it climbs, as the rant's sweep is.
      gain.gain.linearRampToValueAtTime(LOUD, audio.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start();
      button.classList.add("is-playing");
      button.setAttribute("aria-pressed", "true");
      button.textContent = "Stop";
    }
    function toggle() { if (osc) stop(); else start(); }

    if (button && Ctx) {
      button.hidden = false;
      button.addEventListener("click", toggle);
      // Never two sounds at once, and never left sounding behind a tab.
      document.addEventListener("click", (e) => { if (e.target.closest(".spec-play")) stop(); });
      document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
      window.addEventListener("pagehide", stop);
    }
    place(f);
    svg._orc = { get f() { return f; }, place, get playing() { return !!osc; }, stop };
  });

  // ----------------------------------------------------------------
  // THE APPENDIX
  // ----------------------------------------------------------------
  const shots = [...document.querySelectorAll(".orc-shot")];
  if (shots.length) {
    const viewer = document.createElement("div");
    viewer.className = "orc-viewer";
    viewer.hidden = true;
    viewer.setAttribute("role", "dialog");
    viewer.setAttribute("aria-modal", "true");
    viewer.setAttribute("aria-label", "A picture from the appendix");
    viewer.innerHTML =
      '<figure><img alt=""><figcaption></figcaption></figure>' +
      '<button class="orc-viewer-step orc-viewer-prev" type="button" aria-label="The picture before">&#8249;</button>' +
      '<button class="orc-viewer-step orc-viewer-next" type="button" aria-label="The next picture">&#8250;</button>' +
      '<button class="orc-viewer-close" type="button" aria-label="Close">&#215;</button>';
    document.body.appendChild(viewer);
    const img = viewer.querySelector("img");
    const cap = viewer.querySelector("figcaption");
    let row = [], at = 0, from = null;

    function show(i) {
      at = (i + row.length) % row.length;
      const a = row[at];
      img.src = a.getAttribute("href");
      img.alt = a.querySelector("img").alt;
      const name = a.parentElement.querySelector(".orc-shot-name");
      cap.textContent = (name ? name.textContent + " · " : "") + (at + 1) + " / " + row.length;
    }
    function open(a) {
      from = a;
      row = [...a.closest(".orc-appendix").querySelectorAll(".orc-shot")];
      show(row.indexOf(a));
      viewer.hidden = false;
      requestAnimationFrame(() => viewer.classList.add("is-open"));
      viewer.querySelector(".orc-viewer-close").focus();
    }
    function shut() {
      viewer.classList.remove("is-open");
      const done = () => { viewer.hidden = true; img.removeAttribute("src"); if (from) from.focus(); };
      if (REDUCE) done(); else window.setTimeout(done, 260);
    }
    shots.forEach((a) => a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      open(a);
    }));
    viewer.querySelector(".orc-viewer-prev").addEventListener("click", () => show(at - 1));
    viewer.querySelector(".orc-viewer-next").addEventListener("click", () => show(at + 1));
    viewer.querySelector(".orc-viewer-close").addEventListener("click", shut);
    viewer.addEventListener("click", (e) => { if (e.target === viewer) shut(); });
    window.addEventListener("keydown", (e) => {
      if (viewer.hidden) return;
      if (e.key === "Escape") shut();
      else if (e.key === "ArrowLeft") show(at - 1);
      else if (e.key === "ArrowRight") show(at + 1);
    });
    window.OrcViewer = { open: (i) => open(shots[i]), shut, get open_() { return !viewer.hidden; } };
  }
})();
