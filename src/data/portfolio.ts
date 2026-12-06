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
        metric: { value: '50×', label: 'faster p50 serving' },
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
