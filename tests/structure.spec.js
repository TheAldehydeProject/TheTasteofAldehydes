// ============================================================
// THE STRUCTURE (categories/theories.html)
//
// That category is a technical drawing in three dimensions that you
// travel into: a frame of ribs and rails running away into the depth,
// a ruled spine along the floor, and a swarm of particles in the air.
// Every theory is a STATION standing at its own depth along a road;
// the unnamed assemblies between them are FIXTURES, which are
// structure only and not clickable.
//
// These check that the structure is grown from the page's own rows,
// that the travel is the page's own scroll, that going further in
// brings new stations up and leaves the ones behind you off the page,
// that going BACK fills the air again (a bug this page has had), that
// the spine is a wheel, that a station is what you click and nothing
// else on the drawing is, that the palette is white on near-black
// rather than a blue sky, and that switching the script off leaves
// the plain list behind.
// ============================================================
const { test, expect } = require("@playwright/test");
const { serveDependenciesLocally, collectPageErrors } = require("./helpers");

const PAGE = "/theories/";

/** Which stations are on the page, and how strongly. */
const drawnNow = (page) =>
  page.evaluate(() => {
    const out = {};
    [...document.querySelectorAll(".structure-stop")].forEach((stop, i) => {
      if (stop.classList.contains("gone")) return;
      const r = stop.getBoundingClientRect();
      out[i] = { lit: parseFloat(stop.style.opacity), width: r.width, x: r.left, y: r.top };
    });
    return out;
  });

/** How much is actually drawn in the air: bright pixels on the
    canvas. The ground is near-black, so anything this light is a
    particle, a rib or a rule rather than the page itself. */
const inkNow = (page) =>
  page.evaluate(() => {
    const canvas = document.querySelector(".structure-field");
    const shot = canvas.getContext("2d")
      .getImageData(0, 0, canvas.width, canvas.height).data;
    let bright = 0, neutral = 0, cool = 0;
    for (let n = 0; n < shot.length; n += 4) {
      const light = (shot[n] + shot[n + 1] + shot[n + 2]) / 3;
      if (light <= 60) continue;
      bright++;
      if (Math.abs(shot[n + 2] - shot[n]) <= 22) neutral++;
      else if (shot[n + 2] > shot[n] + 24) cool++;
    }
    return { bright: bright, neutral: neutral, cool: cool };
  });

async function waitForStructure(page) {
  await page.waitForSelector(".structure-field", { timeout: 15000 });
  await page.waitForFunction(
    () => document.querySelectorAll(".structure-stop:not(.gone)").length > 0,
    null,
    { timeout: 15000 }
  );
}

test.beforeEach(async ({ page }) => {
  await serveDependenciesLocally(page);
});

test("the structure is grown from the page's own rows", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto(PAGE);
  await waitForStructure(page);

  const built = await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".work-row")];
    const stops = [...document.querySelectorAll(".structure-stop")];
    return {
      rows: rows.length,
      stops: stops.length,
      names: stops.map((s) => s.querySelector(".structure-name").textContent.trim()),
      rowNames: rows.map((r) => r.querySelector(".work-row-title").textContent.trim()),
      hrefs: stops.map((s) => s.getAttribute("href")),
      rowHrefs: rows.map((r) => r.getAttribute("href")),
      numbers: stops.map((s) => s.querySelector(".structure-no").textContent.trim()),
      structured: document.body.classList.contains("structured"),
    };
  });

  expect(built.rows, "there should be theories on the page").toBeGreaterThan(2);
  expect(built.stops, "one station for each of them").toBe(built.rows);
  expect(built.names).toEqual(built.rowNames);
  expect(built.hrefs).toEqual(built.rowHrefs);
  expect(built.numbers[0]).toBe("01");
  expect(built.structured).toBe(true);
  expect(errors).toEqual([]);
});

test("the travel is the page's own scroll, so the page is a road", async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);

  // Made tall enough to hold the road. Doing it this way rather than
  // catching the wheel is what keeps the scrollbar, the arrow keys,
  // Page Down and a finger on a phone all working for free.
  const road = await page.evaluate(() => ({
    page: document.documentElement.scrollHeight,
    window: window.innerHeight,
    stops: document.querySelectorAll(".structure-stop").length,
  }));
  expect(road.page, "several screens of road").toBeGreaterThan(road.window * road.stops);

  // And the scroll drives it: the readout says which station you are
  // among and how far along you have come. Both are kept.
  const before = await page.locator(".structure-readout").textContent();
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.45));
  await page.waitForTimeout(1200);
  const after = await page.locator(".structure-readout").textContent();
  expect(after, "the readout should follow the scroll").not.toBe(before);
  expect(after, "the n of four and the percentage").toMatch(/\d\d \/ 04.+\d\d\d%/);
});

/* THE THEORIES, AND WHAT IS TO COME (2026-10-20 — "some theories have a
   wrong page (after theory 3), so please remove that and explain that the
   theories will be added later"): six placeholder rows opened the
   template; they are gone, no station opens it, and the page's own line —
   that more will be added later — comes up at the end of the road, and
   not before the last theory has gone past. */
test("the four theories, and at the end of the road the line saying more will come", async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  const hrefs = await page.$$eval(".structure-stop", (all) => all.map((a) => a.getAttribute("href")));
  // the fourth, the Olfactory Response Curve, since 2026-12-11
  expect(hrefs).toEqual(["../works/theory-01.html", "../works/theory-02.html", "../works/theory-03.html", "../works/theory-04.html"]);
  const later = page.locator(".structure-later");
  await expect(later).toHaveText(/More theories will be added later\./);
  const lit = () => later.evaluate((el) => parseFloat(getComputedStyle(el).opacity));
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.6));
  await page.waitForTimeout(1500);
  expect(await lit(), "not while the theories are still to come").toBeLessThan(0.05);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(lit, { timeout: 6000 }).toBeGreaterThan(0.9);
  // and without the script it is the line under the list
  expect(await page.locator(".theories-later").textContent()).toBe("More theories will be added later.");
});

test("going further in brings new stations up and leaves the old behind",
  async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(600);

  const near = await drawnNow(page);
  expect(Object.keys(near).length, "something should be in the frame").toBeGreaterThan(0);
  const first = Object.keys(near)[0];

  // Most of the way down the road (since 2026-10-20 it has three
  // theories on it, so five screens was past the end of it).
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.62));
  await page.waitForTimeout(1500);
  const far = await drawnNow(page);

  expect(Object.keys(far).length, "and something further in too").toBeGreaterThan(0);
  // What was in front of you at the start is behind you now, and a
  // station behind you is off the page rather than faded to nothing
  // and still catching the pointer.
  expect(far[first], `station ${first} should have gone past`).toBeUndefined();
  const arrived = Object.keys(far).filter((k) => !near[k]);
  expect(arrived.length, "new ones should have come up out of the dark").toBeGreaterThan(0);
});

test("travelling back fills the air again, as many times as you like",
  async ({ page }) => {
  // A REGRESSION TEST. The swarm used to be carried along: a particle
  // that went behind you was put back out at the far end. Going
  // forward that is invisible, but going *back* nothing is ever put
  // back in front of you, so scrolling up emptied the air and left a
  // bare frame. It now wraps both ways, and this is what says so.
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(700);

  const start = await inkNow(page);
  expect(start.bright, "the air should be full to begin with").toBeGreaterThan(400);

  // The air at a place is read at it and a little before it, and averaged:
  // one reading is one random arrangement of the specks nearest the eye,
  // and some arrangements are sparse (the end of the road, since the
  // fourth theory lengthened it on 2026-12-11, read 482 against a start of
  // about 1300, where the place 100px before it read 967). An emptied air
  // — the regression — reads near nothing at all three.
  const at = async (y) => {
    const max = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const top = Math.min(y, max);
    let sum = 0;
    for (const back of [0, 150, 300]) {
      await page.evaluate((y) => window.scrollTo(0, y), Math.max(0, top - back));
      await page.waitForTimeout(800);
      sum += (await inkNow(page)).bright;
    }
    return sum / 3;
  };

  const deep = await at(6000);
  const back = await at(0);
  const middle = await at(2500);
  const deepAgain = await at(6000);

  [["far in", deep], ["back at the start", back],
   ["part way again", middle], ["and far in again", deepAgain]].forEach(([where, ink]) => {
    expect(ink, `the air should still be full ${where}`)
      .toBeGreaterThan(start.bright * 0.4);
  });
});

test("travelling back comes all the way back to the beginning", async ({ page }) => {
  // A REGRESSION TEST. The travel used to creep forward on its own and
  // add that up frame after frame, so where you were was the scroll
  // plus however long the page had been open: leave it a minute and
  // the start of the road was a minute behind you, and scrolling back
  // to the top of the page no longer got you back to the beginning of
  // it. The page is still never quite still — the creep is a breath in
  // and out of a fixed place now — but every bit of the travel is
  // something the scrollbar can undo.
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(700);

  const reading = () => page.locator(".structure-readout").textContent();
  const first = Object.keys(await drawnNow(page))[0];
  const was = (await drawnNow(page))[first];
  expect(await reading(), "at the top of the road").toMatch(/000%/);

  // Left alone: the page moves in itself, but it does not travel.
  await page.waitForTimeout(7000);
  expect(await reading(), "standing still should stay at the start").toMatch(/000%/);
  const idled = (await drawnNow(page))[first];
  expect(
    Math.hypot(idled.x - was.x, idled.y - was.y),
    "and the station in front of you should still be where it was"
  ).toBeLessThan(14);

  // Down the road and back again: the beginning is still the beginning.
  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 4));
  await page.waitForTimeout(1300);
  const partWay = await reading();
  expect(partWay, "further in").not.toMatch(/000%/);
  // And it holds there too: the drawing breathes, the reading does not.
  await page.waitForTimeout(5000);
  expect(await reading(), "the reading should hold wherever you stop").toBe(partWay);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1600);

  expect(await reading(), "back at the top of the page").toMatch(/000%/);
  const back = (await drawnNow(page))[first];
  expect(back, "the first station should be in front of you again").toBeTruthy();
  expect(
    Math.hypot(back.x - was.x, back.y - was.y),
    `it should be back where it started: was ${JSON.stringify(was)}, now ${JSON.stringify(back)}`
  ).toBeLessThan(30);
});

test("the drawing sets itself up when the page opens", async ({ page }) => {
  // Recorded by the page itself, frame by frame, rather than the test
  // trying to photograph the right moment: on a slow machine the
  // opening can be over before a test could look.
  await page.addInitScript(() => {
    window.__setUp = { unlit: 0, lit: 0, first: -1, list: 0 };
    const watch = () => {
      const shell = document.querySelector(".structure");
      const rows = document.querySelector(".work-list");
      // The plain list this page replaces must never be seen.
      if (rows && rows.getBoundingClientRect().height > 40 &&
          getComputedStyle(rows).visibility === "visible") {
        window.__setUp.list++;
      }
      if (shell) {
        const lit = shell.classList.contains("lit");
        window.__setUp[lit ? "lit" : "unlit"]++;
        const canvas = shell.querySelector(".structure-field");
        if (!lit && window.__setUp.first < 0 && canvas && canvas.width) {
          // How much is drawn on the very first frame of the opening.
          const shot = canvas.getContext("2d")
            .getImageData(0, 0, canvas.width, canvas.height).data;
          let bright = 0;
          for (let n = 0; n < shot.length; n += 4) {
            if ((shot[n] + shot[n + 1] + shot[n + 2]) / 3 > 60) bright++;
          }
          window.__setUp.first = bright;
        }
      }
      if (performance.now() < 6000) requestAnimationFrame(watch);
    };
    requestAnimationFrame(watch);
  });

  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(2600);

  const setUp = await page.evaluate(() => window.__setUp);
  expect(setUp.list, "the plain list it replaces should never be shown").toBe(0);
  expect(setUp.unlit, "there should be an opening to watch").toBeGreaterThan(4);
  expect(setUp.lit, "and it should finish").toBeGreaterThan(4);

  // It is built rather than faded up: at the start of it there is far
  // less on the drawing than there is at the end.
  const settled = (await inkNow(page)).bright;
  expect(setUp.first, `it began with ${setUp.first} lit and settled at ${settled}`)
    .toBeLessThan(settled * 0.55);

  // And the chrome comes with it rather than standing there first.
  await expect(page.locator(".structure")).toHaveClass(/lit/);
  expect(await page.evaluate(() =>
    getComputedStyle(document.querySelector(".structure-readout")).opacity)).toBe("1");
});

test("clicking a station lays it out and writes a card beside it", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(700);

  const station = page.locator(".structure-stop:not(.gone)").first();
  const name = await station.locator(".structure-name").textContent();
  const inFrame = await station.boundingBox();
  // The drawing never stands quite still, so the pointer is put at a
  // place on the screen rather than at an element: waiting for a
  // station to stop moving would wait for ever.
  const middle = (box) => [box.x + box.width / 2, box.y + box.height / 2];

  // It is a CLICK, not a hover: travelling past nine of them should
  // not keep taking the page apart.
  await page.mouse.move(...middle(inFrame));
  await page.waitForTimeout(700);
  expect(await page.locator(".structure-stop.open").count(),
    "pointing at one should do nothing").toBe(0);

  await page.mouse.click(...middle(inFrame));
  await page.waitForTimeout(900);

  expect(page.url(), "the first click opens it, it does not follow it")
    .toContain("/theories/");
  await expect(page.locator(".structure-stop.open")).toHaveCount(1);

  // The figure has come out of the frame and been set out on the
  // window, and the card carries the theory.
  const laid = await page.locator(".structure-stop.open").boundingBox();
  expect(Math.hypot(laid.x - inFrame.x, laid.y - inFrame.y),
    "the station should have moved out of the frame").toBeGreaterThan(40);
  const card = page.locator(".structure-stop.open .structure-card");
  await expect(card).toBeVisible();
  expect(await card.locator(".structure-card-name").textContent()).toBe(name);
  // no "STATION 01 / 04", no "DEPTH" and no "% ALONG" on any card
  // (2026-12-15 — "please remove 'depth' 'n along' and 'station n/4'")
  expect(await page.locator(".structure-card-kicker, .structure-card-spec").count()).toBe(0);
  for (const said of await page.locator(".structure-card").allTextContents()) {
    expect(said).not.toMatch(/STATION|DEPTH|ALONG/i);
  }

  // One name, one place: the copy under the figure is gone while the
  // card is carrying it.
  expect(
    await page.evaluate(() =>
      getComputedStyle(document.querySelector(".structure-stop.open .structure-say")).opacity)
  ).toBe("0");

  // And the next click is the one that opens the theory.
  await page.mouse.click(...middle(laid));
  await page.waitForTimeout(900);
  expect(page.url(), "the second click follows it").toMatch(/works\//);
  expect(errors).toEqual([]);
});

test("a set-out station goes back: on escape, and on travelling", async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(700);

  const open = async () => {
    const box = await page.locator(".structure-stop:not(.gone)").first().boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(800);
    await expect(page.locator(".structure-stop.open")).toHaveCount(1);
  };

  await open();
  await page.keyboard.press("Escape");
  await page.waitForTimeout(700);
  expect(await page.locator(".structure-stop.open").count(), "escape puts it back").toBe(0);
  expect(await page.evaluate(() => document.activeElement.className),
    "and leaves you on the station you were reading").toContain("structure-stop");

  // Going further in is what this page is, so it is never the thing
  // that is blocked: travelling puts the station back by itself.
  await open();
  await page.evaluate(() => window.scrollBy(0, 500));
  await page.waitForTimeout(700);
  expect(await page.locator(".structure-stop.open").count(),
    "travelling puts it back").toBe(0);
  expect(page.url(), "and does not follow the link").toContain("/theories/");
});

test("the spine is the wheel: it can be dragged, and pressed", async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(500);

  const wheel = page.locator(".structure-spine");
  await expect(wheel).toHaveAttribute("aria-label", /travel/i);
  const box = await wheel.boundingBox();
  const middle = await page.evaluate(() => window.innerWidth / 2);
  expect(Math.abs(box.x + box.width / 2 - middle), "it runs down the middle")
    .toBeLessThan(4);

  // Dragging it up the screen travels further in, the way dragging a
  // page does — and it does that by writing the page's own scroll, so
  // the rule and the scrollbar can never disagree.
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7);
  await page.mouse.down();
  for (let n = 1; n <= 8; n++) {
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.7 - n * 22);
    await page.waitForTimeout(16);
  }
  await page.mouse.up();
  await page.waitForTimeout(800);
  const dragged = await page.evaluate(() => window.scrollY);
  expect(dragged, "dragging up should travel in").toBeGreaterThan(100);

  // And pressed rather than dragged — which is the only way it can be
  // used from the keyboard — it goes on to the next station.
  await wheel.click({ position: { x: box.width / 2, y: box.height - 30 } });
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => window.scrollY),
    "pressing it should go on").toBeGreaterThan(dragged);
});

/* A FINGER IS NOT THE WHEEL (2026-10-14 — "remove scrolling feature on
   theories, with the lower half of the screen. Scrolling should be normal,
   but the meter thing or the ruler thing in the middle bottom should not
   interfere with normal scrolling on the phone"): on a phone the wheel is
   most of the lower half of the screen, and a swipe there was taken from the
   page and turned into travel at 2.4 times the finger — 240px swiped went
   612 down the road. A swipe over it scrolls the page now as one beside it
   does; a tap on it still goes on to the next theory; the line at the foot
   says to tap it. A mouse still drags it (above). */
test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("a finger on the ruler scrolls the page as it does anywhere else, and a tap on it still goes on", async ({ page, context }) => {
    await page.goto(PAGE);
    await waitForStructure(page);
    await page.waitForTimeout(500);
    const cdp = await context.newCDPSession(page);
    const box = await page.locator(".structure-spine").boundingBox();
    // A swipe of 240px up the screen, a touch at a time, as a finger sends it.
    const swipe = async (x, y) => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(300);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
      for (let i = 1; i <= 12; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - i * 20 }] });
        await page.waitForTimeout(16);
      }
      await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
      await page.waitForTimeout(800);
      return page.evaluate(() => window.scrollY);
    };
    const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height * 0.6);
    const beside = await swipe(24, 300);
    const over = await swipe(x, y);
    expect(beside, "(a swipe scrolls the page)").toBeGreaterThan(150);
    expect(over, "a swipe over the ruler scrolls the page as one beside it does").toBeLessThan(beside * 1.15);
    expect(over).toBeGreaterThan(beside * 0.85);
    expect(await page.locator(".structure-spine").evaluate((el) => getComputedStyle(el).touchAction)).toBe("pan-y");
    await expect(page.locator(".structure-cue").first(), "and the line at the foot says to tap it").toContainText("tap the rule");
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    await page.touchscreen.tap(x, y);
    await expect.poll(() => page.evaluate(() => window.scrollY), { message: "a tap on it still goes on" }).toBeGreaterThan(20);
  });
});

/* AND ITS TWIN GOES BACK (2026-10-01): "add an option at the bottom to go
   back a theory (exactly as there is an option to go forward)". Beside the
   wheel at the foot, saying so; pressed, it goes back to the theory before
   — and from the first, round to the last. */
test("beside the wheel, its twin goes back a theory", async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(800);
  const back = page.locator(".structure-back");
  await expect(back).toHaveAttribute("aria-label", /back/i);
  await expect(back).toContainText("back a theory");
  const at = await back.boundingBox(), wheel = await page.locator(".structure-spine").boundingBox();
  expect(at.x + at.width, "on the wheel's left").toBeLessThanOrEqual(wheel.x + 1);
  expect(at.y + at.height, "at the foot").toBeGreaterThan((await page.evaluate(() => innerHeight)) - 2);
  const which = () => page.evaluate(() => +document.querySelector(".structure-readout").textContent.trim().slice(0, 2));
  const wheelPress = async () => { await page.locator(".structure-spine").click({ position: { x: wheel.width / 2, y: wheel.height - 30 } }); await page.waitForTimeout(1500); };
  await wheelPress();
  await wheelPress();
  await wheelPress();
  const there = await which();
  expect(there, "gone on").toBeGreaterThan(1);
  await back.click();
  await page.waitForTimeout(1500);
  expect(await which(), "back one").toBe(there - 1);
  // Back to the first, and round to the last.
  for (let k = there - 1; k > 1; k--) { await back.click(); await page.waitForTimeout(1300); }
  expect(await which()).toBe(1);
  await back.click();
  await page.waitForTimeout(1800);
  expect(await which(), "round to the last").toBe(await page.locator(".structure-stop").count());
});

test("a station is the thing you click, and nothing else on the drawing is",
  async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(600);

  const there = page.locator(".structure-stop:not(.gone)").first();
  await expect(there).toHaveAttribute("href", /works\//);

  // The link is laid over the assembly rather than beside it, so what
  // you click is the station and not a caption next to it.
  const box = await there.boundingBox();
  expect(box.width, "wide enough to be the assembly").toBeGreaterThan(40);
  expect(box.height, "and tall enough").toBeGreaterThan(40);

  // The fixtures are drawn the same way and are deliberately NOT
  // clickable: the only links on the drawing are the theories.
  const links = await page.evaluate(() => ({
    all: document.querySelectorAll(".structure a").length,
    stations: document.querySelectorAll(".structure-stop").length,
  }));
  expect(links.all, "only the stations are links").toBe(links.stations);

  await there.focus();
  expect(await page.evaluate(() => document.activeElement.className))
    .toContain("structure-stop");
});

test("it is drawn white on near-black, not blue on a night sky", async ({ page }) => {
  await page.goto(PAGE);
  await waitForStructure(page);
  // Once it has finished setting itself up, rather than a moment after
  // it started: the marks that carry the cool accent are the last
  // things to come up, and on a busy machine a fixed wait can land
  // before them.
  await page.waitForSelector(".structure.lit", { timeout: 15000 });
  await page.waitForTimeout(400);

  // A full-bleed dark region has to carry `dark-surface`, or nav.js's
  // cursor stays dark over it and is invisible.
  await expect(page.locator(".structure")).toHaveClass(/dark-surface/);
  const tone = await page.evaluate(() => {
    const paint = getComputedStyle(document.querySelector(".structure")).backgroundColor;
    const [r, g, b] = paint.match(/\d+/g).map(Number);
    return (r + g + b) / 3;
  });
  expect(tone, "the ground should be near-black").toBeLessThan(30);
  // ...and a little lighter than it was: "Make the theories page a little
  // brighter" (2026-09-25). It was #0a0b0e, a tone of about 12.
  expect(tone, "a little brighter than it was").toBeGreaterThan(18);

  // READ AT THREE MOMENTS AND TAKEN TOGETHER. The drawing moves — the
  // carriage and the traverses carry the accent across it — so one
  // reading is one moment's mix, and on a busy machine a single moment
  // came out at 0.649 against 0.65 while the same page read 0.7 a
  // second later. A page drawn in blue fails every one of the three;
  // a moment with a traverse in it no longer decides it alone.
  const ink = { bright: 0, neutral: 0, cool: 0 };
  for (let k = 0; k < 3; k++) {
    if (k) await page.waitForTimeout(250);
    const one = await inkNow(page);
    ink.bright += one.bright;
    ink.neutral += one.neutral;
    ink.cool += one.cool;
  }
  expect(ink.bright, "there should be something drawn on it").toBeGreaterThan(400);
  // Mostly white and grey. The cool blue is kept back for the marks
  // that say a station can be opened — the brackets, the crosshair,
  // the ring round a node — so there is some of it on the page, but
  // it is the exception and not the page itself. Drawing a whole
  // station in it filled the screen with blue as you came up on one,
  // and then blue stopped meaning anything.
  expect(ink.neutral / ink.bright, "most of it near-white").toBeGreaterThan(0.65);
  expect(ink.cool, "with a cool accent somewhere on it").toBeGreaterThan(20);
});

test("without the script the page is the plain list of theories", async ({ page }) => {
  await page.route("**/structure.js*", (route) => route.abort());
  await page.goto(PAGE);
  await page.waitForTimeout(500);

  expect(await page.evaluate(() => document.body.classList.contains("structured")))
    .toBe(false);
  expect(await page.locator(".structure").count(), "nothing is drawn").toBe(0);
  const rows = page.locator(".work-row");
  expect(await rows.count()).toBeGreaterThan(2);
  await expect(rows.first()).toBeVisible();
  await expect(page.locator(".page-content h1")).toBeVisible();
});

test("with animation turned off it does not creep on its own", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PAGE);
  await waitForStructure(page);
  await page.waitForTimeout(700);

  const before = await drawnNow(page);
  await page.waitForTimeout(1300);
  const after = await drawnNow(page);
  const both = Object.keys(before).filter((k) => after[k]);
  expect(both.length, "something should be there both times").toBeGreaterThan(0);
  both.forEach((k) => {
    expect(
      Math.hypot(after[k].x - before[k].x, after[k].y - before[k].y),
      "it should stand still until it is travelled through"
    ).toBeLessThan(2);
  });

  // Still fully readable, though: it is held still, not switched off.
  await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.45));
  await page.waitForTimeout(900);
  expect(await page.locator(".structure-readout").textContent()).toMatch(/\d\d \/ \d\d/);
});
