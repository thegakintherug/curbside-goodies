// Builds Third Rail to Hell: fonts/*.ttf + .woff, third-rail-to-hell.css, hero.svg, hero-el.svg, index.html, goodie.json, third-rail-to-hell.zip
// The slices, outlines and font writer are M4 Segment's, from ../the-mf-el.
const fs = require('fs');
const path = require('path');
const { build, outline, svgPath, ADV, CAP } = require('../the-mf-el/font');
const { zip } = require('../the-mf-el/zip');
const { GLYPHS, ALTS, NAMES } = require('./glyphs');
const OUT = __dirname;
const FAMILY = 'Third Rail to Hell', PS = 'ThirdRailtoHell-Regular', SLUG = 'third-rail-to-hell';
const LIT = '#d3101c', HOT = '#ff1f2b', OFF = '#1a0e10', PANEL = '#070304';
const write = (f, data) => fs.writeFileSync(path.join(OUT, f), data);

// --- fonts ---
const { ttf, woff } = build({ family: FAMILY, table: GLYPHS, alts: ALTS, altsName: 'Alternate lowercase', xHeight: CAP * 4 / 5 });
fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
write(`fonts/${PS}.ttf`, ttf);
write(`fonts/${PS}.woff`, woff);

// --- css ---
write(`${SLUG}.css`, `/* Third Rail to Hell: a blackletter sign font in blood red. CC0. */
@font-face {
  font-family: "${FAMILY}";
  src: url("fonts/${PS}.woff") format("woff"), url("fonts/${PS}.ttf") format("truetype");
  font-display: swap;
}
.${SLUG} { font-family: "${FAMILY}", ui-monospace, monospace; }

/* A lit sign: put the text in .lit, and the same number of █ in .unlit to show the dark slices behind it. */
.hell-sign {
  display: inline-grid; font-family: "${FAMILY}", ui-monospace, monospace; line-height: 1;
  background: ${PANEL}; color: ${LIT}; padding: .3em .45em .1em; border-radius: .1em; white-space: pre;
}
.hell-sign > * { grid-area: 1 / 1; }
.hell-sign .unlit { color: ${OFF}; }

/* On any text in the font: .hell-alt swaps lowercase for its second version, .hell-hot burns brighter. */
.hell-alt { font-feature-settings: "ss01"; }
.hell-hot { color: ${HOT}; }
`);

// --- the cards: THIRD RAIL TO HELL on 18 modules, flickering. The words are in three parts: the EL, the H and L around it,
// and the rest. Each step says how long it holds, in ms, and what each part shows: [color, opacity].
const on = [LIT, 1], hot = [HOT, 1], dim = [LIT, .3], off = [LIT, 0];
const EL = { rest: dim, hell: dim, el: hot }; // the still, for anyone who has motion turned off
const ALL = { rest: on, hell: on, el: on }, HELL = { rest: dim, hell: hot, el: hot }, DARK = { rest: off, hell: off, el: off };
const down = (o, c = LIT) => ({ rest: [LIT, o], hell: [LIT, o], el: [c, 1] });
// everything lit, then HELL, then EL, then dark
const HERO_STEPS = [[1500, ALL], [110, HELL], [260, ALL], [2000, HELL], [110, EL], [260, HELL], [2200, EL], [100, { ...EL, el: [HOT, .35] }], [260, EL], [1000, DARK], [140, { rest: dim, hell: dim, el: dim }]];
// everything lit, then only EL
const HERO_EL_STEPS = [[1600, ALL], [120, down(.32, HOT)], [280, ALL], [80, down(.6, HOT)], [620, ALL], [90, down(.16, HOT)], [2800, EL], [120, down(.6, HOT)], [500, EL], [160, down(.6, HOT)]];

const LINES = ['THIRD RAIL', 'TO HELL'], W = 1600, H = 398, SIGN = 18;
function card(steps, title) {
  const x0 = 40, s = (W - 2 * x0) / (SIGN * ADV), h = CAP * s, gap = 36, y0 = (H - 2 * h - gap) / 2;
  const parts = { rest: '', hell: '', el: '' }, used = new Set(); let unlit = '';
  LINES.forEach((line, r) => {
    const pad = (SIGN - line.length) >> 1, y = +(y0 + r * (h + gap)).toFixed(1);
    for (let i = 0; i < SIGN; i++) {
      const k = i - pad, ch = line[k], x = +(x0 + i * ADV * s).toFixed(1);
      unlit += `<use href="#m" x="${x}" y="${y}"/>`;
      if (!ch || ch === ' ') continue;
      used.add(ch);
      parts[r === 0 || k < 3 ? 'rest' : k === 4 || k === 5 ? 'el' : 'hell'] += `<use href="#${ch}" x="${x}" y="${y}"/>`;
    }
  });
  const total = steps.reduce((n, [ms]) => n + ms, 0);
  const frames = part => { let t = 0; return steps.map(([ms, st]) => { const p = +(t / total * 100).toFixed(3); t += ms; return `${p}%{fill:${st[part][0]};opacity:${st[part][1]}}`; }).join(''); };
  const names = Object.keys(parts);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${title}</title>
<style>${names.map(p => `.${p}{fill:${EL[p][0]};opacity:${EL[p][1]}}`).join('')}
@media (prefers-reduced-motion:no-preference){${names.map(p => `.${p}{animation:${p} ${total}ms step-end infinite}`).join('')}}
${names.map(p => `@keyframes ${p}{${frames(p)}}`).join('\n')}</style>
<defs><path id="m" d="${svgPath(outline('█', GLYPHS), 0, 0, s, 1)}"/>${[...used].map(ch => `<path id="${ch}" d="${svgPath(outline(ch, GLYPHS), 0, 0, s, 1)}"/>`).join('')}</defs>
<rect width="${W}" height="${H}" rx="28" fill="${PANEL}"/><g fill="${OFF}">${unlit}</g>
${names.map(p => `<g class="${p}">${parts[p]}</g>`).join('\n')}
</svg>\n`;
}
const HERO_ALT = 'A dark sign reading THIRD RAIL TO HELL in blood red blackletter. It flickers until only HELL is lit, then only EL, then goes dark.';
write('hero.svg', card(HERO_STEPS, 'Third Rail to Hell'));
write('hero-el.svg', card(HERO_EL_STEPS, 'Third Rail to Hell: only the EL stays lit'));

// --- index.html: the catalog ---
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const chars = Object.keys(GLYPHS).filter(c => c !== ' ' && c !== '█');
const label = ch => /[A-Za-z0-9]/.test(ch) ? ch : NAMES[ch] || ch;
const code = ch => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`;
const has = re => chars.filter(c => re.test(c));
const groups = { Capitals: has(/[A-Z]/), Lowercase: has(/[a-z]/), Numbers: has(/[0-9]/), Punctuation: has(/[^A-Za-z0-9]/) };
const sign = (text, cls = '') => `<span class="hell-sign"><span class="unlit" aria-hidden="true">${'█'.repeat([...text].length)}</span><span class="lit${cls}">${esc(text)}</span></span>`;
const card1 = ch => `<figure><span class="pair" aria-hidden="true">${sign(ch)}${ALTS[ch] ? sign(ch, ' hell-alt') : ''}</span><figcaption><b>${esc(label(ch))}</b><code>${code(ch)}</code></figcaption></figure>`;
const COPY = ['Abandon all hope', 'Exact fare: 1 soul', 'NEXT STOP: hELl', 'Mind the gap below', 'JUDGE, JURY, VOID', 'Quiz the conductor', 'Doors will not', 'open at Frankford', 'THE EL IS BURNING!'];
const INTRO = `A blackletter font for a sign you shouldn't board under, cut from the same slices as M4 Segment, the Market-Frankford Line sign font. Capitals, two versions of every lowercase letter, numbers and punctuation, lit in blood red.`;
const USAGE = `<link rel="stylesheet" href="${SLUG}.css">
<p class="${SLUG}">Abandon all hope</p>                      <!-- just the font -->
<p class="${SLUG}">Abandon <span class="hell-alt">all</span> hope</p>  <!-- second version of some letters -->

<span class="hell-sign">                                      <!-- a lit sign panel -->
  <span class="unlit" aria-hidden="true">████</span>          <!-- one █ per character -->
  <span class="lit">h<span class="hell-hot">EL</span>l</span>
</span>`;
const ALT_NOTE = 'Every lowercase letter has a second version. In CSS it is `font-feature-settings: "ss01"`, on a whole line or a single letter; in design apps it is the stylistic set named Alternate lowercase. Apps without stylistic sets show the first version.';
const UNLIT_NOTE = 'The font is monospaced, so the `█` character (the whole module, every slice lit) lines up under any text and shows the dark slices behind it.';
const ticks = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');

write('index.html', `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Third Rail to hELl: a blackletter sign font</title>
<meta name="description" content="Third Rail to Hell, a free CC0 blackletter display font in blood red, cut from the slices of a subway sign module.">
<link rel="stylesheet" href="${SLUG}.css">
<style>
:root{color-scheme:dark}
body{margin:0;background:#151011;color:#efe6e4;font:15px/1.5 "Segoe UI",system-ui,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:28px 22px 60px}
h1{margin:0 0 4px;font-size:30px} h2{margin:40px 0 12px;font-size:20px}
p{max-width:680px} .sub{color:#b9aba8;margin:0}
.hero{display:block;width:100%;height:auto;margin:18px 0 8px;border-radius:16px}
code{font:12px ui-monospace,Consolas,monospace;background:#2a2021;padding:1px 5px;border-radius:5px}
nav{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;margin:0 0 22px}
nav span{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
a{color:#efe6e4}
.btn{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid #efe6e4;color:#efe6e4;font:600 14px/1 "Segoe UI",system-ui,sans-serif;text-decoration:none}
.btn.main{background:#efe6e4;color:#151011} .btn:hover{background:#d3101c;border-color:#d3101c;color:#fff}
:focus-visible{outline:3px solid #ff8d93;outline-offset:2px}
.tester{background:#1e1718;border:1px solid #3a2c2d;border-radius:16px;padding:16px}
.tester label{font-weight:600} .tester>label{display:block;margin-bottom:6px}
.tester input[type=text]{width:100%;box-sizing:border-box;font:16px ui-monospace,Consolas,monospace;padding:10px 12px;border:1.5px solid #8d7c79;border-radius:10px;background:#151011;color:inherit}
.tester input{accent-color:#d3101c}
.row{display:flex;flex-wrap:wrap;gap:8px 20px;align-items:center;margin-top:10px} .row label{display:inline-flex;gap:6px;align-items:center;font-weight:400}
.stage{overflow-x:auto;margin-top:14px;padding:4px}
#preview{font-size:64px}
#preview button{all:unset;cursor:pointer} #preview button.hell-alt{font-feature-settings:"ss01"} #preview button:hover{color:#ff1f2b} #preview button:focus-visible{outline:3px solid #ff8d93}
.hint{margin:8px 0 0;color:#b9aba8}
.copy{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,480px),1fr))}
.copy .hell-sign{font-size:min(38px,7.2vw);justify-content:center}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:12px} .grid.two{grid-template-columns:repeat(auto-fill,minmax(160px,1fr))}
figure{margin:0;background:#1e1718;border:1px solid #3a2c2d;border-radius:16px;padding:14px 10px;text-align:center}
.pair{display:flex;justify-content:center;gap:8px;font-size:56px} .two .pair{font-size:48px}
figcaption{display:flex;gap:8px;justify-content:center;align-items:center;margin-top:8px}
pre{background:#1e1718;border:1px solid #3a2c2d;border-radius:12px;padding:12px 14px;overflow:auto;font:13px/1.5 ui-monospace,Consolas,monospace}
footer{margin-top:48px;padding-top:18px;border-top:1px solid #3a2c2d;color:#b9aba8;display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between}
</style></head><body><div class="wrap">
<nav><a href="../">← curbside-goodies</a><span><a class="btn" href="https://github.com/thegakintherug/curbside-goodies/tree/main/${SLUG}">GitHub</a><a class="btn main" href="${SLUG}.zip" download>Download font (.zip)</a></span></nav>
<h1>Third Rail to hELl</h1><p class="sub">${esc(INTRO)}</p>
<img class="hero" src="hero.svg" width="${W}" height="${H}" alt="${HERO_ALT}">

<h2>Try it</h2>
<div class="tester"><label for="t">Sign text</label><input id="t" type="text" value="Third Rail to hELl" maxlength="40" spellcheck="false" autocomplete="off" autocapitalize="off">
<div class="row"><label><input id="a" type="checkbox"> Alternate lowercase</label><label><input id="u" type="checkbox" checked> Show unlit slices</label><label>Size <input id="z" type="range" min="24" max="120" value="64"></label></div>
<div class="stage"><span class="hell-sign" id="preview"><span class="unlit" aria-hidden="true"></span><span class="lit"></span></span></div>
<p class="hint">Click a lowercase letter on the sign to swap just that one.</p></div>

<h2>Last words</h2>
<div class="copy">${COPY.map(l => sign(l.padStart(l.length + ((SIGN - l.length) >> 1)).padEnd(SIGN))).join('\n')}</div>

<h2>Use</h2>
<pre>${esc(USAGE)}</pre>
<p>${ticks(ALT_NOTE)}</p>
<p>${ticks(UNLIT_NOTE)}</p>

${Object.entries(groups).map(([g, list]) => `<h2>${g}</h2>${g === 'Lowercase' ? '<p>The regular letter, then its alternate.</p>' : ''}<div class="grid${g === 'Lowercase' ? ' two' : ''}">${list.map(card1).join('\n')}</div>`).join('\n')}

<h2>Same slices, other font</h2>
<p>Every letter here lights the slices of one 3×5 module, the same ones as <a href="../the-mf-el/">M4 Segment</a>, the font after the yellow signs inside Market-Frankford Line cars. That one tries to match the real signs. This one was never on a train.</p>

<footer><a href="../">← Back to curbside-goodies</a><span>Free to use, <a href="https://github.com/thegakintherug/curbside-goodies/blob/main/LICENSE">CC0</a>. No credit needed. Not affiliated with SEPTA.</span></footer>
</div>
<script>{const $=id=>document.getElementById(id),t=$('t'),a=$('a'),u=$('u'),z=$('z'),p=$('preview'),un=p.querySelector('.unlit'),li=p.querySelector('.lit');
let flipped=new Set();
const draw=()=>{const s=[...(t.value||' ')];un.textContent='█'.repeat(s.length);un.style.visibility=u.checked?'':'hidden';p.style.fontSize=z.value+'px';
li.replaceChildren(...s.map((c,i)=>{if(!/[a-z]/.test(c))return document.createTextNode(c);
const b=document.createElement('button'),alt=()=>a.checked!==flipped.has(i),show=()=>{b.classList.toggle('hell-alt',alt());b.setAttribute('aria-pressed',alt())};
b.type='button';b.textContent=c;b.setAttribute('aria-label','Alternate '+c);b.onclick=()=>{flipped.has(i)?flipped.delete(i):flipped.add(i);show()};show();return b}))};
t.addEventListener('input',()=>{flipped.clear();draw()});a.addEventListener('change',()=>{flipped.clear();draw()});u.addEventListener('change',draw);z.addEventListener('input',draw);draw();}</script>
</body></html>
`);

// --- the zip ---
const zipList = ['README.md', `${SLUG}.css`, 'hero.svg', `fonts/${PS}.ttf`, `fonts/${PS}.woff`];
write(`${SLUG}.zip`, zip([
  ...zipList.map(f => [`${SLUG}/${f}`, fs.readFileSync(path.join(OUT, f))]),
  [`${SLUG}/LICENSE`, fs.readFileSync(path.join(OUT, '..', 'LICENSE'))],
]));

// --- goodie.json: the same page as data, for sites that show this goodie themselves ---
write('goodie.json', JSON.stringify({
  slug: SLUG,
  name: 'Third Rail to hELl',
  summary: 'A blackletter sign font in blood red, cut from the same slices as M4 Segment: TTF, WOFF, and CSS for a lit sign panel.',
  intro: INTRO,
  disclaimer: 'Not affiliated with SEPTA.',
  hero: { file: 'hero.svg', width: W, height: H, alt: HERO_ALT },
  zip: `${SLUG}.zip`,
  usage: USAGE,
  usageNote: `${ALT_NOTE} ${UNLIT_NOTE}`,
  files: ['hero.svg', 'hero-el.svg', `${SLUG}.zip`, `${SLUG}.css`, `fonts/${PS}.ttf`, `fonts/${PS}.woff`],
  css: `${SLUG}.css`,
  sample: 'Third Rail to hELl',
  groups: Object.entries(groups).map(([name, list]) => ({ name, characters: list.map(ch => ({ char: ch, label: label(ch), code: code(ch), ...(ALTS[ch] ? { alternate: true } : {}) })) })),
}, null, 2) + '\n');

console.log(`built ${Object.keys(GLYPHS).length} glyphs and ${Object.keys(ALTS).length} alternates: ttf ${ttf.length} B, woff ${woff.length} B`);
