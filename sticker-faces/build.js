// Builds the sticker face set: svg/*.svg, faces-sprite.svg, faces.css, hero.svg, index.html, goodie.json
const fs = require('fs');
const path = require('path');
const OUT = __dirname;

const S = 'fill="none" stroke="#111" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"';
const eye = (x, y, r = 4.5) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.3}" fill="#111"/>`;
const bigEye = (x, y, r, p = 3, dx = 0, dy = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#111" stroke-width="3.5"/><circle cx="${x + dx}" cy="${y + dy}" r="${p}" fill="#111"/>`;
// half-closed eye: a flat lid with the white below it and the pupil tucked under, dx to one side
const halfEye = (x, y, dx = 0, r = 10, p = 3.6) => `<path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y} Z" fill="#fff" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/><path d="M${x + dx - p} ${y} A${p} ${p + 2.4} 0 0 0 ${x + dx + p} ${y} Z" fill="#111"/><path d="M${x - r - 1} ${y} H${x + r + 1}" ${S}/>`;
const drop = (x, y) => `<path d="M${x} ${y} Q${x + 7} ${y + 12} ${x} ${y + 16} Q${x - 7} ${y + 12} ${x} ${y} Z" fill="#fff" stroke="#111" stroke-width="2.5"/>`;
const heart = (x, y, s = 1) => { const p = (dx, dy) => `${+(x + dx * s).toFixed(1)} ${+(y + dy * s).toFixed(1)}`;
  return `<path d="M${p(0, 8)} C${p(-13, 0)} ${p(-9, -11)} ${p(0, -4)} C${p(9, -11)} ${p(13, 0)} ${p(0, 8)} Z" fill="#d1102e" stroke="#111" stroke-width="3" stroke-linejoin="round"/>`; };
const question = (x, y) => `<path d="M${x - 5} ${y - 6} Q${x + 3} ${y - 9} ${x + 4} ${y - 2} Q${x + 4} ${y + 2} ${x - 1} ${y + 4} V${y + 7}" fill="none" stroke="#111" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${x - 1}" cy="${y + 12}" r="2.3" fill="#111"/>`;
const star = (cx, cy, R, r) => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R;
    pts.push(`${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`);
  }
  return `<path d="M${pts.join(' L')} Z" fill="#fff36b" stroke="#111" stroke-width="3" stroke-linejoin="round"/>`;
};
const blush = (op = 0.75) => `<ellipse cx="26" cy="58" rx="7" ry="4.5" fill="#ff6f91" opacity="${op}"/><ellipse cx="74" cy="58" rx="7" ry="4.5" fill="#ff6f91" opacity="${op}"/>`;

// name: [color, art]  (groups are set in GROUPS below)
const FACES = {
  happy: ['#35b84b', eye(36,40)+eye(64,40)+`<path d="M27 57 Q50 84 73 57" ${S}/>`],
  neutral: ['#cfcbc2', eye(36,42)+eye(64,42)+`<path d="M34 67 H66" ${S}/>`],
  angry: ['#ee3b2b', `<path d="M22 28 L44 40 M78 28 L56 40" ${S}/>`+eye(37,47,4)+eye(63,47,4)+`<path d="M30 74 Q50 56 70 74 Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M40 66 V73 M50 64 V73 M60 66 V73" stroke="#111" stroke-width="3"/>`],
  frustrated: ['#ff8a1f', `<path d="M25 33 L44 38 M75 33 L56 38" ${S}/>`+eye(37,46,4)+eye(63,46,4)+`<path d="M29 69 L37 62 L45 69 L53 62 L61 69 L69 62" ${S}/>`],
  insulted: ['#b678e6', `<path d="M25 31 L44 33 M56 26 L75 32" ${S}/><path d="M27 43 Q36 50 45 43 M55 43 Q64 50 73 43" ${S}/><path d="M44 71 Q53 62 63 70" ${S}/>`],
  confused: ['#ffd426', `<path d="M55 27 Q64 20 75 27" ${S}/>`+bigEye(35,42,9)+bigEye(65,43,5,2.5)+`<path d="M30 69 Q38 60 46 69 T62 69 T72 66" ${S}/>`],
  alarmed: ['#ff6fae', `<path d="M25 24 Q35 18 44 24 M56 24 Q65 18 75 24" ${S}/>`+bigEye(35,42,9,3)+bigEye(65,42,9,3)+`<ellipse cx="50" cy="73" rx="8" ry="10" fill="#111"/>`],
  sad: ['#3f8fe8', `<path d="M25 38 L43 31 M75 38 L57 31" ${S}/>`+eye(36,46,4)+eye(64,46,4)+`<path d="M31 75 Q50 58 69 75" ${S}/><path d="M70 54 Q76 64 70 68 Q64 64 70 54 Z" fill="#fff" stroke="#111" stroke-width="2.5"/>`],
  anxious: ['#22c3b6', bigEye(35,42,9,2.2)+bigEye(65,42,9,2.2)+`<path d="M30 70 Q36 63 42 70 T54 70 T66 70 T72 68" ${S}/><path d="M82 20 Q89 32 82 36 Q75 32 82 20 Z" fill="#fff" stroke="#111" stroke-width="2.5"/>`],
  overeager: ['#f04fb5', `<path d="M26 45 Q36 30 46 45 M54 45 Q64 30 74 45" ${S}/><path d="M26 56 Q50 92 74 56 Z" fill="#111" stroke="#111" stroke-width="4" stroke-linejoin="round"/><ellipse cx="50" cy="75" rx="10" ry="6" fill="#ff9db0"/>`],
  overconfident: ['#9a8cff', `<path d="M22 36 H78" ${S}/><path d="M24 36 H46 V44 Q46 52 35 52 Q24 52 24 44 Z M54 36 H76 V44 Q76 52 65 52 Q54 52 54 44 Z" fill="#111" stroke="#111" stroke-width="3" stroke-linejoin="round"/><path d="M36 68 Q54 78 70 61" ${S}/>`],

  silly: ['#4cc9f0', `<path d="M28 34 L43 42 L28 49 M72 34 L57 42 L72 49" ${S}/><path d="M44 64 Q43 84 53 84 Q64 84 63 63 Z" fill="#ff7aa2" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/><path d="M53 67 V77" stroke="#111" stroke-width="2.5" stroke-linecap="round"/><path d="M29 60 Q50 72 71 60" ${S}/>`],
  surprised: ['#ffb4a2', `<path d="M25 25 Q35 19 45 25 M55 25 Q65 19 75 25" ${S}/>`+eye(36,42,5)+eye(64,42,5)+`<ellipse cx="50" cy="71" rx="8" ry="10" ${S}/>`],
  sleepy: ['#8b9dc3', `<path d="M27 44 Q36 52 45 44 M55 44 Q64 52 73 44" ${S}/><path d="M29 49 L27 53 M36 51 V55 M43 49 L45 53 M57 49 L55 53 M64 51 V55 M71 49 L73 53" stroke="#111" stroke-width="2.5" stroke-linecap="round"/><circle cx="54" cy="71" r="5" ${S}/><path d="M62 13 H71 L62 22 H71 M75 25 H80 L75 30 H80" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`],
  love: ['#e84a5f', heart(33,42,1.25)+heart(67,42,1.25)+`<path d="M30 62 Q50 84 70 62" ${S}/>`],
  wink: ['#ffcf5c', eye(36,41)+`<path d="M55 42 Q64 34 73 42" ${S}/><path d="M31 60 Q52 80 71 58" ${S}/><path d="M66 56 L72 58 L70 64" ${S}/>`],
  proud: ['#e6a700', `<path d="M27 45 Q36 35 45 45 M55 45 Q64 35 73 45" ${S}/><path d="M30 60 Q50 78 70 60" ${S}/>`+blush(0.6)+star(72,23,8.5,3.7)],

  calm: ['#9fd8c8', `<path d="M28 44 Q36 50 44 44 M56 44 Q64 50 72 44" ${S}/><path d="M38 66 Q50 74 62 66" ${S}/>`],
  curious: ['#6a994e', `<path d="M27 31 H43 M56 28 Q65 20 74 28" ${S}/>`+bigEye(35,44,8,3.2,3,-2)+bigEye(65,44,8,3.2,3,-2)+`<path d="M42 70 Q52 74 61 67" ${S}/>`],
  shy: ['#ffb3c1', eye(37,47,4)+eye(63,47,4)+`<path d="M29 37 Q36 34 43 37 M57 37 Q64 34 71 37" ${S}/>`+blush(0.8)+`<path d="M44 68 Q50 72 56 68" ${S}/>`],
  bored: ['#b5a48a', `<path d="M27 40 H45 M55 40 H73" ${S}/>`+eye(31,44.5,4)+eye(60,44.5,4)+`<path d="M36 69 Q47 66 58 69" ${S}/>`],
  relieved: ['#8fd16a', `<path d="M26 32 L42 28 M74 32 L58 28" ${S}/><path d="M28 44 Q36 50 44 44 M56 44 Q64 50 72 44" ${S}/><path d="M33 62 Q50 75 67 62" ${S}/>`+drop(82,22)],

  furious: ['#b3121f', `<path d="M20 26 L45 41 M80 26 L55 41" fill="none" stroke="#111" stroke-width="6" stroke-linecap="round"/><path d="M29 47 H44 M56 47 H71" fill="none" stroke="#111" stroke-width="5" stroke-linecap="round"/><path d="M27 62 H73 V77 H27 Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M27 69.5 H73 M38.5 62 V77 M50 62 V77 M61.5 62 V77" stroke="#111" stroke-width="2.5"/>`],
  crying: ['#2f6fd0', `<path d="M25 34 L42 29 M75 34 L58 29" ${S}/><path d="M29 45 H41 V86 Q35 91 29 86 Z M59 45 H71 V86 Q65 91 59 86 Z" fill="#bfe6ff" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><path d="M27 44 Q35 39 43 44 M57 44 Q65 39 73 44" ${S}/><path d="M42 75 Q50 59 58 75 Z" fill="#111" stroke="#111" stroke-width="4" stroke-linejoin="round"/>`],
  sick: ['#b8c94a', `<path d="M26 37 L42 33 M74 37 L58 33" ${S}/><path d="M27 45 H45 M55 45 H73" ${S}/><path d="M29 45 Q36 52 43 45 Z M57 45 Q64 52 71 45 Z" fill="#111" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><path d="M23 58 L8 50 M23 73 L10 67 M77 58 L92 50 M77 73 L90 67" stroke="#111" stroke-width="2.5" stroke-linecap="round"/><path d="M23 56 Q50 49 77 56 V73 Q50 88 23 73 Z" fill="#e6f4ff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M28 62 Q50 57 72 62 M28 68 Q50 65 72 68 M28 74 Q50 74 72 74" fill="none" stroke="#111" stroke-width="2" stroke-linecap="round"/>`],
  embarrassed: ['#ff4f79', `<path d="M26 32 L42 28 M74 32 L58 28" ${S}/>`+eye(36,43,4)+eye(64,43,4)+`<path d="M20 55 L24 61 M26 54 L30 60 M70 54 L74 60 M76 55 L80 61" stroke="#111" stroke-width="2.5" stroke-linecap="round"/><path d="M33 64 H67 Q67 77 50 77 Q33 77 33 64 Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M33.5 68 H66.5" stroke="#111" stroke-width="2.5"/>`+drop(80,20)],
  scared: ['#d9d4ff', `<path d="M26 30 L42 24 M74 30 L58 24" ${S}/>`+bigEye(35,43,8.5,2.2)+bigEye(65,43,8.5,2.2)+`<path d="M34 63 H66 Q71 63 71 69.5 Q71 76 66 76 H34 Q29 76 29 69.5 Q29 63 34 63 Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M29.5 69.5 H70.5 M40 63 V76 M50 63 V76 M60 63 V76" stroke="#111" stroke-width="2.5"/><path d="M15 44 Q12 50 15 56 M85 44 Q88 50 85 56" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/>`],

  excited: ['#cf5cff', star(34,38,15,6.8)+star(66,38,15,6.8)+`<path d="M26 58 H74 Q72 84 50 84 Q28 84 26 58 Z" fill="#111" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M30 60 H70 L68 66 H32 Z" fill="#fff"/><ellipse cx="50" cy="77" rx="10" ry="4.5" fill="#ff9db0"/>`],
  inspired: ['#c9f03a', `<path d="M18 48 Q26 40 35 45" ${S}/>`+bigEye(28,60,8,3.4,3,-3)+bigEye(58,60,8,3.4,3,-3)+`<path d="M30 77 Q44 88 58 76" ${S}/><path d="M46.6 29.3 L42.7 30 M48.5 18.5 L45.1 16.5 M56.9 11.5 L55.6 7.7 M67.9 11.5 L69.2 7.7 M76.3 18.5 L79.7 16.5 M78.2 29.3 L82.1 30" stroke="#111" stroke-width="3.2" stroke-linecap="round"/><g transform="translate(58 45) rotate(14)"><path d="M-4.8 -6.2 Q-4.8 -9.4 -7.6 -11.8 A10.4 10.4 0 1 1 7.6 -11.8 Q4.8 -9.4 4.8 -6.2 Z" fill="#fff36b" stroke="#111" stroke-width="3.8" stroke-linejoin="round"/><path d="M-9.5 3 Q0 -2 9.5 3" ${S}/></g>`],
  grateful: ['#ffbd7a', `<path d="M27 39 Q36 29 45 39 M55 39 Q64 29 73 39" ${S}/><path d="M35 48 Q50 60 65 48" ${S}/><path d="M50 60 Q43 59 42 67 L40 76 L32 83 L39 92 Q45 91 50 85 Q55 91 61 92 L68 83 L60 76 L58 67 Q57 59 50 60 Z" fill="#fff" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/><path d="M50 61 V84" stroke="#111" stroke-width="3" stroke-linecap="round"/>`+blush(0.6)],
  nostalgic: ['#c98a62', `<g transform="translate(11 1) rotate(-5 50 36)"><path d="M26 25 L40 20 M74 25 L60 20" ${S}/><path d="M28 33 Q36 40 44 33 M56 33 Q64 40 72 33" ${S}/><path d="M43 48 Q53 58 64 48" ${S}/></g><g transform="translate(34.5 71.5) rotate(12)"><g fill="#8a5530" stroke="#111" stroke-width="3.5"><circle cx="-13.5" cy="-11.5" r="6.5"/><circle cx="13.5" cy="-11.5" r="6.5"/><ellipse cx="0" cy="1" rx="18" ry="16"/></g><ellipse cx="0" cy="7" rx="8" ry="6.5" fill="#f4dcb4"/><circle cx="-7.5" cy="-2" r="2.6" fill="#111"/><circle cx="7.5" cy="-2" r="2.6" fill="#111"/><ellipse cx="0" cy="4.5" rx="3.6" ry="2.6" fill="#111"/></g>`],
  lonely: ['#5f93a3', `<path d="M23 38 L40 31 M77 38 L60 31" ${S}/>`+bigEye(34,50,9,4,-3,3)+bigEye(66,50,9,4,-3,3)+`<path d="M42 77 Q50 70 58 77" ${S}/>`],

  annoyed: ['#ff7457', `<g transform="rotate(7 55 50)">`+halfEye(41,40,-5)+halfEye(71,40,-5)+`<path d="M49 67 Q59 60 69 66" ${S}/></g>`],
  sarcastic: ['#b8739f', `<path d="M24 37 H43 M56 29 Q66 19 76 28" ${S}/>`+eye(35,46,4)+eye(65,44,4.5)+`<path d="M34 69 Q54 74 70 59" ${S}/>`],
  stressed: ['#9a3a6a', `<path d="M25 33 L43 27 M75 33 L57 27" ${S}/><path d="M27 46 Q36 38 45 46 M55 46 Q64 38 73 46" ${S}/><path d="M33 62 H67 Q72 62 72 69 Q72 76 67 76 H33 Q28 76 28 69 Q28 62 33 62 Z" fill="#fff" stroke="#111" stroke-width="4" stroke-linejoin="round"/><path d="M28.5 69 H71.5 M39 62 V76 M50 62 V76 M61 62 V76" stroke="#111" stroke-width="2.5"/>`+drop(15,22)],
  tired: ['#9c8aa5', `<path d="M23 39 Q33 31 45 34 M77 39 Q67 31 55 34" ${S}/>`+halfEye(35,46,0,9,3.4)+halfEye(65,46,0,9,3.4)+`<path d="M26 59 Q35 65 44 59 M56 59 Q65 65 74 59" fill="none" stroke="#111" stroke-width="2.8" stroke-linecap="round"/><path d="M42 77 Q50 70 58 77 Q50 81 42 77 Z" fill="#111" stroke="#111" stroke-width="3.5" stroke-linejoin="round"/>`],
  wired: ['#00f59b', `<circle cx="33" cy="47" r="11" fill="#ffe3e6" stroke="#111" stroke-width="3.5"/><circle cx="33" cy="47" r="2.2" fill="#111"/><circle cx="67" cy="47" r="11" fill="#ffe3e6" stroke="#111" stroke-width="3.5"/><circle cx="67" cy="47" r="2.2" fill="#111"/><path d="M57.5 53 A11 11 0 0 0 76.5 53 Z" fill="#00f59b" stroke="#00f59b" stroke-width="4.5" stroke-linejoin="round"/><path d="M56 53 Q67 49 78 53" ${S}/><path d="M24 63 Q33 67.5 42 63 M58 63 Q67 67.5 76 63" fill="none" stroke="#111" stroke-width="2.8" stroke-linecap="round"/><path d="M28 74 Q54 83 75 65 M75 61.5 V68.5" ${S}/>`],
};

const title = n => n[0].toUpperCase() + n.slice(1);
const inner = (n) => `<circle cx="50" cy="50" r="48" fill="${FACES[n][0]}"/>${FACES[n][1]}`;
const names = Object.keys(FACES);

fs.mkdirSync(path.join(OUT, 'svg'), { recursive: true });
for (const n of names) {
  fs.writeFileSync(path.join(OUT, 'svg', `face-${n}.svg`),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100" role="img"><title>${title(n)}</title>${inner(n)}</svg>\n`);
}

fs.writeFileSync(path.join(OUT, 'faces-sprite.svg'),
  `<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n` +
  names.map(n => `<symbol id="face-${n}" viewBox="0 0 100 100"><title>${title(n)}</title>${inner(n)}</symbol>`).join('\n') +
  `\n</svg>\n`);

fs.writeFileSync(path.join(OUT, 'faces.css'),
`/* Sticker face set. Usage: <i class="face face-happy" role="img" aria-label="Happy"></i> */
.face { display:inline-block; width:1em; height:1em; vertical-align:-0.15em; background:center / contain no-repeat; }
.face-sm { width:16px; height:16px; }
.face-md { width:32px; height:32px; }
.face-lg { width:48px; height:48px; }
.face-xl { width:96px; height:96px; }
.face-sticker { filter:drop-shadow(0 2px 0 rgba(0,0,0,.15)); }
` + names.map(n => `.face-${n} { background-image:url("svg/face-${n}.svg"); }`).join('\n') + '\n');

const GROUPS = {
  Happy: ['happy', 'love', 'proud', 'silly', 'wink', 'calm', 'relieved', 'excited', 'grateful'],
  Down: ['sad', 'crying', 'bored', 'sleepy', 'sick', 'lonely', 'tired'],
  Mad: ['angry', 'furious', 'frustrated', 'insulted', 'annoyed'],
  Worried: ['anxious', 'scared', 'alarmed', 'embarrassed', 'shy', 'stressed'],
  Thinking: ['neutral', 'curious', 'confused', 'surprised', 'overeager', 'overconfident', 'inspired', 'nostalgic', 'sarcastic', 'wired'],
};
{ const all = Object.values(GROUPS).flat();
  if (all.length !== names.length || new Set(all).size !== all.length || !names.every(n => all.includes(n))) throw new Error('every face must be in exactly one group'); }
const sprite = fs.readFileSync(path.join(OUT, 'faces-sprite.svg'), 'utf8');
const section = g => `<h2>${g}</h2><div class="grid">` + GROUPS[g].map(n =>
  `<figure><svg class="big" viewBox="0 0 100 100"><use href="#face-${n}"/></svg>` +
  `<figcaption><b>${title(n)}</b><code>.face-${n}</code><span class="sizes"><i class="face face-sm face-${n}"></i><i class="face face-md face-${n}"></i><i class="face face-lg face-sticker face-${n}"></i></span>` +
  `<span class="acts"><a href="svg/face-${n}.svg" download="face-${n}.svg">SVG</a><button type="button" data-copy="face face-${n}">Copy class</button></span></figcaption></figure>`).join('') + `</div>`;

fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sticker faces</title>
<meta name="claude:search" content="A catalog of ${names.length} flat, colorful smiley-face stickers drawn as SVG icons, one per mood, from happy and angry to sleepy, sick and scared. Each card shows the face large, its CSS class name and three small sizes. It works like an emoji or icon set reference sheet.">
<link rel="stylesheet" href="faces.css">
<style>
body{margin:0;background:#f4f2ec;color:#1b1b1b;font:15px/1.45 "Segoe UI",system-ui,sans-serif}
.wrap{max-width:1100px;margin:0 auto;padding:28px 22px 60px}
h1{margin:0 0 4px;font-size:30px} h2{margin:36px 0 12px;font-size:20px}
.sub{color:#6b6b6b;margin:0}
.hero{display:block;width:100%;height:auto;margin:18px 0 8px;border-radius:16px;border:1px solid #dedad0} code{font:12px Consolas,monospace;background:#ece8de;padding:1px 5px;border-radius:5px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}
figure{margin:0;background:#fff;border:1px solid #dedad0;border-radius:16px;padding:14px 10px;text-align:center}
.big{width:96px;height:96px;filter:drop-shadow(0 2px 0 rgba(0,0,0,.15));transition:transform .12s}
figure:hover .big{transform:rotate(-6deg) scale(1.06)}
figcaption{display:grid;gap:4px;justify-items:center;margin-top:6px}
.sizes{display:flex;align-items:center;gap:8px;margin-top:4px}
nav{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;justify-content:space-between;margin:0 0 22px}
nav span{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
a{color:#1b1b1b}
.btn,.acts a,.acts button{display:inline-flex;align-items:center;min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid #1b1b1b;background:#fff;color:#1b1b1b;font:600 14px/1 inherit;font-family:inherit;text-decoration:none;cursor:pointer}
.btn.dark{background:#1b1b1b;color:#fff}
.acts{display:flex;gap:6px;margin-top:8px}
.acts a,.acts button{min-height:30px;padding:0 10px;font-size:12px;border-width:1px}
.btn:hover,.acts a:hover,.acts button:hover{background:#1b1b1b;color:#fff}
:focus-visible{outline:3px solid #2f6fd0;outline-offset:2px}
footer{margin-top:48px;padding-top:18px;border-top:1px solid #dedad0;color:#6b6b6b;display:flex;flex-wrap:wrap;gap:8px 18px;justify-content:space-between}
pre{background:#fff;border:1px solid #dedad0;border-radius:12px;padding:12px 14px;overflow:auto;font:13px Consolas,monospace}
</style></head><body>${sprite}<div class="wrap">
<nav><a href="../">← curbside-goodies</a><span><a class="btn" href="https://github.com/thegakintherug/curbside-goodies/tree/main/sticker-faces">GitHub</a><a class="btn dark" href="sticker-faces.zip" download>Download all (.zip)</a></span></nav>
<h1>Sticker faces</h1><p class="sub">${names.length} flat, colorful smiley stickers, one per mood.</p>
<img class="hero" src="hero.svg" alt="A sheet of scattered sticker faces in many sizes">
<pre>&lt;link rel="stylesheet" href="faces.css"&gt;
&lt;i class="face face-happy" role="img" aria-label="Happy"&gt;&lt;/i&gt;          &lt;!-- 1em, sizes: face-sm/md/lg/xl --&gt;
&lt;svg width="48" height="48"&gt;&lt;use href="faces-sprite.svg#face-happy"/&gt;&lt;/svg&gt;  &lt;!-- sprite --&gt;
&lt;img src="svg/face-happy.svg" alt="Happy" width="48"&gt;                   &lt;!-- single file --&gt;</pre>
<p>Inline text: I am <i class="face face-happy"></i> happy, a bit <i class="face face-sleepy"></i> sleepy, never <i class="face face-furious"></i> furious.</p>
${Object.keys(GROUPS).map(section).join('\n')}
<footer><a href="../">← Back to curbside-goodies</a><span>Free to use, <a href="https://github.com/thegakintherug/curbside-goodies/blob/main/LICENSE">CC0</a>. No credit needed.</span></footer>
</div>
<script>{document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{b.textContent=b.dataset.copy}setTimeout(()=>b.textContent='Copy class',1400)})}</script>
</body></html>
`);

// --- hero.svg: a sticker sheet of randomly scattered faces, various sizes, close but never overlapping ---
function buildHero({ W = 1600, H = 640, seed = 7, gap = 7, margin = 18, hole = null, overlay = '', label = 'Sticker faces' } = {}) {
  let t = seed; const rand = () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ (t >>> 15), 1 | t); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const placed = [];
  const fits = (x, y, r) => x - r >= margin && x + r <= W - margin && y - r >= margin && y + r <= H - margin &&
    placed.every(p => Math.hypot(p.x - x, p.y - y) >= p.r + r + gap) &&
    (!hole || Math.hypot(x - Math.max(hole.x, Math.min(x, hole.x + hole.w)), y - Math.max(hole.y, Math.min(y, hole.y + hole.h))) >= r + gap);
  // largest first, shrinking until the sheet is full
  for (let r = 118; r >= 20; r *= 0.94) {
    for (let i = 0; i < 900; i++) {
      const x = margin + r + rand() * (W - 2 * (margin + r)), y = margin + r + rand() * (H - 2 * (margin + r));
      if (fits(x, y, r)) { placed.push({ x, y, r }); if (placed.length % 3 === 0) break; }
    }
  }
  // fill the leftover holes
  for (const r of [64, 54, 46, 39, 33, 28, 24, 21, 19]) for (let i = 0; i < 12000; i++) {
    const x = margin + r + rand() * (W - 2 * (margin + r)), y = margin + r + rand() * (H - 2 * (margin + r));
    if (fits(x, y, r)) placed.push({ x, y, r });
  }
  // every face shows up; big stickers cycle through a shuffled deck first
  const deck = () => names.slice().sort(() => rand() - 0.5);
  let d = deck();
  const stickers = placed.map(p => { if (!d.length) d = deck(); return { ...p, n: d.pop(), a: Math.round((rand() - 0.5) * 50) }; });
  const used = new Set(names);
  const body = stickers.map(s => {
    const k = (s.r / 54).toFixed(3); // face art is r=48 inside a 54 die-cut border
    return `<g transform="translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${s.a}) scale(${k})" filter="url(#lift)"><circle r="54" fill="#fff"/><use href="#h-${s.n}" x="-50" y="-50" width="100" height="100"/></g>`;
  }).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img"><title>${label}: a sheet of ${stickers.length} smiley stickers</title>
<defs><filter id="lift" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="2" flood-color="#000" flood-opacity=".22"/></filter>
${[...used].map(n => `<symbol id="h-${n}" viewBox="0 0 100 100">${inner(n)}</symbol>`).join('\n')}</defs>
<rect width="${W}" height="${H}" fill="#f4f2ec"/>
${body}
${overlay}</svg>\n`;
}
fs.writeFileSync(path.join(OUT, 'hero.svg'), buildHero());

// --- repo social preview (1280x640, GitHub recommended): sticker sheet around a title card ---
{ const W = 1280, H = 640, card = { x: 330, y: 220, w: 620, h: 200 };
  const overlay = `<g filter="url(#lift)"><rect x="${card.x}" y="${card.y}" width="${card.w}" height="${card.h}" rx="36" fill="#fff"/></g>
<text x="${W / 2}" y="${card.y + 108}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-weight="800" font-size="66" fill="#1b1b1b">curbside-goodies</text>
<text x="${W / 2}" y="${card.y + 156}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="28" fill="#6b6b6b">Free stuff left out on the stoop. CC0.</text>`;
  fs.mkdirSync(path.join(OUT, '..', '.github'), { recursive: true });
  fs.writeFileSync(path.join(OUT, '..', '.github', 'social-preview.svg'), buildHero({ W, H, seed: 11, hole: { x: card.x - 6, y: card.y - 6, w: card.w + 12, h: card.h + 12 }, overlay, label: 'curbside-goodies' })); }

// --- sticker-faces.zip: everything someone needs to use the set (store-only zip, fixed date so builds are stable) ---
function zip(files) {
  const crcT = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc = buf => { let c = 0xFFFFFFFF; for (const x of buf) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  const T = 0, D = ((2026 - 1980) << 9) | (1 << 5) | 1; // 2026-01-01 00:00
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
const zipList = ['README.md', 'faces.css', 'faces-sprite.svg', 'hero.svg', ...names.map(n => `svg/face-${n}.svg`)];
fs.writeFileSync(path.join(OUT, 'sticker-faces.zip'), zip([
  ...zipList.map(f => ['sticker-faces/' + f, fs.readFileSync(path.join(OUT, f))]),
  ['sticker-faces/LICENSE', fs.readFileSync(path.join(OUT, '..', 'LICENSE'))],
]));

// --- goodie.json: the same page as data, for sites that show this goodie themselves ---
fs.writeFileSync(path.join(OUT, 'goodie.json'), JSON.stringify({
  slug: 'sticker-faces',
  name: 'Sticker faces',
  summary: `${names.length} mood stickers as SVGs, a sprite, and CSS classes.`,
  intro: `${names.length} flat, colorful smiley stickers, one per mood.`,
  hero: { file: 'hero.svg', width: 1600, height: 640, alt: 'A sheet of scattered smiley stickers in many sizes' },
  zip: 'sticker-faces.zip',
  usage: `<link rel="stylesheet" href="faces.css">
<i class="face face-happy" role="img" aria-label="Happy"></i>          <!-- 1em, sizes: face-sm/md/lg/xl -->
<svg width="48" height="48"><use href="faces-sprite.svg#face-happy"/></svg>  <!-- sprite -->
<img src="svg/face-happy.svg" alt="Happy" width="48">                   <!-- single file -->`,
  files: ['hero.svg', 'sticker-faces.zip', ...names.map(n => `svg/face-${n}.svg`)],
  groups: Object.entries(GROUPS).map(([name, list]) => ({ name, faces: list.map(n => ({ name: title(n), className: `face-${n}`, file: `svg/face-${n}.svg` })) })),
}, null, 2) + '\n');

console.log(`built ${names.length} faces`);
