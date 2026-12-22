import { Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { ChatApiService } from './chat-api.service';
import { ChatApiError, ChatMessage, ChatResponse } from './chat.models';

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_HISTORY = 10;
const STORAGE_KEY = 'om-assistant-conversation';
const TEASER_KEY = 'om-assistant-teaser-dismissed';
export const TEASER_DELAY_MS = 4500;

export const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  local: true,
  content:
    "Hi! I'm **Om's AI Assistant**. I answer questions about Om Prakash Pradhan using his CV and approved profile notes. Ask me about his education, experience, projects, skills or achievements.",
};

export const SUGGESTED_QUESTIONS = [
  'What is Om’s educational background?',
  'Tell me about his CTTC AI/ML training.',
  'Which GenAI and RAG projects has he built?',
  'What are his core technical skills?',
  'What sports achievements does he have?',
];

let counter = 0;
const newId = () => `${Date.now().toString(36)}-${(counter++).toString(36)}`;

/**
 * Conversation state for the visitor's session (signals). Persisted to
 * sessionStorage so a page refresh keeps the thread; nothing leaves the
 * browser except the messages the visitor sends to the API.
 */
@Injectable({ providedIn: 'root' })
export class ChatStore {
  private readonly api = inject(ChatApiService);
  private inflight?: Subscription;

  readonly isOpen = signal(false);
  readonly loading = signal(false);
  /** Small "Hi! Ask me anything" bubble next to the launcher. Never opens the chat by itself. */
  readonly teaserVisible = signal(false);
  readonly messages = signal<ChatMessage[]>(this.restore());
  /** id of the assistant message currently being "typed" out. */
  readonly typingId = signal<string | null>(null);

  readonly hasConversation = computed(() => this.messages().some((m) => m.role === 'user'));
  readonly allMessages = computed(() => [WELCOME_MESSAGE, ...this.messages()]);

  open(): void {
    this.isOpen.set(true);
    this.dismissTeaser();
  }

  /** Shows the teaser once per session, unless the visitor already chatted or dismissed it. */
  showTeaser(): void {
    if (this.isOpen() || this.hasConversation()) return;
    try {
      if (sessionStorage.getItem(TEASER_KEY)) return;
    } catch {
      /* ignore */
    }
    this.teaserVisible.set(true);
  }

  dismissTeaser(): void {
    if (!this.teaserVisible()) return;
    this.teaserVisible.set(false);
    try {
      sessionStorage.setItem(TEASER_KEY, '1');
    } catch {
      /* ignore */
    }
  }

  close(): void {
    this.isOpen.set(false);
  }

  toggle(): void {
    this.isOpen.update((v) => !v);
  }

  /** Opens the panel and immediately asks a question (used by CTA buttons and suggestions). */
  ask(question: string): void {
    this.open();
    this.send(question);
  }

  send(raw: string): boolean {
    const text = raw.trim();
    if (!text || this.loading() || text.length > MAX_MESSAGE_LENGTH) return false;

    const history = this.messages()
      .filter((m) => !m.error && !m.local)
      .slice(-MAX_HISTORY)
      .map((m) => ({ role: m.role, content: m.content }));

    this.append({ id: newId(), role: 'user', content: text });
    this.loading.set(true);

    this.inflight = this.api.send({ message: text, history }).subscribe({
      next: (res: ChatResponse) => {
        const id = newId();
        this.append({ id, role: 'assistant', content: res.answer, sources: res.sources ?? [], inScope: res.in_scope });
        this.typingId.set(id);
        this.loading.set(false);
      },
      error: (err: ChatApiError) => {
        this.append({ id: newId(), role: 'assistant', content: err.message, error: true, retryOf: text });
        this.loading.set(false);
      },
    });
    return true;
  }

  /** Removes the failed exchange and sends the question again. */
  retry(message: ChatMessage): void {
    if (!message.retryOf || this.loading()) return;
    const msgs = this.messages();
    const idx = msgs.findIndex((m) => m.id === message.id);
    // Drop the error bubble and the user message right before it, then resend.
    const trimmed = msgs.filter((_, i) => i !== idx && !(i === idx - 1 && msgs[i].role === 'user'));
    this.setMessages(trimmed);
    this.send(message.retryOf);
  }

  finishTyping(): void {
    this.typingId.set(null);
  }

  clear(): void {
    this.inflight?.unsubscribe();
    this.loading.set(false);
    this.typingId.set(null);
    this.setMessages([]);
  }

  private append(message: ChatMessage): void {
    this.setMessages([...this.messages(), message]);
  }

  private setMessages(messages: ChatMessage[]): void {
    this.messages.set(messages);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-50)));
    } catch {
      /* storage unavailable (private mode / quota): keep in memory only */
    }
  }

  private restore(): ChatMessage[] {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as ChatMessage[]) : [];
      return Array.isArray(parsed) ? parsed.filter((m) => typeof m?.content === 'string' && (m.role === 'user' || m.role === 'assistant')) : [];
    } catch {
      return [];
    }
  }
}
