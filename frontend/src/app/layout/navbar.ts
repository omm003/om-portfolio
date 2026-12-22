import { ChangeDetectionStrategy, Component, DestroyRef, afterNextRender, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { LucideDownload, LucideMenu, LucideX } from '@lucide/angular';
import { PROFILE } from '../data/profile.data';

export const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'contact', label: 'Contact' },
] as const;

@Component({
  selector: 'app-navbar',
  imports: [LucideMenu, LucideX, LucideDownload],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:scroll)': 'onScroll()' },
  template: `
    <header
      class="fixed inset-x-0 top-0 z-40 transition duration-300"
      [class]="scrolled() || menuOpen() ? 'border-b border-white/10 bg-navy-900/80 backdrop-blur-xl' : 'border-b border-transparent'"
    >
      <nav class="container-page flex h-16 items-center justify-between" aria-label="Primary">
        <a href="#top" class="flex items-center gap-2 font-semibold text-white" (click)="menuOpen.set(false)">
          <span class="flex size-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-navy-950">OP</span>
          <span class="hidden sm:inline">{{ profile.name }}</span>
        </a>

        <ul class="hidden items-center gap-1 lg:flex">
          @for (link of links; track link.id) {
            <li>
              <a
                [href]="'#' + link.id"
                class="nav-link rounded-lg px-3 py-2 text-sm font-medium transition hover:text-white"
                [class]="active() === link.id ? 'text-accent' : 'text-slate-400'"
                [attr.aria-current]="active() === link.id ? 'true' : null"
                >{{ link.label }}</a
              >
            </li>
          }
        </ul>

        <div class="flex items-center gap-2">
          <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn-primary hidden px-4! py-2! sm:inline-flex">
            <svg lucideDownload [size]="16" aria-hidden="true"></svg> CV
          </a>
          <button
            type="button"
            class="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden"
            data-testid="nav-toggle"
            [attr.aria-expanded]="menuOpen()"
            aria-controls="mobile-menu"
            [attr.aria-label]="menuOpen() ? 'Close menu' : 'Open menu'"
            (click)="menuOpen.update((v) => !v)"
          >
            @if (menuOpen()) {
              <svg lucideX [size]="22" aria-hidden="true"></svg>
            } @else {
              <svg lucideMenu [size]="22" aria-hidden="true"></svg>
            }
          </button>
        </div>
      </nav>

      @if (menuOpen()) {
        <div id="mobile-menu" class="border-t border-white/10 lg:hidden" data-testid="mobile-menu">
          <ul class="container-page grid gap-1 py-4">
            @for (link of links; track link.id) {
              <li>
                <a [href]="'#' + link.id" class="block rounded-lg px-3 py-2.5 text-base text-slate-200 hover:bg-white/5" (click)="menuOpen.set(false)">{{ link.label }}</a>
              </li>
            }
            <li class="pt-2 sm:hidden">
              <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn-primary w-full">
                <svg lucideDownload [size]="16" aria-hidden="true"></svg> Download My CV
              </a>
            </li>
          </ul>
        </div>
      }
    </header>
  `,
})
export class Navbar {
  protected readonly profile = PROFILE;
  protected readonly links = NAV_LINKS;
  protected readonly scrolled = signal(false);
  protected readonly menuOpen = signal(false);
  protected readonly active = signal<string | null>(null);

  constructor() {
    const document = inject(DOCUMENT);
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) if (e.isIntersecting) this.active.set(e.target.id);
        },
        { rootMargin: '-45% 0px -50% 0px' },
      );
      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (el) observer.observe(el);
      }
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }

  protected onScroll(): void {
    const isScrolled = window.scrollY > 12;
    if (isScrolled !== this.scrolled()) this.scrolled.set(isScrolled);
  }
}
