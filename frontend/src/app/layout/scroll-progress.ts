import { ChangeDetectionStrategy, Component, ElementRef, NgZone, OnDestroy, afterNextRender, inject, signal, viewChild } from '@angular/core';
import { LucideArrowUp } from '@lucide/angular';
import { ChatStore } from '../chat/chat.store';

/** Reading-progress bar along the top edge, plus a back-to-top button. */
@Component({
  selector: 'app-scroll-progress',
  imports: [LucideArrowUp],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pointer-events-none fixed inset-x-0 top-0 z-[45] h-[3px]" aria-hidden="true">
      <div #bar class="h-full origin-left scale-x-0 bg-linear-to-r from-accent via-cyan-300 to-blue-400 shadow-[0_0_12px_rgb(34_211_238/0.7)]"></div>
    </div>
    @if (showTop() && !chat.isOpen() && !chat.teaserVisible()) {
      <button
        type="button"
        data-testid="back-to-top"
        class="fixed right-5 bottom-24 z-40 flex size-10 animate-pop-in items-center justify-center rounded-full border border-white/10 bg-navy-800/90 text-slate-300 backdrop-blur transition hover:-translate-y-0.5 hover:border-accent/50 hover:text-accent sm:right-8 sm:bottom-28"
        aria-label="Back to top"
        (click)="toTop()"
      >
        <svg lucideArrowUp [size]="18" aria-hidden="true"></svg>
      </button>
    }
  `,
})
export class ScrollProgress implements OnDestroy {
  protected readonly chat = inject(ChatStore);
  protected readonly showTop = signal(false);
  private readonly bar = viewChild.required<ElementRef<HTMLElement>>('bar');
  private readonly zone = inject(NgZone);
  private frame = 0;
  private listener?: () => void;

  constructor() {
    afterNextRender(() =>
      this.zone.runOutsideAngular(() => {
        this.listener = () => {
          cancelAnimationFrame(this.frame);
          this.frame = requestAnimationFrame(() => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            const progress = max > 0 ? Math.min(1, window.scrollY / max) : 0;
            this.bar().nativeElement.style.transform = `scaleX(${progress})`;
            const show = window.scrollY > 700;
            if (show !== this.showTop()) this.zone.run(() => this.showTop.set(show));
          });
        };
        window.addEventListener('scroll', this.listener, { passive: true });
        this.listener();
      }),
    );
  }

  protected toTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  ngOnDestroy(): void {
    if (this.listener) window.removeEventListener('scroll', this.listener);
    cancelAnimationFrame(this.frame);
  }
}
