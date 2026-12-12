'use client';
// This file is the address "/chat": the main screen.
import { FormEvent, useEffect, useRef, useState } from 'react';
import Answer from '@/components/Answer';
import { SendIcon, UploadIcon } from '@/components/Icons';
import SourcesPanel from '@/components/SourcesPanel';
import { api, askQuestion } from '@/lib/api';
import { useApp } from '@/lib/app-context';
import type { Message } from '@/lib/types';

export default function ChatPage() {
  const { documents, upload, uploading } = useApp();
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState('');
  const [writing, setWriting] = useState<string | null>(null); // the answer while it is being written
  const [error, setError] = useState('');
  const [openMessageId, setOpenMessageId] = useState<string | null>(null); // whose sources are shown
  const [openNumber, setOpenNumber] = useState<number | null>(null); // which source is open
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  // load the earlier messages once, when the page opens
  useEffect(() => {
    api<{ messages: Message[] }>('/messages').then((data) => setMessages(data.messages));
  }, []);

  // keep the newest message in view
  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [messages, writing]);

  async function send(event: FormEvent) {
    event.preventDefault();
    const text = question.trim();
    if (!text || writing !== null) return;

    setQuestion('');
    setError('');
    setMessages((all) => [
      ...all,
      { id: `new-${Date.now()}`, role: 'user', content: text, sources: [] },
    ]);
    setWriting('');
    try {
      const answer = await askQuestion(text, (piece) => setWriting((now) => (now ?? '') + piece));
      setMessages((all) => [...all, { ...answer, role: 'assistant' }]);
      setOpenMessageId(answer.id);
      setOpenNumber(null);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Something went wrong');
    }
    setWriting(null);
  }

  // the numbered buttons inside an answer open that source in the right-hand panel
  function openSource(messageId: string, number: number) {
    setOpenMessageId(messageId);
    setOpenNumber(number);
  }

  const readyCount = documents.filter((doc) => doc.active_version_id).length;
  const lastWithSources = [...messages].reverse().find((message) => message.sources.length > 0);
  const shown = messages.find((message) => message.id === openMessageId) ?? lastWithSources;

  return (
    <div className="flex min-h-full flex-col xl:h-full xl:flex-row">
      <section className="flex min-h-[70vh] min-w-0 flex-1 flex-col bg-white xl:h-full xl:min-h-0">
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-line px-8">
          <h1 className="text-[15px] font-medium">Ask your documents</h1>
          {readyCount > 0 && (
            <span className="text-[13px] text-muted">
              Searching {readyCount} ready {readyCount === 1 ? 'document' : 'documents'}
            </span>
          )}
        </header>

        <div className="flex-1 overflow-y-auto px-8 py-8">
          {documents.length === 0 ? (
            <div className="mx-auto flex h-full max-w-[560px] flex-col items-center justify-center gap-7">
              <div className="flex w-full flex-col items-center gap-4 rounded-[20px] border-[1.5px] border-dashed border-[#cfcdc5] px-8 py-14 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-[#f0efea]">
                  <UploadIcon size={22} />
                </span>
                <h2 className="mt-1 text-[22px] font-medium tracking-tight">
                  Add your first document
                </h2>
                <p className="max-w-[340px] text-sm leading-relaxed text-muted">
                  Choose a file. PDF, DOCX, TXT or MD, up to 10 MB.
                </p>
                <input
                  ref={fileInput}
                  type="file"
                  accept=".pdf,.docx,.txt,.md"
                  className="hidden"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) upload(file);
                    event.target.value = '';
                  }}
                />
                <button
                  onClick={() => fileInput.current?.click()}
                  disabled={uploading}
                  className="mt-2 h-[42px] rounded-[10px] bg-ink px-5 font-medium text-ground hover:bg-[#2b2b29] disabled:opacity-60"
                >
                  {uploading ? 'Uploading…' : 'Choose file'}
                </button>
              </div>
              <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] text-muted">
                <li>Private to your account</li>
                <li>Answers name their source</li>
                <li>Delete means gone</li>
              </ul>
            </div>
          ) : (
            <div className="mx-auto flex max-w-[720px] flex-col gap-7">
              {messages.length === 0 && writing === null && (
                <p className="text-[15px] text-muted">
                  Ask anything about your documents. Every answer shows where it came from.
                </p>
              )}

              {messages.map((message) =>
                message.role === 'user' ? (
                  <div
                    key={message.id}
                    className="max-w-[85%] self-end rounded-2xl bg-[#f0efea] px-4 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap"
                  >
                    {message.content}
                  </div>
                ) : (
                  <div key={message.id} className="flex flex-col gap-2 text-[15px] leading-[1.7]">
                    <Answer
                      text={message.content}
                      activeNumber={message.id === shown?.id ? openNumber : null}
                      onOpen={(number) => openSource(message.id, number)}
                    />
                    {message.sources.length > 0 && (
                      <p className="text-[13px] text-muted">
                        Answered from {message.sources.length}{' '}
                        {message.sources.length === 1 ? 'passage' : 'passages'} in{' '}
                        {[...new Set(message.sources.map((source) => source.title))].join(', ')}
                      </p>
                    )}
                  </div>
                ),
              )}

              {writing !== null && (
                <div className="text-[15px] leading-[1.7]">
                  {writing ? (
                    <Answer text={writing} activeNumber={null} onOpen={() => {}} />
                  ) : (
                    <span className="text-muted">Searching…</span>
                  )}
                </div>
              )}

              {error && <p className="text-[13px] text-danger">{error}</p>}
              <div ref={bottom} />
            </div>
          )}
        </div>

        <form onSubmit={send} className="shrink-0 px-8 pb-5">
          <div className="mx-auto max-w-[720px]">
            <div className="flex items-center gap-2 rounded-[14px] border border-line bg-side py-1.5 pr-1.5 pl-[18px]">
              <label htmlFor="question" className="sr-only">
                Your question
              </label>
              <input
                id="question"
                value={question}
                onChange={(event) => setQuestion(event.target.value)}
                maxLength={1000}
                disabled={documents.length === 0}
                placeholder={
                  documents.length === 0 ? 'Add a document to start asking' : 'Ask a question…'
                }
                className="h-9 min-w-0 flex-1 bg-transparent text-[15px] outline-none"
              />
              <button
                disabled={!question.trim() || writing !== null}
                aria-label="Send question"
                className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-white disabled:bg-[#cfcdc5]"
              >
                <SendIcon />
              </button>
            </div>
            <p className="pt-2 text-center text-xs text-muted">
              Answers come only from your documents. If it is not there, you will be told.
            </p>
          </div>
        </form>
      </section>

      {documents.length > 0 && (
        <SourcesPanel
          sources={shown?.sources ?? []}
          openNumber={shown?.id === openMessageId ? openNumber : null}
          onOpen={(number) => shown && openSource(shown.id, number)}
        />
      )}
    </div>
  );
}
