# scroll-safe-slider

[![CI](https://github.com/cmcnulty/scroll-safe-slider/actions/workflows/ci.yml/badge.svg)](https://github.com/cmcnulty/scroll-safe-slider/actions/workflows/ci.yml)
[![Coverage](https://cmcnulty.github.io/scroll-safe-slider/coverage/badges/lines.svg)](https://cmcnulty.github.io/scroll-safe-slider/coverage/)
[![npm](https://img.shields.io/npm/v/scroll-safe-slider)](https://www.npmjs.com/package/scroll-safe-slider)
[![License](https://img.shields.io/npm/l/scroll-safe-slider)](https://www.npmjs.com/package/scroll-safe-slider)

A range slider web component built for touch. Detects scroll intent using touch angle — vertical swipes scroll the page, horizontal swipes activate the slider — so sliders stacked in a scrollable container work naturally without accidental value changes.

**[Try the demo](https://cmcnulty.github.io/scroll-safe-slider/)** (on a phone, to feel the difference)

## Features

- **Angle-based scroll detection** — vertical swipes pass through to native scroll instantly; horizontal swipes activate the slider immediately
- **Long-press fallback** — holding activates the slider when no directional movement is detected
- **Keyboard navigation** — Arrow keys, Page Up/Down, Home/End mirror native `<input type="range">` behavior
- **Flexible styling** — CSS custom properties for track height, thumb size, and more; shadow parts for full control
- **Tick marks** — pass an array of values to render MD-style two-color tick marks
- **Coarse-step feedback** — optional ghost thumb and snap animation for sliders with few, widely spaced values
- Responsive, shadow DOM, zero dependencies

## Installation

```bash
npm i scroll-safe-slider
```

```ts
import 'scroll-safe-slider';
```

Importing it defines the `<scroll-safe-slider>` element. The package exports only its main entry: import from
`scroll-safe-slider`, not from files in `dist/`.

## Usage

```html
<scroll-safe-slider min="0" max="100" value="50" step="1"></scroll-safe-slider>
```

## Properties

| Property      | Attribute      | Description                                                                                                    | Type       | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------- | ---------- | ----------- |
| `value`       | `value`        | Current value                                                                                                  | `number`   | `50`        |
| `min`         | `min`          | Minimum value                                                                                                  | `number`   | `0`         |
| `max`         | `max`          | Maximum value                                                                                                  | `number`   | `100`       |
| `step`        | `step`         | Value granularity                                                                                              | `number`   | `1`         |
| `time`        | `time`         | Long-press activation time (ms)                                                                                | `number`   | `300`       |
| `ticks`       | —              | Tick mark values (set via JS)                                                                                  | `number[]` | `[]`        |
| `disabled`    | `disabled`     | Disables the slider                                                                                            | `boolean`  | `undefined` |
| `ghostThumb`  | `ghost-thumb`  | Show a faint thumb that follows the pointer while dragging (see [Coarse steps](#coarse-steps))                 | `boolean`  | `false`     |
| `animateSnap` | `animate-snap` | Animate the thumb to each snapped value while dragging, instead of jumping (see [Coarse steps](#coarse-steps)) | `boolean`  | `false`     |

## Events

| Event    | Description                                    | Type                             |
| -------- | ---------------------------------------------- | -------------------------------- |
| `input`  | Fires on every value change during interaction | `CustomEvent<{ value: number }>` |
| `change` | Fires on release, only if value changed        | `CustomEvent<{ value: number }>` |

## Styling

The component inherits `color` for its fill color. Available CSS custom properties:

| Property                | Default | Description                                           |
| ----------------------- | ------- | ----------------------------------------------------- |
| `--track-height`        | `4px`   | Track height at rest                                  |
| `--active-track-height` | `20px`  | Track height when active                              |
| `--thumb-size`          | `20px`  | Thumb diameter                                        |
| `--border-radius`       | `10px`  | Track border radius                                   |
| `--background-opacity`  | `0.15`  | Unfilled track opacity                                |
| `--tick-size`           | `4px`   | Tick mark diameter                                    |
| `--tick-active-color`   | `#fff`  | Tick color on the filled region                       |
| `--ghost-opacity`       | `0.3`   | Ghost thumb opacity while dragging (`ghost-thumb`)    |
| `--snap-duration`       | `100ms` | Snap animation length while dragging (`animate-snap`) |

```css
scroll-safe-slider {
    color: #1f80ff;
    --track-height: 4px;
    --active-track-height: 6px;
    --thumb-size: 22px;
}
```

## Shadow Parts

| Part    | Description                                        |
| ------- | -------------------------------------------------- |
| `thumb` | The draggable handle                               |
| `track` | The full track container                           |
| `fill`  | The filled (active) portion                        |
| `back`  | The unfilled background portion                    |
| `tick`  | Individual tick mark elements                      |
| `ghost` | The ghost thumb (only rendered with `ghost-thumb`) |

```css
scroll-safe-slider::part(thumb) {
    display: none;
}
```

## Tick Marks

Ticks must be set programmatically:

```js
const slider = document.querySelector('scroll-safe-slider');
slider.ticks = Array.from({ length: 11 }, (_, i) => i * 10); // every 10 units
```

## Coarse steps

When a slider has only a few values, its steps are far apart on screen, and dragging shows nothing until the thumb jumps to the next value. Two opt-in attributes help:

- `ghost-thumb` shows a faint thumb under the pointer while dragging, so it's clear the slider is grabbed. (Mouse only for now.)
- `animate-snap` makes the thumb and fill glide to each new value instead of jumping.

```html
<scroll-safe-slider min="0" max="4" step="1" value="1" ghost-thumb animate-snap></scroll-safe-slider>

<script>
    document.querySelector('scroll-safe-slider').ticks = [0, 1, 2, 3, 4];
</script>
```

Both are off by default. On sliders with fine steps, the ghost hides under the real thumb, and `animate-snap` makes the thumb trail the pointer.

## Angular

Allow custom elements in the component that uses it, and define the element:

```ts
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { defineCustomElement } from 'scroll-safe-slider';

defineCustomElement();

@Component({
    selector: 'app-settings',
    template: `<scroll-safe-slider [value]="volume" (change)="volume = $event.detail.value"></scroll-safe-slider>`,
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class SettingsComponent {
    volume = 50;
}
```

## Development

```bash
npm start              # Stencil's dev server, with src/index.html, at http://localhost:3333
npm test               # spec and end-to-end tests (Puppeteer)
npm run test:coverage  # with coverage
npm run lint           # ESLint and Prettier
npm run typecheck      # type-check the component and its tests
npm run demo:dev       # build, then run the demo locally
```

Stencil builds and tests the component with its own tools, so this package keeps Stencil's Jest-based test runner
rather than Vitest.

### Releasing

```bash
npm run release:patch  # or release:minor, release:major
```

Run it on an up-to-date `main`. It checks lint, types and tests, bumps the version, and pushes the commit and tag.
The tag starts the [publish workflow](.github/workflows/publish.yml), which stages the release on npm with
provenance and creates the GitHub Release. To put it live, approve it with 2FA in the package's Staged Packages tab
on npmjs.com (or `npm stage approve <id>`). Don't run `npm publish` yourself.
