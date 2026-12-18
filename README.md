# Florilegium

A generative flower made entirely of text. Thousands of typographic fragments, in 134
languages, gather into a bud and bloom into a layered 3D flower you can tune and export.

Made by [Y3Design](https://y3.design/).

## Features

- **Text-built flower** – every petal, filament and core is individual text fragments, no images or video anywhere
- **134 languages** of the phrase "I love you", with script-aware font fallbacks
- **Three flower types** – Default, Lotus (yellow core) and Spider Lily (long filaments with anthers)
- **Live tuner** – text, glow, light, detail, hue and saturation
- **1080 × 1080 PNG export** with a progress loader
- **Camera tilt** – starts front-on and eases into a 3/4 top view as the flower opens
- **Cursor-reactive** – the flower follows the pointer and eases back when it stops
- **WebGL renderer** with a Canvas 2D fallback
- **Responsive** – desktop, tablet, mobile, portrait and landscape
- **Accessible** – respects `prefers-reduced-motion`, labelled canvas, real buttons
- **Custom 404 page**
- No dependencies, no build step, no frameworks

## Run it

Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

## Files

| File | What it is |
| --- | --- |
| `index.html` | The page |
| `style.css` | All styling |
| `script.js` | Flower geometry, tuner, renderer |
| `translations.js` | The language data |
| `404.html` | Not-found page |
| `florilegiumFlower.png` | Favicon and share card |

## Deploying

It's a static site – drop it on GitHub Pages, Netlify, Cloudflare Pages or any static
host. For GitHub Pages: push the files, then Settings → Pages → deploy from the `main`
branch root.

## Notes

- The flower is deterministic per seed; a random seed is chosen on each load.
- WebGL is used when available; the 2D fallback keeps everything working without it.
