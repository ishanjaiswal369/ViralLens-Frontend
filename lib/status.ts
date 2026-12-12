// What to show next to a document: a short text and a color.
import type { Doc } from './types';

export const dotClass = { green: 'bg-ok', amber: 'bg-warn', red: 'bg-danger' };

export function documentStatus(doc: Doc) {
  const newest = doc.versions[0];
  const active = doc.versions.find((version) => version.id === doc.active_version_id);

  if (active) {
    let text = `Ready · version ${active.version_no}`;
    if (newest.id !== active.id && isWorking(newest.status)) text += ' · new version processing…';
    if (newest.id !== active.id && newest.status === 'failed') text += ' · new upload failed';
    return { text, color: 'green' as const };
  }
  if (newest.status === 'failed') {
    return { text: `Failed · ${newest.error ?? 'could not read the file'}`, color: 'red' as const };
  }
  return { text: 'Processing…', color: 'amber' as const };
}

function isWorking(status: string) {
  return status === 'pending' || status === 'processing';
}

// true while the backend is still reading one of the files
export function isBusy(doc: Doc) {
  return isWorking(doc.versions[0].status);
}

// The model sometimes writes a "narrow no-break space" instead of a normal space.
// Our font cannot draw it, so words stick together. We turn it into a normal space.
export function cleanText(text: string) {
  return text.replace(/[  ]/g, ' ');
}
