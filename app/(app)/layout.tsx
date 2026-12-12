'use client';
// A "layout" wraps every page inside this folder. The folder name (app) has brackets,
// so it does not become part of the address: /chat and /documents/... both use this layout.
// It checks the login, loads the documents and shows the sidebar.
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import Sidebar from '@/components/Sidebar';
import { api } from '@/lib/api';
import { AppContext } from '@/lib/app-context';
import { isBusy } from '@/lib/status';
import type { Doc, User } from '@/lib/types';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [documents, setDocuments] = useState<Doc[] | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const reload = useCallback(async () => {
    const data = await api<{ documents: Doc[] }>('/documents');
    setDocuments(data.documents);
  }, []);

  // when the page opens: who is logged in? Nobody: go to the login page.
  useEffect(() => {
    api<{ user: User }>('/auth/me')
      .then((data) => setUser(data.user))
      .then(reload)
      .catch(() => router.replace('/login'));
  }, [reload, router]);

  // while a file is still being read, check again every 3 seconds
  useEffect(() => {
    if (!documents?.some(isBusy)) return;
    const timer = setInterval(() => reload().catch(() => {}), 3000);
    return () => clearInterval(timer);
  }, [documents, reload]);

  // a new document, or (with documentId) a new version of one
  async function upload(file: File, documentId?: string) {
    setUploadError('');
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    try {
      await api(documentId ? `/documents/${documentId}/versions` : '/documents', {
        method: 'POST',
        body: form,
      });
      await reload();
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  if (!user || !documents) return null; // still checking the login

  return (
    <AppContext.Provider value={{ user, documents, reload, upload, uploading, uploadError }}>
      <div className="flex min-h-screen flex-col lg:h-screen lg:flex-row">
        <Sidebar />
        <main className="min-w-0 flex-1 lg:h-screen lg:overflow-y-auto">{children}</main>
      </div>
    </AppContext.Provider>
  );
}
