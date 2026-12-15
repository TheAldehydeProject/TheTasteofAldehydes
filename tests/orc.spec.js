// ============================================================
// THEORY 4, THE OLFACTORY RESPONSE CURVE (works/theory-04.html, 2026-12-11)
//
// The owner's theory with its 29 diagrams (written by tools/orc/diagrams.py),
// the two templates that explain whatever is pointed at, the pure tone that
// can be dragged and played, the appendix of their Paint curves and notes,
// and the calculator in the same page — draw, area under the curve, mean
// curve. These check that it all works and that its numbers agree, not how
// it looks.
// ============================================================
const { test, expect } = require("@playwright/test");
const { serveDependenciesLocally, collectPageErrors } = require("./helpers");
const fs = require("fs");
const path = require("path");

const PAGE = "/works/theory-04.html";
const ROOT = path.join(__dirname, "..");

test.beforeEach(async ({ page }) => {
  await serveDependenciesLocally(page);
});

async function openCalc(page) {
  await page.goto(PAGE + "#calculator");
  await expect(page.locator("#calculator")).toBeVisible();
  await expect.poll(() => page.evaluate(() => !!(window.OrcCalc && OrcCalc.section("draw")))).toBe(true);
}

/** Draw across a graph's canvas with the mouse: a hill from left to right. */
async function drawHill(page, canvas, from = 0.08, to = 0.92, height = 0.55) {
  await canvas.evaluate((e) => e.scrollIntoView({ block: "center" }));
  const b = await canvas.boundingBox();
  const base = b.y + b.height - 52;
  await page.mouse.move(b.x + b.width * from, base);
  await page.mouse.down();
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    await page.mouse.move(b.x + b.width * (from + (to - from) * t), base - Math.sin(t * Math.PI) * (b.height - 90) * height);
  }
  await page.mouse.up();
}

test("the theory: its 32 diagrams in order, every number worked out, and none of the owner's notes to me left in", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto(PAGE);
  const nos = await page.$$eval(".orc-figure .essay-figure-no", (all) => all.map((n) => n.textContent.trim()));
  expect(nos).toEqual(Array.from({ length: 32 }, (_, i) => "Diagram " + (i + 1)));
  // every figure has its drawing
  const empty = await page.$$eval(".orc-figure", (all) => all.filter((f) => !f.querySelector("svg.orc-svg")).length);
  expect(empty).toBe(0);
  // every blank the owner left is filled
  const nums = await page.$$eval(".orc-num", (all) => all.map((n) => n.textContent.trim()));
  expect(nums.length).toBeGreaterThan(30);
  expect(nums.filter((t) => !t).length, "a blank left unfilled").toBe(0);
  const text = await page.locator("article.essay-body").innerText();
  expect(text).not.toMatch(/Claude|\(show|_{3,}|calculate it\)/);
  // the owner's words, their spelling fixed at their word (2026-12-12: "fix
  // the spelling otherwise")
  expect(text).toContain("So everything above was the base part of the theory.");
  expect(text).toContain("Frequency Response Curves");
  expect(text).not.toMatch(/\bat 80\s?Hz|\b80\s?Hz, one|\b60 Hz and 600 Hz|My version|log-spaced|through zero|15 steps|13 steps|\bAI\b|–ve|\+ve|against their pitch|whereas the homme/i);
  expect(text).toContain("Generally, the Frequency Response Curves for sound signatures are represented in a visually acceptable manner");
  expect(text).toContain("To do this, you would create another ORC");
  expect(text).toContain("the −8000 to −7000 region");
  // 2026-12-14: the owner's third round on the page
  expect(text).not.toContain("I know that words suffice in this case");
  expect(text).toContain("the left by a lot; meaning they start feeling darker.");
  expect(text).toContain("it would now be −18000");
  expect(text).toContain("14 steps");
  expect(text).toContain("The unit will be Arbitrary Intensity, or just simply Intensity (I).");
  expect(text).toContain("Notedly, some of the areas will overlap.");
  expect(text).toContain("whereas the Parfum");
  expect(text).toContain("and is quite close to how I would draw it");
  expect(text).toContain("As you can see, there are gaps in the upper ends");
  expect(text).toContain("The aforementioned Dior Homme Cologne and Parfum could also act as a good example.");
  // and the paragraph they asked to have polished
  expect(text).toContain("every 10\u202fdB up means ten times the intensity");
  expect(text).toContain("Fourier transformation");
  expect(await page.locator(".essay-footnotes li").count()).toBe(9);
  // the mean's maths, footnote 8 (it was 6), said across the whole axis and
  // not in pixels; footnote 6 at the very title of Limitations; 7 the
  // owner's own, at the end of its first paragraph; 9 the lemon's
  await expect(page.locator("#footnote-8")).toContainText("16,385");
  await expect(page.locator("#footnote-8")).not.toContainText(/pixel/i);
  await expect(page.locator("#footnote-7")).toContainText("This isn\u2019t exactly a limitation");
  await expect(page.locator("#footnote-9")).toContainText("pure tone");
  const limits = page.locator('.essay-section:has(h2:has-text("Limitations"))');
  await expect(limits.locator("h2 a.essay-fn")).toHaveText("6");
  await expect(limits.locator("p").first().locator("a.essay-fn").last()).toHaveText("7");
  // Limitations before the Conclusion; Content of an ORC before Application
  const heads = await page.$$eval(".essay-section h2", (all) => all.map((h) => h.textContent.replace(/\s+/g, " ").trim()));
  const at = (w) => heads.findIndex((h) => h.includes(w));
  expect(at("Limitations")).toBeLessThan(at("Conclusion"));
  expect(at("Content of an ORC")).toBeGreaterThan(-1);
  expect(at("Content of an ORC")).toBeLessThan(at("Application"));
  // Diagram 13 (12 until 2026-12-15) brackets its five parts above the
  // graph, its bars "(Total) Dark" and the rest, no steps counted
  const five = page.locator(".orc-figure").nth(12);
  expect(await five.locator(".o-bracket").count()).toBe(5);
  await expect(five).toContainText("(Total) Dark");
  await expect(five).toContainText("(Total) Intermediate");
  await expect(five).toContainText("(Total) Bright");
  await expect(five).not.toContainText("steps");
  // 2026-12-15: no title over any single graph; Diagram 2 is two diagrams;
  // the whole area's diagram (23) is gone; Diagram 7's rows say "changing";
  // Diagram 31 names nothing and reads nothing beside its line
  for (const gone of ["BRIGHT DARK UNITS ALONG", "THE DARK–INTERMEDIATE OVERLAP", "THE WHOLE AREA", "THE THREE NOTES, AND THEIR MEAN",
                      "DE PROFUNDIS · THE MEAN CURVE", "PITCH · THE X AXIS", "INTENSITY · THE Y AXIS", "THE FIVE PARTS, FROM DARK TO BRIGHT",
                      "AN AMALFI LEMON NOTE", "REFLECTED", "OF THE WHOLE"]) {
    expect(await page.locator(".orc-figure svg text", { hasText: gone }).count(), gone).toBe(0);
  }
  await expect(page.locator(".orc-figure").nth(1)).toContainText("440 → 880");
  await expect(page.locator(".orc-figure").nth(2)).toContainText("ten times the intensity");
  await expect(page.locator(".orc-figure").nth(7)).toContainText("THE INTENSITY CHANGING");
  await expect(page.locator(".orc-figure").nth(7)).toContainText("THE SHAPE OR WIDTH CHANGING");
  expect(await page.locator(".orc-figure svg text", { hasText: "CHANGES" }).count()).toBe(0);
  // (Diagram 30 since the empty ORC, Diagram 29, was taken out later on
  // 2026-12-15 — "remove diagram 29. I want it gone.")
  const mean = page.locator(".orc-figure").nth(29);
  await expect(mean.locator(".essay-figure-no")).toHaveText("Diagram 30");
  expect(await page.locator(".orc-figure .orc-label-box").count(), "no empty ORC with its label box").toBe(0);
  expect(await mean.locator("svg text").evaluateAll((all) => all.map((t) => t.textContent).filter((t) => /vanilla|iris|bergamot|mean/i.test(t)))).toEqual([]);
  // and no yellow dots on the curves at its line (2026-12-15), only the mean's own
  expect(await mean.locator(".orc-pin-head").count()).toBe(0);
  expect(await mean.locator(".orc-mean-dot").count()).toBe(1);
  // Naxos and Black Sea: every note's line unbroken from the curve to its
  // name, over a strip at half strength, behind the numbers
  for (const k of [20, 21]) {
    const fig = page.locator(".orc-figure").nth(k);
    await expect(fig.locator("svg")).toHaveClass(/orc-pinned/);
    const broken = await fig.locator("path.orc-pin").evaluateAll((all) => all.filter((p) => (p.getAttribute("d").match(/M/g) || []).length > 1).length);
    expect(broken).toBe(0);
    expect(await fig.locator(".o-strip").evaluate((g) => Number(getComputedStyle(g).opacity))).toBeLessThan(0.7);
  }
  // the appendix opens with the way back to exploration 008
  await expect(page.locator('.essay-section:has(h2:has-text("Appendix")) p').first().locator("a")).toHaveAttribute("href", /a-rant-about-frequency-response-curves-and-perfumes\.html/);
  // the example of one point is set apart as an example
  // in the owner's words since 2026-12-15, its kicker taken off
  // and out of its box the same day ("Put the part above outside of a box")
  expect(await page.locator(".orc-example-box, .orc-example-kicker").count()).toBe(0);
  expect(text).not.toContain("for illustration only");
  const flat = text.replace(/\u00a0/g, " ");
  expect(flat).toContain("If we decide to calculate the average at BD −144, for example");
  expect(flat).toContain("Bergamot: 0% (omitted from calculation)");
  expect(flat).toContain("we would have to do this process at all BD values");
  // the premise is not set in bold, and there is no "80% along"
  expect(await page.locator("#section-01 p").first().evaluate((p) => p.classList.contains("essay-lead"))).toBe(false);
  await expect(page.locator(".essay-read")).toBeHidden();
  expect(text).toContain("Another limitation is in the mean curves");
  expect(errors).toEqual([]);
});

test("the numbers in the writing are the calculator's own arithmetic", async ({ page }) => {
  await page.goto(PAGE);
  const got = await page.evaluate(() => {
    const data = JSON.parse(document.getElementById("orc-examples").textContent);
    const ys = Float32Array.from(data.arbitrary);
    const A = (a, b) => ORC.area(ys, a, b);
    const num = (k) => parseFloat(document.querySelector('.orc-num[data-orc="' + k + '"]').textContent);
    const total = A(-8192, 8192);
    return {
      sel: [num("sel"), A(-8192, -32)],
      total: [num("total"), total],
      selPct: [num("sel-pct"), (100 * A(-8192, -32)) / total],
      overlap: [num("overlap"), A(-256, -32)],
      absDark: [num("abs-dark"), A(-8192, -256)],
      note1: [num("note1"), A(500, 1000)],
      note2: [num("note2"), A(-8000, -7000)],
      n: data.n, N: ORC.N,
    };
  });
  expect(got.n).toBe(got.N);
  for (const [k, pair] of Object.entries(got)) {
    if (k === "n" || k === "N") continue;
    expect(Math.abs(pair[0] - pair[1]), k).toBeLessThan(0.11);
  }
  // the absolute dark is the dark less the overlap, as the writing says
  expect(Math.abs(got.absDark[0] - (got.sel[0] - got.overlap[0]))).toBeLessThan(0.11);
});

test("the mean leaves every 0 out, as the owner said, has no jumps, and is worked out at every whole BD from −8192 to 8192", async ({ page }) => {
  await page.goto(PAGE);
  const got = await page.evaluate(() => {
    const flat = (x) => new Float32Array(ORC.N).fill(x);
    const plain = ORC.meanOf([flat(10), flat(20), flat(30), flat(40), flat(0)]);
    // a note that begins half way, beside one that runs the whole way
    const half = new Float32Array(ORC.N);
    for (let i = 0; i < ORC.N; i++) half[i] = i < 280 ? 0 : Math.min(60, (i - 280) * 0.8);
    const m = ORC.meanOf([flat(40), half]);
    let jump = 0;
    for (let i = 1; i < ORC.N; i++) jump = Math.max(jump, Math.abs(m[i] - m[i - 1]));
    const every = ORC.meanEvery([flat(10), flat(20), flat(30), flat(40), flat(0)]);
    // the page's every-BD mean of De Profundis' six notes is the tool's
    const data = JSON.parse(document.getElementById("orc-examples").textContent);
    const dp = ORC.meanEvery(data.layers.map((l) => Float32Array.from(l.y)));
    const off = Math.max(...data.meanCheck.map(([bd, v]) => Math.abs(dp[bd + 8192] - v)));
    return { first: plain[0], mid: plain[280], last: plain[ORC.N - 1], length: m.length, jump,
      everyLength: every.length, everyAt: [every[0], every[8192], every[16384], every[12345]], off };
  });
  expect(got.everyLength).toBe(16385);
  for (const v of got.everyAt) expect(v).toBeCloseTo(25, 3);
  expect(got.off, "the tool and the page work the mean out alike").toBeLessThan(0.02);
  // 10, 20, 30, 40 and 0 average to (10 + 20 + 30 + 40) / 4
  expect(got.first).toBeCloseTo(25, 4);
  expect(got.mid).toBeCloseTo(25, 4);
  expect(got.last).toBeCloseTo(25, 4);
  expect(got.length).toBe(561);
  // without the softening, the mean would fall from 40 to 20 in one step
  expect(got.jump).toBeLessThan(2.5);
});

test("the Olfactory Response Curve explains whatever is pointed at; the first graph does not; the three rulers say their numbers", async ({ page }) => {
  await page.goto(PAGE);
  // Diagram 1 has no hover any more (the owner, 2026-12-12)
  const first = page.locator(".orc-figure").first();
  expect(await first.locator(".orc-hot, .orc-hint, .orc-explain").count()).toBe(0);
  // Diagram 14 (13 until 2026-12-15) does
  const orc = page.locator(".orc-figure").nth(13);
  const say = orc.locator(".orc-explain");
  await expect(say).toBeHidden();
  const xAxis = orc.locator(".orc-hot").first();
  await xAxis.scrollIntoViewIfNeeded();
  await xAxis.hover();
  await expect(say).toBeVisible();
  await expect(say).toContainText("Bright Dark units");
  await expect(xAxis).toHaveClass(/is-on/);
  await orc.locator(".orc-hot").nth(1).focus();
  await expect(say).toContainText("Arbitrary Intensity");
  const blank = await page.$$eval(".orc-hot", (all) => all.filter((g) => !g.getAttribute("data-explain")).length);
  expect(blank).toBe(0);
  // Diagram 11 (10 until 2026-12-15): every point says its number
  const rulers = page.locator(".orc-figure").nth(10);
  const nodes = rulers.locator(".orc-node");
  expect(await nodes.count()).toBe(3 * 29);
  const node = nodes.nth(2);
  await node.scrollIntoViewIfNeeded();
  await node.hover();
  const tip = rulers.locator(".orc-node-tip");
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText(await node.getAttribute("data-value"));
  await expect(rulers.locator("text", { hasText: "LOGARITHMIC REPRESENTATION" })).toHaveCount(1);
  await expect(rulers.locator("text", { hasText: "A VISUALLY APPEALING INTERMEDIATE" })).toHaveCount(1);
});

test("no word in a diagram stands on another", async ({ page }) => {
  await page.goto(PAGE);
  const over = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll(".orc-figure svg").forEach((svg, k) => {
      const ts = [...svg.querySelectorAll("text")].map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() })).filter((o) => o.r.width);
      for (let i = 0; i < ts.length; i++) for (let j = i + 1; j < ts.length; j++) {
        const a = ts[i].r, c = ts[j].r;
        if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1)
          out.push("Diagram " + (k + 1) + ": " + ts[i].t + " / " + ts[j].t);
      }
    });
    return out;
  });
  expect(over).toEqual([]);
});

/* THE COLOUR TEMPLATES ARE GONE (2026-12-15 — "remove the colour thing from
   the top right. Keep it on steel"): no chooser, no other set of colours,
   and an address or a choice remembered from the trial changes nothing. */
test("no colour templates: the page is Steel, whatever the address or the browser remembers", async ({ page }) => {
  await page.addInitScript(() => { try { localStorage.setItem("orc-palette", "dusk"); } catch (e) { /* private */ } });
  await page.goto(PAGE + "?palette=slate");
  await expect(page.locator(".orc-palette")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.hasAttribute("data-palette"))).toBe(false);
  expect(await page.evaluate(() => typeof window.OrcPalette)).toBe("undefined");
  // Steel's dark, its deep indigo.
  expect(await page.evaluate(() => getComputedStyle(document.body).getPropertyValue("--orc-dark").trim())).toBe("#5b67b8");
  expect(fs.readFileSync(path.join(ROOT, "style.css"), "utf8"), "no other set of colours").not.toMatch(/data-palette=/);
});

test("the pure tone: dragged along the pitch, moved by the keys, and played", async ({ page }) => {
  await page.goto(PAGE);
  const svg = page.locator("svg.orc-drag");
  await svg.scrollIntoViewIfNeeded();
  const f = () => svg.evaluate((e) => e._orc.f);
  expect(Math.round(await f())).toBe(440);
  const b = await svg.boundingBox();
  await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.4);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.85, b.y + b.height * 0.4, { steps: 6 });
  await page.mouse.up();
  const high = await f();
  expect(high).toBeGreaterThan(2000);
  await expect(page.locator(".orc-drag-read")).toContainText("kHz");
  await svg.focus();
  await page.keyboard.press("ArrowLeft");
  expect((await f()) / high).toBeCloseTo(Math.pow(2, -1 / 12), 3);
  const button = page.locator(".orc-tone");
  await expect(button).toBeVisible();
  await button.click();
  expect(await svg.evaluate((e) => e._orc.playing)).toBe(true);
  await button.click();
  expect(await svg.evaluate((e) => e._orc.playing)).toBe(false);
});

test("the frequency response curves play their sounds, gently, two bands together too", async ({ page }) => {
  await page.goto(PAGE);
  // 5000 Hz at x and 2x, then 600 and 6000 Hz; no 80 or 60 Hz left
  for (const spec of ["soft:5000:0.5", "soft:5000:0.71", "soft:600,6000", "pad:500:2000"])
    await expect(page.locator('.spec-play[data-play="' + spec + '"]')).toHaveCount(1);
  expect(await page.locator('.spec-play[data-play^="pass:"], .spec-play[data-play^="tones:80"]').count(), "no filtered noise").toBe(0);
  const together = page.locator('.spec-play[data-play="pad:330:1200+pad:600:2200"]');
  await together.scrollIntoViewIfNeeded();
  await together.click();
  expect(await page.evaluate(() => window.Spectrum.playing())).toBe("pad:330:1200+pad:600:2200");
  await expect.poll(() => page.evaluate(() => window.Spectrum.traced())).toBeGreaterThan(100);
  await together.click();
  expect(await page.evaluate(() => window.Spectrum.playing())).toBe(null);
});

test("the appendix: the Paint curves and the notes, small, opened bigger", async ({ page }) => {
  const errors = collectPageErrors(page);
  await page.goto(PAGE);
  expect(await page.locator('.orc-appendix[data-set="paint"] .orc-shot').count()).toBe(8);
  expect(await page.locator('.orc-appendix[data-set="notes"] .orc-shot').count()).toBe(4);
  const shots = await page.$$eval(".orc-shot", (all) => all.map((a) => ({
    big: decodeURIComponent(a.getAttribute("href")), small: decodeURIComponent(a.querySelector("img").getAttribute("src")),
    alt: a.querySelector("img").alt, lazy: a.querySelector("img").getAttribute("loading"),
  })));
  for (const s of shots) {
    expect(s.alt.length).toBeGreaterThan(10);
    expect(s.lazy).toBe("lazy");
    for (const f of [s.big, s.small]) expect(fs.existsSync(path.join(ROOT, "works", f)), f).toBe(true);
  }
  await expect(page.locator("text=Originally drawn curves on paint")).toBeVisible();
  const first = page.locator(".orc-shot").first();
  await first.scrollIntoViewIfNeeded();
  await first.click();
  const viewer = page.locator(".orc-viewer");
  await expect(viewer).toBeVisible();
  await expect(viewer.locator("figcaption")).toContainText("1 / 8");
  await page.keyboard.press("ArrowRight");
  await expect(viewer.locator("figcaption")).toContainText("2 / 8");
  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  expect(page.url(), "and nothing was navigated to").toContain("theory-04.html");
  expect(errors).toEqual([]);
});

test("the windows on the body are kept out of the Menu's dimming", () => {
  const css = fs.readFileSync(path.join(ROOT, "style.css"), "utf8");
  for (const cls of ["orc-viewer", "orc-window"]) {
    expect(css).toMatch(new RegExp("body > \\*:not\\(\\.menu-trigger\\)[^{]*:not\\(\\." + cls + "\\)"));
    expect(css).toMatch(new RegExp("body\\.menu-open > \\*:not\\(\\.menu-trigger\\)[^{]*:not\\(\\." + cls + "\\)"));
  }
});

test("the calculator stands in the same page, its three sections each explained", async ({ page }) => {
  await page.goto(PAGE);
  await page.locator("#calc-enter").scrollIntoViewIfNeeded();
  await page.locator("#calc-enter").click();
  await expect(page.locator("#calculator")).toBeVisible();
  await expect(page.locator(".essay-body")).toBeHidden();
  expect(page.url()).toContain("theory-04.html#calculator");
  const tabs = page.locator(".orc-mode-tab");
  await expect(tabs).toHaveCount(3);
  await expect(tabs.nth(0)).toContainText("Default");
  await expect(tabs.nth(1)).toContainText("Area under the Curve");
  await expect(tabs.nth(2)).toContainText("Mean-Curve");
  await tabs.nth(1).hover();
  await expect(page.locator(".orc-say")).toContainText("dark, bright and intermediate");
  await page.locator(".calc-back").click();
  await expect(page.locator(".essay-body")).toBeVisible();
});

test("1 · Default: drawn by hand, one height for every point, drawn over, erased, and a note pinned with its bleed", async ({ page }) => {
  await openCalc(page);
  const sec = page.locator('.orc-section[data-mode="draw"]');
  const canvas = sec.locator("canvas.orc-canvas");
  await expect(canvas).toHaveCSS("touch-action", "none");
  await drawHill(page, canvas);
  const sum = () => page.evaluate(() => Array.from(OrcCalc.section("draw").g.ys).reduce((a, v) => a + v, 0));
  const first = await sum();
  expect(first).toBeGreaterThan(1000);
  // drawn over, lower: the same stretch is written over, not added to
  await drawHill(page, canvas, 0.08, 0.92, 0.2);
  const second = await sum();
  expect(second).toBeLessThan(first * 0.6);
  // erased in the middle
  await sec.locator('.orc-tool[data-tool="erase"]').click();
  await drawHill(page, canvas, 0.45, 0.55, 0.3);
  const mid = await page.evaluate(() => OrcCalc.section("draw").g.ys[280]);
  expect(mid).toBe(0);
  // a note, named, with its bleed
  await sec.locator('.orc-tool[data-tool="pin"]').click();
  const b = await canvas.boundingBox();
  await page.mouse.click(b.x + b.width * 0.3, b.y + b.height * 0.5);
  await page.keyboard.type("Vanilla");
  const card = sec.locator(".orc-pin-card").first();
  await expect(card.locator(".orc-pin-name")).toHaveValue("Vanilla");
  const at = await card.locator(".orc-pin-at").textContent();
  expect(at).not.toContain(" to ");
  await card.locator('input[type="range"]').fill("60");
  await expect(card.locator(".orc-pin-at")).toContainText(" to ");
  const pin = await page.evaluate(() => OrcCalc.section("draw").g.pins[0]);
  expect(pin.name).toBe("Vanilla");
  expect(pin.bd).toBeLessThan(0);
  expect(pin.bleed).toBe(60);
  // start over
  await sec.locator('.orc-tool:has-text("Start over")').click();
  expect(await sum()).toBe(0);
  expect(await page.evaluate(() => OrcCalc.section("draw").g.pins.length)).toBe(0);
});

test("going to another section and back loses nothing", async ({ page }) => {
  await openCalc(page);
  await drawHill(page, page.locator('.orc-section[data-mode="draw"] canvas.orc-canvas'));
  const before = await page.evaluate(() => Array.from(OrcCalc.section("draw").g.ys).join(","));
  await page.locator('.orc-mode-tab[data-mode="area"]').click();
  await drawHill(page, page.locator('.orc-section[data-mode="area"] canvas.orc-canvas'), 0.1, 0.5);
  await page.locator('.orc-mode-tab[data-mode="mean"]').click();
  // the six layers of De Profundis are no button any more (2026-12-14);
  // the hook stays for the tests
  expect(await page.locator(".orc-example").count()).toBe(0);
  await page.evaluate(() => OrcCalc.loadExample());
  await page.locator('.orc-mode-tab[data-mode="draw"]').click();
  expect(await page.evaluate(() => Array.from(OrcCalc.section("draw").g.ys).join(","))).toBe(before);
  await page.locator('.orc-mode-tab[data-mode="area"]').click();
  expect(await page.evaluate(() => Array.from(OrcCalc.section("area").g.ys).some((v) => v > 1))).toBe(true);
  await page.locator('.orc-mode-tab[data-mode="mean"]').click();
  expect(await page.evaluate(() => OrcCalc.stack().length)).toBe(6);
});

test("a curve saved and opened again is the same curve, and a table opens too", async ({ page }) => {
  await openCalc(page);
  const sec = page.locator('.orc-section[data-mode="draw"]');
  await sec.locator(".orc-title").fill("My perfume");
  await drawHill(page, sec.locator("canvas.orc-canvas"));
  const [download] = await Promise.all([page.waitForEvent("download"), sec.locator('.orc-tool:has-text("Export .orc.json")').click()]);
  expect(download.suggestedFilename()).toBe("my-perfume.orc.json");
  const text = fs.readFileSync(await download.path(), "utf8");
  const file = JSON.parse(text);
  expect(file.type).toBe("olfactory-response-curve");
  expect(file.label).toBe("My perfume");
  const same = await page.evaluate((t) => {
    const r = OrcCalc.read(t, "x.orc.json");
    const a = OrcCalc.section("draw").g.ys;
    return r.curves[0].ys.every((v, i) => Math.abs(v - a[i]) < 0.02);
  }, text);
  expect(same).toBe(true);
  const [csv] = await Promise.all([page.waitForEvent("download"), sec.locator('.orc-tool:has-text(".csv")').click()]);
  const rows = fs.readFileSync(await csv.path(), "utf8").trim().split("\n");
  expect(rows[0]).toBe("BD,Intensity %");
  expect(rows.length).toBe(562);
  const table = await page.evaluate(() => OrcCalc.read("BD,Intensity %\n-8192,0\n0,50\n8192,0\n", "t.csv"));
  expect(table.curves[0].ys[280]).toBeCloseTo(50, 1);
  const bad = await page.evaluate(() => OrcCalc.read("{nonsense", "x.json"));
  expect(bad.error).toBeTruthy();
});

test("2 · Area under the Curve: the eight areas add up, each shades itself, and a ratio outside its region is refused", async ({ page }) => {
  await openCalc(page);
  await page.locator('.orc-mode-tab[data-mode="area"]').click();
  const sec = page.locator('.orc-section[data-mode="area"]');
  await drawHill(page, sec.locator("canvas.orc-canvas"));
  const area = (k) => sec.locator('.orc-region-row[data-key="' + k + '"] .orc-a').textContent().then(parseFloat);
  const dark = await area("total-dark"), absDark = await area("abs-dark"), dm = await area("dark-mid");
  expect(Math.abs(dark - (absDark + dm))).toBeLessThan(0.15);
  const mid = await area("total-mid"), absMid = await area("abs-mid"), bm = await area("bright-mid");
  expect(Math.abs(mid - (dm + absMid + bm))).toBeLessThan(0.2);
  await sec.locator('.orc-region-row[data-key="abs-bright"]').click();
  expect(await page.evaluate(() => OrcCalc.section("area").g.shades)).toEqual([{ a: 256, b: 8192, strong: true }]);
  await sec.locator(".orc-from").fill("500");
  await sec.locator(".orc-to").fill("1000");
  await expect(sec.locator(".orc-custom-out")).toContainText("of the whole");
  await sec.locator(".orc-ratio-of").selectOption("total-dark");
  await expect(sec.locator(".orc-ratio-out")).toContainText("cannot be worked out");
  await expect(sec.locator(".orc-ratio-out")).toHaveClass(/is-bad/);
  await sec.locator(".orc-ratio-of").selectOption("abs-bright");
  await expect(sec.locator(".orc-ratio-out")).toContainText("Of absolute bright");
});

test("no scientific calculator; the maths is a dropdown; the tools above the graph at the left, the files below it at the right", async ({ page }) => {
  await openCalc(page);
  await page.locator('.orc-mode-tab[data-mode="area"]').click();
  expect(await page.locator(".orc-sci-key, .orc-sci-in").count()).toBe(0);
  await expect(page.locator(".orc-calc")).not.toContainText("Just in case");
  const maths = page.locator("details.orc-maths");
  await expect(maths).toHaveCount(1);
  expect(await maths.evaluate((d) => d.open)).toBe(false);
  await maths.locator("summary").click();
  expect(await maths.evaluate((d) => d.open)).toBe(true);
  await expect(maths).toContainText("16,385");
  // the drawing tools above the graph, Draw at the left end; import and
  // export below it (2026-12-14), .png at the right end
  await page.locator('.orc-mode-tab[data-mode="draw"]').click();
  const sec = page.locator('.orc-section[data-mode="draw"]');
  const bar = sec.locator(".orc-tools:not(.orc-files)");
  const files = sec.locator(".orc-tools.orc-files");
  const graph = await sec.locator("canvas.orc-canvas").boundingBox();
  const bb = await bar.boundingBox();
  const first = await bar.locator(".orc-tool").first().boundingBox();
  await expect(bar.locator(".orc-tool").first()).toHaveText(/draw/i);
  expect(first.x - bb.x).toBeLessThan(2);
  expect(bb.y + bb.height).toBeLessThan(graph.y);
  const fb = await files.boundingBox();
  const last = await files.locator(".orc-tool").last().boundingBox();
  await expect(files.locator(".orc-tool").last()).toHaveText(/png/i);
  expect(fb.y).toBeGreaterThan(graph.y + graph.height);
  expect(fb.x + fb.width - (last.x + last.width)).toBeLessThan(2);
  await expect(files.locator(".orc-tool").first()).toHaveText(/import/i);
});

test("3 · Mean-Curve: layers drawn and labelled, kept in a stack, pulled out, averaged, taken apart in depth, and measured", async ({ page }) => {
  const errors = collectPageErrors(page);
  await openCalc(page);
  await page.locator('.orc-mode-tab[data-mode="mean"]').click();
  const sec = page.locator('.orc-section[data-mode="mean"]');
  await expect(page.locator(".orc-stack")).toBeHidden();
  await sec.locator(".orc-add").click();
  await drawHill(page, sec.locator(".orc-editor canvas.orc-canvas"), 0.1, 0.5);
  await sec.locator(".orc-layer-name").fill("Myrrh");
  await sec.locator(".orc-new").click();
  expect(await page.evaluate(() => OrcCalc.stack().map((l) => l.label))).toEqual(["Myrrh"]);
  await expect(sec.locator(".orc-layer-name")).toHaveValue("");
  await drawHill(page, sec.locator(".orc-editor canvas.orc-canvas"), 0.4, 0.9);
  await sec.locator(".orc-layer-name").fill("Bergamot");
  await sec.locator(".orc-done").click();
  await expect(sec.locator(".orc-editor")).toBeHidden();
  await expect(sec.locator(".orc-add")).toBeVisible();
  // the stack of papers, at the right
  const stack = page.locator(".orc-stack");
  await expect(stack).toBeVisible();
  await expect(stack.locator(".orc-paper")).toHaveCount(2);
  // pointed at, the pile fans out; then the first paper is pulled out
  await stack.locator(".orc-stack-list").hover();
  await page.waitForTimeout(600);
  await stack.locator(".orc-paper").first().click();
  const win = page.locator(".orc-window");
  await expect(win).toBeVisible();
  await expect(win.locator(".orc-window-name")).toHaveText("Myrrh");
  // dragged by its bar
  await page.waitForTimeout(400);
  const left0 = await win.evaluate((e) => e.offsetLeft);
  const bar = await win.locator(".orc-window-bar").boundingBox();
  await page.mouse.move(bar.x + 60, bar.y + 10);
  await page.mouse.down();
  await page.mouse.move(bar.x + 160, bar.y + 70, { steps: 5 });
  await page.mouse.up();
  expect((await win.evaluate((e) => e.offsetLeft)) - left0).toBe(100);
  // edited from it
  await win.locator(".orc-window-edit").click();
  await expect(win).toHaveCount(0);
  await expect(sec.locator(".orc-layer-name")).toHaveValue("Myrrh");
  await sec.locator(".orc-done").click();
  expect(await page.evaluate(() => OrcCalc.stack().length)).toBe(2);
  // the mean
  await sec.locator(".orc-generate").click();
  await expect(sec.locator(".orc-mean-out")).toBeVisible();
  const same = await page.evaluate(() => {
    const m = OrcCalc.section("mean").mean;
    const want = ORC.meanOf(OrcCalc.stack().map((l) => l.ys));
    return m.every((v, i) => Math.abs(v - want[i]) < 1e-6);
  });
  expect(same).toBe(true);
  // taken apart in depth, and scrolled through
  await sec.locator(".orc-explode").click();
  const depth = sec.locator(".orc-depth-canvas");
  await expect(depth).toBeVisible();
  expect(await page.evaluate(() => OrcCalc.section("mean").depth.count)).toBe(2);
  // the rail on its right: a mark for every layer, the one in front lit
  const rail = sec.locator(".orc-depth-rail");
  await expect(rail).toBeVisible();
  await expect(rail.locator(".orc-depth-mark")).toHaveCount(2);
  await expect(rail.locator(".orc-depth-mark.is-front")).toHaveText("Myrrh");
  const rb = await rail.boundingBox(), cb = await depth.boundingBox();
  expect(rb.x, "the rail stands on the right").toBeGreaterThan(cb.x + cb.width - 2);
  // a scroll goes on a layer, and settles on it
  await depth.hover();
  await page.mouse.wheel(0, 160);
  await expect.poll(() => page.evaluate(() => OrcCalc.section("mean").depth.at)).toBe(1);
  await expect(rail.locator(".orc-depth-mark.is-front")).toHaveText("Bergamot");
  // and the rail goes back to one pressed
  await rail.locator(".orc-depth-mark").first().click();
  await expect.poll(() => page.evaluate(() => OrcCalc.section("mean").depth.at)).toBe(0);
  // drawn the whole way, and its maths said where it is pointed at
  expect(await page.evaluate(() => OrcCalc.section("mean").mean.length)).toBe(561);
  await sec.locator(".orc-generate").hover();
  await expect(page.locator(".orc-say")).toContainText("every whole BD");
  await expect(page.locator(".orc-maths")).toContainText("The mean curve");
  // and measured
  await sec.locator(".orc-reveal").click();
  await expect(sec.locator(".orc-mean-areas .orc-region-row")).toHaveCount(8);
  await expect(sec.locator(".orc-mean-areas .orc-areas-whole")).toContainText("square units");
  // saved, all the layers and the mean
  const [download] = await Promise.all([page.waitForEvent("download"), sec.locator(".orc-io-out").click()]);
  const file = JSON.parse(fs.readFileSync(await download.path(), "utf8"));
  expect(file.type).toBe("olfactory-response-curves");
  expect(file.layers.map((l) => l.label)).toEqual(["Myrrh", "Bergamot"]);
  expect(file.mean.length).toBe(561);
  // and the mean at every whole BD
  expect(file.meanEveryBD.from).toBe(-8192);
  expect(file.meanEveryBD.ai.length).toBe(16385);
  // the stack goes with the section
  await page.locator('.orc-mode-tab[data-mode="draw"]').click();
  await expect(stack).toBeHidden();
  expect(errors).toEqual([]);
});

test("many layers: their names in depth never touch, and the area maths opens and closes on a movement", async ({ page }) => {
  // 2026-12-14 — "make sure the names of the notes dont blend together when
  // there is many of them"; "add an animation to when you click 'Reveal area
  // under the curve math' and its opposite"
  const errors = collectPageErrors(page);
  await openCalc(page);
  await page.locator('.orc-mode-tab[data-mode="mean"]').click();
  const sec = page.locator('.orc-section[data-mode="mean"]');
  // the two ways on are equally weighted, side by side
  const add = await sec.locator(".orc-add").boundingBox();
  const gen = await sec.locator(".orc-generate").boundingBox();
  expect(Math.abs(add.width - gen.width)).toBeLessThan(2);
  expect(Math.abs(add.height - gen.height)).toBeLessThan(2);
  await page.evaluate(() => {
    OrcCalc.loadExample();
    for (let k = 1; k <= 8; k++) {
      const ys = new Float32Array(561);
      for (let j = 0; j < 561; j++) ys[j] = 70 * Math.exp(-Math.pow((j - 40 - k * 55) / 30, 2));
      OrcCalc.addLayer("Layer " + k, ys);
    }
  });
  expect(await page.evaluate(() => OrcCalc.stack().length)).toBe(14);
  await sec.locator(".orc-generate").click();
  await sec.locator(".orc-explode").click();
  await expect(sec.locator(".orc-depth-canvas")).toBeVisible();
  await page.waitForTimeout(1600);
  const boxes = await page.evaluate(() => OrcCalc.section("mean").depth.nameBoxes);
  expect(boxes.length).toBeGreaterThan(2);
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], c = boxes[j];
    expect(a.l < c.r && a.r > c.l && a.t < c.b && a.b > c.t, "two names in depth touch").toBe(false);
  }
  // the rail still names every one of them
  await expect(sec.locator(".orc-depth-rail .orc-depth-mark")).toHaveCount(14);
  await sec.locator(".orc-explode").click();
  // the area maths: opened on a movement, and closed on one
  const box = sec.locator(".orc-reveal-box");
  await sec.locator(".orc-reveal").click();
  await expect(box).toHaveClass(/is-open/);
  expect(await box.evaluate((e) => getComputedStyle(e).transitionDuration)).not.toBe("0s");
  await expect(sec.locator(".orc-mean-areas .orc-region-row")).toHaveCount(8);
  await sec.locator(".orc-reveal").click();
  await expect(box).not.toHaveClass(/is-open/);
  await expect(sec.locator(".orc-reveal")).toHaveAttribute("aria-expanded", "false");
  expect(errors).toEqual([]);
});

test("with motion turned off it all still works", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await serveDependenciesLocally(page);
  const errors = collectPageErrors(page);
  await openCalc(page);
  await page.locator('.orc-mode-tab[data-mode="mean"]').click();
  await page.evaluate(() => OrcCalc.loadExample());
  await page.locator(".orc-generate").click();
  await page.locator(".orc-explode").click();
  await expect(page.locator(".orc-depth-canvas")).toBeVisible();
  expect(errors).toEqual([]);
  await context.close();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the page is not wider than the phone, and the calculator draws under a finger", async ({ page }) => {
    await page.goto(PAGE);
    const wide = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide).toBeLessThanOrEqual(391);
    await page.goto(PAGE + "#calculator");
    await expect(page.locator("#calculator")).toBeVisible();
    const canvas = page.locator('.orc-section[data-mode="draw"] canvas.orc-canvas');
    await canvas.evaluate((e) => e.scrollIntoView({ block: "center" }));
    const b = await canvas.boundingBox();
    await canvas.dispatchEvent("pointerdown", { pointerId: 2, pointerType: "touch", clientX: b.x + b.width * 0.3, clientY: b.y + b.height * 0.5, isPrimary: true, button: 0 });
    await canvas.dispatchEvent("pointermove", { pointerId: 2, pointerType: "touch", clientX: b.x + b.width * 0.7, clientY: b.y + b.height * 0.4, isPrimary: true });
    await canvas.dispatchEvent("pointerup", { pointerId: 2, pointerType: "touch", isPrimary: true });
    expect(await page.evaluate(() => Array.from(OrcCalc.section("draw").g.ys).filter((v) => v > 0).length)).toBeGreaterThan(50);
    const wide2 = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(wide2).toBeLessThanOrEqual(391);
  });
});
