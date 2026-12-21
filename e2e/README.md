# Browser checks

These drive the real app in a real browser. Start it first with `npm start`, then run any of them from the project root.

| Command | What it proves |
|---|---|
| `node e2e/matrix.mjs en,si,ta` | Every screen at nine sizes, phone to desktop, both orientations: nothing scrolls sideways, is clipped or cut off, the main control is reachable, tap targets are big enough. |
| `node e2e/flow.mjs en ausbildung` | The whole journey as a person does it: questions, documents, advisor approval, matches, every stage arrival, the final screen. Set `W`, `H` and `REDUCE=1` to change the screen or turn motion off. |
| `node e2e/fx.mjs` | The depth and motion effects respond: tilt, parallax, overlapping 3D screen changes, the journey row, card drag, and stillness under reduced motion. |
| `node e2e/contrast.mjs` | Text that sits on the tinted backdrop is still readable, measured from real pixels in light and dark. |
| `node e2e/perf.mjs` | First-load speed on a slow phone connection and frame pacing during screen changes. |
| `node e2e/off.mjs` | The app reopens with no connection and says so. |
| `node e2e/migrate.mjs` | Data saved by an older version opens without replaying a stage arrival. |
| `node e2e/view.mjs phone dark ta` | Screenshots of every screen for a size, theme and language, into `e2e/shots/`. |

They need the Chromium that matches the pinned `playwright` version: `npx playwright install chromium-headless-shell`.
