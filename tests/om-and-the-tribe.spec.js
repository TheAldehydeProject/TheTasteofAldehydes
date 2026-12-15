// ============================================================
// HOUSES TEN TO TWELVE — Om Parfums, Outsider Parfums and Lost Tribe
// (2026-10-10), and the Houses view's motifs for them.
//
//   OM            opens SPLIT IN TWO (since 2026-10-15 already apart,
//                 fading in), and is read through it; OM brings it
//                 together, and once whole REVERT PAGE splits it again as
//                 it used to open — the crack, the curtains opening. Behind
//                 the address, the trials: CRACKED GLASS, the broken pane
//                 and the rings, read through, the hexagon at the hand
//                 showing the page whole, mended by the button in the top
//                 right; on a phone they come together by themselves. Never
//                 with reduced motion or ?om=whole (an address at one
//                 fragrance opens whole). And it is quick to draw, cracked
//                 and whole (2026-10-11).
//   ITS WRITING   the owner's two dropdowns, one inside the other, and the
//                 line they asked to have drawn.
//   OUTSIDER      a door, ajar, in the left margin, the light coming
//                 through it (2026-10-11; it was Om's drawing with a twin,
//                 and its name had an echo).
//   LOST TRIBE    field notes in the margins, leaves falling quiet over the
//                 writing, flocks every few seconds, and the house's other
//                 fragrances in one line.
//   THE FEET      of all three: the fragrances not smelled yet, in one
//                 sentence.
//
// What these pages look like is checked by eye; these check they work.
// ============================================================
const fs = require("fs");
const path = require("path");
const { test, expect } = require("@playwright/test");
const { serveDependenciesLocally, collectPageErrors } = require("./helpers");

const OM = "/houses/om-parfums.html";
const OUTSIDER = "/houses/outsider-parfums.html";
const TRIBE = "/houses/lost-tribe.html";
const read = (p) => fs.readFileSync(path.join(__dirname, "..", p), "utf8");

test.beforeEach(async ({ page }) => {
  await serveDependenciesLocally(page);
});

/* CRACKED WHILE READING — the owner (2026-10-11, later): "i want the
   breaking apart of the page to be reversible when you hover away ...
   like fractured glass unfracturing when hovered within the hexagon", and,
   asked how the page is read, "cracked while reading": it scrolls under the
   glass, and the glass stays. The pieces are laid over the page in a closed
   shadow root, so nothing else on the page can find them: the page's own
   writing is there once, under them, held back — and a press goes through
   the glass to it. */
test("Om opens broken and is read through it: it scrolls, and the break stays", async ({ page }) => {
  test.setTimeout(60000);
  const errors = collectPageErrors(page);
  await page.goto(OM);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-om", "pieces");
  await expect(root).toHaveClass(/om-shattered/);
  await expect(page.locator(".om-shards, .om-split")).toHaveCount(1);
  // (Two halves since 2026-10-13, the split; many pieces in rings and glass.)
  expect(await page.evaluate(() => window.OmGlass.pieces()), "in pieces").toBeGreaterThanOrEqual(2);
  // The writing is the page's own, once: the copies cannot be found.
  await expect(page.locator(".human-part")).toHaveCount(9);
  await expect(page.locator("h1")).toHaveCount(1);
  // Held back under the glass — and the glass lets a press through to it.
  expect(await page.locator(".human-head").evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
  const hit = await page.locator(".house-return").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
  });
  expect(hit, "a press goes through the glass").toBe(true);
  // It scrolls, and the glass stays cracked.
  await page.mouse.move(1300, 200);
  await page.mouse.wheel(0, 900);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300);
  await page.mouse.move(1320, 600, { steps: 6 });
  await page.waitForTimeout(500);
  await expect(root).toHaveAttribute("data-om", "pieces");
  expect(errors).toEqual([]);
});

/* THE HEXAGON SHOWS IT WHOLE — "the hexagon to be the thing that affects
   everything behind it; i want it to be larger, and everything unbreaks in
   the hexagon": the glass about the lens comes home as it comes, and cracks
   again as it goes ("reversible when you hover away"). */
test("Om's hexagon shows the page whole, and the break comes back when it leaves", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1280, height: 800 });
  // (The split has no hexagon: it is the rings', kept behind the address.)
  await page.goto(OM + "?glass=rings");
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  const homeAt = (x, y) => page.evaluate(([x, y]) => window.OmGlass.homeAt(x, y), [x, y]);
  expect(await homeAt(520, 400), "cracked before the hand comes").toBeLessThan(0.05);
  await page.mouse.move(480, 380);
  await page.mouse.move(520, 400, { steps: 6 });
  await expect.poll(() => page.evaluate(() => window.OmGlass.lens())).toBeGreaterThan(0.9);
  await expect.poll(() => homeAt(520, 400), { message: "whole in the hexagon" }).toBeGreaterThan(0.9);
  // Away to the far side: where it was is cracked again, and it is not mended.
  await page.mouse.move(1150, 700, { steps: 8 });
  await expect.poll(() => homeAt(520, 400), { message: "cracked again once it has gone" }).toBeLessThan(0.05);
  // (Where it has gone, whole — once it has got there: it follows the hand a
  // beat behind it.)
  await expect.poll(() => homeAt(1150, 700)).toBeGreaterThan(0.5);
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
});

/* A FRAGRANCE OPENS UNDER THE BREAK, AND NOTHING MENDS IT (2026-10-13 —
   "whenever you click on anything, the glass gets fixed and it is buggy. fix
   that ... When you click on the perfumes, the break should not be fixed").
   Opening a fragrance mended the page for good until then, the press held
   while it did. Now it opens at once, in the page and in every piece of the
   break with it (the copies follow the page), and the page stays broken; a
   click on nothing and the hand moving over it do nothing to it either. */
test("a fragrance opened under Om's break opens at once, in the pieces too, and the page stays broken", async ({ page }) => {
  test.setTimeout(60000);
  const errors = collectPageErrors(page);
  // (In rings, where a fragrance is seen where it is; the split's own test,
  // below, presses it where its half shows it.)
  await page.goto(OM + "?glass=rings");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-om", "pieces");
  const part = page.locator(".human-part").first();
  await part.locator("summary").evaluate((el) => window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - 300));
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const seen = (window.__omSeen = []);
    new MutationObserver(() => seen.push(document.documentElement.dataset.om)).observe(document.documentElement, { attributes: true, attributeFilter: ["data-om"] });
  });
  expect(await page.evaluate(() => window.OmGlass.openIn(0)).then((r) => r.open), "shut in the pieces to begin with").toBe(0);
  await part.locator("summary").click();
  await expect.poll(() => part.evaluate((el) => el.open), { message: "it opens", timeout: 3000 }).toBe(true);
  const copies = await page.evaluate(() => window.OmGlass.openIn(0));
  expect(copies.open, "and opens in every piece").toBe(copies.of);
  // The opening runs in the pieces as it does on the page: its writing is
  // there, at the height the page gives it, once it has opened.
  await page.waitForTimeout(900);
  await expect(root).toHaveAttribute("data-om", "pieces");
  // Shut again, shut in the pieces too.
  await part.locator("summary").click();
  await expect.poll(() => part.evaluate((el) => el.open), { timeout: 3000 }).toBe(false);
  await expect.poll(() => page.evaluate(() => window.OmGlass.openIn(0).open)).toBe(0);
  // A fold in the introduction, a click on nothing, the hand: still broken.
  await page.mouse.move(900, 300, { steps: 4 });
  await page.mouse.click(1300, 120);
  await page.waitForTimeout(400);
  await expect(root).toHaveAttribute("data-om", "pieces");
  expect(await page.evaluate(() => window.__omSeen), "never mending, never gathering").toEqual([]);
  expect(errors).toEqual([]);
});

/* THE PIECES ARE CUT FROM THE PAGE, laid out at the page's own width (the
   window's less its scrollbar — they stood 8px off it while they were laid
   out at the window's), so when they come home what was in pieces is the
   page itself, wherever it has been scrolled to. */
test("Om's pieces are laid out as the page is, and land on it exactly", async ({ page }) => {
  await page.goto(OM);
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  expect(await page.evaluate(() => window.OmGlass.width())).toBe(await page.evaluate(() => document.body.clientWidth));
  const summary = page.locator(".human-part > summary").first();
  await summary.evaluate((el) => window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - 300));
  await page.waitForTimeout(1300);
  const before = await summary.boundingBox();
  // (Mended by its button: since 2026-10-13 nothing else mends it.)
  await page.locator(".om-mend").click();
  await expect(page.locator("html")).toHaveAttribute("data-om", "whole", { timeout: 8000 });
  const after = await summary.boundingBox();
  expect(Math.abs(after.x - before.x)).toBeLessThan(1);
  expect(Math.abs(after.y - before.y)).toBeLessThan(1);
});

/* ONLY THE BUTTON MENDS IT (2026-10-13): not the hand moving over it, not
   a click on nothing, not a key — a key reaching into the page mended it
   until then, since a keyboard cannot hover; the button is first in the
   page's order now, so the keyboard comes to it first. */
test("Om's break is mended only by its button: not by a key, the hand or a click (in rings and glass)", async ({ page }) => {
  await page.goto(OM + "?glass=rings");
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  await page.mouse.move(600, 400);
  await page.mouse.move(700, 450, { steps: 8 });
  await page.mouse.click(1300, 120);
  await page.keyboard.press("Tab");
  await expect(page.locator(".om-mend"), "the keyboard comes to the button first").toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.waitForTimeout(600);
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
});

/* BROKEN AS GLASS BREAKS — a trial (2026-10-11, last — "just as a test (so
   keep the code from the curernt version in case i wanna revert it) but make
   the fractures differnet/ like broken glass more"): the pane is broken in a
   web from where it was struck — long wedges pointing at the blow, many of
   them meeting there — where the fine glass before it was cells of about one
   size. The fine glass is kept, and `?glass=fine` shows it. */
test("the broken pane is a web from where it was struck, and the fine glass is kept, behind the address", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const shape = async () => page.evaluate(() => {
    const all = window.OmGlass.outlines();
    // How drawn out each piece is: its longest reach, squared, over its area.
    const long = all.map((p) => {
      let a = 0, most = 0;
      p.forEach((q, i) => { const r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; p.forEach((t) => { most = Math.max(most, Math.hypot(t[0] - q[0], t[1] - q[1])); }); });
      return (most * most) / Math.max(1, Math.abs(a / 2));
    }).sort((x, y) => x - y);
    // The most pieces meeting near any one corner.
    let meet = 0;
    all.forEach((p) => p.forEach((q) => {
      const n = all.filter((o) => o.some((t) => Math.hypot(t[0] - q[0], t[1] - q[1]) < 40)).length;
      meet = Math.max(meet, n);
    }));
    // (The longer pieces: a quarter of them are longer than this.)
    return { style: window.OmGlass.style(), glass: document.documentElement.dataset.glass, n: all.length, long: long[Math.floor(long.length * 0.75)], meet };
  });
  // (Since 2026-10-13 the page opens broken in rings, and the broken pane is
  // kept behind ?glass=broken, as the fine glass is behind ?glass=fine.)
  await page.goto(OM + "?glass=broken");
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  const broken = await shape();
  expect(broken.style).toBe("broken");
  expect(broken.glass).toBe("broken");
  await page.goto(OM + "?glass=fine");
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  const fine = await shape();
  expect(fine.style).toBe("fine");
  expect(fine.glass).toBe("fine");
  expect(fine.n, "the fine glass as it was").toBeGreaterThan(30);
  // (Measured: about 4.1 against 2.9, and 21 pieces against 5.)
  expect(broken.long, `wedges, not cells (${broken.long.toFixed(1)} against ${fine.long.toFixed(1)})`).toBeGreaterThan(fine.long * 1.25);
  expect(broken.meet, "many pieces meeting where it was struck").toBeGreaterThanOrEqual(12);
  expect(fine.meet, "and the fine glass's cells nowhere so").toBeLessThan(10);
});

/* THE RINGS (2026-10-13 — "make it less like glass and more so like just a
   very abstract break. Find a way to be on theme"): the page broken as a
   mandala is drawn, round โอม at the middle of the window — a disc and bands
   out from it, each cut into petals — every piece of a band turned by the
   same angle about the middle, the next band the other way, and nothing of
   glass: no glints. */
test("Om broken in rings round its middle, each band turned a little out of true (kept behind ?glass=rings)", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(OM + "?glass=rings");
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  expect(await page.evaluate(() => window.OmGlass.style())).toBe("rings");
  await expect(page.locator("html")).toHaveAttribute("data-glass", "rings");
  const out = await page.evaluate(() => {
    const cx = document.body.clientWidth / 2, cy = window.innerHeight / 2;
    const all = window.OmGlass.outlines();
    // Every corner of a piece that is not on the window's edge stands on one
    // of a few circles round the middle.
    const radii = [];
    all.forEach((p) => p.forEach(([x, y]) => {
      if (x <= 1 || y <= 1 || x >= document.body.clientWidth - 1 || y >= window.innerHeight - 1) return;
      radii.push(Math.round(Math.hypot(x - cx, y - cy) / 6) * 6);
    }));
    const circles = new Set(radii);
    return { n: all.length, circles: circles.size, points: radii.length, turns: window.OmGlass.turns() };
  });
  expect(out.n, "many pieces").toBeGreaterThan(30);
  expect(out.circles, `the corners on a few circles (${out.circles} of ${out.points} points)`).toBeLessThanOrEqual(14);
  // Each band turned as one, the next the other way, by a few pixels.
  const bands = out.turns.filter((t) => t.band > 0);
  bands.forEach((t) => expect(t.spread, `band ${t.band} turned as one`).toBeLessThan(1e-9));
  for (let i = 1; i < bands.length; i++) expect(Math.sign(bands[i].deg), "each band the other way from the last").toBe(-Math.sign(bands[i - 1].deg));
  bands.forEach((t) => expect(Math.abs(t.px), `band ${t.band} a few pixels out of true at its middle`).toBeLessThan(3.5));
  expect(read("om.js"), "no glints on the rings").toMatch(/glint: !rings &&/);
});

/* THE SPLIT — a trial (2026-10-13 — "i want you to change the breaking
   thing entirely (at least as a test) ... the page itself is split into two
   ... run a line down the center, then take everything on the left and push
   it further left, and everything on the right of the line and push it
   further right, creating an empty space in the middle ... a button ...
   saying "OM", which if clicked, will with a shaky animation converge the two
   sides of the page into one. the middle should be themed of breaks ...
   random polygons of broken stuff ... when you converge the two sides with
   the buttons, the breaks will kind of disappear behind it. as faded behind
   text."); the same night, the gap the most of the page, the drawing behind
   split with it; and the last round of the day: "the space is not bad but
   the earlier version was better. I want it to react to scrolling, and not
   be so regular; where the lines on either side can be slightly corrugated.
   I want the particles in the back of the split to move and react ... add an
   animation to when you open the page ... make the closing animation
   smoother; and make it flash (subtly, like the wave in the note library
   combinations). the shaking should actually also start from the beggining
   of the animation too." And 2026-10-14: "smooth out the animation as much as
   possible when it comes to the closing of the two sides. It should also be a
   little wider; especially on the phone. The background was a little buggy
   ... make it so that the thing in the middle has dimension; and so when you
   scroll, some parts of it react slowly while the "farther" parts of it will
   move slower. Make the background icon of "Om" ... separate from the
   background and the page too ... overwritten by another iteration of the
   logo when the thing closes ... there is SOOO MUCH going on in the
   background on the right and left. I want that all to not exist there, ONLY
   UNTIL YOU CLOSE THE THING IN THE MIDDLE, so that youll only see a feint
   calligraphy of om". The page opens whole and breaks apart, shaking; each
   half pushed out 8.5% of the page, cut along one corrugated line, over a
   ground of its own moved with it; nothing of the drawing behind but the
   calligraphy of โอม, whole; the pieces in the gap drift and give way to the
   hand, each at a depth — the near ones larger and carried by more of the
   scroll and catching it up quickly, the far ones smaller, slower and lazier;
   the gap keeps its width as the page is scrolled and the geometry in it
   answers ("the width should remain the same, rather the geometry inside
   should react", 2026-10-14); a fragrance pressed where its half shows it
   opens, a press in the gap does nothing; OM brings the halves together — the
   ground in step with the writing, shaking from the start — with a wave of
   light as they meet, the drawing behind fading in and the โอม of specks
   written over the calligraphy, the pieces left faint behind the writing.
   And later that day: "I want to just widen the gap, and fade the text after
   you press the OM button during the transition. Also maybe just slightly
   smooth out the animation of the background of the gap ... When the
   curtains ... collapse, I want the particles in the background that react
   to the scrolling to be wider and not just in a bright band in the center.
   I want them spread out, and less dense, and also less reactive"; and "it
   should still be wider ... a little more than 2/5ths": each half pushed out
   21%, the gap 42% of the page; and "fade the contents of the page slightly
   too, when the curtains are not connected": the writing a little faded
   while they are apart; the writing going as OM is pressed and back as they meet;
   once whole, the pieces spread across the page, fewer, and carried by far
   less of the scroll than with the curtains open.
   The rings and the glass are kept behind ?glass=. */
test("Om opens already split, fading in; the gap wider, its edges corrugated, its grounds moving with it, only the calligraphy of โอม behind it, its pieces deep, moving and giving way, its geometry answering the scroll; OM brings it together, the writing fading as it does and back a beat after they meet, shaking from the start, with a wave, the drawing fading in and the โอม written over; the pieces then spread across the page, fewer and calmer; no hexagon; and Revert page splits it again as the page used to open, the gap's depths uncovered, never stretched", async ({ page }) => {
  test.setTimeout(120000);
  const errors = collectPageErrors(page);
  // Every frame from the first, for two seconds: where the left half stands,
  // how far it is shaken, the writing, and how far the split has faded in.
  await page.addInitScript(() => {
    window.__opening = [];
    const t0 = performance.now();
    (function f(now) {
      const s = window.OmGlass && window.OmGlass.split();
      if (s && s.offsets.length && s.shown.length) window.__opening.push([s.offsets[0], s.ys[0], s.opened, s.writing, Math.min(...s.shown)]);
      if (now - t0 < 4000) requestAnimationFrame(f);
    })(t0);
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(OM);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-om", "pieces");
  await expect(root).toHaveAttribute("data-glass", "split");
  expect(await page.evaluate(() => window.OmGlass.style())).toBe("split");
  const split = () => page.evaluate(() => window.OmGlass.split());
  // THE PAGE OPENS ALREADY SPLIT (2026-10-15 — "not the page splitting in
  // half, but rather the page already being split in half ... introduced
  // smoothly"): apart from its first frame, nothing shaking, fading in.
  await expect.poll(async () => (await split()).opened, { timeout: 9000 }).toBe(true);
  const at = await split();
  await expect.poll(async () => Math.min(...(await split()).shown), { message: "faded in", timeout: 5000 }).toBe(1);
  await page.waitForTimeout(1500);
  const opening = await page.evaluate(() => window.__opening);
  expect(opening.length, "(seen from its first frame)").toBeGreaterThan(20);
  expect(opening.every((r) => Math.abs(r[0] + at.push) < 0.5), "apart from the first frame: no curtains drawn open").toBe(true);
  expect(opening.every((r) => Math.abs(r[1]) < 0.01), "nothing shaking: nothing breaking").toBe(true);
  expect(opening[0][4], "fading in from nothing").toBeLessThan(0.15);
  expect(opening.some((r) => r[4] > 0.25 && r[4] < 0.75), "smoothly, not cut").toBe(true);
  // The writing faded while the curtains are apart ("fade the contents of
  // the page slightly too, when the curtains are not connected"; more,
  // 2026-10-15 — "i want it to be faded when the curtains are open").
  expect(opening.every((r) => r[3] < 0.6), "the writing faded from the first").toBe(true);
  expect(at.writing, "faded while they are apart").toBeGreaterThan(0.45);
  expect(at.writing, "(more than a little)").toBeLessThan(0.6);
  const w = await page.evaluate(() => document.body.clientWidth), cx = w / 2;
  expect(at.offsets, "two halves").toHaveLength(2);
  expect(at.push, "each pushed out 21% of the page, the gap a little more than two fifths of it").toBe(Math.round(Math.min(520, Math.max(60, w * 0.21))));
  expect(at.offsets[0], "the left half further left").toBeCloseTo(-at.push, 0);
  expect(at.offsets[1], "the right half further right").toBeCloseTo(at.push, 0);
  expect(at.pieces, "broken pieces lying in the gap").toBeGreaterThan(40);
  expect(at.motes, "and specks").toBeGreaterThan(100);
  expect(at.alpha).toBe(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth), "nothing widening the page").toBeLessThanOrEqual(1440);
  // THE EDGES: one line, both halves cut along it, wandering and corrugated.
  const edges = await page.evaluate(() => window.OmGlass.edges(0, 3, 900));
  expect(edges.L, "both halves cut along the one line").toEqual(edges.R);
  expect(Math.max(...edges.L) - Math.min(...edges.L), "not straight").toBeGreaterThan(6);
  let turns = 0;
  for (let i = 2; i < edges.L.length; i++) if (Math.sign(edges.L[i] - edges.L[i - 1]) !== Math.sign(edges.L[i - 1] - edges.L[i - 2])) turns++;
  expect(turns, "corrugated: its teeth one way and then the other").toBeGreaterThan(80);
  expect(Math.max(...edges.L.map(Math.abs)), "slightly").toBeLessThan(at.push * 0.4);
  // THE GROUNDS: each half's ground pushed exactly as far as its writing,
  // its seam's gold on it; and the drawing behind not split at all.
  const grounds = await page.evaluate(() => window.OmGlass.grounds());
  expect(grounds[0].x, "the left half's ground with its writing").toBeCloseTo(at.offsets[0], 1);
  expect(grounds[1].x, "the right half's ground with its writing").toBeCloseTo(at.offsets[1], 1);
  expect(grounds[0].seam, "the seam's gold").toBeGreaterThan(0.3);
  await expect(page.locator(".om-split-sky, .om-sky-half"), "nothing of the drawing split with the page").toHaveCount(0);
  // NOTHING BEHIND BUT THE CALLIGRAPHY: the drawing not there at all, and
  // โอม whole across both halves and the gap, a calligraphy.
  expect(await page.evaluate(() => window.OmGlass.world()), "nothing of the drawing while it is split").toBe(0);
  const word = await page.evaluate(() => window.OmGlass.word());
  expect(word.mode, "the word a calligraphy").toBe("calligraphy");
  expect(word.calligraphy, "and come up").toBeGreaterThan(0.9);
  expect(Math.abs(word.x - cx), "whole, at the middle of the gap").toBeLessThan(1);
  // OM in the middle of the gap, come up a beat after the page is in —
  // breathing, faintly ("an animation emphasizing it on the page. it should
  // be REALLY subtle, but present").
  const om = page.locator(".om-mend");
  await expect(om).toHaveCount(1);
  await expect(om).toHaveText("OM");
  await expect(om).toHaveCSS("opacity", "1");
  const ob = await om.boundingBox();
  expect(Math.abs(ob.x + ob.width / 2 - cx), "in the middle").toBeLessThan(2);
  expect(ob.width, "inside the gap").toBeLessThan(at.push * 2);
  const breath = await om.evaluate((el) => {
    const glow = getComputedStyle(el, "::before"), line = getComputedStyle(el.querySelector("polygon"));
    return { glow: glow.animationName, line: line.animationName, runs: el.getAnimations({ subtree: true }).filter((a) => a.playState === "running").length };
  });
  expect(breath.glow, "a light behind it breathing").toBe("om-breath");
  expect(breath.line, "and its outline").toBe("om-breath-line");
  expect(breath.runs, "running").toBeGreaterThanOrEqual(2);
  // THE PIECES MOVE, and give way to the hand, and come back.
  const g0 = await page.evaluate(() => window.OmGlass.gap());
  await page.waitForTimeout(700);
  const g1 = await page.evaluate(() => window.OmGlass.gap());
  const drift = g0.at.map((p, i) => Math.hypot(p[0] - g1.at[i][0], p[1] - g1.at[i][1]));
  expect(drift.filter((d) => d > 0.5).length, "drifting by themselves").toBeGreaterThan(g0.at.length / 2);
  for (let i = 0; i < 24; i++) { await page.mouse.move(cx - 30 + (i % 4) * 20, 120 + i * 28); await page.waitForTimeout(16); }
  const handled = (await page.evaluate(() => window.OmGlass.gap())).stirred;
  expect(handled, "given way to the hand").toBeGreaterThan(50);
  await page.mouse.move(40, 450);
  await expect.poll(async () => (await page.evaluate(() => window.OmGlass.gap())).stirred, { message: "and come back", timeout: 6000 }).toBeLessThan(handled / 4);
  // THE SCROLL: the gap keeps its width; the geometry in it answers —
  // trailing the scroll, stirred — and settles as the page comes to rest.
  let widest = 0, stirred = 0, stirMost = 0;
  for (let i = 0; i < 12; i++) {
    await page.mouse.wheel(0, 110);
    await page.waitForTimeout(30);
    widest = Math.max(widest, Math.abs((await split()).offsets[0] + at.push));
    const g = await page.evaluate(() => window.OmGlass.gap());
    stirred = Math.max(stirred, g.trailing);
    stirMost = Math.max(stirMost, g.stir);
  }
  expect(widest, "the gap the same width as it was scrolled").toBeLessThan(0.5);
  expect(stirMost, "its geometry stirred by the scroll").toBeGreaterThan(0.3);
  expect(stirred, "the pieces trailing the scroll").toBeGreaterThan(200);
  await expect.poll(async () => (await page.evaluate(() => window.OmGlass.gap())).stir, { message: "and settling as it came to rest", timeout: 6000 }).toBeLessThan(0.05);
  // THE DEPTH: scrolled 400px, the nearest pieces go with the page at once,
  // the farthest drift after it, slower and later — and are drawn smaller.
  await page.waitForTimeout(2500);
  const d0 = await page.evaluate(() => window.OmGlass.depths());
  await page.evaluate(() => window.scrollBy(0, 400));
  await page.waitForTimeout(150);
  const d1 = await page.evaluate(() => window.OmGlass.depths());
  await page.waitForTimeout(2200);
  const d2 = await page.evaluate(() => window.OmGlass.depths());
  const span = 900 + 200;
  const went = (a, b) => (((a.y - b.y) % span) + span * 1.5) % span - span / 2;
  const mean = (lo, hi, later) => {
    const i = d0.map((s, k) => k).filter((k) => d0[k].z >= lo && d0[k].z < hi);
    return { by: i.reduce((n, k) => n + went(d0[k], later[k]), 0) / i.length, size: i.reduce((n, k) => n + d0[k].size, 0) / i.length };
  };
  const nearSoon = mean(0, 0.2, d1), farSoon = mean(0.8, 1.01, d1), near = mean(0, 0.2, d2), far = mean(0.8, 1.01, d2);
  expect(near.size, "the near ones drawn larger than the far").toBeGreaterThan(far.size * 1.8);
  expect(nearSoon.by, "the near ones go with the page soon").toBeGreaterThan(110);
  expect(farSoon.by, "the far ones react slowly").toBeLessThan(40);
  expect(near.by, "the near ones carried by most of the scroll").toBeGreaterThan(280);
  expect(far.by, "and the far ones by little of it").toBeLessThan(140);
  expect(far.by, "but carried").toBeGreaterThan(20);
  await page.evaluate(() => window.scrollBy(0, -400));
  await page.waitForTimeout(300);
  // A press in the gap does nothing; a fragrance pressed where its half
  // shows it — a push further left than it is on the page — opens.
  const part = page.locator(".human-part").first();
  await part.locator("summary").evaluate((el) => window.scrollTo(0, window.scrollY + el.getBoundingClientRect().top - 300));
  await page.waitForTimeout(400);
  const sb = await part.locator("summary").boundingBox();
  const y = sb.y + sb.height / 2, real = cx - 40;
  expect(real > sb.x && real < sb.x + sb.width, "(on the fragrance)").toBe(true);
  await page.mouse.click(cx, y);
  await page.waitForTimeout(500);
  expect(await part.evaluate((el) => el.open), "nothing from the gap").toBe(false);
  await page.mouse.click(real + at.offsets[0], y);
  await expect.poll(() => part.evaluate((el) => el.open), { message: "it opens where it is seen", timeout: 3000 }).toBe(true);
  const copies = await page.evaluate(() => window.OmGlass.openIn(0));
  expect(copies.open, "and in both halves").toBe(copies.of);
  await expect(root).toHaveAttribute("data-om", "pieces");
  // OM: the halves come together, the drawing's with the page's, shaking
  // from the first moment, a wave as they meet, and are one.
  await page.mouse.move(40, 450);
  const track = page.evaluate(() => new Promise((done) => {
    const out = [], t0 = performance.now(), worlds = [], words = new Set(), writing = [];
    let wave = false, pressed = 0, halfBack = 0;
    (function f(now) {
      const s = window.OmGlass.split(), g = window.OmGlass.grounds();
      if (document.querySelector(".om-wave")) wave = true;
      if (!pressed && document.documentElement.dataset.om === "gathering") pressed = now;
      if (s && s.offsets.length && g) { out.push([now, s.offsets[0], g[0].x, s.ys[0]]); writing.push(s.writing); }
      if (pressed && !halfBack && writing.length > 1 && s && s.writing >= 0.5 && Math.min(...writing) < 0.05) halfBack = now - pressed;
      worlds.push(window.OmGlass.world());
      words.add(window.OmGlass.word().mode);
      if (performance.now() - t0 < 7000 && document.documentElement.dataset.om !== "whole") requestAnimationFrame(f); else done({ out, wave, worlds, words: [...words], writing, halfBack });
    })(t0);
  }));
  await om.click();
  const { out: rows, wave, worlds, words, writing, halfBack } = await track;
  const off = rows.findIndex((r) => r[1] > -at.push + 0.3);
  expect(off, "it set off").toBeGreaterThanOrEqual(0);
  const from = rows[Math.max(0, off - 1)][0];
  let apart = 0, shookEarly = false;
  for (let i = Math.max(1, off); i < rows.length; i++) {
    apart = Math.max(apart, Math.abs(rows[i][1] - rows[i][2]));
    if (rows[i][0] - from < 900 && Math.abs(rows[i][3]) > 0.2) shookEarly = true;
  }
  expect(apart, "the ground in step with the writing (px)").toBeLessThan(0.5);
  expect(shookEarly, "shaking from the start").toBe(true);
  expect(wave, "a wave of light as they meet").toBe(true);
  expect(worlds.some((v) => v > 0.1 && v < 0.9), "the drawing behind fading in").toBe(true);
  expect(words, "the โอม of specks written over the calligraphy").toContain("writing");
  // The writing going as they close, and back as they meet.
  const least = writing.indexOf(Math.min(...writing));
  expect(writing[least], "the writing gone on the way").toBeLessThan(0.05);
  expect(writing.slice(0, least).some((v) => v > 0.2 && v < 0.8), "fading, not cut").toBe(true);
  expect(writing[writing.length - 1], "and back before the page is whole").toBeGreaterThan(0.95);
  // — a beat after they meet (2026-10-15 — "delay the lighting up of the
  // letters a LITTLE bit, so that you emphasize the closure of the curtains"):
  // they meet 2.7s after OM is pressed, and the writing is half back no
  // sooner than a quarter of a second after that (it was 2.86s), and not
  // long after.
  expect(halfBack, "the writing half back a beat after the curtains meet (ms)").toBeGreaterThan(2950);
  expect(halfBack, "(a little)").toBeLessThan(3400);
  await expect(root).toHaveAttribute("data-om", "whole", { timeout: 8000 });
  await expect(om).toHaveCount(0, { timeout: 3000 });
  await expect(page.locator(".om-split-ground, .om-gap"), "the grounds and the gap's canvas gone").toHaveCount(0);
  expect(await page.evaluate(() => window.OmGlass.world()), "the drawing all there").toBe(1);
  expect((await page.evaluate(() => window.OmGlass.word())).mode, "the โอม of specks").toBe("specks");
  expect(await part.evaluate((el) => el.open), "the fragrance still open").toBe(true);
  // The broken pieces left faint, behind the writing —
  await expect.poll(async () => (await split()).alpha).toBeLessThan(0.3);
  expect((await split()).alpha).toBeGreaterThan(0);
  // — and spread out across the page, not a band down its middle; fewer of
  // them; carried by far less of the scroll than with the curtains open.
  await expect.poll(async () => (await split()).calm, { timeout: 8000 }).toBeGreaterThan(0.99);
  const e0 = await page.evaluate(() => window.OmGlass.depths());
  const keptAt = e0.map((s, k) => k).filter((k) => e0[k].keep);
  expect(keptAt.length / e0.length, "fewer of them").toBeLessThan(0.5);
  const xs = keptAt.map((k) => e0[k].x);
  expect(Math.max(...xs) - Math.min(...xs), "spread across the page").toBeGreaterThan(w * 0.85);
  expect(xs.filter((x) => Math.abs(x - cx) > w * 0.25).length / xs.length, "not a band down the middle").toBeGreaterThan(0.35);
  expect(Math.max(...e0.map((s) => s.rate)), "carried by less of the scroll").toBeLessThan(0.31);
  await page.evaluate(() => window.scrollBy(0, 400));
  await page.waitForTimeout(2350);
  const e1 = await page.evaluate(() => window.OmGlass.depths());
  const nearKept = keptAt.filter((k) => e0[k].z < 0.2);
  const calmBy = nearKept.reduce((n, k) => n + went(e0[k], e1[k]), 0) / nearKept.length;
  expect(calmBy, "less reactive than with the curtains open").toBeLessThan(near.by * 0.45);
  expect(calmBy, "but carried").toBeGreaterThan(20);
  // NO HEXAGON once the curtains have closed (2026-10-15 — "remove the
  // hexagon please from the part of the page when the curtains have been
  // closed"): the hand over the page, and nothing drawn at it.
  await page.evaluate(() => window.scrollTo(0, 0));
  for (let i = 0; i < 8; i++) { await page.mouse.move(500 + i * 40, 300 + i * 20); await page.waitForTimeout(40); }
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => window.OmGlass.hexagon()), "no hexagon at the hand").toBe(false);
  // REVERT PAGE, in the top right once it is whole ("on the top right, add a
  // button to say "revert page" which will do exactly that; revert it to the
  // split part"): not a stop of the keyboard's, and a key on it does nothing.
  const revert = page.locator(".om-revert");
  await expect(revert).toHaveCount(1);
  await expect(revert).toHaveText(/revert page/i);
  await expect(revert).toHaveCSS("opacity", "1");
  const rb = await revert.boundingBox();
  expect(rb.x + rb.width, "at the right").toBeGreaterThan(1440 - 60);
  expect(rb.y, "at the top").toBeLessThan(40);
  await revert.focus();
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  await expect(root, "no key reverts it").toHaveAttribute("data-om", "whole");
  // Pressed, the curtains open as the page used to open ("animate it the
  // same way it is animated right now when you open the page: here the
  // curtains will actually open"): whole a moment, then the crack, the
  // halves parting, shaking as they break; the drawing behind going, the
  // โอม of specks unwritten into the calligraphy, the faint pieces over the
  // page going — and the gap's depths lying where they lie, uncovered as the
  // halves part, never stretched out with them ("it should already be
  // there, and when you open the curtains, it should only be revealed").
  await page.mouse.move(40, 450);
  const reverting = page.evaluate(() => new Promise((done) => {
    const out = [], worlds = [], words = [], t0 = performance.now();
    let old = false;
    (function f() {
      const s = window.OmGlass.split();
      if (s && s.offsets.length && document.documentElement.dataset.om === "pieces") {
        const mid = document.body.clientWidth / 2;
        const far = window.OmGlass.depths().map((d) => Math.abs(d.x - mid)).sort((a, b) => a - b);
        out.push([s.offsets[0], s.ys[0], s.writing, far[Math.floor(far.length * 0.9)], s.opened]);
        worlds.push(window.OmGlass.world());
        words.push(window.OmGlass.word().mode);
        if (s.old) old = true;
      }
      if (performance.now() - t0 < 6000 && !(s && s.opened && document.documentElement.dataset.om === "pieces")) requestAnimationFrame(f);
      else done({ out, worlds, words, old });
    })();
  }));
  await revert.click();
  const back = await reverting;
  const r0 = back.out[0], last = back.out[back.out.length - 1];
  expect(Math.abs(r0[0]), "whole when it is pressed").toBeLessThan(1);
  expect(r0[2], "and its writing whole").toBeGreaterThan(0.95);
  expect(back.out.some((r) => Math.abs(r[0]) > at.push * 0.4 && Math.abs(r[0]) < at.push * 0.9), "the curtains opening, not jumping").toBe(true);
  expect(back.out.some((r) => Math.abs(r[1]) > 0.2), "shaking as it breaks").toBe(true);
  expect(last[0], "apart").toBeCloseTo(-at.push, 0);
  expect(last[2], "and the writing faded again").toBeLessThan(0.6);
  expect(back.worlds[0], "the drawing there as it is pressed").toBeGreaterThan(0.9);
  expect(back.worlds.some((v) => v > 0.1 && v < 0.9), "and going").toBe(true);
  expect(back.worlds[back.worlds.length - 1], "gone").toBe(0);
  expect(back.words, "the specks unwritten").toContain("writing");
  expect(back.words[back.words.length - 1], "into the calligraphy").toBe("calligraphy");
  expect(back.old, "the faint pieces over the page going").toBe(true);
  const reach = back.out.map((r) => r[3]);
  expect(Math.min(...reach) / Math.max(...reach), "the gap's depths where they lie, never stretched as the curtains open").toBeGreaterThan(0.85);
  await expect(page.locator(".om-join"), "OM up again").toHaveCSS("opacity", "1");
  await expect(revert, "and Revert page gone").toHaveCount(0, { timeout: 3000 });
  await expect.poll(async () => (await split()).old, { message: "the last split's pieces gone", timeout: 3000 }).toBe(false);
  expect(await part.evaluate((el) => el.open), "the fragrance still open").toBe(true);
  expect((await page.evaluate(() => window.OmGlass.openIn(0))).open, "and in both halves").toBe(2);
  // And OM brings it together again.
  await page.locator(".om-join").click();
  await expect(root).toHaveAttribute("data-om", "whole", { timeout: 8000 });
  await expect(page.locator(".om-revert"), "Revert page offered again").toHaveCount(1, { timeout: 4000 });
  expect(errors).toEqual([]);
});

/* ONLY OM BRINGS THE SPLIT TOGETHER — "pressing keyboard buttons stops the
   split; so remove that": the keyboard came to OM first, and Enter or Space
   pressed it; and a window changing size (a page zoomed with a key, a
   phone's bar coming and going) brought it together at once. Now OM is no
   stop of the keyboard's, a key on it does nothing, and a change of size
   lays the halves out again. */
/* THE OPENING IN TWO BEATS (2026-10-20 — "i want there first to be the
   movement of the particles inthe middle, and then after you do do that, I
   want the text to fade in on either side of thebreak in the middle ... up
   to 1.5 seconds ... smooth too. and make sure it also applies on the
   phone"): the gap in first, its pieces stirred and off their places,
   springing home; the writing either side after it; OM last; all of it in
   by a second and a half — on a laptop and on a phone. */
for (const [where, size, phone] of [["a laptop", { width: 1440, height: 900 }, false], ["a phone", { width: 390, height: 844 }, true]]) {
  test(`Om opens in two beats on ${where}: the gap's pieces moving first, then the writing either side of it, all in by a second and a half`, async ({ browser }) => {
    test.setTimeout(60000);
    const context = await browser.newContext({ viewport: size, isMobile: phone, hasTouch: phone });
    const page = await context.newPage();
    await serveDependenciesLocally(page);
    const errors = collectPageErrors(page);
    // Every frame from the split's first: the writing's, the gap's and OM's
    // strength, and how stirred and how far off their places its pieces are.
    await page.addInitScript(() => {
      window.__beats = [];
      let from = 0;
      (function f(now) {
        const s = window.OmGlass && window.OmGlass.split();
        if (s && s.shown.length) {
          if (!from) from = now;
          const om = document.querySelector(".om-join");
          window.__beats.push({ t: now - from, writing: s.shown[0], ground: s.shown[1], gap: s.shown[2], stir: s.stir, off: window.OmGlass.gap().stirred, om: om ? +getComputedStyle(om).opacity : 0 });
        }
        if (!from || now - from < 2600) requestAnimationFrame(f);
      })(performance.now());
    });
    await page.goto(OM);
    await expect.poll(() => page.evaluate(() => window.__beats.length && window.__beats[window.__beats.length - 1].t), { timeout: 12000 }).toBeGreaterThan(2200);
    const beats = await page.evaluate(() => window.__beats.filter((b) => b.gap > 0 || b.writing > 0));
    expect(beats.length, "(seen from its first frames)").toBeGreaterThan(20);
    const first = beats[0].t;
    const at = (ms) => beats.reduce((best, b) => (Math.abs(b.t - first - ms) < Math.abs(best.t - first - ms) ? b : best));
    // First the gap, its pieces moving.
    const early = at(300);
    expect(early.gap, "the gap in first").toBeGreaterThan(0.75);
    expect(early.writing, "before the writing").toBeLessThan(0.1);
    expect(beats[0].stir, "its pieces stirred as it comes").toBeGreaterThan(0.5);
    expect(beats[0].off, "and off their places").toBeGreaterThan(at(1400).off * 3);
    // Then the writing, smoothly, either side of it.
    expect(beats.some((b) => b.writing > 0.25 && b.writing < 0.75), "the writing fading in, not cut").toBe(true);
    expect(beats.find((b) => b.writing > 0.5).t, "after the gap").toBeGreaterThan(beats.find((b) => b.gap > 0.5).t + 300);
    // And all of it in by a second and a half (a frame or two's grace).
    const done = at(1560);
    expect(done.writing, "the writing in by 1.5s").toBeGreaterThan(0.97);
    expect(done.om, "OM up by 1.5s").toBeGreaterThan(0.9);
    expect(at(800).om, "OM last").toBeLessThan(0.05);
    expect(errors).toEqual([]);
    await context.close();
  });
}

test("Om's split is brought together by nothing but a press on OM: no key, no change of size", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(OM);
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-om", "pieces");
  await expect.poll(async () => (await page.evaluate(() => window.OmGlass.split())).opened, { timeout: 9000 }).toBe(true);
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement.classList.contains("om-join")), "OM is not a stop of the keyboard's").toBe(false);
  for (const k of ["Space", "ArrowDown", "PageDown", "Home", "Escape", "a"]) await page.keyboard.press(k);
  await page.locator(".om-join").focus();
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await page.waitForTimeout(500);
  await expect(root, "no key brings it together").toHaveAttribute("data-om", "pieces");
  await page.setViewportSize({ width: 1200, height: 800 });
  await page.waitForTimeout(400);
  await page.setViewportSize({ width: 1200, height: 700 });
  await page.waitForTimeout(400);
  await expect(root, "nor a change of size").toHaveAttribute("data-om", "pieces");
  const at = await page.evaluate(() => window.OmGlass.split());
  const w = await page.evaluate(() => document.body.clientWidth);
  expect(at.push, "laid out again at the new width").toBe(Math.round(Math.min(520, Math.max(60, w * 0.21))));
  await expect.poll(async () => Math.round((await page.evaluate(() => window.OmGlass.split())).offsets[0]), { timeout: 5000 }).toBe(-at.push);
  const ob = await page.locator(".om-join").boundingBox();
  expect(Math.abs(ob.x + ob.width / 2 - w / 2), "OM in the middle again").toBeLessThan(2);
});

/* THE BUTTON IN THE TOP RIGHT (2026-10-11, last — "put a button on the top
   right to fix the page"): over the glass, which takes no press, it mends the
   page for good, and goes. Reached by the keyboard it does not mend the page
   by itself — it says what it does — and pressed, it does it. */
test("Om's button in the top right mends the break for good (in rings and glass)", async ({ page }) => {
  test.setTimeout(60000);
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(OM + "?glass=rings");
  const root = page.locator("html");
  await expect(root).toHaveAttribute("data-om", "pieces");
  const button = page.locator(".om-mend");
  await expect(button).toHaveCount(1);
  await expect(button).toHaveText(/Mend the break/i);
  await expect(button).toHaveCSS("opacity", "1");
  const box = await button.boundingBox();
  expect(box.x + box.width, "at the right").toBeGreaterThan(1440 - 60);
  expect(box.y, "at the top").toBeLessThan(40);
  const onTop = await button.evaluate((el) => { const r = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
  expect(onTop, "pressable over the glass").toBe(true);
  // Reached by the keyboard, it waits to be pressed.
  await button.focus();
  await page.waitForTimeout(400);
  await expect(root).toHaveAttribute("data-om", "pieces");
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-om", "gathering");
  await expect(root).toHaveAttribute("data-om", "whole", { timeout: 6000 });
  await expect(page.locator(".om-shards")).toHaveCount(0, { timeout: 3000 });
  await expect(button).toHaveCount(0, { timeout: 3000 });
  expect(errors).toEqual([]);
});

/* QUICK TO DRAW — "please smooth the om parfums page out, it slows down the
   laptop A LOT!" (2026-10-11): it was the drawing's quiet over the column,
   painted over every finished frame (16 frames a second on this machine).
   And since the page is read cracked: nothing in the glass is a layer of
   its own but the glints — fifty pieces cut to their shapes on layers of
   their own held it at a quarter of the whole page's frames. */
test("Om is quick to draw, cracked and whole", async ({ page }) => {
  test.setTimeout(60000);
  const src = read("om.js");
  expect(src, "no mask painted over the frame").not.toContain("destination-in");
  expect(src, "no piece on a layer of its own").not.toMatch(/translate3d|\.shard\{[^}]*will-change|\.om-flow\{[^}]*will-change/);
  await page.setViewportSize({ width: 1440, height: 900 });
  const fps = () => page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / 2); })(); }));
  await page.goto(OM);
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  await page.waitForTimeout(1500);
  expect(await fps(), "frames a second, cracked").toBeGreaterThan(24);
  // And as OM brings it together (2026-10-14 — "smooth out the animation as
  // much as possible"): the drawing behind fading in is kept out of the gap
  // by one shape taken out of it, never by a clip, which cost every line and
  // speck of it a mask and held the closing at half its frames.
  expect(src, "no clip on the drawing as it comes in").not.toMatch(/clipToHalves/);
  await expect.poll(async () => (await page.evaluate(() => window.OmGlass.split())).opened, { timeout: 9000 }).toBe(true);
  const closing = page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 2400) requestAnimationFrame(f); else res(n / 2.4); })(); }));
  await page.locator(".om-join").click();
  expect(await closing, "frames a second, coming together").toBeGreaterThan(24);
  await page.goto(OM + "?om=whole");
  await page.waitForTimeout(1500);
  expect(await fps(), "frames a second, whole").toBeGreaterThan(30);
});

/* LIGHTER ON A SLOW MACHINE (2026-12-15 — "make the fade lighter for om
   parfum for slower devices"): what the fades cost is the two drawings over
   the window drawn again under them every frame; on a machine whose frames
   come slowly both are drawn less sharp from then on (never under three
   quarters of a point), and OM comes up on the opening's own clock rather
   than a timer's, which a slow machine lets come late. */
test("Om on a slow machine: its two drawings less sharp, OM on the opening's own clock, and a quick one left as it is", async ({ browser }) => {
  test.setTimeout(90000);
  const open = async (q, slow) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await serveDependenciesLocally(page);
    const errors = collectPageErrors(page);
    if (slow) { const cdp = await context.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 }); }
    await page.goto(OM + q);
    return { page, context, errors };
  };
  // Asked for: drawn at three quarters of a point on a plain screen, and the
  // page opens split and comes together as ever.
  {
    const { page, context, errors } = await open("?light=on");
    await expect.poll(async () => (await page.evaluate(() => window.OmGlass.split())).opened, { timeout: 12000 }).toBe(true);
    const at = await page.evaluate(() => window.OmGlass.light());
    expect(at.light).toBe(true);
    expect(at.ratio).toBeCloseTo(Math.max(at.screen * 0.6, Math.min(at.screen, 0.75)), 5);
    const canvas = await page.evaluate(() => { const c = document.querySelector(".human-field"); return [c.width, c.clientWidth]; });
    expect(canvas[0], "the page's own drawing less sharp").toBeLessThan(canvas[1]);
    await expect(page.locator(".om-join")).toHaveCSS("opacity", "1");
    await page.locator(".om-join").click();
    await expect(page.locator("html")).toHaveAttribute("data-om", "whole", { timeout: 8000 });
    expect(errors).toEqual([]);
    await context.close();
  }
  // Judged: a processor slowed six times is found slow by its frames.
  {
    const { page, context, errors } = await open("", true);
    await expect.poll(async () => (await page.evaluate(() => window.OmGlass && window.OmGlass.light().light)), { timeout: 20000 }).toBe(true);
    expect(errors).toEqual([]);
    await context.close();
  }
  // And told never to: as sharp as the screen.
  {
    const { page, context } = await open("?light=off", true);
    await page.waitForTimeout(4000);
    expect((await page.evaluate(() => window.OmGlass.light())).light).toBe(false);
    await context.close();
  }
  // OM's rise is the browser's own animation, set going with the opening's.
  expect(read("om.js")).toMatch(/rise = button\.animate\(/);
});

/* ON A PHONE IT COMES TOGETHER BY ITSELF — "I dont want it to be on click
   fragmentation, but rather something that happens automatically given a
   slight delay on the page itself." */
test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  /* "on the phone it acts weird so fix that": the halves were laid over the
     window and moved under the finger a frame behind it, and the bar coming
     and going as the page was scrolled changed the window's size, which
     brought it together at once. The halves are in the page now. */
  test("Om's split on a phone: it scrolls with the page, waits for OM through the bar coming and going, and nothing scrolls sideways", async ({ page }) => {
    await page.goto(OM);
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-glass", "split");
    await expect(root).toHaveAttribute("data-om", "pieces");
    await page.waitForTimeout(2400);
    await expect(root, "still split well after a moment").toHaveAttribute("data-om", "pieces");
    // The halves are in the page: scrolled, a half is where the page is at once.
    const step = await page.evaluate(() => {
      const box = () => document.querySelector(".om-split").getBoundingClientRect().top;
      const before = box();
      window.scrollBy(0, 600);
      return { moved: before - box(), by: window.scrollY };
    });
    expect(step.moved, "the halves moved with the page, at once").toBeCloseTo(step.by, 0);
    // The bar coming and going.
    await page.setViewportSize({ width: 390, height: 760 });
    await page.waitForTimeout(300);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await expect(root, "still split as the bar comes and goes").toHaveAttribute("data-om", "pieces");
    await expect.poll(async () => (await page.evaluate(() => window.OmGlass.split())).opened, { timeout: 9000 }).toBe(true);
    // Wider on a phone (2026-10-14): 42px each way, where it was 27, and
    // later that day 82 — the gap a little more than two fifths of it.
    const push = (await page.evaluate(() => window.OmGlass.split())).push;
    expect(push, "the gap wider on a phone").toBe(82);
    const om = await page.locator(".om-join").boundingBox();
    expect(om.width, "OM inside the gap").toBeLessThan(push * 2);
    const menu = await page.locator(".menu-trigger").boundingBox();
    expect(om.y > menu.y + menu.height + 8 || om.x > menu.x + menu.width + 8, "clear of the Menu").toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.locator(".om-join").tap();
    await expect(root).toHaveAttribute("data-om", "whole", { timeout: 9000 });
  });
  test("Om's pieces come together by themselves, after a moment (in rings and glass)", async ({ page }) => {
    await page.goto(OM + "?glass=rings");
    await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
    await page.waitForTimeout(600);
    await expect(page.locator("html"), "still in pieces a moment in").toHaveAttribute("data-om", "pieces");
    // The button in the top right, clear of the Menu.
    const mend = await page.locator(".om-mend").boundingBox();
    const menu = await page.locator(".menu-trigger").boundingBox();
    expect(mend.x + mend.width).toBeLessThanOrEqual(390);
    expect(mend.x, "clear of the Menu").toBeGreaterThan(menu.x + menu.width + 8);
    await expect(page.locator("html")).toHaveAttribute("data-om", "whole", { timeout: 9000 });
    await expect(page.locator(".om-mend"), "and gone once it is whole").toHaveCount(0, { timeout: 3000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});

/* NEVER IN PIECES with reduced motion, at an address that points at one
   fragrance, or with ?om=whole — and without its script the page is whole. */
test("Om is whole at once with reduced motion, at one fragrance (where Revert page splits it), or without its script", async ({ browser }) => {
  const still = await browser.newContext({ reducedMotion: "reduce" });
  let page = await still.newPage();
  await serveDependenciesLocally(page);
  await page.goto(OM);
  await expect(page.locator(".om-shards, .om-split")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/om-shattered/);
  await page.waitForTimeout(1600);
  await expect(page.locator(".om-revert"), "nothing to revert to").toHaveCount(0);
  await still.close();

  const ctx = await browser.newContext();
  page = await ctx.newPage();
  await serveDependenciesLocally(page);
  await page.goto(OM + "#part-03");
  await expect(page.locator("html")).toHaveAttribute("data-om", "whole");
  await expect(page.locator(".om-shards, .om-split")).toHaveCount(0);
  // Opened whole at one fragrance, it can be split: Revert page is there,
  // and splits it where it stands, the fragrance open in both halves.
  await expect(page.locator(".om-revert")).toHaveCSS("opacity", "1", { timeout: 4000 });
  const y = await page.evaluate(() => window.scrollY);
  await page.locator(".om-revert").click();
  await expect(page.locator("html")).toHaveAttribute("data-om", "pieces");
  await expect.poll(() => page.evaluate(() => window.OmGlass.split().opened), { timeout: 6000 }).toBe(true);
  expect(await page.evaluate(() => window.scrollY), "where it stood").toBe(y);
  expect((await page.evaluate(() => window.OmGlass.openIn(2))).open, "the fragrance open in both halves").toBe(2);
  await page.goto(OM + "?om=whole");
  await expect(page.locator(".om-shards, .om-split")).toHaveCount(0);
  await page.waitForTimeout(1600);
  await expect(page.locator(".om-mend"), "nothing to mend, nor to revert").toHaveCount(0);
  await page.route("**/om.js*", (r) => r.abort());
  await page.goto(OM);
  await page.waitForLoadState("load");
  await expect(page.locator("html")).not.toHaveClass(/om-shattered/);
  await expect(page.locator(".human-head")).toHaveCSS("opacity", "1", { timeout: 4000 });
  await ctx.close();
});

/* โอม FROM A REAL THAI TYPEFACE — "a sylized vbersion of this symbol
   "โอม"": its three letters' outlines, and each letter's head. */
test("the โอม Om is drawn from is the three letters, from a real Thai typeface", () => {
  const src = read("om-glyph.js");
  const data = JSON.parse(src.slice(src.indexOf("{"), src.lastIndexOf("}") + 1));
  expect(data.word).toBe("โอม");
  expect(data.letters.map((l) => l.ch)).toEqual(["โ", "อ", "ม"]);
  data.letters.forEach((l) => {
    expect(l.contours.length, l.ch + " has its outline").toBeGreaterThan(0);
    expect(l.heads.length, l.ch + " has its head").toBeGreaterThan(0);
  });
  expect(read("tools/om/glyph.py")).toContain("Loma");
});

/* THE OWNER'S DROPDOWNS: "make the following a collapse-able text that if
   you click it, then you reveal it", with "a sub-drop down window titled My
   Interpretation of Atman and Brahman" inside it, and the line drawn
   between the found and the fifth point. Shut to begin with, and opened on
   a measured height. */
test("Om's introduction carries the owner's dropdown, a second inside it, and the line", async ({ page }) => {
  await page.goto(OM + "?om=whole");
  const outer = page.locator(".human-intro > .human-text > .human-fold");
  await expect(outer).toHaveCount(1);
  await expect(outer.locator(":scope > summary")).toHaveText("What I found");
  const inner = outer.locator(":scope > .human-fold-text > .human-fold");
  await expect(inner).toHaveCount(1);
  await expect(inner.locator(":scope > summary")).toHaveText("My Interpretation of Atman and Brahman");
  await expect(outer).not.toHaveAttribute("open", /.*/);
  await expect(outer.locator("hr.human-rule")).toHaveCount(1);
  await expect(outer.locator("ol.human-list")).toHaveAttribute("start", "5");
  // Its writing is the owner's, in its place: the "kind" passage in the
  // inner one, the font in the outer, after the line.
  await expect(inner).toContainText("the word “kind” can only transmit so much of the meaning");
  await expect(outer.locator(":scope > .human-fold-text > p").last()).toContainText("0/10, nearly had a stroke.");
  await outer.locator(":scope > summary").click();
  await page.waitForTimeout(1000);
  await expect(outer).toHaveAttribute("open", /.*/);
  await expect(inner).not.toHaveAttribute("open", /.*/);
  await inner.locator(":scope > summary").click();
  await page.waitForTimeout(1000);
  await expect(inner).toHaveAttribute("open", /.*/);
  expect(await inner.locator(":scope > .human-fold-text").evaluate((el) => el.getBoundingClientRect().height)).toBeGreaterThan(100);
  // The four reasons stand as a list before it, numbered by the page.
  await expect(page.locator(".human-intro > .human-text > ol.human-list > li")).toHaveCount(4);
});

/* THE OWNER'S WORDS, with only the misspellings they agreed to have put
   right, and the repeat in Xocolate Crotch dropped. */
test("the three houses carry the owner's writing, its clear misspellings put right", async ({ page }) => {
  const om = read("houses/om-parfums.html"), out = read("houses/outsider-parfums.html"), tribe = read("houses/lost-tribe.html");
  expect(om).toContain("has banana and tomato leaf accords");
  expect(om).toContain("the traces of life of the plants and animals alike");
  expect(om).toContain("an honorable attribute");
  expect(om).toContain("way way WAY more nuanced than anything here gives them credit for");
  expect(out).toContain("a dessert plate from which the dessert was eaten");
  expect(out).toContain("peeks its head through");
  expect(out).toContain("order two completely separate things");
  expect(out).toContain('lang="ar" dir="rtl"');
  expect(tribe).toContain("Starts super abrasive");
  expect(tribe).toContain("Resin, vanilla, A LOT OF AROMATICS");
  expect(tribe).toContain("I have not had the chance to actually smell");
  // "Mid" repeated the first half of "Mid-Dry Down 1" word for word.
  await page.goto(OUTSIDER);
  const stages = await page.locator("#part-03 .human-stage").allTextContents();
  expect(stages).toEqual(["Top", "Mid-Dry Down 1", "Dry Down 2"]);
  expect((out.match(/In the late top notes; it started turning more realistic/g) || []).length).toBe(1);
});

/* OUTSIDER: A DOOR, AJAR, WITH A LIGHT — the owner, 2026-10-11: "remove the
   merginig motifs and I want you to add a door that is slightly ajar, with a
   small ught coming from that door. that is to be the main motif; similarly
   to les abstraits closet. follow the same theme when you enter the house
   part too". Its own script, never Om's; no pieces, no twin, no echo; the
   door drawn in the left margin, and the house's green coming through it. */
test("Outsider is a door standing ajar in the left margin, the light coming through it, and nothing merging", async ({ page }) => {
  test.setTimeout(60000);
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(OUTSIDER);
  await expect(page.locator('script[src^="../outsider.js"]')).toHaveCount(1);
  await expect(page.locator('script[src^="../om.js"]')).toHaveCount(0);
  await expect(page.locator(".om-shards, .om-split")).toHaveCount(0);
  await expect(page.locator("html")).not.toHaveClass(/om-shattered/);
  expect(await page.locator("h1").evaluate((el) => getComputedStyle(el).animationName), "no echo on the name").toBe("none");
  expect(read("style.css")).not.toContain("outsider-echo");
  // Built, and its light come up.
  await page.waitForTimeout(4200);
  const seen = await page.evaluate(() => {
    const c = document.querySelector(".human-field"), g = c.getContext("2d");
    const k = c.width / innerWidth, d = g.getImageData(0, 0, c.width, c.height).data;
    const margin = (innerWidth - 940) / 2;
    let left = 0, right = 0, green = 0;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
      const i = (y * c.width + x) * 4;
      if (d[i + 3] < 30) continue;
      if (x / k < margin + 20) { left++; if (d[i + 1] > d[i] + 25 && d[i + 1] > d[i + 2] + 10) green++; }
      else if (x / k > innerWidth - margin) right++;
    }
    return { left, right, green };
  });
  expect(seen.left, "the door, on the left").toBeGreaterThan(1500);
  expect(seen.green, "its green light").toBeGreaterThan(200);
  expect(seen.right, "and nothing standing on the right").toBeLessThan(seen.left / 20);
  expect(errors).toEqual([]);
});

/* THE DOOR OPENS AS THE PAGE IS READ — "less open and opens more when you
   scroll (but not entirely)" (2026-10-11, later): ajar a little at the top
   of the page, wider as it is scrolled down, never all the way. */
test("Outsider's door is a little open at the top, opens wider as the page is scrolled, and never all the way", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(OUTSIDER);
  const field = page.locator(".human-field");
  await expect.poll(() => field.getAttribute("data-open").then(Number)).toBeGreaterThan(0.1);
  const top = Number(await field.getAttribute("data-open"));
  expect(top, "a little open at the top").toBeLessThan(0.2);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => field.getAttribute("data-open").then(Number), { timeout: 8000 }).toBeGreaterThan(0.55);
  await page.waitForTimeout(1500);
  expect(Number(await field.getAttribute("data-open")), "never all the way").toBeLessThan(0.66);
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => field.getAttribute("data-open").then(Number), { timeout: 8000 }).toBeLessThan(0.2);
});

/* LOST TRIBE'S FIELD NOTES: the house's own stag and the creatures and
   ingredients of its six, down the margins, drawn in the house's colours;
   and its other fragrances "separated by a comma in a single line". */
test("Lost Tribe draws its field notes in the margins, and lists the rest on one line, in a dropdown", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(TRIBE);
  await page.waitForTimeout(2600);
  const margins = await page.evaluate(() => {
    const c = document.querySelector(".human-field"), g = c.getContext("2d");
    const k = c.width / innerWidth, d = g.getImageData(0, 0, c.width, c.height).data;
    let left = 0, right = 0;
    for (let y = 0; y < c.height; y += 3) for (let x = 0; x < c.width; x += 3) {
      if (d[(y * c.width + x) * 4 + 3] < 40) continue;
      if (x / k < 250) left++; else if (x / k > innerWidth - 250) right++;
    }
    return { left, right };
  });
  expect(margins.right, "the stag, at the head on the right").toBeGreaterThan(80);
  const after = page.locator(".human-after").first();
  await expect(after.locator("ul, ol, li")).toHaveCount(0);
  const line = await after.locator("p.human-unsmelled").textContent();
  const names = line.split(",").map((s) => s.trim());
  expect(names.length).toBeGreaterThan(40);
  ["Kong", "Watch King", "Pan’s Labyrinth", "Dirty Soda", "Equatorial", "Santal Absolu"].forEach((n) => expect(names, n + " has been smelled").not.toContain(n));
  await expect(after.locator(".human-unsmelled-from a").first()).toHaveAttribute("href", "https://losttribeperfumes.com/");
  // The ten found on 2026-10-11, in their places.
  ["Blu", "Dubai", "Easter Egg", "Electric Bloom", "Lola’s Lemonana", "Parc Florale", "Prince of Persia", "Red YaYo (Rose Edition)", "Sunny Nights", "The Hamptons"]
    .forEach((n) => expect(names, n).toContain(n));
  // IN A DROPDOWN (2026-10-11, later — "make image 1 a dropdown list"): the
  // line stands in a fold, shut until it is opened, its count beside its
  // name the number of names in it.
  const fold = after.locator("details.human-fold.human-unsmelled-fold");
  await expect(fold).toHaveCount(1);
  expect(await fold.evaluate((d) => d.open), "shut at first").toBe(false);
  await expect(fold.locator("p.human-unsmelled")).toBeHidden();
  await expect(fold.locator(".human-fold-count")).toHaveText(String(names.length));
  await fold.locator("summary").click();
  await expect(fold.locator("p.human-unsmelled")).toBeVisible();
  // Equatorial's picture, uploaded after the others, in its part and its square.
  await expect(page.locator("#part-05 .human-plate img")).toHaveAttribute("src", /Equatorial\.webp$/);
  await expect(page.locator("#part-05 .human-thumb img")).toHaveAttribute("src", /Equatorial\.webp$/);
  expect(await page.locator("#part-05 .human-plate img").evaluate((i) => i.complete && i.naturalWidth > 0)).toBe(true);
  expect(errors).toEqual([]);
});

/* THE LEAVES ON THE PAGE, QUIET OVER THE WRITING, AND MORE BIRDS — "i want
   the falling leaves to exist on the actual page too. when they fall behind
   the text, let them be de-emphasized; similarly to ataraxia's beams of
   light. make the birds more frequent in lost tribes page too" (2026-10-11).
   Over the writing nothing is drawn strongly; in the margins the leaves and
   the specimens are; and flocks set off every few seconds. */
test("Lost Tribe's leaves fall on the page, faint over the writing, and its flocks come every few seconds", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(TRIBE);
  const field = page.locator(".human-field");
  await expect.poll(async () => +(await field.getAttribute("data-leaves")), { timeout: 5000 }).toBeGreaterThanOrEqual(10);
  await page.waitForTimeout(9000);
  expect(+(await field.getAttribute("data-flocks")), "flocks in nine seconds").toBeGreaterThanOrEqual(2);
  const most = await page.evaluate(() => {
    const c = document.querySelector(".human-field"), g = c.getContext("2d");
    const k = c.width / innerWidth, d = g.getImageData(0, 0, c.width, c.height).data;
    const margin = (innerWidth - 940) / 2;
    let column = 0, side = 0;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
      const a = d[(y * c.width + x) * 4 + 3], at = x / k;
      if (at > margin + 70 && at < innerWidth - margin - 70) column = Math.max(column, a); else side = Math.max(side, a);
    }
    return { column, side };
  });
  expect(most.column, "over the writing, quiet").toBeLessThan(110);
  expect(most.side, "in the margins, plain").toBeGreaterThan(150);
});

/* WHAT HAS NOT BEEN SMELLED YET, at the foot of each — "at the bottom of
   each of these three houses ... find the fragrances NOT smelled, and then
   add them in a sentence" (2026-10-11): Om's and Outsider's in one sentence
   under the last word, each saying where it was read; Lost Tribe's line. */
test("Om and Outsider say at their foot, in one sentence, what has not been smelled yet", async ({ page }) => {
  for (const [url, smelled, some] of [
    [OM + "?om=whole", ["Nymphaea Caerulea", "Lust", "Burnana", "Cannabis Café", "Dark Night of the Soul", "This Too Shall Pass", "When the Linden Blooms", "Oud de Pasión", "Smoke Oud"], ["Aftermath", "Memento Mori", "Wrath"]],
    [OUTSIDER, ["Dragon’s Breath", "Draco", "Xocolate Crotch", "Guilty as Charged", "Amaretto Coffee"], ["Bananaccino", "Sweet Tooth"]],
  ]) {
    await page.goto(url);
    const line = page.locator(".human-unsmelled-block p.human-unsmelled");
    await expect(line).toHaveCount(1);
    const text = (await line.textContent()).trim();
    expect(text.startsWith("Not smelled yet: "), url).toBe(true);
    expect(text.endsWith("."), "one sentence").toBe(true);
    some.forEach((n) => expect(text, n).toContain(n));
    smelled.forEach((n) => expect(text, n + " has been smelled").not.toContain(n));
    await expect(page.locator(".human-unsmelled-block .human-unsmelled-from a").first()).toHaveAttribute("href", /^https:\/\//);
    // It stands after the last word, inside the page's main.
    expect(await page.evaluate(() => document.querySelector("main .human-after + .human-unsmelled-block") !== null)).toBe(true);
  }
});

/* THE HOUSE'S PICTURE, CROPPED — "MAKE SURE THE IMAGE IS CROPPED
   ACCORDINGLY FOR THE LOST TRIBES HOUSE IMAGE": the copy the Houses view
   shows is the frame's own shape, so nothing of the mark is cut by it. */
test("Lost Tribe's picture on the Houses view is cropped to its frame", async ({ page }) => {
  await page.goto("/scent-descriptions/");
  const img = page.locator('.sheet-frame[href="../houses/lost-tribe.html"] img');
  await expect(img).toHaveAttribute("src", "../images/Lost Tribe/house-web/lost-tribe-house.webp");
  const size = await img.evaluate((el) => new Promise((done) => {
    const check = () => (el.naturalWidth ? done([el.naturalWidth, el.naturalHeight]) : setTimeout(check, 50));
    check();
  }));
  expect(Math.abs(size[0] / size[1] - 0.86)).toBeLessThan(0.01);
});

/* THE HOVER ANIMATIONS, "related to the animations on the pages of the
   fragrances themselves": Om's grand figure merging out of its pieces and its
   rings merging into one ("less random polygons ... more of the idea of
   grand stuff and merging", 2026-10-11); Outsider's door; Lost Tribe's
   flock, leaves and pollen. The loose shards, and Outsider's mark and its
   twin (its merging motifs), are gone from the code. */
test("the loose shards and Outsider's merging motifs are gone", () => {
  const src = read("motifs.js");
  ["function shard(", "outsiderMark", "outsiderRing", "function omMerge("].forEach((w) => expect(src, w).not.toContain(w));
});

/* OM'S RINGS, THE MOTIF (2026-10-11, later — "lets focus on the two circles
   that converge together while rotating in 3D; i want you to make copies of
   those and focus on that. make the circles unique every time thet
   generate"): several standing at once, each of two or three circles, and
   no two drawn alike. */
test("Om's rings on the Houses view are several at once, and each drawn its own way", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/scent-descriptions/#house-10");
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await expect.poll(() => page.evaluate(() => window.HouseMotifs.rings().length), { timeout: 20000 }).toBeGreaterThanOrEqual(3);
  const rings = await page.evaluate(() => window.HouseMotifs.rings());
  rings.forEach((r) => expect(r.length, "two or three circles to each").toBeGreaterThanOrEqual(2));
  const look = (st) => JSON.stringify([st.line, st.ticks, st.beads, st.double > 0, st.cardinals, st.gold, Math.round(st.width * 10)]);
  const all = rings.flat().map(look);
  expect(new Set(all).size, `no two circles drawn alike: ${all.join(" ")}`).toBe(all.length);
});
/* OUTSIDER'S WINDOW ON THE HOUSES VIEW, and its incense (2026-11-03 —
   "complicate the window in the SD page when selecting outsider
   parfumerie, and remove the door. Add another element on the bottom left
   that is small"; then "model it after the old windows with blinds like in
   italy or spain", with the owner's picture of one; before that, a door
   and a window under one light, and "ignore the making the darkening of
   the page for outsider, make it white"): nothing is darkened — the
   motifs' canvas has no ground of its own, the words stay ink; no door; the
   window seen from the street, high on the right, clear of the way round,
   its two louvred shutters swung out and folded back against the wall and
   never past it; the house's green in the shutters and the room behind the
   glass; a small stick of incense at the bottom left, its smoke rising. */
test("Outsider's window on the Houses view stands on white, its shutters folding back against the wall, and incense at the bottom left", async ({ page }) => {
  test.setTimeout(90000);
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/scent-descriptions/#house-11");
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await expect.poll(() => page.evaluate(() => window.HouseMotifs.windows().length), { timeout: 20000 }).toBe(1);
  // NO DOOR: a window and the incense, and nothing else.
  expect(Object.keys(await page.evaluate(() => window.HouseMotifs.census())).sort()).toEqual(["casement", "incense"]);
  // THE SHUTTERS, swung out slowly and folded back: rising to rest, never past it.
  let most = 0, last = 0, rest = 0, fell = 0;
  for (let i = 0; i < 50; i++) {
    const d = await page.evaluate(() => window.HouseMotifs.windows()[0]);
    if (d) {
      rest = d.rest;
      // (a breath of a draft lifts it off the wall a hair now and then;
      // a swing back from past it would be far more than that)
      if (d.angle < last - 0.05) fell++;
      most = Math.max(most, d.angle);
      last = d.angle;
    }
    await page.waitForTimeout(150);
  }
  expect(last, "folded back against the wall").toBeGreaterThan(rest * 0.9);
  expect(most, "and never swung past where it rests").toBeLessThan(rest + 0.02);
  expect(fell, "nor back").toBe(0);
  // NOTHING DARKENED: no ground on the motifs' canvas, the Menu in ink, the
  // stage not dark for the cursor, and no class left for a dark view.
  const ground = await page.locator(".sheet-motifs").evaluate((c) => getComputedStyle(c).backgroundColor);
  expect(ground, "the motifs lay no ground of their own").toMatch(/rgba\(0, 0, 0, 0\)|transparent/);
  const menu = await page.locator(".menu-trigger").evaluate((m) => getComputedStyle(m).color);
  expect(menu.match(/\d+/g).slice(0, 3).map(Number).every((v) => v < 80), "the Menu in ink: " + menu).toBe(true);
  expect(await page.locator(".sheet-stage.dark-surface, body.sheet-night").count()).toBe(0);
  // THE WINDOW, high on the right, clear of the way round.
  const d = await page.evaluate(() => window.HouseMotifs.windows()[0]);
  const nav = await page.locator(".sheet-nav").boundingBox();
  expect(d.window.left, "on the right").toBeGreaterThan(1440 * 0.55);
  expect(d.window.right, "clear of the way round").toBeLessThan(nav.x);
  expect(d.window.bottom, "high in the wall").toBeLessThan(900 * 0.6);
  // THE INCENSE, small, at the bottom left, smoking.
  const inc = (await page.evaluate(() => window.HouseMotifs.incense()))[0];
  expect(inc.x, "on the left").toBeLessThan(1440 * 0.15);
  expect(inc.y, "at the foot").toBeGreaterThan(900 * 0.8);
  expect(inc.y - inc.tip.y, "small").toBeLessThan(90);
  expect(inc.smoke, "its smoke rising").toBeGreaterThan(20);
  // The house's green in the shutters and the room behind the glass, and
  // the frames in ink.
  const light = await page.locator(".sheet-motifs").evaluate((c, b) => {
    const k = c.width / innerWidth, px = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    let win = 0, inked = 0;
    for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
      const i = (y * c.width + x) * 4;
      if (px[i + 3] < 40) continue;
      if (px[i] < 90 && px[i + 1] < 90 && px[i + 2] < 90) inked++;
      const green = px[i + 1] > px[i] + 25 && px[i + 1] > px[i + 2] + 12;
      if (!green) continue;
      const X = x / k, Y = y / k;
      if (X > b.window.left && X < b.window.right && Y > b.window.top && Y < b.window.bottom) win++;
    }
    return { win, inked };
  }, d);
  expect(light.win, "green in the shutters and the glass").toBeGreaterThan(300);
  expect(light.inked, "the window and its frames drawn in ink").toBeGreaterThan(200);
  expect(errors).toEqual([]);
});

/* LOST TRIBE'S BIRDS ON THE HOUSES VIEW, flown as on the house's own page
   (2026-10-11, later — "why when you click the birds they disappear and
   restart? dont do that? animate them the same way as inside the page
   please"). A press on the page, away from any house, lets nothing go — it
   counted as a drag, which let the house at the front go and started its
   motifs again — and the birds turn from the hand, flapping faster. */
test("Lost Tribe's birds on the Houses view stay when the page is pressed, and scatter from the hand", async ({ page }) => {
  test.setTimeout(90000);
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/scent-descriptions/#house-12");
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  const inView = () => page.evaluate(() => window.HouseMotifs.flocks().flat().filter((b) => b.x > 160 && b.x < innerWidth - 160 && b.y > 80 && b.y < innerHeight - 80));
  await expect.poll(async () => (await inView()).length, { timeout: 40000 }).toBeGreaterThan(2);
  await page.mouse.move(40, 870);
  await page.mouse.down();
  await page.waitForTimeout(160);           // a press held as long as a hand holds one
  await page.mouse.up();
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => document.getElementById("sheet").classList.contains("musing")), "the house at the front is still rested on").toBe(true);
  expect((await page.evaluate(() => window.HouseMotifs.census())).flock || 0, "and its birds are still flying").toBeGreaterThan(0);
  // The hand among them: they turn from it, flapping faster. (Away from
  // the hand, in the corner, they flap at their own pace.)
  const birds = (await inView()).filter((b) => Math.hypot(b.x - 40, b.y - 870) > 220);
  expect(birds.every((b) => b.rate <= 10.5), "flapping at their own pace").toBe(true);
  // A bird is quick, and a busy machine slow to move the hand: the hand is
  // put where one is now, until one is near enough to turn.
  await expect.poll(async () => {
    const bs = await inView();
    if (!bs.length) return false;
    await page.mouse.move(bs[0].x + Math.sign(bs[0].vx) * 30, bs[0].y);
    await page.waitForTimeout(120);
    return (await page.evaluate(() => window.HouseMotifs.flocks().flat())).some((o) => o.rate > 11);
  }, { timeout: 30000, message: "the near ones flap faster, turning away" }).toBe(true);
  expect(errors).toEqual([]);
});
for (const [no, kinds] of [["10", ["omRing"]], ["11", ["casement", "incense"]], ["12", ["flock", "leafFall", "pollenRise"]]]) {
  test(`the Houses view's motifs come up for house ${no} at the front`, async ({ page }) => {
    test.setTimeout(60000);
    const errors = collectPageErrors(page);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/scent-descriptions/#house-" + no);
    await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
    await expect(page.locator("#sheet")).toHaveAttribute("data-front", String(+no));
    await expect.poll(() => page.evaluate(() => Object.keys(window.HouseMotifs.census())), { timeout: 15000 })
      .toEqual(expect.arrayContaining(kinds.slice(0, 1)));
    await page.waitForTimeout(3000);
    const seen = await page.evaluate(() => Object.keys(window.HouseMotifs.census()));
    kinds.forEach((k) => expect(seen, k).toContain(k));
    expect(errors).toEqual([]);
  });
}
