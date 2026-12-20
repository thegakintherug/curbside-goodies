// The sign module: a 3 x 5 grid of cells, cut into slices.
//
// Like a figure-8 display, the module is four mirror images of one quadrant
// (1.5 cells wide, 2.5 tall, top-left). Only that quadrant is drawn here; it is
// flipped left-right, top-bottom and both to fill the module.
//
// Units are cells, x right, y down, origin at the module's top-left corner.
// Add a cut by adding a segment to CUTS. A cut only splits a piece it crosses
// from edge to edge.

const QW = 1.5, QH = 2.5;

// cells the quadrant touches (whole or in part)
const QCELLS = [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]];

// The quadrant's right edge (x = 1.5) is also a real cut: a vertical line down the middle of the
// center column, top to bottom. The steep bands of V, Z and 7 use it. Not confirmed by a photo yet.
const CUTS = [
  // an X through every cell
  ...QCELLS.flatMap(([c, r]) => [[c, r, c + 1, r + 1], [c + 1, r, c, r + 1]]),
  // steep cuts, 2 down for 1 across, running edge to edge through the whole module.
  // Not confirmed by a photo yet. Mirroring fills in the rest.
  [0, 2, 1, 0], [2, 0, 0, 4], [1, 0, 3, 4], [0, 1, 2, 5],
];

// outer corner: the corner cell is rounded with this radius (cells), centered on its inner corner
const CORNER_R = 1;

// --- geometry ---
const EPS = 1e-9;
const area = p => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const centroid = p => { const A = area(p); let x = 0, y = 0; p.forEach((a, i) => { const b = p[(i + 1) % p.length], k = a[0] * b[1] - b[0] * a[1]; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }); return [x / (6 * A), y / (6 * A)]; };

// clip a segment to the quadrant box (Liang-Barsky)
function clipSeg([x1, y1, x2, y2]) {
  let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
  for (const [p, q] of [[-dx, x1], [dx, QW - x1], [-dy, y1], [dy, QH - y1]]) {
    if (Math.abs(p) < EPS) { if (q < 0) return null; continue; }
    const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t);
  }
  return t1 - t0 > EPS ? [x1 + dx * t0, y1 + dy * t0, x1 + dx * t1, y1 + dy * t1] : null;
}

// split a convex piece by a segment, only if the segment spans the whole chord
function split(poly, [x1, y1, x2, y2]) {
  const dx = x2 - x1, dy = y2 - y1, side = p => dx * (p[1] - y1) - dy * (p[0] - x1);
  const s = poly.map(side);
  if (s.every(v => v > -1e-7) || s.every(v => v < 1e-7)) return [poly];
  const a = [], b = [], hits = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length], sp = s[i], sq = s[(i + 1) % poly.length];
    if (sp >= -1e-7) a.push(p); if (sp <= 1e-7) b.push(p);
    if ((sp > 1e-7 && sq < -1e-7) || (sp < -1e-7 && sq > 1e-7)) {
      const t = sp / (sp - sq), m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      a.push(m); b.push(m); hits.push(m);
    } else if (Math.abs(sp) <= 1e-7) hits.push(p);
  });
  // does the segment cover the chord?
  const L2 = dx * dx + dy * dy, along = p => ((p[0] - x1) * dx + (p[1] - y1) * dy) / L2;
  if (hits.some(h => along(h) < -1e-6 || along(h) > 1 + 1e-6)) return [poly];
  return [a, b].map(dedupe).filter(p => p.length >= 3 && Math.abs(area(p)) > 1e-6);
}
const dedupe = p => p.filter((a, i) => { const b = p[(i + 1) % p.length]; return Math.hypot(a[0] - b[0], a[1] - b[1]) > 1e-9; });

// the round corner: pieces of cell (0,0) that reach outside the circle get split along the arc
function arcSplit(poly) {
  const cx = CORNER_R, cy = CORNER_R, R = CORNER_R, inside = p => Math.hypot(p[0] - cx, p[1] - cy) <= R + 1e-9;
  if (poly.every(inside)) return [{ poly }];
  // walk the outline, inserting arc crossings; build the inside part and the outside part
  const N = 10, cross = (p, q) => { // point where segment p->q crosses the circle
    const dx = q[0] - p[0], dy = q[1] - p[1], fx = p[0] - cx, fy = p[1] - cy;
    const A = dx * dx + dy * dy, B = 2 * (fx * dx + fy * dy), C = fx * fx + fy * fy - R * R, D = Math.sqrt(Math.max(0, B * B - 4 * A * C));
    for (const t of [(-B - D) / (2 * A), (-B + D) / (2 * A)]) if (t > 1e-9 && t < 1 - 1e-9) return [p[0] + dx * t, p[1] + dy * t];
    return null;
  };
  const ang = p => Math.atan2(p[1] - cy, p[0] - cx);
  const arc = (a, b) => { // points strictly between a and b along the short way
    let a0 = ang(a), a1 = ang(b); let d = a1 - a0; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    const n = Math.max(1, Math.round(Math.abs(d) / (Math.PI / 2) * N)), out = [];
    for (let k = 1; k < n; k++) { const t = a0 + d * k / n; out.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]); }
    return out;
  };
  // collect outline points with crossings
  const pts = [];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; pts.push({ p, in: inside(p) }); const m = cross(p, q); if (m) pts.push({ p: m, in: true, x: true }); });
  // also vertices exactly on the circle count as crossings
  pts.forEach(o => { if (Math.abs(Math.hypot(o.p[0] - cx, o.p[1] - cy) - R) < 1e-9) o.x = true; });
  const xs = pts.map((o, i) => o.x ? i : -1).filter(i => i >= 0);
  if (xs.length !== 2) return [{ poly }];
  const [i, j] = xs, seq = (from, to) => { const out = []; for (let k = from; ; k = (k + 1) % pts.length) { out.push(pts[k].p); if (k === to) break; } return out; };
  const s1 = seq(i, j), s2 = seq(j, i); // two halves of the outline between the crossings
  const outsideFirst = s1.slice(1, -1).some(p => !inside(p));
  const outerSide = outsideFirst ? s1 : s2, innerSide = outsideFirst ? s2 : s1;
  const A = outerSide[0], B = outerSide.at(-1);
  const outer = [...outerSide, ...arc(B, A)], inner = [...innerSide, ...arc(A, B)];
  return [{ poly: dedupe(inner) }, { poly: dedupe(outer), corner: true }];
}

// build the quadrant, then mirror it into the module
function buildRegions() {
  let pieces = [];
  for (const x of [[0, 1], [1, QW]]) for (const y of [[0, 1], [1, 2], [2, QH]])
    pieces.push([[x[0], y[0]], [x[1], y[0]], [x[1], y[1]], [x[0], y[1]]]);
  for (const cut of CUTS) { const s = clipSeg(cut); if (s) pieces = pieces.flatMap(p => split(p, s)); }
  let quad = [];
  for (const poly of pieces) {
    const [cx, cy] = centroid(poly);
    if (cx < 1 && cy < 1 && CORNER_R > 0) quad.push(...arcSplit(poly)); else quad.push({ poly });
  }
  const regions = [];
  for (const [fx, fy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (const q of quad) {
    let poly = q.poly.map(([x, y]) => [fx ? 3 - x : x, fy ? 5 - y : y]);
    if (fx ^ fy) poly = poly.reverse();
    regions.push({ poly, c: centroid(poly), corner: !!q.corner, quad: `${fy ? 'b' : 't'}${fx ? 'r' : 'l'}` });
  }
  return regions;
}

module.exports = { buildRegions, area, centroid, CUTS, CORNER_R };
