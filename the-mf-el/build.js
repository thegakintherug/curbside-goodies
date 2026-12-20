// Builds M4 Segment: fonts/*.ttf + .woff, m4-segment.css, hero.svg, slice-map.svg, index.html, goodie.json, m4-segment.zip
const fs = require('fs');
const path = require('path');
const { build, outline, svgPath, ADV, CAP } = require('./font');
const { GLYPHS, NAMES, LOOK, status } = require('./glyphs');
const { buildRegions } = require('./slices');
const OUT = __dirname;
const LIT = '#f2d21b', OFF = '#2c3127', PANEL = '#1b1e17';

// --- fonts ---
const { ttf, woff } = build();
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'fonts', 'M4Segment-Regular.ttf'), ttf);
fs.writeFileSync(path.join(OUT, 'fonts', 'M4Segment-Regular.woff'), woff);

// --- css ---
fs.writeFileSync(path.join(OUT, 'm4-segment.css'), `/* M4 Segment: a font after the yellow segment signs on the Market-Frankford Line. CC0. */
@font-face {
  font-family: "M4 Segment";
  src: url("fonts/M4Segment-Regular.woff") format("woff"), url("fonts/M4Segment-Regular.ttf") format("truetype");
  font-display: swap;
}
.m4-segment { font-family: "M4 Segment", ui-monospace, monospace; }

/* A lit sign: put the text in .lit, and the same number of █ in .unlit to show the dark slices behind it. */
.m4-sign {
  display: inline-grid; font-family: "M4 Segment", ui-monospace, monospace; line-height: 1;
  background: ${PANEL}; color: ${LIT}; padding: .3em .45em .1em; border-radius: .18em; white-space: pre;
}
.m4-sign > * { grid-area: 1 / 1; }
.m4-sign .unlit { color: ${OFF}; }
`);

// --- drawing helpers (SVG from the font outlines) ---
// a sign line in SVG: the dark module and each lit glyph are symbols, placed with <use>
function signRows(lines, x, y0, s, rowGap) {
  const used = new Set(), uses = [];
  lines.forEach((text, r) => [...text].forEach((ch, i) => {
    const key = GLYPHS[ch] ? ch : GLYPHS[ch.toUpperCase()] ? ch.toUpperCase() : ' ', id = 'g' + key.codePointAt(0).toString(16);
    const tx = +(x + i * ADV * s).toFixed(1), ty = +(y0 + r * rowGap).toFixed(1);
    uses.push(`<use href="#m" x="${tx}" y="${ty}"/>`);
    if (key !== ' ') { used.add(key); uses.push(`<use href="#${id}" x="${tx}" y="${ty}"/>`); }
  }));
  const defs = `<symbol id="m" overflow="visible"><path d="${svgPath(outline('█'), 0, 0, s, 1)}" fill="${OFF}"/></symbol>` +
    [...used].map(k => `<symbol id="g${k.codePointAt(0).toString(16)}" overflow="visible"><path d="${svgPath(outline(k), 0, 0, s, 1)}" fill="${LIT}"/></symbol>`).join('');
  return { defs, body: uses.join('') };
}
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// --- hero.svg: two sign lines, centered on 18 modules like the car signs ---
const SIGN = 18;
function hero({ W = 1600, lines = ['ALL STOPS-FRANKFRD', 'NEXT: 13TH ST'], label = 'M4 Segment' } = {}) {
  const cols = Math.max(SIGN, ...lines.map(l => l.length)), s = (W - 160) / (cols * ADV), rowH = CAP * s, gap = rowH * 0.55;
  const H = Math.round(80 + lines.length * rowH + (lines.length - 1) * gap + 80);
  const { defs, body } = signRows(lines.map(l => l.padStart(l.length + Math.ceil((cols - l.length) / 2)).padEnd(cols)), 80, 80, s, rowH + gap);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${label}: ${lines.join(' / ')}</title>
<defs>${defs}</defs><rect width="${W}" height="${H}" rx="28" fill="${PANEL}"/>
${body}
</svg>\n`;
}
fs.writeFileSync(path.join(OUT, 'hero.svg'), hero());

// --- slice map: how the module is cut (for the catalog) ---
function sliceMap() {
  const s = 52, pad = 10, R = buildRegions();
  const poly = (p, fill, stroke) => `<path d="M${p.map(([x, y]) => `${(pad + x * s).toFixed(1)} ${(pad + y * s).toFixed(1)}`).join('L')}Z" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
  const quad = R.filter(r => r.quad === 'tl');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${3 * s + 2 * pad} ${5 * s + 2 * pad}" width="${3 * s + 2 * pad}" height="${5 * s + 2 * pad}" role="img"><title>The sign module's slices: one quadrant, mirrored four ways</title>
<rect width="100%" height="100%" rx="10" fill="${PANEL}"/>
${R.map(r => poly(r.poly, r.quad === 'tl' ? '#4a4720' : OFF, '#8f8a4a')).join('')}
<path d="M${pad + 1.5 * s} ${pad}V${pad + 5 * s}M${pad} ${pad + 2.5 * s}H${pad + 3 * s}" stroke="#9fd8ff" stroke-width="1.5" stroke-dasharray="5 4"/>
</svg>`;
}

fs.writeFileSync(path.join(OUT, 'slice-map.svg'), sliceMap() + '\n');

// --- index.html: the catalog ---
const chars = Object.keys(GLYPHS).filter(c => c !== ' ' && c !== '█');
const label = ch => /[A-Z0-9]/.test(ch) ? ch : NAMES[ch] || ch;
const STATUS = { seen: 'Confirmed', unseen: 'Not seen yet', look: 'Needs a look' };
const count = s => chars.filter(c => status(c) === s).length;
const card = ch => `<figure class="${status(ch)}"><span class="m4-sign big" aria-hidden="true"><span class="unlit">█</span><span class="lit">${esc(ch)}</span></span>
<figcaption><b>${esc(label(ch))}</b><code>U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}</code><span class="tag">${STATUS[status(ch)]}</span>${LOOK[ch] ? `<small>${esc(LOOK[ch])}</small>` : ''}</figcaption></figure>`;
const groups = { Letters: chars.filter(c => /[A-Z]/.test(c)), Digits: chars.filter(c => /[0-9]/.test(c)), Punctuation: chars.filter(c => !/[A-Z0-9]/.test(c)) };
fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>The MF El: M4 Segment font</title>
<meta name="claude:search" content="M4 Segment, a free CC0 display font modeled on the yellow segment destination signs inside Market-Frankford Line subway cars in Philadelphia. Each letter lights slices of a 3 by 5 cell module. The page has a live sign tester, the full character set and the slice map.">
<link rel="stylesheet" href="m4-segment.css">
<style>
body{margin:0;background:#f4f2ec;color:#1b1b1b;font:15px/1.45 "Segoe UI",system-ui,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:28px 22px 60px}
h1{margin:0 0 4px;font-size:30px} h2{margin:36px 0 12px;font-size:20px}
.sub{color:#6b6b6b;margin:0}
.hero{display:block;width:100%;height:auto;margin:18px 0 8px;border-radius:16px}
code{font:12px Consolas,monospace;background:#ece8de;padding:1px 5px;border-radius:5px}
nav{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;margin:0 0 22px}
nav span{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
a{color:#1b1b1b}
.btn{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid #1b1b1b;background:#fff;color:#1b1b1b;font:600 14px/1 inherit;font-family:inherit;text-decoration:none;cursor:pointer}
.btn.dark{background:#1b1b1b;color:#fff} .btn:hover{background:#1b1b1b;color:#fff}
:focus-visible{outline:3px solid #2f6fd0;outline-offset:2px}
.tester{background:#fff;border:1px solid #dedad0;border-radius:16px;padding:16px}
.tester label{display:block;font-weight:600;margin-bottom:6px}
.tester input[type=text]{width:100%;box-sizing:border-box;font:16px Consolas,monospace;padding:10px 12px;border:1.5px solid #1b1b1b;border-radius:10px;text-transform:uppercase}
.row{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin-top:10px;color:#4a4a4a}
.stage{overflow-x:auto;margin-top:14px;padding-bottom:4px}
#preview{font-size:64px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:12px}
figure{margin:0;background:#fff;border:1px solid #dedad0;border-radius:16px;padding:14px 10px;text-align:center}
.big{font-size:56px}
figcaption{display:grid;gap:4px;justify-items:center;margin-top:8px}
.wip{margin:0 0 22px;padding:12px 16px;background:#f2d21b;border:2px solid #1b1b1b;border-radius:12px}
.tag{font-size:12px;font-weight:600;padding:2px 9px;border-radius:999px;white-space:nowrap}
.seen .tag{background:#dcefdc;color:#1d5426} .unseen .tag{background:#e6e3da;color:#4a4a4a} .look .tag{background:#ffd9b0;color:#6b3200}
figure.unseen{border:2px dashed #a8a292;padding:13px 9px} figure.look{border:2px solid #d9700f;background:#fff8ef;padding:13px 9px}
figcaption small{font-size:12px;line-height:1.3;color:#6b3200}
.key{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.how{display:flex;flex-wrap:wrap;gap:22px;align-items:flex-start}
.how p{max-width:560px;margin:0 0 10px}
pre{background:#fff;border:1px solid #dedad0;border-radius:12px;padding:12px 14px;overflow:auto;font:13px Consolas,monospace}
footer{margin-top:48px;padding-top:18px;border-top:1px solid #dedad0;color:#6b6b6b;display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between}
</style></head><body><div class="wrap">
<nav><a href="../">← curbside-goodies</a><span><a class="btn" href="https://github.com/thegakintherug/curbside-goodies/tree/main/the-mf-el">GitHub</a><a class="btn dark" href="m4-segment.zip" download>Download font (.zip)</a></span></nav>
<p class="wip"><strong>Work in progress, incomplete.</strong> ${count('seen')} of ${chars.length} characters are confirmed against a real sign. The rest are best guesses and may change. <a href="#sure">See which ones</a></p>
<h1>The MF El</h1><p class="sub">M4 Segment, a free font after the yellow segment signs inside Market-Frankford Line cars. Every letter lights slices of one 3×5 module. The M4 display is 18 blocks.</p>
<img class="hero" src="hero.svg" alt="A dark sign panel reading ALL STOPS-FRANKFRD and NEXT: 13TH ST in yellow segment letters">

<h2>Try it</h2>
<div class="tester"><label for="t">Sign text</label><input id="t" type="text" value="ALL STOPS-FRANKFRD" maxlength="40" spellcheck="false" autocomplete="off">
<div class="row"><label><input id="u" type="checkbox" checked> Show unlit slices</label><label>Size <input id="z" type="range" min="24" max="120" value="64"></label></div>
<div class="stage"><span class="m4-sign" id="preview"><span class="unlit" aria-hidden="true"></span><span class="lit"></span></span></div></div>

<h2>Use</h2>
<pre>&lt;link rel="stylesheet" href="m4-segment.css"&gt;
&lt;p class="m4-segment"&gt;NEXT: 13TH ST&lt;/p&gt;                    &lt;!-- just the font --&gt;

&lt;span class="m4-sign"&gt;                          &lt;!-- a lit sign panel --&gt;
  &lt;span class="unlit" aria-hidden="true"&gt;█████████████&lt;/span&gt;  &lt;!-- one █ per character --&gt;
  &lt;span class="lit"&gt;NEXT: 13TH ST&lt;/span&gt;
&lt;/span&gt;</pre>
<p>Capitals only; lowercase types the same letters. The font is monospaced, so the <code>█</code> character (the whole module, every slice lit) lines up under any text and shows the dark slices like the real sign.</p>

<h2 id="sure">How sure are we?</h2>
<ul class="key">
<li class="seen"><span class="tag">${STATUS.seen}</span> ${count('seen')} characters match a real sign, from a photo or seen in person.</li>
<li class="unseen"><span class="tag">${STATUS.unseen}</span> ${count('unseen')} have not been seen on a sign, but follow plainly from confirmed ones.</li>
<li class="look"><span class="tag">${STATUS.look}</span> ${count('look')} are not confirmed and have a specific doubt, noted on the card.</li>
</ul>

${Object.entries(groups).map(([g, list]) => `<h2>${g}</h2><div class="grid">${list.map(card).join('\n')}</div>`).join('\n')}

<h2>How it's cut</h2>
<div class="how">${sliceMap()}
<div><p>Like a figure-8 display, the module is one quadrant (1.5 × 2.5 cells, tinted) mirrored left to right and top to bottom. Each cell is sliced by an X, which makes the slants and notches. Steeper cuts run edge to edge and shape the V, Z, 7 and slashes; a vertical cut down the center, top to bottom, ends the G's bar. No photo confirms the steep or center cuts yet. The outer corners are rounded.</p>
<p>A glyph is just a list of lit slices. To change the cuts or a letter, edit <code>slices.js</code> or <code>glyphs.js</code> and run <code>node build.js</code>.</p></div></div>

<footer><a href="../">← Back to curbside-goodies</a><span>Free to use, <a href="https://github.com/thegakintherug/curbside-goodies/blob/main/LICENSE">CC0</a>. No credit needed. Not affiliated with SEPTA.</span></footer>
</div>
<script>{const t=document.getElementById('t'),u=document.getElementById('u'),z=document.getElementById('z'),p=document.getElementById('preview'),un=p.querySelector('.unlit'),li=p.querySelector('.lit');
const draw=()=>{const s=t.value.toUpperCase()||' ';li.textContent=s;un.textContent='█'.repeat([...s].length);un.style.visibility=u.checked?'':'hidden';p.style.fontSize=z.value+'px'};
t.addEventListener('input',draw);u.addEventListener('change',draw);z.addEventListener('input',draw);draw();}</script>
</body></html>
`);

// --- m4-segment.zip (store-only, fixed date so builds are stable) ---
function zip(files) {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xFFFFFFFF; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const T = 0, D = ((2026 - 1980) << 9) | (1 << 5) | 1;
  const local = [], central = []; let off = 0;
  for (const [name, data] of files) {
    const nm = Buffer.from(name), c = crc(data), h = Buffer.alloc(30), ch = Buffer.alloc(46);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(T, 10); h.writeUInt16LE(D, 12);
    h.writeUInt32LE(c, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nm.length, 26);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(T, 12); ch.writeUInt16LE(D, 14);
    ch.writeUInt32LE(c, 16); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(off, 42);
    local.push(h, nm, data); central.push(ch, nm); off += 30 + nm.length + data.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(off, 16);
  return Buffer.concat([...local, cd, end]);
}
const zipList = ['README.md', 'm4-segment.css', 'hero.svg', 'fonts/M4Segment-Regular.ttf', 'fonts/M4Segment-Regular.woff'];
fs.writeFileSync(path.join(OUT, 'm4-segment.zip'), zip([
  ...zipList.map(f => ['m4-segment/' + f, fs.readFileSync(path.join(OUT, f))]),
  ['m4-segment/LICENSE', fs.readFileSync(path.join(OUT, '..', 'LICENSE'))],
]));

// --- goodie.json: the same page as data, for sites that show this goodie themselves ---
const HERO = hero().match(/viewBox="0 0 (\d+) (\d+)"/), MAP = sliceMap().match(/viewBox="0 0 (\d+) (\d+)"/);
fs.writeFileSync(path.join(OUT, 'goodie.json'), JSON.stringify({
  slug: 'the-mf-el',
  name: 'The MF El',
  summary: 'M4 Segment, a font after the Market-Frankford Line car signs: TTF, WOFF, and CSS for a lit sign panel.',
  intro: 'M4 Segment, a free font after the yellow segment signs inside Market-Frankford Line cars. Every letter lights slices of one 3×5 module. The M4 display is 18 blocks.',
  wip: `${count('seen')} of ${chars.length} characters are confirmed against a real sign. The rest are best guesses and may change.`,
  disclaimer: 'Not affiliated with SEPTA.',
  hero: { file: 'hero.svg', width: +HERO[1], height: +HERO[2], alt: 'A dark sign panel reading ALL STOPS-FRANKFRD and NEXT: 13TH ST in yellow segment letters' },
  zip: 'm4-segment.zip',
  usage: `<link rel="stylesheet" href="m4-segment.css">
<p class="m4-segment">NEXT: 13TH ST</p>                    <!-- just the font -->

<span class="m4-sign">                          <!-- a lit sign panel -->
  <span class="unlit" aria-hidden="true">█████████████</span>  <!-- one █ per character -->
  <span class="lit">NEXT: 13TH ST</span>
</span>`,
  usageNote: 'Capitals only; lowercase types the same letters. The font is monospaced, so the `█` character (the whole module, every slice lit) lines up under any text and shows the dark slices like the real sign.',
  files: ['hero.svg', 'm4-segment.zip', 'm4-segment.css', 'slice-map.svg', 'fonts/M4Segment-Regular.ttf', 'fonts/M4Segment-Regular.woff'],
  css: 'm4-segment.css',
  sample: 'ALL STOPS-FRANKFRD',
  groups: Object.entries(groups).map(([name, list]) => ({ name, characters: list.map(ch => ({ char: ch, label: label(ch), code: `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`, status: status(ch), ...(LOOK[ch] ? { note: LOOK[ch] } : {}) })) })),
  sliceMap: { file: 'slice-map.svg', width: +MAP[1], height: +MAP[2], alt: "The sign module's slices: one quadrant, mirrored four ways" },
  how: [
    "Like a figure-8 display, the module is one quadrant (1.5 × 2.5 cells, tinted) mirrored left to right and top to bottom. Each cell is sliced by an X, which makes the slants and notches. Steeper cuts run edge to edge and shape the V, Z, 7 and slashes; a vertical cut down the center, top to bottom, ends the G's bar. No photo confirms the steep or center cuts yet. The outer corners are rounded.",
    'A glyph is just a list of lit slices. To change the cuts or a letter, edit `slices.js` or `glyphs.js` and run `node build.js`.',
  ],
}, null, 2) + '\n');

console.log(`built ${Object.keys(GLYPHS).length} glyphs: ttf ${ttf.length} B, woff ${woff.length} B`);
