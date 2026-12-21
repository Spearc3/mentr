# Mentr visuals and motion

Every picture and icon in the app comes from the image pipeline. Nothing is drawn in code.

- **Masters** live in `app-visuals/`. The current set is the 206-file handoff in `app-visuals/pwa/`, plus the four route pictures, three state pictures and the app icon from the first set.
- **`npm run visuals`** turns the masters into what the app ships in `public/art/`: each painted scene in five sizes, each square picture in two, each icon in deep green and in a pale mint for dark surfaces, and a 20 px preview of every scene that shows instantly while the full painting loads.
- **To change a picture**, replace its master and run the script. The full list of what exists, with file names and prompts, is in `app-visuals/design-handoff.md`.

The prompts below are the originals for the journey scenes, routes, states and app icon.

**Paste the style block in front of every image prompt.** Generate the Sinhala and Tamil text in the app, never inside an image, because image models garble those scripts.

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

All 42 icons, including the menu, come from the pipeline as filled emblems. The prompt block for them is in `app-visuals/design-handoff.md`, section 8. The mint versions for dark mode are derived from them by the build script: the green body is lightened and the gold accent is kept.

## App icon (1024 by 1024)

> Flat app icon. Deep leaf green #083B33 background, one bold gold #F4A62A arc rising left to right like a rising path, a pale gold sun above its right end, a single darker green ridgeline at the bottom. No text. Keep everything inside the central 80% for maskable cropping.

## Short motion clips (optional, for Veo, Runway or Canva)

- **Splash, 3 seconds, seamless:** "Slow parallax of a German town skyline in layers at golden hour, a gold line draws itself left to right, the sun rises slightly, camera still."
- **Ready, 4 seconds:** "A lamp-lit apartment window at dusk, town lights come on outside, a gold line settles into a circle on the windowsill."

## How the app moves

The app is one continuous place, and moving through it should feel like travelling rather than switching pages.

| Moment | Behaviour |
|---|---|
| Backdrop | Each screen names the place it belongs to. A diffused view of that place sits behind everything and dissolves to the next one |
| Screen changes | Camera moves through one space. Forward: the old screen passes by while the next comes up from the distance. Back reverses it. Menu sections turn in from the side. The final screen rises |
| Paintings | Settle in with a slow push, shift against the mouse, shift with the tilt of an Android phone, and fall behind the page on scroll. Light drifts through the larger ones |
| Choices | Tiles stand up out of the page one after another. They lean toward the pointer or the finger, and the pictured object lifts off the tile when chosen |
| Match Factor | The ring draws and the number counts up together, with a point of light leading the arc |
| Matches | A deck with real depth. The top card turns in the hand as it is dragged and flies off on release |
| Journey | A row of places that bends away on both sides. The middle one faces the viewer, and its tasks sit below |
| Stage arrivals | Reaching a new stage fills the screen with the next place, the gold thread runs on to it, and the candidate steps through when ready |
| Documents | An added paper turns once in the hand and gains its tick |
| Everywhere | With "reduce motion" switched on, all of this holds still and screens simply cross-fade. iPhones do not use tilt, because Safari would ask permission with a system prompt |
