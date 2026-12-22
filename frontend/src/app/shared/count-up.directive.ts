import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';
import { prefersReducedMotion } from './motion';

const NUMBER = /^(\D*?)(\d+(?:\.\d+)?)(.*)$/;

/**
 * Counts a stat up from zero when it scrolls into view, keeping any prefix and
 * suffix: ">92%", "7.68", "4". The final value is rendered immediately, so
 * screen readers, tests and reduced-motion users always see the real number.
 */
@Directive({ selector: '[appCountUp]', host: { '[textContent]': 'appCountUp()' } })
export class CountUpDirective implements OnDestroy {
  readonly appCountUp = input.required<string>();
  readonly duration = input(1400);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observer?: IntersectionObserver;
  private frame = 0;

  constructor() {
    afterNextRender(() => {
      const match = NUMBER.exec(this.appCountUp());
      if (!match || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
      const [, prefix, num, suffix] = match;
      const target = parseFloat(num);
      const decimals = num.includes('.') ? num.split('.')[1].length : 0;

      this.observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          this.observer?.disconnect();
          const start = performance.now();
          const tick = (now: number) => {
            const t = Math.min(1, (now - start) / this.duration());
            const eased = 1 - Math.pow(1 - t, 3);
            this.el.textContent = `${prefix}${(target * eased).toFixed(decimals)}${suffix}`;
            if (t < 1) this.frame = requestAnimationFrame(tick);
          };
          this.frame = requestAnimationFrame(tick);
        },
        { threshold: 0.6 },
      );
      this.observer.observe(this.el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
    cancelAnimationFrame(this.frame);
  }
}
