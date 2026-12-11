/* global __VERSION__ */
// The demo uses the built component in dist/, the same file the package publishes (demo:build builds it first).
import '../dist/scroll-safe-slider.js';

document.getElementById('version').textContent = `v${__VERSION__}`;

// A scrollable list of sliders, to try scrolling over them on a phone
const settings = [
    ['Volume', 0, 100, 1, 60],
    ['Bass', -12, 12, 1, 2],
    ['Treble', -12, 12, 1, -1],
    ['Balance', -50, 50, 1, 0],
    ['Brightness', 0, 100, 5, 75],
    ['Contrast', 0, 100, 5, 50],
    ['Warmth', 0, 10, 0.5, 4],
    ['Text size', 12, 24, 1, 16],
    ['Line spacing', 1, 2, 0.1, 1.5],
    ['Playback speed', 0.5, 2, 0.25, 1],
    ['Fade in (seconds)', 0, 10, 1, 2],
    ['Fade out (seconds)', 0, 10, 1, 3],
];
const panel = document.getElementById('settings');
for (const [index, [label, min, max, step, value]] of settings.entries()) {
    const row = document.createElement('div');
    row.className = 'setting';
    row.innerHTML = `<div class="row"><span id="set-${index}"></span><output></output></div>`;
    row.querySelector('span').textContent = label;
    const slider = document.createElement('scroll-safe-slider');
    Object.assign(slider, { min, max, step, value });
    slider.setAttribute('aria-labelledby', `set-${index}`);
    row.append(slider);
    panel.append(row);
}

document.getElementById('s-ticks').ticks = [0, 1, 2, 3, 4, 5];
document.getElementById('s-coarse').ticks = [0, 1, 2, 3, 4];

// Each slider shows its value beside its label
const format = (value) => String(Math.round(value * 100) / 100);
for (const slider of document.querySelectorAll('scroll-safe-slider')) {
    const output = slider.closest('.setting, .example')?.querySelector('output');
    if (!output) continue;
    output.textContent = format(slider.value);
    slider.addEventListener('input', (event) => (output.textContent = format(event.detail.value)));
}

// The events example logs what it fires, newest first
const log = document.getElementById('log');
const events = document.getElementById('s-events');
for (const type of ['input', 'change']) {
    events.addEventListener(type, (event) => {
        const item = document.createElement('li');
        item.textContent = `${type}: ${format(event.detail.value)}`;
        item.className = type;
        log.prepend(item);
        while (log.children.length > 6) log.lastElementChild.remove();
    });
}
