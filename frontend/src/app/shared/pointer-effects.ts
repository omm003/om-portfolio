import { Directive, ElementRef, NgZone, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { hasFinePointer, prefersReducedMotion } from './motion';

/**
 * Base for pointer-driven effects: attaches passive listeners outside change
 * detection and batches DOM writes into one animation frame.
 */
@Directive()
abstract class PointerEffect implements OnDestroy {
  protected readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly zone = inject(NgZone);
  private frame = 0;
  private cleanup: (() => void)[] = [];

  /** Override to allow the effect on touch devices (default: fine pointers only). */
  protected readonly touchFriendly: boolean = false;

  constructor() {
    afterNextRender(() => {
      if (prefersReducedMotion() || (!this.touchFriendly && !hasFinePointer())) return;
      this.zone.runOutsideAngular(() => {
        const move = (e: PointerEvent) => {
          cancelAnimationFrame(this.frame);
          this.frame = requestAnimationFrame(() => this.onMove(e, this.el.getBoundingClientRect()));
        };
        const leave = () => {
          cancelAnimationFrame(this.frame);
          this.onLeave();
        };
        this.el.addEventListener('pointermove', move, { passive: true });
        this.el.addEventListener('pointerleave', leave, { passive: true });
        this.cleanup.push(() => this.el.removeEventListener('pointermove', move), () => this.el.removeEventListener('pointerleave', leave));
      });
    });
  }

  protected abstract onMove(e: PointerEvent, rect: DOMRect): void;
  protected abstract onLeave(): void;

  ngOnDestroy(): void {
    cancelAnimationFrame(this.frame);
    this.cleanup.forEach((fn) => fn());
  }
}

/** 3D tilt towards the cursor, with an optional moving glare (`.tilt-glare` child). */
@Directive({ selector: '[appTilt]', host: { class: 'tilt' } })
export class TiltDirective extends PointerEffect {
  readonly appTilt = input<number | ''>('');

  protected onMove(e: PointerEvent, r: DOMRect): void {
    const max = typeof this.appTilt() === 'number' ? (this.appTilt() as number) : 8;
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    this.el.style.setProperty('--tilt-x', `${((0.5 - py) * max * 2).toFixed(2)}deg`);
    this.el.style.setProperty('--tilt-y', `${((px - 0.5) * max * 2).toFixed(2)}deg`);
    this.el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
    this.el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
    this.el.classList.add('is-tilting');
  }

  protected onLeave(): void {
    this.el.classList.remove('is-tilting');
    this.el.style.setProperty('--tilt-x', '0deg');
    this.el.style.setProperty('--tilt-y', '0deg');
  }
}

/** Cursor-following radial glow on cards (CSS: `.spotlight`). Works for touch too. */
@Directive({ selector: '[appSpotlight]', host: { class: 'spotlight' } })
export class SpotlightDirective extends PointerEffect {
  protected override readonly touchFriendly = true;

  protected onMove(e: PointerEvent, r: DOMRect): void {
    this.el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    this.el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }

  protected onLeave(): void {}
}

/** Buttons that lean slightly towards the cursor. */
@Directive({ selector: '[appMagnetic]', host: { class: 'magnetic' } })
export class MagneticDirective extends PointerEffect {
  protected onMove(e: PointerEvent, r: DOMRect): void {
    const dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
    const dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
    this.el.style.setProperty('--mag-x', `${Math.max(-10, Math.min(10, dx)).toFixed(1)}px`);
    this.el.style.setProperty('--mag-y', `${Math.max(-8, Math.min(8, dy)).toFixed(1)}px`);
  }

  protected onLeave(): void {
    this.el.style.setProperty('--mag-x', '0px');
    this.el.style.setProperty('--mag-y', '0px');
  }
}
