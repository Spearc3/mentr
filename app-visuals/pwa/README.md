# PWA image handoff

Use the files in this folder in the app. The separate PNG master archive retains the original high-resolution artwork and transparent cutouts.

## Delivery

- 206 WebP files: 125 scene/illustration/icon layouts plus 81 transparent counterparts when the set is complete.
- Total image payload: 16.62 MB, 95.5% smaller than the corresponding PNG sources.
- Icons: 144 × 144 pixels, suitable for 32–48 CSS pixel controls at high display density. Average 2.9 KB per file.
- Square illustrations: 640 × 640 pixels, suitable for visual cues displayed around 160–320 CSS pixels.
- Journey and panel scenes: original 941 × 1672 portrait or 1672 × 941 landscape resolution, compressed without upscaling.
- Transparency is preserved through WebP export and checked against the resized PNG alpha channel.

The gallery shows icons at 32 and 48 CSS pixels and supports light/dark backdrops. `manifest.json` lists exact dimensions, byte sizes, transparency and original PNG filenames for every asset.

## App use

Copy the required folders into the app's public image directory. Prefer `transparent/icons/` when the app supplies its own tile background. Deep green glyphs need a contrasting surface; a mist tile can be drawn by the app in dark mode. The corresponding `icons/` files include their mist background.

Load images for the active screen and cache them as they are used. Avoid precaching this entire library on first launch. Give images their intended width and height to keep the layout stable. The filenames match the supplied brief; PNG originals use the same relative path with a `.png` extension.

The portrait/landscape scene pairs are generated matching reframes, so small scene details can differ. Generated transparent counterparts may also differ slightly in texture or object placement from their mist-background source. The user's explicitly preferred original welcome portrait is retained as the master.

The arrival portrait received a one-pixel height normalization during technical export to match the requested 941 × 1672 canvas. Its unnormalized raster is retained locally, and the export adjustment is recorded with the PNG masters.

## Scope and production

The brief contains 42 icons, 39 other square visual cues and 22 scene subjects shown in two orientations. Transparent versions add file alternatives for the 81 square assets; they do not add app screens. Original imagery and background extraction used built-in imagegen. WebP export preserves the illustration design while reducing runtime dimensions and file size. The approved abstract profile, medical cross, currency and plain non-national flag pictograms are retained.

The files are ready to integrate. This workspace contains no PWA source application, so app integration and live-device performance have not been tested here.
