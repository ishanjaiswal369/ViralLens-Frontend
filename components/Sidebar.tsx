'use client'; // this file uses state and clicks, so it runs in the browser
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useRef } from 'react';
import { api } from '@/lib/api';
import { useApp } from '@/lib/app-context';
import { documentStatus, dotClass } from '@/lib/status';
import { FileIcon, Logo, UploadIcon } from './Icons';

export default function Sidebar() {
  const { user, documents, upload, uploading, uploadError } = useApp();
  const pathname = usePathname(); // the current address, to highlight the open document
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);

  async function signOut() {
    await api('/auth/logout', { method: 'POST' });
    router.push('/login');
  }

  return (
    <aside className="flex flex-col border-r border-line bg-side p-3 max-lg:max-h-72 lg:h-screen lg:w-[280px] lg:shrink-0">
      <Link href="/chat" className="flex items-center gap-2.5 px-2.5 pt-2 pb-4">
        <Logo />
        <span className="text-base font-semibold tracking-tight">ViralLens</span>
      </Link>

      {/* the real file picker is hidden: the button below opens it */}
      <input
        ref={fileInput}
        type="file"
        accept=".pdf,.docx,.txt,.md"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) upload(file);
          event.target.value = ''; // so the same file can be chosen again
        }}
      />
      <button
        onClick={() => fileInput.current?.click()}
        disabled={uploading}
        className="flex h-10 items-center justify-center gap-2 rounded-[10px] bg-ink font-medium text-ground hover:bg-[#2b2b29] disabled:opacity-60"
      >
        <UploadIcon />
        {uploading ? 'Uploading…' : 'Add document'}
      </button>
      {uploadError && <p className="px-1 pt-2 text-xs text-danger">{uploadError}</p>}

      <div className="flex justify-between px-2.5 pt-6 pb-2 text-xs tracking-wider text-muted uppercase">
        <span>Documents</span>
        <span>{documents.length}</span>
      </div>
      <nav aria-label="Documents" className="flex flex-1 flex-col gap-0.5 overflow-auto">
        {documents.length === 0 && (
          <p className="px-2.5 text-[13px] leading-relaxed text-muted">
            Nothing here yet. Your documents will appear in this list.
          </p>
        )}
        {documents.map((doc) => {
          const status = documentStatus(doc);
          const selected = pathname === `/documents/${doc.id}`;
          return (
            <Link
              key={doc.id}
              href={`/documents/${doc.id}`}
              className={`flex items-start gap-2.5 rounded-lg px-2.5 py-2 ${selected ? 'bg-[#e8e6df]' : 'hover:bg-[#ecebe6]'}`}
            >
              <FileIcon className="mt-0.5 shrink-0 text-muted" />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate font-medium">{doc.title}</span>
                <span
                  className={`flex items-center gap-1.5 text-xs ${status.color === 'red' ? 'text-danger' : 'text-muted'}`}
                >
                  <span className={`size-1.5 shrink-0 rounded-full ${dotClass[status.color]}`} />
                  <span className="truncate">{status.text}</span>
                </span>
              </span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-2 flex items-center gap-2.5 border-t border-line px-2.5 pt-3 pb-1">
        <span
          aria-hidden="true"
          className="grid size-7 shrink-0 place-items-center rounded-full bg-ink text-xs font-semibold text-ground"
        >
          {user.email[0].toUpperCase()}
        </span>
        <span className="min-w-0 flex-1 truncate text-[13px]">{user.email}</span>
        <button onClick={signOut} className="text-xs text-muted underline">
          Sign out
        </button>
      </div>
    </aside>
  );
}
