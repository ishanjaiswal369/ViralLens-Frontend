// The right-hand panel: the pieces of the documents that an answer used.
import Link from 'next/link';
import { cleanText } from '@/lib/status';
import type { Source } from '@/lib/types';

type Props = {
  sources: Source[];
  openNumber: number | null; // which source is open (shows its text)
  onOpen: (number: number) => void;
};

export default function SourcesPanel({ sources, openNumber, onOpen }: Props) {
  return (
    <aside className="flex flex-col border-line bg-white max-xl:border-t xl:h-full xl:w-[340px] xl:shrink-0 xl:overflow-y-auto xl:border-l">
      <h2 className="px-5 pt-5 pb-3 text-xs font-medium tracking-wider text-muted uppercase">
        Sources
      </h2>

      {sources.length === 0 && (
        <p className="px-5 pb-5 text-[13px] leading-relaxed text-muted">
          The passages an answer used will show up here.
        </p>
      )}

      <div className="flex flex-col gap-2 px-3 pb-5">
        {sources.map((source) => {
          const open = source.number === openNumber;
          return (
            <div
              key={source.number}
              className={`rounded-xl border ${open ? 'border-accent bg-[#f6faf8]' : 'border-line'}`}
            >
              <button
                onClick={() => onOpen(source.number)}
                aria-expanded={open}
                className="flex w-full items-center gap-3 p-3 text-left"
              >
                <span
                  className={`grid h-5 min-w-5 place-items-center rounded-md px-1.5 font-mono text-[11px] font-medium ${open ? 'bg-accent text-white' : 'bg-tint text-accent'}`}
                >
                  {source.number}
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{source.title}</span>
                  <span className="text-xs text-muted">
                    {source.page ? `Page ${source.page} · ` : ''}Version {source.versionNo}
                  </span>
                </span>
              </button>

              {open && (
                <div className="flex flex-col gap-3 px-3 pb-3">
                  <p className="rounded-lg bg-white p-3 text-[13px] leading-relaxed whitespace-pre-wrap text-[#3a3935]">
                    {cleanText(source.content)}
                  </p>
                  <Link
                    href={`/documents/${source.documentId}`}
                    className="text-xs text-muted underline"
                  >
                    Open document
                  </Link>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
