// ============================================================
// THE FRAGRANCE READER
//
// Pressing a fragrance in the Fragrances view of the contact sheet
// page used to LEAVE THE PAGE. The owner asked for it not to: "i dont
// want the page for the fragrances in SD to take you to a new page
// when you click a new fragrance. I want the fragrances to open in
// page and one by one."
//
// So these are about four things, and the first is the whole point:
// the address does not change.
// ============================================================
const { test, expect } = require("@playwright/test");
const { serveDependenciesLocally, collectPageErrors } = require("./helpers");

const SHEET = "/scent-descriptions/";

/** Get to the Fragrances view, which is not what the page opens as —
    AS THE OLD TABLE, which is kept under the line at the owner's word
    and is still what a file on the line presses (tests/fragrance-line
    .spec.js opens the reader from the line itself). */
async function toTheList(page) {
  await page.route("**/fragrance-line.js*", (route) => route.abort());
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForTimeout(1600);
  await page.locator('.sheet-filter[data-view="fragrances"]').click();
  await page.waitForTimeout(1300);
}

/* IT OPENS IN PLACE. The address is what this is really about: a
   fragrance that opened by navigating would pass every other check
   here and still be the thing the owner asked to be rid of. */
test("a fragrance opens in the page, without leaving it", async ({ page }) => {
  const errors = collectPageErrors(page, ["Failed to load resource"]);
  await toTheList(page);
  const was = page.url();

  await page.locator('.index-what a[href*="part-03"]').click();
  await page.waitForTimeout(1500);

  expect(page.url(), "it should not have gone anywhere").toBe(was);
  await expect(page.locator(".frag-reader.is-here")).toHaveCount(1);
  // And the list it came from is gone, which is the "page turns blank".
  expect(await page.evaluate(
    () => document.querySelector(".index-page").hidden), "the table should be gone")
    .toBe(true);

  expect(errors).toEqual([]);
});

/* AND IT CARRIES THE THREE THINGS THE OWNER ASKED FOR: "a picture, and
   a descripion, as well as the notes of that fragrance".

   THE WRITING IS FETCHED rather than copied. works/individual-
   fragrances.html is where a fragrance's writing lives, and this view
   lifts the part out of that page — two copies of the owner's own
   words is the one thing this site has a standing rule against. So
   what this really tests is that the fetch worked. */
test("it carries the picture, the writing and the notes", async ({ page }) => {
  await toTheList(page);
  // 03 is Tobacolor. (It was Haxan, whose notes are the two-part kind,
  // until Haxan moved to Parfum Prissana on Prin Lomros' page, 2026-12-08; its two
  // halves are checked there now, in notes.spec.js.)
  await page.locator('.index-what a[href*="part-03"]').click();
  await page.waitForTimeout(1600);

  const reader = page.locator(".frag-reader");
  await expect(reader.locator(".frag-name")).toHaveText("Tobacolor");
  await expect(reader.locator(".frag-house")).toHaveText("Dior");

  // A PICTURE, or the hatched placeholder standing in for one that is
  // not there yet — which is what every other page on this site does.
  await expect(reader.locator(".frag-plate")).toHaveCount(1);
  const plate = await reader.locator(".frag-plate").evaluate(
    (el) => ({ img: !!el.querySelector("img"), hatch: !!el.querySelector("div") }));
  expect(plate.img || plate.hatch, "there should be a picture or its placeholder").toBe(true);

  // THE WRITING, off the other page. Its text is not in this page's
  // own markup, so its being here at all is the fetch.
  const said = await reader.locator(".frag-text").textContent();
  expect(said.trim().length, "the writing should have been fetched").toBeGreaterThan(20);
  expect(said, "and it should not still be waiting on the fetch").not.toContain("Fetching");

  // THE NOTES, BEHIND A CLICK since 2026-09-23 — the owner asked for
  // them to be "also click to open", like on every house page. So there
  // is a VIEW NOTES button and nothing printed out, and pressing it opens
  // the same window, with Tobacolor's one list and its source.
  await expect(reader.locator(".frag-notes .note-half")).toHaveCount(0);
  const button = reader.locator(".frag-notes .note-open");
  await expect(button).toHaveCount(1);
  await button.click();
  await page.waitForTimeout(600);
  const shown = page.locator(".note-panel:not([hidden])");
  await expect(shown).toHaveCount(1);
  await expect(shown).toContainText("Tobacco Leaf");
  await expect(shown.locator(".note-cite")).toHaveCount(1);
  await expect(shown.locator(".note-cite")).toHaveText("Fragrantica");
});

/* ESCAPE SHUTS THE NOTES FIRST, and only then the fragrance. The notes
   window and the reader both answer the key; pressed once with the
   window up, it must not take the reader away from under it. And a
   fragrance opened after another carries its OWN window, not a pile of
   every window opened so far. */
test("escape shuts the notes before the fragrance, and windows do not pile up",
  async ({ page }) => {
  await toTheList(page);
  await page.locator('.index-what a[href*="part-03"]').click();
  await page.waitForTimeout(1600);
  await page.locator(".frag-notes .note-open").click();
  await page.waitForTimeout(600);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1000);
  await expect(page.locator(".note-panel:not([hidden])")).toHaveCount(0);
  await expect(page.locator(".frag-reader.is-here"), "the fragrance stays").toHaveCount(1);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(4200);
  await expect(page.locator(".frag-reader")).toBeHidden();

  await page.locator('.index-what a[href*="part-01"]').click();
  await page.waitForTimeout(1600);
  await expect(page.locator(".note-panel")).toHaveCount(1);
});

/* THE WAY BACK IS A FADE: "remove the transitions from the fragrances in
   fragrances SD to the fragrances SD page. Just make it fade away
   smoothly" (2026-09-27). It used to lift the pictures out onto the
   window and send them into squares of the grid; now nothing flies.
   Watched every frame: the reader only ever gets fainter, from whole to
   nothing, and smoothly — no step of more than a small part at once;
   the list is back behind it from the first frame of the fade; no
   picture is ever put on the window; and it all clears up.

   THE GRID IS STILL THE PAGE'S OWN: the reader is ruled into the same
   squares by the same declaration, so the ground does not change as the
   one fades into the other. */
test("going back, the fragrance simply fades away over the list, and nothing flies",
  async ({ page }) => {
  await toTheList(page);
  await page.locator('.index-what a[href*="part-03"]').click();
  await page.waitForTimeout(1500);

  const ruled = await page.evaluate(() => ({
    cell: getComputedStyle(document.documentElement)
      .getPropertyValue("--grid-cell").trim(),
    sheet: getComputedStyle(document.body).backgroundSize.split(",")[0].trim(),
    reader: getComputedStyle(document.querySelector(".frag-reader"))
      .backgroundSize.split(",")[0].trim(),
  }));
  expect(ruled.reader, `the sheet is ${ruled.sheet}, the reader ${ruled.reader}`)
    .toBe(ruled.sheet);
  expect(ruled.sheet).toBe(ruled.cell + " " + ruled.cell);

  const watching = page.evaluate(() => new Promise((done) => {
    const reader = document.querySelector(".frag-reader");
    const seen = [];
    const began = performance.now();
    (function tick() {
      seen.push({
        t: performance.now() - began,
        reader: reader.hidden ? 0 : +getComputedStyle(reader).opacity,
        writing: reader.hidden ? 0 : +getComputedStyle(reader.querySelector(".frag-in")).opacity,
        listBack: !document.querySelector(".index-page").hidden,
        fliers: document.querySelectorAll(".frag-flier").length,
      });
      if (performance.now() - began < 1500) requestAnimationFrame(tick);
      else done(seen);
    })();
  }));
  await page.locator(".frag-back").click();
  const seen = await watching;
  const fading = seen.filter((f) => f.reader > 0.01 && f.reader < 0.99);
  expect(fading.length, "a fade, seen over several frames").toBeGreaterThan(8);
  let rise = 0, step = 0;
  seen.forEach((f, i) => {
    if (!i) return;
    rise = Math.max(rise, f.reader - seen[i - 1].reader);
    step = Math.max(step, seen[i - 1].reader - f.reader);
  });
  expect(rise, "it never comes back").toBeLessThan(0.02);
  expect(step, "and it goes smoothly, a little at a time").toBeLessThan(0.25);
  expect(Math.max(...seen.map((f) => f.fliers)), "no picture flies").toBe(0);
  // The writing and the picture go together, with the reader: the writing
  // never goes first on its own.
  fading.forEach((f) => expect(f.writing, "the writing stays whole while the reader fades").toBeGreaterThan(0.99));
  expect(fading.every((f) => f.listBack), "the list is back behind it the whole way").toBe(true);
  expect(seen[seen.length - 1].reader, "and it is gone").toBe(0);

  await expect(page.locator(".frag-reader")).toBeHidden();
  await expect(page.locator(".index-table")).toBeVisible();
  await expect(page.locator(".frag-flier")).toHaveCount(0);
});

/* IT DOES NOT FLASH THE TABLE BACK ON THE WAY IN, which is a bug the
   owner reported in exactly those words: "there is a lag where the
   thing in the back (the original fragrances text) appear and it looks
   choppy (before the perfume specific page fades in, the one that
   faded away reappears)".

   WHAT IT WAS. The script fades the table out, then sets `hidden` on
   it and takes the fading class off in the same breath. `hidden` is an
   attribute, and the browser's own `[hidden] { display: none }` lives
   in the user-agent stylesheet, which any author rule outranks — and
   this page gives `.index-page` a display twice over. So `hidden` did
   nothing, and taking the class off snapped the table back to FULL
   STRENGTH, where it sat until the reader had faded in over it.

   SO THIS WATCHES THE TABLE ITSELF, every frame, and asks one thing:
   once it has started to fade it never gets brighter again. That is
   the whole of "choppy", and it is measurable. */
test("the table fades out and stays out, without flashing back",
  async ({ page }) => {
  await toTheList(page);

  const watching = page.evaluate(() => new Promise((done) => {
    const table = document.querySelector(".index-page");
    const seen = [];
    const began = performance.now();
    (function tick() {
      const cs = getComputedStyle(table);
      // Gone is gone: display:none counts as nought rather than as
      // whatever opacity it happened to be left at.
      seen.push(cs.display === "none" ? 0 : +cs.opacity);
      if (performance.now() - began < 2000) requestAnimationFrame(tick);
      else done(seen);
    })();
  }));
  await page.locator('.index-what a[href*="part-03"]').click();
  const seen = await watching;

  // It did fade.
  expect(Math.min(...seen), "the table should fade away").toBeLessThan(0.02);

  // AND IT NEVER CAME BACK, which is the owner's complaint and so goes
  // first: walked forwards, the lowest it has been so far can never be
  // beaten upwards by more than a rounding wobble.
  let lowest = 1;
  let rebound = 0;
  let when = -1;
  seen.forEach((now, i) => {
    if (now < lowest) lowest = now;
    if (now - lowest > rebound) { rebound = now - lowest; when = i; }
  });
  expect(rebound,
    `the table climbed back ${rebound.toFixed(3)} at frame ${when} of ${seen.length}`)
    .toBeLessThan(0.05);

  expect(seen[seen.length - 1], "and it is still gone at the end").toBe(0);
});

/* AND WHATEVER THE WHEEL DOES. "Make it so that this happens
   independently of scrolling please, because when you scroll the whole
   page glitches out."

   What the wheel did was scroll the reader, which was still standing
   over the page and going, so the fading article slid about — and once
   the list was back, the table under it. So this turns the wheel the
   whole way through the way back and asks that NOTHING moved: not the
   reader, not the table, not the window. And then that the wheel works
   again afterwards, because holding it for good would be a worse fault. */
test("scrolling during the way back moves nothing, and is let go after",
  async ({ page }) => {
  await toTheList(page);
  await page.locator('.index-what a[href*="part-03"]').click();
  await page.waitForTimeout(1800);
  await page.mouse.move(700, 450);
  // Down to the arrow, which is at the foot of the writing.
  for (let i = 0; i < 10; i++) { await page.mouse.wheel(0, 300); await page.waitForTimeout(40); }
  await page.waitForTimeout(400);

  const before = await page.evaluate(() => ({
    reader: document.querySelector(".frag-reader").scrollTop,
    win: window.scrollY,
  }));
  expect(before.reader, "the reader should have been scrolled to its arrow").toBeGreaterThan(0);

  const watching = page.evaluate(() => new Promise((done) => {
    const seen = [];
    const began = performance.now();
    (function tick() {
      // For as long as the way back lasts — a fade of well under a
      // second since 2026-09-27; a wheel turned after it is an ordinary one.
      if (document.querySelector(".frag-reader").hidden) { done(seen); return; }
      seen.push({
        reader: document.querySelector(".frag-reader").scrollTop,
        list: document.querySelector(".index-scroll").scrollTop,
        win: window.scrollY,
      });
      if (performance.now() - began < 3000) requestAnimationFrame(tick);
      else done(seen);
    })();
  }));
  await page.locator(".frag-back").click();
  for (let i = 0; i < 24; i++) {
    if (await page.locator(".frag-reader").isHidden()) break;
    await page.mouse.wheel(0, i % 2 ? -260 : 260);
    await page.waitForTimeout(60);
  }
  const seen = await watching;
  expect(seen.length, "the way back should have been watched").toBeGreaterThan(12);

  const readers = [...new Set(seen.map((s) => s.reader))];
  const lists = [...new Set(seen.map((s) => s.list))];
  const wins = [...new Set(seen.map((s) => s.win))];
  expect(readers, "the reader should not scroll under the pictures").toEqual([before.reader]);
  expect(lists, "nor the table").toEqual([0]);
  expect(wins, "nor the window").toEqual([before.win]);

  // Let go afterwards: a wheel on the page is an ordinary wheel again.
  await page.waitForTimeout(1500);
  await expect(page.locator(".frag-reader")).toBeHidden();
  const stopped = await page.evaluate(() => {
    const e = new WheelEvent("wheel", { deltaY: 100, bubbles: true, cancelable: true });
    document.querySelector(".index-scroll").dispatchEvent(e);
    return e.defaultPrevented;
  });
  expect(stopped, "the wheel should be let go once the way back is over").toBe(false);
});

/* A FRAGRANCE WITH THREE PICTURES CARRIES ALL THREE. On its own page they
   stand one over a row of two, and the reader carries all three — they
   are what "if there is more than one picture, then they all become
   squares" was written for. Every one of them has to have actually
   loaded. It was Haxan ("For Haxan please also add the other two
   pictures"), which moved to Parfum Prissana on 2026-12-08 — its three are checked
   on Prin Lomros' page now — and it is Forbidden Flower, the eleventh. */
test("a fragrance with three pictures carries all three, here and on its own page",
  async ({ page }) => {
  await toTheList(page);
  await page.locator('.index-what a[href*="part-11"]').click();
  await page.waitForTimeout(2000);
  const here = await page.$$eval(".frag-plate img",
    (all) => all.map((img) => ({ src: img.getAttribute("src"), w: img.naturalWidth })));
  expect(here.length, "the reader should carry three").toBe(3);
  here.forEach((one) => expect(one.w, `${one.src} should have loaded`).toBeGreaterThan(0));

  await page.goto("/individual-fragrances/individual-fragrances.html#part-11");
  await page.waitForTimeout(800);
  const there = await page.$$eval("#part-11 .human-plate img",
    (all) => all.map((img) => ({ src: img.getAttribute("src"), w: img.naturalWidth })));
  expect(there.length).toBe(3);
  there.forEach((one) => expect(one.w, `${one.src} should have loaded`).toBeGreaterThan(0));
});

/* WITHOUT THE SCRIPT every row is still a link to the fragrance on its
   own page. This is the site's standing rule and the reason the rows
   were left as anchors rather than turned into buttons: the reader
   changes what a PRESS does, not what the page is. */
test("without the reader the rows are still links to the other page",
  async ({ page }) => {
  await page.route("**/fragrance-reader.js*", (route) => route.abort());
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForTimeout(1600);
  await page.locator('.sheet-filter[data-view="fragrances"]').click();
  await page.waitForTimeout(1300);

  await expect(page.locator(".frag-reader")).toHaveCount(0);
  const where = await page.locator('.index-what a[href*="part-03"]').getAttribute("href");
  expect(where).toContain("individual-fragrances.html#part-03");
});

/* THE CREDIT COMES WITH THE PICTURE. A picture is credited wherever it is
   used, and the reader uses the individual fragrances' pictures — so
   the credit under each on its own page is carried into the reader,
   under the picture. House of Ellixirz, the seventh, opened from the
   list: its picture, and "Picture: Matca" with the link under it. */
test("the reader carries the picture's credit under it", async ({ page }) => {
  await toTheList(page);
  await page.locator('.index-what a[href*="part-07"]').click();
  await expect(page.locator(".frag-reader.is-here")).toHaveCount(1, { timeout: 5000 });
  await expect(page.locator(".frag-reader h2").first()).toHaveText("House of Ellixirz");
  const credit = page.locator(".frag-plate .frag-plate-credit");
  await expect(credit).toHaveText("Picture: Matca", { timeout: 5000 });
  await expect(credit.locator("a")).toHaveAttribute("href", "https://www.matcanaturals.com/en-eu/products/house-of-ellixirz");
  await expect.poll(() => page.locator(".frag-plate img").first().evaluate((img) => img.naturalWidth), { timeout: 5000 })
    .toBeGreaterThan(0);
  // Back, and on to another: the first one's credit does not stay behind.
  await page.locator(".frag-back").click();
  await page.waitForTimeout(2600);
  await page.locator('.index-what a[href*="part-11"]').click();
  await expect(page.locator(".frag-reader.is-here")).toHaveCount(1, { timeout: 5000 });
  await page.waitForTimeout(800);
  // Forbidden Flower's are the house's own, and the credit says so — and
  // it is its own, not Matca's left over from the one before. (It was
  // Haxan's, "Pictures: my own", until Haxan moved to Parfum Prissana, 2026-12-08.)
  await expect(page.locator(".frag-plate .frag-plate-credit")).toHaveText("Pictures: Areej Le Doré");
  await expect(page.locator(".frag-plate .frag-plate-credit a")).toHaveCount(1);
});

/* THE WAY BACK IS SHORT AND SMOOTH: "the animation after the go back to
   fragrances in fragrances in SD should be shorter" (2026-09-26), and
   then "Just make it fade away smoothly" (2026-09-27). From the arrow to
   the reader being gone is a fade of well under a second — and still a
   fade, not a cut. */
test("the way back from a fragrance is a fade of well under a second", async ({ page }) => {
  await toTheList(page);
  await page.locator('.index-what a[href*="part-01"]').click();
  await page.waitForTimeout(1600);
  const took = await page.evaluate(() => new Promise((done) => {
    const t0 = performance.now();
    let flew = false;
    document.querySelector(".frag-back").click();
    (function tick() {
      if (document.querySelector(".frag-flier")) flew = true;
      if (document.querySelector(".frag-reader").hidden) done({ ms: performance.now() - t0, flew });
      else if (performance.now() - t0 > 6000) done({ ms: Infinity, flew });
      else requestAnimationFrame(tick);
    })();
  }));
  expect(took.flew, "nothing flies home any more").toBe(false);
  expect(took.ms).toBeLessThan(1100);
  expect(took.ms, "and it is still a fade, not a cut").toBeGreaterThan(400);
});
