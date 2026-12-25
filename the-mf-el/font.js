// Turns a glyph table into outlines, then into a TrueType font (and WOFF). No dependencies.
// Uses M4 Segment's glyphs unless given another table: third-rail-to-hell/ builds its font with this too.
const zlib = require('zlib');
const { GLYPHS } = require('./glyphs');
const { buildRegions, area } = require('./slices');

const UPM = 1000, CELL = 140, GAP = 7, CAP = 700, ADV = 600; // module 3x5 cells = 420 x 700, centered in the advance
const ASC = 800, DESC = 200, OX = (ADV - 3 * CELL) / 2;
const REGIONS = buildRegions();

// which slices a glyph lights
function parse(def) {
  const rows = def.m.split('/').map(r => r.trim().split(/\s+/));
  if (rows.length !== 5 || rows.some(r => r.length !== 3)) throw new Error(`bad glyph rows: ${def.m}`);
  return rows;
}
const inPoly = ([x, y], p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
function lit(def) {
  const rows = parse(def);
  return REGIONS.map(R => {
    const [x, y] = R.c, c = Math.min(2, Math.floor(x)), r = Math.min(4, Math.floor(y)), u = x - c, v = y - r, code = rows[r][c];
    if ((def.s || []).some(b => inPoly(R.c, b))) return true;
    if (code === '.') return false;
    if (code === 'F') return true;
    if (R.corner) return false; // only F lights the square corner bits
    if (code === 'O') return true;
    for (const k of code) {
      if (k === 'T' && v < u && v < 1 - u) return true;
      if (k === 'B' && v > u && v > 1 - u) return true;
      if (k === 'L' && u < v && u < 1 - v) return true;
      if (k === 'R' && u > v && u > 1 - v) return true;
      if (!'TRBL'.includes(k)) throw new Error(`unknown cell code ${code}`);
    }
    return false;
  });
}

// Each slice is drawn inside its cell, inset by half the gap. The dark line shows only between cells:
// cut edges are pushed out a hair so lit slices of one cell fuse with no seam.
function clipRect(poly, x0, y0, x1, y1) {
  const lx = (a, b, x) => [x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])], ly = (a, b, y) => [a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]), y];
  for (const [inside, cut] of [[p => p[0] >= x0, (a, b) => lx(a, b, x0)], [p => p[0] <= x1, (a, b) => lx(a, b, x1)], [p => p[1] >= y0, (a, b) => ly(a, b, y0)], [p => p[1] <= y1, (a, b) => ly(a, b, y1)]]) {
    const out = [];
    poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length]; if (inside(a)) { out.push(a); if (!inside(b)) out.push(cut(a, b)); } else if (inside(b)) out.push(cut(a, b)); });
    poly = out; if (!poly.length) break;
  }
  return poly;
}
function grow(poly, d) { // push every edge outward by d, beveling sharp corners
  const n = poly.length, sgn = area(poly) > 0 ? -1 : 1, out = [];
  const L = poly.map((a, i) => { const b = poly[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = sgn * -dy / l, ny = sgn * dx / l; return { a: [a[0] + nx * d, a[1] + ny * d], b: [b[0] + nx * d, b[1] + ny * d], u: [dx / l, dy / l] }; });
  L.forEach((l2, i) => {
    const l1 = L[(i - 1 + n) % n], den = l1.u[0] * l2.u[1] - l1.u[1] * l2.u[0];
    if (Math.abs(den) < 1e-6) { out.push(l2.a); return; }
    const t = ((l2.a[0] - l1.a[0]) * l2.u[1] - (l2.a[1] - l1.a[1]) * l2.u[0]) / den, m = [l1.a[0] + l1.u[0] * t, l1.a[1] + l1.u[1] * t];
    if (Math.hypot(m[0] - poly[i][0], m[1] - poly[i][1]) > 2.5 * d) out.push(l1.b, l2.a); else out.push(m);
  });
  return out;
}
function shape(R) {
  const x0 = Math.floor(R.c[0]), y0 = Math.floor(R.c[1]), h = GAP / 2 / CELL;
  return clipRect(grow(R.poly, 0.6 / CELL), x0 + h, y0 + h, x0 + 1 - h, y0 + 1 - h);
}
const SHAPES = REGIONS.map(shape);

// one glyph -> contours in font units (y up), each point [x, y, onCurve]
function outline(ch, table = GLYPHS) {
  const on = lit(table[ch]), out = [], h = GAP / 2 / CELL;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    const ids = REGIONS.map((R, i) => i).filter(i => Math.floor(REGIONS[i].c[0]) === c && Math.floor(REGIONS[i].c[1]) === r);
    const lits = ids.filter(i => on[i]);
    if (lits.length === ids.length) out.push([[c + h, r + h], [c + 1 - h, r + h], [c + 1 - h, r + 1 - h], [c + h, r + 1 - h]]); // whole cell: one square
    else if (ids.some(i => REGIONS[i].corner) && ids.every(i => on[i] !== REGIONS[i].corner)) out.push(roundCell(c, r, h)); // all but the corner
    else out.push(...lits.map(i => SHAPES[i]));
  }
  return out.map(p => clockwise(clean(p.map(([x, y]) => [Math.round(OX + x * CELL), Math.round(CAP - y * CELL), 1])))).filter(c => c.length >= 3);
}
function roundCell(c, r, h) { // a module corner cell: quarter disc around its inner corner
  const cx = c ? c + h : 1 - h, cy = r ? r + h : 1 - h, sx = c ? 1 : -1, sy = r ? 1 : -1, R = 1 - 2 * h, pts = [[cx, cy]];
  for (let k = 0; k <= 16; k++) { const a = k / 16 * Math.PI / 2; pts.push([cx + sx * R * Math.cos(a), cy + sy * R * Math.sin(a)]); }
  return pts;
}
function clean(c) { return c.filter((p, i) => { const q = c[(i + 1) % c.length]; return p[0] !== q[0] || p[1] !== q[1]; }); }
function clockwise(c) { return area(c) > 0 ? c.slice().reverse() : c; } // y-up: positive area = counter-clockwise

// SVG path for contours (y down)
function svgPath(contours, dx = 0, dy = 0, s = 1, digits = 2) {
  return contours.map(c => 'M' + c.map(p => `${+(dx + p[0] * s).toFixed(digits)} ${+(dy + (CAP - p[1]) * s).toFixed(digits)}`).join('L') + 'Z').join('');
}

// --- binary helpers ---
class W {
  constructor() { this.b = []; }
  u8(v) { this.b.push(v & 255); return this; }
  u16(v) { return this.u8(v >> 8).u8(v); }
  i16(v) { return this.u16(v < 0 ? v + 65536 : v); }
  u32(v) { return this.u16(v >>> 16).u16(v & 65535); }
  tag(s) { for (const ch of s) this.u8(ch.charCodeAt(0)); return this; }
  bytes(a) { for (const x of a) this.u8(x); return this; }
  buf() { return Buffer.from(this.b); }
}
const sum32 = buf => { let s = 0; const p = Buffer.concat([buf, Buffer.alloc((4 - buf.length % 4) % 4)]); for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };

// table: the glyphs. alts: second versions of some of them, { ch: def }, switched on by the ss01 and salt features.
function build({ family = 'M4 Segment', version = '1.000', table = GLYPHS, alts = {}, altsName = 'Alternates', xHeight = CAP } = {}) {
  // glyph order: .notdef, the table, then the alternates; lowercase letters with no glyph of their own share their capital
  const chars = Object.keys(table), altChars = Object.keys(alts);
  const glyphs = [{ name: '.notdef', contours: notdef() }, ...chars.map(ch => ({ ch, contours: outline(ch, table) })), ...altChars.map(ch => ({ altOf: ch, contours: outline(ch, alts) }))];
  const cmap = new Map();
  glyphs.forEach((g, i) => { if (g.ch) { const cp = g.ch.codePointAt(0); cmap.set(cp, i); if (/[A-Z]/.test(g.ch) && !table[g.ch.toLowerCase()]) cmap.set(cp + 32, i); } });
  cmap.set(0xA0, cmap.get(32)); // no-break space

  // glyf + loca
  const glyf = [], loca = [0];
  let xMin = 1e9, yMin = 1e9, xMax = -1e9, yMax = -1e9, maxPts = 0, maxCont = 0;
  for (const g of glyphs) {
    if (!g.contours.length) { g.bbox = [0, 0, 0, 0]; loca.push(loca.at(-1)); continue; }
    const pts = g.contours.flat();
    const bb = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
    g.bbox = bb; [xMin, yMin, xMax, yMax] = [Math.min(xMin, bb[0]), Math.min(yMin, bb[1]), Math.max(xMax, bb[2]), Math.max(yMax, bb[3])];
    maxPts = Math.max(maxPts, pts.length); maxCont = Math.max(maxCont, g.contours.length);
    const w = new W().i16(g.contours.length).i16(bb[0]).i16(bb[1]).i16(bb[2]).i16(bb[3]);
    let n = 0; for (const c of g.contours) { n += c.length; w.u16(n - 1); }
    w.u16(0); // no instructions
    for (const p of pts) w.u8(p[2] ? 1 : 0);
    let last = 0; for (const p of pts) { w.i16(p[0] - last); last = p[0]; }
    last = 0; for (const p of pts) { w.i16(p[1] - last); last = p[1]; }
    let b = w.buf(); b = Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]);
    glyf.push(b); loca.push(loca.at(-1) + b.length);
  }
  const N = glyphs.length;
  const tables = {};
  const date = 3849984000n; // 2026-01-01, seconds since 1904: fixed so builds are stable
  const longdt = w => w.u32(Number(date >> 32n)).u32(Number(date & 0xFFFFFFFFn));
  tables.head = longdt(longdt(new W().u32(0x00010000).u32(Math.round(parseFloat(version) * 65536)).u32(0).u32(0x5F0F3CF5).u16(0b1011).u16(UPM)))
    .i16(xMin).i16(yMin).i16(xMax).i16(yMax).u16(0).u16(8).i16(2).i16(1).i16(0).buf();
  tables.hhea = new W().u32(0x00010000).i16(ASC).i16(-DESC).i16(0).u16(ADV).i16(xMin).i16(Math.min(...glyphs.map(g => ADV - g.bbox[2])))
    .i16(xMax).i16(1).i16(0).i16(0).i16(0).i16(0).i16(0).i16(0).i16(0).u16(N).buf();
  tables.maxp = new W().u32(0x00010000).u16(N).u16(maxPts).u16(maxCont).u16(0).u16(0).u16(2).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).u16(0).buf();
  const cps = [...cmap.keys()].sort((a, b) => a - b);
  const os2 = new W().u16(4).i16(ADV).u16(400).u16(5).u16(0) // version, avg width, weight, width, fsType: installable
    .i16(650).i16(700).i16(0).i16(140).i16(650).i16(700).i16(0).i16(480).i16(70).i16(315) // sub/superscript, strikeout
    .i16(0).bytes([2, 11, 6, 9, 0, 0, 0, 0, 0, 0]) // family class, panose (monospaced)
    .u32(0b11).u32((1 << 5) | (1 << 13)).u32(0).u32(0) // Basic Latin, Latin-1, arrows, block elements
    .tag('CRBS').u16(0x40 | 0x80).u16(cps[0]).u16(Math.min(cps.at(-1), 0xFFFF))
    .i16(ASC).i16(-DESC).i16(0).u16(ASC).u16(DESC).u32(1).u32(0).i16(xHeight).i16(CAP).u16(0).u16(32).u16(1);
  tables['OS/2'] = os2.buf();
  const hmtx = new W(); for (const g of glyphs) hmtx.u16(ADV).i16(g.bbox[0]); tables.hmtx = hmtx.buf();
  tables.cmap = cmapTable(cmap, cps);
  tables.loca = (() => { const w = new W(); for (const o of loca) w.u32(o); return w.buf(); })();
  tables.glyf = Buffer.concat(glyf);
  const ps = family.replace(/\s/g, '') + '-Regular';
  tables.name = nameTable({
    0: 'Released into the public domain (CC0 1.0) via curbside-goodies.', 1: family, 2: 'Regular', 3: `${version};CRBS;${ps}`,
    4: `${family} Regular`, 5: `Version ${version}`, 6: ps, 11: 'https://github.com/thegakintherug/curbside-goodies',
    13: 'CC0 1.0 Universal. No rights reserved: use, change and share it freely, no credit needed.', 14: 'https://creativecommons.org/publicdomain/zero/1.0/',
    ...(altChars.length ? { 256: altsName } : {}),
  });
  if (altChars.length) tables.GSUB = gsubTable(altChars.map(ch => [chars.indexOf(ch) + 1, glyphs.findIndex(g => g.altOf === ch)]), 256);
  tables.post = new W().u32(0x00030000).u32(0).i16(-100).i16(50).u32(1).u32(0).u32(0).u32(0).u32(0).buf();

  const ttf = sfnt(tables);
  return { ttf, woff: woff(tables, ttf.length), glyphs, cmap };
}

function notdef() { // a hollow box
  const o = [[90, 0], [510, 0], [510, 700], [90, 700]], i = [[160, 70], [160, 630], [440, 630], [440, 70]];
  return [clockwise(o.map(p => [...p, 1])), i.map(p => [...p, 1])];
}

function cmapTable(cmap, cps) {
  const bmp = cps.filter(c => c <= 0xFFFF);
  const segs = bmp.map(c => [c, c, (cmap.get(c) - c + 65536) % 65536]).concat([[0xFFFF, 0xFFFF, 1]]);
  const n = segs.length, sr = 2 ** Math.floor(Math.log2(n)) * 2;
  const sub = new W().u16(4).u16(16 + n * 8).u16(0).u16(n * 2).u16(sr).u16(Math.log2(sr / 2)).u16(n * 2 - sr);
  segs.forEach(s => sub.u16(s[1])); sub.u16(0); segs.forEach(s => sub.u16(s[0])); segs.forEach(s => sub.u16(s[2])); segs.forEach(() => sub.u16(0));
  const body = sub.buf();
  return Buffer.concat([new W().u16(0).u16(2).u16(0).u16(3).u32(20).u16(3).u16(1).u32(20).buf(), body]);
}

// One lookup that swaps each glyph for its alternate, behind two features: ss01 (a named stylistic set) and salt.
function gsubTable(pairs, nameId) {
  pairs.sort((a, b) => a[0] - b[0]);
  const langSys = w => w.u16(4).u16(0).u16(0).u16(0xFFFF).u16(2).u16(0).u16(1); // both features, for every language
  const scripts = langSys(langSys(new W().u16(2).tag('DFLT').u16(14).tag('latn').u16(28))).buf();
  const features = new W().u16(2).tag('salt').u16(14).tag('ss01').u16(20)
    .u16(0).u16(1).u16(0)       // salt: lookup 0
    .u16(6).u16(1).u16(0)       // ss01: lookup 0, with a display name
    .u16(0).u16(nameId).buf();
  const n = pairs.length, sub = new W().u16(2).u16(6 + n * 2).u16(n);
  pairs.forEach(p => sub.u16(p[1]));
  sub.u16(1).u16(n); pairs.forEach(p => sub.u16(p[0])); // which glyphs it covers
  const lookups = Buffer.concat([new W().u16(1).u16(4).u16(1).u16(0).u16(1).u16(8).buf(), sub.buf()]);
  return Buffer.concat([new W().u32(0x00010000).u16(10).u16(10 + scripts.length).u16(10 + scripts.length + features.length).buf(), scripts, features, lookups]);
}

function nameTable(ids) {
  const recs = Object.entries(ids).map(([id, s]) => [+id, Buffer.from(s, 'utf16le').swap16()]);
  const head = new W().u16(0).u16(recs.length).u16(6 + recs.length * 12);
  let off = 0; for (const [id, b] of recs) { head.u16(3).u16(1).u16(0x409).u16(id).u16(b.length).u16(off); off += b.length; }
  return Buffer.concat([head.buf(), ...recs.map(r => r[1])]);
}

function sfnt(tables) {
  const tags = Object.keys(tables).sort(), n = tags.length, es = Math.floor(Math.log2(n)), sr = 2 ** es * 16;
  const dir = new W().u32(0x00010000).u16(n).u16(sr).u16(es).u16(n * 16 - sr);
  let off = 12 + n * 16, headOff = 0; const body = [];
  for (const t of tags) {
    const d = tables[t]; dir.tag(t.padEnd(4)).u32(sum32(d)).u32(off).u32(d.length);
    if (t === 'head') headOff = off;
    const pad = Buffer.concat([d, Buffer.alloc((4 - d.length % 4) % 4)]); body.push(pad); off += pad.length;
  }
  const font = Buffer.concat([dir.buf(), ...body]);
  font.writeUInt32BE((0xB1B0AFBA - sum32(font)) >>> 0, headOff + 8);
  tables.head = font.subarray(headOff, headOff + tables.head.length); // keep the adjusted head for WOFF
  return font;
}

function woff(tables, sfntSize) {
  const tags = Object.keys(tables).sort(), n = tags.length;
  const data = tags.map(t => { const raw = tables[t], z = zlib.deflateSync(raw, { level: 9 }); return { t, raw, z: z.length < raw.length ? z : raw }; });
  let off = 44 + n * 20; const dir = new W(), body = [];
  for (const d of data) {
    dir.tag(d.t.padEnd(4)).u32(off).u32(d.z.length).u32(d.raw.length).u32(sum32(d.raw));
    const pad = Buffer.concat([d.z, Buffer.alloc((4 - d.z.length % 4) % 4)]); body.push(pad); off += pad.length;
  }
  const head = new W().tag('wOFF').u32(0x00010000).u32(off).u16(n).u16(0).u32(sfntSize).u16(1).u16(0).u32(0).u32(0).u32(0).u32(0).u32(0).buf();
  return Buffer.concat([head, dir.buf(), ...body]);
}

module.exports = { build, outline, svgPath, CAP, ADV, UPM, ASC, DESC };
