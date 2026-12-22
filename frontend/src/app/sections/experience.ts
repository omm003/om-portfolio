import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideBriefcase, LucideCalendar, LucideCheck, LucideMapPin } from '@lucide/angular';
import { EXPERIENCE } from '../data/profile.data';
import { SpotlightDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-experience',
  imports: [SectionHeading, RevealDirective, SpotlightDirective, LucideBriefcase, LucideCalendar, LucideMapPin, LucideCheck],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="experience" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="Experience" title="Professional experience" subtitle="Hands-on industry exposure. Each entry is labelled as training, internship or employment." />

        <ol class="relative mx-auto max-w-4xl pl-6 sm:pl-10"><span class="absolute top-0 bottom-0 left-0 w-px bg-white/10" aria-hidden="true"></span><span appReveal class="timeline-line absolute top-0 bottom-0 left-0 w-px bg-linear-to-b from-accent via-accent/60 to-transparent" aria-hidden="true"></span>
          @for (item of experience; track item.role) {
            <li appReveal="right" class="relative pb-4"><span class="absolute top-6 -left-[32px] flex size-4 sm:-left-[48px]" aria-hidden="true"><span class="absolute inline-flex size-full animate-ping rounded-full bg-accent/60"></span><span class="relative inline-flex size-4 rounded-full bg-accent shadow-[0_0_0_6px_rgb(34_211_238/0.15)]"></span></span><article appSpotlight class="card card-hover p-6 sm:p-8">
                <div class="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span class="chip" data-testid="experience-type">{{ item.type }}</span>
                    <h3 class="mt-3 text-xl font-semibold">{{ item.role }}</h3>
                    <p class="mt-1 flex items-center gap-2 font-medium text-accent-soft"><svg lucideBriefcase [size]="16" aria-hidden="true"></svg>{{ item.organisation }}</p>
                  </div>
                  <div class="space-y-1 text-sm text-muted sm:text-right">
                    <p class="flex items-center gap-1.5 sm:justify-end"><svg lucideCalendar [size]="14" aria-hidden="true"></svg>{{ item.start }} – {{ item.end }}</p>
                    <p class="flex items-center gap-1.5 sm:justify-end"><svg lucideMapPin [size]="14" aria-hidden="true"></svg>{{ item.location }}</p>
                  </div>
                </div>
                <p class="mt-4 text-muted">{{ item.description }}</p>
                <ul class="mt-5 space-y-3">
                  @for (h of item.highlights; track h) {
                    <li class="flex gap-3 text-slate-300 transition duration-300 hover:translate-x-1">
                      <svg lucideCheck [size]="18" class="mt-0.5 shrink-0 text-accent" aria-hidden="true"></svg><span class="leading-relaxed">{{ h }}</span>
                    </li>
                  }
                </ul>
                <div class="mt-6 flex flex-wrap gap-2">
                  @for (s of item.skills; track s) {
                    <span class="chip-muted transition hover:-translate-y-0.5 hover:border-accent/40 hover:text-accent-soft">{{ s }}</span>
                  }
                </div>
              </article>
            </li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class ExperienceSection {
  protected readonly experience = EXPERIENCE;
}
