import type { Source } from '../types';

export type CatalogConcept = 'serum' | 'shampoo' | 'sunscreen' | 'moisturizer';

export interface CatalogItem {
  id: string;
  title: string;
  lang: 'en' | 'ar';
  concept: CatalogConcept;
}

export interface QueryChip {
  query: string;
  lang: 'en' | 'ar';
  concept: CatalogConcept;
}

/** 16 generic beauty product titles (8 English, 8 Arabic) written purely for Lab A. */
export const CATALOG_LABEL = 'Sample catalog written for this demo';

export const CATALOG_ITEMS: CatalogItem[] = [
  { id: 'en-serum-1', title: 'Vitamin C Brightening Face Serum 30ml', lang: 'en', concept: 'serum' },
  { id: 'en-serum-2', title: 'Hyaluronic Acid Hydrating Serum', lang: 'en', concept: 'serum' },
  { id: 'ar-serum-1', title: 'سيروم فيتامين سي لتفتيح البشرة ٣٠ مل', lang: 'ar', concept: 'serum' },
  { id: 'ar-serum-2', title: 'سيروم الهيالورونيك المرطب للوجه', lang: 'ar', concept: 'serum' },

  { id: 'en-shampoo-1', title: 'Argan Oil Repairing Shampoo 400ml', lang: 'en', concept: 'shampoo' },
  { id: 'en-shampoo-2', title: 'Sulfate-Free Keratin Smooth Shampoo', lang: 'en', concept: 'shampoo' },
  { id: 'ar-shampoo-1', title: 'شامبو زيت الأرجان لترميم الشعر ٤٠٠ مل', lang: 'ar', concept: 'shampoo' },
  { id: 'ar-shampoo-2', title: 'شامبو الكيراتين الخالي من السلفات للشعر الناعم', lang: 'ar', concept: 'shampoo' },

  { id: 'en-sun-1', title: 'Invisible Fluid Sunscreen SPF 50+', lang: 'en', concept: 'sunscreen' },
  { id: 'en-sun-2', title: 'Tinted Mineral Sunscreen Gel SPF 50', lang: 'en', concept: 'sunscreen' },
  { id: 'ar-sun-1', title: 'واقي شمس سائل شفاف بعامل حماية ٥٠', lang: 'ar', concept: 'sunscreen' },
  { id: 'ar-sun-2', title: 'جل واقي شمس معدني للبشرة الحساسة', lang: 'ar', concept: 'sunscreen' },

  { id: 'en-moist-1', title: 'Ceramide Barrier Daily Moisturizer Cream', lang: 'en', concept: 'moisturizer' },
  { id: 'en-moist-2', title: 'Oil-Free Gel Moisturizer for Sensitive Skin', lang: 'en', concept: 'moisturizer' },
  { id: 'ar-moist-1', title: 'كريم مرطب يومي بالسيراميد لحاجز البشرة', lang: 'ar', concept: 'moisturizer' },
  { id: 'ar-moist-2', title: 'مرطب جل خالي من الزيوت للبشرة الحساسة', lang: 'ar', concept: 'moisturizer' },
];

export const QUERY_CHIPS: QueryChip[] = [
  { query: 'serum', lang: 'en', concept: 'serum' },
  { query: 'سيروم', lang: 'ar', concept: 'serum' },
  { query: 'shampoo', lang: 'en', concept: 'shampoo' },
  { query: 'شامبو', lang: 'ar', concept: 'shampoo' },
  { query: 'sunscreen', lang: 'en', concept: 'sunscreen' },
  { query: 'واقي شمس', lang: 'ar', concept: 'sunscreen' },
];

/** Maps common English and Arabic words to a hand-labelled concept for Meaning mode. */
export const CONCEPT_KEYWORDS: Record<CatalogConcept, string[]> = {
  serum: ['serum', 'سيروم', 'فيتامين', 'vitamin', 'hyaluronic', 'هيالورونيك'],
  shampoo: ['shampoo', 'شامبو', 'شعر', 'hair', 'keratin', 'كيراتين', 'argan', 'أرجان', 'ارجان'],
  sunscreen: ['sunscreen', 'spf', 'sun', 'واقي', 'شمس', 'حماية'],
  moisturizer: ['moisturizer', 'moisturiser', 'cream', 'مرطب', 'كريم', 'ceramide', 'سيراميد'],
};

export const LAB_A_COPY = {
  catalogLabel: CATALOG_LABEL,
  meaningCaption:
    'Illustration: at GoCare this grouping came from multilingual Gemini embeddings. Here the groups are hand-labelled, so no model runs in your browser.',
  realResult:
    'At GoCare, search moved from TF-IDF to multilingual Gemini embeddings (Arabic + English). An embedding cache that skips re-embedding unchanged catalogs made warm retrains 37× faster.',
  source: 'resume' as Source,
};
