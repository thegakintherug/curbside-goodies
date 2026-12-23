# sticker-faces

37 flat, colorful smiley faces, one per mood. Each face is a colored circle with bold black features, drawn on a 100×100 grid.

![A sheet of scattered sticker faces in many sizes](hero.svg)

See the [full catalog](https://thegakintherug.github.io/curbside-goodies/sticker-faces/) or [download everything](https://thegakintherug.github.io/curbside-goodies/sticker-faces/sticker-faces.zip) (.zip).

## Faces

| Group | Faces |
|---|---|
| Happy | happy, love, proud, silly, wink, calm, relieved, excited, grateful |
| Down | sad, crying, bored, sleepy, sick, lonely, tired |
| Mad | angry, furious, frustrated, insulted, annoyed |
| Worried | anxious, scared, alarmed, embarrassed, shy, stressed |
| Thinking | neutral, curious, confused, surprised, overeager, overconfident, inspired, nostalgic, sarcastic, wired |

## Use

**CSS classes**

```html
<link rel="stylesheet" href="faces.css">
<i class="face face-happy" role="img" aria-label="Happy"></i>
```

`.face` is 1em, so it sits in text. Sizes: `face-sm` (16px), `face-md` (32px), `face-lg` (48px), `face-xl` (96px). Add `face-sticker` for a drop shadow.

**Sprite**

```html
<svg width="48" height="48"><use href="faces-sprite.svg#face-happy"/></svg>
```

**Single file**

```html
<img src="svg/face-happy.svg" alt="Happy" width="48">
```

## Build

All faces live in one table in `build.js`. Edit there, then:

```
node build.js
node verify.js
```

`build.js` writes `svg/`, `faces-sprite.svg`, `faces.css`, `index.html`, and `goodie.json` (the page as data, read by other sites that show this set). `verify.js` checks counts, unique colors, and that every file is valid standalone SVG.
