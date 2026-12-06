import type { LayerId, Source } from './types';

/**
 * Copy for the explorable hero network: one scene per pipeline layer.
 * Every number here comes from the résumé (see caseStudies.ts); the particle
 * pictures are illustrations and are captioned as such.
 */

export interface SceneStat {
  value: string;
  label: string;
}

export interface SceneCopy {
  layer: LayerId;
  title: string;
  body: string;
  stats: SceneStat[];
  caption: string;
  source: Source;
}

export const SCENE_COPY: SceneCopy[] = [
  {
    layer: 'data',
    title: 'It starts with messy data.',
    body:
      'Arabic and English text, product catalogs, PDFs and images. Real inputs are bilingual and untidy, so that is where every system I build begins.',
    stats: [{ value: 'AR + EN', label: 'bilingual, end to end' }],
    caption: 'Raw product words as they arrive (illustration)',
    source: 'portfolio',
  },
  {
    layer: 'embeddings',
    title: 'Meaning, not keywords.',
    body:
      'I moved GoCare’s product search from TF-IDF to multilingual Gemini embeddings, so “serum” and “⁨سيروم⁩” land in the same place. An embedding cache made warm retrains 37× faster.',
    stats: [{ value: '37×', label: 'faster warm retrains' }],
    caption: 'The same words, regrouped by meaning (illustration)',
    source: 'resume',
  },
  {
    layer: 'models',
    title: 'The right model for each job.',
    body:
      'Claude, GPT and Gemini for language, recommenders for ranking, and vision for SeaZera, my graduation project: YOLO finds the fish, ResNet50 names the disease, U-Net outlines the infected tissue.',
    stats: [
      { value: '93.6%', label: 'mAP@0.5 detection' },
      { value: '0.858', label: 'Dice, lesion masks' },
    ],
    caption: 'SeaZera: detection box and lesion mask (illustration)',
    source: 'resume',
  },
  {
    layer: 'evaluation',
    title: 'Measured before it ships.',
    body:
      'On LLM Council, a 25-question benchmark showed one chairman model matches the whole council at 3.6–4.1× lower cost. On the recommender, tests grew from 479 to about 2,000 at 95% coverage.',
    stats: [
      { value: '3.6–4.1×', label: 'lower LLM cost, same quality' },
      { value: '~2,000', label: 'automated tests' },
    ],
    caption: 'Before and after, drawn to scale',
    source: 'resume',
  },
  {
    layer: 'production',
    title: 'Then it ships.',
    body:
      'I co-led splitting GoCare’s recommendation engine into separate inference and training services: FastAPI and gRPC in Docker, an MLflow model registry and signed model artifacts.',
    stats: [
      { value: 'Up to 50×', label: 'faster median latency, 230 → 4.6 ms' },
      { value: '16.5 → 214', label: 'requests per second at peak' },
    ],
    caption: 'Requests in, answers out (illustration)',
    source: 'resume',
  },
];

export interface Concept {
  en: string;
  ar: string;
}

/** Meaning clusters in the embeddings scene. */
export const CONCEPTS: Concept[] = [
  { en: 'serum', ar: 'سيروم' },
  { en: 'shampoo', ar: 'شامبو' },
  { en: 'price', ar: 'سعر' },
  { en: 'invoice', ar: 'فاتورة' },
  { en: 'photo', ar: 'صورة' },
];

export interface DataToken {
  text: string;
  lang: 'en' | 'ar';
  concept: number;
}

/** Words as they arrive in raw data, in scene order (see TOKEN_PLACES in lib/scenes.ts). */
export const DATA_TOKENS: DataToken[] = [
  { text: 'serum', lang: 'en', concept: 0 },
  { text: 'سعر', lang: 'ar', concept: 2 },
  { text: 'shampoo', lang: 'en', concept: 1 },
  { text: 'فاتورة', lang: 'ar', concept: 3 },
  { text: 'photo.jpg', lang: 'en', concept: 4 },
  { text: 'سيروم', lang: 'ar', concept: 0 },
  { text: 'invoice.pdf', lang: 'en', concept: 3 },
  { text: 'شامبو', lang: 'ar', concept: 1 },
  { text: 'price', lang: 'en', concept: 2 },
  { text: 'صورة', lang: 'ar', concept: 4 },
];
