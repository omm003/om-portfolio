import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, input, signal } from '@angular/core';
import { prefersReducedMotion } from './motion';

/** Types, holds and deletes each phrase in turn. Screen readers get the full list once. */
@Component({
  selector: 'app-typewriter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="sr-only">{{ words().join(', ') }}</span>
    <span aria-hidden="true" data-testid="typewriter-text">{{ text() }}</span><span aria-hidden="true" class="ml-0.5 inline-block w-[2px] animate-caret self-stretch bg-accent align-middle">&nbsp;</span>
  `,
  host: { class: 'inline-flex items-center' },
})
export class Typewriter {
  readonly words = input.required<readonly string[]>();
  readonly typeMs = input(65);
  readonly deleteMs = input(35);
  readonly holdMs = input(1700);

  protected readonly text = signal('');
  private timer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
    afterNextRender(() => {
      const words = this.words();
      if (!words.length) return;
      if (prefersReducedMotion()) {
        this.text.set(words[0]);
        return;
      }
      this.step(0, 0, false);
    });
  }

  private step(wordIndex: number, length: number, deleting: boolean): void {
    const word = this.words()[wordIndex];
    this.text.set(word.slice(0, length));
    if (!deleting && length === word.length) {
      this.timer = setTimeout(() => this.step(wordIndex, length - 1, true), this.holdMs());
    } else if (deleting && length === 0) {
      this.timer = setTimeout(() => this.step((wordIndex + 1) % this.words().length, 1, false), 300);
    } else {
      this.timer = setTimeout(
        () => this.step(wordIndex, length + (deleting ? -1 : 1), deleting),
        deleting ? this.deleteMs() : this.typeMs(),
      );
    }
  }
}
