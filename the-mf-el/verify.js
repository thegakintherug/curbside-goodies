// Reads the built font back and checks it: tables, checksums, character map, outlines, WOFF
const fs = require('fs'), path = require('path');
const { GLYPHS } = require('./glyphs');
const { checkFont } = require('./check-font');
const D = __dirname;
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const ttf = fs.readFileSync(path.join(D, 'fonts', 'M4Segment-Regular.ttf'));
const woff = fs.readFileSync(path.join(D, 'fonts', 'M4Segment-Regular.woff'));
const chars = Object.keys(GLYPHS);
const { lookup, numGlyphs } = checkFont({ ttf, woff, chars, fail });
for (let cp = 97; cp <= 122; cp++) if (lookup(cp) !== lookup(cp - 32)) fail(`lowercase ${String.fromCharCode(cp)}`);

// goodie.json: every file it lists exists, and it covers everything shown on index.html
const goodie = JSON.parse(fs.readFileSync(path.join(D, 'goodie.json'), 'utf8'));
for (const f of goodie.files) if (!fs.existsSync(path.join(D, f))) fail(`goodie.json lists missing ${f}`);
if (goodie.groups.flatMap(g => g.characters).length !== chars.filter(c => c !== ' ' && c !== '█').length) fail('goodie.json characters');
if (!process.exitCode) console.log('PASS', chars.length, 'glyphs,', numGlyphs, 'in font');
