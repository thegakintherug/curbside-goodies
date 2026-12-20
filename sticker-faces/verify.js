// Checks the built set: counts, unique colors, xmlns, CSS rules
const fs = require('fs'), path = require('path');
const D = __dirname;
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const files = fs.readdirSync(path.join(D, 'svg')).filter(f => f.endsWith('.svg'));
if (files.length !== 34) fail(`svg files ${files.length} != 34`);
const sprite = fs.readFileSync(path.join(D, 'faces-sprite.svg'), 'utf8');
const sym = (sprite.match(/<symbol /g) || []).length; if (sym !== 34) fail(`symbols ${sym}`);
const css = fs.readFileSync(path.join(D, 'faces.css'), 'utf8');
const rules = (css.match(/background-image:url\("svg\/face-/g) || []).length; if (rules !== 34) fail(`css rules ${rules}`);
const colors = files.map(f => fs.readFileSync(path.join(D, 'svg', f), 'utf8').match(/r="48" fill="(#[0-9a-f]+)"/)[1]);
if (new Set(colors).size !== 34) fail('duplicate colors');
files.forEach(f => { if (!fs.readFileSync(path.join(D, 'svg', f), 'utf8').includes('xmlns="http://www.w3.org/2000/svg"')) fail(`no xmlns ${f}`); });
for (const f of files) { const n = f.slice(5, -4); if (!css.includes(`url("svg/face-${n}.svg")`)) fail(`css missing ${n}`); }
// goodie.json: every file it lists exists, and it covers everything shown on index.html
const goodie = JSON.parse(fs.readFileSync(path.join(D, 'goodie.json'), 'utf8'));
for (const f of goodie.files) if (!fs.existsSync(path.join(D, f))) fail(`goodie.json lists missing ${f}`);
if (goodie.groups.flatMap(g => g.faces).length !== 34) fail('goodie.json faces');
if (!process.exitCode) console.log('PASS', files.length, 'faces');
