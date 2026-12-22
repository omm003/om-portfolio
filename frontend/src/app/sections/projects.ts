import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { LucideArrowRight, LucideClock } from '@lucide/angular';
import { PROJECT_CATEGORIES, PROJECTS } from '../data/profile.data';
import { Project, ProjectCategory } from '../data/profile.models';
import { BrandIcon } from '../shared/brand-icon';
import { SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';
import { ProjectModal } from './project-modal';

type Filter = 'All' | ProjectCategory;

@Component({
  selector: 'app-projects',
  imports: [SectionHeading, RevealDirective, SpotlightDirective, TiltDirective, ProjectModal, BrandIcon, LucideArrowRight, LucideClock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="projects" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="Featured projects" title="Things I've built" subtitle="Generative AI, NLP, computer vision and full-stack analytics. Open a card for architecture and details." />

        <div appReveal class="mb-10 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter projects by category">
          @for (f of filters; track f) {
            <button
              type="button"
              class="rounded-full border px-4 py-2 text-sm font-medium transition duration-300 hover:-translate-y-0.5 active:scale-95"
              [class]="filter() === f ? 'border-accent bg-accent text-navy-950' : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-accent/40'"
              [attr.aria-pressed]="filter() === f"
              [attr.data-testid]="'filter-' + f"
              (click)="filter.set(f)"
            >
              {{ f }}
            </button>
          }
        </div>

        <div class="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          @for (p of visible(); track p.id; let i = $index) {
            <article appReveal="scale" [appRevealDelay]="(i % 3) * 90" [appTilt]="5" appSpotlight class="card card-hover group flex flex-col p-6" data-testid="project-card">
              <div class="flex flex-wrap gap-2">
                @for (c of p.categories; track c) {
                  <span class="chip">{{ c }}</span>
                }
              </div>
              <h3 class="mt-4 text-xl font-semibold transition group-hover:text-accent-soft">{{ p.title }}</h3>
              @if (p.context) {
                <p class="mt-1 text-xs text-accent-soft">{{ p.context }}</p>
              }
              <p class="mt-3 flex-1 leading-relaxed text-muted">{{ p.summary }}</p>
              <div class="mt-5 flex flex-wrap gap-1.5">
                @for (t of p.tags.slice(0, 6); track t) {
                  <span class="chip-muted">{{ t }}</span>
                }
                @if (p.tags.length > 6) {
                  <span class="chip-muted">+{{ p.tags.length - 6 }}</span>
                }
              </div>
              <div class="mt-6 flex items-center gap-3 border-t border-white/[0.07] pt-5">
                @if (p.pending) {
                  <span class="inline-flex items-center gap-1.5 text-sm text-slate-400"><svg lucideClock [size]="15" aria-hidden="true"></svg>Details coming soon</span>
                } @else {
                  <button type="button" class="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:text-accent-soft" (click)="open(p)" [attr.aria-label]="'View details for ' + p.title">
                    View details <svg lucideArrowRight [size]="15" class="transition group-hover:translate-x-0.5" aria-hidden="true"></svg>
                  </button>
                }
                @if (p.links.length) {
                  <a [href]="p.links[0].url" target="_blank" rel="noopener noreferrer" class="ml-auto inline-flex items-center gap-1.5 text-sm text-slate-300 hover:text-white" [attr.aria-label]="p.title + ' on GitHub'">
                    <app-brand-icon name="github" [size]="16" /> Code
                  </a>
                }
              </div>
            </article>
          } @empty {
            <p class="col-span-full text-center text-muted">No projects in this category yet.</p>
          }
        </div>
      </div>
    </section>

    @if (active(); as p) {
      <app-project-modal [project]="p" (closed)="active.set(null)" />
    }
  `,
})
export class Projects {
  protected readonly filters: Filter[] = ['All', ...PROJECT_CATEGORIES];
  protected readonly filter = signal<Filter>('All');
  protected readonly active = signal<Project | null>(null);
  protected readonly visible = computed(() => {
    const f = this.filter();
    return f === 'All' ? PROJECTS : PROJECTS.filter((p) => p.categories.includes(f));
  });

  protected open(project: Project): void {
    this.active.set(project);
  }
}
