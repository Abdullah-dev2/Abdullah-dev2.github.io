import { useMemo, useState } from 'react';
import { QUERY_CONCEPTS, SAMPLE_CATALOG, type CatalogConcept } from '../../data/labsCatalog';
import { rank, tokenize } from '../../lib/tfidf';

const QUICK_QUERIES: { label: string; lang: 'en' | 'ar' }[] = [
  { label: 'serum', lang: 'en' },
  { label: 'سيروم', lang: 'ar' },
  { label: 'sunscreen', lang: 'en' },
  { label: 'واقي شمس', lang: 'ar' },
];

function detectConcept(query: string): CatalogConcept | null {
  const qTokens = tokenize(query);
  if (qTokens.length === 0) return null;
  for (const qc of QUERY_CONCEPTS) {
    const qcTokens = tokenize(qc.query, qc.lang);
    if (qcTokens.some((t) => qTokens.includes(t))) return qc.concept;
  }
  return null;
}

export function GoCareSearchLab() {
  const [query, setQuery] = useState('سيروم');
  const [mode, setMode] = useState<'keyword' | 'meaning'>('keyword');

  const queryLooksArabic = /[\u0600-\u06FF]/.test(query);

  const keywordMatches = useMemo(() => {
    const docs = SAMPLE_CATALOG.map((item) => ({ id: item.id, title: item.title, lang: item.lang }));
    return rank(query, docs).map((r) => ({
      item: SAMPLE_CATALOG.find((c) => c.id === r.id)!,
      score: r.score,
    }));
  }, [query]);

  const meaningMatches = useMemo(() => {
    const concept = detectConcept(query);
    if (!concept) return [];
    return SAMPLE_CATALOG.filter((item) => item.concept === concept);
  }, [query]);

  const crossLangCount = keywordMatches.filter((m) =>
    queryLooksArabic ? m.item.lang === 'en' : m.item.lang === 'ar',
  ).length;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-bg/65 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
            Interactive proof · Bilingual search
          </p>
          <h3 className="mt-0.5 font-display text-base font-semibold text-fg sm:text-lg">
            Why keyword search misses cross-language queries
          </h3>
        </div>
        <span className="rounded-full border border-[var(--line)] bg-raise px-2.5 py-0.5 font-mono text-[10px] text-fg-3">
          Sample catalog written for this demo
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Search mode" className="inline-flex rounded-full border border-[var(--line-strong)] bg-raise p-0.5">
          <button
            type="button"
            aria-pressed={mode === 'keyword'}
            onClick={() => setMode('keyword')}
            className={[
              'tap-target rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
              mode === 'keyword' ? 'bg-accent text-bg' : 'text-fg-2 hover:text-fg',
            ].join(' ')}
          >
            Keyword (TF-IDF)
          </button>
          <button
            type="button"
            aria-pressed={mode === 'meaning'}
            onClick={() => setMode('meaning')}
            className={[
              'tap-target rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
              mode === 'meaning' ? 'bg-accent text-bg' : 'text-fg-2 hover:text-fg',
            ].join(' ')}
          >
            Multilingual meaning
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sample queries">
          {QUICK_QUERIES.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => setQuery(q.label)}
              className={[
                'tap-target rounded-full border px-2.5 py-1 text-xs transition-colors',
                query.trim() === q.label
                  ? 'border-fg bg-fg font-medium text-bg'
                  : 'border-[var(--line)] bg-raise/70 text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
              ].join(' ')}
            >
              {q.lang === 'ar' ? (
                <bdi lang="ar" dir="rtl">
                  {q.label}
                </bdi>
              ) : (
                q.label
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3">
        <label htmlFor="gocare-lab-query" className="sr-only">
          Search sample bilingual catalog
        </label>
        <input
          id="gocare-lab-query"
          type="text"
          value={query}
          dir={queryLooksArabic ? 'rtl' : 'ltr'}
          maxLength={60}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try serum or سيروم"
          className="h-10 w-full rounded-xl border border-[var(--line-strong)] bg-raise px-3 text-sm text-fg placeholder:text-fg-3 focus:border-accent focus:outline-none"
        />
      </div>

      <div className="mt-3 space-y-2">
        {mode === 'keyword' ? (
          <>
            <p className="font-mono text-[11px] text-fg-3">
              TF-IDF cosine computed live in your browser: {keywordMatches.length} matches ({crossLangCount} cross-language)
            </p>
            {keywordMatches.length > 0 ? (
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {keywordMatches.map(({ item, score }) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-raise/70 px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 text-fg">
                      {item.lang === 'ar' ? (
                        <bdi lang="ar" dir="rtl">
                          {item.title}
                        </bdi>
                      ) : (
                        item.title
                      )}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-accent tabular">
                      {score.toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-[var(--line)] bg-raise/50 px-3 py-2.5 text-xs text-fg-2">
                0 keyword matches. Try switching to “Multilingual meaning”.
              </p>
            )}
          </>
        ) : (
          <>
            <p className="text-xs leading-relaxed text-fg-3">
              Illustration: at GoCare this grouping came from multilingual Gemini embeddings (with an embedding cache making warm retrains 37× faster). Here groups are hand-labelled, so no model runs in your browser.
            </p>
            {meaningMatches.length > 0 ? (
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {meaningMatches.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-accent/40 bg-raise/75 px-3 py-2 text-xs"
                  >
                    <span className="min-w-0 text-fg">
                      {item.lang === 'ar' ? (
                        <bdi lang="ar" dir="rtl">
                          {item.title}
                        </bdi>
                      ) : (
                        item.title
                      )}
                    </span>
                    <span className="shrink-0 rounded-full border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px] uppercase text-fg-3">
                      {item.lang}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl border border-[var(--line)] bg-raise/50 px-3 py-2.5 text-xs text-fg-2">
                Pick one of the sample queries (serum, سيروم, sunscreen, واقي شمس) to view bilingual concept grouping.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
