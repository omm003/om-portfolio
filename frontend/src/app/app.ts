import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ChatWidget } from './chat/chat-widget';
import { Footer } from './layout/footer';
import { Navbar } from './layout/navbar';
import { ScrollProgress } from './layout/scroll-progress';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar, Footer, ChatWidget, ScrollProgress],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a href="#main" class="sr-only z-[80] rounded-lg bg-accent px-4 py-2 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">Skip to content</a>
    <app-scroll-progress />
    <app-navbar />
    <main id="main">
      <router-outlet />
    </main>
    <app-footer />
    <app-chat-widget />
  `,
})
export class App {}
