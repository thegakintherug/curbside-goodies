// M4 Segment glyph table.
//
// Each glyph is the 3 x 5 sign module, written as 5 rows of 3 cell codes ("/" between rows).
// A code says which slices of that cell are lit (see slices.js for the cuts):
//   F    the whole cell, square corner and all
//   O    the whole cell, but a module corner stays rounded
//   .    nothing
//   T R B L   triangles of the cell's X (top, right, bottom, left), in any mix: TLB is a notch on the right
// Optional s: bands, polygons in cell units [[x, y], ...], y down; every slice whose
// center falls inside is lit. V, Z and the slashes use bands for their steep sides.
// Lowercase letters use the capitals.

const GLYPHS = {
  A: { m: 'O F O/F . F/F F F/F . F/F . F' },
  B: { m: 'F F O/F . F/F F TLB/F . F/F F O' },
  C: { m: 'O F O/F . F/F . ./F . F/O F O' },
  D: { m: 'F F O/F . F/F . F/F . F/F F O' },
  E: { m: 'F F F/F . ./F F ./F . ./F F F' },
  F: { m: 'F F F/F . ./F F ./F . ./F . .' },
  G: { m: 'O F O/F . ./F R F/F . F/O F O' },
  H: { m: 'F . F/F . F/F F F/F . F/F . F' },
  I: { m: '. F ./. F ./. F ./. F ./. F .' }, // same as 1 on the sign
  J: { m: '. . F/. . F/. . F/F . F/O F O' },
  K: { m: 'F . F/F RB TL/F TLR LB/F . F/F . F' },
  L: { m: 'F . ./F . ./F . ./F . ./F F F' },
  M: { m: 'F . F/F LBR F/F T F/F . F/F . F' },
  N: { m: 'F . F/F LB F/F TR F/F . F/F . F' },
  O: { m: 'O F O/F . F/F . F/F . F/O F O' },
  P: { m: 'F F O/F . F/F F TL/F . ./F . .' },
  Q: { m: 'O F O/F . F/F LB F/F TR F/O F F' },
  R: { m: 'F F O/F . F/F F TLB/F . F/F . F' },
  S: { m: 'O F O/F . ./TR F LB/. . F/O F O' },
  T: { m: 'F F F/. F ./. F ./. F ./. F .' },
  U: { m: 'F . F/F . F/F . F/F . F/O F O' },
  V: { m: 'F . F/F . F/F . F/. . ./. . .', s: [[[0, 3], [1, 3], [1.5, 4], [1.5, 5], [1, 5]], [[3, 3], [2, 3], [1.5, 4], [1.5, 5], [2, 5]]] },
  W: { m: 'F . F/F . F/F B F/F TLR F/F . F' },
  X: { m: 'F . F/F . F/TRB F TLB/F . F/F . F' },
  Y: { m: 'F . F/F . F/TR F TL/. F ./. F .' },
  Z: { m: 'F F F/. . ./. . ./. . ./F F F', s: [[[1.5, 1], [3, 1], [1.5, 4], [0, 4]]] },

  0: { m: 'O F O/F . F/F . F/F . F/O F O' },
  1: { m: '. F ./. F ./. F ./. F ./. F .' },
  2: { m: 'O F O/. . F/RB F TL/F . ./F F F' },
  3: { m: 'O F O/. . F/. F TLB/. . F/O F O' },
  4: { m: 'F . F/F . F/F F F/. . F/. . F' },
  5: { m: 'F F F/F . ./F F LB/. . F/O F O' },
  6: { m: 'O F O/F . ./F F LB/F . F/O F O' },
  7: { m: 'F F F/. . F/. RB TL/. F ./. F .' },
  8: { m: 'O F O/F . F/TRB F TLB/F . F/O F O' },
  9: { m: 'O F O/F . F/TR F F/. . F/O F O' },

  ' ': { m: '. . ./. . ./. . ./. . ./. . .' },
  '-': { m: '. . ./. . ./F F F/. . ./. . .' },
  '.': { m: '. . ./. . ./. . ./. . ./. F .' },
  ',': { m: '. . ./. . ./. . ./. F ./. TL .' },
  ':': { m: '. . ./. F ./. . ./. F ./. . .' },
  ';': { m: '. . ./. F ./. . ./. F ./. TL .' },
  "'": { m: '. F ./. F ./. . ./. . ./. . .' },
  '"': { m: 'F . F/F . F/. . ./. . ./. . .' },
  '!': { m: '. F ./. F ./. F ./. . ./. F .' },
  '?': { m: 'O F O/. . F/. F TL/. . ./. F .' },
  '/': { m: '. . ./. . ./. . ./. . ./. . .', s: [[[2, 0], [3, 0], [3, 1], [1, 5], [0, 5], [0, 4]]] },
  '\\': { m: '. . ./. . ./. . ./. . ./. . .', s: [[[1, 0], [0, 0], [0, 1], [2, 5], [3, 5], [3, 4]]] },
  '(': { m: '. RB ./. F ./. F ./. F ./. TR .' },
  ')': { m: '. LB ./. F ./. F ./. F ./. TL .' },
  '+': { m: '. . ./. F ./F F F/. F ./. . .' },
  '=': { m: '. . ./F F F/. . ./F F F/. . .' },
  '_': { m: '. . ./. . ./. . ./. . ./F F F' },
  '·': { m: '. . ./. . ./. F ./. . ./. . .' },
  // the whole module lit: set it behind text in a dim color to show the unlit slices
  '█': { m: 'F F F/F F F/F F F/F F F/F F F' },
};

const NAMES = {
  ' ': 'space', '-': 'hyphen', '.': 'period', ',': 'comma', ':': 'colon', ';': 'semicolon', "'": 'quote', '"': 'double quote',
  '!': 'exclamation', '?': 'question', '/': 'slash', '\\': 'backslash', '(': 'paren left', ')': 'paren right', '+': 'plus', '=': 'equals',
  '_': 'underscore', '·': 'middle dot', '█': 'whole module',
};

// How sure we are of each glyph. SEEN: matches a real sign, from a photo or seen in person (8). LOOK: a guess with a
// specific doubt. Anything in neither is a guess that follows plainly from confirmed glyphs.
// When a sign confirms one, move it to SEEN.
const SEEN = 'ABDEFGHIKLMNOPRSTUX012345689-:';
const LOOK = {
  C: 'Closed or open side is a toss-up, needs a photo',
  Q: 'Tail is a guess, drawn like the diagonal of the N',
  V: 'Uses the unconfirmed steep cut',
  W: 'Drawn as the M flipped',
  Y: 'Fits a blurry photo, needs a sharp one',
  Z: 'Uses the unconfirmed steep cut',
  7: 'Bend is a guess, drawn like the arm of the K',
  ',': 'Slanted tail is a guess',
  ';': 'Slanted tail is a guess',
  '?': 'Hook shape is a guess',
  '/': 'Uses the unconfirmed steep cut',
  '\\': 'Uses the unconfirmed steep cut',
  '(': 'Slim with angled ends, so it does not read as a C',
  ')': 'Slim with angled ends, like the left one',
};
const status = ch => SEEN.includes(ch) ? 'seen' : LOOK[ch] ? 'look' : 'unseen';

module.exports = { GLYPHS, NAMES, LOOK, status };
