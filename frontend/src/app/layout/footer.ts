import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PROFILE } from '../data/profile.data';
import { BrandIcon } from '../shared/brand-icon';

@Component({
  selector: 'app-footer',
  imports: [BrandIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="border-t border-white/10 py-10">
      <div class="container-page flex flex-col items-center justify-between gap-4 text-sm text-muted sm:flex-row">
        <p>© {{ year }} {{ profile.name }}. Built with Angular, FastAPI & RAG.</p>
        <div class="flex items-center gap-3">
          <a [href]="profile.github" target="_blank" rel="noopener noreferrer" class="rounded-lg p-2 hover:bg-white/5 hover:text-white" aria-label="GitHub profile">
            <app-brand-icon name="github" />
          </a>
          <a [href]="profile.linkedin" target="_blank" rel="noopener noreferrer" class="rounded-lg p-2 hover:bg-white/5 hover:text-white" aria-label="LinkedIn profile">
            <app-brand-icon name="linkedin" />
          </a>
        </div>
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly profile = PROFILE;
  protected readonly year = new Date().getFullYear();
}
