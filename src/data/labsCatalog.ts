import type { Source } from './types';

export type CatalogConcept = 'serum' | 'sunscreen' | 'shampoo' | 'moisturizer';

export interface CatalogItem {
  id: string;
  title: string;
  lang: 'en' | 'ar';
  concept: CatalogConcept;
  source: Source;
}

/**
 * Sample bilingual beauty catalog written strictly for the GoCare interactive demo.
 */
export const SAMPLE_CATALOG: CatalogItem[] = [
  { id: 'en-serum-1', title: 'Vitamin C brightening facial serum', lang: 'en', concept: 'serum', source: 'portfolio' },
  { id: 'en-serum-2', title: 'Hyaluronic acid hydrating serum', lang: 'en', concept: 'serum', source: 'portfolio' },
  { id: 'ar-serum-1', title: 'سيروم فيتامين سي لتفتيح البشرة', lang: 'ar', concept: 'serum', source: 'portfolio' },
  { id: 'ar-serum-2', title: 'سيروم الهيالورونيك لترطيب الوجه', lang: 'ar', concept: 'serum', source: 'portfolio' },

  { id: 'en-sun-1', title: 'Broad-spectrum SPF 50 sunscreen fluid', lang: 'en', concept: 'sunscreen', source: 'portfolio' },
  { id: 'en-sun-2', title: 'Invisible matte daily sunscreen', lang: 'en', concept: 'sunscreen', source: 'portfolio' },
  { id: 'ar-sun-1', title: 'واقي شمس خفيف بعامل حماية 50', lang: 'ar', concept: 'sunscreen', source: 'portfolio' },
  { id: 'ar-sun-2', title: 'كريم واقي شمس غير دهني يومي', lang: 'ar', concept: 'sunscreen', source: 'portfolio' },

  { id: 'en-sham-1', title: 'Sulfate-free repairing hair shampoo', lang: 'en', concept: 'shampoo', source: 'portfolio' },
  { id: 'ar-sham-1', title: 'شامبو مقوي للشعر خالي من السلفات', lang: 'ar', concept: 'shampoo', source: 'portfolio' },

  { id: 'en-moist-1', title: 'Ceramide barrier daily moisturizer', lang: 'en', concept: 'moisturizer', source: 'portfolio' },
  { id: 'ar-moist-1', title: 'كريم مرطب يومي بالسيراميد للبشرة', lang: 'ar', concept: 'moisturizer', source: 'portfolio' },
];

export const QUERY_CONCEPTS: { query: string; lang: 'en' | 'ar'; concept: CatalogConcept }[] = [
  { query: 'serum', lang: 'en', concept: 'serum' },
  { query: 'سيروم', lang: 'ar', concept: 'serum' },
  { query: 'sunscreen', lang: 'en', concept: 'sunscreen' },
  { query: 'واقي شمس', lang: 'ar', concept: 'sunscreen' },
  { query: 'shampoo', lang: 'en', concept: 'shampoo' },
  { query: 'شامبو', lang: 'ar', concept: 'shampoo' },
  { query: 'moisturizer', lang: 'en', concept: 'moisturizer' },
  { query: 'مرطب', lang: 'ar', concept: 'moisturizer' },
];
