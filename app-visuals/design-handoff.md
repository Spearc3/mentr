# Mentr design handoff: all remaining visuals

Generate every asset below in the same pipeline and style as the 26 assets already in this folder. Those 26 are the visual reference. Match them, especially `routes/ausbildung-v2.png` for square assets and `journey/02-profile-landscape.png` for wide assets.

**Total: 107 assets: 65 illustrations and 42 icons.**

## Style block

Put this in front of every prompt in sections 1 to 7. Section 8 has its own icon block.

> Editorial digital illustration, layered paper-cut depth with soft atmospheric gradients, gentle grain, calm and hopeful dusk light. Palette only: deep leaf green #083B33, tea green #0E5A4C, mist #E8F1EC, sunlit gold #F4A62A, pale gold #FFD98A. One thin glowing gold line runs through the scene. No text, no letters, no numbers, no logos, no flags, no religious symbols, no watermark. Not photorealistic, not 3D plastic, no purple.

## Rules for every asset

- **Subject:** show places, objects and goals in Germany. No people, hands or faces.
- **Tone:** professional, refined and calm. Never cute, cartoonish, childish or busy.
- **Square assets:** add this after the style block: *Single centred subject in an irregular soft-edged vignette, generous empty space, opaque mist background #E5F0EB, no people.*
- **Wide and tall assets:** full-bleed scene, with the main subject in the centre 60% so it survives cropping.
- **Readability:** each square asset appears as small as 160 px, so keep the subject simple and bold.
- **Consistency within a set:** assets in one group must feel like one series, with the same camera angle, scale and light.

## Output

Save PNGs in `app-visuals/handoff/<folder>/` using the exact file names below.

| Type | Native size | Ratio |
|---|---|---:|
| Square, including icons | 1254 × 1254 | 1:1 |
| Wide | 1672 × 941 | 16:9 |
| Tall | 941 × 1672 | 9:16 |

## 1. Which field fits you best? (8 square, `handoff/fields/`)

| File | Prompt |
|---|---|
| `field-engineering.png` | A precision engineering bench with interlocking steel gears, a drawing board and a small machined part, the gold line tracing the gears. |
| `field-it.png` | A quiet developer desk with a laptop, a second screen showing abstract glowing shapes only, and a small server rack, the gold line running along a cable. |
| `field-health.png` | A bright modern hospital corridor with an empty bed, a monitor and a window onto trees, the gold line running along the floor. |
| `field-business.png` | A calm meeting table with a closed folder, a tablet showing an abstract rising chart without numbers, and a city view, the gold line following the chart. |
| `field-hospitality.png` | An elegant hotel reception with a brass bell, a set restaurant table beyond and a warm pendant lamp, the gold line running along the counter. |
| `field-trades.png` | A master craftsman's workshop with a timber frame, hand tools on a wall and a neat toolbox, the gold line running along a spirit level. |
| `field-agri.png` | Ordered green crop rows under a low sun with a modern tractor in the distance, the gold line following one furrow. |
| `field-other.png` | A signpost with blank arms at a fork in a German country lane, the gold line choosing one path. |

## 2. What is your highest qualification? (5 square, `handoff/qualifications/`)

Make these a rising series, each more accomplished than the last.

| File | Prompt |
|---|---|
| `edu-ol.png` | One closed school exercise book on a wooden desk beside a pencil, the gold line as a bookmark. |
| `edu-al.png` | A neat stack of three textbooks with a pair of reading glasses, the gold line threading between the pages. |
| `edu-diploma.png` | A rolled diploma with a plain ribbon beside a set square and a small tool, the gold line as the ribbon. |
| `edu-bachelor.png` | A graduation cap resting on a closed book at a university window, the gold line as the tassel. |
| `edu-master.png` | A graduation cap with a plain gold medal on a tall stack of bound theses in a library alcove, the gold line as the medal ribbon. |

## 3. How is your German? and How is your English? (6 square, `handoff/languages/`)

The same desk seen from the same angle in all six. Only the objects grow.

| File | Level | Prompt |
|---|---|---|
| `level-none.png` | None yet | One blank open notebook and one pen on an otherwise empty desk, the gold line resting beside it. |
| `level-a1.png` | A1 | A blank notebook with a small fan of blank word cards. |
| `level-a2.png` | A2 | A small open phrasebook with blank pages and a coffee cup. |
| `level-b1.png` | B1 | A newspaper with abstract grey blocks in place of text, a phrasebook and a tram ticket with no markings. |
| `level-b2.png` | B2 | A laptop, a blank lecture notebook and a small stack of work folders. |
| `level-c1.png` | C1 | A tall bookshelf behind a desk with an open book, a laptop and a framed blank certificate. |

## 4. Could you show the money a visa requires? (3 square, `handoff/funds/`)

The same glass jar from the same angle in all three.

| File | Prompt |
|---|---|
| `funds-full.png` | A glass jar full of plain gold coins with no markings on a calm table. |
| `funds-partial.png` | The same glass jar half full of plain gold coins. |
| `funds-none.png` | The same glass jar empty, with one plain gold coin beside it, hopeful rather than sad. |

## 5. When could you start in Germany? (4 square, `handoff/seasons/`)

The same German street from the same viewpoint in all four seasons.

| File | Prompt |
|---|---|
| `season-winter.png` | A half-timbered German street under fresh snow, warm lit windows, the gold line along the tram wire. |
| `season-spring.png` | The same street in spring with pale blossom trees and clear morning light. |
| `season-summer.png` | The same street in high summer with full green trees and long golden evening light. |
| `season-autumn.png` | The same street in autumn with yellow leaves on the cobblestones. |

## 6. Question panels and pages (13 scenes, each wide and tall, 26 files, `handoff/panels/`)

Save each as `<name>-landscape.png` and `<name>-portrait.png`.

| Name | Used on | Prompt |
|---|---|---|
| `q-name` | What should we call you? | A welcome desk at a German institute with a blank name card on the counter and a warm window, the gold line leading to the card. |
| `q-field` | Which field fits you best? | A German technology campus at golden hour with workshops, offices and green courtyards, the gold line weaving between the buildings. |
| `q-qualification` | Highest qualification | A grand university library reading room with long tables and tall windows, the gold line running along the shelves. |
| `q-german` | How is your German? | A German café terrace on a town square at morning with empty chairs and a blank menu, the gold line along the awning. |
| `q-english` | How is your English? | A bright international university atrium with glass walls and open seating, the gold line across the floor. |
| `q-experience` | Years of experience | A staircase of warm stone rising through a modern industrial hall, the gold line climbing the steps. |
| `q-when` | When could you start? | A wall calendar with blank squares beside a window with a German landscape shifting from winter to summer across the panes, the gold line crossing the days. |
| `q-funds` | Proof of money | A quiet German bank interior with a plain counter and a glass jar of plain gold coins, the gold line leading to the jar. |
| `page-home` | Home | A hilltop bench with no one on it, overlooking a German river valley at sunset, the gold line running on toward the horizon. |
| `page-documents` | Your documents | A neatly organised desk with unlabelled folders, a passport-shaped plain booklet and a stamp pad, the gold line tying the folders. |
| `page-journey` | Your journey | An aerial view of a winding path from a harbour through hills to a German town, the gold line along the whole path. |
| `page-guide` | Trusted guide | A warm reading corner with an open guidebook with blank pages, a map without labels and a lamp, the gold line across the map. |
| `page-advisor` | Advisor | A calm consultation room with two empty chairs at a small table, a lamp and a window onto a German town, the gold line between the chairs. |

## 7. Guide topics, documents and states (13 square)

`handoff/guide/`

| File | Prompt |
|---|---|
| `guide-blocked.png` | A small plain steel safe with its door slightly open and soft gold light inside. |
| `guide-ausbildung.png` | A German vocational school workshop with a blank training contract on the bench. |
| `guide-shortterm.png` | A wooden crate of apples beside a blank seasonal calendar. |
| `guide-fees.png` | A plain shield standing in front of a small stack of gold coins. |
| `guide-recognition.png` | A blank certificate under a magnifying glass with a gold tick forming. |

`handoff/documents/`

| File | Prompt |
|---|---|
| `doc-passport.png` | A plain closed booklet with no emblem. |
| `doc-school.png` | A plain certificate with a blank ribbon seal. |
| `doc-degree.png` | A plain degree scroll beside a graduation cap. |
| `doc-language.png` | A plain certificate beside a blank speech-bubble card. |
| `doc-cv.png` | A blank single-page résumé with grey abstract lines on a clipboard. |
| `doc-motivation.png` | A sealed blank envelope with a fountain pen. |
| `doc-experience.png` | A plain folder of blank employer letters with a paperclip. |

`handoff/states/`

| File | Prompt |
|---|---|
| `state-waiting.png` | A blank document under a lamp beside a small brass hourglass, calm and reassuring. |

## 8. Icons, including every menu item (42 square, `handoff/icons/`)

Generate these in the same image pipeline as everything else, at 1254 × 1254. They replace all code-drawn icons in the app, including the main menu. Use this icon block in place of the style block:

> Refined miniature emblem in layered paper-cut style with soft depth and gentle grain. One simple, bold object only, centred, filling 70% of the frame, with a clean silhouette that stays recognisable at 32 pixels. Deep leaf green #083B33 and tea green #0E5A4C with one small sunlit gold #F4A62A accent. Opaque mist background #E5F0EB. No text, no letters, no numbers, no logos, no flags, no people, no scenery, no gold line. Not cartoonish, not 3D plastic, no purple. Subject: [subject].

Keep all 42 as one matching family, with the same scale, lighting and edge treatment. The app shows them as rounded tiles of 32 to 48 px, so reject any that lose their shape when viewed at that size.

| Group | Files and subjects |
|---|---|
| Navigation (5) | `nav-home` house, `nav-matches` two stacked cards, `nav-journey` winding path between two points, `nav-guide` open book, `nav-advisor` speech bubble |
| Actions (9) | `act-check` tick, `act-next` right arrow, `act-back` left arrow, `act-close` cross, `act-interested` heart outline, `act-locked` padlock, `act-external` arrow leaving a box, `act-add` plus, `act-replace` two circular arrows |
| Fields (8) | `f-engineering` gear, `f-it` code brackets, `f-health` heart with a cross, `f-business` bar chart, `f-hospitality` serving cloche, `f-trades` hammer, `f-agri` sprout, `f-other` compass |
| Documents (7) | `d-passport` booklet, `d-school` certificate with seal, `d-degree` graduation cap, `d-language` speech bubble with a letter shape only, `d-cv` page with a head outline, `d-motivation` envelope, `d-experience` briefcase |
| Journey stages (8) | `s-profile` head and shoulders, `s-review` magnifier with a tick, `s-matches` stacked cards, `s-apply` paper plane, `s-visa` booklet with a stamp, `s-prepare` suitcase, `s-arrive` map pin, `s-ready` flag with no emblem |
| Guide topics (5) | `g-blocked` bank building, `g-ausbildung` spanner, `g-shortterm` sun, `g-fees` euro coin, `g-recognition` magnifier with a tick |

## Quality check before handing back

Reject and regenerate any asset with visible lettering, numbers, people, hands, flags, logos, religious symbols, purple or a cartoon look. Check that each set reads as a series at 160 px.
