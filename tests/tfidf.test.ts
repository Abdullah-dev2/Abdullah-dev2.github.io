import { describe, expect, it } from 'vitest';
import { CATALOG_ITEMS } from '../src/data/labs/catalog';
import { rank, tokenize } from '../src/lib/tfidf';

describe('Browser TF-IDF engine (T3.1)', () => {
  it('normalizes case, strips Arabic diacritics, tatweel and leading ال', () => {
    expect(tokenize('Vitamin-C Serum!', 'en')).toEqual(['vitamin', 'c', 'serum']);
    expect(tokenize('سِيرُومُ البَشَرَةِ ـ الوجه', 'ar')).toEqual(['سيروم', 'بشرة', 'وجه']);
  });

  it('returns no score above 0 for an Arabic query against English titles', () => {
    const englishDocs = CATALOG_ITEMS.filter((item) => item.lang === 'en');
    const results = rank('سيروم', englishDocs);
    expect(results.filter((r) => r.score > 0)).toHaveLength(0);
  });

  it('ranks English serum titles first for query "serum"', () => {
    const results = rank('serum', CATALOG_ITEMS);
    expect(results.length).toBeGreaterThanOrEqual(2);
    expect(results[0].id).toMatch(/^en-serum-/);
    expect(results[1].id).toMatch(/^en-serum-/);
    expect(results[0].score).toBeGreaterThan(0);
  });

  it('matches Arabic sunscreen query to Arabic sunscreen titles only', () => {
    const results = rank('واقي شمس', CATALOG_ITEMS);
    expect(results.length).toBeGreaterThanOrEqual(2);
    for (const r of results) {
      expect(r.id).toMatch(/^ar-sun-/);
    }
  });
});
