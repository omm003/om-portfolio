import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  LucideArrowUp,
  LucideBot,
  LucideFileText,
  LucideRotateCcw,
  LucideSparkles,
  LucideTriangleExclamationPoint,
  LucideX,
} from '@lucide/angular';
import { PROFILE } from '../data/profile.data';
import { ChatMessage, ChatSource } from './chat.models';
import { ChatStore, MAX_MESSAGE_LENGTH, SUGGESTED_QUESTIONS, TEASER_DELAY_MS } from './chat.store';
import { MarkdownPipe } from './markdown.pipe';

const TYPE_STEP_CHARS = 3;
const TYPE_INTERVAL_MS = 12;

@Component({
  selector: 'app-chat-widget',
  imports: [MarkdownPipe, LucideBot, LucideX, LucideArrowUp, LucideRotateCcw, LucideSparkles, LucideFileText, LucideTriangleExclamationPoint],
  templateUrl: './chat-widget.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'onEscape()' },
})
export class ChatWidget {
  protected readonly store = inject(ChatStore);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly portrait = PROFILE.portrait;
  protected readonly suggestions = SUGGESTED_QUESTIONS;
  protected readonly maxLength = MAX_MESSAGE_LENGTH;

  protected readonly draft = signal('');
  protected readonly revealed = signal(0);
  protected readonly remaining = computed(() => MAX_MESSAGE_LENGTH - this.draft().length);
  protected readonly canSend = computed(() => {
    const text = this.draft().trim();
    return text.length > 0 && text.length <= MAX_MESSAGE_LENGTH && !this.store.loading();
  });

  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');
  private readonly input = viewChild<ElementRef<HTMLTextAreaElement>>('input');
  private readonly fab = viewChild<ElementRef<HTMLButtonElement>>('fab');
  private typingTimer?: ReturnType<typeof setInterval>;
  private teaserTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Typewriter effect for the newest assistant answer.
    effect(() => {
      const id = this.store.typingId();
      untracked(() => this.startTyping(id));
    });

    // Auto-scroll to the latest message whenever content changes.
    effect(() => {
      this.store.allMessages();
      this.store.loading();
      this.revealed();
      if (!this.store.isOpen()) return;
      const schedule = globalThis.requestAnimationFrame ?? ((cb: () => void) => setTimeout(cb, 0));
      schedule(() => {
        const el = this.scroller()?.nativeElement;
        if (el) el.scrollTop = el.scrollHeight;
      });
    });

    // Focus management + mobile scroll lock.
    effect(() => {
      const open = this.store.isOpen();
      const mobile = this.document.defaultView?.matchMedia?.('(max-width: 639px)').matches ?? false;
      this.document.body.classList.toggle('scroll-locked', open && mobile);
      if (open) setTimeout(() => this.input()?.nativeElement.focus(), 50);
    });

    this.destroyRef.onDestroy(() => {
      clearInterval(this.typingTimer);
      clearTimeout(this.teaserTimer);
      this.document.body.classList.remove('scroll-locked');
    });

    afterNextRender(() => {
      this.teaserTimer = setTimeout(() => this.store.showTeaser(), TEASER_DELAY_MS);
    });
  }

  protected open(): void {
    this.store.open();
  }

  protected close(): void {
    this.store.close();
    setTimeout(() => this.fab()?.nativeElement.focus(), 0);
  }

  protected onEscape(): void {
    if (this.store.isOpen()) this.close();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      this.submit();
    }
  }

  protected onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.draft.set(el.value);
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }

  protected submit(): void {
    if (!this.canSend()) return;
    if (this.store.send(this.draft())) {
      this.draft.set('');
      const el = this.input()?.nativeElement;
      if (el) {
        el.value = '';
        el.style.height = 'auto';
      }
    }
  }

  protected askSuggestion(question: string): void {
    this.store.send(question);
  }

  protected displayed(message: ChatMessage): string {
    return message.id === this.store.typingId() ? message.content.slice(0, this.revealed()) : message.content;
  }

  protected sourceLabel(source: ChatSource): string {
    if (source.page) return `${source.document} · p.${source.page}`;
    const section = source.section?.split(' > ').pop();
    return section ? `Profile notes · ${section}` : source.document;
  }

  private startTyping(id: string | null): void {
    clearInterval(this.typingTimer);
    if (!id) return;
    const message = this.store.messages().find((m) => m.id === id);
    const reduceMotion = this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (!message || reduceMotion) {
      this.store.finishTyping();
      return;
    }
    this.revealed.set(0);
    this.typingTimer = setInterval(() => {
      const next = this.revealed() + TYPE_STEP_CHARS;
      if (next >= message.content.length) {
        clearInterval(this.typingTimer);
        this.revealed.set(message.content.length);
        this.store.finishTyping();
      } else {
        this.revealed.set(next);
      }
    }, TYPE_INTERVAL_MS);
  }
}
