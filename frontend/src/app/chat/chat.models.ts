export type ChatRole = 'user' | 'assistant';

export interface ChatSource {
  document: string;
  page?: number | null;
  section?: string | null;
}

export interface ChatRequest {
  message: string;
  history: { role: ChatRole; content: string }[];
}

export interface ChatResponse {
  answer: string;
  sources: ChatSource[];
  in_scope: boolean;
}

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  sources?: ChatSource[];
  inScope?: boolean;
  /** Error bubbles are shown to the visitor but never sent back as history. */
  error?: boolean;
  /** The welcome message is local UI, not part of the conversation history. */
  local?: boolean;
  /** Question to resend when the visitor presses "Retry" on an error bubble. */
  retryOf?: string;
}

export class ChatApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: string,
  ) {
    super(message);
  }
}
