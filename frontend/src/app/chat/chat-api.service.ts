import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, InjectionToken, inject } from '@angular/core';
import { Observable, TimeoutError, catchError, throwError, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import { ChatApiError, ChatRequest, ChatResponse } from './chat.models';

export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiBaseUrl,
});

export const CHAT_TIMEOUT_MS = 45_000;

@Injectable({ providedIn: 'root' })
export class ChatApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  send(request: ChatRequest): Observable<ChatResponse> {
    return this.http.post<ChatResponse>(`${this.baseUrl}/api/chat`, request).pipe(
      timeout(CHAT_TIMEOUT_MS),
      catchError((err: unknown) => throwError(() => toChatError(err))),
    );
  }
}

export function toChatError(err: unknown): ChatApiError {
  if (err instanceof TimeoutError) {
    return new ChatApiError('The assistant took too long to respond. Please try again.', 408, 'timeout');
  }
  if (err instanceof HttpErrorResponse) {
    const code: string | undefined = err.error?.error?.code;
    const serverMessage: string | undefined = err.error?.error?.message;
    switch (err.status) {
      case 0:
        return new ChatApiError("I can't reach the assistant right now. Please check your connection and try again.", 0, 'network');
      case 422:
        return new ChatApiError(
          code === 'message_too_long' && serverMessage ? serverMessage : 'That message could not be processed. Please rephrase it.',
          422,
          code,
        );
      case 429:
        return new ChatApiError("You're sending messages quickly. Please wait a moment and try again.", 429, code);
      case 503:
        return new ChatApiError('The assistant is temporarily unavailable. Please try again shortly.', 503, code);
      default:
        return new ChatApiError('Something went wrong while getting an answer. Please try again.', err.status, code);
    }
  }
  return new ChatApiError('Something went wrong while getting an answer. Please try again.', -1);
}
