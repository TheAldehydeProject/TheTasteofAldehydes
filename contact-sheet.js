// ============================================================
// THE HOUSES — the axis (scent-descriptions/index.html)
//
// The owner, 2026-09-24, the second time that day: "I also want you to
// redisign the houses part again. I want it to be something to do with
// aprticles. give it a central axis too; and make it look impressive,
// and navigatable."
//
// So the houses stand on a HELIX round a CENTRAL AXIS, drawn in
// particles, and you travel along it:
//
//   THE AXIS      a vertical line of specks down the middle of the page,
//                 always falling, ruled with ticks that travel as you
//                 do, and carrying each house's NUMBER where that house
//                 stands on it. The numbers are buttons.
//   THE HELIX     two strands of specks winding round the axis, and the
//                 houses riding on them: one house at the front, on the
//                 axis, large and sharp; the ones before and after it
//                 turned away round the axis, above and below, smaller
//                 and fainter the further round they are. Every house
//                 is joined to the axis by a SPOKE — a tube of particles
//                 standing in the helix's own space, turning with it.
//   THE FRONT     the house you are on: four corners of specks mark it,
//                 and pressing it opens the house. Pressing any other
//                 brings IT to the front. Its line about the house shows
//                 only while it is pointed at, as every house's does.
//   TRAVELLING    by the wheel, by dragging (a finger on a phone), by
//                 the arrow keys, by the numbers on the axis, and by the
//                 two buttons at the side with where you are between
//                 them — the owner's "navigatable".
//   THE ARRIVAL   one thing after another, at the owner's word: first the
//                 axis, drawn out from the middle to the top and the foot
//                 of the window; then the helix, winding out along it;
//                 and only then the houses, 01 first and the rest in
//                 order after it, quickly, each on a burst of specks.
//
// THE WHOLE WINDOW IS THE HOUSES' — the axis runs from its very top to
// its very foot, between the two buttons across the top, and a house
// turned away above or below goes off the window's own edge rather than
// being cut off partway across the white.
//
// RESTING ON A HOUSE still brings its motifs over the page (motifs.js),
// and PRESSING the front one still steps the page back and opens it.
// Specks the pointer passes over stay lit for a moment after it has
// gone, and only then go out.
//
// The houses are the <a class="sheet-frame"> blocks in the page, in
// order, so adding a house is an HTML edit and nothing here changes.
// Delete this file and its <script> tag and the page is still a plain,
// working grid of links.
// ============================================================
(function () {
  const sheet = document.getElementById("sheet");
  if (!sheet) return; // not a page with the houses on it

  const frames = Array.from(sheet.querySelectorAll(".sheet-frame"));
  if (!frames.length) return;
  const N = frames.length;

  const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ============================================================
  // TUNING
  // ============================================================
  // THE HELIX. A house is SPAN of the page's height below the one before
  // it, and TURN radians further round the axis. The front house stands
  // on the axis; the next is turned 62 degrees round to the right and a
  // little down, the one after that nearly behind it.
  const SPAN = 0.25;               // of the page's height, house to house
  // ON A PHONE the houses before and after the front one would stand on
  // it, the helix having no width to turn them away in; so they stand
  // further apart, and only their edges are seen above and below. Keyed
  // to the width, as every phone fix on this site is.
  const SPAN_NARROW = 0.36;
  const NARROW = 700;
  // AND SMALLER, NEARER THE AXIS, AND FINER (2026-10-12 — "change the phone
  // version of SD; i want it to be less cluttered. I want the images to be
  // smaller ... the distance between the central line and the houses to be
  // less ... make all the pqrticles smaller on the page"): below NARROW the
  // front house is FRONT_NARROW of the room (a little under three quarters
  // of the height it had), the helix reaches RADIUS_NARROW of the width
  // (about three fifths of its reach), and every speck is drawn FINE of its
  // size. Keyed to the WINDOW's width (the sheet is 15px narrower than the
  // window, so `W < NARROW` reaches windows of up to 714px): nothing in a
  // window of NARROW or wider changes.
  const SPAN_PHONE = 0.4;          // the houses a little further apart than SPAN_NARROW
  const FRONT_NARROW = 0.29;       // of the room, the front house's height on a phone
  const FRONT_NARROW_FEWEST = 120; // px
  const RADIUS_NARROW = 0.2;       // of the width, the helix's reach on a phone
  const FINE_NARROW = 0.6;         // every speck's size on a phone
  const TRIM_NARROW = 0.7;         // and the corners, the spokes' width and the ties
  const SIDE_FALL_NARROW = 4;      // the ones either side a little under three fifths of the front
  const TURN = 1.08;               // radians round the axis, house to house
  const RADIUS = 0.34;             // of the page's width, the helix's reach
  const RADIUS_MOST = 560;         // px
  const FRONT = 0.4;               // the front house's height, of the page's
  const FRONT_MOST = 360;          // px
  const FRONT_FEWEST = 150;        // px
  const SHAPE = 0.86;              // a house is this wide for its height
  const SMALLEST = 0.4;            // the scale of a house right behind the axis
  const SIDE_FALL = 2.6;           // how quickly a house shrinks as it turns away:
                                   // at 2.6, the ones either side are two thirds of the front
  // AND FADES as it turns away: the front house — the one the page rests
  // on — whole, the ones either side at about two thirds, the ones beyond
  // at under a third. "fade and make smaller the non-selected house (not
  // hovered, but the one on which the page rests)" (2026-09-25, night);
  // they were three quarters the size and four fifths as strong.
  const SIDE_FADE = 0.25;          // how faint a house right behind the axis is
  const SIDE_FADE_FALL = 1.8;

  // TRAVELLING. The wheel moves the helix by a fraction of a house per
  // pixel; it comes to rest on the nearest house once the wheel stops.
  const WHEEL = 1 / 320;           // houses per pixel of wheel
  const SNAP_MS = 170;             // how long after the last movement it settles
  const EASE = 7.5;                // how quickly it follows where it is sent

  // THE ARRIVAL, one thing after another: "first the central line, then
  // the spiral of particles and only then the images ... chronologically
  // yet relatively quickly". It used to bring the houses out while the
  // axis was still being drawn, and the helix with the axis.
  // QUICKER since 2026-10-13 ("there are several pages that are having
  // issues opening; mainly ... the SD"): the first house was not there for
  // two seconds, and the Menu, the buttons and the search — which waited
  // for every house — for four; the whole is in the same order in a
  // little over half the time (700, 900, 560, 85 until then), the Menu
  // and the rest come in with the houses, and the axis no longer waits
  // for the page's faces (see the foot).
  const AXIS_MS = 450;             // the axis drawn out from the middle to both ends
  const HELIX_MS = 550;            // then the helix winding out along it
  const EMERGE_MS = 460;           // then a house coming out of the axis
  const EMERGE_STEP = 60;          // and the next, in order, 01 first
  // AT SCALE (2026-10-11 — the owner expects "approximately 300 houses"):
  // only the houses that can be seen come out one after another; the rest,
  // off the window, are there with the last of them. One after another,
  // three hundred took twenty-seven seconds to arrive.
  const EMERGE_FAR = 6;            // houses from the first that come out in turn

  // THE PARTICLES
  const FALL = 46;                 // px a second down the axis
  const AXIS_SPECKS = 460;
  // THE AXIS IS THE SPINE of the whole drawing, drawn as one: a faint
  // column of light either side of it, a line, and now and then a pulse
  // running down it. It was made heavier at the owner's word (2026-09-24)
  // and then QUIETER at it (2026-09-25, night: "de emphasize the black
  // line in the middle ... especially with the shadow around it"): the
  // line thinner and half as dark, the light either side a third as
  // strong and narrower, the pulses and the specks falling down it softer.
  const AXIS_GLOW = 12;            // px either side of the line
  const AXIS_GLOW_LIT = 0.035;     // how strong that light is at the line
  const AXIS_LINE = 1.2;           // px, the line
  const AXIS_LINE_LIT = 0.55;      // and how dark
  const AXIS_PULSES = 3;           // running down it at once
  const PULSE_SPEED = 150;         // px a second
  const PULSE_LEN = 90;            // px, the pulse's tail
  const PULSE_LIT = 0.35;
  const STRAND_STEP = 0.022;       // houses between strand specks
  // THE SPOKES from the axis to every house, since the night of 2026-09-25
  // — "connect the fragrances to the spiral in a 3d way, so that the
  // conenctions of the fragrances to the central line will move in a 3rd
  // dimension along with the fragrances ... make the connecting line
  // particular": each is a loose tube of particles standing in the
  // helix's own space, from the axis out to where its house stands, so it
  // turns with the house as the helix turns — nearer specks larger and
  // stronger, the half behind the axis drawn behind it — the particles
  // flowing outward along it and the tube twisting slowly about itself.
  const SPOKE_PARTS = 130;         // particles to a spoke
  const SPOKE_WIDTH = 5;           // px, the tube's reach either side of its line
  const SPOKE_TWIST = 0.25;        // radians a second the tube turns about itself
  // NOTHING IS DRAWN OVER A HOUSE (2026-09-26): the particles are taken
  // out of every house's box, a little past its edge, and a spoke is tied
  // on where it meets the edge — see attach().
  const ATTACH_PAD = 3;            // px round a house kept clear
  const TIE_SIDE = 3.5;            // px, half the tie's square
  const DUST = 520;                // specks turning round the axis (fewer on a phone)
  const DUST_SPIN = 0.07;          // radians a second
  // THE CORNERS: four brackets of specks standing just outside the front
  // house and its label, as a registration mark stands outside what it
  // registers. They replaced a ring of specks turning round the house,
  // which ran under the picture's corners and was mostly hidden by it.
  const CORNER_LEG = 26;           // px each arm reaches
  const CORNER_STEP = 3.2;         // px between its specks
  const CORNER_OUT = 16;           // px outside the picture and its label

  // THE HAND'S AFTERGLOW: specks the pointer has passed over stay lit a
  // moment after it has gone, and only then go out — the owner asked for
  // "a delay of the particles turning off after you hover them". They
  // used to go out the instant the pointer left them.
  const HAND_REACH = 140;          // px, how far round the pointer specks are lit
  const GLOW_HOLD = 0.45;          // s they stay at full once it has gone
  const GLOW_FADE = 1.1;           // s they then take to go out

  // Pressing a house: how long the page takes to step back before the
  // house is opened.
  const LEAVE_MS = 560;

  // Seeded, so the specks stand the same way every visit.
  let seed = 2409;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  // ============================================================
  // THE FRAMES, THEIR NUMBERS, THE AXIS AND THE WAY ROUND
  // ============================================================
  frames.forEach((frame, i) => {
    frame.style.setProperty("--hatch-angle", (-62 + ((i * 37) % 120)) + "deg");
    frame.style.setProperty("--hatch-gap", (9 + ((i * 5) % 9)) + "px");
    // The number stands at the head of the label but is not written INTO
    // the caption: the page's own search reads the caption, and "02ADAR"
    // is not a word anyone searches for.
    const number = document.createElement("span");
    number.className = "sheet-number";
    number.textContent = String(i + 1).padStart(2, "0");
    frame.appendChild(number);
  });
  const nameOf = (frame) => {
    const n = frame.querySelector(".sheet-name");
    return n ? n.textContent.trim() : "";
  };

  sheet.classList.add("scripted");
  document.body.classList.add("sheet-scripted");

  // The particles: one canvas, standing between the houses turned away
  // behind the axis and the ones in front of it.
  const field = document.createElement("canvas");
  field.className = "sheet-field";
  field.setAttribute("aria-hidden", "true");
  sheet.insertBefore(field, sheet.firstChild);
  const ink = field.getContext("2d");

  // THE NUMBERS ON THE AXIS, one per house, where it stands.
  const marks = frames.map((frame, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sheet-axis-no";
    b.textContent = String(i + 1).padStart(2, "0");
    b.setAttribute("aria-label", "Go to " + nameOf(frame));
    b.addEventListener("click", () => go(i));
    sheet.appendChild(b);
    return b;
  });

  // THE WAY ROUND, at the side: the first, before, where you are, after,
  // the last. The double arrows at either end go all the way (the owner,
  // 2026-09-29: "a double arrow going up above the up arrow and a double
  // arrow going down underneath the bottom arrow ... take you to the very
  // bottom and very top"). They are drawn rather than typed: a doubled
  // arrow is not in every face a phone has. (The fragrances' way over,
  // "The fragrances →", stood under it until the same day.)
  const twice = (d) => '<svg class="sheet-nav-twice" viewBox="0 0 14 14" aria-hidden="true">' +
    '<path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="square"/></svg>';
  const nav = document.createElement("div");
  nav.className = "sheet-nav";
  nav.innerHTML =
    '<button type="button" class="sheet-nav-step sheet-nav-end" data-to="first" aria-label="The first house">' +
      twice("M3 7.5 7 3.5 11 7.5M3 11.5 7 7.5 11 11.5") + '</button>' +
    '<button type="button" class="sheet-nav-step" data-step="-1" aria-label="The house before">' +
      '<span aria-hidden="true">&#8593;</span></button>' +
    '<p class="sheet-nav-at" aria-live="polite"><b></b><span></span></p>' +
    '<button type="button" class="sheet-nav-step" data-step="1" aria-label="The next house">' +
      '<span aria-hidden="true">&#8595;</span></button>' +
    '<button type="button" class="sheet-nav-step sheet-nav-end" data-to="last" aria-label="The last house">' +
      twice("M3 2.5 7 6.5 11 2.5M3 6.5 7 10.5 11 6.5") + '</button>';
  sheet.appendChild(nav);
  const navAt = nav.querySelector(".sheet-nav-at b");
  const navName = nav.querySelector(".sheet-nav-at span");
  // THE NUMBER CAN BE TYPED (2026-11-07 — "make the number on the right
  // typable, so you can click on it and type a house number that you want
  // to go to"): pressed, a field stands over it holding the number, and a
  // number typed and Enter (or the field left) goes to that house; Escape
  // lets it be. The reading underneath stays what it was.
  navAt.tabIndex = 0;
  navAt.setAttribute("role", "button");
  navAt.setAttribute("aria-label", "Type a house number to go to");
  navAt.title = "Type a house number";
  const navType = document.createElement("input");
  navType.className = "sheet-nav-type";
  navType.type = "text";
  navType.inputMode = "numeric";
  navType.autocomplete = "off";
  navType.maxLength = String(N).length + 1;
  navType.setAttribute("aria-label", "The house number to go to, 1 to " + N);
  navType.hidden = true;
  nav.querySelector(".sheet-nav-at").appendChild(navType);
  const typeOpen = () => {
    navType.value = String(front + 1);
    navType.hidden = false;
    nav.classList.add("typing");
    navType.focus();
    navType.select();
  };
  const typeClose = (goThere) => {
    if (navType.hidden) return;
    const n = parseInt(navType.value, 10);
    navType.hidden = true;
    nav.classList.remove("typing");
    if (goThere && n >= 1) go(Math.min(N, n) - 1);
  };
  navAt.addEventListener("click", typeOpen);
  navAt.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); typeOpen(); } });
  navType.addEventListener("input", () => { navType.value = navType.value.replace(/[^0-9]/g, ""); });
  navType.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); typeClose(true); navAt.focus(); }
    else if (e.key === "Escape") { e.preventDefault(); typeClose(false); navAt.focus(); }
    e.stopPropagation();
  });
  navType.addEventListener("blur", () => typeClose(true));
  nav.querySelectorAll(".sheet-nav-step").forEach((b) =>
    b.addEventListener("click", () => go(
      b.dataset.to === "first" ? 0 : b.dataset.to === "last" ? N - 1
        : Math.round(target) + Number(b.dataset.step))));

  // ============================================================
  // WHERE EVERYTHING STANDS
  // ============================================================
  let W = 0, H = 0, ratio = 1;
  let cx = 0, cy = 0, R = 0, span = 0, frontH = 0, frontW = 0, fine = 1, trim = 1, sideFall = SIDE_FALL;
  let narrow = false, phone = false;
  // THE ROOM the helix is laid out in: the window below the chrome, as it
  // always was, so the front house stands exactly where it did.
  let roomTop = 0, room = 0;
  function layout() {
    // THE HOUSES HAVE THE WHOLE WINDOW, top to bottom. The owner asked
    // for the axis to go "all the way up" and "all the way down", and for
    // a house turned away above or below not to "disappear midway through
    // the white" — which it did, cut off by the edge of a sheet that
    // began under the chrome and ended short of the foot. So the sheet is
    // pulled up to the window's top edge (a negative margin as tall as
    // the room the chrome takes) and runs to its foot; everything drawn
    // and everything clipped reaches the window's own edges; and the
    // helix itself is still laid out in the room below the chrome. The
    // page still does not scroll: it is exactly the window.
    sheet.style.marginTop = "";
    roomTop = sheet.getBoundingClientRect().top + window.scrollY;
    room = Math.max(420, Math.round(window.innerHeight - roomTop - 8));
    H = Math.round(roomTop + room + 8);
    sheet.style.marginTop = (-roomTop).toFixed(1) + "px";
    sheet.style.height = H + "px";
    // The way round stands at the middle of the room, where it stood.
    sheet.style.setProperty("--room-middle", (roomTop + room / 2).toFixed(1) + "px");
    W = sheet.clientWidth;
    cx = W / 2;
    cy = roomTop + room * 0.47;
    narrow = W < NARROW;
    phone = window.innerWidth < NARROW;
    span = room * (phone ? SPAN_PHONE : narrow ? SPAN_NARROW : SPAN);
    R = Math.min(W * (phone ? RADIUS_NARROW : RADIUS), RADIUS_MOST);
    frontH = phone
      ? Math.max(FRONT_NARROW_FEWEST, Math.min(FRONT_MOST, room * FRONT_NARROW, (W - 40) / SHAPE * 0.52))
      : Math.max(FRONT_FEWEST, Math.min(FRONT_MOST, room * FRONT, (W - 40) / SHAPE * 0.72));
    fine = phone ? FINE_NARROW : 1;
    trim = phone ? TRIM_NARROW : 1;
    sideFall = phone ? SIDE_FALL_NARROW : SIDE_FALL;
    frontW = frontH * SHAPE;
    ratio = Math.min(window.devicePixelRatio || 1, 2);    // a phone too, since 2026-10-01: a 3D drawing as sharp as the screen, up to two
    field.width = Math.round(W * ratio);
    field.height = Math.round(H * ratio);
    field.style.width = W + "px";
    field.style.height = H + "px";
    frames.forEach((frame) => {
      frame.style.width = frontW.toFixed(1) + "px";
      frame.style.height = frontH.toFixed(1) + "px";
    });
    place();
    draw(performance.now());
  }

  /** Where a house `d` houses from the front stands: on the window,
      how near the eye (1 in front, -1 right behind the axis), and how
      big it is drawn. */
  function spot(d) {
    const a = d * TURN;
    const z = Math.cos(a);
    return {
      x: cx + R * Math.sin(a),
      y: cy + d * span,
      z: z,
      // The front house as it is; the ones either side of it a little
      // smaller than a straight line through depth would draw them — the
      // owner asked for 06 and 08 "a little smaller" round 07 — and the
      // ones behind the axis smaller still.
      s: SMALLEST + (1 - SMALLEST) * Math.pow((z + 1) / 2, sideFall),
    };
  }

  // Where along the helix you are (`pos`) and where you are going
  // (`target`), in houses: 0 is the first house at the front.
  //
  // AN ADDRESS CAN NAME THE HOUSE TO BE AT: `#house-08` opens the view with
  // Tombstone at the front, and its neighbours come out of the axis round
  // it. It is where every house's return button leads (2026-09-29: "a
  // return button in case they pressed the button by accident"), so the
  // way back lands where the reader was.
  const asked = /^#house-(\d{1,3})$/.exec(window.location.hash);
  const startAt = asked ? Math.max(0, Math.min(N - 1, Number(asked[1]) - 1)) : 0;
  let pos = startAt, target = startAt;
  // THE FIELD ADAR'S WELLS MAKE (motifs.js), read once a frame in draw():
  // null while there are none, and otherwise where each point is drawn.
  let bend = null;
  const shown = frames.map(() => (REDUCE_MOTION ? 1 : 0));   // each house's arrival, 0 to 1
  let axisShown = REDUCE_MOTION ? 1 : 0;
  let helixShown = REDUCE_MOTION ? 1 : 0;
  let front = -1;

  // ONLY THE HOUSES THAT CAN BE SEEN ARE PLACED (2026-10-11 — "Houses is
  // going to house approximately 300 houses ... it needs to run smoothly"):
  // every frame used to place every house and every number on the axis, a
  // dozen styles each, whether it was on the window or a hundred houses
  // away. Now only the houses within reach of the window (`live`, worked
  // out from how far apart they stand) are placed, a house leaving that
  // reach is put away once, and a style is written only when it changes
  // (`put`). What is drawn is exactly what it was.
  const LIVE_MARGIN = 2;           // houses past the window's reach still placed
  // A view of a few dozen houses or fewer lays every one of them out, as it
  // always did — today's twelve among them — so their numbers stand on the
  // axis the whole way down it; only past that are those out of reach put
  // away.
  const ALL_UNDER = 24;
  const live = new Set();
  const was = frames.map(() => ({}));   // what each house and its number were last given
  const markWas = frames.map(() => ({}));
  function put(el, memo, key, value, write) {
    if (memo[key] === value) return;
    memo[key] = value;
    write(el, value);
  }
  const setTransform = (el, v) => { el.style.transform = v; };
  const setShown = (el, v) => { el.style.setProperty("--shown", v); };
  const setZ = (el, v) => { el.style.zIndex = v; };
  const setVis = (el, v) => { el.style.visibility = v; };
  const setTab = (el, v) => { el.tabIndex = v; };
  const setOpacity = (el, v) => { el.style.opacity = v; };
  const setBehind = (el, v) => { el.classList.toggle("behind", v); };
  const setFront = (el, v) => { el.classList.toggle("front", v); };
  const setOn = (el, v) => { el.classList.toggle("is-on", v); };
  // Out of reach, a house is not on the page at all (`away`, display: none):
  // no layer of its own, nothing laid out, and — its picture asked for
  // lazily — nothing loaded until it comes within reach.
  const setAway = (el, v) => { el.classList.toggle("away", v); };
  /** A house, and its number, put out of the way: out of reach of the window. */
  function putAway(i) {
    const m = was[i], k = markWas[i];
    m.seen = 0;
    put(frames[i], m, "away", true, setAway);
    put(marks[i], k, "away", true, setAway);
    put(frames[i], m, "vis", "hidden", setVis);
    put(frames[i], m, "tab", -1, setTab);
    put(frames[i], m, "shown", "0", setShown);
    put(marks[i], k, "op", "0", setOpacity);
    put(marks[i], k, "tab", -1, setTab);
    put(marks[i], k, "on", false, setOn);
  }
  /** How many houses either side of where you are can be on the window. */
  const reach = () => (N <= ALL_UNDER ? N : Math.ceil((H + frontH) / Math.max(1, span)) + LIVE_MARGIN);
  function place() {
    const far = reach();
    const lo = Math.max(0, Math.floor(pos - far)), hi = Math.min(N - 1, Math.ceil(pos + far));
    live.forEach((i) => { if (i < lo || i > hi) { live.delete(i); putAway(i); } });
    for (let i = lo; i <= hi; i++) { live.add(i); placeOne(i); }
    const now = Math.min(N - 1, Math.max(0, Math.round(pos)));
    if (now !== front) {
      front = now;
      navAt.textContent = String(now + 1).padStart(2, "0") + " / " + String(N).padStart(2, "0");
      navName.textContent = nameOf(frames[now]);
      sheet.dataset.front = String(now + 1);
    }
  }
  function placeOne(i) {
    const frame = frames[i], m = was[i];
    put(frame, m, "away", false, setAway);
    put(marks[i], markWas[i], "away", false, setAway);
    {
      const d = i - pos;
      const p = spot(d);
      const come = shown[i];
      // A house coming out of the axis starts ON the axis, level with
      // where it will stand, and travels out to its place along its
      // tether, fading up and growing only a little as it comes — the
      // front house is already where it stands, and must not be seen to
      // slide in from anywhere.
      const x = cx + (p.x - cx) * come;
      const s = p.s * (0.94 + 0.06 * come);
      // Faint the further round it is — and NOT faded as it nears the top
      // or the foot: it goes off the window's own edge. It used to fade
      // from partway down and was then cut off by the sheet's edge, under
      // the chrome, which is what "disappearing midway through the white"
      // was. Only once it is wholly off the window is it let go of.
      const half = frontH * s / 2 + 30;   // and its label under it
      const gone = p.y + half < 0 || p.y - half > H;
      let seen = gone ? 0 : come * (SIDE_FADE + (1 - SIDE_FADE) * Math.pow((p.z + 1) / 2, SIDE_FADE_FALL));
      // DRAWN IN BY ADAR'S WELLS (motifs.js): leaning towards the hole,
      // turned round it and shrunk — gently, a house being a house, and
      // never the one being rested on, which is under the pointer.
      let fx = x, fy = p.y, fs = s, fr = 0;
      if (bend && frame !== resting) {
        const w = bend(x, p.y);
        fx = x + (w.x - x) * 0.7; fy = p.y + (w.y - p.y) * 0.7;
        fs = s * Math.max(0.5, 1 - (1 - w.s) * 0.7);
        fr = w.turn * 0.5;
        seen *= 0.35 + 0.65 * w.a;
      }
      m.seen = seen;
      put(frame, m, "tf", "translate(" + (fx - frontW / 2).toFixed(1) + "px," +
        (fy - frontH / 2).toFixed(1) + "px) scale(" + fs.toFixed(4) + ")" + (fr ? " rotate(" + (fr * 57.3).toFixed(2) + "deg)" : ""), setTransform);
      put(frame, m, "shown", seen.toFixed(3), setShown);
      // In front of the particles or behind them, and the front house
      // above the others in front.
      const atFront = Math.abs(d) < 0.5;
      put(frame, m, "z", p.z < 0 ? "1" : atFront ? "4" : "3", setZ);
      put(frame, m, "behind", p.z < -0.05, setBehind);
      put(frame, m, "front", atFront, setFront);
      put(frame, m, "vis", seen < 0.02 ? "hidden" : "", setVis);
      put(frame, m, "tab", seen < 0.02 ? -1 : 0, setTab);

      const mark = marks[i], k = markWas[i];
      const my = p.y;
      let markSeen = Math.max(0, 1 - Math.abs(my - cy) / (room * 0.55)) * axisShown;
      let mx = cx + 12, mY = my - 9;
      if (bend) {
        const w = bend(cx + 20, my);
        mx += w.x - (cx + 20); mY += w.y - my;
        markSeen *= w.a;
      }
      // Placed whether or not it can be seen, as every number always was:
      // one not yet seen stood in the corner of the window, unplaced.
      put(mark, k, "tf", "translate(" + mx.toFixed(1) + "px," + mY.toFixed(1) + "px)", setTransform);
      put(mark, k, "op", markSeen > 0.001 ? markSeen.toFixed(3) : "0", setOpacity);
      put(mark, k, "on", atFront, setOn);
      put(mark, k, "tab", markSeen < 0.05 ? -1 : 0, setTab);
    }
  }

  // ============================================================
  // THE PARTICLES
  // ============================================================
  const axisSpecks = [];
  for (let n = 0; n < AXIS_SPECKS; n++) {
    // Gathered on the line and thinning away from it.
    axisSpecks.push({ y: random(), off: (random() + random() + random() - 1.5) * 7, size: 0.7 + random() * 1.5, lit: 0.3 + random() * 0.6 });
  }
  // THE DUST: a column of specks turning slowly round the axis, each at
  // its own height and reach, and turning with the helix as you travel —
  // which is what makes travelling read as the whole thing turning.
  const dust = [];
  for (let n = 0; n < DUST; n++) {
    dust.push({ a: random() * Math.PI * 2, y: random() * 2 - 1, r: 0.12 + 0.98 * Math.pow(random(), 0.7),
      size: 0.6 + random() * 1.3, lit: 0.3 + random() * 0.7 });
  }
  // A house's spoke is made the first time it is drawn (its own seed, so it
  // is the same spoke whenever it is made), not three hundred at the start.
  const spokes = [];
  function spokeOf(i) {
    if (spokes[i]) return spokes[i];
    let s2 = 2409 + i * 7919;
    const rnd = () => { s2 = (s2 * 16807) % 2147483647; return (s2 - 1) / 2147483646; };
    return (spokes[i] = Array.from({ length: SPOKE_PARTS }, () => ({
      q: rnd(), r: Math.pow(rnd(), 0.6) * SPOKE_WIDTH, phi: rnd() * Math.PI * 2,
      v: 0.04 + rnd() * 0.09, size: 0.7 + rnd() * 0.9, lit: 0.45 + rnd() * 0.55,
    })));
  }
  // THE BRIGHT SPECKS RIDING THE STRANDS, in a stretch of the helix round
  // where you are (FLOW_REACH houses either way, wrapping), so there are as
  // many of them in view however many houses there are. They were spread
  // along the whole helix, and three hundred houses would have thinned them
  // to nothing.
  const FLOW_REACH = 3.2;
  const flow = [];
  for (let n = 0; n < 24; n++) flow.push({ u: random() * FLOW_REACH * 2 - FLOW_REACH, v: 0.06 + random() * 0.12, strand: n % 2 });
  const bursts = [];  // specks thrown out as a house arrives
  let corners = null; // where the corners stand, eased
  let px = -9999, py = -9999;
  // WHERE THE POINTER HAS BEEN, for the afterglow: points along its way,
  // each with the moment it was last there. `lit` is the ones still
  // glowing this frame, each with how much.
  const trail = [];
  let lit = [];
  const glowOf = (age) => age <= GLOW_HOLD ? 1
    : Math.max(0, 1 - (age - GLOW_HOLD) / GLOW_FADE) ** 2;

  const INK = getComputedStyle(document.body).getPropertyValue("--ink-rgb").trim() || "23, 23, 15";
  function speck(x, y, size, a) {
    if (bend) {
      const w = bend(x, y);
      x = w.x; y = w.y; size *= w.s; a *= w.a;
    }
    if (a <= 0.01 || x < -10 || x > W + 10 || y < -10 || y > H + 10) return;
    // Specks near the pointer are drawn plainer — and so, for a moment,
    // are the ones it has just passed over.
    let near = Math.max(0, 1 - Math.hypot(x - px, y - py) / HAND_REACH);
    for (let k = 0; k < lit.length; k++) {
      const p = lit[k];
      const dx = x - p.x, dy = y - p.y;
      if (dx > HAND_REACH || dx < -HAND_REACH || dy > HAND_REACH || dy < -HAND_REACH) continue;
      const here = (1 - Math.sqrt(dx * dx + dy * dy) / HAND_REACH) * p.glow;
      if (here > near) near = here;
    }
    ink.globalAlpha = Math.min(1, a * (1 + near * 1.4));
    const s = size * fine * (1 + near * 0.5);
    ink.fillRect(x - s / 2, y - s / 2, s, s);
  }

  /** THE SPOKES — see SPOKE_* above. Drawn in two passes, so the half of
      each that stands behind the axis is drawn behind it: `behind` says
      which half this pass draws. A house arriving comes out along its
      spoke, the spoke growing with it. */
  function spokesPass(t, behind) {
    live.forEach((i) => {
      const d = i - pos;
      if (Math.abs(d) > 2.6 || !shown[i]) return;
      const a = d * TURN, sa = Math.sin(a), ca = Math.cos(a);
      const y0 = cy + d * span;
      const reach = R * shown[i];
      const fade = Math.pow(Math.max(0, 1 - Math.abs(d) / 2.6), 0.7) * shown[i] * helixShown;
      const pulse = REDUCE_MOTION ? -1 : (t * 0.8 + i * 0.17) % 1;
      const twist = REDUCE_MOTION ? 0 : t * SPOKE_TWIST;
      spokeOf(i).forEach((s) => {
        const q = REDUCE_MOTION ? s.q : (s.q + t * s.v) % 1;
        // Along the spoke in the helix's own space, then off it on a ring
        // round it — thin at the axis, fullest part way out.
        const rad = s.r * trim * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, q * 1.15)));
        const phi = s.phi + twist;
        const z = q * reach * ca - rad * Math.sin(phi) * sa;
        if ((z < 0) !== behind) return;
        const x = cx + q * reach * sa + rad * Math.sin(phi) * ca;
        const y = y0 + rad * Math.cos(phi);
        const near = Math.max(0, Math.min(1, (z / R + 1) / 2));
        const hot = pulse >= 0 ? Math.max(0, 1 - Math.abs(q - pulse) * 9) : 0;
        speck(x, y, s.size * (0.7 + 1.0 * near) + hot * 1.2, (0.2 + 0.65 * near + hot * 0.35) * s.lit * fade);
      });
    });
  }

  function draw(now) {
    if (!ink || !W) return;
    const t = now / 1000;
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    ink.clearRect(0, 0, W, H);
    ink.fillStyle = "rgb(" + INK + ")";
    bend = window.HouseMotifs && window.HouseMotifs.bend ? window.HouseMotifs.bend() : null;
    /** The axis from one height to another, as a line through the field. */
    const bentAxis = (from, to) => {
      ink.beginPath();
      for (let y = from, first = true; ; y = Math.min(to, y + 6), first = false) {
        const w = bend(cx, y);
        if (first) ink.moveTo(w.x, w.y); else ink.lineTo(w.x, w.y);
        if (y >= to) break;
      }
    };

    // Which of the places the pointer has passed are still glowing.
    const clock = now / 1000;
    while (trail.length && glowOf(clock - trail[0].at) <= 0) trail.shift();
    lit = REDUCE_MOTION ? [] : trail.map((p) => ({ x: p.x, y: p.y, glow: glowOf(clock - p.at) }));

    // THE AXIS, from the very top of the window to its very foot: drawn
    // out from the middle to both ends as the page arrives — its light,
    // its line, and the pulses running down it.
    const top = cy - (cy + 20) * axisShown;
    const foot = cy + (H - cy + 20) * axisShown;
    // The half of every spoke that stands behind the axis, before it.
    spokesPass(t, true);
    const glow = ink.createLinearGradient(cx - AXIS_GLOW, 0, cx + AXIS_GLOW, 0);
    glow.addColorStop(0, "rgba(" + INK + ", 0)");
    glow.addColorStop(0.5, "rgba(" + INK + ", " + AXIS_GLOW_LIT + ")");
    glow.addColorStop(1, "rgba(" + INK + ", 0)");
    ink.globalAlpha = axisShown;
    ink.fillStyle = glow;
    ink.fillRect(cx - AXIS_GLOW, top, AXIS_GLOW * 2, foot - top);
    if (!REDUCE_MOTION) {
      const lap = H + 40 + PULSE_LEN;
      for (let k = 0; k < AXIS_PULSES; k++) {
        const y = -20 + ((t * PULSE_SPEED + k * lap / AXIS_PULSES) % lap);
        const tail = ink.createLinearGradient(0, y - PULSE_LEN, 0, y);
        tail.addColorStop(0, "rgba(" + INK + ", 0)");
        tail.addColorStop(1, "rgba(" + INK + ", " + PULSE_LIT + ")");
        ink.fillStyle = tail;
        const from = Math.max(top, y - PULSE_LEN), to = Math.min(foot, y);
        if (to > from && bend) {
          ink.strokeStyle = tail; ink.lineWidth = 2;
          bentAxis(from, to); ink.stroke();
        } else if (to > from) ink.fillRect(cx - 1, from, 2, to - from);
      }
    }
    ink.fillStyle = "rgb(" + INK + ")";
    ink.globalAlpha = AXIS_LINE_LIT * axisShown;
    if (bend) {
      ink.strokeStyle = "rgb(" + INK + ")"; ink.lineWidth = AXIS_LINE;
      bentAxis(top, foot); ink.stroke();
    } else ink.fillRect(cx - AXIS_LINE / 2, top, AXIS_LINE, foot - top);
    // Its ticks travel with you: one every quarter house, a long one at
    // each house.
    const quarter = span / 4;
    const shift = pos * span;
    for (let k = Math.ceil((top - cy + shift) / quarter); k <= Math.floor((foot - cy + shift) / quarter); k++) {
      const y = cy + k * quarter - shift;
      const long = ((k % 4) + 4) % 4 === 0;
      ink.globalAlpha = (long ? 0.7 : 0.34) * axisShown;
      if (bend) {
        const w = bend(cx, y), half = (long ? 9 : 4.5) * w.s;
        ink.globalAlpha *= w.a;
        ink.fillRect(w.x - half, w.y, half * 2, 1);
      } else ink.fillRect(cx - (long ? 9 : 4.5), y, long ? 18 : 9, 1);
    }
    // Specks falling down it, always.
    for (const a of axisSpecks) {
      const y = ((a.y * H + (REDUCE_MOTION ? 0 : t * FALL * (0.6 + a.lit))) % H + H) % H;
      if (y < top || y > foot) continue;
      const bright = 1 - Math.abs(y - cy) / (H * 0.7);
      speck(cx + a.off, y, a.size, a.lit * (0.25 + bright) * 0.55 * axisShown);
    }

    // THE HELIX comes second, once the axis is drawn: its strands wind
    // out along the axis from the middle, up and down at once, the dust
    // gathering round it as they go (`helixShown`).
    const wound = helixShown * 3;

    // THE DUST, behind and in front of the axis alike.
    // Fewer on a narrow window, and fewer still on a phone (a third, since
    // 2026-10-12; under half, 0.45, until then).
    const many = phone ? Math.round(DUST * 0.33) : narrow ? Math.round(DUST * 0.45) : DUST;
    const column = H * 1.4;
    for (let n = 0; n < many; n++) {
      const d = dust[n];
      const a = d.a + (REDUCE_MOTION ? 0 : t * DUST_SPIN) + pos * TURN * 0.5;
      const y = cy + ((((d.y * column / 2 - pos * span * 0.6) % column) + column * 1.5) % column) - column / 2;
      const z = Math.cos(a);
      const depth = (z + 1) / 2;
      speck(cx + R * 1.1 * d.r * Math.sin(a), y, d.size * (0.6 + depth * 0.8), d.lit * (0.07 + 0.28 * depth) * helixShown);
    }

    // THE HELIX: two strands, one either side of the axis, winding
    // through where the houses stand.
    const from = pos - Math.min(3, wound), to = pos + Math.min(3, wound);
    for (let u = Math.floor(from / STRAND_STEP) * STRAND_STEP; u < to; u += STRAND_STEP) {
      const d = u - pos;
      // The growing ends are drawn brighter, so the strands are seen to
      // wind out rather than simply fade up.
      const tip = helixShown < 1 ? Math.max(0, 1 - (wound - Math.abs(d)) * 4) : 0;
      for (let strand = 0; strand < 2; strand++) {
        const a = d * TURN + strand * Math.PI;
        const z = Math.cos(a);
        const x = cx + R * Math.sin(a);
        const y = cy + d * span;
        const depth = (z + 1) / 2;
        const fade = Math.max(0, 1 - Math.abs(d) / 2.6);
        // A little stronger since the night of 2026-09-25 — "slightly
        // emphasizing the spiral line guiding the houses".
        speck(x, y, 1.1 + depth * 1.8 + tip * 1.4, ((0.22 + 0.72 * depth) * fade + tip * 0.5) * (strand ? 0.7 : 1));
      }
    }
    // Bright specks travelling along the strands.
    for (const f of flow) {
      if (!REDUCE_MOTION) f.u += f.v * 0.016;
      // Kept within reach of where you are, coming round from the far end.
      const lap = FLOW_REACH * 2;
      f.u = pos - FLOW_REACH + ((((f.u - (pos - FLOW_REACH)) % lap) + lap) % lap);
      if (f.u < -2 || f.u > N + 1) continue;
      const d = f.u - pos;
      if (Math.abs(d) > 2.6 || Math.abs(d) > wound) continue;
      const a = d * TURN + f.strand * Math.PI;
      const z = Math.cos(a);
      speck(cx + R * Math.sin(a), cy + d * span, 1.6 + z, (0.35 + 0.5 * (z + 1) / 2) * (1 - Math.abs(d) / 2.6) * helixShown);
    }

    // THE SPOKES, the half of each standing in front of the axis.
    spokesPass(t, false);

    // THE CORNERS, round the front house and its label. Where they stand
    // is read off the page (the label grows a line when the house is
    // rested on) and eased, so they follow rather than jump.
    const f = Math.round(pos);
    if (Math.abs(f - pos) < 0.35 && shown[f] > 0.5) {
      const settle = (1 - Math.abs(f - pos) / 0.35) * shown[f];
      const fr = frames[f];
      const at = ink.canvas.getBoundingClientRect();
      let l = Infinity, tp = Infinity, r = -Infinity, b = -Infinity;
      for (const el of [fr, fr.querySelector(".sheet-caption"), fr.querySelector(".sheet-number")]) {
        const q = el && el.getBoundingClientRect();
        if (!q || !q.width) continue;
        l = Math.min(l, q.left); tp = Math.min(tp, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
      }
      const want = { l: l - at.left, t: tp - at.top, r: r - at.left, b: b - at.top };
      if (!corners || corners.f !== f || REDUCE_MOTION) corners = { f, ...want };
      else for (const k of ["l", "t", "r", "b"]) corners[k] += (want[k] - corners[k]) * 0.18;
      const out = CORNER_OUT * trim + (REDUCE_MOTION ? 0 : Math.sin(t * 1.4) * 2 * trim);
      const grow = 1 - Math.pow(1 - settle, 3);
      [[corners.l - out, corners.t - out, 1, 1], [corners.r + out, corners.t - out, -1, 1],
        [corners.l - out, corners.b + out, 1, -1], [corners.r + out, corners.b + out, -1, -1]]
        .forEach(([x, y, sx, sy], k) => {
          // A light runs out along both arms, each corner on its own beat.
          const run = REDUCE_MOTION ? -1 : (t * 0.55 + k * 0.25) % 1;
          speck(x, y, 2.6, 0.85 * settle);
          for (let d = CORNER_STEP * trim; d <= CORNER_LEG * trim * grow; d += CORNER_STEP * trim) {
            const q = d / (CORNER_LEG * trim);
            const hot = run >= 0 ? Math.max(0, 1 - Math.abs(q - run) * 6) : 0;
            const a = (0.78 - 0.34 * q + hot * 0.3) * settle;
            speck(x + sx * d, y, 1.4 + hot, a);
            speck(x, y + sy * d, 1.4 + hot, a);
          }
        });
    }

    // THE BURSTS, from houses arriving.
    for (let k = bursts.length - 1; k >= 0; k--) {
      const b = bursts[k];
      const age = (now - b.at) / 1000;
      if (age > b.life) { bursts.splice(k, 1); continue; }
      const q = age / b.life;
      const e = 1 - Math.pow(1 - q, 3);
      speck(b.x + b.dx * e, b.y + b.dy * e, b.size, (1 - q) * 0.7);
    }
    ink.globalAlpha = 1;
    attach(t);
  }

  /** NOTHING IS DRAWN OVER A HOUSE, and every spoke is TIED ON at its edge.
      The owner (2026-09-26): "make the particles ... not go in front of the
      house, i want them to attach to the house". A house turned away stands
      under this canvas (it is further back than the specks round it), so a
      strand, the dust or its own spoke used to cross its picture; now the
      particles are taken back out of every house's box — picture and label
      — as fully as the house is there to hide them (`--shown`), and where
      a spoke meets the edge of its house a small tie is drawn: a square of
      specks sitting on the edge, a registration mark on what it holds. */
  function attach(t) {
    const at = ink.canvas.getBoundingClientRect();
    const boxes = [];
    live.forEach((i) => {
      const frame = frames[i];
      if (was[i].vis === "hidden") return;
      const there = Math.min(1, (was[i].seen || 0) * 3);
      if (there < 0.02) return;
      const r = frame.getBoundingClientRect();
      if (!r.width || r.bottom < at.top || r.top > at.bottom) return;
      boxes.push({ i, there, l: r.left - at.left, t: r.top - at.top, r: r.right - at.left, b: r.bottom - at.top });
      for (const sel of [".sheet-caption", ".sheet-number"]) {
        const el = frame.querySelector(sel);
        const q = el && el.getBoundingClientRect();
        if (q && q.width) boxes.push({ i: -1, there, l: q.left - at.left, t: q.top - at.top, r: q.right - at.left, b: q.bottom - at.top });
      }
    });
    ink.globalCompositeOperation = "destination-out";
    ink.fillStyle = "#000";
    for (const b of boxes) {
      ink.globalAlpha = b.there;
      ink.fillRect(b.l - ATTACH_PAD, b.t - ATTACH_PAD, b.r - b.l + ATTACH_PAD * 2, b.b - b.t + ATTACH_PAD * 2);
    }
    ink.globalCompositeOperation = "source-over";
    ink.fillStyle = "rgb(" + INK + ")";
    // THE TIES: where a spoke's line comes to its house's near edge.
    for (const b of boxes) {
      if (b.i < 0 || !shown[b.i]) continue;
      const d = b.i - pos;
      if (Math.abs(d) > 2.6) continue;
      const sa = Math.sin(d * TURN);
      const reach = R * shown[b.i] * sa;           // how far across the spoke runs
      const y = cy + d * span;
      const edge = reach > 0 ? b.l - ATTACH_PAD : b.r + ATTACH_PAD;
      if (Math.abs(reach) < Math.abs(edge - cx) || y < b.t || y > b.b) continue;
      const fade = Math.pow(Math.max(0, 1 - Math.abs(d) / 2.6), 0.7) * shown[b.i] * helixShown * b.there;
      const beat = REDUCE_MOTION ? 0 : Math.max(0, Math.sin(t * 2.2 + b.i));
      const side = TIE_SIDE * trim;
      for (let k = 0; k <= 4; k++) {
        const u = -side + (k / 4) * side * 2;
        speck(edge - side, y + u, 1.2, 0.8 * fade);
        speck(edge + side, y + u, 1.2, 0.8 * fade);
        speck(edge + u, y - side, 1.2, 0.8 * fade);
        speck(edge + u, y + side, 1.2, 0.8 * fade);
      }
      speck(edge, y, 2 + beat * 0.8, (0.85 + beat * 0.15) * fade);
    }
    ink.globalAlpha = 1;
  }

  // ============================================================
  // RUNNING — while the Houses view is on the page
  // ============================================================
  let last = 0, snapAt = 0, looping = false;
  const sheetView = sheet.closest(".view");
  function loop(now) {
    if (!sheet.offsetParent) { looping = false; letGoAuto(); return; }   // the other view is showing
    // GOING TO THE FRAGRANCES, the helix is held where it stands while it
    // fades out (2026-12-12): drawn every frame as it went, it took the
    // frames the crossing needed, and on a slow machine the crossing
    // stuttered (a test of it failed now and then, for that). It is
    // fading and soft; nothing in it needs to move.
    if (sheetView && sheetView.classList.contains("crossing") && document.body.classList.contains("view-fragrances")) {
      last = now;
      requestAnimationFrame(loop);
      return;
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (snapAt && now > snapAt && !dragging) {
      snapAt = 0;
      target = Math.round(target);
    }
    if (REDUCE_MOTION) pos = target;
    else pos += (target - pos) * (1 - Math.exp(-dt * EASE));
    if (Math.abs(target - pos) < 0.0005) pos = target;
    place();
    draw(now);
    autoRest(now);
    if (REDUCE_MOTION && pos === target && !snapAt && !bursts.length && resting) { looping = false; return; }
    requestAnimationFrame(loop);
  }
  function wake() {
    if (looping) return;
    looping = true;
    last = 0;
    requestAnimationFrame(loop);
  }
  // Coming back to the Houses view from the other one.
  new MutationObserver(wake).observe(sheet.closest(".view") || sheet, { attributes: true, attributeFilter: ["hidden", "class"] });

  /** Travel to house `i`, the nearest end if it is off either end. */
  function go(i) {
    target = Math.max(0, Math.min(N - 1, i));
    snapAt = 0;
    wake();
  }

  // ============================================================
  // TRAVELLING
  // ============================================================
  // THE WHEEL: along the helix, not down the page.
  sheet.addEventListener("wheel", (e) => {
    if (!sheet.classList.contains("drawn")) return;
    e.preventDefault();
    const dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    const scale = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? H : 1;
    target = Math.max(-0.35, Math.min(N - 1 + 0.35, target + dy * scale * WHEEL));
    snapAt = performance.now() + SNAP_MS;
    wake();
  }, { passive: false });

  // DRAGGING, with a finger or the mouse: the helix follows the hand.
  let dragging = false, dragFrom = 0, dragTarget = 0, dragged = false, dragId = null;
  sheet.addEventListener("pointerdown", (e) => {
    if (!sheet.classList.contains("drawn") || e.button !== 0) return;
    if (e.target.closest(".sheet-nav, .sheet-axis-no")) return;
    dragging = true;
    dragged = false;
    dragFrom = e.clientY;
    dragTarget = target;
    dragId = e.pointerId;
  });
  /** Leave where the pointer was on its trail, to go on glowing a
      moment after it has moved on. Points are kept a little apart, and
      one the pointer is still standing on is simply kept fresh. */
  function mark(x, y) {
    if (REDUCE_MOTION || x < -999) return;
    const at = performance.now() / 1000;
    const last = trail[trail.length - 1];
    if (last && Math.hypot(last.x - x, last.y - y) < 14) { last.x = x; last.y = y; last.at = at; return; }
    trail.push({ x: x, y: y, at: at });
    if (trail.length > 160) trail.shift();
  }
  window.addEventListener("pointermove", (e) => {
    const box = sheet.getBoundingClientRect();
    mark(px, py);
    px = e.clientX - box.left;
    py = e.clientY - box.top;
    mark(px, py);
    if (!dragging || e.pointerId !== dragId) return;
    const dy = e.clientY - dragFrom;
    if (Math.abs(dy) > 6) dragged = true;
    if (!dragged) return;
    target = Math.max(-0.35, Math.min(N - 1 + 0.35, dragTarget - dy / span));
    wake();
  }, { passive: true });
  // The pointer leaving the window leaves its glow behind it, going out.
  document.addEventListener("pointerleave", () => { mark(px, py); px = -9999; py = -9999; wake(); });
  const letGo = (e) => {
    if (!dragging || (e && e.pointerId !== dragId)) return;
    dragging = false;
    if (dragged) { snapAt = performance.now(); wake(); }
  };
  window.addEventListener("pointerup", letGo);
  window.addEventListener("pointercancel", letGo);

  // THE KEYS, while nothing that takes typing has them.
  document.addEventListener("keydown", (e) => {
    if (!sheet.offsetParent || !sheet.classList.contains("drawn")) return;
    if (e.target.closest && e.target.closest("input, textarea, [contenteditable]")) return;
    if (document.body.classList.contains("menu-open")) return;
    const at = Math.round(target);
    let to = null;
    if (e.key === "ArrowDown" || e.key === "ArrowRight" || e.key === "PageDown") to = at + 1;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft" || e.key === "PageUp") to = at - 1;
    else if (e.key === "Home") to = 0;
    else if (e.key === "End") to = N - 1;
    if (to === null) return;
    e.preventDefault();
    go(to);
  });

  // ============================================================
  // THE ARRIVAL — the axis drawn out, and the houses coming out of it
  // ============================================================
  function arrive() {
    sheet.classList.add("settled");
    if (REDUCE_MOTION) {
      frames.forEach((frame) => frame.classList.add("landed"));
      finish();
      wake();
      return;
    }
    const t0 = performance.now();
    // First the axis, then the helix, and only then the houses — in
    // order, 01 first, which is also the one at the front (or, opened at
    // a house, that one first and then outwards from it).
    // The houses wait for the page's faces — so their labels do not change
    // size under houses already on their way out — but only as long as
    // FONTS_MS from the start, and the axis and the helix never do.
    let housesFrom = AXIS_MS + HELIX_MS;
    const startOf = (i) => housesFrom + Math.min(Math.abs(i - startAt), EMERGE_FAR) * EMERGE_STEP;
    const burst = (i) => {
      const p = spot(i - pos);
      for (let k = 0; k < 26; k++) {
        const a = random() * Math.PI * 2, far = 30 + random() * 90;
        bursts.push({ x: cx, y: p.y, dx: (p.x - cx) * 0.8 + Math.cos(a) * far, dy: Math.sin(a) * far * 0.7,
          size: 1 + random() * 1.6, at: performance.now(), life: 0.7 + random() * 0.6 });
      }
    };
    const burstDone = frames.map(() => false);
    const step = (now) => {
      const t = now - t0;
      if (!facesIn && t >= housesFrom && t < FONTS_MS) housesFrom = t;
      // ... and the controls come in with them.
      if (t >= housesFrom) document.body.classList.add("sheet-named");
      axisShown = 1 - Math.pow(1 - Math.min(1, t / AXIS_MS), 3);
      helixShown = 1 - Math.pow(1 - Math.max(0, Math.min(1, (t - AXIS_MS) / HELIX_MS)), 2);
      let all = true;
      frames.forEach((frame, i) => {
        const q = Math.max(0, Math.min(1, (t - startOf(i)) / EMERGE_MS));
        if (q > 0 && !burstDone[i]) {
          burstDone[i] = true;
          if (Math.abs(i - startAt) <= EMERGE_FAR) burst(i);
          frame.classList.add("landed");
        }
        shown[i] = 1 - Math.pow(1 - q, 3);
        if (q < 1) all = false;
      });
      if (!all || t < AXIS_MS + HELIX_MS) { requestAnimationFrame(step); return; }
      finish();
    };
    requestAnimationFrame(step);
    wake();
  }
  function finish() {
    axisShown = 1;
    helixShown = 1;
    shown.fill(1);
    sheet.classList.add("drawn");
    document.body.classList.add("sheet-named");
    wake();
  }

  // ============================================================
  // RESTING ON A HOUSE
  // ============================================================
  let resting = null;
  function rest(frame) {
    if (resting === frame) return;
    if (resting) resting.classList.remove("hot");
    resting = frame;
    frame.classList.add("hot");
    sheet.classList.add("musing");
    // THE WHOLE PAGE, not round the house: the motifs are handed no
    // house to keep clear of, and they stand BEHIND the houses (the
    // stylesheet puts their canvas under everything) — so they read as
    // the page itself answering, rather than as something hovering over
    // it. Nothing else on the page is blurred or dimmed while they come.
    // The houses that can be seen are handed over all the same, so that
    // anything WRITTEN — Tombstone's names — is kept off them.
    // Each house with its label under it, which stands outside the
    // picture's own box.
    const around = [...live].filter((i) => was[i].vis !== "hidden" && (was[i].seen || 0) > 0.1).map((i) => frames[i])
      .map((f) => [f, f.querySelector(".sheet-caption"), f.querySelector(".sheet-number")].filter(Boolean)
        .map((el) => el.getBoundingClientRect())
        .reduce((u, r) => ({ left: Math.min(u.left, r.left), right: Math.max(u.right, r.right),
          top: Math.min(u.top, r.top), bottom: Math.max(u.bottom, r.bottom) })));
    if (window.HouseMotifs) window.HouseMotifs.start(frame.dataset.motif, null, around);
  }
  function leave(frame) {
    if (resting !== frame) return;
    resting = null;
    frame.classList.remove("hot");
    sheet.classList.remove("musing");
    if (window.HouseMotifs) window.HouseMotifs.stop();
    stillSince = 0;
    wake();
  }

  // THE HOUSE AT THE FRONT, AND ONLY IT (2026-10-03: "Make the animations
  // be automatic in SD whenever one of the perfumes is in the middle. not
  // just hover"; and 2026-10-20: "For the laptop, I want you to remove a
  // hover animation, and only keep the SD animations where if you have a
  // house selected in the middle of the spiral, then that house's animation
  // plays. The same way with the phone please"). Once the helix has come to
  // rest with a house at the front — AUTO_REST_MS after it stops — that
  // house's motifs come up; travelling on lets them go, and the next house's
  // come up when it stops in its turn. The hand sets nothing off: pointing
  // at a house, or a finger on one, brings up its line about itself and no
  // more (until 2026-10-20 a house the hand rested on took the motifs while
  // it was there). Not while the page is being searched or left, nor before
  // it has been drawn.
  const AUTO_REST_MS = 650;
  // (`?rest=off` on the address brings no house's motifs up at all — for
  // the tests that measure the houses themselves, which ADAR's wells turn)
  const AUTO_REST = !/[?&]rest=off\b/.test(location.search);
  let stillSince = 0;
  function letGoAuto() {
    if (resting) leave(resting);
  }
  function autoRest(now) {
    if (!AUTO_REST) return;
    // A PRESS IS NOT A DRAG (2026-10-11, later — "why when you click the
    // birds they disappear and restart?"): the pointer pressed and let go
    // where it was moves nothing, and lets go of nothing — it counted as a
    // drag from the moment it went down, so the house at the front was let
    // go, its motifs faded, and they came up again from the start once the
    // press was over. Only a drag that has moved the helix (`dragged`) does.
    const still = pos === target && Number.isInteger(target) && !(dragging && dragged) && !snapAt;
    if (!still) { stillSince = 0; letGoAuto(); return; }
    if (!sheet.classList.contains("drawn") || sheet.classList.contains("searching") ||
        document.body.classList.contains("sheet-leaving")) return;
    const frame = frames[Math.round(target)];
    if (!frame || resting === frame) return;
    if (!stillSince) stillSince = now;
    if (REDUCE_MOTION || now - stillSince >= AUTO_REST_MS) rest(frame);
  }
  frames.forEach((frame, i) => {
    // Tabbing to a house brings it to the front, where it rests by itself.
    frame.addEventListener("focus", () => {
      if (Math.round(target) !== i) go(i);
    });

    // PRESSING A HOUSE. A house not at the front is brought there; the
    // one at the front steps the page back and is opened. A press that
    // was the end of a drag is neither.
    frame.addEventListener("click", (e) => {
      if (dragged) { e.preventDefault(); dragged = false; return; }
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (Math.round(pos) !== i || Math.abs(pos - i) > 0.2) {
        e.preventDefault();
        go(i);
        return;
      }
      if (REDUCE_MOTION) return;
      e.preventDefault();
      const href = frame.href;
      frame.classList.add("chosen");
      document.body.classList.add("sheet-leaving");
      setTimeout(() => { window.location.href = href; }, LEAVE_MS);
    });
  });
  window.addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    document.body.classList.remove("sheet-leaving");
    frames.forEach((frame) => frame.classList.remove("chosen", "hot"));
    sheet.classList.remove("musing");
    resting = null;
    stillSince = 0;
    if (window.HouseMotifs) window.HouseMotifs.stop(true);
  });

  // ============================================================
  // SEARCH
  //
  // This page's own search looks over THIS CATEGORY: the houses and
  // every fragrance in them, which are both already in the page (the
  // fragrances view carries the lot). It is forgiving — "murkwod" finds
  // Murkwood — and it says WHERE each answer lives. A house it finds is
  // brought round to the front of the helix.
  //
  // What it cannot answer it hands to the site's own search page with
  // the question in the address.
  // ============================================================
  const search = document.querySelector(".sheet-search");
  if (search) {
    const fieldIn = search.querySelector(".sheet-search-field");
    const trigger = search.querySelector(".sheet-search-trigger");
    const found = document.createElement("div");
    found.className = "sheet-found";
    found.setAttribute("aria-live", "polite");
    search.appendChild(found);

    // WHAT IT LOOKS FOR (2026-11-07 — "I want the search option to exclude
    // the descrption of the houses. ataraxia is simply ataraxia ... I want
    // this search to be dynamic, and include fragrances and houses. make
    // sure to assign a category that is visible, such that it would be
    // HOUSE: ataraxia ... below the search bar, in small, make it available
    // to select whether you wanna search for house or perfume, and make it
    // default to house"): the houses by their names alone, off the frames,
    // and every perfume on the site by its name, from the Perfumers ledger
    // (perfumers-data.js, fetched while the page is idle and read the
    // first time the search is opened). Each answer says what it is.
    const kindBox = search.querySelector(".sheet-search-kind");
    let kind = "house";
    const HOUSES = frames.map((frame, i) => ({ kind: "house", name: nameOf(frame), href: frame.dataset.open === "no" ? null : frame.getAttribute("href"), i }));
    let PERFUMES = null, loading = false;
    const buildPerfumes = () => {
      const D = window.PERFUMERS_DATA;
      if (!D) { PERFUMES = []; return; }
      const houseName = {};
      D.houses.forEach((h) => { houseName[h.id] = h.name; });
      PERFUMES = D.perfumes.filter((x) => x.at).map((x) => ({ kind: "perfume", name: x.n, house: houseName[x.h] || "", href: (window.SITE_ROOT || "") + x.at }));
    };
    const loadPerfumes = () => {
      if (PERFUMES || loading) return;
      if (window.PERFUMERS_DATA) { buildPerfumes(); return; }
      const link = document.querySelector("link.sheet-perfumes");
      if (!link) { PERFUMES = []; return; }
      loading = true;
      const tag = document.createElement("script");
      tag.src = link.href;
      tag.onload = tag.onerror = () => { loading = false; buildPerfumes(); applySearch(); };
      document.head.appendChild(tag);
    };
    // a name that holds what is typed first, the ones that begin with it
    // before the rest; only when none does, the near misses ("murkwod")
    const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const exactOf = (term, text) => {
      const q = plain(term), t = plain(text);
      if (t.startsWith(q)) return 3;
      if (t.split(/[^a-z0-9]+/).some((w) => w.startsWith(q))) return 2.5;
      return t.indexOf(q) >= 0 ? 2 : 0;
    };
    const nearOf = (term, text) => (window.SiteSearch ? Math.min(1, window.SiteSearch.score(term, text)) : 0);
    const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

    const applySearch = () => {
      const term = fieldIn.value.trim();
      sheet.classList.toggle("searching", term.length > 0);
      const pool = kind === "house" ? HOUSES : (PERFUMES || []);
      let hits = term ? pool.map((it) => ({ it, s: exactOf(term, it.name) })).filter((h) => h.s > 0) : [];
      if (term && !hits.length) hits = pool.map((it) => ({ it, s: nearOf(term, it.name) })).filter((h) => h.s > 0);
      hits = hits.sort((x, y) => y.s - x.s || x.it.name.localeCompare(y.it.name)).slice(0, 8);

      // The houses that do not answer step back — for a perfume, the houses
      // it is not in — and the first that does is brought round to the front.
      let firstMatch = -1;
      const wanted = kind === "house" ? new Set(hits.map((h) => h.it.i))
        : new Set(frames.map((f, i) => i).filter((i) => hits.some((h) => sameName(h.it.house, HOUSES[i].name))));
      frames.forEach((frame, i) => {
        const match = !term || wanted.has(i);
        frame.classList.toggle("dimmed", Boolean(term) && !match);
      });
      if (hits.length) {
        const top = hits[0].it;
        firstMatch = kind === "house" ? top.i : HOUSES.findIndex((h) => sameName(h.name, top.house));
      }
      if (firstMatch >= 0) go(firstMatch);

      found.innerHTML = "";
      search.classList.toggle("has-found", hits.length > 0);
      hits.forEach(({ it }) => {
        const row = document.createElement(it.href ? "a" : "div");
        row.className = "sheet-found-row";
        if (it.href) row.href = it.href;
        const what = document.createElement("span");
        what.className = "sheet-found-what";
        const k = document.createElement("b");
        k.className = "sheet-found-kind";
        k.textContent = (it.kind === "house" ? "House" : "Perfume") + ": ";
        what.append(k, document.createTextNode(it.name));
        row.appendChild(what);
        if (it.kind === "perfume" && it.house) {
          const where = document.createElement("span");
          where.className = "sheet-found-where";
          where.textContent = it.house;
          row.appendChild(where);
        }
        found.appendChild(row);
      });
      if (term && !hits.length) {
        const none = document.createElement("p");
        none.className = "sheet-found-none";
        none.textContent = kind === "perfume" && !PERFUMES ? "Reading the perfumes…"
          : "No " + kind + " here by that name — press enter to search the site.";
        found.appendChild(none);
        search.classList.add("has-found");
      }
    };
    kindBox.addEventListener("click", (e) => {
      const b = e.target.closest("[data-kind]");
      if (!b || b.dataset.kind === kind) return;
      kind = b.dataset.kind;
      kindBox.querySelectorAll("[data-kind]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      fieldIn.placeholder = kind === "house" ? "A house" : "A perfume";
      if (kind === "perfume") loadPerfumes();
      applySearch();
      fieldIn.focus();
    });

    trigger.addEventListener("click", () => {
      search.classList.toggle("open");
      if (search.classList.contains("open")) { fieldIn.focus(); loadPerfumes(); }
      else { fieldIn.value = ""; applySearch(); }
    });
    fieldIn.addEventListener("input", applySearch);
    fieldIn.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const first = found.querySelector(".sheet-found-row");
        if (first) { window.location.href = first.href; return; }
        const term = fieldIn.value.trim();
        if (term && window.SiteSearch) {
          window.location.href = window.SiteSearch.siteSearchHref(window.SITE_ROOT, term);
        }
        return;
      }
      if (e.key !== "Escape") return;
      fieldIn.value = "";
      applySearch();
      search.classList.remove("open");
      trigger.focus();
    });
  }

  // Laid out before the page is shown, so what the browser painted
  // before this — the no-script grid of every picture — is never seen;
  // and laid out again, never re-run, when the window changes. The
  // arrival waits for the page's faces, for at most FONTS_MS, so the
  // labels do not change size under houses already on their way out.
  // Since 2026-10-13 the arrival begins at once, and only the houses wait
  // for the faces (arrive()): it waited for them before drawing anything,
  // which was up to FONTS_MS of an empty page.
  const FONTS_MS = 1200;
  let facesIn = !(document.fonts && document.fonts.ready);
  frames.forEach((frame, i) => putAway(i));
  layout();
  document.documentElement.classList.remove("js-coming");
  window.addEventListener("resize", layout);
  if (!facesIn) {
    const faces = () => { if (facesIn) return; facesIn = true; layout(); };
    document.fonts.ready.then(faces, faces);
  }
  arrive();
})();
