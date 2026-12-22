import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideArrowRight, LucideBot, LucideChevronDown, LucideDownload, LucideGraduationCap, LucideMapPin, LucideSparkles } from '@lucide/angular';
import { ChatStore } from '../chat/chat.store';
import { PROFILE } from '../data/profile.data';
import { BrandIcon } from '../shared/brand-icon';
import { NeuralBackground } from '../shared/neural-background';
import { MagneticDirective, TiltDirective } from '../shared/pointer-effects';
import { Typewriter } from '../shared/typewriter';

@Component({
  selector: 'app-hero',
  imports: [
    BrandIcon,
    NeuralBackground,
    Typewriter,
    TiltDirective,
    MagneticDirective,
    LucideDownload,
    LucideArrowRight,
    LucideMapPin,
    LucideGraduationCap,
    LucideSparkles,
    LucideBot,
    LucideChevronDown,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section id="top" class="relative isolate overflow-hidden pt-28 pb-20 sm:pt-32 lg:min-h-[100svh] lg:pt-36 lg:pb-28">
      <!-- Animated backdrop: aurora blobs + interactive neural network -->
      <div class="pointer-events-none absolute inset-0 -z-20" aria-hidden="true">
        <div class="absolute -top-40 right-[-10%] size-[38rem] animate-aurora rounded-full bg-accent/15 blur-3xl"></div>
        <div class="absolute top-1/3 left-[-15%] size-[30rem] animate-aurora rounded-full bg-blue-500/10 blur-3xl [animation-delay:-6s]"></div>
        <div class="absolute bottom-[-20%] left-1/3 size-[26rem] animate-aurora rounded-full bg-violet-500/10 blur-3xl [animation-delay:-12s]"></div>
      </div>
      <app-neural-background />
      <div class="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-navy-900)_85%)]" aria-hidden="true"></div>

      <div class="container-page grid items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div class="text-center lg:text-left">
          <p class="chip mx-auto animate-fade-up lg:mx-0">
            <span class="relative mr-2 flex size-2">
              <span class="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex size-2 rounded-full bg-emerald-400"></span>
            </span>
            Open to fresher roles in AI/ML & GenAI
          </p>
          <h1 class="mt-6 animate-fade-up text-4xl leading-[1.08] font-extrabold [animation-delay:80ms] sm:text-5xl lg:text-6xl">
            Hi, I'm <span class="text-gradient-animated">{{ profile.name }}</span>
          </h1>
          <p class="mt-5 flex animate-fade-up flex-wrap items-center justify-center gap-x-2 text-lg font-semibold [animation-delay:160ms] sm:text-2xl lg:justify-start">
            <span class="font-mono text-accent">&gt;</span>
            <app-typewriter class="min-h-[1.5em] text-accent-soft" [words]="profile.headline" />
          </p>
          <p class="mx-auto mt-6 max-w-xl animate-fade-up text-base leading-relaxed text-muted [animation-delay:240ms] sm:text-lg lg:mx-0">{{ profile.intro }}</p>

          <div class="mt-6 flex animate-fade-up flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-400 [animation-delay:300ms] lg:justify-start">
            <span class="inline-flex items-center gap-1.5"><svg lucideMapPin [size]="15" class="text-accent" aria-hidden="true"></svg>{{ profile.location }}</span>
            <span class="inline-flex items-center gap-1.5"><svg lucideGraduationCap [size]="15" class="text-accent" aria-hidden="true"></svg>B.Tech CSE · KIIT University</span>
          </div>

          <div class="mt-9 flex animate-fade-up flex-wrap justify-center gap-3 [animation-delay:380ms] lg:justify-start">
            <a appMagnetic [href]="profile.cvUrl" [attr.download]="profile.cvFileName" class="btn-primary shine" data-testid="download-cv">
              <svg lucideDownload [size]="18" aria-hidden="true"></svg> Download My CV
            </a>
            <a appMagnetic href="#projects" class="btn-ghost group">Explore Projects <svg lucideArrowRight [size]="16" class="transition group-hover:translate-x-1" aria-hidden="true"></svg></a>
            <a appMagnetic [href]="profile.github" target="_blank" rel="noopener noreferrer" class="btn-ghost" data-testid="github-link">
              <app-brand-icon name="github" /> GitHub
            </a>
            <a appMagnetic [href]="profile.linkedin" target="_blank" rel="noopener noreferrer" class="btn-ghost" data-testid="linkedin-link">
              <app-brand-icon name="linkedin" /> LinkedIn
            </a>
          </div>

          <button type="button" class="group mt-6 inline-flex animate-fade-up items-center gap-2 text-sm text-slate-400 transition [animation-delay:460ms] hover:text-accent" (click)="chat.open()">
            <svg lucideBot [size]="16" class="group-hover:animate-wiggle" aria-hidden="true"></svg> Or ask my AI assistant anything about my profile
          </button>
        </div>

        <div class="relative mx-auto w-full max-w-sm animate-fade-up [animation-delay:200ms] lg:max-w-md">
          <!-- rotating conic ring -->
          <div class="absolute -inset-3 -z-10 animate-spin-slow rounded-[2.6rem] bg-[conic-gradient(from_0deg,transparent_0%,var(--color-accent)_15%,transparent_35%,transparent_60%,#60a5fa_75%,transparent_90%)] opacity-60 blur-md" aria-hidden="true"></div>
          <div class="absolute -inset-8 -z-20 rounded-[3rem] bg-accent/20 blur-3xl" aria-hidden="true"></div>
          <div [appTilt]="10" class="relative rounded-[2rem] bg-linear-to-br from-accent/80 via-cyan-200/20 to-blue-500/50 p-[2px]" data-testid="portrait-card">
            <div class="relative overflow-hidden rounded-[calc(2rem-2px)] bg-navy-800">
              <img
                [src]="profile.portrait"
                [alt]="'Portrait of ' + profile.name"
                width="1024"
                height="1536"
                fetchpriority="high"
                class="aspect-[4/5] w-full object-cover object-top transition duration-700 hover:scale-[1.03]"
              />
              <span class="tilt-glare"></span>
            </div>
          </div>
          <div class="glass absolute top-8 -left-4 hidden animate-float rounded-2xl px-4 py-3 shadow-xl sm:block lg:-left-10">
            <p class="text-xs text-muted">Focus</p>
            <p class="flex items-center gap-1.5 text-sm font-semibold text-white"><svg lucideSparkles [size]="14" class="text-accent" aria-hidden="true"></svg>GenAI · LLMs · RAG</p>
          </div>
          <div class="glass absolute -right-4 bottom-10 hidden animate-float rounded-2xl px-4 py-3 shadow-xl [animation-delay:-3s] sm:block lg:-right-8">
            <p class="text-xs text-muted">Certified</p>
            <p class="text-sm font-semibold text-white">CTTC · Ministry of MSME</p>
          </div>
        </div>
      </div>

      <a href="#about" class="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs text-slate-500 transition hover:text-accent lg:flex" aria-label="Scroll to About">
        <span>Scroll</span>
        <svg lucideChevronDown [size]="18" class="animate-bounce" aria-hidden="true"></svg>
      </a>
    </section>
  `,
})
export class Hero {
  protected readonly profile = PROFILE;
  protected readonly chat = inject(ChatStore);
}
