import { Directive, ElementRef, OnDestroy, afterNextRender, inject, input } from '@angular/core';

export type RevealVariant = '' | 'up' | 'left' | 'right' | 'scale';

/**
 * Animates an element in when it scrolls into view.
 * Usage: `appReveal` (fade up), `appReveal="left" | "right" | "scale"`, plus `[appRevealDelay]="ms"`.
 */
@Directive({
  selector: '[appReveal]',
  host: {
    class: 'reveal',
    '[class.reveal-left]': "appReveal() === 'left'",
    '[class.reveal-right]': "appReveal() === 'right'",
    '[class.reveal-scale]': "appReveal() === 'scale'",
    '[style.--reveal-delay.ms]': 'appRevealDelay()',
  },
})
export class RevealDirective implements OnDestroy {
  readonly appReveal = input<RevealVariant>('');
  readonly appRevealDelay = input(0);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      const node = this.el.nativeElement;
      if (typeof IntersectionObserver === 'undefined') {
        node.classList.add('is-visible');
        return;
      }
      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              node.classList.add('is-visible');
              this.observer?.disconnect();
            }
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
      );
      this.observer.observe(node);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
