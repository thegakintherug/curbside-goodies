# The MF El

> **Work in progress, incomplete.** Some characters are confirmed against real signs; the rest are best guesses and may change. The [live catalog](https://thegakintherug.github.io/curbside-goodies/the-mf-el/#sure) marks which is which.

**M4 Segment** is a font after the yellow segment signs inside Market-Frankford Line cars. Every character lights slices of one 3×5 cell module, with the dark slices showing through if you want them.

![A dark sign panel reading ALL STOPS-FRANKFRD and NEXT: 13TH ST in yellow segment letters](hero.svg)

The M4 display is 18 blocks.

Try it in the [live catalog](https://thegakintherug.github.io/curbside-goodies/the-mf-el/) or [download the font](https://thegakintherug.github.io/curbside-goodies/the-mf-el/m4-segment.zip) (.zip: TTF, WOFF, CSS).

## Characters

A–Z (lowercase types the same capitals), 0–9, and `- . , : ; ' " ! ? / \ ( ) + = _ ·`. Plus `█`, the whole module lit, for drawing the unlit slices behind text.

## Use

**Install:** open `fonts/M4Segment-Regular.ttf` and install it. It shows up as *M4 Segment*.

**On a page:**

```html
<link rel="stylesheet" href="m4-segment.css">
<p class="m4-segment">NEXT: 13TH ST</p>
```

**As a lit sign**, with the dark slices behind the letters. The font is monospaced, so one `█` per character lines up exactly:

```html
<span class="m4-sign">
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

`build.js` writes `fonts/`, `m4-segment.css`, `hero.svg`, `slice-map.svg`, `index.html`, `goodie.json` (the page as data, read by other sites that show this font) and the zip. `verify.js` reads the font back and checks its tables, checksums, character map and outlines.

Not affiliated with SEPTA.
