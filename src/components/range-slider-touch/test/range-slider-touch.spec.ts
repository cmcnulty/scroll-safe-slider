import { newSpecPage } from '@stencil/core/testing';
import { RangeSliderTouchComponent } from '../range-slider-touch';

// jsdom does not implement TouchEvent — polyfill for test environment
interface MockTouch {
    clientX: number;
    clientY: number;
    identifier: number;
}

interface MockTouchEventInit extends EventInit {
    touches?: MockTouch[];
    changedTouches?: MockTouch[];
}

class MockTouchEvent extends Event {
    touches: MockTouch[];
    changedTouches: MockTouch[];
    constructor(type: string, init: MockTouchEventInit = {}) {
        super(type, { bubbles: true, cancelable: true, ...init });
        this.touches = init.touches || [];
        this.changedTouches = init.changedTouches || [];
    }
}
(globalThis as unknown as { TouchEvent: typeof MockTouchEvent }).TouchEvent = MockTouchEvent;

/** A spec page with the slider rendered, so its root and shadow root are there */
async function newSliderPage(html: string) {
    const page = await newSpecPage({ components: [RangeSliderTouchComponent], html });
    if (!page.root?.shadowRoot) {
        throw new Error('The slider did not render');
    }
    return page as typeof page & { root: NonNullable<typeof page.root> & { shadowRoot: ShadowRoot } };
}

// ─── Rendering ───────────────────────────────────────────────────────────────

describe('rendering', () => {
    it('renders default state', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        expect(root).toEqualHtml(`
      <scroll-safe-slider aria-valuemax="100" aria-valuemin="0" aria-valuenow="50" role="slider" tabindex="0">
        <mock:shadow-root>
          <div class="slider">
            <div class="range">
              <div class="track" part="track">
                <div class="back" part="back"></div>
                <div class="fore" part="fill" style="transform: translateX(-50%);"></div>
              </div>
            </div>
            <div class="thumb" style="transform: translateX(-50%);">
              <div class="handle" part="thumb" style="transform: scale(1);"></div>
            </div>
          </div>
        </mock:shadow-root>
      </scroll-safe-slider>
    `);
    });

    it('renders with value', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider value="75"></scroll-safe-slider>');
        const fore = root.shadowRoot.querySelector('.fore') as HTMLElement;
        expect(fore.style.transform).toBe('translateX(-25%)');
        const thumb = root.shadowRoot.querySelector('.thumb') as HTMLElement;
        expect(thumb.style.transform).toBe('translateX(-25%)');
    });

    it('renders at min', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider value="0"></scroll-safe-slider>');
        const fore = root.shadowRoot.querySelector('.fore') as HTMLElement;
        expect(fore.style.transform).toBe('translateX(-100%)');
    });

    it('renders at max', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider value="100"></scroll-safe-slider>');
        const fore = root.shadowRoot.querySelector('.fore') as HTMLElement;
        expect(fore.style.transform).toBe('translateX(0%)');
    });

    it('clamps value above max', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider value="200" max="100"></scroll-safe-slider>');
        expect(root.getAttribute('aria-valuenow')).toBe('100');
    });

    it('clamps value below min', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider value="-10" min="0"></scroll-safe-slider>');
        expect(root.getAttribute('aria-valuenow')).toBe('0');
    });

    it('renders disabled state', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider disabled></scroll-safe-slider>');
        expect(root).toHaveClass('disabled');
        expect(root.getAttribute('tabindex')).toBe('-1');
        // Stencil renders boolean true as either "true" or "" depending on env
        expect(['true', '']).toContain(root.getAttribute('aria-disabled'));
    });
});

// ─── ARIA ─────────────────────────────────────────────────────────────────────

describe('accessibility', () => {
    it('sets role slider', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        expect(root.getAttribute('role')).toBe('slider');
    });

    it('reflects min/max/value in aria attributes', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider min="10" max="90" value="50"></scroll-safe-slider>');
        expect(root.getAttribute('aria-valuemin')).toBe('10');
        expect(root.getAttribute('aria-valuemax')).toBe('90');
        expect(root.getAttribute('aria-valuenow')).toBe('50');
    });

    it('is focusable when enabled', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        expect(root.getAttribute('tabindex')).toBe('0');
    });

    it('is not focusable when disabled', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider disabled></scroll-safe-slider>');
        expect(root.getAttribute('tabindex')).toBe('-1');
    });
});

// ─── Keyboard ─────────────────────────────────────────────────────────────────

describe('keyboard navigation', () => {
    async function pressKey(root: HTMLElement, key: string) {
        root.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
        await new Promise((r) => setTimeout(r, 0));
    }

    it('ArrowRight increases value by step', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" step="5"></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowRight');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('55');
    });

    it('ArrowLeft decreases value by step', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" step="5"></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowLeft');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('45');
    });

    it('ArrowUp increases value by step', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" step="1"></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowUp');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('51');
    });

    it('ArrowDown decreases value by step', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" step="1"></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowDown');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('49');
    });

    it('PageUp increases by 10% of range', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" min="0" max="100"></scroll-safe-slider>',
        );
        await pressKey(root, 'PageUp');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('60');
    });

    it('PageDown decreases by 10% of range', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" min="0" max="100"></scroll-safe-slider>',
        );
        await pressKey(root, 'PageDown');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('40');
    });

    it('Home sets value to min', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" min="10" max="100"></scroll-safe-slider>',
        );
        await pressKey(root, 'Home');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('10');
    });

    it('End sets value to max', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" min="0" max="90"></scroll-safe-slider>',
        );
        await pressKey(root, 'End');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('90');
    });

    it('does not exceed max', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="100" max="100"></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowRight');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('100');
    });

    it('does not go below min', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="0" min="0"></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowLeft');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('0');
    });

    it('does nothing when disabled', async () => {
        const { root, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" disabled></scroll-safe-slider>',
        );
        await pressKey(root, 'ArrowRight');
        await waitForChanges();
        expect(root.getAttribute('aria-valuenow')).toBe('50');
    });

    it('emits input and change events on keypress', async () => {
        const { root, waitForChanges } = await newSliderPage('<scroll-safe-slider value="50"></scroll-safe-slider>');
        const inputSpy = jest.fn();
        const changeSpy = jest.fn();
        root.addEventListener('input', inputSpy);
        root.addEventListener('change', changeSpy);
        await pressKey(root, 'ArrowRight');
        await waitForChanges();
        expect(inputSpy).toHaveBeenCalledTimes(1);
        expect(changeSpy).toHaveBeenCalledTimes(1);
        expect(inputSpy.mock.calls[0][0].detail).toEqual({ value: 51 });
    });
});

// ─── Tick marks ───────────────────────────────────────────────────────────────

describe('tick marks', () => {
    it('renders no ticks by default', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        expect(root.shadowRoot.querySelectorAll('.tick')).toHaveLength(0);
    });

    it('renders correct number of ticks', async () => {
        const { root, rootInstance, waitForChanges } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        rootInstance.ticks = [0, 25, 50, 75, 100];
        await waitForChanges();
        // Two sets: one in .back, one in .fore
        expect(root.shadowRoot.querySelectorAll('.tick')).toHaveLength(10);
    });

    it('positions back ticks at correct percentages', async () => {
        const { root, rootInstance, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" min="0" max="100"></scroll-safe-slider>',
        );
        rootInstance.ticks = [0, 50, 100];
        await waitForChanges();
        const backTicks = Array.from(root.shadowRoot.querySelectorAll('.back .tick')) as HTMLElement[];
        expect(backTicks[0].style.left).toBe('0%');
        expect(backTicks[1].style.left).toBe('50%');
        expect(backTicks[2].style.left).toBe('100%');
    });

    it('positions fore ticks adjusted for current translateX', async () => {
        const { root, rootInstance, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider value="50" min="0" max="100"></scroll-safe-slider>',
        );
        rootInstance.ticks = [25];
        await waitForChanges();
        // pos = percent - 100 = 50 - 100 = -50
        // fore tick left = tickPercent - pos = 25 - (-50) = 75%
        const foreTick = root.shadowRoot.querySelector('.fore .tick') as HTMLElement;
        expect(foreTick.style.left).toBe('75%');
    });
});

// ─── Touch angle detection ────────────────────────────────────────────────────

describe('touch angle detection', () => {
    afterEach(() => {
        // Cancel any pending activationTimer left open by touchstart
        window.dispatchEvent(
            new MockTouchEvent('touchend', {
                changedTouches: [{ clientX: 0, clientY: 0, identifier: 0 }],
            }),
        );
    });

    function touch(clientX: number, clientY: number) {
        return [{ clientX, clientY, identifier: 0 }];
    }

    function fireTouchStart(target: EventTarget, clientX: number, clientY: number) {
        target.dispatchEvent(
            new MockTouchEvent('touchstart', {
                touches: touch(clientX, clientY),
                changedTouches: touch(clientX, clientY),
            }),
        );
    }

    function fireTouchMove(clientX: number, clientY: number) {
        window.dispatchEvent(
            new MockTouchEvent('touchmove', {
                touches: touch(clientX, clientY),
                changedTouches: touch(clientX, clientY),
            }),
        );
    }

    it('cancels on vertical swipe (angle > 20°)', async () => {
        const { root, rootInstance, waitForChanges } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        fireTouchStart(root, 50, 0);
        await waitForChanges();
        // Vertical move: deltaX=2, deltaY=20 → angle ≈ 84°
        fireTouchMove(52, 20);
        await waitForChanges();
        expect(rootInstance.active).toBe(false);
    });

    it('activates on horizontal swipe (angle ≤ 20°)', async () => {
        const { root, rootInstance, waitForChanges } = await newSliderPage('<scroll-safe-slider></scroll-safe-slider>');
        fireTouchStart(root, 50, 0);
        await waitForChanges();
        // Horizontal move: deltaX=20, deltaY=2 → angle ≈ 6°
        fireTouchMove(70, 2);
        await waitForChanges();
        expect(rootInstance.active).toBe(true);
    });
});

// ─── Ghost thumb ─────────────────────────────────────────────────────────────

describe('ghost thumb', () => {
    it('tracks the unsnapped pointer position while the value snaps', async () => {
        const { root, rootInstance, waitForChanges } = await newSliderPage(
            '<scroll-safe-slider min="0" max="100" step="50" value="0" ghost-thumb></scroll-safe-slider>',
        );
        rootInstance.elSlider.getBoundingClientRect = () => ({ x: 0, width: 200 }) as DOMRect;

        root.dispatchEvent(new MouseEvent('mousedown', { clientX: 0, bubbles: true }));
        window.dispatchEvent(new MouseEvent('mousemove', { clientX: 60 }));
        await waitForChanges();

        expect(rootInstance.active).toBe(true);
        expect(rootInstance.value).toBe(50);
        expect(rootInstance.ghostPercent).toBe(30);
        const ghost = root.shadowRoot.querySelector('.ghost') as HTMLElement;
        expect(ghost.style.transform).toBe('translateX(-70%)');

        window.dispatchEvent(new MouseEvent('mouseup', { clientX: 60 }));
        await waitForChanges();
        expect(rootInstance.active).toBe(false);
    });
});

// ─── Snap animation ──────────────────────────────────────────────────────────

describe('snap animation', () => {
    async function dragTo(html: string, clientX: number) {
        const page = await newSliderPage(html);
        page.rootInstance.elSlider.getBoundingClientRect = () => ({ x: 0, width: 200 }) as DOMRect;
        page.root.dispatchEvent(new MouseEvent('mousedown', { clientX: 0, bubbles: true }));
        window.dispatchEvent(new MouseEvent('mousemove', { clientX }));
        await page.waitForChanges();
        return page;
    }

    afterEach(() => window.dispatchEvent(new MouseEvent('mouseup', { clientX: 0 })));

    it('is off by default', async () => {
        const { root } = await dragTo('<scroll-safe-slider step="50" value="0"></scroll-safe-slider>', 60);
        expect(root).not.toHaveClass('snap-animate');
    });

    it('turns on with animate-snap', async () => {
        const { root } = await dragTo('<scroll-safe-slider step="50" value="0" animate-snap></scroll-safe-slider>', 60);
        expect(root).toHaveClass('snap-animate');
    });
});

describe('ghost thumb default', () => {
    it('is not rendered without ghost-thumb', async () => {
        const { root } = await newSliderPage('<scroll-safe-slider step="50"></scroll-safe-slider>');
        expect(root.shadowRoot.querySelector('.ghost')).toBeNull();
    });
});

// ─── Value snapping ──────────────────────────────────────────────────────────

describe('value snapping', () => {
    afterEach(() => window.dispatchEvent(new MouseEvent('mouseup', { clientX: 0 })));

    // 0–4 with step 1 on a 200px track: one step every 50px (25%).
    async function dragTo(clientX: number) {
        const page = await newSliderPage(
            '<scroll-safe-slider min="0" max="4" step="1" value="2"></scroll-safe-slider>',
        );
        page.rootInstance.elSlider.getBoundingClientRect = () => ({ x: 0, width: 200 }) as DOMRect;
        page.root.dispatchEvent(new MouseEvent('mousedown', { clientX: 100, bubbles: true }));
        window.dispatchEvent(new MouseEvent('mousemove', { clientX }));
        await page.waitForChanges();
        return page.rootInstance.value;
    }

    it('stays on the first step until past the midpoint to min', async () => {
        expect(await dragTo(44)).toBe(1); // 22%: just left of tick 1
        expect(await dragTo(26)).toBe(1); // 13%: still nearer tick 1
        expect(await dragTo(24)).toBe(0); // 12%: nearer min
    });

    it('stays on the last step until past the midpoint to max', async () => {
        expect(await dragTo(156)).toBe(3); // 78%: just right of tick 3
        expect(await dragTo(176)).toBe(4); // 88%: nearer max
    });

    it('reaches min and max when dragged past the track', async () => {
        expect(await dragTo(-50)).toBe(0);
        expect(await dragTo(250)).toBe(4);
    });
});
