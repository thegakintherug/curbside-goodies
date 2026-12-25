# Third Rail to hELl

**Third Rail to Hell** is a blackletter font for a sign you shouldn't board under. It lights the same slices as [M4 Segment](https://github.com/thegakintherug/curbside-goodies/tree/main/the-mf-el), the font after the signs inside Market-Frankford Line cars, but in blood red, and it was never on a train.

![A dark sign reading THIRD RAIL TO HELL in blood red blackletter. It flickers until only HELL is lit, then only EL, then goes dark.](hero.svg)

Try it in the [live catalog](https://thegakintherug.github.io/curbside-goodies/third-rail-to-hell/) or [download the font](https://thegakintherug.github.io/curbside-goodies/third-rail-to-hell/third-rail-to-hell.zip) (.zip: TTF, WOFF, CSS).

## Characters

A–Z, a–z, 0–9, and `- . , : ; ' " ! ? / \ ( ) + = _ ·`. Plus `█`, the whole module lit, for drawing the unlit slices behind text.

Every lowercase letter has a second version. Mix them with the capitals as you like.

## Use

**Install:** open `fonts/ThirdRailtoHell-Regular.ttf` and install it. It shows up as *Third Rail to Hell*. The second lowercase is a stylistic set named *Alternate lowercase*, in apps that support those.

**On a page:**

```html
<link rel="stylesheet" href="third-rail-to-hell.css">
<p class="third-rail-to-hell">Abandon all hope</p>
<p class="third-rail-to-hell">Abandon <span class="hell-alt">all</span> hope</p>
```

`hell-alt` switches to the second lowercase, for a whole line or a single letter.

**As a lit sign**, with the dark slices behind the letters. The font is monospaced, so one `█` per character lines up exactly:

```html
<span class="hell-sign">
  <span class="unlit" aria-hidden="true">████</span>
  <span class="lit">h<span class="hell-hot">EL</span>l</span>
</span>
```

## The sign

`hero.svg` flickers from everything lit, to HELL, to EL, to dark. `hero-el.svg` goes straight to EL and stays there. Both hold still on EL for anyone who has motion turned off.

## How it's made

- `glyphs.js`: each glyph as 5 rows of 3 cell codes, and the second version of each lowercase letter.
- `build.js`: the page, the signs and the CSS. The slices and the font writer come from [the-mf-el](https://github.com/thegakintherug/curbside-goodies/tree/main/the-mf-el), so a change to its `slices.js` reaches both fonts: rebuild both.

```
node build.js
node verify.js
```

`build.js` writes `fonts/`, `third-rail-to-hell.css`, `hero.svg`, `hero-el.svg`, `index.html`, `goodie.json` (the page as data, read by other sites that show this font) and the zip. `verify.js` reads the font back and checks its tables, character map, outlines and alternates.

Not affiliated with SEPTA.
