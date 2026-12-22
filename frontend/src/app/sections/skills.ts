import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LucideDynamicIcon } from '@lucide/angular';
import { SKILL_CATEGORIES } from '../data/profile.data';
import { icon } from '../shared/icons';
import { SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-skills',
  imports: [SectionHeading, RevealDirective, SpotlightDirective, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="skills" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="Technical skills" title="Tools I build with" subtitle="Pick a category to explore the stack." />

        <div appReveal class="grid grid-cols-1 gap-6 lg:grid-cols-[300px_1fr]">
          <div role="tablist" aria-label="Skill categories" class="scrollbar-thin -mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
            @for (cat of categories; track cat.id) {
              <button
                type="button"
                role="tab"
                [id]="'tab-' + cat.id"
                [attr.aria-selected]="selectedId() === cat.id"
                [attr.aria-controls]="'panel-skills'"
                [attr.data-testid]="'skill-tab-' + cat.id"
                class="group flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium whitespace-nowrap transition duration-300 hover:translate-x-1"
                [class]="selectedId() === cat.id
                  ? 'border-accent/40 bg-accent/10 text-white'
                  : 'border-white/[0.07] bg-navy-800/50 text-slate-400 hover:border-white/20 hover:text-slate-200'"
                (click)="selectedId.set(cat.id)"
              >
                <svg [lucideIcon]="icon(cat.icon)" [size]="18" [class]="selectedId() === cat.id ? 'text-accent scale-125 transition' : 'transition group-hover:scale-110'" aria-hidden="true"></svg>
                {{ cat.title }}
              </button>
            }
          </div>

          @if (selected(); as cat) {
            <div id="panel-skills" role="tabpanel" [attr.aria-labelledby]="'tab-' + cat.id" appSpotlight class="card p-6 sm:p-8">
              <div class="flex items-center gap-4">
                <span class="icon-tile size-12 animate-pop-in"><svg [lucideIcon]="icon(cat.icon)" [size]="22" aria-hidden="true"></svg></span>
                <div>
                  <h3 class="text-xl font-semibold">{{ cat.title }}</h3>
                  <p class="text-sm text-muted">{{ cat.description }}</p>
                </div>
              </div>
              <ul class="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" data-testid="skill-list">
                @for (skill of cat.skills; track skill; let i = $index) {
                  <li
                    class="flex animate-pop-in items-center gap-3 rounded-xl border border-white/[0.07] bg-navy-900/60 px-4 py-3 text-sm text-slate-200 transition duration-300 hover:-translate-y-1 hover:border-accent/40 hover:bg-accent/[0.08] hover:shadow-[0_10px_30px_-12px_rgb(34_211_238/0.5)]"
                    [style.animation-delay.ms]="i * 35"
                  >
                    <span class="size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true"></span>{{ skill }}
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class Skills {
  protected readonly categories = SKILL_CATEGORIES;
  protected readonly icon = icon;
  protected readonly selectedId = signal(SKILL_CATEGORIES[0].id);
  protected readonly selected = computed(() => this.categories.find((c) => c.id === this.selectedId()));
}
