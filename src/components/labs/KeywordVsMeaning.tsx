import { useMemo, useState } from 'react';
import {
  CATALOG_ITEMS,
  CONCEPT_KEYWORDS,
  LAB_A_COPY,
  QUERY_CHIPS,
  type CatalogConcept,
} from '../../data/labs/catalog';
import { rank, tokenize } from '../../lib/tfidf';

type SearchMode = 'keyword' | 'meaning';

function inferConcept(query: string): CatalogConcept | null {
  const tokens = tokenize(query);
  if (tokens.length === 0) return null;

  for (const [concept, keywords] of Object.entries(CONCEPT_KEYWORDS) as [
    CatalogConcept,
    string[],
  ][]) {
    const normalized = new Set(keywords.flatMap((k) => tokenize(k)));
    if (tokens.some((t) => normalized.has(t))) {
      return concept;
    }
  }
  return null;
}

export default function KeywordVsMeaning() {
  const [query, setQuery] = useState('سيروم');
  const [mode, setMode] = useState<SearchMode>('keyword');

  const englishCatalog = useMemo(() => CATALOG_ITEMS.filter((d) => d.lang === 'en'), []);
  const arabicCatalog = useMemo(() => CATALOG_ITEMS.filter((d) => d.lang === 'ar'), []);

  const keywordEn = useMemo(() => rank(query, englishCatalog), [query, englishCatalog]);
  const keywordAr = useMemo(() => rank(query, arabicCatalog), [query, arabicCatalog]);

  const matchedConcept = useMemo(() => inferConcept(query), [query]);
  const meaningMatches = useMemo(
    () => (matchedConcept ? CATALOG_ITEMS.filter((item) => item.concept === matchedConcept) : []),
    [matchedConcept]
  );

  const byId = useMemo(() => new Map(CATALOG_ITEMS.map((item) => [item.id, item])), []);

  return (
    <div className="space-y-4 sm:space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-fg">
            Why keyword search fails in two languages
          </h3>
          <p className="mt-1 font-mono text-xs text-fg-3">{LAB_A_COPY.catalogLabel} (16 items)</p>
        </div>

        <div
          className="inline-flex rounded-full border border-[var(--line)] bg-bg p-1"
          role="group"
          aria-label="Search method"
        >
          <button
            type="button"
            aria-pressed={mode === 'keyword'}
            onClick={() => setMode('keyword')}
            className={[
              'tap-target min-h-10 rounded-full px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
              mode === 'keyword' ? 'bg-accent font-medium text-bg' : 'text-fg-2 hover:text-fg',
            ].join(' ')}
          >
            Keyword (TF-IDF)
          </button>
          <button
            type="button"
            aria-pressed={mode === 'meaning'}
            onClick={() => setMode('meaning')}
            className={[
              'tap-target min-h-10 rounded-full px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
              mode === 'meaning' ? 'bg-accent font-medium text-bg' : 'text-fg-2 hover:text-fg',
            ].join(' ')}
          >
            Meaning (illustration)
          </button>
        </div>
      </div>

      {/* Query chips + free-text input */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Sample queries">
          {QUERY_CHIPS.map((chip) => {
            const active = query.trim() === chip.query;
            return (
              <button
                key={chip.query}
                type="button"
                lang={chip.lang}
                dir={chip.lang === 'ar' ? 'rtl' : 'ltr'}
                aria-pressed={active}
                onClick={() => setQuery(chip.query)}
                className={[
                  'tap-target min-h-10 rounded-full border px-3.5 text-sm transition-colors',
                  active
                    ? 'border-accent bg-raise-2 text-fg'
                    : 'border-[var(--line)] bg-bg text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
                ].join(' ')}
              >
                {chip.query}
              </button>
            );
          })}
        </div>

        <div className="max-w-md">
          <label htmlFor="lab-a-query" className="block font-mono text-xs uppercase tracking-[0.06em] text-fg-3">
            Try your own English or Arabic query
          </label>
          <input
            id="lab-a-query"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            dir="auto"
            placeholder="e.g. serum or سيروم"
            className="mt-1.5 w-full rounded-xl border border-[var(--line-strong)] bg-bg px-4 py-2.5 text-base text-fg placeholder:text-fg-3"
          />
        </div>
      </div>

      {/* Results area */}
      {mode === 'keyword' ? (
        <div className="grid gap-4 md:grid-cols-2" data-testid="lab-a-keyword-results">
          <div className="rounded-xl border border-[var(--line)] bg-bg/80 p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-fg-2">
                English catalog titles
              </p>
              <span className="font-mono text-xs text-fg-3">
                {keywordEn.length} {keywordEn.length === 1 ? 'result' : 'results'}
              </span>
            </div>
            {keywordEn.length === 0 ? (
              <p className="mt-3 text-sm text-fg-2">
                0 results — no shared keyword tokens with the English titles.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {keywordEn.map((hit) => {
                  const item = byId.get(hit.id);
                  if (!item) return null;
                  return (
                    <li
                      key={hit.id}
                      className="flex items-baseline justify-between gap-3 rounded-lg border border-[var(--line)] bg-raise px-3 py-2 text-sm"
                    >
                      <span className="text-fg">{item.title}</span>
                      <span className="tabular shrink-0 font-mono text-xs text-accent">
                        {hit.score.toFixed(2)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-[var(--line)] bg-bg/80 p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2.5">
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-fg-2">
                Arabic catalog titles
              </p>
              <span className="font-mono text-xs text-fg-3">
                {keywordAr.length} {keywordAr.length === 1 ? 'result' : 'results'}
              </span>
            </div>
            {keywordAr.length === 0 ? (
              <p className="mt-3 text-sm text-fg-2">
                0 results — no shared keyword tokens with the Arabic titles.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {keywordAr.map((hit) => {
                  const item = byId.get(hit.id);
                  if (!item) return null;
                  return (
                    <li
                      key={hit.id}
                      className="flex items-baseline justify-between gap-3 rounded-lg border border-[var(--line)] bg-raise px-3 py-2 text-sm"
                    >
                      <span lang="ar" dir="rtl" className="text-fg">
                        {item.title}
                      </span>
                      <span className="tabular shrink-0 font-mono text-xs text-accent">
                        {hit.score.toFixed(2)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--line)] bg-bg/80 p-4" data-testid="lab-a-meaning-results">
          <p className="text-xs leading-relaxed text-fg-2">{LAB_A_COPY.meaningCaption}</p>
          {meaningMatches.length === 0 ? (
            <p className="mt-3 text-sm text-fg-2">
              No hand-labelled concept matches that query. Try one of the sample chips above.
            </p>
          ) : (
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {meaningMatches.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-[var(--line)] bg-raise px-3.5 py-2.5 text-sm"
                >
                  <span
                    lang={item.lang}
                    dir={item.lang === 'ar' ? 'rtl' : 'ltr'}
                    className="text-fg"
                  >
                    {item.title}
                  </span>
                  <span className="shrink-0 font-mono text-xs uppercase text-fg-3">
                    {item.lang}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Real production result panel */}
      <aside className="rounded-xl border border-[var(--line)] bg-raise-2/70 p-4 text-sm leading-relaxed text-fg-2">
        <p className="font-mono text-xs uppercase tracking-[0.08em] text-accent">
          What happened in production
        </p>
        <p className="mt-1.5 text-fg">{LAB_A_COPY.realResult}</p>
      </aside>
    </div>
  );
}
