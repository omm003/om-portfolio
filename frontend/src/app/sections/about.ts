import { ChangeDetectionStrategy, Component } from '@angular/core';
import { LucideBookOpen, LucideBriefcase, LucideDynamicIcon, LucideTarget, LucideUser } from '@lucide/angular';
import { ABOUT } from '../data/profile.data';
import { CountUpDirective } from '../shared/count-up.directive';
import { icon } from '../shared/icons';
import { SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-about',
  imports: [SectionHeading, RevealDirective, CountUpDirective, SpotlightDirective, TiltDirective, LucideDynamicIcon, LucideUser, LucideBookOpen, LucideBriefcase, LucideTarget],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="about" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="About me" title="Engineer, learner, athlete" subtitle="A short introduction to who I am and where I'm heading." />

        <div class="grid gap-6 lg:grid-cols-2">
          @for (block of blocks; track block.title; let i = $index) {
            <article [appReveal]="i % 2 ? 'right' : 'left'" [appRevealDelay]="i * 80" appSpotlight class="card card-hover group p-6 sm:p-7">
              <div class="flex items-center gap-3">
                <span class="icon-tile transition duration-300 group-hover:scale-110 group-hover:rotate-6">@switch (block.icon) {
                    @case ('user') { <svg lucideUser [size]="20" aria-hidden="true"></svg> }
                    @case ('book') { <svg lucideBookOpen [size]="20" aria-hidden="true"></svg> }
                    @case ('briefcase') { <svg lucideBriefcase [size]="20" aria-hidden="true"></svg> }
                    @default { <svg lucideTarget [size]="20" aria-hidden="true"></svg> }
                  }
                </span>
                <h3 class="text-lg font-semibold">{{ block.title }}</h3>
              </div>
              <p class="mt-4 leading-relaxed text-muted">{{ block.text }}</p>
            </article>
          }
        </div>

        <div class="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          @for (stat of about.stats; track stat.label; let i = $index) {
            <div appReveal="scale" [appRevealDelay]="i * 90" appSpotlight class="card card-hover p-5 text-center"><p class="text-3xl font-bold text-accent tabular-nums" [appCountUp]="stat.value"></p>
              <p class="mt-1 text-sm text-muted">{{ stat.label }}</p>
            </div>
          }
        </div>

        <h3 appReveal class="mt-16 mb-6 text-center text-xl font-semibold">Strengths</h3>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          @for (s of about.strengths; track s.title; let i = $index) {
            <div appReveal [appRevealDelay]="i * 90" appTilt appSpotlight class="card card-hover group p-5"><span class="icon-tile size-10 transition duration-300 group-hover:scale-110 group-hover:-rotate-6"><svg [lucideIcon]="icon(s.icon)" [size]="18" aria-hidden="true"></svg></span>
              <h4 class="mt-4 font-semibold">{{ s.title }}</h4>
              <p class="mt-1.5 text-sm leading-relaxed text-muted">{{ s.detail }}</p>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class About {
  protected readonly about = ABOUT;
  protected readonly icon = icon;
  protected readonly blocks = [
    { title: 'Introduction', icon: 'user', text: ABOUT.introduction },
    { title: 'Academic journey', icon: 'book', text: ABOUT.academic },
    { title: 'Professional development', icon: 'briefcase', text: ABOUT.professional },
    { title: 'Interests & ambitions', icon: 'target', text: ABOUT.ambitions },
  ];
}
