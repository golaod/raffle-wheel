# Raffle Wheel

A local-first spinning-wheel picker. Tabs hold up to nine wheels each; every
wheel has its own option list and can override any global setting. Nothing
leaves the browser — state lives in `localStorage` and can be exported to JSON.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # -> docs/ (static, no server required — served directly via GitHub Pages)
npm run preview
```

Svelte 4 + Vite + Tailwind. Node 18+. No backend, no runtime network calls.

---

## Layout

```
┌─ TopBar ──────────────────────────────────────────────┐
│ [Tab] [Tab] [+]                    [Spin all] [☀] [⚙] │
├──────────────────────────────┬────────────────────────┤
│                              │ Sidebar — takes space, │
│   WheelStage — the board     │ not an overlay, so the │
│   (a grid of Wheel)          │ board reflows live     │
│                              │  » ◎ ▤ ★ ↻ ⚙   panes   │
└──────────────────────────────┴────────────────────────┘
```

The workspace is a fixed viewport (`html, body { height: 100%; overflow: hidden }`).
The board never scrolls — only sidebar panes do.

---

## The four systems worth knowing

### 1. The UI kit — `src/lib/ui/`

**There is exactly one button component.** Anything clickable is `<Button>` with
`variant` (`default` / `primary` / `ghost` / `danger`), `size` (`sm` / `md`),
`iconOnly`, and `active`. Never write a bare `<button class="…">` in a feature
component — if a new shape is needed, add a variant here.

| Component | Notes |
|---|---|
| `Button` | the only button; variants/sizes cover every case |
| `TextInput`, `Textarea`, `NumberInput` | form fields |
| `Select`, `Checkbox`, `Slider`, `ColorInput` | controls |
| `Field` | label + control + hint wrapper |
| `Section` | titled, optionally collapsible block — panes are built by stacking these |
| `Modal` | overlay dialog with Escape / backdrop close |
| `VirtualList` | fixed-row windowing; only visible rows are mounted |

All are re-exported from `src/lib/ui/index.js`. **Import from the index**, not the
individual files, so a primitive can be reshaped in one place:

```js
import { Button, Field, Section } from '../lib/ui/index.js';
```

### 2. Settings, per-wheel overrides, and the saver

Every global knob is declared once in `DEFAULT_SETTINGS` (`src/lib/settings.js`).
**Every global setting is also overridable per wheel** — except `confetti`, which
is a page-wide effect. `OVERRIDABLE` is the single list the Wheel pane and
`resolveWheel()` both read, so the two cannot drift apart.

A wheel stores an `overrides` bag where `null` means "inherit":

```js
wheel.overrides = { arrow: null, showLabels: false, spin: { duration: 3, turns: 8 }, … }

resolveWheel(wheel, settings)   // → the effective values for that wheel
```

`resolveWheel` uses `??`, not `||`, so an override of `false` or `0` is honoured.

In the Wheel pane every setting is rendered through `WheelSetting.svelte` as
**[ value | state | reset ]**. The value is always visible and always shows what
the wheel actually uses. The checkbox is a *read-only indicator* of where that
value came from — editing the control is what creates an override, and ↺ hands it
back to the global. Nothing is hidden behind a toggle.

**Persistence runs off one registry**, so a new store can't be wired into saving
yet forgotten in export/import:

```js
// src/lib/stores.js
export const PERSISTED = {
  tabs:        { store: tabs,        key: LS_KEYS.tabs,        debounce: 400, normalize: normalizeTabs },
  activeTabId: { store: activeTabId, key: LS_KEYS.activeTabId, debounce: 0,   normalize: v => v },
  settings:    { store: settings,    key: LS_KEYS.settings,    debounce: 0,   normalize: mergeSettings },
  presets:     { store: presets,     key: LS_KEYS.presets,     debounce: 400, normalize: normalizePresets },
  history:     { store: history,     key: LS_KEYS.history,     debounce: 400, normalize: normalizeHistory },
};
```

The `localStorage` subscriptions, `snapshot()` (used by export) and `importData()`
all iterate this table. **To persist something new, add one row — that's it.**

Theme is `system | light | dark`; `system` follows `prefers-color-scheme` live via
`matchMedia`. Components read the derived `resolvedTheme` store, never the raw setting.

### 3. Translations — `src/lib/i18n/`

`svelte-i18n`, with messages registered **synchronously** so no component ever
renders a raw key on first paint.

All copy is coded, dot-separated, grouped by area — `nav.tab.delete.title`,
`wheel.options.advanced.hint`, `settings.background.too-large`. Interpolation uses
named values:

```svelte
{$t('nav.tab.confirm-delete', { values: { name: label } })}
```

**No user-facing string belongs in a component.** To add a language: drop
`xx.json` beside `en.json`, `addMessages('xx', xx)` in `index.js`, add an entry to
`LOCALES`. Nothing else changes.

### 4. Foreign data is always normalized — `src/lib/migrate.js`

Anything from outside the running app — `localStorage` written by an older
version, or a hand-edited JSON import — passes through `migrate.js` first, so
nothing downstream has to defend against missing fields.

Schema history it repairs:

| version | shape |
|---|---|
| v1 | `[{ id, name, raw }]` — a tab *was* a wheel |
| v2 | `[{ id, name, wheels: [{ id, name, raw }] }]` — entries as a text blob |
| v3 | wheels gain `options[]`, plus loose `arrow` / `background` fields |
| v4 | those loose fields become the `overrides` bag (current) |

Malformed entries are repaired or dropped, never thrown on.

---

## The option model — `src/lib/options.js`

One shape backs both editing modes, which is why sort / shuffle / spin behave
identically in each:

```js
{ id, label, weight, color, hidden }
```

- **Regular mode** — the textarea is a *two-way projection* of this list, not a
  separate store. `Name ×3` sets weight; a `#` prefix hides an entry.
- **Advanced mode** — the same objects, edited field by field.
- Switching **back** to regular evens weights, re-colours and unhides
  (`normalizeToRegular`).

**Weights are relative shares, not percentages.** `50 / 50` is 50 % each;
`50 / 50 / 100` is 25 / 25 / 50. Advanced mode shows the computed % under each
weight so the ratio is never guesswork.

`expandOptions()` turns options into one slice per weight unit. Past `WEIGHT_CAP`
(5000) expansion is dropped to one slice each, and the UI says so.

---

## Rendering — `src/lib/wheelRenderer.js`

The canvas is drawn **once** per data change; the spin is a pure CSS transform on
that canvas element. Nothing runs per frame — that split is what keeps 1,000+
entries smooth. Tick sounds are pre-scheduled against the same bezier
(`spinMath.js` solves the curve in both directions).

**Wheel face** (`background`) is one of:

- `none` — coloured slices, one per option
- `color` — flat disc
- `image` — the image is drawn clipped to the disc and **only the dividing lines
  are drawn on top**, so artwork underneath stays visible. Labels switch to
  outlined white text so they survive any background.

Images are stored inline as base64 (`src/lib/images.js`). Uploads are re-encoded
down a ladder of size/quality steps until under **600 kB**, and rejected if even
the smallest step won't fit — `localStorage` is only ~5 MB, and images ride along
in the JSON export.

Wheels size themselves with `min(100cqw, 100cqh)` against their grid cell
(`container-type: size`), so one wheel fills the height and N shrink to fit —
no JS measuring, no scrollbars.

### Dense wheels

At high slice counts the dividing lines sit closer together than they are wide,
so they merge into a solid ring — which made a 2,000-option wheel render as a
flat white disc *over* its own colour or image.

`separatorPlan(n, r)` thins them instead of dropping them, and is the one place
that behaviour lives:

- draws at most `MAX_SEPARATORS` (500) lines, every `step`-th **real** slice
  boundary — never fabricated ones;
- fades them as they crowd (`density`), so they can't accumulate into a wash;
- starts them at `inner`, outside the radius where radial lines inevitably
  converge (normally behind the hub, so short wheels look unchanged).

Over a colour or image disc the lines are **dark**, not white. Labels are still
skipped below `MIN_LABEL_SPACING_RATIO` — at that size they're illegible overlap.

| slices | lines | spacing | alpha | starts at |
|---|---|---|---|---|
| 24 | 24 | 82 px | 0.55 | 0.02r |
| 100 | 100 | 20 px | 0.55 | 0.08r |
| 2000+ | 500 | 3.9 px | 0.31 | 0.38r |

### Keeping big wheels responsive

Three things matter once a wheel has thousands of options:

1. **`VirtualList`** — the advanced option list mounts only the visible rows.
   Thousands of live rows are what made the sidebar's open/close transition
   stutter, since the browser re-laid-out every row per frame.
2. **rAF-coalesced repaints** — `Wheel.svelte` schedules `drawWheel` through
   `requestAnimationFrame`, so a colour-picker drag repaints once per frame
   rather than once per pointer event.
3. **Debounced writes** — `settings` persists on a 250 ms debounce. It can carry
   a ~600 kB base64 image, and serialising that on every pointer tick was what
   made colour picking feel sluggish.

`OptionRow` has a fixed 48 px height (the share readout is absolutely positioned
in the bottom padding). `VirtualList` depends on that height being constant — if
you change the row layout, change `OPTION_ROW_HEIGHT` in `WheelPane` to match.

---

## Project layout

```
src/
  main.js                  mounts the app, initialises i18n before first render
  app.css                  theme variables (dark/light) + Tailwind layers
  App.svelte               the shell: TopBar / WheelStage / Sidebar
  lib/
    ui/                    the UI kit (see above)
    i18n/                  svelte-i18n setup + en.json
    options.js             the option model, parsing, sorting, expansion
    settings.js            defaults, normalisation, per-wheel override resolution
    migrate.js             normalises anything from localStorage or an import
    stores.js              Svelte state + the PERSISTED registry
    actions.js             every mutation of that state
    images.js              background image downscale / base64 / size budget
    wheelRenderer.js       canvas drawing + winner-index math
    spinMath.js            easing curve shared by the CSS spin and tick sounds
    audio.js               Web Audio spin/win sounds
    confetti.js            winner confetti burst
    storage.js             defensive localStorage wrappers
    ids.js                 id generation
  components/
    TopBar.svelte          tabs + spin all + theme + sidebar toggle
    TabStrip.svelte        tab list: click to switch, click active to rename, × to delete
    WheelStage.svelte      the board grid (max 3 columns)
    Wheel.svelte           one wheel: canvas, pointer, hub, winner overlay
    WheelList.svelte       reorderable wheel list, shared by two panes
    OptionRow.svelte       one advanced-mode option row (fixed 48px height)
    WheelSetting.svelte    [ value | state | reset ] row for an overridable setting
    BackgroundEditor.svelte  wheel-face editor, shared by global + per-wheel
    ResultsModal.svelte    stacked winners from one round
    panes/                 one file per sidebar pane
```

---

## Conventions

- **New user-facing string** → `en.json`, referenced via `$t`.
- **New clickable thing** → `<Button>` from the UI kit.
- **New persisted state** → one row in `PERSISTED`.
- **New global setting** → `DEFAULT_SETTINGS` + `mergeSettings`; add to
  `OVERRIDABLE` if it should also be per wheel.
- **New stored field** → teach `migrate.js` to fill it in for older data.

## Interaction notes

- The board is deliberately bare — a wheel's ⚙ appears only on hover. The
  sidebar's **Tab** pane lists every wheel with an 👁 icon as the discoverable route.
- Reorder wheels by dragging a row in the Tab pane, or with its ↑ ↓ buttons.
- Clicking a hub spins that wheel; **Spin all** or `Space` spins the whole tab.
  Both are disabled while any wheel is still spinning.
- The sidebar's left edge is a drag handle (also `←`/`→` when focused); the width
  is persisted in settings.
- Presets can be saved from three places: **Save as preset** in the Wheel pane,
  **Save tab as preset** in the Tab pane, or the Presets pane, which has its own
  wheel picker. Saving never requires selecting a wheel elsewhere first.
- One results popup stacks every winner from a round; each wheel also keeps its
  own inline winner overlay.
- Closing the last tab clears it rather than removing it — there's always one open.

## Deploying to GitHub Pages

`vite.config.js` sets `base: './'` (works from a project URL like
`username.github.io/repo-name/`) and builds straight into `docs/`, which is
committed. After pushing:

**Settings → Pages → Source: Deploy from a branch → Branch: `master`, folder:
`/docs` → Save.**

Run `npm run build` and commit the updated `docs/` after any change you want
live — Pages doesn't rebuild it for you.

## License

MIT — see [LICENSE](./LICENSE). Use it, fork it, ship it commercially, whatever
you'd like. If you do share or deploy it somewhere, a credit/link back is
appreciated but not required.
