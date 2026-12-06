export interface Profile {
  name: string;
  firstName: string;
  lastName: string;
  role: string;
  location: string;
  availability: string;
  intro: string;
  current: string;
  email: string;
  githubUrl: string;
  githubHandle: string;
  linkedinUrl: string;
  domain: string;
  resumePath: string;
  resumeFileName: string;
  portrait: string;
  portraitFallback: string;
  avatar: string;
  portraitAlt: string;
}

export interface HeadlineMetric {
  /** Final numeric value used by the count-up. */
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** Use thousands separators when rendering. */
  grouped?: boolean;
  label: string;
  detail: string;
}

export interface WorkItem {
  name: string;
  kind: string;
  summary: string;
  points: string[];
  stack: string[];
  metric?: { value: string; label: string };
}

export interface Role {
  id: string;
  org: string;
  team?: string;
  title: string;
  period: string;
  location: string;
  current?: boolean;
  summary: string;
  work?: WorkItem[];
  also?: string;
}

export interface Project {
  id: 'seazera' | 'anibot' | 'medical-rag';
  title: string;
  kind: string;
  year: string;
  summary: string;
  metrics: { value: string; label: string }[];
  stack: string[];
  /** One line for the 60-second summary. */
  short: string;
  repoUrl?: string;
  liveUrl?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export const PROFILE: Profile = {
  name: 'Abdullah Hussien',
  firstName: 'Abdullah',
  lastName: 'Hussien',
  role: 'AI Engineer',
  location: 'Cairo, Egypt',
  availability: 'Open to new roles — remote, hybrid or relocation',
  intro:
    'I ship LLM pipelines, semantic search, recommendation systems and computer vision into production — measured against baselines and covered by tests.',
  current: 'AI Engineer on the AI & Data team at Adwat, Cairo.',
  email: 'abdullahhussien200377@gmail.com',
  githubUrl: 'https://github.com/Abdullah-dev2',
  githubHandle: 'Abdullah-dev2',
  linkedinUrl: 'https://www.linkedin.com/in/abdullah-hussein-0a7334258',
  domain: 'abdullahhussien.me',
  resumePath: '/resume.pdf',
  resumeFileName: 'Abdullah-Hussien-AI-Engineer-CV.pdf',
  portrait: '/portrait.webp',
  portraitFallback: '/portrait.jpg',
  avatar: '/avatar.webp',
  portraitAlt: 'Portrait of Abdullah Hussien wearing glasses, a navy suit and a burgundy tie',
};

export const HEADLINE_METRICS: HeadlineMetric[] = [
  {
    value: 50,
    suffix: '×',
    label: 'Faster model serving',
    detail: 'p50 230 ms → 4.6 ms',
  },
  {
    value: 4.1,
    decimals: 1,
    suffix: '×',
    label: 'Lower LLM cost',
    detail: '3.6–4.1× at equal quality',
  },
  {
    value: 2000,
    prefix: '~',
    grouped: true,
    label: 'Automated tests',
    detail: '95% coverage, up from 479',
  },
  {
    value: 400,
    suffix: '+',
    label: 'Students taught',
    detail: 'Python & computer vision',
  },
];

export const ROLES: Role[] = [
  {
    id: 'adwat',
    org: 'Adwat',
    team: 'AI & Data team',
    title: 'AI Engineer',
    period: 'May 2026 — Present',
    location: 'Cairo, Egypt',
    current: true,
    summary:
      'Python services behind REST and gRPC, shipped with Docker and CI, measured against baselines before anything goes live.',
    work: [
      {
        name: 'Recommendation engine rewrite',
        kind: 'ML system & MLOps · e-commerce client',
        summary:
          'Co-led the split into separate inference and training services (231 commits). Owned training end to end: ingestion, durable job queue, embeddings, trainers, evaluation and the MLflow model registry.',
        points: [
          'Throughput 16.5 → 214 req/s; warm retrains 37× faster with an embedding cache',
          'Search moved from TF-IDF to multilingual Gemini embeddings (Arabic + English)',
          'Tests grew from 479 to ~2,000 at 95% coverage; signed model artifacts',
        ],
        stack: ['Python', 'FastAPI', 'gRPC', 'Redis Streams', 'MLflow', 'Docker'],
        metric: { value: 'Up to 50×', label: 'faster p50 serving' },
      },
      {
        name: 'LLM Council v2',
        kind: 'Multi-model LLM application',
        summary:
          'Several models answer, rank each other anonymously and revise; a chairman model writes the verdict. Built the PDF RAG and parallel web research with numbered citations, streamed live to a React UI.',
        points: [
          'A 25-question benchmark showed one chairman model matches council quality',
          'Prompt caching cut meeting cost ~22%; long-PDF reports $0.83 → $0.50',
          'Took it to production with rate limits, JSON logs and 800+ tests',
        ],
        stack: ['Python', 'React', 'Claude · GPT · Gemini', 'LangSmith', 'Playwright'],
        metric: { value: '4.1×', label: 'lower cost, same quality' },
      },
      {
        name: 'NEO — Arabic LLM evaluation',
        kind: 'Fine-tuning & evaluation',
        summary:
          'Built the evaluation suite for a Qwen-based Arabic model: Saudi-dialect benchmark, Arabic MMLU, XNLI and HumanEval pass@1, with PEFT adapter support.',
        points: [
          'Chose lm-evaluation-harness over LightEval: identical scores, much faster',
          'Built a GPU/CPU/RAM cost calculator to plan fine-tuning runs',
        ],
        stack: ['PyTorch', 'PEFT / LoRA', 'lm-eval-harness', 'LightEval'],
        metric: { value: '18', label: 'dialect benchmark slices' },
      },
      {
        name: 'AI agents for e-commerce',
        kind: 'LLM agents · beauty retail client',
        summary:
          'Competitor price monitoring, a product image audit (resolution checks plus Gemini watermark detection, scored 0–100) and salon-service → aftercare recommendations.',
        points: ['Built the agent console, catalog audit report and the CI/CD pipeline'],
        stack: ['Python', 'Gemini', 'DeepSeek', 'Docker', 'CI/CD'],
        metric: { value: '3', label: 'LLM agents built' },
      },
    ],
    also:
      'Frontend of the company’s central AI platform in React 19 and TypeScript — model registry, releases with rollback, role-based access, Arabic/English RTL, 660 unit and 135 end-to-end tests. Presented the team’s work to the CEO.',
  },
  {
    id: 'ischool',
    org: 'iSchool',
    title: 'English Coding Instructor',
    period: 'Dec 2025 — May 2026',
    location: 'Remote',
    summary: 'Taught programming and game development to 200+ students in one-on-one English sessions.',
  },
  {
    id: 'hash-plus',
    org: 'Hash Plus',
    title: 'AI / Computer Vision Instructor',
    period: 'Jun 2025 — Oct 2025',
    location: 'Egypt',
    summary:
      'Taught 200+ students to build computer vision models from scratch, mentored university ML projects and ran AI workshops.',
  },
];

export const PROJECTS: Project[] = [
  {
    id: 'seazera',
    title: 'SeaZera',
    kind: 'Graduation project',
    year: '2025',
    summary:
      'Fish disease detection for aquaculture in three stages: YOLO finds the fish, ResNet50 classifies the disease, U-Net segments the infected tissue pixel by pixel.',
    short: 'Fish disease detection: YOLO finds the fish, ResNet50 names the disease, U-Net maps the lesion. 93.6% mAP@0.5.',
    metrics: [
      { value: '93.6%', label: 'mAP@0.5 detection' },
      { value: '84%', label: 'test accuracy' },
      { value: '0.858', label: 'Dice score' },
    ],
    stack: ['PyTorch', 'TensorFlow', 'OpenCV', 'YOLO', 'ResNet50', 'U-Net'],
  },
  {
    id: 'anibot',
    title: 'AniBot',
    kind: 'Open source · live',
    year: '2026',
    summary:
      'A conversational recommender: a three-step LangGraph agent turns a free-text mood into structured preferences, searches a live catalog and answers in a chat UI. Falls back to an offline dataset when the API rate-limits.',
    short: 'Conversational recommender: a LangGraph agent turns a mood into a search over a live catalog.',
    metrics: [],
    stack: ['FastAPI', 'LangGraph', 'React', 'Docker'],
    repoUrl: 'https://github.com/Abdullah-dev2/Anime-Recommendation-System',
    liveUrl: 'https://huggingface.co/spaces/Orsted0/Anime-recommender',
  },
  {
    id: 'medical-rag',
    title: 'Medical RAG assistant',
    kind: 'Open source · AWS',
    year: '2025',
    summary:
      'Answers medical questions from indexed PDF literature instead of model memory: Sentence-Transformer embeddings in Pinecone, LangChain retrieval, a Flask app in Docker on AWS.',
    short: 'Answers medical questions from indexed PDF literature: Pinecone, LangChain, Flask on AWS.',
    metrics: [],
    stack: ['LangChain', 'Pinecone', 'Flask', 'AWS'],
    repoUrl: 'https://github.com/Abdullah-dev2/Medical-Chatbot',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'LLMs & agents',
    items: ['Claude, GPT & Gemini APIs', 'RAG', 'Agents & tool use', 'Prompt caching', 'LangChain', 'LangGraph', 'LangSmith'],
  },
  {
    category: 'ML & vision',
    items: ['PyTorch', 'TensorFlow', 'scikit-learn', 'Embeddings', 'Recommender systems', 'YOLO', 'U-Net', 'OpenCV'],
  },
  {
    category: 'Eval & fine-tuning',
    items: ['PEFT / LoRA', 'lm-evaluation-harness', 'LightEval', 'Benchmark design', 'Quality-vs-cost analysis'],
  },
  {
    category: 'Backend & MLOps',
    items: ['FastAPI', 'gRPC', 'Redis', 'PostgreSQL', 'MLflow', 'Pinecone', 'Docker', 'AWS', 'CI/CD'],
  },
  {
    category: 'Languages & web',
    items: ['Python', 'SQL', 'TypeScript', 'React', 'Next.js', 'Tailwind', 'Vitest', 'Playwright'],
  },
];

export const EDUCATION = {
  degree: 'B.Sc. Artificial Intelligence',
  school: 'Faculty of Artificial Intelligence, Kafr El-Sheikh University',
  period: '2021 — 2025',
};

export const RECOGNITION: { title: string; context: string }[] = [
  { title: '7th place, ECPC', context: 'Egyptian Collegiate Programming Contest' },
  { title: 'Best Head 2025', context: 'Microsoft Learn Student Ambassadors' },
  { title: 'Top achievers nationwide', context: 'Digital Egypt Pioneers Initiative' },
  { title: 'Published research paper', context: 'Real-time computer vision, YOLOv5' },
];

export const CERTIFICATIONS: { title: string; issuer: string }[] = [
  { title: 'Machine Learning Specialization', issuer: 'Stanford Online · Andrew Ng' },
  { title: 'Deep Learning Specialization', issuer: 'DeepLearning.AI · Andrew Ng' },
  { title: 'Generative AI track', issuer: 'DEPI' },
  { title: 'IBM Data Science track', issuer: 'DEPI' },
  { title: 'Artificial Intelligence course', issuer: 'Huawei ICT Academy' },
];

/* ------------------------------------------------------------- the journey */

export interface Concept {
  en: string;
  ar: string;
}

/** Product concepts from bilingual e-commerce data, used by the data and embeddings scenes. */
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

/** Words as they arrive in raw data, in scene order (see TOKEN_PLACES in scenes.ts). */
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

export interface Chapter {
  id: string;
  /** Journey stage, which is also the pipeline layer index + 1. */
  stage: number;
  layer: string;
  title: string;
  body: string;
  stats: { value: string; label: string }[];
  caption: string;
}

/** One chapter per network layer; the particles rebuild into each one's scene. */
export const CHAPTERS: Chapter[] = [
  {
    id: 'data',
    stage: 1,
    layer: 'Data',
    title: 'It starts with messy data.',
    body:
      'Arabic and English text, product catalogs, PDFs and images. Real inputs are bilingual and untidy, so that is where every system I build begins.',
    stats: [{ value: 'AR + EN', label: 'bilingual, end to end' }],
    caption: 'fig. 02 — raw product words, as they arrive (illustrative)',
  },
  {
    id: 'embeddings',
    stage: 2,
    layer: 'Embeddings',
    title: 'Meaning, not keywords.',
    body:
      'I moved a client’s product search from TF-IDF to multilingual Gemini embeddings, so “serum” and “\u2068سيروم\u2069” land in the same place. An embedding cache made warm retrains 37× faster.',
    stats: [{ value: '37×', label: 'faster warm retrains' }],
    caption: 'fig. 03 — the same words, grouped by meaning (illustrative)',
  },
  {
    id: 'models',
    stage: 3,
    layer: 'Models',
    title: 'The right model for each job.',
    body:
      'Claude, GPT and Gemini for language, recommenders for ranking, and vision for SeaZera, my graduation project: YOLO finds the fish, ResNet50 names the disease, U-Net outlines the infected tissue.',
    stats: [
      { value: '93.6%', label: 'mAP@0.5 detection' },
      { value: '0.858', label: 'Dice score' },
    ],
    caption: 'fig. 04 — SeaZera: detection box and U-Net lesion mask (illustrative)',
  },
  {
    id: 'evaluation',
    stage: 4,
    layer: 'Evaluation',
    title: 'Measured before it ships.',
    body:
      'On LLM Council, a 25-question benchmark showed one chairman model matches the whole council at 3.6–4.1× lower cost. On the recommender, tests grew from 479 to about 2,000 at 95% coverage.',
    stats: [
      { value: '4.1×', label: 'lower LLM cost, same quality' },
      { value: '~2,000', label: 'automated tests' },
    ],
    caption: 'fig. 05 — before and after, drawn to scale',
  },
  {
    id: 'production',
    stage: 5,
    layer: 'Production',
    title: 'Then it ships.',
    body:
      'I co-led splitting a client’s recommendation engine into separate inference and training services: FastAPI and gRPC in Docker, an MLflow model registry and signed model artifacts.',
    stats: [
      { value: 'Up to 50×', label: 'faster p50 · 230 → 4.6 ms' },
      { value: '214', label: 'requests per second' },
    ],
    caption: 'fig. 06 — requests in, answers out',
  },
];

export const OUTRO = {
  title: 'That’s the loop.',
  body:
    'Data in, measured answers out. I do it as an AI engineer at Adwat in Cairo, and before that I taught 400+ students to build models of their own.',
};

export interface PipelineLayer {
  name: string;
  detail: string;
  nodes: number;
  color: [number, number, number];
}

/**
 * The hero network: how I build, as a neural network whose layers are the
 * stages of a real pipeline. Signals flow left to right.
 */
export const PIPELINE_LAYERS: PipelineLayer[] = [
  {
    name: 'Data',
    detail: 'PDFs, product catalogs, images, Arabic and English text',
    nodes: 4,
    color: [0.56, 0.68, 0.86],
  },
  {
    name: 'Embeddings',
    detail: 'Multilingual Gemini and Sentence-Transformer vectors, semantic search',
    nodes: 6,
    color: [0.56, 0.8, 0.64],
  },
  {
    name: 'Models',
    detail: 'Claude, GPT and Gemini, recommenders, YOLO, ResNet50, U-Net',
    nodes: 6,
    color: [0.94, 0.91, 0.85],
  },
  {
    name: 'Evaluation',
    detail: 'Baselines, Arabic LLM benchmarks, ~2,000 tests, quality vs. cost',
    nodes: 4,
    color: [0.97, 0.79, 0.5],
  },
  {
    name: 'Production',
    detail: 'FastAPI and gRPC services in Docker — 4.6 ms p50, 214 req/s',
    nodes: 2,
    color: [1, 0.46, 0.22],
  },
];
