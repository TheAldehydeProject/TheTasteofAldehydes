// ============================================================
// THE FRAGRANCES, A WHOLE-PAGE TABLE — fragrance-line.js, and the crossing
// between the two views in views.js (categories/scent-descriptions.html)
//
// The Fragrances view has been three things in one day: files travelling
// along a line through a double pyramid of specks; a table standing over
// the line and the pyramid; and now, at the owner's word — "the thing in
// the back is downright ugly; lets change tht entirely. I want you to
// remove the horizontal line, remove the pyramid thing, and make it an
// almost whole page table, with some space and stylisting elements on the
// left. I want you to be able to scroll, and change the view of the table
// so it is either as currently, or into small boxes or into cards. These
// options should be on the right of the table" — a table that is nearly
// the whole page, with an aside on the left and the three ways of showing
// it on the right. The content is what it was: "3 digit number, then name,
// then house, then date of writing". The old view is kept, exactly as it
// was. And the pixel stretch between the two views is gone — "I want
// something simple, so that you can freely change between the houses and
// fragrances page. Make the two pages connected somehow too" — for THE
// CROSSING: the two fading through each other a little way to either
// side, turning round at once when pressed again, and the houses' axis
// travelling across to become the table's divider.
//
// These check what can be WRONG: the rows and their columns, nothing left
// drawn behind them, the page's three columns, a screen holding a good
// many rows, the wheel scrolling them from anywhere, the three ways of
// showing them and the choice being kept, sorting and searching, an item
// opening its fragrance in the page, the old view kept, and the crossing:
// quick, free to turn round, joined by the line, and each view carrying
// the way to the other — and none of it with motion turned off.
// ============================================================
const { test, expect } = require("@playwright/test");
const fs = require("fs");
const path = require("path");
const { serveDependenciesLocally, collectPageErrors } = require("./helpers");

const SHEET = "/scent-descriptions/";

async function toTheTable(page) {
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForFunction(() => document.getElementById("sheet") &&
    document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await page.waitForTimeout(1200);
  await page.locator('.sheet-filter[data-view="fragrances"]').click();
  // The crossing, and a moment for the table to settle.
  await page.waitForTimeout(1500);
}

const rowsOf = (page) => page.$$eval(".frag-item:not([hidden])", (all) => all.map((li) =>
  [".frag-t-no", ".frag-t-name", ".frag-t-house", ".frag-t-date"].map((s) => li.querySelector(s).textContent.trim())));

/** How many items stand in the first row of the grid. */
const acrossOf = (page) => page.$$eval(".frag-item:not([hidden])", (all) => {
  const top = Math.round(all[0].getBoundingClientRect().top);
  return all.filter((li) => Math.abs(li.getBoundingClientRect().top - top) < 2).length;
});

/** The page with `n` more fragrances in its table than it has — the
    "large amount of fragrances" the owner is building it for. */
async function withMany(page, n) {
  await page.route("**/scent-descriptions/", async (route) => {
    const res = await route.fetch();
    let html = await res.text();
    let extra = "";
    for (let i = 9; i < 9 + n; i++) {
      const no = String(i).padStart(3, "0");
      extra += `<tr data-no="${i}" data-name="Test ${no}" data-house="House ${i % 9}" data-date="2026-09-24">` +
        `<td class="index-no">${no}</td><td class="index-what"><a href="../individual-fragrances/individual-fragrances.html#part-01">Test ${no}</a></td>` +
        `<td class="index-of">House ${i % 9}</td><td class="index-date">24.09.2026</td></tr>`;
    }
    const at = html.indexOf("</tbody>", html.indexOf('data-view="fragrances"'));
    html = html.slice(0, at) + extra + html.slice(at);
    await route.fulfill({ response: res, body: html });
  });
}

/* A TABLE, WITH WHAT THE OLD ONE HAD. "the content of the table should
   be the same as before: 3 digit number, then name, then house, then
   date of writing (all of the fragrances at the moment should be
   yesterdays)". Eight rows, in number order, the first seven dated
   24.09.2026 and House of Ellixirz, written the day after, 25.09.2026;
   the old table itself not on the window. */
test("the Fragrances view is a table: number, name, house and date, each dated the day it was written", async ({ page }) => {
  const errors = collectPageErrors(page, ["Failed to load resource"]);
  await toTheTable(page);
  await expect(page.locator(".frag-sort")).toHaveText(["No.", "Fragrance", "House", "Date"]);
  expect(await rowsOf(page)).toEqual([
    ["001", "CV99", "Lussur", "24.09.2026"],
    ["002", "De Profundis", "Serge Lutens", "24.09.2026"],
    // Haxan was 003 until it moved to Parfum Prissana, on Prin Lomros' page (2026-12-08).
    ["003", "Tobacolor", "Dior", "24.09.2026"],
    ["004", "Flamenco EDP", "Ramon Monegal", "24.09.2026"],
    ["005", "French Riviera", "Mancera", "24.09.2026"],
    ["006", "Velvet Fog", "Casa Goa", "24.09.2026"],
    ["007", "House of Ellixirz", "Matca", "25.09.2026"],
    ["008", "Fir of the Light", "JMP Artisan Perfumes", "10.10.2026"],
    ["009", "Fir of the Dark", "JMP Artisan Perfumes", "10.10.2026"],
    ["010", "Quintessentially Amber", "Sultan Pasha Perfumes", "10.10.2026"],
    ["011", "Forbidden Flower", "Areej Le Doré", "13.10.2026"],
    ["012", "Ore", "Slumberhouse", "13.10.2026"],
  ]);
  await expect(page.locator(".frag-list-count")).toHaveText("012");
  await expect(page.locator(".view[data-view='fragrances'] .index-page")).toBeHidden();
  expect(errors).toEqual([]);
});

/* THE LINE AND THE PYRAMID ARE GONE: "remove the horizontal line, remove
   the pyramid thing". Nothing is drawn behind the table any more — the
   one canvas on the view is the small mark in the aside — and nothing
   of the line is published for anything to read. */
test("nothing is drawn behind the table: no line, no pyramid", async ({ page }) => {
  await toTheTable(page);
  const out = await page.evaluate(() => {
    const stage = document.querySelector(".frag-stage");
    const canvases = [...stage.querySelectorAll("canvas")];
    return {
      canvases: canvases.map((c) => [c.className, !!c.closest(".frag-aside"), Math.round(c.getBoundingClientRect().width)]),
      line: document.querySelectorAll(".frag-line, .frag-line-field").length,
      turn: "turn" in stage.dataset, lineY: "lineY" in stage.dataset,
    };
  });
  expect(out.line, "no line").toBe(0);
  expect(out.turn || out.lineY, "nothing of the pyramid or the line").toBe(false);
  expect(out.canvases.length, "one canvas, the mark").toBeLessThanOrEqual(1);
  out.canvases.forEach(([name, inAside, wide]) => {
    expect(name).toBe("frag-mark");
    expect(inAside, "standing in the aside").toBe(true);
    expect(wide, "and small").toBeLessThanOrEqual(200);
  });
});

/* AN ALMOST WHOLE PAGE TABLE, "with some space and stylisting elements on
   the left" and the options "on the right of the table". At 1440 by 900:
   the table more than half the window wide, the aside wholly to its left
   carrying the count, its readings, a scale with one tick for every
   fragrance and the mark, and the three options wholly to its right. */
test("the table is nearly the page, with the aside on its left and the options on its right", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await toTheTable(page);
  const out = await page.evaluate(() => {
    const r = (s) => document.querySelector(s).getBoundingClientRect();
    return { table: r(".frag-list-scroll"), aside: r(".frag-aside"), options: r(".frag-options"),
      big: document.querySelector(".frag-aside-big").textContent,
      houses: document.querySelector(".frag-read-houses").textContent,
      last: document.querySelector(".frag-read-last").textContent,
      ticks: document.querySelectorAll(".frag-scale-tick:not([hidden])").length,
      mark: r(".frag-mark").width, W: innerWidth };
  });
  expect(out.table.width, "the table, more than half the window").toBeGreaterThan(out.W * 0.55);
  expect(out.aside.right, "the aside to its left").toBeLessThanOrEqual(out.table.left);
  expect(out.options.left, "the options to its right").toBeGreaterThanOrEqual(out.table.right);
  expect(out.options.right).toBeLessThanOrEqual(out.W);
  expect([out.big, out.houses, out.last]).toEqual(["012", "011", "13.10.2026"]);
  expect(out.ticks, "a tick for every fragrance").toBe(12);
  expect(out.mark, "the mark").toBeGreaterThan(100);
  await expect(page.locator(".frag-mode")).toHaveText(["List", "Boxes", "Cards"]);
  // BOXES TO BEGIN WITH: "for fragrances in SD, make boxes the default
  // view" (2026-09-26). It was the list.
  await expect(page.locator(".frag-mode[data-mode='boxes']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".frag-stage")).toHaveClass(/is-boxes/);
  await expect(page.locator(".frag-read-mode")).toHaveText("Boxes");
});

/* THE ASIDE'S NAME — 2026-09-25: "remove the text "The ones with no
   house here" and add "Individual" above the word fragrances (make it
   smaller than the actual word "fragrances")". */
test("the aside is headed Individual, smaller, over Fragrances, and says nothing else under them", async ({ page }) => {
  await toTheTable(page);
  const out = await page.evaluate(() => {
    const k = document.querySelector(".frag-aside-kicker"), n = document.querySelector(".frag-aside-name");
    return { kicker: k.textContent.trim(), name: n.textContent.trim(),
      above: k.getBoundingClientRect().bottom <= n.getBoundingClientRect().top + 1,
      smaller: parseFloat(getComputedStyle(k).fontSize) < parseFloat(getComputedStyle(n).fontSize) * 0.6,
      say: !!document.querySelector(".frag-aside-say"),
      aside: document.querySelector(".frag-aside").textContent };
  });
  expect([out.kicker, out.name]).toEqual(["Individual", "Fragrances"]);
  expect(out.above, "Individual stands above Fragrances").toBe(true);
  expect(out.smaller, "and is set smaller than it").toBe(true);
  expect(out.say).toBe(false);
  expect(out.aside).not.toContain("The ones with no house here");
});

/* IT FITS A GOOD MANY ON THE SCREEN, AND SCROLLS. With sixty-odd
   fragrances in it, the table's own box shows a good many rows at once on
   an ordinary window and scrolls inside itself; the page never does. */
test("a screen holds a good many rows, and the table scrolls in its own box", async ({ page }) => {
  await withMany(page, 60);
  await toTheTable(page);
  // Rows are the list's; the page opens on the boxes now.
  await page.locator(".frag-mode[data-mode='list']").click();
  await page.waitForTimeout(700);
  const out = await page.evaluate(() => {
    const box = document.querySelector(".frag-list-scroll");
    const items = [...document.querySelectorAll(".frag-item")];
    const top = box.getBoundingClientRect();
    const seen = items.filter((li) => {
      const r = li.getBoundingClientRect();
      return r.top >= top.top && r.bottom <= top.bottom + 1;
    }).length;
    return { rows: items.length, row: items[0].offsetHeight, seen,
      scrolls: box.scrollHeight > box.clientHeight, page: document.documentElement.scrollHeight - innerHeight };
  });
  expect(out.rows, "sixty more and the twelve").toBe(72);
  expect(out.row, "a compact row").toBeLessThanOrEqual(38);
  expect(out.seen, "rows on the screen at once, at 1280 by 720").toBeGreaterThanOrEqual(14);
  expect(out.scrolls, "the table scrolls in its own box").toBe(true);
  expect(out.page, "and the page does not").toBeLessThanOrEqual(1);
});

/* "I want you to be able to scroll": the wheel scrolls the table from
   anywhere on the view — over the aside too — and the scale down the
   aside fills as it does. */
test("the wheel scrolls the table from anywhere, and the scale fills with it", async ({ page }) => {
  await withMany(page, 60);
  await toTheTable(page);
  const read = () => page.evaluate(() => {
    const m = getComputedStyle(document.querySelector(".frag-scale-fill")).transform.match(/matrix\(([^)]+)\)/);
    return { top: document.querySelector(".frag-list-scroll").scrollTop, fill: m ? +m[1].split(",")[3] : 1 };
  });
  const before = await read();
  // Over the aside, well to the side of the table.
  await page.mouse.move(100, 420);
  for (let i = 0; i < 8; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(40); }
  await page.waitForTimeout(700);
  const after = await read();
  expect(after.top, "the table scrolled").toBeGreaterThan(before.top + 400);
  expect(after.fill, "the scale filled further").toBeGreaterThan(before.fill + 0.1);
});

/* "change the view of the table so it is either as currently, or into
   small boxes or into cards". The three options change it: boxes are
   squares, several to a row; cards are larger, fewer to a row, each with
   its picture — and the hatching with the number for one whose picture
   has not arrived. Every fragrance's picture has arrived since 2026-09-25,
   so CV99's is taken away here (it answers 404) to see the hatching still
   comes; De Profundis' and Tobacolor's show (Haxan's did, until it moved to
   Parfum Prissana on 2026-12-08). And back to the list. */
test("the options show the table as a list, as small boxes or as cards", async ({ page }) => {
  await page.route(/001(%20| )CV99\.jpg$/, (route) => route.fulfill({ status: 404, body: "" }));
  await toTheTable(page);
  await page.locator(".frag-mode[data-mode='boxes']").click();
  await page.waitForTimeout(900);
  await expect(page.locator(".frag-stage")).toHaveClass(/is-boxes/);
  await expect(page.locator(".frag-mode[data-mode='boxes']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".frag-mode[data-mode='list']")).toHaveAttribute("aria-pressed", "false");
  const boxes = await acrossOf(page);
  expect(boxes, "several boxes to a row").toBeGreaterThanOrEqual(4);
  // A box is small, and its picture — or the hatching until it comes —
  // is square (it was the whole box until the picture stood over the
  // label rather than behind it, 2026-09-26).
  const box = await page.locator(".frag-item").first().boundingBox();
  const square = await page.locator(".frag-item .frag-t-pic").first().boundingBox();
  expect(Math.abs(square.width - square.height), "a box's picture is square").toBeLessThanOrEqual(2);
  expect(box.width, "and the box small").toBeLessThan(220);
  await expect(page.locator(".frag-item").last()).toHaveCSS("opacity", "1");

  await page.locator(".frag-mode[data-mode='cards']").click();
  await page.waitForTimeout(900);
  await expect(page.locator(".frag-stage")).toHaveClass(/is-cards/);
  const cards = await acrossOf(page);
  expect(cards, "fewer cards to a row than boxes").toBeLessThan(boxes);
  const tobacolor = page.locator(".frag-item", { hasText: "Tobacolor" }).locator(".frag-t-pic .frag-t-shot");
  await expect(tobacolor).toHaveCount(1, { timeout: 5000 });
  await expect.poll(() => tobacolor.evaluate((img) => img.naturalWidth), { timeout: 5000 }).toBeGreaterThan(0);
  await expect(page.locator(".frag-item", { hasText: "Tobacolor" }).locator(".frag-t-pic")).toHaveClass(/has-picture/);
  await expect(page.locator(".frag-item", { hasText: "De Profundis" }).locator(".frag-t-pic")).toHaveClass(/has-picture/, { timeout: 5000 });
  const cv = page.locator(".frag-item", { hasText: "CV99" }).locator(".frag-t-pic");
  await expect(cv).not.toHaveClass(/has-picture/);
  await expect(cv.locator(".frag-t-pic-no")).toHaveText("001");
  await expect(cv.locator(".frag-t-pic-no")).toBeVisible();

  await page.locator(".frag-mode[data-mode='list']").click();
  await page.waitForTimeout(900);
  await expect(page.locator(".frag-stage")).toHaveClass(/is-list/);
  expect((await page.locator(".frag-item").first().boundingBox()).height).toBeLessThanOrEqual(38);
});

/* THE PICTURE ITSELF, FILLING ITS FRAME, ON THE BOTTLE. The owner, having
   seen each bottle whole over a blurred copy of its picture: "i dont
   want any background to be visible, just make the image itself fit into
   the box. Ideally make the fragrance fit, but with stuff like flamenco
   or haxan, no need. The point is simply for the fragrance to be
   visible." So each picture covers its frame edge to edge with nothing
   behind it, and is placed so the bottle — found in the picture itself —
   stands in the middle of the frame; where the bottle can fit, all of it
   does. */
test("boxes and cards fill each frame with the picture itself, placed on the bottle", async ({ page }) => {
  await toTheTable(page);
  for (const [mode, shape] of [["boxes", 1], ["cards", 4 / 5]]) {
    await page.locator(`.frag-mode[data-mode='${mode}']`).click();
    await page.waitForTimeout(900);
    await expect.poll(() => page.$$eval(".frag-t-pic.is-placed", (all) => all.length), { timeout: 5000 })
      .toBeGreaterThanOrEqual(7);
    await page.waitForTimeout(400);
    const seen = await page.$$eval(".frag-item:not([hidden])", (all) => all.map((li) => {
      const pic = li.querySelector(".frag-t-pic");
      if (!pic.classList.contains("is-placed")) return null;
      const imgs = pic.querySelectorAll("img");
      const shot = imgs[0];
      const f = pic.getBoundingClientRect(), r = shot.getBoundingClientRect();
      const st = getComputedStyle(shot);
      const sub = (pic.dataset.subject || "").split(" ").map(Number);
      const mid = sub.length === 4
        ? { x: r.left + (sub[0] + sub[2]) / 2 * r.width, y: r.top + (sub[1] + sub[3]) / 2 * r.height } : null;
      return {
        name: li.querySelector(".frag-t-name").textContent.trim(),
        count: imgs.length,
        plain: st.filter === "none" && st.mixBlendMode === "normal" && st.maskImage === "none",
        covers: r.left <= f.left + 1 && r.right >= f.right - 1 && r.top <= f.top + 1 && r.bottom >= f.bottom - 1,
        // Drawn back on a clean ground, the frame is that ground's colour.
        carried: pic.style.backgroundColor !== "" && getComputedStyle(pic).backgroundColor === pic.style.backgroundColor,
        shape: f.width / f.height,
        centred: mid ? Math.abs(mid.x - (f.left + f.width / 2)) <= f.width * 0.26 &&
          Math.abs(mid.y - (f.top + f.height / 2)) <= f.height * 0.26 : null,
        inView: mid ? mid.x > f.left && mid.x < f.right && mid.y > f.top && mid.y < f.bottom : null,
        found: sub.length === 4,
      };
    }).filter(Boolean));
    expect(seen.length, `${mode}: every picture arrives and is placed`).toBeGreaterThanOrEqual(7);
    for (const one of seen) {
      expect(one.count, `${mode}: ${one.name} is one picture, with nothing laid behind it`).toBe(1);
      expect(one.plain, `${mode}: ${one.name} is the picture as it is — no blur, no blending, no feathering`).toBe(true);
      expect(one.covers || one.carried,
        `${mode}: ${one.name} fills its frame edge to edge, or its clean ground is carried on to the frame's`).toBe(true);
      expect(one.shape, `${mode}: ${one.name}'s frame is the ${mode}' shape`).toBeCloseTo(shape, 1);
      if (one.found) {
        expect(one.inView, `${mode}: ${one.name}'s bottle is in the frame`).toBe(true);
        expect(one.centred, `${mode}: ${one.name}'s bottle is towards the middle`).toBe(true);
      }
    }
    // On a plain ground the bottle is found, and where it can fit it does.
    // Tobacolor's bottle — cap to base, measured off the picture by eye,
    // not by the script under test — fits the square only just, and only
    // if it is found and placed on it rather than on its marble stand.
    const tob = seen.find((one) => one.name === "Tobacolor");
    expect(tob && tob.found, "Tobacolor's bottle is found on its plain ground").toBe(true);
    const bottle = await page.locator(".frag-item", { hasText: "Tobacolor" }).locator(".frag-t-pic").evaluate((pic) => {
      const f = pic.getBoundingClientRect(), r = pic.querySelector("img").getBoundingClientRect();
      const B = [0.33, 0.224, 0.675, 0.867];
      return {
        top: (r.top + B[1] * r.height - f.top) / f.height,
        foot: (r.top + B[3] * r.height - f.top) / f.height,
        left: (r.left + B[0] * r.width - f.left) / f.width,
        right: (r.left + B[2] * r.width - f.left) / f.width,
      };
    });
    expect(bottle.top, `${mode}: Tobacolor's cap is in its frame`).toBeGreaterThanOrEqual(-0.01);
    expect(bottle.foot, `${mode}: and so is its base`).toBeLessThanOrEqual(1.01);
    expect(bottle.left).toBeGreaterThanOrEqual(0);
    expect(bottle.right).toBeLessThanOrEqual(1);
    // FORBIDDEN FLOWER IN THE MIDDLE (2026-10-14 — "center the "forbidden
    // flower" picture please"): its soft shadow, lit orange through its amber
    // and thrown up the wall from half way up the bottle, was read as bottle,
    // and stood the bottle 11px left of the middle of a box on a phone. Its
    // bottle — measured off the picture by eye — is in the middle of its
    // frame now, in the boxes and the cards.
    const flower = await page.locator(".frag-item", { hasText: "Forbidden Flower" }).locator(".frag-t-pic").evaluate((pic) => {
      const f = pic.getBoundingClientRect(), r = pic.querySelector("img").getBoundingClientRect();
      const B = [0.33, 0.665];
      return ((r.left + (B[0] + B[1]) / 2 * r.width) - f.left) / f.width;
    });
    expect(Math.abs(flower - 0.5), `${mode}: Forbidden Flower's bottle in the middle of its frame`).toBeLessThan(0.03);
  }
  // A clean white ground is carried on past the picture where its bottle
  // is drawn back to fit: CV99's bottle fills its picture top to bottom,
  // and its frame takes the picture's own white rather than showing any
  // other ground.
  const cv = await page.locator(".frag-item", { hasText: "CV99" }).locator(".frag-t-pic")
    .evaluate((pic) => getComputedStyle(pic).backgroundColor);
  expect(cv, "CV99's frame is its picture's own white").toBe("rgb(255, 255, 255)");
  // A SEE-THROUGH PICTURE is read on white paper (2026-10-11 — "Quintessentially
  // amber in the fragrances SD page should have a different colour"): its
  // bottle is cut out of its ground, which a canvas reads as black, and its
  // frame was filled black for it.
  const qa = await page.locator(".frag-item", { hasText: "Quintessentially Amber" }).locator(".frag-t-pic")
    .evaluate((pic) => getComputedStyle(pic).backgroundColor);
  expect(qa, "Quintessentially Amber's frame is white, not black").toBe("rgb(255, 255, 255)");
});

/* THE CHOICE IS KEPT for the next visit, in this browser. */
test("the way of showing the table is kept for the next visit", async ({ page }) => {
  await toTheTable(page);
  await page.locator(".frag-mode[data-mode='boxes']").click();
  await page.waitForTimeout(500);
  await toTheTable(page);
  await expect(page.locator(".frag-stage")).toHaveClass(/is-boxes/);
  await expect(page.locator(".frag-mode[data-mode='boxes']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".frag-read-mode")).toHaveText("Boxes");
});

/* SORTED BY ANY HEADING, AND SEARCHED — the old board's two, in the list
   and in the boxes alike. */
test("the headings sort the table and the field searches it, in any of the three", async ({ page }) => {
  await toTheTable(page);
  await page.locator(".frag-sort[data-key='name']").click();
  expect((await rowsOf(page)).map((r) => r[1])).toEqual(
    ["CV99", "De Profundis", "Fir of the Dark", "Fir of the Light", "Flamenco EDP", "Forbidden Flower", "French Riviera", "House of Ellixirz", "Ore", "Quintessentially Amber", "Tobacolor", "Velvet Fog"]);
  await page.locator(".frag-sort[data-key='name']").click();
  expect((await rowsOf(page))[0][1], "pressed again, turned round").toBe("Velvet Fog");
  await expect(page.locator(".frag-read-sort")).toHaveText("Fragrance ↑");
  await page.locator(".frag-mode[data-mode='boxes']").click();
  await page.waitForTimeout(600);
  await page.locator(".frag-sort[data-key='house']").click();
  expect((await rowsOf(page))[0][2]).toBe("Areej Le Doré");
  await page.locator(".frag-list-field").fill("prof");
  expect((await rowsOf(page)).map((r) => r[1])).toEqual(["De Profundis"]);
  await expect(page.locator(".frag-list-count")).toHaveText("001");
  await expect(page.locator(".frag-scale-tick:not([hidden])")).toHaveCount(1);
});

/* THE SEARCH REALLY TAKES THE OTHERS OFF THE PAGE, as it is typed, in all
   three layouts — and it looks at the fragrances alone. "the search in
   fragrances in SD should be dynamic and make it work. also, only work the
   inside of the fragrances page, not the entire website. also do not
   included houses in that search" (2026-09-26). It marked the rows it
   left out and every one of them stayed on the page: each layout's own
   display outranked the rule for [hidden]. So this reads what is SHOWN,
   not what is marked. */
test("the search takes the others off the page as it is typed, in every layout, and looks at no house", async ({ page }) => {
  const errors = collectPageErrors(page);
  await toTheTable(page);
  const shown = () => page.$$eval(".frag-item", (all) => all.filter((li) => {
    const r = li.getBoundingClientRect();
    return getComputedStyle(li).display !== "none" && r.width > 0 && r.height > 0;
  }).map((li) => li.querySelector(".frag-t-name").textContent.trim()));
  for (const mode of ["boxes", "list", "cards"]) {
    await page.locator(".frag-mode[data-mode='" + mode + "']").click();
    await page.waitForTimeout(700);
    const field = page.locator(".frag-list-field");
    await field.fill("");
    await field.pressSequentially("toba", { delay: 40 });
    expect(await shown(), mode + ": as it is typed").toEqual(["Tobacolor"]);
    await expect(page.locator(".frag-list-count")).toHaveText("001");
    // A house's name is not a fragrance's: Serge Lutens brings up nothing.
    await field.fill("serge");
    expect(await shown(), mode + ": no house").toEqual([]);
    await field.fill("");
    expect((await shown()).length, mode + ": all back").toBe(12);
  }
  // Nothing typed here leaves the page.
  await page.locator(".frag-list-field").fill("something nowhere");
  await page.locator(".frag-list-field").press("Enter");
  await page.waitForTimeout(500);
  expect(page.url()).toContain("/scent-descriptions/");
  expect(errors).toEqual([]);
});

/* AN ITEM OPENS ITS FRAGRANCE IN THE PAGE, as a row of the old table did
   — without leaving it — whether it is a row or a card. */
test("pressing a row or a card opens its fragrance in the page", async ({ page }) => {
  await toTheTable(page);
  const was = page.url();
  await page.locator(".frag-item", { hasText: "Tobacolor" }).click();
  await expect(page.locator(".frag-reader.is-here")).toHaveCount(1, { timeout: 5000 });
  expect(page.url()).toBe(was);
  await expect(page.locator(".frag-reader h2").first()).toContainText("Tobacolor");
  expect(parseFloat(await page.locator(".frag-stage").evaluate((el) => getComputedStyle(el).opacity)),
    "the table is off the window while it is read").toBeLessThan(0.05);
  await page.locator(".frag-back").click();
  await expect(page.locator(".frag-reader")).toBeHidden({ timeout: 6000 });
  await page.waitForTimeout(600);
  expect(parseFloat(await page.locator(".frag-stage").evaluate((el) => getComputedStyle(el).opacity)),
    "and back after").toBeGreaterThan(0.95);

  await page.locator(".frag-mode[data-mode='cards']").click();
  await page.waitForTimeout(900);
  await page.locator(".frag-item", { hasText: "French Riviera" }).click();
  await expect(page.locator(".frag-reader.is-here")).toHaveCount(1, { timeout: 5000 });
  await expect(page.locator(".frag-reader h2").first()).toContainText("French Riviera");
});

/* THE OLD VIEW IS KEPT: "keep the current copy exactly as it is; and
   save it somewhere in the code. Do not overwrite it." It stands in
   archive/, and it is still the page's own markup — which is what the
   table reads and presses — so with this script blocked the page is the
   old view, working as it did. */
test("the old Fragrances view is kept, in the archive and in the page", async ({ page }) => {
  const root = path.join(__dirname, "..");
  const kept = fs.readFileSync(path.join(root, "archive", "fragrances-view-2026-09-24.html"), "utf8");
  const live = fs.readFileSync(path.join(root, "scent-descriptions", "index.html"), "utf8");
  const section = (html) => html.slice(html.indexOf('<section class="view" data-view="fragrances"'),
    html.indexOf("</section>", html.indexOf('<section class="view" data-view="fragrances"')) + 10);
  // What has changed in the page since is what the owner asked for:
  // the dates on 001 to 007, in the same breath, and a fragrance added
  // after them — 008, House of Ellixirz, on 2026-09-25 — with the count
  // over the table that goes with it. A row the archive never had is
  // taken out before comparing; every row it did have must be the same.
  // And since 2026-12-08 Haxan, the archive's 003, is Parfum Prissana's, on Prin
  // Lomros' page: the archive keeps it (it is kept exactly), the page does
  // not, and the rows after it moved up a number — House of Ellixirz is
  // 007. So the archive is read without Haxan, and the numbers are not
  // compared, only the rows in their order.
  const undated = (html) => html.replace(/data-date="[^"]*"/g, 'data-date=""').replace(/<td class="index-date">[^<]*<\/td>/g, '<td class="index-date"></td>')
    .replace(/(<span class="index-count" aria-hidden="true">)\d+(<\/span>)/, "$1$2");
  const unnumbered = (html) => html.replace(/data-no="\d+"/g, 'data-no=""')
    .replace(/<td class="index-no">\d+<\/td>/g, '<td class="index-no"></td>')
    .replace(/#part-\d+"/g, '#part-"');
  const archived = (html) => unnumbered(undated(html).replace(/\s*<tr data-no="\d+" data-name="Haxan"[\s\S]*?<\/tr>/, ""));
  const now = (html) => unnumbered(undated(html).replace(/\s*<tr data-no="(?:[789]|\d{2,})"[\s\S]*?<\/tr>/g, ""));
  expect(section(kept).length).toBeGreaterThan(1000);
  expect(section(kept), "the archive is kept exactly, Haxan and all").toContain('data-name="Haxan"');
  expect(now(section(live)), "the page still carries the old view, unchanged but for its dates and Haxan's move").toBe(archived(section(kept)));

  await page.route("**/fragrance-line.js*", (route) => route.abort());
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await page.locator('.sheet-filter[data-view="fragrances"]').click();
  await page.waitForTimeout(1200);
  await expect(page.locator(".view[data-view='fragrances'] .index-table")).toBeVisible();
  await expect(page.locator(".frag-stage")).toHaveCount(0);
});

/* THE CROSSING IS A MORPH — 2026-11-07: "please remove that weird line
   that dances when you go from fragrances to houses and back. idk what that
   is but remove that entirely. if theres an animation make it morph". The
   thread that travelled from the houses' axis to the table's divider is
   gone; the view being left draws in and goes soft as it fades, the one
   arriving comes out of the softness to its own size, and it is over in
   well under a second. Both ways. */
test("going to the Fragrances and back is a quick morph, with no line travelling between them", async ({ page }) => {
  test.setTimeout(60000);
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  const watch = (to) => page.evaluate((to) => new Promise((done) => {
    const houses = document.querySelector('.view[data-view="houses"]');
    const frags = document.querySelector('.view[data-view="fragrances"]');
    const out = { both: 0, soft: 0, scaled: 0, thread: 0, overAt: null, light: document.querySelector(".views").dataset.light === "yes" };
    const t0 = performance.now();
    const look = () => {
      const t = performance.now() - t0;
      if (document.querySelector(".views-thread")) out.thread++;
      const a = parseFloat(getComputedStyle(houses).opacity), b = parseFloat(getComputedStyle(frags).opacity);
      if (!houses.hidden && !frags.hidden && a > 0.1 && a < 0.9 && b > 0.1 && b < 0.9) out.both++;
      [houses, frags].forEach((v) => {
        if (v.hidden) return;
        const cs = getComputedStyle(v);
        if (/blur\((?!0px)/.test(cs.filter)) out.soft++;
        if (cs.transform !== "none" && Math.abs(new DOMMatrix(cs.transform).a - 1) > 0.004) out.scaled++;
      });
      const left = to === "fragrances" ? houses : frags, arrived = to === "fragrances" ? frags : houses;
      if (out.overAt === null && left.hidden && !arrived.hidden) out.overAt = t;
      if (t < 1100) { requestAnimationFrame(look); return; }
      done(out);
    };
    document.querySelector('.sheet-filter[data-view="' + to + '"]').click();
    requestAnimationFrame(look);
  }), to);
  for (const to of ["fragrances", "houses"]) {
    const seen = await watch(to);
    expect(seen.thread, "no line travelling between the views").toBe(0);
    expect(seen.both, "the two fade through each other").toBeGreaterThan(2);
    // Going soft as they do — but not on a machine judged slow, where the
    // crossing is light: the same fade and drawing in, without the blur.
    if (seen.light) expect(seen.soft, "a light crossing has no blur").toBe(0);
    else expect(seen.soft, "going soft as they do").toBeGreaterThan(2);
    expect(seen.scaled, "and drawing in, or out to their size").toBeGreaterThan(2);
    expect(seen.overAt, "and it is over quickly").not.toBeNull();
    expect(seen.overAt).toBeLessThan(700);
    await page.waitForTimeout(400);
  }
  await expect(page.locator(".views")).not.toHaveClass(/swiping/);
  // and nothing is left blurred or scaled once it is over
  expect(await page.locator('.view[data-view="houses"]').evaluate((v) => [getComputedStyle(v).filter, getComputedStyle(v).transform])).toEqual(["none", "none"]);
});

/* LIGHTER ON A SLOW MACHINE (2026-12-15 — "make the fade lighter ... for
   slower devices"): on a machine judged slow by its frames — or with
   ?light=on — the crossing is the same fade and the same drawing in and out
   to its size, without the blur over the whole of both views, which is what
   the graphics of a slow machine cannot keep up with. And a crossing that
   drew too few frames makes every one after it light. */
test("on a slow machine the crossing is light: the same morph without the blur", async ({ page }) => {
  test.setTimeout(60000);
  await serveDependenciesLocally(page);
  await page.goto(SHEET + "?light=on");
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await expect(page.locator(".views")).toHaveAttribute("data-light", "yes");
  await page.waitForTimeout(800);
  const seen = await page.evaluate(() => new Promise((done) => {
    const views = [...document.querySelectorAll(".view")];
    const out = { soft: 0, scaled: 0, faded: 0 };
    const t0 = performance.now();
    document.querySelector('.sheet-filter[data-view="fragrances"]').click();
    (function look() {
      views.forEach((v) => {
        if (v.hidden) return;
        const cs = getComputedStyle(v);
        if (/blur\((?!0px)/.test(cs.filter)) out.soft++;
        if (cs.transform !== "none" && Math.abs(new DOMMatrix(cs.transform).a - 1) > 0.004) out.scaled++;
        const o = parseFloat(cs.opacity);
        if (o > 0.05 && o < 0.95) out.faded++;
      });
      if (performance.now() - t0 < 700) requestAnimationFrame(look); else done(out);
    })();
  }));
  expect(seen.soft, "no blur").toBe(0);
  expect(seen.scaled, "drawing in and out to its size").toBeGreaterThan(1);
  expect(seen.faded, "and fading").toBeGreaterThan(1);
  // and it lands: the Fragrances shown, the Houses put away
  await expect.poll(() => page.evaluate(() => [document.querySelector('.view[data-view="fragrances"]').hidden, document.querySelector('.view[data-view="houses"]').hidden]), { timeout: 4000 }).toEqual([false, true]);
  // A crossing that drew too few frames makes the next light: the script says so.
  expect(fs.readFileSync(path.join(__dirname, "..", "views.js"), "utf8")).toMatch(/n < CROSS_LEAST/);
});

/* FREE: a press while the crossing is running is taken AT ONCE — it
   turns round from where it has got to rather than finishing first — so
   the two can be gone between as fast as the buttons are pressed, and
   nothing is left half done. The way over is the two words across the top
   alone: each view carried a way to the other in itself ("The fragrances
   →" under the way round, "← The houses" at the foot of the aside) until
   the owner had them taken off, 2026-09-29. */
test("the views can be gone between freely, by the two words across the top alone", async ({ page }) => {
  test.setTimeout(60000);
  const errors = collectPageErrors(page);
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await page.waitForTimeout(1500);
  // Back and forth, faster than any one crossing takes.
  const at = await page.evaluate(() => new Promise((done) => {
    const press = (v) => document.querySelector('.sheet-filter[data-view="' + v + '"]').click();
    press("fragrances");
    setTimeout(() => press("houses"), 120);
    setTimeout(() => press("fragrances"), 220);
    setTimeout(() => press("houses"), 300);
    // Turned round at once: the last press is where it lands, and soon.
    const t0 = performance.now();
    const look = () => {
      const h = document.querySelector('.view[data-view="houses"]'), f = document.querySelector('.view[data-view="fragrances"]');
      if (performance.now() - t0 > 300 && !h.hidden && f.hidden) { done(performance.now() - t0); return; }
      if (performance.now() - t0 > 3000) { done(-1); return; }
      requestAnimationFrame(look);
    };
    requestAnimationFrame(look);
  }));
  expect(at, "it lands on the last one pressed").toBeGreaterThan(0);
  expect(at, "without finishing the ones before first").toBeLessThan(900);
  await expect(page.locator('.sheet-filter[data-view="houses"]')).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".views")).not.toHaveClass(/swiping/);
  await expect(page.locator('.view[data-view="houses"]')).toHaveAttribute("style", /^$|^\s*$/);

  // THE WAY OVER is the two words across the top and nothing else: "The
  // fragrances →" and "← The houses", which stood inside the views, were
  // taken off at the owner's word (2026-09-29).
  await expect(page.locator(".sheet-to-fragrances, .frag-to-houses, [data-view-go]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

/* WITH MOTION TURNED OFF there is no stretch: the views simply change
   over and the table is there, whole. */
test("with motion turned off the views change over at once, the table whole", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await serveDependenciesLocally(page);
  await page.goto(SHEET);
  await page.waitForFunction(() => document.getElementById("sheet").classList.contains("drawn"), null, { timeout: 20000 });
  await page.locator('.sheet-filter[data-view="fragrances"]').click();
  await page.waitForTimeout(300);
  await expect(page.locator(".view-stretch")).toHaveCount(0);
  await expect(page.locator(".frag-aside")).toHaveCSS("opacity", "1");
  await expect(page.locator(".frag-item").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".frag-item").first().locator(".frag-t-name")).toHaveCSS("opacity", "1");
  await page.locator(".frag-mode[data-mode='boxes']").click();
  await expect(page.locator(".frag-stage")).toHaveClass(/is-boxes/);
  await expect(page.locator(".frag-item").first()).toHaveCSS("opacity", "1");
  await context.close();
});

/* ON A PHONE the table is still the page: nothing runs off sideways, the
   three options stand at the right of the head, all four columns of a row
   are on the window, and the boxes still come. */
test("on a phone the table fits the window, with the options beside its name", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true });
  const page = await context.newPage();
  await toTheTable(page);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  expect(wide).toBeLessThanOrEqual(1);
  const cells = await page.$$eval(".frag-item:first-child > span:not(.frag-t-pic)", (all) => all.map((s) => {
    const r = s.getBoundingClientRect();
    return { left: r.left, right: r.right, text: s.textContent.trim() };
  }));
  expect(cells.map((c) => c.text)).toEqual(["001", "CV99", "Lussur", "24.09.2026"]);
  cells.forEach((c) => { expect(c.left).toBeGreaterThanOrEqual(0); expect(c.right).toBeLessThanOrEqual(390); });
  for (const m of ["list", "boxes", "cards"]) {
    const b = await page.locator(`.frag-mode[data-mode='${m}']`).boundingBox();
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(b.x + b.width).toBeLessThanOrEqual(390);
    expect(b.y + b.height, "above the table").toBeLessThanOrEqual((await page.locator(".frag-list-scroll").boundingBox()).y);
  }
  await page.locator(".frag-mode[data-mode='boxes']").tap();
  await page.waitForTimeout(900);
  await expect(page.locator(".frag-stage")).toHaveClass(/is-boxes/);
  expect(await acrossOf(page), "boxes several to a row on a phone too").toBeGreaterThanOrEqual(2);
  await context.close();
});
