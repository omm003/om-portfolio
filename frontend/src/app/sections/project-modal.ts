import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { LucideCheck, LucideExternalLink, LucideLayers, LucideStar, LucideX, LucideZap } from '@lucide/angular';
import { Project } from '../data/profile.models';

@Component({
  selector: 'app-project-modal',
  imports: [LucideX, LucideLayers, LucideCheck, LucideStar, LucideExternalLink, LucideZap],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'close()' },
  template: `
    <div class="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6" data-testid="project-modal">
      <div class="absolute inset-0 bg-navy-950/80 backdrop-blur-sm" (click)="close()" aria-hidden="true"></div>
      <div
        #dialog
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'project-title-' + project().id"
        tabindex="-1"
        class="relative flex max-h-[92dvh] w-full max-w-2xl animate-pop-in flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-navy-800 shadow-2xl focus:outline-none sm:rounded-3xl"
      >
        <header class="flex items-start gap-4 border-b border-white/10 p-6">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap gap-2">
              @for (c of project().categories; track c) {
                <span class="chip">{{ c }}</span>
              }
            </div>
            <h2 [id]="'project-title-' + project().id" class="mt-3 text-2xl font-bold">{{ project().title }}</h2>
            @if (project().context) {
              <p class="mt-1 text-sm text-accent-soft">{{ project().context }}</p>
            }
          </div>
          <button type="button" class="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-white" aria-label="Close project details" data-testid="modal-close" (click)="close()">
            <svg lucideX [size]="20" aria-hidden="true"></svg>
          </button>
        </header>

        <div class="scrollbar-thin space-y-7 overflow-y-auto p-6">
          <p class="leading-relaxed text-slate-300">{{ project().summary }}</p>

          @if (project().architecture.length) {
            <section>
              <h3 class="flex items-center gap-2 text-sm font-semibold tracking-wide text-white uppercase"><svg lucideLayers [size]="16" class="text-accent" aria-hidden="true"></svg>Architecture</h3>
              <ul class="mt-3 space-y-2.5">
                @for (a of project().architecture; track a) {
                  <li class="flex gap-3 text-sm leading-relaxed text-muted"><span class="mt-2 size-1.5 shrink-0 rounded-full bg-accent"></span>{{ a }}</li>
                }
              </ul>
            </section>
          }

          @if (project().contributions.length) {
            <section>
              <h3 class="flex items-center gap-2 text-sm font-semibold tracking-wide text-white uppercase"><svg lucideCheck [size]="16" class="text-accent" aria-hidden="true"></svg>My contributions</h3>
              <ul class="mt-3 space-y-2.5">
                @for (c of project().contributions; track c) {
                  <li class="flex gap-3 text-sm leading-relaxed text-muted"><span class="mt-2 size-1.5 shrink-0 rounded-full bg-accent"></span>{{ c }}</li>
                }
              </ul>
            </section>
          }

          @if (project().highlights.length) {
            <section>
              <h3 class="flex items-center gap-2 text-sm font-semibold tracking-wide text-white uppercase"><svg lucideStar [size]="16" class="text-accent" aria-hidden="true"></svg>Results</h3>
              <ul class="mt-3 grid gap-2 sm:grid-cols-2">
                @for (h of project().highlights; track h) {
                  <li class="flex items-start gap-2 rounded-xl border border-accent/20 bg-accent/[0.06] p-3 text-sm text-accent-soft"><svg lucideZap [size]="15" class="mt-0.5 shrink-0" aria-hidden="true"></svg>{{ h }}</li>
                }
              </ul>
            </section>
          }

          <section>
            <h3 class="text-sm font-semibold tracking-wide text-white uppercase">Tech stack</h3>
            <div class="mt-3 flex flex-wrap gap-2">
              @for (t of project().tags; track t) {
                <span class="chip-muted">{{ t }}</span>
              }
            </div>
          </section>
        </div>

        @if (project().links.length) {
          <footer class="flex flex-wrap gap-3 border-t border-white/10 p-5">
            @for (l of project().links; track l.url) {
              <a [href]="l.url" target="_blank" rel="noopener noreferrer" class="btn-ghost px-4! py-2!">
                {{ l.label }} <svg lucideExternalLink [size]="14" aria-hidden="true"></svg>
              </a>
            }
          </footer>
        }
      </div>
    </div>
  `,
})
export class ProjectModal {
  readonly project = input.required<Project>();
  readonly closed = output<void>();

  private readonly dialog = viewChild<ElementRef<HTMLElement>>('dialog');
  private readonly document = inject(DOCUMENT);
  private readonly previouslyFocused = this.document.activeElement as HTMLElement | null;

  constructor() {
    this.document.body.classList.add('scroll-locked');
    afterNextRender(() => this.dialog()?.nativeElement.focus());
    inject(DestroyRef).onDestroy(() => {
      this.document.body.classList.remove('scroll-locked');
      this.previouslyFocused?.focus?.();
    });
  }

  protected close(): void {
    this.closed.emit();
  }
}
