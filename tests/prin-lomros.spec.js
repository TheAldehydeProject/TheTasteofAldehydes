// ============================================================
// PRIN LOMROS — houses/prin-lomros.html, the fourteenth house
//
// The four houses of the perfumer Prin Lomros on one page (2026-12-08):
// Strangers Parfumerie, Parfum Prissana, PRIN and DeuxTrois, coming soon.
// It opens on THE GATE — the window cut in four by diagonals at 30° from
// the upright, each house's name written out in its band, nothing
// scrolling until one is chosen — and goes from house to house by THE
// PUSH, the big circled arrows at the middle of either side. The
// description is the same on all four, its own house's paragraph coming
// up to THE WATER's surface while the others sink. Behind it, THE JUNGLE
// in specks. See docs/features/2026-12-08-prin-lomros.md.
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
test("a house chosen opens; the arrows push round all four; its own paragraph surfaces", async ({ page }) => {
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
  srcs.filter((s) => !/-scene|Haxan/.test(s)).forEach((s) => {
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

/* THE JUNGLE is drawn on every house — vines, fronds, leaves, motes — and
   each house has its own creatures: butterflies in Strangers, fireflies
   in Prissana and PRIN, the eyes in PRIN. */
test("the jungle stands behind every house, each with its own creatures", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto(LOM);
  await page.waitForTimeout(500);
  await page.locator(".lom-band[data-house='strangers'] .lom-band-name").click();
  await expect.poll(() => P(page, "moving")).toBe(false);
  await page.waitForTimeout(600);
  const scenes = await P(page, "scenes");
  const of = (k) => scenes.find((s) => s && s.key === k);
  for (const k of ["strangers", "prissana", "prin"]) {
    const s = of(k);
    expect(s, k).toBeTruthy();
    expect(s.vines, k + " vines").toBeGreaterThan(0);
    expect(s.fronds, k + " fronds").toBeGreaterThan(0);
    expect(s.motes, k + " motes").toBeGreaterThan(0);
  }
  expect(of("strangers").butterflies).toBeGreaterThan(0);
  expect(of("prissana").flies).toBeGreaterThan(0);
  expect(of("prin").flies).toBeGreaterThan(of("prissana").flies);
  expect(of("prin").eyes).toBe(true);
});

/* WITH REDUCED MOTION the gate is still there, but a choice opens its
   house at once and a push is a change. */
test("with reduced motion a house opens at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(LOM);
  await page.locator(".lom-band[data-house='prin'] .lom-band-name").click();
  expect(await P(page, "on")).toBe("prin");
  expect(await P(page, "moving")).toBe(false);
  await page.locator(".lom-arrow-next").click();
  expect(await P(page, "on")).toBe("deuxtrois");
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
