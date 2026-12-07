import type { LayerId, Source } from './types';

export interface PipelineLayer {
  id: LayerId;
  index: string;
  name: string;
  detail: string;
  nodes: number;
  color: [number, number, number];
  cssColor: string;
  source: Source;
}

export const PIPELINE_LAYERS: PipelineLayer[] = [
  {
    id: 'data',
    index: '01',
    name: 'Data',
    detail: 'PDFs, product catalogs, images, Arabic and English text',
    nodes: 4,
    color: [0.56, 0.68, 0.86],
    cssColor: 'var(--color-layer-data)',
    source: 'portfolio',
  },
  {
    id: 'embeddings',
    index: '02',
    name: 'Embeddings',
    detail: 'Multilingual Gemini and Sentence-Transformer vectors, semantic search',
    nodes: 6,
    color: [0.56, 0.8, 0.64],
    cssColor: 'var(--color-layer-embeddings)',
    source: 'portfolio',
  },
  {
    id: 'models',
    index: '03',
    name: 'Models',
    detail: 'Recommenders, Qwen/LoRA, YOLO, ResNet50 and U-Net vision',
    nodes: 5,
    color: [0.94, 0.91, 0.85],
    cssColor: 'var(--color-layer-models)',
    source: 'portfolio',
  },
  {
    id: 'agents',
    index: '04',
    name: 'Agents & RAG',
    detail: 'Multi-model councils, LangGraph flows, PDF RAG and retail agents',
    nodes: 5,
    color: [0.77, 0.65, 0.91],
    cssColor: 'var(--color-layer-agents)',
    source: 'portfolio',
  },
  {
    id: 'evaluation',
    index: '05',
    name: 'Evaluation',
    detail: 'Baselines, Arabic LLM benchmarks, ~2,000 tests, quality vs. cost',
    nodes: 4,
    color: [0.97, 0.79, 0.5],
    cssColor: 'var(--color-layer-evaluation)',
    source: 'portfolio',
  },
  {
    id: 'production',
    index: '06',
    name: 'Production',
    detail: 'FastAPI and gRPC services in Docker — 4.6 ms p50, 214 req/s',
    nodes: 3,
    color: [1, 0.46, 0.22],
    cssColor: 'var(--color-layer-production)',
    source: 'portfolio',
  },
];
