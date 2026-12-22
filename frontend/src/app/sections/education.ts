import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideAward, LucideCalendar, LucideGraduationCap, LucideMapPin } from '@lucide/angular';
import { CERTIFICATIONS, EDUCATION } from '../data/profile.data';
import { CountUpDirective } from '../shared/count-up.directive';
import { SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-education',
  imports: [SectionHeading, RevealDirective, CountUpDirective, SpotlightDirective, TiltDirective, LucideGraduationCap, LucideCalendar, LucideMapPin, LucideAward],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="education" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="Education & certifications" title="Learning path" />

        <div class="grid gap-6 lg:grid-cols-3">
          @for (e of education; track e.qualification; let i = $index) {
            <article appReveal [appRevealDelay]="i * 110" [appTilt]="6" appSpotlight class="card card-hover group flex flex-col p-6">
              <div class="flex items-start justify-between gap-4">
                <span class="icon-tile transition duration-300 group-hover:scale-110 group-hover:-rotate-6"><svg lucideGraduationCap [size]="20" aria-hidden="true"></svg></span>
                <div class="text-right">
                  <p class="text-2xl font-bold text-accent tabular-nums" [appCountUp]="e.score"></p>
                  <p class="text-xs tracking-wide text-muted uppercase">{{ e.scoreLabel }}</p>
                </div>
              </div>
              <h3 class="mt-5 text-lg font-semibold">{{ e.qualification }}</h3>
              <p class="mt-1 font-medium text-accent-soft">{{ e.institution }}</p>
              <div class="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
                <span class="inline-flex items-center gap-1.5"><svg lucideCalendar [size]="14" aria-hidden="true"></svg>{{ e.period }}</span>
                <span class="inline-flex items-center gap-1.5"><svg lucideMapPin [size]="14" aria-hidden="true"></svg>{{ e.location }}</span>
              </div>
            </article>
          }
        </div>

        <h3 appReveal class="mt-16 mb-6 text-center text-xl font-semibold">Certifications</h3>
        <div class="grid gap-4 sm:grid-cols-2">
          @for (c of certifications; track c.title; let i = $index) {
            <article [appReveal]="i % 2 ? 'right' : 'left'" [appRevealDelay]="i * 80" appSpotlight class="card card-hover group flex items-start gap-4 p-5">
              <span class="icon-tile transition duration-300 group-hover:rotate-12 group-hover:scale-110"><svg lucideAward [size]="20" aria-hidden="true"></svg></span>
              <div class="min-w-0">
                <h4 class="font-semibold leading-snug">{{ c.title }}</h4>
                <p class="mt-1 text-sm text-muted">{{ c.issuer }}</p>
              </div>
              <span class="chip-muted ml-auto shrink-0">{{ c.year }}</span>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class EducationSection {
  protected readonly education = EDUCATION;
  protected readonly certifications = CERTIFICATIONS;
}
