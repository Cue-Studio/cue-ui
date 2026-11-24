# cue-ui

Cue Studio's visual language as a Svelte 5 library: design tokens, base styles and shared components. The first app on it is The Catch-up; cue-studio may adopt it later.

## Use

```ts
import 'cue-ui/tokens.css'; // palette, ink ramp, radii, motion, type, surfaces; light and dark
import 'cue-ui/base.css'; // page, buttons, touch sizes, .glass, .pill, .cta, cue button
import 'cue-ui/ui.css'; // ui- classes: cards, rows, chips, fields
import { CueButton, RowLine, TimeWheel, T, ease } from 'cue-ui';
```

Fonts are the app's to load: Geist and Instrument Serif. Set `--bg-image` for a background picture under `.bgp`.

Dark theme: `data-theme="dark"` on `<html>`, or with no `data-theme` the system's choice.

## What's in it

| Piece | From cue-studio |
|---|---|
| `tokens.css`, `base.css` | `src/app.css` (tokens, base, glass, pill, `.cta`, `.ping`) |
| `ui.css`, `RowLine`, `AdminPage`, `motion.ts` | `src/lib/ui/` (the visual engine, #780) |
| `CueButton`, `TimeWheel`, `RollNumber`, `RollText`, `EaseNumber` | `src/lib/` |

Copied at cue-studio `fa409f25`. Issue numbers in comments (`#780`) are cue-studio's.

## Develop

```bash
bun install
bun run dev      # the demo page, src/routes
bun run test
bun run check
bun run package  # builds dist/
```
