// ============================================================
// PRIN LOMROS — houses/prin-lomros.html, the fourteenth house
//
// The four houses of the perfumer Prin Lomros on one page (2026-12-08):
// Strangers Parfumerie, Parfum Prissana, PRIN and DeuxTrois, coming soon.
// It opens on THE GATE — the window cut in four by diagonals at 30° from
// the upright, each house's name written out in its band, nothing
// scrolling until one is chosen — and goes from house to house by THE
// MORPH (a push until 2026-12-09), the big circled arrows at the middle of
// either side: the house left sinking under water, the next surfacing. The
// description is the same on all four, its own house's paragraph coming
// up to THE WATER's surface while the others sink. Behind it, THE JUNGLE,
// particles down the whole page — its canopy, its trees, its floor — moving
// of itself only gently (the fireflies, a breeze, leaves falling; since
// 2026-12-10), answering the hand each thing in its own way, and carried by
// the scroll. See docs/features/2026-12-08-prin-lomros.md.
//
// WHAT IS NOT CHECKED HERE is what any of it looks like. The suite checks
// that things work, not that they look right.
// ============================================================
const fs = require("fs");
const path = require("path");
const { test, expect } = require("@playwright/test");
const { serveDependenciesLocally, collectPageErrors } = require("./helpers");

const LOM = "/houses/prin-lomros.html";
const REPO = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(REPO, p), "utf8");

test.beforeEach(async ({ page }) => {
  await serveDependenciesLocally(page);
});

const P = (page, fn, ...args) => page.evaluate(([f, a]) => window.PrinLomros[f](...a), [fn, args]);

/* THE GATE. Four bands, a house to each in the owner's order, DeuxTrois
   saying it is coming soon; and the page does not scroll until one is
   chosen — the owner: "You cannoy scroll until you choose one". */
test("the page opens on four bands, and nothing scrolls until one is chosen", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM);
  const bands = page.locator(".lom-band");
  await expect(bands).toHaveCount(4);
  expect(await bands.evaluateAll((all) => all.map((b) => b.dataset.house))).toEqual(["strangers", "prissana", "prin", "deuxtrois"]);
  await expect(page.locator(".lom-band[data-house='deuxtrois']")).toContainText(/coming soon/i);
  expect(await P(page, "gated")).toBe(true);

  // A wheel and the keys move nothing.
  await page.mouse.move(700, 450);
  await page.mouse.wheel(0, 900);
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(400);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(errors).toEqual([]);
});

/* THE DIAGONALS LEAN 30° FROM THE UPRIGHT: each band's edge is a line
   across the window whose run over its rise is tan 30°. */
test("the gate's diagonals lean thirty degrees from the upright", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM);
  const lean = await page.evaluate(() => {
    const band = document.querySelector(".lom-band[data-house='prissana']");
    const clip = getComputedStyle(band).clipPath;
    const pts = [...clip.matchAll(/(-?[\d.]+)px\s+(-?[\d.]+)px/g)].map((m) => [+m[1], +m[2]]);
    // The left edge: the point at the top and the point at the foot with the smaller x.
    const top = pts.filter((p) => p[1] <= 1).sort((a, b) => a[0] - b[0])[0];
    const foot = pts.filter((p) => p[1] >= band.offsetHeight - 1).sort((a, b) => a[0] - b[0])[0];
    return top && foot ? Math.atan2(Math.abs(top[0] - foot[0]), foot[1] - top[1]) * 180 / Math.PI : null;
  });
  if (lean === null) test.skip(true, "the bands are not cut by a clip-path in px on this browser");
  expect(lean).toBeGreaterThan(29);
  expect(lean).toBeLessThan(31);
});

/* FOUR EQUAL PARTS ON EVERY SCREEN — the owner, 2026-12-08: "make sure
   that they are divided equally on all screen types". Each band is a
   quarter of the window, a laptop, a tablet either way up, a near-square
   window and a phone alike (where the slant would run off the window's
   edge, the lines are placed so the parts stay quarters); the slant of the
   owner's drawing wherever the names stand in it as well, stacked where they
   stand better so (a tall phone); and every name whole inside its own band,
   all four the one size. */
test("the gate is four equal parts on every screen, each name inside its own", async ({ page }) => {
  for (const [w, h, way] of [[1440, 900, "slanted"], [1024, 768, "slanted"], [900, 900, null],
    [768, 1024, null], [390, 844, "stacked"], [360, 640, null]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(LOM);
    await page.waitForTimeout(400);
    const areas = await P(page, "areas");
    areas.forEach((a, n) => expect(Math.abs(a - 0.25), `${w}x${h}: band ${n + 1} is a quarter (${a.toFixed(4)})`).toBeLessThan(0.002));
    const r = await page.evaluate(() => {
      const fits = [...document.querySelectorAll(".lom-band-label")].map((l) => l.style.getPropertyValue("--fit"));
      const outside = [];
      document.querySelectorAll(".lom-band").forEach((band) => {
        band.querySelectorAll(".lom-band-label > *").forEach((part) => {
          const b = part.getBoundingClientRect();
          [[b.left + 2, b.top + 2], [b.right - 2, b.top + 2], [b.left + 2, b.bottom - 2], [b.right - 2, b.bottom - 2]].forEach(([x, y]) => {
            const el = document.elementFromPoint(x, y);
            if (!el || el.closest(".lom-band") !== band) outside.push(band.dataset.house + " " + part.className);
          });
        });
      });
      return { tall: document.querySelector(".lom-gate").classList.contains("is-tall"), fits, outside };
    });
    expect(r.outside, `${w}x${h}: every name inside its band`).toEqual([]);
    expect(new Set(r.fits).size, `${w}x${h}: the four names one size`).toBe(1);
    if (way) expect(r.tall ? "stacked" : "slanted", `${w}x${h}`).toBe(way);
  }
});

/* CHOOSING A HOUSE opens it, the gate goes, the page scrolls; the arrows
   push to the next house and round the four; and on every house its own
   paragraph of the description is the one at the surface. */
test("a house chosen opens; the arrows morph round all four; its own paragraph surfaces", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM);
  await page.waitForTimeout(600);
  // Its name, which stands inside the band's own slant: the band itself is
  // the whole window cut to its slant, so the middle of its box is another's.
  await page.locator(".lom-band[data-house='prissana'] .lom-band-name").click();
  await expect.poll(() => P(page, "on")).toBe("prissana");
  await expect.poll(() => P(page, "moving")).toBe(false);
  expect(await P(page, "gated")).toBe(false);
  await expect.poll(() => P(page, "surface")).toBe("prissana");

  await page.mouse.wheel(0, 700);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);

  for (const want of ["prin", "deuxtrois", "strangers", "prissana"]) {
    await page.locator(".lom-arrow-next").click();
    await expect.poll(() => P(page, "on")).toBe(want);
    await expect.poll(() => P(page, "moving")).toBe(false);
    await expect.poll(() => P(page, "surface")).toBe(want);
  }
  await page.locator(".lom-arrow-prev").click();
  await expect.poll(() => P(page, "on")).toBe("strangers");
  expect(errors).toEqual([]);
});

/* THE FRAGRANCES: only the ones the owner wrote about, and Haxan — in
   alphabetical order within each house, numbered within it; the six
   standouts starred; Hurrem Sultan's dropdown. */
test("each house carries its own fragrances, alphabetically, the standouts starred", async ({ page }) => {
  await page.goto(LOM);
  const titles = (house) => page.locator(`.lom-house[data-house='${house}'] .human-part .human-title`).allTextContents();
  const strangers = await titles("strangers"), prissana = await titles("prissana"), prin = await titles("prin");
  expect(strangers).toHaveLength(12);
  expect(prissana).toHaveLength(12);
  expect(prin).toHaveLength(12);
  await expect(page.locator(".lom-house[data-house='deuxtrois'] .human-part")).toHaveCount(0);
  const sorted = (list) => [...list].sort((a, b) => a.normalize("NFD").replace(/[̀-ͯ]/g, "").localeCompare(b.normalize("NFD").replace(/[̀-ͯ]/g, ""), "en"));
  for (const list of [strangers, prissana, prin]) expect(list).toEqual(sorted(list));
  // Haxan in Prissana, where the house files it (the owner's answer,
  // 2026-12-08; it stood in PRIN for the day before).
  expect(prissana).toContain("Haxan");
  expect(prin).not.toContain("Haxan");

  const starred = await page.locator(".human-part:has(.human-star) .human-title").allTextContents();
  expect(starred.sort()).toEqual(["Ayutthaya", "Cherry Amaretto", "Chetyre", "Hayra", "Kheerin", "Ma Nishtana"]);
  const hurrem = page.locator(".human-part").filter({ has: page.locator(".human-title", { hasText: /^Hürrem Sultan$/ }) });
  await expect(hurrem.locator("details.human-fold summary")).toHaveText("Information about Hurrem Sultan");
  // Each house's not-yet-written list at its foot.
  for (const house of ["strangers", "prissana", "prin", "deuxtrois"]) {
    await expect(page.locator(`.lom-house[data-house='${house}'] .human-unsmelled-fold`)).toHaveCount(1);
  }
});

/* HAXAN MOVED to Prin Lomros' page at the owner's word — to PRIN first,
   and then, asked, to Parfum Prissana, where the house files it: it is not
   among the individual fragrances any more, and nothing on the site points
   at its old place. */
test("Haxan is Parfum Prissana's now, and nothing points at its old place", () => {
  const ind = read("individual-fragrances/individual-fragrances.html");
  expect(ind).not.toMatch(/human-title">Haxan</);
  const lom = read("houses/prin-lomros.html");
  expect(lom).toMatch(/human-title">Haxan</);
  const files = ["favourites/index.html", "scent-descriptions/index.html", "notes-data.js", "network.js",
    ...fs.readdirSync(path.join(REPO, "works")).filter((f) => f.endsWith(".html")).map((f) => "works/" + f)];
  files.forEach((f) => expect(read(f), f).not.toMatch(/Haxan[^\n]{0,200}individual-fragrances\.html#part-03/));
  // Its notes are filed under Prissana, and no individual fragrance's are Haxan's.
  const notes = {};
  new Function("window", read("notes-data.js"))(notes);
  const haxan = Object.keys(notes.FRAGRANCE_NOTES).filter((k) => /haxan/i.test(JSON.stringify(notes.FRAGRANCE_NOTES[k])));
  expect(haxan).toEqual(["prissana:18"]);
});

/* EVERY FRAGRANCE'S PICTURE IS THERE: the bottle, squared and centred by
   tools/prin-lomros/pictures.py, its thumbnail, and a scene where there
   is one. */
test("every fragrance's pictures are on disk, the bottles square", () => {
  const html = read("houses/prin-lomros.html");
  const srcs = [...html.matchAll(/<img[^>]*src="\.\.\/(images\/Prin-Lomros\/[^"]+)"/g)].map((m) => decodeURI(m[1]));
  expect(srcs.length).toBeGreaterThan(36 * 2);
  srcs.forEach((s) => expect(fs.existsSync(path.join(REPO, s)), s).toBe(true));
  // A WebP's own header gives its size: the bottles are square.
  const size = (file) => {
    const b = fs.readFileSync(path.join(REPO, file));
    const kind = b.toString("ascii", 12, 16);
    if (kind === "VP8X") return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (kind === "VP8 ") return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (kind === "VP8L") { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
    return null;
  };
  srcs.filter((s) => !/-scene|Haxan|hayra-creature|eshu-mcqueen/.test(s)).forEach((s) => {
    const wh = size(s);
    expect(wh, s).not.toBeNull();
    expect(wh[0], s + " is square").toBe(wh[1]);
  });
});

/* EVERY FRAGRANCE'S NOTES OPEN in the window, filed under its own house:
   one from each house, and Haxan with its two halves. */
test("a fragrance from each house opens its notes, filed under its own house", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM);
  await page.waitForTimeout(500);
  for (const [house, name, note, source] of [
    ["strangers", "Cherry Amaretto", "Grenadine", "Strangers Parfumerie (Prin Lomros)"],
    ["prissana", "Ayutthaya", "Gunpowder", "Parfum Prissana (Prin Lomros)"],
    ["prin", "Kheerin", "Jungle Pepper", "PRIN (Prin Lomros)"],
  ]) {
    await page.evaluate((h) => window.PrinLomros.choose(h) || window.PrinLomros.on() === h || null, house);
    if ((await P(page, "on")) !== house) {
      // Already past the gate: push round to it.
      for (let i = 0; i < 4 && (await P(page, "on")) !== house; i++) {
        await page.locator(".lom-arrow-next").click();
        await expect.poll(() => P(page, "moving")).toBe(false);
      }
    }
    await expect.poll(() => P(page, "on")).toBe(house);
    await expect.poll(() => P(page, "moving")).toBe(false);
    // By its title alone: Eshu's writing names Kheerin, and would match.
    const part = page.locator(`.lom-house[data-house='${house}'] .human-part`)
      .filter({ has: page.locator(".human-title", { hasText: new RegExp("^" + name + "$") }) });
    await part.locator("summary").click();
    await page.waitForTimeout(1100);
    await part.locator(".note-open").first().click();
    const win = page.locator(".note-panel:not([hidden])");
    await expect(win).toContainText(note);
    await expect(win.locator(".note-cite").first()).toHaveText(source);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(400);
  }
  expect(errors).toEqual([]);
});

/* THE JUNGLE MAKES SENSE (2026-12-09, later — "connect the vines to
   something ... the mushrooms should also be on the floor ... ferns to the
   bottom ... the eyes were a bad touch"): every house has its canopy, its
   trees and its floor of mud, ferns and mushrooms; the mushrooms grow on
   the floor and nowhere on the trees; and darker house by house — day,
   flowers and butterflies in Strangers, moss, webs and more fireflies
   coming in with Prissana and thickening in PRIN. No eyes anywhere. And
   (2026-12-10 — "make sure that the flowers are on the floor ... also add
   fireflies (yellow) ... move the moon from behind a tree") the flowers
   grow on the floor and nowhere on the trees, yellow fireflies in every
   house, and PRIN's moon stands in the open sky, clear of every tree. */
test("the jungle stands behind every house, darker house by house", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM);
  await page.waitForTimeout(500);
  await page.locator(".lom-band[data-house='strangers'] .lom-band-name").click();
  await expect.poll(() => P(page, "moving")).toBe(false);
  await page.waitForTimeout(600);
  const scenes = await P(page, "scenes");
  const sc = (k) => scenes.find((s) => s && s.key === k);
  const of = (k) => sc(k).kinds;
  for (const k of ["strangers", "prissana", "prin"]) {
    expect(of(k).canopy, k + " canopy").toBeGreaterThan(0);
    expect(of(k).bark, k + " trunks").toBeGreaterThan(0);
    expect(of(k).vine, k + " vines").toBeGreaterThan(0);
    expect(of(k).fern, k + " ferns").toBeGreaterThan(0);
    expect(of(k).mud, k + " ground").toBeGreaterThan(0);
    expect(of(k).water, k + " water").toBeGreaterThan(0);
    expect(of(k).cap, k + " mushrooms").toBeGreaterThan(0);
    expect(sc(k).trees.cap, k + " mushrooms on the trees").toBe(0);
    expect(sc(k).trees.fern, k + " ferns up the trees").toBe(0);
    expect(Object.keys(of(k))).not.toContain("eye");
  }
  // Strangers by day: flowers and butterflies, a few fireflies, no moss or webs.
  expect(of("strangers").flower).toBeGreaterThan(0);
  expect(of("strangers").wing).toBeGreaterThan(0);
  expect(of("strangers").fly).toBeGreaterThan(0);
  expect(of("strangers").web + of("strangers").moss).toBe(0);
  // The flowers on the floor, never up the trees or on their vines.
  for (const k of ["strangers", "prissana", "prin"]) expect(sc(k).trees.flower, k + " flowers up the trees").toBe(0);
  // Darker: more bark, moss, webs and fireflies coming in with Prissana,
  // thickening in PRIN, its two trees and two far ones.
  expect(of("prissana").bark).toBeGreaterThan(of("strangers").bark);
  expect(of("prin").bark).toBeGreaterThan(of("prissana").bark);
  expect(of("prissana").moss).toBeGreaterThan(0);
  expect(of("prin").web).toBeGreaterThan(0);
  expect(of("prissana").fly).toBeGreaterThan(of("strangers").fly);
  expect(of("prin").fly).toBeGreaterThan(of("prissana").fly);
  expect(sc("prin").trunks).toBeGreaterThan(sc("prissana").trunks);
  expect(of("strangers").flower).toBeGreaterThan(of("prissana").flower);
  expect(of("prin").flower).toBe(0);
  // PRIN's moon in the open sky, clear of every tree and the limbs it parts into.
  const moon = await P(page, "moon");
  expect(of("prin").moon).toBeGreaterThan(200);
  for (const t of moon.trunks) {
    expect(Math.abs(moon.at.x - t.x), "the moon clear of the tree at " + Math.round(t.x))
      .toBeGreaterThan(t.w * (t.near ? 2 : 1.6) + moon.at.r * 2);
  }
  // Each thing answers the hand in its own way.
  expect(sc("strangers").reactions).toEqual(expect.arrayContaining(["bloom", "cap", "flap", "shake", "sway", "ripple", "rustle"]));
  expect(sc("prin").reactions).toEqual(expect.arrayContaining(["cap", "shake", "sway", "shimmer", "fly", "ripple", "dew", "pulse", "twinkle"]));
  // Drawn by three.js's particles once they have come.
  await expect.poll(async () => (await P(page, "jungle")).engine).toBe("three");
});

/* THE HAND IS A LIGHT AND PUSHES NOTHING — "it shouldnt move the particles
   away from it" — and what it is on answers in its own way: "the ferns,
   they can shake, the spider web it can shimmer or something, hovering the
   fireflies turns them off". */
test("the hand lights the jungle without pushing it, and each thing answers in its own way", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#strangers");
  await page.waitForTimeout(1500);
  // Over the middle of the page, away from anything that answers: lit,
  // and not a speck moved.
  const H = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.evaluate((y) => window.scrollTo(0, y), Math.round(H * 0.4));
  const J = () => P(page, "jungle");
  // (What hangs trails a quick scroll for a moment: let it settle.)
  // (The air and the fireflies held still for this, so that only the hand
  // could move anything.)
  await P(page, "freeze", true);
  let placed = await P(page, "placed");
  await expect.poll(async () => { const was = placed; placed = await P(page, "placed"); return placed === was; }, { intervals: [400] }).toBe(true);
  const a = await J();
  await page.mouse.move(700, 450);
  await page.waitForTimeout(700);
  const b = await J();
  expect(b.open).toBe(0);
  expect(b.still, "the light brings things up").not.toBe(a.still);
  expect(await P(page, "placed"), "and pushes nothing").toBe(placed);
  await P(page, "freeze", false);
  // Each kind of thing the hand finds answers in its own way.
  const answers = async (name) => {
    const at = await P(page, "where", name);
    expect(at, name + " found").not.toBeNull();
    await page.mouse.move(at.x, at.y, { steps: 3 });
    await expect.poll(async () => (await J()).acts[name] || 0, { message: name }).toBeGreaterThan(0.5);
    await page.mouse.move(700, 10);
  };
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(500);
  await answers("shake");
  await answers("sway");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  await answers("cap");
  await answers("ripple");
  await answers("rustle");
  // In PRIN, the webs shimmer and the fireflies go out under the hand.
  await page.goto("about:blank");
  await page.goto(LOM + "#prin");
  await page.waitForTimeout(1500);
  const PH = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < PH; y += 600) {
    await page.evaluate((y) => window.scrollTo(0, y), y);
    await page.waitForTimeout(400);
    if (await P(page, "where", "shimmer")) break;
  }
  await answers("shimmer");
  await answers("fly");
});

/* THE FIREFLIES ARE THE ONE THING THAT MOVES OF ITSELF, slowly, and only
   while the page is seen: hidden behind another tab their time stops, and
   come back to they go on from where they were. */
test("the fireflies drift while the page is seen, and stop while it is hidden", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#prin");
  await page.waitForTimeout(1500);
  const J = () => P(page, "jungle");
  const a = await J();
  await page.waitForTimeout(800);
  const b = await J();
  expect(b.flyClock).toBeGreaterThan(a.flyClock);
  expect(b.flies).toBeGreaterThan(0);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(200);
  const c = await J();
  await page.waitForTimeout(1000);
  const d = await J();
  expect(d.flyClock).toBe(c.flyClock);
  expect(d.frames).toBe(c.frames);
  await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await page.waitForTimeout(300);
  const e = await J();
  expect(e.flyClock).toBeGreaterThan(d.flyClock);
  expect(e.flyClock - d.flyClock, "no jump for the time away").toBeLessThan(0.6);
});

/* IT MOVES OF ITSELF ONLY GENTLY, AND NEVER FOR TIME AWAY — the owner,
   2026-12-09: "make sure that when you click on the tab after being on
   another the elements dont move"; and 2026-12-10: "i also want some
   spontaneous movements". Left alone the air moves it (a breeze, leaves
   falling, the fireflies), on a clock of its own; the hand opens what can
   morph and it closes when the hand goes; hidden behind another tab its
   clock stops and nothing is drawn, and come back to it goes on from where
   it was, with no jump for the time away. */
test("the jungle moves gently of itself, and a tab come back to finds it where it was", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#strangers");
  await page.waitForTimeout(1500);
  const J = () => P(page, "jungle");
  const a = await J();
  await page.waitForTimeout(1200);
  const b = await J();
  expect(b.airClock, "the air's clock runs while the page is seen").toBeGreaterThan(a.airClock);
  expect(b.frames, "and it is drawn moving").toBeGreaterThan(a.frames);
  expect(b.still).not.toBe(a.still);
  expect(b.open, "nothing opened without the hand").toBe(0);
  // The hand over the margins opens what can morph.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(500);
  for (let x = 1390; x > 1100; x -= 20) await page.mouse.move(x, 800);
  for (let x = 10; x < 300; x += 20) await page.mouse.move(x, 800);
  await expect.poll(async () => (await J()).open).toBeGreaterThan(0.3);
  // The hand gone, it closes.
  await page.evaluate(() => document.dispatchEvent(new PointerEvent("pointerleave")));
  await expect.poll(async () => (await J()).open, { timeout: 8000 }).toBe(0);
  // Hidden behind another tab: its clock stops and nothing is drawn; and the
  // moment it is shown again everything stands where it stood.
  const hiddenAt = await page.evaluate(() => {
    const at = window.PrinLomros.placed();
    Object.defineProperty(document, "hidden", { configurable: true, get: () => true });
    document.dispatchEvent(new Event("visibilitychange"));
    return at;
  });
  const c = await J();
  await page.waitForTimeout(1200);
  const d = await J();
  expect(d.airClock).toBe(c.airClock);
  expect(d.frames).toBe(c.frames);
  const shownAt = await page.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
    return window.PrinLomros.placed();
  });
  expect(shownAt, "nothing moved while it was away").toBe(hiddenAt);
  await page.waitForTimeout(300);
  const e = await J();
  expect(e.airClock).toBeGreaterThan(d.airClock);
  expect(e.airClock - d.airClock, "no jump for the time away").toBeLessThan(0.6);
});

/* THE JUNGLE GOES DOWN THE PAGE — "it should not be fixed elements on the
   page as you scroll. i want it to be continious": its canvases are laid
   where the page is scrolled, and what they show changes with the scroll
   (the nearest depth with the page, the farther ones slower). */
test("the jungle is carried by the scroll, all the way down the page", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#prin");
  await page.waitForTimeout(1500);
  const before = await P(page, "jungle");
  await page.evaluate(() => window.scrollTo(0, 2400));
  await page.waitForTimeout(500);
  const after = await P(page, "jungle");
  expect(after.still).not.toBe(before.still);
  expect(after.drawn).toBeGreaterThan(200);
  const laid = await page.evaluate(() => {
    const c = [...document.querySelectorAll(".lom-jungle")].find((el) => !el.hidden);
    return { y: new DOMMatrix(getComputedStyle(c).transform).m42, at: window.scrollY, top: c.getBoundingClientRect().top };
  });
  expect(laid.y).toBe(laid.at);
  expect(Math.abs(laid.top)).toBeLessThan(1);
  // And at the foot of the page, its floor: PRIN's deep mud.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(900);
  expect((await P(page, "jungle")).drawn).toBeGreaterThan(200);
});

/* THE MORPH, not a wipe: the house left sinks where it stands — blurred,
   faded, a little lower — and nothing slides across the window. */
test("going from house to house is a morph under water, not a slide", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#strangers");
  await page.waitForTimeout(1200);
  await P(page, "morph", 1);
  await page.waitForTimeout(520);
  const mid = await page.evaluate(() => {
    const left = document.querySelector('.lom-house[data-house="strangers"]');
    const st = getComputedStyle(left);
    return { filter: st.filter, opacity: +st.opacity, x: new DOMMatrix(st.transform).m41 };
  });
  expect(mid.filter).toContain("blur");
  expect(mid.opacity).toBeLessThan(0.9);
  expect(Math.abs(mid.x)).toBeLessThan(12);
  await expect.poll(() => P(page, "on")).toBe("prissana");
  await expect.poll(() => P(page, "moving")).toBe(false);
  const done = await page.evaluate(() => {
    const on = document.querySelector('.lom-house[data-house="prissana"]');
    return { filter: on.style.filter, opacity: on.style.opacity, transform: on.style.transform };
  });
  expect(done).toEqual({ filter: "", opacity: "", transform: "" });
});

/* NOTHING OF THE HEAD MOVES WHEN A HOUSE CHANGES — the owner, 2026-12-09:
   "when you switch between the prin lomros houses, you get the title to
   flash and move in a weird way ... keep recreating and fixing until
   nothing actually moves". Once a morph has landed the title, the kicker
   and the description stand exactly where they stood before it, and
   nothing of them moves or fades after — on a laptop and on a phone, at
   the top of the page and scrolled. */
test("the title and the description stand still through a house change", async ({ page }) => {
  // Two window sizes, six house changes of 1.5s each, and a second and a
  // half of watching after each: about thirty seconds of waiting on its
  // own (2026-12-15), so its time is that and room besides.
  test.setTimeout(75000);
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto(LOM + "#strangers");
    await page.waitForTimeout(1500);
    const watch = () => page.evaluate(() => [".lom-head h1", ".lom-head .human-kicker", ".house-return", ".lom-about"].map((sel) => {
      const el = [...document.querySelectorAll(sel)].find((e) => e.offsetParent !== null && getComputedStyle(e).visibility !== "hidden");
      if (!el) return null;
      const r = el.getBoundingClientRect(), st = getComputedStyle(el);
      return [sel, Math.round(r.left * 10) / 10, Math.round((r.top + window.scrollY) * 10) / 10, st.opacity, st.transform];
    }));
    for (const [dir, scroll] of [[1, 0], [1, 260], [-1, 0]]) {
      await page.evaluate((y) => window.scrollTo(0, y), scroll);
      await page.waitForTimeout(300);
      const before = await watch();
      await P(page, "morph", dir);
      await expect.poll(() => P(page, "moving"), { timeout: 6000 }).toBe(false);
      const landed = await watch();
      expect(landed, `${w}px, landed`).toEqual(before);
      for (let k = 0; k < 6; k++) {
        await page.waitForTimeout(250);
        expect(await watch(), `${w}px, ${250 * (k + 1)}ms after`).toEqual(before);
      }
    }
  }
});

/* THE SHAPES are image-js's: drawn and processed as images by
   tools/prin-lomros/jungle.mjs, the morphs in pairs of the same count. */
test("the jungle's shapes are written by the image-js tool, the morphs in pairs", () => {
  const src = read("lomros-shapes.js");
  expect(src).toContain("written by tools/prin-lomros/jungle.mjs");
  const tool = read("tools/prin-lomros/jungle.mjs");
  expect(tool).toMatch(/from "image-js"/);
  expect(tool).toMatch(/cannyEdgeDetector|derivativeFilter/);
  expect(JSON.parse(read("package.json")).devDependencies["image-js"]).toBeTruthy();
  const window = {};
  new Function("window", src)(window);
  const S = window.LOMROS_SHAPES;
  for (const k of ["bark", "mud", "root", "leaf", "fern", "moss", "web", "water"]) expect(S[k].pts.length, k).toBeGreaterThan(90);
  expect(S.eye, "no eyes").toBeUndefined();
  for (const k of ["flower", "butterfly", "mushroom"]) {
    expect(S[k].from.length, k).toBeGreaterThan(90);
    expect(S[k].to.length, k).toBe(S[k].from.length);
  }
  expect(read("houses/prin-lomros.html")).toMatch(/lomros-shapes\.js[^"]*"><\/script>\s*<script src="\.\.\/lomros\.js/);
});

/* WITHOUT THREE.JS the same particles are drawn on a plain canvas. */
test("without three.js the jungle is drawn on a plain canvas", async ({ page }) => {
  await page.route(/three(\.min)?\.js/, (route) => route.abort());
  const errors = collectPageErrors(page);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#prissana");
  await page.waitForTimeout(1500);
  const j = await P(page, "jungle");
  expect(j.engine).toBe("canvas");
  expect(j.drawn).toBeGreaterThan(200);
  expect(errors.filter((e) => !/three|Failed to load resource/i.test(e))).toEqual([]);
});

/* THE PICTURES IN THE WRITING — the Hayra's and McQueen's Eshu (2026-12-09),
   each credited under itself, made bigger when pressed: the viewer, its
   arrows through the row, Escape putting it back. */
test("the Hayra's and Eshu's pictures are credited and open large when pressed", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM + "#part-29");
  await page.waitForTimeout(1200);
  await page.evaluate(() => { document.getElementById("part-29").open = true; });
  const shots = page.locator("#part-29 .human-gallery-open");
  await expect(shots).toHaveCount(5);
  await expect(page.locator("#part-29 .human-gallery figcaption", { hasText: "firstVIEW" })).toHaveCount(3);
  await expect(page.locator("#part-29 .human-gallery figcaption", { hasText: "Wikipedia" })).toHaveCount(2);
  await expect(page.locator("#part-19 .human-gallery-open")).toHaveCount(2);
  await expect(page.locator("#part-19 .human-gallery figcaption", { hasText: "Wikimedia Commons" })).toHaveCount(1);
  await expect(page.locator("#part-19 .human-gallery figcaption", { hasText: "The People" })).toHaveCount(1);
  await expect(page.locator("#part-19 .human-waiting")).toHaveCount(0);
  for (const href of await page.locator(".human-gallery-open").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
    expect(fs.existsSync(path.join(REPO, "houses", href)), href).toBe(true);
  }
  await shots.nth(1).scrollIntoViewIfNeeded();
  await shots.nth(1).click();
  const viewer = page.locator(".house-viewer");
  await expect(viewer).toHaveClass(/is-open/);
  await expect(viewer.locator("img")).toHaveAttribute("src", /eshu-mcqueen-2-large\.webp$/);
  await expect(viewer.locator(".house-viewer-credit")).toContainText("firstVIEW");
  // Bigger than it stood in the row, once it has grown out of it.
  await page.waitForTimeout(700);
  const big = await viewer.locator("img").boundingBox();
  expect(big.height).toBeGreaterThan(400);
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("img")).toHaveAttribute("src", /eshu-mcqueen-3-large\.webp$/);
  // A key on the viewer is the viewer's: the house did not change.
  expect(await P(page, "on")).toBe("prin");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  // Built on the <body>, so it is kept out of the Menu's dimming.
  const css = read("style.css");
  expect(css).toMatch(/body > \*:not\(\.menu-trigger\)[^{]*:not\(\.house-viewer\) \{/);
  expect(css).toMatch(/body\.menu-open > \*:not\(\.menu-trigger\)[^{]*:not\(\.house-viewer\) \{/);
});

/* WITH REDUCED MOTION the gate is still there, but a choice opens its
   house at once and a morph is a change. */
test("with reduced motion a house opens at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(LOM);
  await page.locator(".lom-band[data-house='prin'] .lom-band-name").click();
  expect(await P(page, "on")).toBe("prin");
  expect(await P(page, "moving")).toBe(false);
  await page.locator(".lom-arrow-next").click();
  expect(await P(page, "on")).toBe("deuxtrois");
  // ...and the air does not move the jungle.
  await page.locator(".lom-arrow-prev").click();
  await page.waitForTimeout(800);
  expect((await P(page, "jungle")).airClock).toBe(0);
});

/* WITHOUT THE SCRIPT the page is the four houses one under the other,
   every word there. */
test("without its script the page is the four houses, one under the other", async ({ page }) => {
  await page.route(/lomros\.js/, (route) => route.abort());
  await page.goto(LOM);
  await page.waitForTimeout(500);
  await expect(page.locator(".lom-band")).toHaveCount(0);
  for (const name of ["À la folie", "Mandarava", "Haxan"]) {
    await expect(page.locator(".human-title", { hasText: name }).first()).toBeVisible();
  }
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe("hidden");
});

/* ON THE HOUSES VIEW it is the fourteenth house, and resting on it brings
   up its jungle: vines let down, fiddleheads, spores. */
test("the fourteenth house on the Houses view brings up its jungle", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/scent-descriptions/#house-14");
  await expect(page.locator(".sheet-frame").nth(13).locator(".sheet-name")).toHaveText("Prin Lomros");
  await expect.poll(async () => {
    const j = await page.evaluate(() => window.HouseMotifs && window.HouseMotifs.jungle && window.HouseMotifs.jungle());
    return j ? j.vines.length + j.ferns.length + (j.spores > 0 ? 1 : 0) : 0;
  }, { timeout: 15000 }).toBeGreaterThan(1);
});

/* "its prin lomros, not Lomoros. Correct that everywhere." */
test("Prin Lomros is spelled Lomros everywhere", () => {
  const walk = (dir) => fs.readdirSync(path.join(REPO, dir), { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return ["node_modules", ".git", "test-results", "playwright-report", "images", "audio"].includes(e.name) ? [] : walk(p);
    return /\.(html|js|md|py|json|txt|css|xml)$/.test(e.name) ? [p] : [];
  });
  const bad = walk(".").filter((f) => !f.endsWith("prin-lomros.spec.js") && /Lomoros/i.test(read(f)));
  expect(bad).toEqual([]);
});

/* HAXAN'S THREE PICTURES came with it: the owner's own photographs, the
   web copies (never the 5152 x 7728 originals), one over a row of two,
   every one loaded — "For Haxan please also add the other two pictures". */
test("Haxan carries its three photographs on Prissana, the web copies, credited as the owner's", async ({ page }) => {
  await page.goto(LOM + "#part-18");
  await page.waitForTimeout(1200);
  expect(await P(page, "on")).toBe("prissana");
  const imgs = page.locator("#part-18 .human-plate img");
  await expect(imgs).toHaveCount(3);
  await imgs.evaluateAll((all) => all.forEach((img) => { img.loading = "eager"; }));
  await expect.poll(() => imgs.evaluateAll((all) => all.filter((img) => img.complete && img.naturalWidth > 0).length), { timeout: 8000 }).toBe(3);
  (await imgs.evaluateAll((all) => all.map((img) => img.getAttribute("src")))).forEach((src) => expect(src).toContain("/web/"));
  await expect(page.locator("#part-18 .human-plate-credit")).toHaveText("Pictures: my own");
});

/* ITS RETURN BUTTON goes back to the Houses view at the fourteenth, from
   the house that is open; the gate has its own way back. */
test("the return button goes back to the houses at the fourteenth", async ({ page }) => {
  await page.goto(LOM + "#prin");
  await expect.poll(() => P(page, "on")).toBe("prin");
  const back = page.locator(".lom-house.is-on .house-return");
  await expect(back).toHaveCount(1);
  await expect(back).toHaveAttribute("href", "../scent-descriptions/#house-14");
  await expect(back).toBeVisible();
});
