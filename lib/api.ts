// Talking to the backend.
// We call /api/..., and next.config.ts forwards it to the real backend.
import type { Message } from './types';

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`/api${path}`, options);
  if (response.status === 204) return undefined as T; // "no content", for example after a delete

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(response.status, data.error ?? 'Something went wrong');
  return data;
}

// sends JSON, for example { email, password }
export function postJson<T = any>(path: string, body: object) {
  return api<T>(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
}

// Asks a question. The backend answers with a stream of small events:
//   "token" = a few new words of the answer, and finally
//   "done"  = the finished answer with its sources.
// onText is called for every new piece, so the answer can appear while it is written.
export async function askQuestion(question: string, onText: (text: string) => void) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question }),
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new ApiError(response.status, data.error ?? 'Something went wrong');
  }

  const reader = response.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    // events are separated by an empty line; the last piece may be unfinished
    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop()!;

    for (const text of events) {
      const [eventLine, dataLine] = text.split('\n');
      const event = eventLine.slice('event: '.length);
      const data = JSON.parse(dataLine.slice('data: '.length));

      if (event === 'token') onText(data.text);
      if (event === 'error') throw new Error(data.error);
      if (event === 'done') return data as Omit<Message, 'role'>; // the finished answer
    }
  }
  throw new Error('The answer was cut off, please try again');
}
