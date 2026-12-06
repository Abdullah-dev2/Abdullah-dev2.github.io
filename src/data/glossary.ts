import type { Source } from './types';

export interface GlossaryEntry {
  id: string;
  term: string;
  definition: string;
  source: Source;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  p50: {
    id: 'p50',
    term: 'p50 / median latency',
    definition: 'half of all requests are answered faster than this',
    source: 'owner',
  },
  rps: {
    id: 'rps',
    term: 'requests per second',
    definition: 'how many requests the service answers each second',
    source: 'owner',
  },
  tfidf: {
    id: 'tfidf',
    term: 'TF-IDF',
    definition:
      'keyword matching that scores words by how distinctive they are; it can’t match a word to its translation',
    source: 'owner',
  },
  embeddings: {
    id: 'embeddings',
    term: 'embeddings',
    definition:
      'numbers that place text by meaning, so similar meanings sit close together, even across languages',
    source: 'owner',
  },
  grpc: {
    id: 'grpc',
    term: 'gRPC',
    definition: 'a fast protocol that services use to call each other',
    source: 'owner',
  },
  mlflow: {
    id: 'mlflow',
    term: 'MLflow registry',
    definition: 'a versioned store of trained models and their releases',
    source: 'owner',
  },
  'temporal-split': {
    id: 'temporal-split',
    term: 'temporal split',
    definition: 'testing on data from after the training period, to mimic the future',
    source: 'owner',
  },
  'popularity-baseline': {
    id: 'popularity-baseline',
    term: 'popularity baseline',
    definition: 'recommending the most popular items; a model must beat it to be worth shipping',
    source: 'owner',
  },
  rag: {
    id: 'rag',
    term: 'RAG',
    definition: 'the model answers from retrieved documents instead of from memory',
    source: 'owner',
  },
  peft: {
    id: 'peft',
    term: 'PEFT / LoRA',
    definition: 'fine-tuning a large model by training a small set of extra weights',
    source: 'owner',
  },
  pass1: {
    id: 'pass1',
    term: 'pass@1',
    definition: 'the share of coding problems solved correctly on the first try',
    source: 'owner',
  },
  map50: {
    id: 'map50',
    term: 'mAP@0.5',
    definition:
      'detection accuracy, counting a box as correct when it overlaps the true box by at least half',
    source: 'owner',
  },
  'dice-iou': {
    id: 'dice-iou',
    term: 'Dice / IoU',
    definition: 'how much the predicted region overlaps the true one, from 0 (none) to 1 (perfect)',
    source: 'owner',
  },
};

export type GlossaryKey = keyof typeof GLOSSARY;
