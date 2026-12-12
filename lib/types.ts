// The shapes of the data the backend sends us.

export type User = { id: string; email: string };

export type Version = {
  id: string;
  version_no: number;
  status: 'pending' | 'processing' | 'ready' | 'failed';
  error: string | null;
  summary: string | null;
  created_at: string;
};

// newest version first
export type Doc = {
  id: string;
  title: string;
  active_version_id: string | null;
  versions: Version[];
};

// the piece of a document that an answer used
export type Source = {
  number: number; // the [1] in the answer
  chunkId: string;
  content: string;
  page: number | null;
  documentId: string;
  title: string;
  versionNo: number;
};

export type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources: Source[];
};
