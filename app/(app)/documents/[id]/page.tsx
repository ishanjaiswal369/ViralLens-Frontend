'use client';
// This file is the address "/documents/<id>". The [id] folder name means "any id".
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { TrashIcon, UploadIcon } from '@/components/Icons';
import { api } from '@/lib/api';
import { useApp } from '@/lib/app-context';
import { cleanText, documentStatus, dotClass } from '@/lib/status';
import type { Version } from '@/lib/types';

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export default function DocumentPage() {
  const { id } = useParams<{ id: string }>(); // the id from the address
  const { documents, reload, upload, uploading, uploadError } = useApp();
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  const doc = documents.find((item) => item.id === id);
  if (!doc) {
    return (
      <div className="px-12 py-8">
        <p className="text-muted">This document does not exist (any more).</p>
        <Link href="/chat" className="text-[13px] text-muted underline">
          Back to chat
        </Link>
      </div>
    );
  }

  const status = documentStatus(doc);
  const active = doc.versions.find((version) => version.id === doc.active_version_id);

  async function remove() {
    setDeleting(true);
    setError('');
    try {
      await api(`/documents/${id}`, { method: 'DELETE' });
      await reload();
      router.push('/chat');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Could not delete');
      setDeleting(false);
    }
  }

  function versionBadge(version: Version) {
    if (version.id === doc!.active_version_id)
      return { text: 'Active', style: 'bg-tint text-accent' };
    if (version.status === 'failed') return { text: 'Failed', style: 'bg-[#fbeceb] text-danger' };
    if (version.status === 'ready') return { text: 'Replaced', style: 'bg-[#f0efea] text-muted' };
    return { text: 'Processing', style: 'bg-[#fbf3e1] text-[#8a5f0f]' };
  }

  return (
    <div className="px-6 py-8 sm:px-12">
      <div className="mx-auto flex max-w-[760px] flex-col gap-9">
        <div className="flex flex-col gap-3.5">
          <Link href="/chat" className="text-[13px] text-muted underline">
            Back to chat
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-2">
              <h1 className="text-[26px] font-medium tracking-tight break-words">{doc.title}</h1>
              <span className="flex items-center gap-2 text-[13px] text-muted">
                <span className={`size-1.5 rounded-full ${dotClass[status.color]}`} />
                {status.text}
              </span>
            </div>
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.docx,.txt,.md"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) upload(file, doc.id); // the second argument makes it a new version
                event.target.value = '';
              }}
            />
            <button
              onClick={() => fileInput.current?.click()}
              disabled={uploading}
              className="flex h-10 items-center gap-2 rounded-[10px] border border-[#d8d6ce] bg-white px-4 font-medium disabled:opacity-60"
            >
              <UploadIcon />
              {uploading ? 'Uploading…' : 'Upload new version'}
            </button>
          </div>
          {uploadError && <p className="text-[13px] text-danger">{uploadError}</p>}
        </div>

        <section className="flex flex-col gap-2.5">
          <h2 className="text-xs font-medium tracking-wider text-muted uppercase">Summary</h2>
          {active?.summary ? (
            <>
              <p className="text-[15px] leading-[1.7] whitespace-pre-wrap">
                {cleanText(active.summary)}
              </p>
              <span className="text-xs text-muted">
                Written automatically when the file was uploaded.
              </span>
            </>
          ) : (
            <p className="text-[15px] text-muted">
              {active
                ? 'No summary was written for this document.'
                : 'Available once the document is ready.'}
            </p>
          )}
        </section>

        <section className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1">
            <h2 className="text-xs font-medium tracking-wider text-muted uppercase">Versions</h2>
            <span className="text-[13px] text-muted">
              A new version is used for answers only once it is fully processed.
            </span>
          </div>
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            {doc.versions.map((version) => {
              const badge = versionBadge(version);
              return (
                <div
                  key={version.id}
                  className="flex flex-col gap-1 border-b border-line px-4 py-3.5 last:border-b-0"
                >
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <span className="flex items-center gap-2.5">
                      <span className="font-medium">Version {version.version_no}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-medium ${badge.style}`}
                      >
                        {badge.text}
                      </span>
                    </span>
                    <span className="text-[13px] text-muted">
                      Uploaded {dateFormat.format(new Date(version.created_at))}
                    </span>
                  </div>
                  {version.status === 'failed' && (
                    <span className="text-xs text-danger">
                      {version.error ?? 'Could not read the file'}
                    </span>
                  )}
                  {version.status === 'ready' && version.id !== doc.active_version_id && (
                    <span className="text-xs text-muted">
                      Kept so earlier answers can still show their source.
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col gap-3 border-t border-line pt-6">
          <h2 className="text-xs font-medium tracking-wider text-muted uppercase">Delete</h2>
          {!confirming ? (
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
              <span className="max-w-[460px] text-sm leading-relaxed text-[#3a3935]">
                Removes the file, its text and every chat answer that used it.
              </span>
              <button
                onClick={() => setConfirming(true)}
                className="flex h-10 items-center gap-2 rounded-[10px] border border-[#e3b9b4] bg-white px-4 font-medium text-danger"
              >
                <TrashIcon />
                Delete document
              </button>
            </div>
          ) : (
            <div
              role="alertdialog"
              aria-label="Confirm delete"
              className="flex flex-col gap-3.5 rounded-xl border border-[#e3b9b4] bg-[#fdf6f5] p-[18px]"
            >
              <span className="text-[15px] font-medium">Delete {doc.title}?</span>
              <span className="text-sm leading-relaxed text-[#3a3935]">
                {doc.versions.length > 1 ? 'All versions' : 'The file'}, its text, and every chat
                answer and question that used this document will be removed. This cannot be undone.
              </span>
              {error && <span className="text-[13px] text-danger">{error}</span>}
              <div className="flex gap-2.5">
                <button
                  onClick={remove}
                  disabled={deleting}
                  className="h-10 rounded-[10px] bg-danger px-4 font-medium text-white disabled:opacity-60"
                >
                  {deleting ? 'Deleting…' : 'Delete permanently'}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  disabled={deleting}
                  className="h-10 rounded-[10px] border border-[#d8d6ce] bg-white px-4 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
