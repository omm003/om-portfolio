import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RevealDirective } from './reveal.directive';

@Component({
  selector: 'app-section-heading',
  imports: [RevealDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div appReveal class="heading-reveal mx-auto mb-12 max-w-2xl text-center sm:mb-16">
      <p class="eyebrow inline-flex items-center gap-3">
        <span class="heading-line" aria-hidden="true"></span>{{ eyebrow() }}<span class="heading-line heading-line-r" aria-hidden="true"></span>
      </p>
      <h2 class="mt-3 text-3xl font-bold sm:text-4xl">{{ title() }}</h2>
      @if (subtitle()) {
        <p class="mt-4 text-base leading-relaxed text-muted sm:text-lg">{{ subtitle() }}</p>
      }
    </div>
  `,
})
export class SectionHeading {
  readonly eyebrow = input.required<string>();
  readonly title = input.required<string>();
  readonly subtitle = input<string>();
}
