// ============================================================
// THE JUNGLE'S SHAPES — Prin Lomros (houses/prin-lomros.html)
//
// Writes lomros-shapes.js: every shape the page's jungle is made of, as
// particles. The owner, 2026-12-09: "use image.js and other particle
// engines you can find. work with particles, and if there will be
// particles make them morph." Each shape is DRAWN AND PROCESSED AS AN IMAGE
// with image-js — polygons and lines painted, then blurred, its edges found
// (Sobel, Canny), thresholded — and the particles are sampled off what the
// processing leaves: more of them where the image is brighter, never two
// closer than a spacing of their own. So bark is its fissures and plates,
// mud its wet rims and its grain, a leaf its outline and veins.
//
// THE MORPHS are pairs with the same number of particles, particle n of the
// one becoming particle n of the other: a bud and the flower it opens into,
// a butterfly's wings folded and open, a mushroom shut and spread. The page
// morphs them under the hand.
//
// Run by hand, never by the site:   node tools/prin-lomros/jungle.mjs
// (image-js is in package.json, with the tests' dependencies: npm install.)
// Then python3 tools/versions.py. `--preview DIR` also writes a picture of
// every shape there, to look at.
//
// TILES (bark, mud, water) repeat: the bark down a trunk, the mud and the
// water along the floor,
// so their noise wraps round at their ends and the seam is not seen.
// ============================================================
import * as ij from "image-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = path.join(ROOT, "lomros-shapes.js");
const previewAt = process.argv.indexOf("--preview");
const PREVIEW = previewAt > 0 ? process.argv[previewAt + 1] : null;

// ------------------------------------------------------------
// A seeded random, so the file is the same every time it is made.
let seed = 20261209;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
const between = (a, b) => a + (b - a) * rnd();

// VALUE NOISE that wraps round every `px` lattice cells across and `py`
// down (0 for no wrapping), and its sum over octaves.
function lattice(nx, ny) {
  const v = new Float32Array(nx * ny);
  for (let i = 0; i < v.length; i++) v[i] = rnd();
  return v;
}
function noiseField(w, h, cellsX, cellsY, octaves, wrapX, wrapY) {
  const out = new Float32Array(w * h);
  let amp = 1, total = 0;
  for (let o = 0; o < octaves; o++) {
    const cx = cellsX << o, cy = cellsY << o;
    const lat = lattice(cx + 1, cy + 1);
    const at = (i, j) => {
      const ii = wrapX ? ((i % cx) + cx) % cx : Math.min(i, cx);
      const jj = wrapY ? ((j % cy) + cy) % cy : Math.min(j, cy);
      return lat[jj * (cx + 1) + ii];
    };
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * cy, j = Math.floor(fy), ty = fy - j, sy = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < w; x++) {
        const fx = (x / w) * cx, i = Math.floor(fx), tx = fx - i, sx = tx * tx * (3 - 2 * tx);
        const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1), d = at(i + 1, j + 1);
        out[y * w + x] += amp * (a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy);
      }
    }
    total += amp;
    amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

// An image-js grey image out of a field of 0..1, and back.
function toImage(field, w, h) {
  const img = new ij.Image(w, h, { colorModel: "GREY" });
  for (let i = 0; i < w * h; i++) img.setValueByIndex(i, 0, Math.max(0, Math.min(255, Math.round(field[i] * 255))));
  return img;
}
function fieldOf(img) {
  const f = new Float32Array(img.width * img.height);
  for (let i = 0; i < f.length; i++) f[i] = img.getValueByIndex(i, 0) / 255;
  return f;
}
function maskField(mask) {
  const f = new Float32Array(mask.width * mask.height);
  for (let i = 0; i < f.length; i++) f[i] = mask.getBitByIndex(i) ? 1 : 0;
  return f;
}
const P = (x, y) => ({ column: Math.round(x), row: Math.round(y) });
const blank = (w, h) => new ij.Image(w, h, { colorModel: "GREY" });

// SAMPLING: `n` points from a field of weights, more where it is brighter,
// never nearer each other than `space` px (a grid keeps the test quick). A
// point carries its weight, 1 to 9, as how strongly it is drawn.
function sample(field, w, h, n, space, opts = {}) {
  const wrapX = !!opts.wrapX, wrapY = !!opts.wrapY;
  let most = 0;
  for (let i = 0; i < field.length; i++) if (field[i] > most) most = field[i];
  if (most <= 0) return [];
  const cell = Math.max(1, space);
  const gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
  const grid = new Map();
  const pts = [];
  let tries = 0;
  const near = (x, y) => {
    const gx = Math.floor(x / cell), gy = Math.floor(y / cell);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      let ix = gx + dx, iy = gy + dy;
      if (wrapX) ix = (ix + gw) % gw;
      if (wrapY) iy = (iy + gh) % gh;
      const list = grid.get(iy * gw + ix);
      if (!list) continue;
      for (const p of list) {
        let ddx = Math.abs(p[0] - x), ddy = Math.abs(p[1] - y);
        if (wrapX) ddx = Math.min(ddx, w - ddx);
        if (wrapY) ddy = Math.min(ddy, h - ddy);
        if (ddx * ddx + ddy * ddy < space * space) return true;
      }
    }
    return false;
  };
  while (pts.length < n && tries < n * 400) {
    tries++;
    const x = rnd() * w, y = rnd() * h;
    const v = field[Math.min(h - 1, Math.floor(y)) * w + Math.min(w - 1, Math.floor(x))] / most;
    if (rnd() > Math.pow(v, opts.sharp || 1)) continue;
    if (near(x, y)) continue;
    const p = [x, y, Math.max(1, Math.min(9, Math.round(1 + v * 8)))];
    pts.push(p);
    const key = Math.floor(y / cell) * gw + Math.floor(x / cell);
    if (!grid.has(key)) grid.set(key, []);
    grid.get(key).push(p);
  }
  return pts;
}

// Points along drawn lines (for veins, a web): evenly, with a weight.
function along(a, b, every, weight) {
  const out = [];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n = Math.max(1, Math.round(d / every));
  for (let i = 0; i <= n; i++) out.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, weight]);
  return out;
}

// Into the file's units: the longest side 1000 (tiles their own scale),
// about an origin, as a flat list of integers x, y, weight.
function pack(pts, ox, oy, scale) {
  const flat = [];
  pts.forEach((p) => flat.push(Math.round((p[0] - ox) * scale), Math.round((p[1] - oy) * scale), p[2]));
  return flat;
}

const previews = [];
function preview(name, pts, w, h, extra) {
  if (!PREVIEW) return;
  const img = blank(Math.ceil(w), Math.ceil(h));
  pts.forEach((p) => {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    if (x >= 0 && y >= 0 && x < img.width && y < img.height) img.setValue(x, y, 0, 60 + p[2] * 21);
  });
  if (extra) extra.forEach((p) => {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    if (x >= 0 && y >= 0 && x < img.width && y < img.height) img.setValue(x, y, 0, 255);
  });
  previews.push([name, img]);
}

// ------------------------------------------------------------
// BARK — a tile of a trunk, 160 × 640, wrapping down. Its plates are the
// noise stretched down the trunk and warped; its fissures are where the
// Sobel edges of the blurred plates are strongest and the plates lowest; its
// sides are drawn in, and the light falls across it from the left.
function bark() {
  const W = 160, H = 640;
  const plates = noiseField(W, H, 9, 3, 4, false, true);
  const warp = noiseField(W, H, 3, 2, 2, false, true);
  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const wx = Math.min(W - 1, Math.max(0, Math.round(x + (warp[y * W + x] - 0.5) * 34)));
    field[y * W + x] = plates[y * W + wx];
  }
  const img = toImage(field, W, H).gaussianBlur({ sigma: 1.4 });
  const edges = fieldOf(img.derivativeFilter({ filter: "sobel" }));
  const soft = fieldOf(img);
  const weight = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / (W - 1);
    const round = Math.sin(Math.PI * u);                       // the trunk's curve
    const light = 0.45 + 0.55 * Math.max(0, Math.cos((u - 0.32) * 2.4));
    const side = Math.exp(-Math.pow(Math.min(u, 1 - u) / 0.035, 2));   // its outline
    const fissure = Math.pow(1 - soft[y * W + x], 2.2);
    weight[y * W + x] = (0.8 * edges[y * W + x] + 0.6 * fissure) * light * (0.45 + 0.55 * round) + side * 0.5;
  }
  const pts = sample(weight, W, H, 1150, 3.1, { wrapY: true, sharp: 1.4 });
  preview("bark", pts, W, H);
  return { w: 1000, h: 4000, pts: pack(pts, 0, 0, 1000 / W) };
}

// MUD — a tile of the floor, 640 × 160, wrapping across. Its top edge a
// wavy bank; puddles thresholded out of the noise (image-js threshold) with
// their rims found by Canny, wet and catching the light (weight 9); the
// rest a grain, thicker towards the bank.
function mud() {
  const W = 640, H = 160;
  const n = noiseField(W, H, 8, 2, 4, true, false);
  const bank = noiseField(W, 1, 6, 1, 3, true, false);
  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) field[y * W + x] = n[y * W + x];
  const img = toImage(field, W, H);
  const pools = img.gaussianBlur({ sigma: 2.2 }).threshold({ threshold: 0.6 });
  const rim = img.gaussianBlur({ sigma: 2.2 }).cannyEdgeDetector({ lowThreshold: 0.03, highThreshold: 0.07 });
  const grain = noiseField(W, H, 60, 15, 2, true, false);
  const weight = new Float32Array(W * H);
  const wet = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const top = 18 + bank[x] * 36;
    if (y < top) continue;
    const depth = Math.min(1, (y - top) / 26);
    const i = y * W + x;
    const inPool = pools.getBitByIndex(i);
    weight[i] = inPool ? 0.06 : (0.25 + 0.75 * grain[i]) * (1.1 - depth * 0.55) + (y - top < 3 ? 0.9 : 0);
    if (rim.getBitByIndex(i) && inPool === 0) wet[i] = 1;
    if (rim.getBitByIndex(i)) wet[i] = 1;
  }
  const body = sample(weight, W, H, 760, 3.4, { wrapX: true, sharp: 1.3 }).map((p) => [p[0], p[1], Math.min(7, p[2])]);
  const rims = sample(wet, W, H, 210, 3.2, { wrapX: true }).map((p) => [p[0], p[1], 9]);
  const pts = body.concat(rims);
  preview("mud", pts, W, H);
  return { w: 4000, h: 1000, pts: pack(pts, 0, 0, 1000 / H) };
}

// A ROOT — drawn as discs along branching paths, thinning as they go (image
// -js drawCircle), blurred, its outline found by Canny, and sampled on the
// outline and sparsely inside. It starts at the left middle and runs right.
function root() {
  const W = 512, H = 256;
  const img = blank(W, H);
  const paths = [];
  const grow = (x, y, ang, thick, len, depth) => {
    let px = x, py = y;
    const pts = [];
    for (let s = 0; s < len; s += 3) {
      ang += between(-0.09, 0.09) + Math.sin(s * 0.03 + depth) * 0.02;
      px += Math.cos(ang) * 3; py += Math.sin(ang) * 3;
      const t = thick * (1 - s / len * 0.75);
      pts.push([px, py, t]);
      if (depth < 3 && rnd() < 0.022 && s > 20) grow(px, py, ang + between(0.4, 0.9) * (rnd() < 0.5 ? -1 : 1), t * 0.62, len * 0.5, depth + 1);
    }
    paths.push(pts);
  };
  grow(4, H * 0.42, 0.08, 15, 470, 0);
  paths.forEach((p) => p.forEach(([x, y, t]) => {
    if (x > 0 && x < W && y > 0 && y < H) img.drawCircle(P(x, y), Math.max(1, Math.round(t)), { fillColor: [255], strokeColor: [255], out: img });
  }));
  const blurred = img.gaussianBlur({ sigma: 1.2 });
  const outline = maskField(blurred.cannyEdgeDetector({ lowThreshold: 0.05, highThreshold: 0.12 }));
  const inside = fieldOf(blurred);
  const out = sample(outline, W, H, 330, 3, {}).map((p) => [p[0], p[1], 7]);
  const fill = sample(inside, W, H, 170, 5.5, { sharp: 3 }).map((p) => [p[0], p[1], 3]);
  const pts = out.concat(fill);
  preview("root", pts, W, H);
  return { pts: pack(pts, 0, H * 0.42, 1000 / W) };
}

// A LEAF — a filled outline (drawPolygon), its edge by Canny, a midrib and
// side veins drawn as lines. Its base at the origin, its tip at +1000.
function leafShape(wide, veins, count) {
  const W = 256, H = 128;
  const img = blank(W, H);
  const poly = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24;
    poly.push(P(10 + u * 236, H / 2 - Math.pow(Math.sin(Math.PI * u), 0.85) * wide * (1 - u * 0.3)));
  }
  for (let i = 24; i >= 0; i--) {
    const u = i / 24;
    poly.push(P(10 + u * 236, H / 2 + Math.pow(Math.sin(Math.PI * u), 0.85) * wide * (1 - u * 0.3)));
  }
  img.drawPolygon(poly, { fillColor: [255], strokeColor: [255], out: img });
  const edge = maskField(img.gaussianBlur({ sigma: 1 }).cannyEdgeDetector({ lowThreshold: 0.05, highThreshold: 0.12 }));
  const outline = sample(edge, W, H, Math.round(count * 0.62), 6).map((p) => [p[0], p[1], 7]);
  let vein = along([10, H / 2], [246, H / 2], 11, 6);
  for (let v = 1; v <= veins; v++) {
    const u = v / (veins + 1);
    const x = 10 + u * 236;
    const reach = Math.sin(Math.PI * u) * wide * 0.75;
    vein = vein.concat(along([x, H / 2], [x + 28, H / 2 - reach], 10, 4), along([x, H / 2], [x + 28, H / 2 + reach], 10, 4));
  }
  const pts = outline.concat(vein);
  return { pts, W, H };
}

// A FERN'S FROND — a curving stem and its leaflets, each a narrow polygon,
// longest in the middle of the frond; the mask sampled inside and along the
// stem. Its base at the origin, its tip towards +1000.
function fern() {
  const W = 512, H = 256;
  const img = blank(W, H);
  const stem = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    stem.push([16 + u * 470, 210 - Math.pow(u, 1.6) * 150]);
  }
  for (let i = 3; i < 39; i += 1) {
    const u = i / 40;
    const [x, y] = stem[i];
    const [nx, ny] = stem[i + 1];
    const ang = Math.atan2(ny - y, nx - x);
    const len = 58 * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.08 + 0.04)), 0.7);
    for (const side of [-1, 1]) {
      const a = ang + side * (1.05 - u * 0.3);
      const tipX = x + Math.cos(a) * len, tipY = y + Math.sin(a) * len + len * 0.12;
      const wa = a + side * Math.PI / 2;
      const wd = Math.max(2, len * 0.13);
      img.drawPolygon([P(x, y), P(x + Math.cos(a) * len * 0.5 + Math.cos(wa) * wd, y + Math.sin(a) * len * 0.5 + Math.sin(wa) * wd),
        P(tipX, tipY), P(x + Math.cos(a) * len * 0.5 - Math.cos(wa) * wd, y + Math.sin(a) * len * 0.5 - Math.sin(wa) * wd)],
      { fillColor: [210], strokeColor: [255], out: img });
    }
  }
  const field = fieldOf(img.gaussianBlur({ sigma: 0.8 }));
  const fill = sample(field, W, H, 300, 3.6, { sharp: 1.2 }).map((p) => [p[0], p[1], Math.max(3, p[2] - 2)]);
  let line = [];
  for (let i = 0; i < stem.length - 1; i++) line = line.concat(along(stem[i], stem[i + 1], 6, 7).slice(0, -1));
  const pts = fill.concat(line);
  preview("fern", pts, W, H);
  return { pts: pack(pts, 16, 210, 1000 / 470) };
}

// MOSS hanging — strands as noisy lines of discs from the top, blurred and
// thresholded, sampled by brightness. Hung from the middle of its top.
function moss() {
  const W = 192, H = 512;
  const img = blank(W, H);
  for (let s = 0; s < 11; s++) {
    let x = between(30, W - 30), y = 2;
    const len = between(0.35, 0.95) * H;
    const drift = between(-0.25, 0.25);
    for (let t = 0; t < len; t += 2) {
      x += drift * 0.5 + between(-0.9, 0.9);
      y += 2;
      const r = Math.max(1, Math.round(3.4 * (1 - t / len)));
      img.drawCircle(P(x, y), r, { fillColor: [200 + Math.round(55 * (1 - t / len))], strokeColor: [255], out: img });
      if (rnd() < 0.07) {
        let bx = x, by = y;
        const ba = (rnd() < 0.5 ? -1 : 1) * between(0.3, 0.8);
        for (let k = 0; k < between(8, 26); k++) { bx += Math.sin(ba) * 1.6; by += Math.cos(ba) * 1.6; img.drawCircle(P(bx, by), 1, { fillColor: [180], strokeColor: [180], out: img }); }
      }
    }
  }
  const field = fieldOf(img.gaussianBlur({ sigma: 1.6 }));
  const pts = sample(field, W, H, 240, 3.2, { sharp: 1.6 });
  preview("moss", pts, W, H);
  return { pts: pack(pts, W / 2, 0, 1000 / H) };
}

// A WEB — spokes out from a centre to its frame and a spiral round it,
// drawn as lines and sampled along them. Centred on the origin.
function web() {
  const W = 320, H = 320, cx = 150, cy = 160;
  const pts = [];
  const spokes = 13;
  const ends = [];
  for (let s = 0; s < spokes; s++) {
    const a = (s / spokes) * Math.PI * 2 + between(-0.08, 0.08);
    const r = between(118, 150);
    ends.push([a, r]);
    along([cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r], 11, 5).forEach((p) => pts.push(p));
  }
  for (let turn = 0; turn < 11; turn++) {
    for (let s = 0; s < spokes; s++) {
      const [a1, r1] = ends[s], [a2, r2] = ends[(s + 1) % spokes];
      const k1 = 0.16 + turn * 0.075 + s / spokes * 0.075, k2 = 0.16 + turn * 0.075 + (s + 1) / spokes * 0.075;
      if (k2 > 0.97) continue;
      along([cx + Math.cos(a1) * r1 * k1, cy + Math.sin(a1) * r1 * k1], [cx + Math.cos(a2) * r2 * k2, cy + Math.sin(a2) * r2 * k2], 13, 3)
        .slice(0, -1).forEach((p) => pts.push(p));
    }
  }
  preview("web", pts, W, H);
  return { pts: pack(pts, cx, cy, 1000 / 300) };
}

// ------------------------------------------------------------
// THE MORPHS. Two shapes sampled to the same count and paired, particle by
// particle, so the one becomes the other: each half put in order round its
// own middle (by angle), so a petal folds into the bud beside it rather than
// crossing it.
function byAngle(pts, cx, cy) {
  return pts.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
}
function exactly(pts, n) {
  if (pts.length === n) return pts;
  if (pts.length > n) return pts.slice(0, n);
  const out = pts.slice();
  while (out.length < n) out.push(pts[out.length % pts.length]);
  return out;
}
function shapeOf(draw, W, H, n, space, outlineShare) {
  const img = blank(W, H);
  draw(img);
  const blurred = img.gaussianBlur({ sigma: 0.9 });
  const edge = maskField(blurred.cannyEdgeDetector({ lowThreshold: 0.05, highThreshold: 0.12 }));
  const fill = fieldOf(blurred);
  const a = sample(edge, W, H, Math.round(n * outlineShare), space).map((p) => [p[0], p[1], 8]);
  const b = sample(fill, W, H, n - a.length, space * 1.3, { sharp: 2 }).map((p) => [p[0], p[1], 4]);
  return exactly(a.concat(b), n);
}
function polyOf(cx, cy, rx, ry, rot, steps, warp) {
  const out = [];
  for (let i = 0; i < steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const k = warp ? warp(t) : 1;
    const x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k;
    out.push(P(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)));
  }
  return out;
}

// A FLOWER, a bud opening into five petals round a heart (Strangers').
function flower() {
  const W = 256, H = 256, cx = 128, cy = 128, N = 140;
  const open = shapeOf((img) => {
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2 - Math.PI / 2;
      img.drawPolygon(polyOf(cx + Math.cos(a) * 52, cy + Math.sin(a) * 52, 54, 34, a, 28, (t) => 1 - 0.18 * Math.pow(Math.cos(t), 8)),
        { fillColor: [150], strokeColor: [255], out: img });
    }
    img.drawCircle(P(cx, cy), 16, { fillColor: [255], strokeColor: [255], out: img });
  }, W, H, N, 4.6, 0.66);
  const bud = shapeOf((img) => {
    img.drawPolygon(polyOf(cx, cy + 34, 22, 56, 0, 28, (t) => (Math.sin(t) < 0 ? 1 - 0.5 * Math.pow(-Math.sin(t), 3) : 1)),
      { fillColor: [150], strokeColor: [255], out: img });
    img.drawPolygon([P(cx - 22, cy + 70), P(cx, cy + 108), P(cx + 22, cy + 70)], { fillColor: [210], strokeColor: [255], out: img });
  }, W, H, N, 4.2, 0.62);
  const a = byAngle(bud, cx, cy + 40), b = byAngle(open, cx, cy);
  preview("flower-bud", a, W, H); preview("flower-open", b, W, H);
  return { from: pack(a, cx, cy, 1000 / 220), to: pack(b, cx, cy, 1000 / 220) };
}

// A BUTTERFLY, its wings folded up over its back and spread open.
function butterfly() {
  const W = 256, H = 256, cx = 128, cy = 132, N = 104;
  const wings = (img, fold) => {
    for (const side of [-1, 1]) {
      if (fold) {
        img.drawPolygon(polyOf(cx + side * 6, cy - 46, 15, 46, side * 0.08, 24), { fillColor: [150], strokeColor: [255], out: img });
      } else {
        img.drawPolygon(polyOf(cx + side * 50, cy - 26, 50, 36, side * -0.5, 26), { fillColor: [150], strokeColor: [255], out: img });
        img.drawPolygon(polyOf(cx + side * 36, cy + 28, 32, 28, side * 0.55, 22), { fillColor: [130], strokeColor: [255], out: img });
      }
    }
    img.drawPolygon(polyOf(cx, cy, 4, 34, 0, 14), { fillColor: [255], strokeColor: [255], out: img });
  };
  const open = shapeOf((img) => wings(img, false), W, H, N, 5, 0.66);
  const shut = shapeOf((img) => wings(img, true), W, H, N, 3.4, 0.6);
  const halves = (pts) => {
    const l = byAngle(pts.filter((p) => p[0] < cx), cx, cy), r = byAngle(pts.filter((p) => p[0] >= cx), cx, cy);
    return [l, r];
  };
  const [ol, or] = halves(open), [sl, sr] = halves(shut);
  const a = exactly(sl, ol.length).concat(exactly(sr, or.length));
  const b = ol.concat(or);
  preview("butterfly-shut", a, W, H); preview("butterfly-open", b, W, H);
  return { from: pack(a, cx, cy, 1000 / 210), to: pack(b, cx, cy, 1000 / 210) };
}

// A MUSHROOM, a button shut against its stem and a cap spread with gills.
function mushroom() {
  const W = 256, H = 256, cx = 128, base = 220, N = 120;
  const cap = (img, open) => {
    if (open) {
      img.drawPolygon(polyOf(cx, base - 120, 92, 46, 0, 36, (t) => (Math.sin(t) > 0 ? 0.32 : 1)), { fillColor: [160], strokeColor: [255], out: img });
      for (let g = -6; g <= 6; g++) img.drawLine(P(cx + g * 6, base - 106), P(cx + g * 13, base - 112), { strokeColor: [255], out: img });
      img.drawPolygon([P(cx - 9, base - 104), P(cx + 9, base - 104), P(cx + 13, base), P(cx - 13, base)], { fillColor: [200], strokeColor: [255], out: img });
    } else {
      img.drawPolygon(polyOf(cx, base - 38, 30, 28, 0, 28, (t) => (Math.sin(t) > 0 ? 0.55 : 1)), { fillColor: [160], strokeColor: [255], out: img });
      img.drawPolygon([P(cx - 8, base - 26), P(cx + 8, base - 26), P(cx + 11, base), P(cx - 11, base)], { fillColor: [200], strokeColor: [255], out: img });
    }
  };
  const open = shapeOf((img) => cap(img, true), W, H, N, 4.6, 0.6);
  const shut = shapeOf((img) => cap(img, false), W, H, N, 2.6, 0.6);
  const a = byAngle(shut, cx, base - 30), b = byAngle(open, cx, base - 90);
  preview("mushroom-shut", a, W, H); preview("mushroom-open", b, W, H);
  return { from: pack(a, cx, base, 1000 / 200), to: pack(b, cx, base, 1000 / 200) };
}

// WATER — a tile of still water, 640 × 120, wrapping across: ripples as
// bands of a sine bent by noise, closer together towards the far side as a
// pool's are seen, their edges found by Canny (image-js); the near side
// brighter, where the light lies on it.
function water() {
  const W = 640, H = 120;
  const n = noiseField(W, H, 7, 2, 3, true, false);
  const field = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    let phase = 0;
    for (let yy = 0; yy < y; yy++) phase += 0.55 - 0.38 * (yy / H);   // nearer, wider apart
    for (let x = 0; x < W; x++) field[y * W + x] = 0.5 + 0.5 * Math.sin(phase + n[y * W + x] * 5.5);
  }
  const img = toImage(field, W, H).gaussianBlur({ sigma: 1.1 });
  const edges = maskField(img.cannyEdgeDetector({ lowThreshold: 0.04, highThreshold: 0.1 }));
  const weight = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) weight[y * W + x] = edges[y * W + x] * (0.35 + 0.65 * (y / H));
  const pts = sample(weight, W, H, 760, 3.4, { wrapX: true });
  preview("water", pts, W, H);
  return { w: 4000, h: 750, pts: pack(pts, 0, 0, 1000 / 160) };
}

// ------------------------------------------------------------
const leaf = leafShape(30, 5, 64);
const blade = leafShape(12, 0, 34);
preview("leaf", leaf.pts, leaf.W, leaf.H);
const SHAPES = {
  bark: bark(),
  mud: mud(),
  root: root(),
  leaf: { pts: pack(leaf.pts, 10, leaf.H / 2, 1000 / 236) },
  blade: { pts: pack(blade.pts, 10, blade.H / 2, 1000 / 236) },
  fern: fern(),
  moss: moss(),
  web: web(),
  flower: flower(),
  butterfly: butterfly(),
  mushroom: mushroom(),
  water: water(),
};

const head = `// ============================================================
// THE JUNGLE'S SHAPES — written by tools/prin-lomros/jungle.mjs, with
// image-js, NEVER BY HAND: run the tool again to change them.
//
// Each shape is particles: a flat list of whole numbers, x, y, weight (how
// strongly it is drawn, 1 to 9). Its longest side is 1000 (bark: 1000
// across a trunk and 4000 down it, wrapping; mud: 4000 along the floor and
// 1000 down, wrapping; water: 4000 along and 750 down, wrapping); a stamped
// shape stands about its origin. The
// morphs (flower, butterfly, mushroom) are pairs: \`from\` and \`to\`,
// the same number of particles, the nth of one becoming the nth of the
// other. Read by lomros.js.
// ============================================================
`;
const body = "window.LOMROS_SHAPES = {\n" + Object.entries(SHAPES).map(([k, v]) =>
  "  " + k + ": " + JSON.stringify(v) + ",").join("\n") + "\n};\n";
fs.writeFileSync(OUT, head + body);
let count = 0;
Object.values(SHAPES).forEach((v) => { ["pts", "from", "to"].forEach((k) => { if (v[k]) count += v[k].length / 3; }); });
console.log("wrote", path.relative(ROOT, OUT), (fs.statSync(OUT).size / 1024).toFixed(1) + " KB,", count, "particles");

if (PREVIEW) {
  fs.mkdirSync(PREVIEW, { recursive: true });
  for (const [name, img] of previews) ij.writeSync(path.join(PREVIEW, name + ".png"), img);
  console.log("previews in", PREVIEW);
}
