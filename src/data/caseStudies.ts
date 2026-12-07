import type { CaseStudy, PlatformCard, Source } from './types';

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'gocare-recommender',
    title: 'GoCare recommendation engine',
    org: 'Adwat',
    client: 'GoCare (beauty e-commerce)',
    role: 'Co-led the rewrite; owned the training side',
    period: '2026',
    category: 'Production system',
    plain:
      'Made GoCare’s product recommendations up to 50× faster and taught its search to understand Arabic and English.',
    summary:
      'Rewrote a single recommendation service into separate inference and training services, rebuilt multilingual semantic search and evaluation, and shipped signed releases backed by ~2,000 tests.',
    built: [
      'Split one recommendation engine into separate inference and training services (231 commits, 800+ files).',
      'Owned training end to end: data ingestion, a durable job queue, embeddings and catalog, trainers, evaluation, and the MLflow model registry and releases.',
      'Replaced pickled models with signed model artifacts.',
    ],
    decisions: [
      {
        choice: 'Keyword search (TF-IDF) → multilingual Gemini embeddings',
        why: 'Arabic and English queries need to find the same products.',
        source: 'resume',
      },
      {
        choice: 'An embedding cache for unchanged catalogs',
        why: 'Skips LLM embedding cost; warm retrains became 37× faster.',
        source: 'resume',
      },
    ],
    evaluation: [
      'Rebuilt offline evaluation with a temporal split.',
      'Added a popularity baseline the model must beat.',
      'Tests grew from 479 to ~2,000 at 95% coverage.',
    ],
    results: [
      {
        display: 'Up to 50×',
        label: 'faster p50 serving',
        plain: 'median latency 230 ms → 4.6 ms',
        source: 'resume',
      },
      {
        display: '16.5 → 214',
        label: 'requests per second at peak',
        plain: 'peak throughput after the rewrite',
        source: 'resume',
      },
      {
        display: '37×',
        label: 'faster warm retrains',
        plain: 'embedding cache skips unchanged catalogs',
        source: 'resume',
      },
      {
        display: '479 → ~2,000',
        label: 'automated tests',
        plain: '95% coverage',
        source: 'resume',
      },
    ],
    stack: ['Python', 'FastAPI', 'gRPC', 'Redis Streams', 'MLflow', 'Gemini embeddings', 'Docker'],
    layers: ['data', 'embeddings', 'models', 'evaluation', 'production'],
    links: [],
    featured: true,
    source: 'resume',
  },
  {
    slug: 'llm-council',
    title: 'LLM Council v2',
    org: 'Adwat',
    role: 'Designed and built it',
    period: '2026',
    category: 'Production system',
    plain:
      'Several AI models answer a question, rank each other anonymously and revise; a chairman model writes the verdict.',
    summary:
      'Built a multi-model LLM application with PDF RAG, parallel web research, a 47-persona council, token-and-cost tracing, and production hardening covered by 800+ tests.',
    built: [
      'A persona council with 47 role personas that debate a topic and return action items.',
      'PDF document RAG and parallel web research (Tavily, Serper, Firecrawl) with numbered citations, plus memory across conversations.',
      'Answers streamed live to a React UI with PDF/Markdown export and Arabic support.',
      'Production hardening: access codes, rate limits, structured JSON logs, backup and restore, non-root containers and CI.',
    ],
    decisions: [
      {
        choice: 'Recommend one chairman model over the full council',
        why: 'A 25-question benchmark showed the same quality at 3.6–4.1× lower cost.',
        source: 'resume',
      },
      {
        choice: 'Prompt caching',
        why: 'Cut meeting cost by about 22%.',
        source: 'resume',
      },
    ],
    evaluation: [
      'Per-call token and cost tracing.',
      'A 25-question benchmark, council vs. single chairman.',
      'Test suite grew from 75 to 800+ with offline fake models.',
    ],
    results: [
      {
        display: '3.6–4.1×',
        label: 'lower cost, same quality',
        plain: 'one chairman model vs. the full council on a 25-question benchmark',
        source: 'resume',
      },
      {
        display: '~22%',
        label: 'lower meeting cost',
        plain: 'with prompt caching enabled',
        source: 'resume',
      },
      {
        display: '$0.83 → $0.50',
        label: 'per long-PDF report',
        plain: 'measured report cost before and after optimization',
        source: 'resume',
      },
      {
        display: '75 → 800+',
        label: 'automated tests',
        plain: 'run offline against fake models',
        source: 'resume',
      },
    ],
    stack: ['Python', 'React', 'SQLite', 'Claude/GPT/Gemini APIs', 'LangSmith', 'Playwright'],
    layers: ['data', 'models', 'agents', 'evaluation', 'production'],
    links: [],
    featured: true,
    source: 'resume',
  },
  {
    slug: 'neo-arabic-eval',
    title: 'NEO: Arabic LLM evaluation',
    org: 'Adwat',
    period: '2026',
    category: 'Production system',
    plain:
      'Built the test suite that measures how well an Arabic language model handles Saudi dialect, general knowledge, reasoning and code.',
    summary:
      'Designed an evaluation suite for a Qwen-based Arabic LLM covering dialectal Arabic, knowledge, reasoning and code, plus a hardware cost calculator for fine-tuning runs.',
    built: [
      'An evaluation suite for a Qwen-based Arabic LLM: an 18-slice Saudi-dialect benchmark, Arabic MMLU, XNLI and HumanEval (pass@1), with PEFT adapter support.',
      'Researched PEFT methods and base models and gathered training data sources.',
      'A GPU/CPU/RAM cost calculator to plan fine-tuning runs.',
    ],
    decisions: [
      {
        choice: 'lm-evaluation-harness over LightEval',
        why: 'Identical scores and much faster.',
        source: 'resume',
      },
    ],
    evaluation: [
      'Evaluated across an 18-slice Saudi-dialect benchmark, Arabic MMLU, XNLI and HumanEval (pass@1).',
      'Verified identical scores between lm-evaluation-harness and LightEval before standardizing.',
    ],
    results: [
      {
        display: '18',
        label: 'Saudi-dialect benchmark slices',
        plain: 'alongside Arabic MMLU, XNLI and HumanEval (pass@1)',
        source: 'resume',
      },
    ],
    stack: ['PyTorch', 'PEFT/LoRA', 'lm-evaluation-harness', 'LightEval'],
    layers: ['data', 'models', 'evaluation'],
    links: [],
    featured: true,
    source: 'resume',
  },
  {
    slug: 'gocare-ai-agents',
    title: 'GoCare AI agents',
    org: 'Adwat',
    client: 'GoCare (beauty e-commerce)',
    period: '2026',
    category: 'Production system',
    plain:
      'Three AI agents for a beauty retailer: competitor price tracking, product-photo quality checks and aftercare recommendations.',
    summary:
      'Delivered three e-commerce LLM agents together with the agent console, routine maker frontend, scraper, catalog audit report and CI/CD pipeline.',
    built: [
      'Competitor price monitoring.',
      'Product image audit: resolution checks plus Gemini watermark detection, scored 0–100.',
      'Salon-service → aftercare product recommendations.',
      'Web frontends for the agent console and routine maker, a scraper and catalog audit report, and the project’s CI/CD pipeline.',
    ],
    decisions: [],
    evaluation: [
      'Product photos audited on resolution checks plus Gemini watermark detection, scored 0–100.',
    ],
    results: [
      {
        display: '3',
        label: 'LLM agents',
        plain: 'price monitoring, image audit and aftercare recommendations',
        source: 'resume',
      },
    ],
    stack: ['Python', 'Gemini', 'DeepSeek', 'Docker', 'CI/CD'],
    layers: ['data', 'models', 'agents', 'production'],
    links: [],
    featured: true,
    source: 'resume',
  },
  {
    slug: 'seazera',
    title: 'SeaZera: fish disease detection',
    org: 'Graduation project',
    role: 'I did almost all of the computer-vision work: YOLO detection, ResNet50 classification and U-Net segmentation.',
    period: '2025',
    category: 'Vision & research',
    plain:
      'Spots disease in farmed fish from a photo: it finds the fish, names the disease and outlines the infected tissue.',
    summary:
      'A three-stage computer-vision pipeline for aquaculture built as my B.Sc. graduation project at the Faculty of Artificial Intelligence.',
    built: [
      'YOLO species detection to locate the fish in each photo (93.6% mAP@0.5).',
      'ResNet50 disease classification to name the condition (84% test accuracy).',
      'U-Net infected-region segmentation to outline the affected tissue (Dice 0.858, IoU 0.751).',
    ],
    decisions: [
      {
        choice: 'Three specialist models instead of one',
        why: 'Each model does one job: detection, classification, segmentation.',
        source: 'resume',
      },
    ],
    evaluation: [
      'Detection evaluated with mAP@0.5 (93.6%).',
      'Classification evaluated on held-out test accuracy (84%).',
      'Segmentation evaluated with Dice (0.858) and IoU (0.751).',
    ],
    results: [
      {
        display: '93.6%',
        label: 'mAP@0.5 (YOLO)',
        plain: 'fish detection',
        source: 'resume',
      },
      {
        display: '84%',
        label: 'test accuracy (ResNet50)',
        plain: 'disease classification',
        source: 'resume',
      },
      {
        display: '0.858 / 0.751',
        label: 'Dice / IoU (U-Net)',
        plain: 'infected-region segmentation',
        source: 'resume',
      },
    ],
    stack: ['PyTorch', 'TensorFlow', 'OpenCV', 'YOLO', 'ResNet50', 'U-Net'],
    layers: ['data', 'models', 'evaluation'],
    links: [],
    featured: true,
    source: 'resume',
  },
  {
    slug: 'anibot',
    title: 'AniBot',
    org: 'Open source',
    period: '2026',
    category: 'Open source',
    plain: 'A chat assistant that turns a free-text mood into anime recommendations.',
    summary:
      'An open-source conversational recommender powered by a three-step LangGraph agent, live catalog search, an offline fallback dataset and a React chat UI.',
    built: [
      'A three-step LangGraph agent turns a mood into structured preferences, searches a live catalog and answers in a chat UI.',
      'Falls back to an offline dataset when the API rate-limits.',
    ],
    decisions: [
      {
        choice: 'Offline dataset fallback behind the live catalog search',
        why: 'Keeps recommendations working when the upstream catalog API rate-limits.',
        source: 'portfolio',
      },
    ],
    evaluation: [],
    results: [],
    stack: ['FastAPI', 'LangGraph', 'React', 'Docker'],
    layers: ['models', 'agents', 'production'],
    links: [
      {
        label: 'Live demo',
        href: 'https://huggingface.co/spaces/Orsted0/Anime-recommender',
        status: 'may-sleep',
      },
      {
        label: 'Source',
        href: 'https://github.com/Abdullah-dev2/Anime-Recommendation-System',
      },
    ],
    featured: false,
    source: 'portfolio',
  },
  {
    slug: 'hand-gesture-yolov5',
    title: 'Hand gesture recognition (YOLOv5)',
    org: 'Published research',
    category: 'Vision & research',
    plain: 'Control your computer with 10 hand gestures, recognized in real time.',
    summary:
      'Published computer-vision research built on Ultralytics YOLOv5 to recognize 10 hand gestures in real time and map them to desktop OS controls.',
    built: [
      'Real-time recognition of 10 hand gestures that control the computer: volume, brightness, restart, shutdown and voice assistant.',
    ],
    decisions: [],
    evaluation: [],
    results: [],
    stack: ['Python', 'YOLOv5', 'OpenCV', 'TensorFlow'],
    layers: ['data', 'models'],
    links: [
      {
        label: 'Source',
        href: 'https://github.com/Abdullah-dev2/YOLO_MODEL',
      },
    ],
    featured: false,
    source: 'resume',
  },
];

export const AI_PLATFORM_CARD: PlatformCard = {
  id: 'adwat-ai-platform',
  title: 'Adwat’s central AI platform (frontend)',
  org: 'Adwat',
  category: 'Production system',
  plain: 'The company’s web app for registering and releasing AI products, in Arabic and English.',
  facts:
    'React 19 and TypeScript: product registry, releases with rollback, monitoring, API keys, role-based access, Arabic/English RTL; 660 unit and 135 end-to-end tests.',
  stack: ['React 19', 'TypeScript', 'RTL', 'Vitest', 'Playwright'],
  layers: ['production'],
  source: 'resume',
};

export interface CouncilNumbers {
  councilMinRatio: number;
  councilMaxRatio: number;
  chairmanRatio: number;
  benchmarkQuestions: number;
  cachingSavingPct: number;
  pdfCostBefore: number;
  pdfCostAfter: number;
  source: Source;
}

/** Parsed directly from the llm-council case-study results so Lab B hard-codes no numbers. */
function parseCouncilNumbers(): CouncilNumbers {
  const council = CASE_STUDIES.find((c) => c.slug === 'llm-council');
  if (!council) {
    throw new Error('llm-council case study missing');
  }
  const ratioResult = council.results[0];
  const cacheResult = council.results[1];
  const pdfResult = council.results[2];

  const ratioMatch = ratioResult.display.match(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/);
  const benchMatch = (ratioResult.plain ?? '').match(/(\d+)-question/);
  const cacheMatch = cacheResult.display.match(/(\d+)%/);
  const pdfMatch = pdfResult.display.match(/\$(\d+(?:\.\d+)?)\s*→\s*\$(\d+(?:\.\d+)?)/);

  return {
    councilMinRatio: ratioMatch ? Number(ratioMatch[1]) : 3.6,
    councilMaxRatio: ratioMatch ? Number(ratioMatch[2]) : 4.1,
    chairmanRatio: 1,
    benchmarkQuestions: benchMatch ? Number(benchMatch[1]) : 25,
    cachingSavingPct: cacheMatch ? Number(cacheMatch[1]) : 22,
    pdfCostBefore: pdfMatch ? Number(pdfMatch[1]) : 0.83,
    pdfCostAfter: pdfMatch ? Number(pdfMatch[2]) : 0.5,
    source: council.source,
  };
}

export const COUNCIL_NUMBERS: CouncilNumbers = parseCouncilNumbers();

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((c) => c.slug === slug);
}

export interface WorkItem {
  id: string;
  /** Particle engine scene index (1..8; 0 is the 6-layer neural network hub). */
  scene: number;
  tier: 'spotlight' | 'more';
  shortTitle: string;
  title: string;
  org: string;
  client?: string;
  role?: string;
  period?: string;
  category: CaseStudy['category'];
  plain: string;
  facts?: string;
  results: CaseStudy['results'];
  stack: string[];
  layers: CaseStudy['layers'];
  links: CaseStudy['links'];
  hasCaseStudy: boolean;
  sceneCaption: string;
}

const SHORT_TITLES: Record<string, string> = {
  'gocare-recommender': 'GoCare Recommender',
  'llm-council': 'LLM Council v2',
  'neo-arabic-eval': 'NEO Arabic Eval',
  'gocare-ai-agents': 'GoCare AI Agents',
  seazera: 'SeaZera Vision',
  anibot: 'AniBot',
  'hand-gesture-yolov5': 'Hand Gesture YOLOv5',
};

const SCENE_CAPTIONS: Record<string, string> = {
  'gocare-recommender': 'Split inference/training stream & bilingual clusters (illustration)',
  'llm-council': 'Multi-model council ring converging on a chairman verdict (illustration)',
  'neo-arabic-eval': '18-slice radial benchmark radar & Arabic tokens (illustration)',
  'gocare-ai-agents': 'Three retail agents & live photo-audit scan plane (illustration)',
  seazera: '3D fish, YOLO detection frame & U-Net lesion mask (illustration)',
  'adwat-ai-platform': 'Layered product-registry & release matrix (illustration)',
  anibot: 'Anime silhouette with flowing 3D hair & recommendation cards (illustration)',
  'hand-gesture-yolov5': 'Articulated 3D gesture hand & live YOLOv5 tracking box (illustration)',
};

function fromStudy(study: CaseStudy, scene: number, tier: 'spotlight' | 'more'): WorkItem {
  return {
    id: study.slug,
    scene,
    tier,
    shortTitle: SHORT_TITLES[study.slug] ?? study.title,
    title: study.title,
    org: study.org,
    client: study.client,
    role: study.role,
    period: study.period,
    category: study.category,
    plain: study.plain,
    results: study.results,
    stack: study.stack,
    layers: study.layers,
    links: study.links,
    hasCaseStudy: true,
    sceneCaption: SCENE_CAPTIONS[study.slug] ?? '3D particle illustration',
  };
}

/**
 * Canonical ordered list of all 8 portfolio builds:
 * 5 spotlight systems (scenes 1..5) + 3 more builds (scenes 6..8).
 */
export const WORK_ITEMS: WorkItem[] = [
  ...CASE_STUDIES.filter((c) => c.featured).map((c, idx) => fromStudy(c, idx + 1, 'spotlight')),
  {
    id: AI_PLATFORM_CARD.id,
    scene: 6,
    tier: 'more',
    shortTitle: 'Adwat AI Platform',
    title: AI_PLATFORM_CARD.title,
    org: AI_PLATFORM_CARD.org,
    category: AI_PLATFORM_CARD.category,
    plain: AI_PLATFORM_CARD.plain,
    facts: AI_PLATFORM_CARD.facts,
    results: [
      {
        display: '795',
        label: 'automated tests',
        plain: '660 unit + 135 end-to-end tests across RTL & releases',
        source: 'resume',
      },
    ],
    stack: AI_PLATFORM_CARD.stack,
    layers: AI_PLATFORM_CARD.layers,
    links: [],
    hasCaseStudy: false,
    sceneCaption: SCENE_CAPTIONS[AI_PLATFORM_CARD.id],
  },
  ...CASE_STUDIES.filter((c) => !c.featured).map((c, idx) => fromStudy(c, 7 + idx, 'more')),
];
