// ============================================================
// THE SOUNDS OF "A RANT ABOUT FREQUENCY RESPONSE CURVES AND PERFUMES" (it
// was "oscilloscopes" until the owner's word, later on 2026-12-10)
// works/a-rant-about-frequency-response-curves-and-perfumes.html (2026-12-10 — the
// owner: "for the areas that require a sound, add a playable sound to help
// understand it").
//
// Each diagram of a sound has a button under it (`.spec-play`) naming the
// sound in its `data-play`, and every sound is made here, in the browser, as
// it is played (Web Audio) — no recordings:
//
//   sine:440              a sine wave at 440 Hz
//   pass:90:240           white noise kept only from 90 to 240 Hz (speech's
//                         band: a band round 6000 Hz until the owner's text
//                         said otherwise, 2026-12-10)
//   noise                 white noise, every frequency at once
//   tones:220,660         sine waves together (a frequency named twice is
//                         twice as loud — the diagram's "in both: louder")
//   sweep:30:16000:7      one sine going from 30 Hz to 16,000 Hz in 7 s
//   a+b                   two of them at once (pad:280:900+pad:780:2500)
//   soft:600,6000[:0.6]   gentle sine waves (Theory 4, 2026-12-12): faded in
//                         slowly, a high one let down as the ear hears it
//                         sharper, at a level of their own (0.6) if one is
//                         given
//   pad:500:2000[:0.4]    a band as a soft chord (Theory 4, 2026-12-12 — the
//                         owner: "make the band audio not so jarring ...
//                         something more palpable"): every note of one
//                         ladder of fourths that falls in the band, each a
//                         pair of sines a hair apart so it shimmers, swelling
//                         slowly, louder in the band's middle as the diagram's
//                         hill is, faded in and out gently. The ladder is the
//                         same for every band, so two bands that overlap share
//                         their notes — together, the shared ones are louder,
//                         as the diagram adds them up. Filtered noise was
//                         harsh ("horrendous").
//
// THEORY 4 (works/theory-04.html, 2026-12-11) plays its frequency response
// curves with it too: they are drawn on the same scale, and its body carries
// `spectrum-page` as the rant's does.
//
// A press plays it for a few seconds and a press again stops it; one sound
// at a time. WHILE IT PLAYS THE DIAGRAM SHOWS WHAT IS HEARD: the sound is
// measured as it plays (an AnalyserNode) and drawn over the diagram on the
// same scale (`.spec-live`, one to a row, the row the button's `data-row`),
// so the drawing and the sound can be checked against each other; the sweep
// moves a line along its axis (`.spec-head`) to where the pitch is.
//
// Quiet on purpose (LOUD), faded in and out, and stopped when the page is
// hidden. With reduced motion the sounds still play, and nothing is drawn
// moving. WITHOUT THIS SCRIPT the buttons stay hidden and the diagrams are
// all there.
//
// The scale is tools/frequency-response/diagrams.py's: X0, X1, F0, F1 below must
// stay the same as there.
// ============================================================
(function () {
  if (!document.querySelector("body.spectrum-page")) return;
  const buttons = [...document.querySelectorAll(".spec-play")];
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx || !buttons.length) return;
  const REDUCE = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const X0 = 58, X1 = 604, F0 = 20, F1 = 20000;   // the diagrams' scale
  const LOUD = 0.16;           // the whole of it, kept low
  const FADE_IN = 0.04;        // s
  const LET_GO = 0.3;          // s, the fade at its end
  const LASTS = 3.4;           // s a sound plays for (a sweep its own time)
  const GENTLE_IN = 0.45, GENTLE_GO = 0.9, GENTLE_LASTS = 4.2;   // s, soft: and pad:
  // The ladder a pad's notes are taken from: fourths, up from 55 Hz.
  const LADDER = [];
  for (let k = 0; k < 40; k++) LADDER.push(55 * Math.pow(2, (5 * k) / 12));
  // A high pitch is heard as sharper: let it down above 1500 Hz.
  const comfort = (f) => (f > 1500 ? Math.pow(1500 / f, 0.6) : 1);
  const DB_FLOOR = -100, DB_TOP = -20;            // what the live trace spans
  const STEP = 3;              // px between the live trace's points

  let ctx = null, master = null, analyser = null, bins = null, noiseBuf = null;
  let now = null, timer = 0, frame = 0;

  buttons.forEach((b) => {
    b.hidden = false;
    b.dataset.say = b.textContent.trim();
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", () => {
      if (now && now.button === b) stop();
      else { stop(); start(b); }
    });
  });

  function audio() {
    if (!ctx) {
      ctx = new Ctx();
      master = ctx.createGain();
      master.gain.value = LOUD;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 8192;
      analyser.smoothingTimeConstant = 0.55;
      master.connect(analyser);
      analyser.connect(ctx.destination);
      bins = new Float32Array(analyser.frequencyBinCount);
      // An iPhone's silent switch mutes a page's sound unless it says it is
      // being played on purpose (as Qimu & Musicians' staves do).
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* older */ }
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function noise() {
    if (!noiseBuf) {
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    return src;
  }

  function tone(f) {
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.value = f;
    return o;
  }

  // What a `data-play` makes: its sources, into one envelope. Two sounds
  // joined by a "+" play together (Theory 4's two bands overlapping).
  function build(spec, t0) {
    const env = ctx.createGain();
    env.connect(master);
    const sources = [];
    const into = (node, level) => {
      const g = ctx.createGain();
      g.gain.value = level;
      node.connect(g);
      g.connect(env);
      return g;
    };
    let lasts = LASTS, sweep = null, gentle = false;
    spec.split("+").forEach((part) => {
    const [kind, ...args] = part.split(":");
    if (kind === "sine") {
      const o = tone(+args[0]); into(o, 0.9); sources.push(o);
    } else if (kind === "tones") {
      args[0].split(",").map(Number).forEach((f) => { const o = tone(f); into(o, 0.42); sources.push(o); });
    } else if (kind === "noise") {
      const s = noise(); into(s, 0.55); sources.push(s);
    } else if (kind === "pass") {
      // Noise with everything under the first frequency and over the second
      // taken away — eight high-passes and eight low-passes one after another,
      // so the band falls away either side as steeply as the diagram draws
      // it (two of each left it heard from 30 Hz to 1 kHz), each set a
      // little outside its edge so the band itself keeps its strength. So
      // narrow a slice of noise is quiet, and so deep that a laptop's
      // speakers give little of it: it is brought up (7).
      const s = noise();
      let last = s;
      for (let k = 0; k < 16; k++) {
        const bq = ctx.createBiquadFilter();
        bq.type = k < 8 ? "highpass" : "lowpass";
        bq.frequency.value = k < 8 ? +args[0] * 0.86 : +args[1] * 1.16;
        bq.Q.value = 0.707;
        last.connect(bq);
        last = bq;
      }
      into(last, 7);
      sources.push(s);
    } else if (kind === "soft") {
      gentle = true;
      const level = args[1] ? +args[1] : 1;
      args[0].split(",").map(Number).forEach((f) => {
        const o = tone(f); into(o, 0.42 * level * comfort(f)); sources.push(o);
      });
    } else if (kind === "pad") {
      gentle = true;
      const lo = +args[0], hi = +args[1], level = args[2] ? +args[2] : 1;
      let notes = LADDER.filter((f) => f >= lo && f <= hi);
      if (!notes.length) {
        const mid = Math.sqrt(lo * hi);
        notes = [LADDER.reduce((a, f) => (Math.abs(Math.log(f / mid)) < Math.abs(Math.log(a / mid)) ? f : a))];
      }
      const span = Math.log(hi / lo) || 1;
      const each = 0.5 * level / Math.sqrt(notes.length);
      notes.forEach((f, i) => {
        const t = notes.length > 1 ? Math.log(f / lo) / span : 0.5;
        const hill = 0.35 + 0.65 * Math.sin(Math.PI * Math.max(0, Math.min(1, t)));
        // the swell: each note breathing slowly on a clock of its own
        const swell = ctx.createGain();
        swell.gain.value = 1;
        const lfo = ctx.createOscillator();
        lfo.frequency.value = 0.18 + 0.07 * (i % 5);
        const depth = ctx.createGain();
        depth.gain.value = 0.22;
        lfo.connect(depth);
        depth.connect(swell.gain);
        sources.push(lfo);
        [-1, 1].forEach((side) => {
          const o = tone(f * (1 + side * 0.0012));
          o.connect(swell);
          sources.push(o);
        });
        into(swell, each * hill * comfort(f));
      });
    } else if (kind === "sweep") {
      const f0 = +args[0], f1 = +args[1];
      lasts = +args[2] || 6;
      const o = tone(f0);
      o.frequency.setValueAtTime(f0, t0);
      o.frequency.exponentialRampToValueAtTime(f1, t0 + lasts);
      const g = into(o, 0.9);
      // A high pitch is heard as louder and sharper: let it down as it climbs.
      g.gain.setValueAtTime(0.9, t0);
      g.gain.exponentialRampToValueAtTime(0.3, t0 + lasts);
      sources.push(o);
      sweep = { f0: f0, f1: f1, t0: t0, lasts: lasts };
    }
    });
    // A gentle sound comes in and goes out slowly, and lasts a little longer.
    if (gentle) lasts = Math.max(lasts, GENTLE_LASTS);
    const end = t0 + lasts;
    const fadeIn = gentle ? GENTLE_IN : FADE_IN, letGo = gentle ? GENTLE_GO : LET_GO;
    env.gain.setValueAtTime(0, t0);
    env.gain.linearRampToValueAtTime(1, t0 + fadeIn);
    env.gain.setValueAtTime(1, end - letGo);
    env.gain.linearRampToValueAtTime(0, end);
    sources.forEach((s) => { s.start(t0); s.stop(end + 0.05); });
    return { env: env, sources: sources, end: end, sweep: sweep };
  }

  function start(b) {
    audio();
    const t0 = ctx.currentTime + 0.03;
    const made = build(b.dataset.play, t0);
    const fig = b.closest(".essay-figure");
    const row = +b.dataset.row || 0;
    now = Object.assign(made, {
      button: b, fig: fig,
      live: fig ? fig.querySelector('.spec-live[data-row="' + row + '"]') : null,
      head: fig ? fig.querySelector(".spec-head") : null,
    });
    b.setAttribute("aria-pressed", "true");
    b.classList.add("is-playing");
    b.textContent = "Stop";
    if (fig) fig.classList.add("is-sounding");
    if (now.sweep && fig) fig.classList.add("is-sweeping");
    const which = now;
    timer = window.setTimeout(() => finish(which), (made.end - ctx.currentTime) * 1000 + 120);
    if (!frame) frame = window.requestAnimationFrame(draw);
  }

  function stop() {
    if (!now) return;
    const t = ctx.currentTime;
    const g = now.env.gain;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.08);
    now.sources.forEach((s) => { try { s.stop(t + 0.12); } catch (e) { /* already */ } });
    finish(now);
  }

  function finish(which) {
    if (!which || now !== which) return;
    window.clearTimeout(timer);
    const b = which.button;
    b.setAttribute("aria-pressed", "false");
    b.classList.remove("is-playing");
    b.textContent = b.dataset.say;
    if (which.fig) which.fig.classList.remove("is-sounding", "is-sweeping");
    if (which.live) which.live.setAttribute("d", "");
    if (which.head) which.head.style.transform = "";
    now = null;
  }

  // ------------------------------------------------------------
  // WHAT IS HEARD, DRAWN: the analyser's levels read at each point of the
  // diagram's own scale (the loudest bin between one point and the next).
  const xOf = (f) => X0 + (X1 - X0) * Math.log10(f / F0) / Math.log10(F1 / F0);

  function draw() {
    frame = 0;
    if (!now) return;
    if (!REDUCE) {
      if (now.live) {
        analyser.getFloatFrequencyData(bins);
        const top = +now.live.dataset.top, base = +now.live.dataset.base;
        // a diagram of its own size says where its scale stands (Theory 4's
        // since 2026-12-12); the rant's stand at X0 and X1
        const x0 = +now.live.dataset.x0 || X0, x1 = +now.live.dataset.x1 || X1;
        const fAt = (x) => F0 * Math.pow(F1 / F0, (x - x0) / (x1 - x0));
        const perBin = ctx.sampleRate / 2 / bins.length;
        let d = "";
        for (let x = x0; x <= x1; x += STEP) {
          const a = Math.max(1, Math.floor(fAt(x) / perBin));
          const z = Math.min(bins.length - 1, Math.max(a, Math.floor(fAt(x + STEP) / perBin)));
          let db = -Infinity;
          for (let i = a; i <= z; i++) if (bins[i] > db) db = bins[i];
          const v = Math.max(0, Math.min(1, (db - DB_FLOOR) / (DB_TOP - DB_FLOOR)));
          d += (d ? " L" : "M") + x + " " + (base - v * (base - top)).toFixed(1);
        }
        now.live.setAttribute("d", d);
      }
      if (now.sweep && now.head) {
        const s = now.sweep;
        const k = Math.max(0, Math.min(1, (ctx.currentTime - s.t0) / s.lasts));
        const f = s.f0 * Math.pow(s.f1 / s.f0, k);
        now.head.style.transform = "translateX(" + (xOf(f) - X0).toFixed(1) + "px)";
      }
    }
    frame = window.requestAnimationFrame(draw);
  }

  // Never left sounding behind another tab or a page gone.
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);

  // For the tests: what is playing, and how much of the live trace is drawn.
  window.Spectrum = {
    playing: () => (now ? now.button.dataset.play : null),
    traced: () => (now && now.live ? (now.live.getAttribute("d") || "").split("L").length : 0),
    stop: stop,
  };
})();
