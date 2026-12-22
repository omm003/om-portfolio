import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideCrown, LucideDynamicIcon } from '@lucide/angular';
import { ACHIEVEMENTS, LEADERSHIP } from '../data/profile.data';
import { icon } from '../shared/icons';
import { MagneticDirective, SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-achievements',
  imports: [SectionHeading, RevealDirective, SpotlightDirective, TiltDirective, LucideDynamicIcon, LucideCrown],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="achievements" class="section-pad relative">
      <div class="container-page">
        <app-section-heading eyebrow="Sports & achievements" title="Speed, discipline, leadership" subtitle="Track and field results and elected student leadership roles." />

        <!-- Athlete of the Year highlight -->
        @if (highlight; as h) {
          <article appReveal="scale" appSpotlight class="group mb-6 overflow-hidden rounded-3xl border border-amber-300/25 bg-linear-to-br from-amber-400/15 via-navy-800 to-navy-800 p-7 sm:p-10">
            <div class="absolute -top-16 -right-16 size-56 rounded-full bg-amber-300/10 blur-3xl" aria-hidden="true"></div>
            <div class="relative flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
              <span class="shine relative flex size-20 shrink-0 items-center justify-center rounded-2xl bg-amber-300/15 text-amber-300 ring-1 ring-amber-300/30 transition duration-500 group-hover:scale-110 group-hover:rotate-[-8deg]"><span class="absolute -inset-2 animate-spin-slow rounded-3xl border border-dashed border-amber-300/30" aria-hidden="true"></span>
                <svg [lucideIcon]="icon(h.icon)" [size]="40" aria-hidden="true"></svg>
              </span>
              <div>
                <p class="text-xs font-semibold tracking-[0.2em] text-amber-300 uppercase">Top honour</p>
                <h3 class="mt-2 text-3xl font-bold">{{ h.title }}</h3>
                <p class="mt-2 text-muted">{{ h.detail }}</p>
              </div>
            </div>
          </article>
        }

        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          @for (a of golds; track a.title; let i = $index) {
            <article appReveal="scale" [appRevealDelay]="i * 90" [appTilt]="12" class="card card-hover group p-5 text-center" data-testid="medal-card">
              <span class="shine mx-auto flex size-12 items-center justify-center rounded-full bg-linear-to-br from-amber-200 to-amber-500 transition duration-500 group-hover:-translate-y-1 group-hover:rotate-[360deg] text-navy-950 shadow-[0_8px_24px_-8px_rgb(251_191_36/0.6)]">
                <svg [lucideIcon]="icon(a.icon)" [size]="22" aria-hidden="true"></svg>
              </span>
              <h3 class="mt-4 font-semibold">{{ a.title }}</h3>
              <p class="mt-1 text-sm text-amber-200/80">{{ a.detail }}</p>
            </article>
          }
        </div>

        @for (a of participation; track a.title) {
          <article appReveal appSpotlight class="card mt-4 flex items-center gap-4 p-5">
            <span class="icon-tile"><svg [lucideIcon]="icon(a.icon)" [size]="20" aria-hidden="true"></svg></span>
            <div>
              <h3 class="font-semibold">{{ a.title }}</h3>
              <p class="text-sm text-muted">{{ a.detail }}</p>
            </div>
          </article>
        }

        <h3 appReveal class="mt-16 mb-8 text-center text-xl font-semibold">Student leadership</h3>
        <ol class="relative mx-auto grid max-w-3xl gap-6 sm:grid-cols-2">
          @for (r of leadership; track r.title; let i = $index) {
            <li [appReveal]="i % 2 ? 'right' : 'left'" [appRevealDelay]="i * 90" appSpotlight class="card card-hover group p-6">
              <div class="flex items-center gap-3">
                <span class="icon-tile transition duration-300 group-hover:-translate-y-1 group-hover:rotate-12"><svg lucideCrown [size]="20" aria-hidden="true"></svg></span>
                <div>
                  <h4 class="font-semibold">{{ r.title }}</h4>
                  <p class="text-sm text-accent-soft">{{ r.period }}</p>
                </div>
              </div>
              <p class="mt-4 text-sm leading-relaxed text-muted">{{ r.detail }}</p>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Achievements {
  protected readonly icon = icon;
  protected readonly highlight = ACHIEVEMENTS.find((a) => a.tier === 'highlight');
  protected readonly golds = ACHIEVEMENTS.filter((a) => a.tier === 'gold');
  protected readonly participation = ACHIEVEMENTS.filter((a) => a.tier === 'participation');
  protected readonly leadership = LEADERSHIP;
}
