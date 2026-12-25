// Third Rail to Hell glyph table: blackletter shapes cut from M4 Segment's slices.
//
// Each glyph is the 3 x 5 sign module, written as 5 rows of 3 cell codes ("/" between rows).
// A code says which slices of that cell are lit (see ../the-mf-el/slices.js for the cuts):
//   F    the whole cell
//   .    nothing
//   T R B L   triangles of the cell's X (top, right, bottom, left), in any mix: RB is a cut top-left corner
// B in one row over T in the next makes a diamond.
// Optional s: bands, polygons in cell units [[x, y], ...], y down; every slice whose center falls inside is lit.

const GLYPHS = {
  A: { m: 'RB F LB/F . F/F F F/F . F/TR . TL' },
  B: { m: 'F F LB/F . F/F F TLB/F . F/F F TL' },
  C: { m: 'RB F LB/F . ./F . ./F . ./TR F TL' },
  D: { m: 'F F LB/F . F/F . F/F . F/F F TL' },
  E: { m: 'RB F LB/F . ./F F L/F . ./TR F TL' },
  F: { m: 'RB F LB/F . T/F F L/F . ./TR . .' },
  G: { m: 'RB F LB/F . ./F RB F/F . F/TR F TL' },
  H: { m: 'RB . LB/F . F/F F F/F . F/TR . TL' },
  I: { m: '. RB ./. F ./R F L/. F ./. TL .' },
  J: { m: '. R F/. . F/. . F/B . F/TR F TL' },
  K: { m: 'RB . LB/F RB TL/F F ./F TR LB/TR . TL' },
  L: { m: 'RB . ./F . ./F . ./F . ./TR F TL' },
  M: { m: 'RB . LB/F LRB F/F T F/F . F/TR . TL' },
  N: { m: 'RB . LB/F LB F/F TR F/F . F/TR . TL' },
  O: { m: 'RB F LB/F . F/F . F/F . F/TR F TL' },
  P: { m: 'RB F LB/F . F/F F TL/F . ./TR . .' },
  Q: { m: 'RB F LB/F . F/F . F/TR F TL/. TR L' },
  R: { m: 'RB F LB/F . F/F F TL/F TR LB/TR . TL' },
  S: { m: 'RB F LB/F . T/TR F LB/B . F/TR F TL' },
  T: { m: 'RB F LB/T F T/. F ./. F ./. TL .' },
  U: { m: 'RB . LB/F . F/F . F/F . F/TR F TL' },
  V: { m: 'RB . LB/F . F/F . F/F RB TL/TR TL .' },
  W: { m: 'RB . LB/F . F/F B F/F TLR F/TR . TL' },
  X: { m: 'RB . LB/TR LBR TL/. F ./RB TLR LB/TR . TL' },
  Y: { m: 'RB . LB/F . F/TR F TL/. F ./. TL .' },
  Z: { m: 'RB F F/. RB TL/R F L/RB TL ./F F TL' },

  a: { m: '. . ./R F LB/RB F F/F . F/TR F F' },
  b: { m: 'RB . ./F . ./F F LB/F . F/F F TL' },
  c: { m: '. . ./RB F LB/F . ./F . ./TR F TL' },
  d: { m: '. . LB/. . F/RB F F/F . F/TR F F' },
  e: { m: '. . ./RB F LB/F RB F/F TL ./TR F TL' },
  f: { m: '. RB F/. F ./F F F/. F ./. TL .' },
  g: { m: '. . ./RB F F/F . F/TR F F/R F TL' },
  h: { m: 'RB . ./F . ./F F LB/F . F/TR . TL' },
  i: { m: '. B ./. T ./. F ./. F ./. TR TL' },
  j: { m: '. . B/. . T/. . F/B . F/TR F TL' },
  k: { m: 'RB . ./F RB TL/F F ./F TR LB/TR . TL' },
  l: { m: '. RB ./. F ./. F ./. F ./. TL .' },
  m: { m: '. . ./RB F LB/F F F/F T F/TR . TL' },
  n: { m: '. . ./RB F LB/F . F/F . F/TR . TL' },
  o: { m: '. . ./RB F LB/F . F/F . F/TR F TL' },
  p: { m: '. . ./F F LB/F . F/F F TL/TR . .' },
  q: { m: '. . ./RB F F/F . F/TR F F/. . TL' },
  r: { m: '. . ./RB F LB/F . T/F . ./TR . .' },
  s: { m: '. . ./RB F L/F LB ./. TR F/R F TL' },
  t: { m: '. RB ./F F F/. F ./. F ./. TR TL' },
  u: { m: '. . ./RB . LB/F . F/F . F/TR F F' },
  v: { m: '. . ./RB . LB/F . F/F RB TL/TR TL .' },
  w: { m: '. . ./RB . LB/F B F/F F F/TR T TL' },
  x: { m: '. . ./RB . LB/TR F TL/RB F LB/TR . TL' },
  y: { m: '. . ./RB . LB/F . F/TR F F/R F TL' },
  z: { m: '. . ./RB F F/. RB TL/RB TL ./F F TL' },

  0: { m: 'RB F LB/F T F/F . F/F B F/TR F TL' },
  1: { m: 'RB F ./. F ./. F ./. F ./R F L' },
  2: { m: 'RB F LB/. . F/RB F TL/F . ./F F TL' },
  3: { m: 'RB F LB/. . F/R F TLB/. . F/TR F TL' },
  4: { m: '. RB F/RB TL F/F F F/. . F/. . TL' },
  5: { m: 'F F L/F . ./F F LB/B . F/TR F TL' },
  6: { m: 'RB F LB/F . ./F F LB/F . F/TR F TL' },
  7: { m: 'RB F F/. . F/. RB TL/R F L/. TL .' },
  8: { m: 'RB F LB/F . F/R F L/F . F/TR F TL' },
  9: { m: 'RB F LB/F . F/TR F F/. . F/TR F TL' },

  ' ': { m: '. . ./. . ./. . ./. . ./. . .' },
  '.': { m: '. . ./. . ./. . ./. B ./. T .' },
  ',': { m: '. . ./. . ./. . ./. F ./. TL .' },
  ':': { m: '. B ./. T ./. . ./. B ./. T .' },
  ';': { m: '. B ./. T ./. . ./. F ./. TL .' },
  "'": { m: '. F ./. T ./. . ./. . ./. . .' },
  '"': { m: 'F . F/T . T/. . ./. . ./. . .' },
  '!': { m: '. F ./. F ./. T ./. B ./. T .' },
  '?': { m: 'RB F LB/. . F/. F TL/. B ./. T .' },
  '-': { m: '. . ./. . ./R F L/. . ./. . .' },
  '(': { m: '. RB ./. F ./R F ./. F ./. TR .' },
  ')': { m: '. LB ./. F ./. F L/. F ./. TL .' },
  '/': { m: '. . ./. . ./. . ./. . ./. . .', s: [[[2, 0], [3, 0], [3, 1], [1, 5], [0, 5], [0, 4]]] },
  '\\': { m: '. . ./. . ./. . ./. . ./. . .', s: [[[1, 0], [0, 0], [0, 1], [2, 5], [3, 5], [3, 4]]] },
  '+': { m: '. . ./. F ./F F F/. F ./. . .' },
  '=': { m: '. . ./F F F/. . ./F F F/. . .' },
  '_': { m: '. . ./. . ./. . ./. . ./F F F' },
  '·': { m: '. . ./. B ./. T ./. . ./. . .' },
  // the whole module lit: set it behind text in a dim color to show the unlit slices
  '█': { m: 'F F F/F F F/F F F/F F F/F F F' },
};

// The second version of each lowercase letter, switched on by the font's ss01 feature.
// Mostly the large, full-height one; b, d, f, h, k and l are tall already, so theirs is a different cut.
// Try a new one in words first: no version may read as another letter (an l with a crossbar is a t).
const ALTS = {
  a: { m: 'RB F LB/. . F/RB F F/F . F/TR F F' },
  b: { m: 'RB . ./F L ./F F LB/F . F/F F TL' },
  c: { m: 'RB F L/F . ./F . ./F . ./TR F L' },
  d: { m: '. . LB/. R F/RB F F/F . F/TR F F' },
  e: { m: 'RB F LB/F . F/F F TL/F . ./TR F TL' },
  f: { m: '. RB F/. F ./R F L/. F ./. TL .' },
  g: { m: 'RB F F/F . F/TR F F/. . F/R F TL' },
  h: { m: 'RB . ./F L ./F F LB/F . F/TR . TL' },
  i: { m: '. B ./. T ./. F ./. F ./. TL .' },
  j: { m: '. . B/. . T/. . F/. . F/R F TL' },
  k: { m: 'RB . ./F . F/F F TL/F . LB/TR . TL' },
  l: { m: '. RB ./. F ./. F ./. F ./. TR TL' },
  m: { m: 'RB F LB/F F F/F T F/F . F/TR . TL' },
  n: { m: 'RB F LB/F . F/F . F/F . F/TR . TL' },
  o: { m: 'RB F LB/F L F/F . F/F R F/TR F TL' },
  p: { m: 'RB . ./F F LB/F . F/F F TL/TR . .' },
  q: { m: 'RB F F/F . F/TR F F/. . F/. . TL' },
  r: { m: 'RB F LB/F . T/F . ./F . ./TR . .' },
  s: { m: 'RB F L/F . ./TR F LB/. . F/R F TL' },
  t: { m: '. RB ./R F L/. F ./. F ./. TR TL' },
  u: { m: 'RB . LB/F . F/F . F/F . F/TR F F' },
  v: { m: 'RB . LB/F . F/F . F/. . ./. . .', s: [[[0, 3], [1, 3], [1.5, 4], [1.5, 5], [1, 5]], [[3, 3], [2, 3], [1.5, 4], [1.5, 5], [2, 5]]] },
  w: { m: 'RB . LB/F B F/F F F/F F F/TR T TL' },
  x: { m: 'RB . LB/TR LBR TL/R F L/RB TLR LB/TR . TL' },
  y: { m: 'RB . LB/F . F/TR F F/. . F/TR F TL' },
  z: { m: 'RB F F/. RB TL/RB TL ./F . ./TR F TL' },
};

const NAMES = {
  ' ': 'space', '-': 'hyphen', '.': 'period', ',': 'comma', ':': 'colon', ';': 'semicolon', "'": 'quote', '"': 'double quote',
  '!': 'exclamation', '?': 'question', '/': 'slash', '\\': 'backslash', '(': 'paren left', ')': 'paren right', '+': 'plus', '=': 'equals',
  '_': 'underscore', '·': 'middle dot', '█': 'whole module',
};

module.exports = { GLYPHS, ALTS, NAMES };
