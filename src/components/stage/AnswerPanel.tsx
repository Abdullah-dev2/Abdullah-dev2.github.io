import { ArrowUpRight, Layers } from 'lucide-react';
import { PIPELINE_LAYERS } from '../../data/layers';
import { MIN_SCORE, type AskResult } from '../../lib/ask';

export interface AnswerPanelProps {
  result: AskResult;
  onOpenLayer: (layer: number) => void;
  onOpenStudy?: (slug: string) => void;
  onOpenHash?: (hash: string) => void;
  onAsk: (question: string) => void;
}

/** The retrieved answer, its links and how it was matched. */
export function AnswerPanel({ result, onOpenLayer, onOpenStudy, onOpenHash, onAsk }: AnswerPanelProps) {
  const { entry, score, runnerUp, query } = result;

  return (
    <div className="panel-in" aria-labelledby="answer-title">
      <p className="text-[13px] text-fg-3">You asked</p>
      <p className="mt-0.5 line-clamp-2 text-[17px] font-medium leading-snug text-fg-2">“{query}”</p>

      <h3 id="answer-title" className="sr-only">
        Answer
      </h3>

      {entry ? (
        <>
          <p className="mt-3 text-base leading-relaxed text-fg">{entry.answer}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {entry.links.map((link) => {
              const studyMatch = !link.external ? link.href.match(/^\/work\/([^/]+)\/?$/) : null;
              const hashMatch = !link.external ? link.href.match(/^\/?#([a-z0-9-]+)$/i) : null;
              return (
                <li key={link.href + link.label}>
                  <a
                    href={link.href}
                    {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      if (studyMatch && onOpenStudy) {
                        e.preventDefault();
                        onOpenStudy(studyMatch[1]);
                      } else if (hashMatch && onOpenHash) {
                        e.preventDefault();
                        onOpenHash(hashMatch[1]);
                      }
                    }}
                    className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-sm text-fg transition-colors hover:border-fg"
                  >
                    {link.label}
                    {link.external ? <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /> : null}
                  </a>
                </li>
              );
            })}
            {entry.layer !== undefined ? (
              <li>
                <button
                  type="button"
                  onClick={() => onOpenLayer(entry.layer!)}
                  className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm text-fg-2 transition-colors hover:text-fg"
                >
                  <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                  See it in the network: {PIPELINE_LAYERS[entry.layer].name}
                </button>
              </li>
            ) : null}
          </ul>
          <p className="mt-4 font-mono text-[11px] leading-relaxed text-fg-3">
            closest match: “{entry.question}” · cosine <span className="tabular text-fg-2">{score.toFixed(2)}</span>
          </p>
        </>
      ) : (
        <>
          <p className="mt-3 text-base leading-relaxed text-fg">
            I don’t have a confident answer to that one, and I’d rather not make one up.
            {runnerUp ? ' Closest thing I know about:' : ' Try one of the questions above.'}
          </p>
          {runnerUp ? (
            <button
              type="button"
              onClick={() => onAsk(runnerUp.question)}
              className="tap-target mt-3 inline-flex h-10 items-center rounded-full border border-[var(--line-strong)] px-4 text-sm text-fg transition-colors hover:border-fg"
            >
              {runnerUp.question}
            </button>
          ) : null}
          <p className="mt-4 font-mono text-[11px] text-fg-3">
            best cosine <span className="tabular text-fg-2">{score.toFixed(2)}</span>, below the {MIN_SCORE.toFixed(2)}{' '}
            threshold
          </p>
        </>
      )}
    </div>
  );
}
