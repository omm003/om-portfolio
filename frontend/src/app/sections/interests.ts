import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { INTERESTS } from '../data/profile.data';
import { icon } from '../shared/icons';
import { MagneticDirective, SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-interests',
  imports: [SectionHeading, RevealDirective, SpotlightDirective, TiltDirective, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="interests" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="Beyond the code" title="Personal interests" subtitle="What keeps me curious and moving." />
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          @for (card of interests; track card.title; let i = $index) {
            <article appReveal="scale" [appRevealDelay]="i * 90" [appTilt]="8" appSpotlight class="card group p-6"
              [class]="card.items.length ? 'card-hover' : 'border-dashed! bg-navy-800/30!'"
              data-testid="interest-card"
            >
              <span class="icon-tile transition duration-300 group-hover:scale-110 group-hover:rotate-6"><svg [lucideIcon]="icon(card.icon)" [size]="20" aria-hidden="true"></svg></span>
              <h3 class="mt-4 font-semibold">{{ card.title }}</h3>
              @if (card.items.length) {
                <ul class="mt-3 space-y-1.5">
                  @for (item of card.items; track item) {
                    <li class="flex gap-2 text-sm text-muted"><span class="mt-2 size-1 shrink-0 rounded-full bg-accent"></span>{{ item }}</li>
                  }
                </ul>
              } @else {
                <p class="mt-3 text-sm text-slate-500 italic">Coming soon.</p>
              }
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Interests {
  protected readonly interests = INTERESTS;
  protected readonly icon = icon;
}
