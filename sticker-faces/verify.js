// Checks the built set: counts, unique colors, xmlns. Optional arg: a source HTML whose FACE/COL table the core faces must match
const fs = require('fs'), path = require('path');
const D = __dirname, src = process.argv[2];
const fail = m => { console.error('FAIL', m); process.exitCode = 1; };
const files = fs.readdirSync(path.join(D, 'svg')).filter(f => f.endsWith('.svg'));
if (files.length !== 27) fail(`svg files ${files.length} != 27`);
const sprite = fs.readFileSync(path.join(D, 'faces-sprite.svg'), 'utf8');
const sym = (sprite.match(/<symbol /g) || []).length; if (sym !== 27) fail(`symbols ${sym}`);
const css = fs.readFileSync(path.join(D, 'faces.css'), 'utf8');
const rules = (css.match(/background-image:url\("svg\/face-/g) || []).length; if (rules !== 27) fail(`css rules ${rules}`);
const colors = files.map(f => fs.readFileSync(path.join(D, 'svg', f), 'utf8').match(/r="48" fill="(#[0-9a-f]+)"/)[1]);
if (new Set(colors).size !== 27) fail('duplicate colors');
files.forEach(f => { if (!fs.readFileSync(path.join(D, 'svg', f), 'utf8').includes('xmlns="http://www.w3.org/2000/svg"')) fail(`no xmlns ${f}`); });
for (const f of files) { const n = f.slice(5, -4); if (!css.includes(`url("svg/face-${n}.svg")`)) fail(`css missing ${n}`); }
if (src) { // core faces: compare against the source FACE table
  const html = fs.readFileSync(src, 'utf8');
  const code = html.slice(html.indexOf('const COL'), html.indexOf("document.getElementById('defs')"));
  const { FACE, COL } = new Function(code.replace(/^const DK[\s\S]*?(?=const S )/m, '') + '; return {FACE, COL};')();
  for (const k of Object.keys(FACE)) {
    const want = `<circle cx="50" cy="50" r="48" fill="${COL[k]}"/>${FACE[k]}`;
    const got = fs.readFileSync(path.join(D, 'svg', `face-${k}.svg`), 'utf8');
    if (!got.includes(want)) fail(`original ${k} differs`);
  }
  console.log(`originals checked: ${Object.keys(FACE).length}`);
}
if (!process.exitCode) console.log('PASS', files.length, 'faces');
