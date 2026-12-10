# range-slider-touch

<!-- Auto Generated Below -->


## Properties

| Property      | Attribute      | Description                                                                                                                                                                                        | Type       | Default     |
| ------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------- |
| `animateSnap` | `animate-snap` | Animate the thumb and fill to each snapped value while dragging, instead of jumping. Intended for sliders whose steps are far apart on screen; with fine steps it makes the thumb lag the pointer. | `boolean`  | `false`     |
| `disabled`    | `disabled`     |                                                                                                                                                                                                    | `boolean`  | `undefined` |
| `ghostThumb`  | `ghost-thumb`  | Show a faint thumb that follows the pointer while dragging, as feedback between snaps. Intended for sliders whose steps are far apart on screen.                                                   | `boolean`  | `false`     |
| `max`         | `max`          |                                                                                                                                                                                                    | `number`   | `100`       |
| `min`         | `min`          |                                                                                                                                                                                                    | `number`   | `0`         |
| `step`        | `step`         | Specifies the value granularity.                                                                                                                                                                   | `number`   | `1`         |
| `ticks`       | --             | Tick mark values to display along the track.                                                                                                                                                       | `number[]` | `[]`        |
| `time`        | `time`         | Long press time in milliseconds.                                                                                                                                                                   | `number`   | `300`       |
| `value`       | `value`        |                                                                                                                                                                                                    | `number`   | `50`        |


## Events

| Event    | Description                              | Type                                  |
| -------- | ---------------------------------------- | ------------------------------------- |
| `change` | Emits value only on release and changed. | `CustomEvent<RangeSliderChangeEvent>` |
| `input`  | Emits value on move, press and release.  | `CustomEvent<RangeSliderChangeEvent>` |


## Shadow Parts

| Part      | Description |
| --------- | ----------- |
| `"back"`  |             |
| `"fill"`  |             |
| `"ghost"` |             |
| `"thumb"` |             |
| `"tick"`  |             |
| `"track"` |             |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
