// Reads the built font back and checks it, then checks the letters, the alternates and goodie.json
const fs = require('fs'), path = require('path');
const { GLYPHS, ALTS } = require('./glyphs');
const { checkFont } = require('../the-mf-el/check-font');
const D = __dirname;
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const read = f => fs.readFileSync(path.join(D, f));
const chars = Object.keys(GLYPHS), low = [...'abcdefghijklmnopqrstuvwxyz'];
const { tables: T, lookup, numGlyphs } = checkFont({ ttf: read('fonts/ThirdRailtoHell-Regular.ttf'), woff: read('fonts/ThirdRailtoHell-Regular.woff'), chars, fail });

// every lowercase letter has its own shape and an alternate, and no two characters look the same
for (const c of low) { if (!GLYPHS[c] || lookup(c.codePointAt(0)) === lookup(c.codePointAt(0) - 32)) fail(`lowercase ${c}`); if (!ALTS[c]) fail(`no alternate ${c}`); }
const seen = new Map();
for (const [name, def] of [...Object.entries(GLYPHS), ...Object.entries(ALTS).map(([c, d]) => [`alternate ${c}`, d])]) {
  const key = JSON.stringify(def);
  if (seen.has(key)) fail(`${name} is drawn the same as ${seen.get(key)}`);
  seen.set(key, name);
}

// GSUB: both features lead to one lookup that swaps each lowercase letter for a glyph past the mapped ones
const G = T.GSUB;
if (!G) fail('missing table GSUB');
else {
  const f = G.readUInt16BE(6), tags = Array.from({ length: G.readUInt16BE(f) }, (_, i) => G.toString('latin1', f + 2 + i * 6, f + 6 + i * 6));
  if (tags.join() !== 'salt,ss01') fail(`features ${tags}`);
  const l = G.readUInt16BE(8), lk = l + G.readUInt16BE(l + 2), st = lk + G.readUInt16BE(lk + 6), n = G.readUInt16BE(st + 4), cov = st + G.readUInt16BE(st + 2);
  if (n !== low.length) fail(`${n} substitutions`);
  const swaps = new Map(Array.from({ length: n }, (_, i) => [G.readUInt16BE(cov + 4 + i * 2), G.readUInt16BE(st + 6 + i * 2)]));
  for (const c of low) { const to = swaps.get(lookup(c.codePointAt(0))); if (!(to > chars.length && to < numGlyphs)) fail(`alternate ${c} goes to ${to}`); }
}

// goodie.json: every file it lists exists, and it covers everything shown on index.html
const goodie = JSON.parse(read('goodie.json'));
for (const f of goodie.files) if (!fs.existsSync(path.join(D, f))) fail(`goodie.json lists missing ${f}`);
if (goodie.groups.flatMap(g => g.characters).length !== chars.length - 2) fail('goodie.json characters');
if (!process.exitCode) console.log('PASS', chars.length, 'glyphs,', numGlyphs, 'in font');
