## Style block

> Editorial digital illustration, layered paper-cut depth with soft atmospheric gradients, gentle grain, calm and hopeful dusk light. Palette only: deep leaf green #083B33, tea green #0E5A4C, mist #E8F1EC, sunlit gold #F4A62A, pale gold #FFD98A. One thin glowing gold line runs through the scene. No text, no letters, no logos, no flags, no religious symbols, no watermark. Not photorealistic, not 3D plastic, no purple.

**Subject rule:** show the destination and the goal, never the applicant. Scenes are places in Germany and what people are reaching for: campuses, workshops, workplaces, towns and first homes. Leave people out, and never use a generated person as a testimonial or a named advisor.

## Journey scenes (9:16, also make a 16:9 crop)

| Use | Prompt |
|---|---|
| Welcome hero | A German town at golden hour seen from a hillside, half-timbered houses, a university tower, a tram line and vineyards. The glowing gold line rises from the foreground and runs through the town to the horizon. No people. |
| Profile | A clean empty desk by a window overlooking a German town, an open notebook, a neat stack of blank pages, the gold line leading from the notebook out of the window. No people. |
| Advisor review | A warm-lit desk seen from above, one blank document under a lamp, a small tick mark forming in the gold line, quiet and reassuring. No people. |
| Matches unlocked | Three softly glowing blank cards rising from an open paper envelope like lanterns, each showing a tiny silhouette: a campus, a workshop, an office. The gold line loops through them. |
| Application | A letterbox on a German house at morning, one blank envelope arriving, the gold line trailing behind it. No people. |
| Visa | A plain closed booklet with no emblem on a table beside a neat folder, morning light, the gold line wrapped once around it like a ribbon. |
| Getting ready | An airport departure hall at sunrise seen through tall glass, a single suitcase, the gold line running along the floor to a waiting plane. No people. |
| Arrival | A German town street in early autumn, cobblestones, yellow leaves, a tram approaching, the gold line running along the tram wire. No people. |
| Fully ready | A small German apartment at evening, warm lamp, a desk with a work badge and a set of keys, the town lit outside, the gold line resting in a calm circle on the windowsill. No people. |

## Route illustrations (1:1, 512 px, transparent or mist background)

Add to the style block: *single centred object or place, generous empty space, simple shapes, no people.*

| Route | Prompt |
|---|---|
| Study | A German university lecture hall with rising rows of empty seats and tall windows, the gold line running along the steps to the front. |
| Ausbildung | A bright training workshop with a workbench, tools on the wall and a small industrial robot arm, the gold line running along a cable. |
| Skilled job | A modern German workplace with a desk, a screen and a view of an engineering hall, the gold line linking the two. |
| Short-term work | An orchard in rows under a low sun with a ladder and full apple crates, a small alpine hotel on the hill behind, the gold line curving around the sun. |

## Empty and error states (1:1)

| State | Prompt |
|---|---|
| Matches locked | A closed paper envelope sealed with a small gold dot, resting on mist, calm. |
| No internet | A paper boat waiting on a still lake under mist, gold line slack on the water. |
| All passed | A compass on a table with the gold line pointing to a new direction. |

## In-app icons

The app already includes 40 matching line icons in `src/ui/kit.tsx`, covering fields, documents, journey stages, guide topics and navigation, plus three small scenes for empty and waiting screens. Use this prompt only to replace one or add more. Recraft works well because it exports SVG.

> Minimal line icon, 24 by 24 grid, 1.8 px stroke, rounded caps and joins, no fill, single colour #0E5A4C, no background, no text. Subject: [subject].

Subjects for later: health insurance card, bank card, tram, house key, residence permit card, calendar, language course, phone call, town hall, tax form.

For small scenes, use the style block with:

> Small two-tone spot illustration on a pale mist circle, simple flat shapes, one gold accent, no people. Subject: [sealed envelope / document with a clock / signpost].

## App icon (1024 by 1024)

> Flat app icon. Deep leaf green #083B33 background, one bold gold #F4A62A arc rising left to right like a rising path, a pale gold sun above its right end, a single darker green ridgeline at the bottom. No text. Keep everything inside the central 80% for maskable cropping.

## Short motion clips (optional, for Veo, Runway or Canva)

- **Splash, 3 seconds, seamless:** "Slow parallax of a German town skyline in layers at golden hour, a gold line draws itself left to right, the sun rises slightly, camera still."
- **Ready, 4 seconds:** "A lamp-lit apartment window at dusk, town lights come on outside, a gold line settles into a circle on the windowsill."

## Motion rules already built in

| Moment | Behaviour |
|---|---|
| Welcome | Ridgelines rise, then the gold thread draws across the sky over 2.2 s |
| Questions | Direction-aware slide, the thread fills, each choice springs in a tick |
| Match Factor | Ring draws and the number counts up together over 1.3 s |
| Matches | Cards stack and rise, drag tilts the card, a stamp fades in, a release flings it away |
| Journey | The gold thread grows down the timeline as stages complete |
| Navigation | Tab and language highlights glide with a shared spring |
| Everywhere | `prefers-reduced-motion` is respected |