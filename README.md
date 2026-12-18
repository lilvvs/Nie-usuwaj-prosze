# Florilegium

A generative typographic flower for a website hero. The flower is built entirely from
the phrase **“I love you”** in 134 languages, rendered as thousands of individual text
fragments on an HTML canvas. A bud forms and unfolds into a layered bloom, tilting from a
front view into a 3/4 top view as it opens.

No images, video, GIFs or external assets are used. Everything is procedural.

## Run it

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.

There is no build step and no dependency.

## Files

| File | Responsibility |
| --- | --- |
| `index.html` | Hero markup, canvas, accessible labels, minimal UI frame |
| `style.css` | Layout, typography, responsive rules, reduced-motion rules |
| `translations.js` | Multilingual “I love you” dataset and botanical vocabulary |
| `script.js` | Renderer, flower geometry, petals, particles, animation |

`script.js` is organised into `View`, `TranslationManager`, `TextParticle`, `Petal`,
`Flower`, `Stem`, `Leaf` and `AnimationController`, followed by the boot section.

## How it works

1. **Geometry.** Each petal is a parametric surface. `u` runs from the petal base to its
   tip, `v` runs across its width. A profile function gives the petal its rounded,
   organic silhouette.
2. **Two states.** Every text fragment stores a closed position (wrapped tightly around
   the bud) and an open position (spread outward in the bloom), plus tangents for text
   orientation. The animation interpolates each fragment between these states with a
   per-petal delay and easing, so petals open independently.
3. **Text population.** Each petal is sampled in rows and columns. A translation is
   chosen for every fragment, with shorter phrases near petal edges. Font size, opacity,
   colour, weight and phase are varied per fragment. Phrases are fitted to the local
   petal width at draw time, so text is arranged rather than clipped.
4. **Depth.** Positions are projected with a mild perspective and a camera that starts
   front-on, then tilts to a 3/4 top view during the bloom (pitch ≈ 38°, yaw ≈ 14°).
   Petals are depth-sorted before drawing, and fragments are faded and scaled by depth.
   Outer petals stay light rose while the inner layers fall into a darker wine core.
5. **Painted light.** Fragments near a petal's rim are smaller, paler and lighter in
   weight, and their text runs along the outline instead of the petal's length, while a
   darker crease band just inside the rim separates overlapping petals.
6. **Rendering.** A single `requestAnimationFrame` loop draws the scene. Where WebGL
   is available, glyphs are cached in a texture atlas and drawn as batched textured
   quads (one draw call per frame); otherwise a Canvas 2D path draws them directly.
   No objects are allocated per frame, and rendering pauses when the hero is
   off-screen or the tab is hidden.

## Timeline

| Time | Phase |
| --- | --- |
| 0 – 1.2 s | Scattered fragments gather into a closed bud |
| 1.2 – 2.2 s | The bud tightens and darkens while the camera starts to tilt |
| 2.2 – 3.1 s | The burst: outer petals open first, inner rings follow |
| 3.1 – 4.3 s | Settle as the camera reaches its 3/4 view |
| 4.3 – 5.3 s | Quality restores to full density over the settled bloom |
| 5.4 s + | Idle: the settled frame is cached and swayed as a single cheap blit |

## Customising

Most knobs live in `CONFIG` at the top of `script.js`:

- `flower.layers` – petal count, length, width, cup, tilt, depth, base radius
- `flower.bud` – bud height, radius and wrap
- `text` – fragment density, size range, limits, and `snapRatio` (share of
  axis-aligned text; lower it for more rotated text at a performance cost)
- `view` – how much of the viewport the flower fills, the DPR/render scale, the
  pixel budget and the content box used to size the canvas
- `camera` – when the tilt starts/ends and the final pitch/yaw (front view → 3/4 top view)
- `timing` – bloom start/end and settle time
- `colors.pinks` / `colors.greens` – palettes
- `seed` – changes the deterministic flower shape

The `Stem` and `Leaf` components are still in `script.js` but are no longer mounted:
the hero shows the flower alone.

Adding a language only requires an entry in `translations.js`:

```js
{ lang: "Esperanto", text: "Mi amas vin", script: "Latin" }
```

The stem and leaves use `GROWTH_WORDS` in the same file.

## Accessibility

- The canvas has `role="img"` and a descriptive `aria-label`, plus fallback text.
- `prefers-reduced-motion` is respected: the final bloom is drawn immediately and the
  animation loop is not started.
- All controls are real DOM buttons with focus styles and visible labels.

## Performance notes

- Fragment budget adapts to viewport area; low-core/low-memory devices get fewer.
- The canvas is sized to the flower's content box instead of the viewport, and the
  backing store is capped by a fixed pixel budget (`view.maxPixels`), so compositing
  cost stays bounded on large or high-DPI screens.
- Most text is locked to 0°/90°: rotated glyph rasterisation is dramatically more
  expensive than axis-aligned text, and the weave still reads organically.
- Fonts are quantised to 2 px steps, and fragments are grouped by font weight/size/colour
  inside each petal, so canvas state changes are rare instead of per fragment.
- The canvas context is opaque (`alpha: false`) and the CSS glow filter was removed.
- During bloom the text-size ramp is delayed until petals have spread, reducing overdraw.
- Petal clipping was removed entirely: phrases are fitted to the local petal width instead,
  which is both cheaper and keeps every word whole.
- The camera tilt foreshortens the bloom vertically, cutting the flower's screen area by
  roughly `cos(pitch)` as it opens.
- Adaptive quality samples real frame time continuously and latches the text density down during the animation on slower devices; the final hero returns to full density.
- Once the bloom has settled, the finished frame is cached and drawn as a single
  transformed blit, so idle motion costs almost nothing. The cache is painted with a
  detail-only pass (the fragments trimmed from the animated budget), so the final
  flower is far denser than anything drawn during the animation.
- The animation pauses when the hero leaves the viewport or the document is hidden.

## Fonts

The canvas uses a broad system serif stack with fallbacks for Latin, Cyrillic, Greek,
Arabic, Hebrew, Devanagari, Thai, CJK, Hangul and more. For the most complete script
coverage, install the Noto families (or similar) on the target system.

## Debug API

`window.FlowerHero` exposes:

```js
FlowerHero.replay();    // restart the bloom
FlowerHero.seek(6.5);   // pause and render a specific moment
FlowerHero.play();      // resume
FlowerHero.pause();     // pause
FlowerHero.stats();     // petal/fragment counts and the last frame bounds
FlowerHero.time;        // current animation time
```

## Browser support

Modern evergreen browsers with Canvas 2D, `IntersectionObserver` and
`requestAnimationFrame`. No polyfills are required.
