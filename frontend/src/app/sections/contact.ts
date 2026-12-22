import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { LucideBot, LucideCheck, LucideCopy, LucideDownload, LucideMail, LucideMapPin, LucidePhone } from '@lucide/angular';
import { ChatStore } from '../chat/chat.store';
import { PROFILE } from '../data/profile.data';
import { BrandIcon } from '../shared/brand-icon';
import { MagneticDirective, SpotlightDirective, TiltDirective } from '../shared/pointer-effects';
import { RevealDirective } from '../shared/reveal.directive';
import { SectionHeading } from '../shared/section-heading';

@Component({
  selector: 'app-contact',
  imports: [SectionHeading, RevealDirective, MagneticDirective, SpotlightDirective, BrandIcon, LucideMail, LucidePhone, LucideMapPin, LucideCopy, LucideCheck, LucideBot, LucideDownload],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="contact" class="section-pad">
      <div class="container-page">
        <app-section-heading eyebrow="Contact" title="Let's work together" subtitle="Open to fresher opportunities in AI/ML, Generative AI, NLP and Data Engineering." />

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div appReveal="left" appSpotlight class="card grid min-w-0 grid-cols-1 gap-4 p-6 sm:grid-cols-2 sm:p-8">
            <div class="flex items-start gap-4 rounded-xl border border-white/[0.07] bg-navy-900/50 p-4 sm:col-span-2">
              <span class="icon-tile"><svg lucideMail [size]="20" aria-hidden="true"></svg></span>
              <div class="min-w-0 flex-1">
                <p class="text-xs tracking-wide text-muted uppercase">Email</p>
                <a [href]="'mailto:' + profile.email" class="mt-0.5 block truncate font-medium text-white hover:text-accent" data-testid="contact-email">{{ profile.email }}</a>
              </div>
              <button type="button" class="rounded-lg p-2 text-muted hover:bg-white/5 hover:text-white" [attr.aria-label]="copied() ? 'Email copied' : 'Copy email address'" (click)="copyEmail()">
                @if (copied()) {
                  <svg lucideCheck [size]="18" class="text-emerald-400" aria-hidden="true"></svg>
                } @else {
                  <svg lucideCopy [size]="18" aria-hidden="true"></svg>
                }
              </button>
            </div>
            <div class="flex items-start gap-4 rounded-xl border border-white/[0.07] bg-navy-900/50 p-4">
              <span class="icon-tile"><svg lucidePhone [size]="20" aria-hidden="true"></svg></span>
              <div>
                <p class="text-xs tracking-wide text-muted uppercase">Phone</p>
                <a [href]="'tel:' + phoneHref" class="mt-0.5 block font-medium text-white hover:text-accent">{{ profile.phone }}</a>
              </div>
            </div>
            <div class="flex items-start gap-4 rounded-xl border border-white/[0.07] bg-navy-900/50 p-4">
              <span class="icon-tile"><svg lucideMapPin [size]="20" aria-hidden="true"></svg></span>
              <div>
                <p class="text-xs tracking-wide text-muted uppercase">Location</p>
                <p class="mt-0.5 font-medium text-white">{{ profile.location }}</p>
              </div>
            </div>
            <a [href]="profile.github" target="_blank" rel="noopener noreferrer" class="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-navy-900/50 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent/40">
              <span class="icon-tile"><app-brand-icon name="github" [size]="20" /></span>
              <div class="min-w-0">
                <p class="text-xs tracking-wide text-muted uppercase">GitHub</p>
                <p class="mt-0.5 truncate font-medium text-white">github.com/omm003</p>
              </div>
            </a>
            <a [href]="profile.linkedin" target="_blank" rel="noopener noreferrer" class="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-navy-900/50 p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent/40">
              <span class="icon-tile"><app-brand-icon name="linkedin" [size]="20" /></span>
              <div class="min-w-0">
                <p class="text-xs tracking-wide text-muted uppercase">LinkedIn</p>
                <p class="mt-0.5 truncate font-medium text-white">om-prakash-pradhan</p>
              </div>
            </a>
          </div>

          <div appReveal="right" [appRevealDelay]="100" appSpotlight class="overflow-hidden rounded-2xl border border-accent/25 bg-linear-to-br from-accent/15 via-navy-800 to-navy-800 p-8">
            <div class="absolute -right-10 -bottom-10 size-48 rounded-full bg-accent/20 blur-3xl" aria-hidden="true"></div>
            <span class="relative icon-tile size-12 animate-float"><svg lucideBot [size]="24" aria-hidden="true"></svg></span>
            <h3 class="relative mt-5 text-2xl font-bold">Have a quick question?</h3>
            <p class="relative mt-3 leading-relaxed text-muted">My AI assistant answers questions about my education, experience, projects and skills, using only my CV and approved profile notes.</p>
            <div class="relative mt-7 flex flex-wrap gap-3">
              <button appMagnetic type="button" class="btn-primary shine" (click)="chat.open()"><svg lucideBot [size]="18" aria-hidden="true"></svg> Ask Om's AI Assistant</button>
              <a [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn-ghost"><svg lucideDownload [size]="16" aria-hidden="true"></svg> CV</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class Contact {
  protected readonly profile = PROFILE;
  protected readonly chat = inject(ChatStore);
  protected readonly phoneHref = PROFILE.phone.replace(/\s+/g, '');
  protected readonly copied = signal(false);

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      /* clipboard unavailable: the mailto link still works */
    }
  }
}
