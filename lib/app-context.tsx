'use client';
// "Context" = data that every page inside the app layout can read, without passing it around.
// The layout (app/(app)/layout.tsx) fills it; pages read it with useApp().
import { createContext, useContext } from 'react';
import type { Doc, User } from './types';

export type AppState = {
  user: User;
  documents: Doc[];
  reload: () => Promise<void>; // fetch the documents again
  upload: (file: File, documentId?: string) => Promise<void>; // a new document, or a new version
  uploading: boolean;
  uploadError: string;
};

export const AppContext = createContext<AppState | null>(null);

export function useApp() {
  const state = useContext(AppContext);
  if (!state) throw new Error('useApp must be used inside the app layout');
  return state;
}
