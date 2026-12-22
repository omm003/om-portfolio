import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_BASE_URL } from './chat-api.service';
import { ChatWidget } from './chat-widget';
import { ChatStore } from './chat.store';

const API = 'http://api.test';

function mockMatchMedia(reduceMotion = true, mobile = false) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: query.includes('reduce') ? reduceMotion : query.includes('max-width') ? mobile : false,
      media: query,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
}

describe('ChatWidget', () => {
  let fixture: ComponentFixture<ChatWidget>;
  let http: HttpTestingController;
  let el: HTMLElement;

  const q = <T extends Element = HTMLElement>(id: string) => el.querySelector<T>(`[data-testid="${id}"]`) as T | null;
  const qa = (id: string) => Array.from(el.querySelectorAll<HTMLElement>(`[data-testid="${id}"]`));
  const stable = () => fixture.whenStable();

  async function openPanel() {
    q<HTMLButtonElement>('chat-fab')!.click();
    await stable();
  }

  async function type(text: string) {
    const input = q<HTMLTextAreaElement>('chat-input')!;
    input.value = text;
    input.dispatchEvent(new Event('input'));
    await stable();
    return input;
  }

  async function pressEnter(shiftKey = false) {
    const input = q<HTMLTextAreaElement>('chat-input')!;
    const event = new KeyboardEvent('keydown', { key: 'Enter', shiftKey, cancelable: true, bubbles: true });
    input.dispatchEvent(event);
    await stable();
    return event;
  }

  beforeEach(async () => {
    sessionStorage.clear();
    mockMatchMedia();
    await TestBed.configureTestingModule({
      imports: [ChatWidget],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: API_BASE_URL, useValue: API }],
    }).compileComponents();
    fixture = TestBed.createComponent(ChatWidget);
    http = TestBed.inject(HttpTestingController);
    el = fixture.nativeElement;
    await stable();
  });

  afterEach(() => http.verify());

  it('is closed on load and shows only the floating button', () => {
    expect(q('chat-fab')).toBeTruthy();
    expect(q('chat-panel')).toBeNull();
    expect(q('chat-fab')!.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens on click with a welcome message and suggested questions', async () => {
    await openPanel();
    expect(q('chat-panel')).toBeTruthy();
    expect(q('chat-fab')!.getAttribute('aria-expanded')).toBe('true');
    expect(qa('msg-assistant')[0].textContent).toContain("Om's AI Assistant");
    expect(q('chat-suggestions')!.querySelectorAll('button').length).toBeGreaterThan(2);
  });

  it('closes with the close button and with Escape', async () => {
    await openPanel();
    q<HTMLButtonElement>('chat-close')!.click();
    await stable();
    expect(q('chat-panel')).toBeNull();

    await openPanel();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await stable();
    expect(q('chat-panel')).toBeNull();
  });

  it('sends on Enter, shows typing indicator, then renders the answer with sources', async () => {
    await openPanel();
    await type('Where did Om study?');
    const event = await pressEnter();
    expect(event.defaultPrevented).toBe(true);

    const req = http.expectOne(`${API}/api/chat`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ message: 'Where did Om study?', history: [] });
    expect(q('chat-typing')).toBeTruthy();
    expect(q<HTMLTextAreaElement>('chat-input')!.value).toBe('');

    req.flush({ answer: 'Om studied **B.Tech CSE** at KIIT University.', sources: [{ document: 'OM.pdf', page: 1 }], in_scope: true });
    await stable();

    expect(q('chat-typing')).toBeNull();
    const answers = qa('msg-assistant');
    expect(answers.at(-1)!.innerHTML).toContain('<strong>B.Tech CSE</strong>');
    expect(q('msg-sources')!.textContent).toContain('OM.pdf · p.1');
    expect(q('chat-suggestions')).toBeNull();
  });

  it('does not send on Shift+Enter (new line)', async () => {
    await openPanel();
    await type('line one');
    const event = await pressEnter(true);
    expect(event.defaultPrevented).toBe(false);
    http.expectNone(`${API}/api/chat`);
  });

  it('does not send blank messages', async () => {
    await openPanel();
    await type('   ');
    await pressEnter();
    http.expectNone(`${API}/api/chat`);
    expect(q<HTMLButtonElement>('chat-send')!.disabled).toBe(true);
  });

  it('sends previous turns as history for follow-up questions', async () => {
    await openPanel();
    await type('Tell me about KIIT-GPT');
    await pressEnter();
    http.expectOne(`${API}/api/chat`).flush({ answer: 'KIIT-GPT is a student assistant.', sources: [], in_scope: true });
    await stable();

    await type('What stack did it use?');
    await pressEnter();
    const req = http.expectOne(`${API}/api/chat`);
    expect(req.request.body.history).toEqual([
      { role: 'user', content: 'Tell me about KIIT-GPT' },
      { role: 'assistant', content: 'KIIT-GPT is a student assistant.' },
    ]);
    req.flush({ answer: 'Hugging Face Transformers.', sources: [], in_scope: true });
    await stable();
  });

  it('shows a friendly error with retry when the API fails, and retry resends', async () => {
    await openPanel();
    await type('What are his skills?');
    await pressEnter();
    http
      .expectOne(`${API}/api/chat`)
      .flush({ error: { code: 'assistant_unavailable', message: 'x' } }, { status: 503, statusText: 'Service Unavailable' });
    await stable();

    expect(q('msg-error')!.textContent).toContain('temporarily unavailable');
    q<HTMLButtonElement>('chat-retry')!.click();
    await stable();

    const retry = http.expectOne(`${API}/api/chat`);
    expect(retry.request.body.message).toBe('What are his skills?');
    expect(retry.request.body.history).toEqual([]); // error bubbles never become history
    retry.flush({ answer: 'Python, LangChain and more.', sources: [], in_scope: true });
    await stable();
    expect(q('msg-error')).toBeNull();
    expect(qa('msg-user').length).toBe(1);
  });

  it('shows a rate-limit message on 429', async () => {
    await openPanel();
    await type('hi there, what are his projects?');
    await pressEnter();
    http.expectOne(`${API}/api/chat`).flush({ error: { code: 'rate_limited' } }, { status: 429, statusText: 'Too Many Requests' });
    await stable();
    expect(q('msg-error')!.textContent).toContain('sending messages quickly');
  });

  it('asks a suggested question when clicked', async () => {
    await openPanel();
    const first = q('chat-suggestions')!.querySelector('button')!;
    const text = first.textContent!.trim();
    first.click();
    await stable();
    const req = http.expectOne(`${API}/api/chat`);
    expect(req.request.body.message).toBe(text);
    req.flush({ answer: 'ok', sources: [], in_scope: true });
    await stable();
  });

  it('keeps the conversation for the session (sessionStorage) and clears on request', async () => {
    await openPanel();
    await type('Where is Om based?');
    await pressEnter();
    http.expectOne(`${API}/api/chat`).flush({ answer: 'Bhubaneswar, Odisha.', sources: [], in_scope: true });
    await stable();

    const saved = JSON.parse(sessionStorage.getItem('om-assistant-conversation')!);
    expect(saved.map((m: { content: string }) => m.content)).toEqual(['Where is Om based?', 'Bhubaneswar, Odisha.']);

    TestBed.inject(ChatStore).clear();
    await stable();
    expect(qa('msg-user').length).toBe(0);
    expect(JSON.parse(sessionStorage.getItem('om-assistant-conversation')!)).toEqual([]);
  });

  it('escapes HTML in assistant answers', async () => {
    await openPanel();
    await type('test');
    await pressEnter();
    http.expectOne(`${API}/api/chat`).flush({ answer: '<img src=x onerror=alert(1)> hi', sources: [], in_scope: true });
    await stable();
    const last = qa('msg-assistant').at(-1)!;
    expect(last.querySelector('img')).toBeNull();
    expect(last.textContent).toContain('<img src=x onerror=alert(1)> hi');
  });

  it('greeting teaser shows without opening the chat, and can be dismissed for the session', async () => {
    const store = TestBed.inject(ChatStore);
    store.showTeaser();
    await stable();
    expect(q('chat-teaser')).toBeTruthy();
    expect(q('chat-panel')).toBeNull();

    q<HTMLButtonElement>('chat-teaser-dismiss')!.click();
    await stable();
    expect(q('chat-teaser')).toBeNull();
    store.showTeaser();
    await stable();
    expect(q('chat-teaser')).toBeNull(); // stays dismissed for this session
  });

  it('teaser hides when the chat is opened', async () => {
    TestBed.inject(ChatStore).showTeaser();
    await stable();
    await openPanel();
    expect(q('chat-teaser')).toBeNull();
    expect(q('chat-panel')).toBeTruthy();
  });

  it('uses a full-screen panel on mobile and a floating card from the sm breakpoint', async () => {
    await openPanel();
    const cls = q('chat-panel')!.className;
    expect(cls).toContain('fixed inset-0');
    expect(cls).toContain('h-dvh');
    expect(cls).toContain('sm:w-[400px]');
    expect(cls).toContain('sm:inset-auto');
  });
});
