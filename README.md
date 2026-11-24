# cue-ui

Cue Studio's visual language as a Svelte 5 library: design tokens, base styles and shared components, for any app.

## Use

```ts
import 'cue-ui/tokens.css'; // palette, ink ramp, radii, motion, type, surfaces; light and dark
import 'cue-ui/base.css'; // page, buttons, touch sizes, .glass, .pill, .cta, cue button
import 'cue-ui/ui.css'; // ui- classes: cards, rows, chips, fields
import { CueButton, RowLine, TimeWheel, T, ease } from 'cue-ui';
import { Group, Row, More, Notices, CueSheet } from 'cue-ui';
```

Fonts are the app's to load: Geist and Instrument Serif. Set `--bg-image` for a background picture under `.bgp`.

Dark theme: `data-theme="dark"` on `<html>`, or with no `data-theme` the system's choice.

## What's in it

| Piece | From cue-studio |
|---|---|
| `tokens.css`, `base.css` | `src/app.css` (tokens, base, glass, pill, `.cta`, `.ping`) |
| `ui.css`, `RowLine`, `AdminPage`, `motion.ts` | `src/lib/ui/` (the visual engine, #780) |
| `CueButton`, `TimeWheel`, `RollNumber`, `RollText`, `EaseNumber` | `src/lib/` |
| `Group`, `Notices`, `More` | `src/lib/` (same names) |
| `Row` | `src/lib/Row.svelte`: its frame only (title link, cue, tag, due, meta, actions) |
| `CueSheet`, `calendar.ts` | `src/lib/CueSheet.svelte`: the calendar, generalised to marks and kinds |

### The components

- `Group`: a card of rows with a title, a figure (a number rolls), a badge and an empty line. `collapsible` folds it. `plain` makes it a heading over its rows instead of a card, for a timeline in one panel.
- `Row`: one line in a Group. A click anywhere follows its title link. Snippets for `icon`, `meta`, `details`, `actions`, `below`. `note` follows the title in a lighter ink (who it's from, a time). A list sets its rows' corners with `--row-radius`, and a `compact` row's height and padding with `--row-height` and `--row-pad`.
- `More`: a round ⋯ button with lines that drop under it; `confirm` asks once more. Esc that closes it calls `preventDefault`, so check `defaultPrevented` in your own Esc handler. Its veil is `position: fixed` too, so inside a `.glass` it covers only that box.
- `Notices`: problems at the bottom of the screen, with a × each, and an amber "still trying" line. Keep it outside any `.glass`: `backdrop-filter` makes `position: fixed` relative to that box.
- `CueSheet`: a calendar over the page. `marks` by ISO date, `kinds` to filter by, one month (a rolling five weeks) or 6 or 12. `today` is required, so a server render can't land on another day. Pass `escape={false}` if the app owns Esc, `nav={false}` to hide the arrows.
- `calendar`: the sheet's date maths (`calendar.iso`, `calendar.grids`, …), as a namespace.

CueSheet leaves out cue-studio's drag spans, campaign bands, open-day view, hover tip, ideas list and month-switch animations.

The demo page (`bun run dev`) shows each one.

Copied at cue-studio `fa409f25`. Issue numbers in comments (`#780`) are cue-studio's.

## Develop

```bash
bun install
bun run dev      # the demo page, src/routes
bun run test
bun run check
bun run package  # builds dist/
```
