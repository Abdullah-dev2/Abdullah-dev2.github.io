import { describe, expect, it } from 'vitest';

/** A small bilingual product catalogue, written for this test. */
const CATALOG_ITEMS: SearchDoc[] = [
  { id: 'en-serum-1', title: 'Vitamin C Brightening Face Serum 30ml', lang: 'en' },
  { id: 'en-serum-2', title: 'Hyaluronic Acid Hydrating Serum', lang: 'en' },
  { id: 'ar-serum-1', title: 'سيروم فيتامين سي لتفتيح البشرة ٣٠ مل', lang: 'ar' },
  { id: 'ar-serum-2', title: 'سيروم الهيالورونيك المرطب للوجه', lang: 'ar' },
  { id: 'en-shampoo-1', title: 'Argan Oil Repairing Shampoo 400ml', lang: 'en' },
  { id: 'ar-shampoo-1', title: 'شامبو زيت الأرجان لترميم الشعر ٤٠٠ مل', lang: 'ar' },
  { id: 'en-sun-1', title: 'Invisible Fluid Sunscreen SPF 50+', lang: 'en' },
  { id: 'en-sun-2', title: 'Tinted Mineral Sunscreen Gel SPF 50', lang: 'en' },
  { id: 'ar-sun-1', title: 'واقي شمس سائل شفاف بعامل حماية ٥٠', lang: 'ar' },
  { id: 'ar-sun-2', title: 'جل واقي شمس معدني للبشرة الحساسة', lang: 'ar' },
  { id: 'en-moist-1', title: 'Ceramide Barrier Daily Moisturizer Cream', lang: 'en' },
  { id: 'ar-moist-1', title: 'كريم مرطب يومي بالسيراميد لحاجز البشرة', lang: 'ar' },
];
import { rank, tokenize, type SearchDoc } from '../src/lib/tfidf';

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
