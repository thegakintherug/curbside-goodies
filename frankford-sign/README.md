# frankford-sign

> **Work in progress, incomplete.** Some characters are confirmed against real signs; the rest are best guesses and may change. The [live catalog](https://thegakintherug.github.io/curbside-goodies/frankford-sign/#sure) marks which is which.

A font after the yellow segment signs inside Market-Frankford Line cars. Every character lights slices of one 3×5 cell module, with the dark slices showing through if you want them.

![A dark sign panel reading ALL STOPS-FRANKFORD and NEXT: 13TH ST in yellow segment letters](hero.svg)

Try it in the [live catalog](https://thegakintherug.github.io/curbside-goodies/frankford-sign/) or [download the font](https://thegakintherug.github.io/curbside-goodies/frankford-sign/frankford-sign.zip) (.zip: TTF, WOFF, CSS).

## Characters

A–Z (lowercase types the same capitals), 0–9, and `- . , : ; ' " ! ? / \ ( ) + = _ ·`. Plus `█`, the whole module lit, for drawing the unlit slices behind text.

## Use

**Install:** open `fonts/FrankfordSign-Regular.ttf` and install it. It shows up as *Frankford Sign*.

**On a page:**

```html
<link rel="stylesheet" href="frankford-sign.css">
<p class="frankford">NEXT: 13TH ST</p>
```

**As a lit sign**, with the dark slices behind the letters. The font is monospaced, so one `█` per character lines up exactly:

```html
<span class="frankford-sign">
  <span class="unlit" aria-hidden="true">█████████████</span>
  <span class="lit">NEXT: 13TH ST</span>
</span>
```

## How it's made

The module works like a figure-8 display: one quadrant, 1.5 × 2.5 cells, mirrored left to right and top to bottom. That quadrant is cut by an X in each cell, steeper cuts that run edge to edge (for V, Z, 7 and the slashes; not confirmed by a photo yet), and a rounded outer corner. The line where the left and right halves meet is a cut too, top to bottom, and ends the bar of the G (also unconfirmed). A glyph is a list of which slices are lit.

- `slices.js`: the quadrant's cuts. Add a cut and every glyph can use it.
- `glyphs.js`: each glyph as 5 rows of 3 cell codes (`F` full, `O` full with a rounded module corner, `T R B L` triangles of the X, plus bands for steep sides).
- `font.js`: turns lit slices into outlines and writes the TrueType and WOFF files. No dependencies.

```
node build.js
node verify.js
```

`build.js` writes `fonts/`, `frankford-sign.css`, `hero.svg`, `index.html` and the zip. `verify.js` reads the font back and checks its tables, checksums, character map and outlines.

Not affiliated with SEPTA.
