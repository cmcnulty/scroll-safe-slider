import { Component, Element, Event, EventEmitter, Host, Listen, Prop, State, Watch, h } from '@stencil/core';
import { clamp } from '../../utils/utils';

export interface RangeSliderChangeEvent {
    value: number;
}

@Component({
    tag: 'scroll-safe-slider',
    styleUrl: 'range-slider-touch.scss',
    shadow: true,
})
export class RangeSliderTouchComponent {
    @Prop({ mutable: true }) value = 50;

    @Prop() min = 0;
    @Prop() max = 100;

    /** Specifies the value granularity. */
    @Prop() step = 1;

    /** Tick mark values to display along the track. */
    @Prop({ mutable: true }) ticks: number[] = [];

    /** Long press time in milliseconds. */
    @Prop() time = 300;

    @Prop() disabled?: boolean;

    /**
     * Show a faint thumb that follows the pointer while dragging, as feedback between snaps.
     * Intended for sliders whose steps are far apart on screen.
     */
    @Prop() ghostThumb = false;

    /**
     * Animate the thumb and fill to each snapped value while dragging, instead of jumping.
     * Intended for sliders whose steps are far apart on screen; with fine steps it makes the thumb lag the pointer.
     */
    @Prop() animateSnap = false;

    @Watch('min')
    @Watch('max')
    protected rangeChanged(): void {
        this.value = clamp(this.value, this.min, this.max);
    }

    /** Emits value on move, press and release. */
    @Event({ eventName: 'input', bubbles: true, composed: true }) sliderInput!: EventEmitter<RangeSliderChangeEvent>;
    /** Emits value only on release and changed. */
    @Event({ eventName: 'change', bubbles: true, composed: true }) sliderChange!: EventEmitter<RangeSliderChangeEvent>;

    @Element() el!: HTMLElement;

    @State() active = false;
    @State() touch = false;
    /** Unsnapped pointer position (0-100) while dragging, for the ghost thumb. */
    @State() ghostPercent = 0;

    /** Used for change detection. */
    private _value?: number;
    private _valueInput?: number;

    elSlider!: HTMLElement;

    componentWillLoad() {
        this.value = clamp(this.value, this.min, this.max);
    }

    sliderMove(rect: DOMRect, event: MouseEvent | TouchEvent, released = false) {
        // Firefox quirk: TouchEvent is not defined globally. We cannot use instanceof.
        const input = 'changedTouches' in event ? event.changedTouches[0] : event;

        let percent = ((input.clientX - rect.x) * 100) / rect.width;
        percent = clamp(percent, 0, 100);
        if (this.ghostThumb) {
            this.ghostPercent = percent;
        }

        this.value = this.min + (percent / 100) * (this.max - this.min);

        if (this.step) {
            this.value = Math.round((this.value - this.min) / this.step) * this.step + this.min;
        }

        this.value = clamp(this.value, this.min, this.max);

        if (this.value !== this._valueInput) {
            this.sliderInput.emit({ value: this.value });
            this._valueInput = this.value;
        }

        if (released) {
            if (this.value !== this._value) {
                this.sliderChange.emit({ value: this.value });
                this._value = this.value;
            }
        }
    }

    @Listen('keydown')
    onKeyDown(event: KeyboardEvent) {
        if (this.disabled) {
            return;
        }

        const largeStep = (this.max - this.min) / 10;
        let newValue: number;

        switch (event.key) {
            case 'ArrowRight':
            case 'ArrowUp':
                newValue = this.value + this.step;
                break;
            case 'ArrowLeft':
            case 'ArrowDown':
                newValue = this.value - this.step;
                break;
            case 'PageUp':
                newValue = this.value + largeStep;
                break;
            case 'PageDown':
                newValue = this.value - largeStep;
                break;
            case 'Home':
                newValue = this.min;
                break;
            case 'End':
                newValue = this.max;
                break;
            default:
                return;
        }

        event.preventDefault();

        if (this.step) {
            newValue = Math.round((newValue - this.min) / this.step) * this.step + this.min;
        }
        newValue = clamp(newValue, this.min, this.max);

        if (newValue !== this.value) {
            this.value = newValue;
            this._valueInput = this.value;
            this._value = this.value;
            this.sliderInput.emit({ value: this.value });
            this.sliderChange.emit({ value: this.value });
        }
    }

    @Listen('mousedown')
    onMouseDown(event: MouseEvent) {
        if (this.disabled) {
            return;
        }

        this.touch = false;
        const rect = this.elSlider.getBoundingClientRect();
        const moveFn = (event: MouseEvent) => {
            this.active = true;
            this.sliderMove(rect, event);
        };

        this.sliderMove(rect, event);
        window.addEventListener('mousemove', moveFn);

        const onMouseUp = (event: MouseEvent) => {
            window.removeEventListener('mousemove', moveFn);
            this.sliderMove(rect, event, true);
            this.active = false;
        };

        window.addEventListener('mouseup', onMouseUp, { once: true });
    }

    @Listen('touchstart')
    onTouchStart(event: TouchEvent) {
        if (this.disabled) {
            return;
        }

        this.touch = true;

        const startX = event.touches[0].clientX;
        const startY = event.touches[0].clientY;
        let canceled = false;
        let activated = false;

        const rect = this.elSlider.getBoundingClientRect();
        const moveFn = this.sliderMove.bind(this, rect);

        const activate = (e: TouchEvent) => {
            window.removeEventListener('touchmove', trackMove);
            activated = true;
            this.sliderMove(rect, e);
            window.addEventListener('touchmove', moveFn);

            const onTouchEnd = (e: TouchEvent) => {
                window.removeEventListener('touchmove', moveFn);
                this.sliderMove(rect, e, true);
                this.active = false;
            };

            window.addEventListener('touchend', onTouchEnd, { once: true });
            this.active = true;
        };

        const trackMove = (e: TouchEvent) => {
            const deltaX = Math.abs(e.touches[0].clientX - startX);
            const deltaY = Math.abs(e.touches[0].clientY - startY);
            if (deltaX > 0 || deltaY > 0) {
                const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
                if (angle > 20) {
                    clearTimeout(activationTimer);
                    window.removeEventListener('touchmove', trackMove);
                    canceled = true;
                } else {
                    clearTimeout(activationTimer);
                    activate(e);
                }
            }
        };
        window.addEventListener('touchmove', trackMove);

        const activationTimer = setTimeout(() => activate(event), this.time);

        window.addEventListener(
            'touchend',
            (e) => {
                clearTimeout(activationTimer);
                window.removeEventListener('touchmove', trackMove);
                if (!canceled && !activated) {
                    this.sliderMove(rect, e, true);
                }
            },
            { once: true },
        );
    }

    render() {
        const percent = clamp(((this.value - this.min) / (this.max - this.min)) * 100, 0, 100);
        const expanded = this.touch && this.active;
        const thumbScale = expanded ? 0 : 1;
        const pos = percent - 100;

        const tickPercents = this.ticks.map((v) => ((v - this.min) / (this.max - this.min)) * 100);

        return (
            <Host
                class={{
                    active: this.active,
                    touch: this.touch,
                    disabled: !!this.disabled,
                    'snap-animate': this.animateSnap,
                }}
                tabIndex={this.disabled ? -1 : 0}
                role="slider"
                aria-valuemin={this.min}
                aria-valuemax={this.max}
                aria-valuenow={this.value}
                aria-disabled={this.disabled}
            >
                <div class="slider" ref={(el) => (this.elSlider = el as HTMLInputElement)}>
                    <div class="range">
                        <div class={{ track: true, expanded }} part="track">
                            <div class="back" part="back">
                                {tickPercents.map((tp) => (
                                    <div class="tick" style={{ left: `${tp}%` }} part="tick"></div>
                                ))}
                            </div>
                            <div class="fore" part="fill" style={{ transform: `translateX(${pos}%)` }}>
                                {tickPercents.map((tp) => (
                                    <div class="tick tick-active" style={{ left: `${tp - pos}%` }} part="tick"></div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {this.ghostThumb && (
                        <div class="ghost" style={{ transform: `translateX(${this.ghostPercent - 100}%)` }}>
                            <div class="ghost-handle" part="ghost"></div>
                        </div>
                    )}

                    <div class="thumb" style={{ transform: `translateX(${pos}%)` }}>
                        <div class="handle" part="thumb" style={{ transform: `scale(${thumbScale})` }}></div>
                    </div>
                </div>
            </Host>
        );
    }
}
