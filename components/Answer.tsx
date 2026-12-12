// Shows an answer written by the model. The model writes a little "markdown"
// (**bold**, lists), and react-markdown turns it into real HTML.
import ReactMarkdown from 'react-markdown';
import { cleanText } from '@/lib/status';

type Props = {
  text: string;
  activeNumber: number | null; // the source that is open right now
  onOpen: (number: number) => void;
};

export default function Answer({ text, activeNumber, onOpen }: Props) {
  // Turn every [1] into a link like [1](#source-1). Below, such links are drawn as small buttons.
  const withLinks = cleanText(text).replace(/\[(\d{1,2})\]/g, '[$1](#source-$1)');

  return (
    <ReactMarkdown
      components={{
        a: ({ href, children }) => {
          if (!href?.startsWith('#source-')) return <span>{children}</span>; // never show other links
          const number = Number(href.slice('#source-'.length));
          return (
            <button
              onClick={() => onOpen(number)}
              aria-label={`Show source ${number}`}
              className={`mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 align-[1px] font-mono text-[11px] font-medium ${activeNumber === number ? 'bg-accent text-white' : 'bg-tint text-accent'}`}
            >
              {children}
            </button>
          );
        },
        p: ({ children }) => <p className="mb-3.5 last:mb-0">{children}</p>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        ul: ({ children }) => <ul className="mb-3.5 list-disc space-y-1 pl-5">{children}</ul>,
        ol: ({ children }) => <ol className="mb-3.5 list-decimal space-y-1 pl-5">{children}</ol>,
      }}
    >
      {withLinks}
    </ReactMarkdown>
  );
}
