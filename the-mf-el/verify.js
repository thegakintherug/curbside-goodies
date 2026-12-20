// Reads the built font back and checks it: tables, checksums, character map, outlines, WOFF
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { GLYPHS } = require('./glyphs');
const D = __dirname;
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const ttf = fs.readFileSync(path.join(D, 'fonts', 'M4Segment-Regular.ttf'));
const woff = fs.readFileSync(path.join(D, 'fonts', 'M4Segment-Regular.woff'));
const sum32 = b => { let s = 0; const p = Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4)]); for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };

// table directory + checksums
const n = ttf.readUInt16BE(4), T = {};
for (let i = 0; i < n; i++) {
  const o = 12 + i * 16, tag = ttf.toString('latin1', o, o + 4), sum = ttf.readUInt32BE(o + 4), off = ttf.readUInt32BE(o + 8), len = ttf.readUInt32BE(o + 12);
  T[tag] = ttf.subarray(off, off + len);
  const data = Buffer.from(T[tag]); if (tag === 'head') data.writeUInt32BE(0, 8);
  if (sum32(data) !== sum) fail(`checksum ${tag}`);
}
for (const t of ['cmap', 'glyf', 'head', 'hhea', 'hmtx', 'loca', 'maxp', 'name', 'OS/2', 'post']) if (!T[t]) fail(`missing table ${t}`);
if (sum32(ttf) !== 0xB1B0AFBA) fail('whole-font checksum adjustment');
if (T.head.readUInt32BE(12) !== 0x5F0F3CF5) fail('head magic');

// character map: every glyph, and lowercase, maps to a real glyph
const numGlyphs = T.maxp.readUInt16BE(4), c = T.cmap, sub = c.readUInt32BE(8), segX2 = c.readUInt16BE(sub + 6), seg = segX2 / 2;
const lookup = cp => { for (let i = 0; i < seg; i++) { const end = c.readUInt16BE(sub + 14 + i * 2); if (cp <= end) { const start = c.readUInt16BE(sub + 16 + segX2 + i * 2); if (cp < start) return 0; return (cp + c.readInt16BE(sub + 16 + segX2 * 2 + i * 2) + 65536) % 65536; } } return 0; };
const chars = Object.keys(GLYPHS);
for (const ch of chars) { const g = lookup(ch.codePointAt(0)); if (!g || g >= numGlyphs) fail(`no glyph for ${JSON.stringify(ch)}`); }
for (let cp = 97; cp <= 122; cp++) if (lookup(cp) !== lookup(cp - 32)) fail(`lowercase ${String.fromCharCode(cp)}`);

// outlines: every non-space glyph has contours inside the advance and the cap height
const longLoca = T.head.readInt16BE(50) === 1, loca = i => longLoca ? T.loca.readUInt32BE(i * 4) : T.loca.readUInt16BE(i * 2) * 2;
const adv = T.hmtx.readUInt16BE(0);
for (const ch of chars) {
  const g = lookup(ch.codePointAt(0)), a = loca(g), b = loca(g + 1);
  if (ch === ' ') { if (a !== b) fail('space has an outline'); continue; }
  if (b <= a) { fail(`empty glyph ${ch}`); continue; }
  const gl = T.glyf.subarray(a, b), nc = gl.readInt16BE(0), [x0, y0, x1, y1] = [2, 4, 6, 8].map(o => gl.readInt16BE(o));
  if (nc <= 0) fail(`glyph ${ch} has ${nc} contours`);
  if (x0 < 0 || x1 > adv || y0 < 0 || y1 > 700) fail(`glyph ${ch} bbox ${[x0, y0, x1, y1]}`);
}
if (T.post.readUInt32BE(12) !== 1) fail('not marked monospaced');

// WOFF: same tables as the TTF
if (woff.toString('latin1', 0, 4) !== 'wOFF') fail('woff signature');
const wn = woff.readUInt16BE(12);
if (wn !== n) fail(`woff has ${wn} tables, ttf ${n}`);
for (let i = 0; i < wn; i++) {
  const o = 44 + i * 20, tag = woff.toString('latin1', o, o + 4), off = woff.readUInt32BE(o + 4), comp = woff.readUInt32BE(o + 8), orig = woff.readUInt32BE(o + 12);
  const raw = comp < orig ? zlib.inflateSync(woff.subarray(off, off + comp)) : woff.subarray(off, off + comp);
  if (!T[tag] || Buffer.compare(raw, T[tag]) !== 0) fail(`woff table ${tag} differs`);
}
// goodie.json: every file it lists exists, and it covers everything shown on index.html
const goodie = JSON.parse(fs.readFileSync(path.join(D, 'goodie.json'), 'utf8'));
for (const f of goodie.files) if (!fs.existsSync(path.join(D, f))) fail(`goodie.json lists missing ${f}`);
if (goodie.groups.flatMap(g => g.characters).length !== chars.filter(c => c !== ' ' && c !== '█').length) fail('goodie.json characters');
if (!process.exitCode) console.log('PASS', chars.length, 'glyphs,', numGlyphs, 'in font');
