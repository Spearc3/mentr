# App visuals

26 selected PNG assets generated from the supplied green-and-gold illustration brief using **built-in imagegen**. The [latest supplied brief](brief.md) is included. Open [gallery.html](gallery.html) to browse every asset offline. Keep the HTML file beside its image folders.

## Contents and dimensions

| Group | Files | Native dimensions | Requested use |
|---|---:|---|---|
| Journey portraits | 9 | 941 × 1672 | 9:16 |
| Journey landscapes | 9 | 1672 × 941 | 16:9 |
| Route illustrations | 4 | 1254 × 1254 | 1:1, 512 px |
| Empty and error states | 3 | 1254 × 1254 | 1:1 |
| App icon | 1 | 1254 × 1254 | 1024 × 1024 |

These are original tool-native PNGs. Built-in imagegen exposes no exact-resolution parameter, and the returned dimensions differ from the requested production sizes. No pixel resizing or resampling has been applied. The journey ratios are close to, but not mathematically exact, 9:16 and 16:9. Final production exports at exact requested pixel sizes remain to be made.

The landscape journey images are generated responsive reframes of the portrait scenes rather than pixel-identical crops. They preserve the principal subject, palette and gold-thread motif, with small differences in scene details.

## Journey files

Both `-portrait.png` and `-landscape.png` exist for each basename below, under `journey/`.

| Stage | Basename |
|---|---|
| Welcome hero | `01-welcome` |
| Profile | `02-profile` |
| Advisor review | `03-advisor-review` |
| Matches unlocked | `04-matches-unlocked` |
| Application | `05-application` |
| Visa | `06-visa` |
| Getting ready | `07-getting-ready` |
| Arrival | `08-arrival` |
| Fully ready | `09-fully-ready` |

## Route files

| Route | Selected file |
|---|---|
| Study | [routes/study-v2.png](routes/study-v2.png) |
| Ausbildung | [routes/ausbildung-v2.png](routes/ausbildung-v2.png) |
| Skilled job | [routes/skilled-job.png](routes/skilled-job.png) |
| Short-term work | [routes/short-term-work-v2.png](routes/short-term-work-v2.png) |

Routes use an **opaque mist background**, one of the brief's permitted options. They are not transparent. Revised filenames identify selected, visually checked versions.

## Empty states and icon

- [states/matches-locked.png](states/matches-locked.png) — sealed envelope on mist.
- [states/no-internet.png](states/no-internet.png) — paper boat on still water.
- [states/all-passed.png](states/all-passed.png) — unlabeled compass with a gold line pointing onward.
- [icon/app-icon.png](icon/app-icon.png) — rising gold arc, pale gold sun and dark ridge on green. Full-bleed square background, with meaningful artwork placed within the central 80% for cropping.

The icon is a native generated asset and retains slight generated surface variation; exact flat-color/vector construction was not part of this raster generation pass.

## Style and review

The images follow the destination-and-goal rule: places and objects, with no applicant, testimonial person or advisor portrait. Scenes were visually reviewed for people, visible lettering, logos, flags, religious symbols, purple and watermarks. Targeted edits removed a tower finial from Study and lettering-like marks from the orchard hotel; the relevant prompts are retained below.

The requested palette is deep leaf green `#083B33`, tea green `#0E5A4C`, mist `#E8F1EC`, sunlit gold `#F4A62A` and pale gold `#FFD98A`. Generated gradients, grain and lighting contain tonal blends; the files are not restricted to five indexed pixel colors.

No optional motion clips were generated. The revised brief identifies 40 existing line icons and three existing small scenes in `src/ui/kit.tsx`. Its icon and two-tone spot-illustration prompts are guidance for future replacements or additions. All journey, route, empty-state and app-icon requests are unchanged in the revised brief, and the selected image set is the same.

## Exact prompts

- [journey/prompts-early.json](journey/prompts-early.json) — Welcome, Profile and Application.
- [journey/prompts-middle.json](journey/prompts-middle.json) — Advisor review and Matches unlocked.
- [journey/prompts-later.json](journey/prompts-later.json) — Visa, Getting ready, Arrival and Fully ready.
- [routes/prompts.json](routes/prompts.json) — initial selected route generation prompts.
- [routes/prompts-qa.json](routes/prompts-qa.json) — final Study and Short-term work refinements.
- [states/prompts.json](states/prompts.json) — empty-state prompts and refinements.
- [icon/prompts.json](icon/prompts.json) — app-icon prompt and refinement.

Prompt metadata may include provenance paths outside this folder. All selected image files themselves are included locally.

