export type ChapterId = 'hero' | 'systems' | 'lab' | 'track' | 'contact';

export type SimulatorId =
  | 'adwat-gateway'
  | 'llm-council'
  | 'ai-fitout'
  | 'gocare-suite';

export type LabCategory =
  | 'All'
  | 'AI & Agents'
  | 'Computer Vision'
  | 'Full-Stack';

export interface ChapterItem {
  id: ChapterId;
  code: string;
  label: string;
}

export interface MetricItem {
  id: string;
  value: string;
  numericTarget?: number;
  prefix?: string;
  suffix?: string;
  label: string;
  detail: string;
}

export interface SystemMetric {
  label: string;
  value: string;
}

export interface SystemDossier {
  problem: string;
  architecture: string;
  decisions: string[];
  outcomes: string[];
}

export interface FeaturedSystem {
  id: string;
  index: string;
  simulatorId: SimulatorId;
  title: string;
  subtitle: string;
  organization: string;
  role: string;
  period: string;
  visibility: 'private';
  badge: string;
  repoUrl?: undefined;
  summary: string;
  highlights: string[];
  stack: string[];
  metrics: SystemMetric[];
  dossier: SystemDossier;
}

export interface LabProject {
  id: string;
  title: string;
  category: Exclude<LabCategory, 'All'>;
  visibility: 'public' | 'private';
  badge: string;
  featuredCv?: boolean;
  organization?: string;
  repoUrl?: string;
  liveUrl?: string;
  publicationNote?: string;
  summary: string;
  highlights: string[];
  stack: string[];
  metrics?: SystemMetric[];
}

export interface TimelineItem {
  id: string;
  period: string;
  role: string;
  organization: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface EducationInfo {
  degree: string;
  faculty: string;
  institution: string;
  graduationYear: string;
  focus: string;
}

export interface HonorItem {
  id: string;
  title: string;
  issuer: string;
  detail: string;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  focus: string;
}

export interface AdwatScenario {
  id: 'chat-workspace' | 'gocare-probe' | 'security-audit';
  label: string;
  endpoint: string;
  method: 'POST' | 'GET';
  statusCode: number;
  latencyMs: number;
  costUsd: number;
  activePath: string[];
  activeNodes: string[];
  summary: string;
  auditLog: string;
}

export interface CouncilSeat {
  seatId: 'Seat A' | 'Seat B' | 'Seat C';
  roleLabel: string;
  stance: 'SUPPORT' | 'CONDITIONAL' | 'OPPOSE';
  tokens: number;
  costUsd: number;
  latencyMs: number;
  position: string;
  critiqueTarget: 'Seat A' | 'Seat B' | 'Seat C';
  critiqueNote: string;
}

export interface CouncilPromptPreset {
  id: string;
  tabLabel: string;
  title: string;
  prompt: string;
  seats: CouncilSeat[];
  devilsAdvocate: {
    label: string;
    riskScore: string;
    objection: string;
  };
  chairman: {
    consensus: string;
    disagreements: string;
    actionItems: string[];
    totalCostUsd: number;
    totalLatencyMs: number;
  };
}

export interface FitOutStagePreset {
  stage: 0 | 1 | 2 | 3;
  code: string;
  label: string;
  headline: string;
  description: string;
  briefText: string;
  jsonSpec: string;
  ifcSchedule: Array<{
    ifcClass: string;
    element: string;
    qty: string;
    tolerance: string;
  }>;
  accuracyChecks: Array<{
    check: string;
    status: 'PASS';
    value: string;
  }>;
  accuracyScore: string;
}

export interface GoCareCompetitorPrice {
  merchant: string;
  priceSar: number;
  stockStatus: 'In Stock' | 'Low Stock';
  deduped: boolean;
}

export interface GoCareRecommendationItem {
  title: string;
  strategy: 'Cross-Sell' | 'Upsell' | 'Bundle';
  priceSar: number;
  score: number;
}

export interface GoCareCatalogItem {
  id: string;
  nameEn: string;
  nameAr: string;
  category: string;
  priceSar: number;
  recommendations: {
    en: GoCareRecommendationItem[];
    ar: GoCareRecommendationItem[];
  };
}

export interface SeazeraClassScore {
  label: string;
  confidence: number;
  severity: 'critical' | 'moderate' | 'healthy';
}

export interface SeazeraModelPreset {
  id: 'unet' | 'yolov8m-seg';
  label: string;
  framework: string;
  dice: number;
  iou: number;
  inferenceMs: number;
  lesionAreaPct: number;
  contourSummary: string;
  polygons: string[];
}

export const PROFILE = {
  name: 'Abdullah Hussien',
  monogram: 'AH',
  role: 'AI Systems & Full-Stack Engineer',
  organization: 'Adwat Information Technology',
  period: 'Jun 2026 – Present',
  location: 'Egypt',
  availability: 'OPEN TO IMPACT',
  email: 'abdullahhussien200377@gmail.com',
  githubUrl: 'https://github.com/Abdullah-dev2',
  linkedinUrl: 'https://www.linkedin.com/in/abdullah-hussein-0a7334258/',
  domain: 'abdullahhussien.me',
  siteUrl: 'https://abdullahhussien.me',
  resumePath: '/resume.pdf',
  heroHeadlinePrefix: 'Engineering',
  heroHeadlineAccent: 'production',
  heroHeadlineSuffix: 'AI systems.',
  heroSubheadline:
    'I architect multi-agent reasoning pipelines, sub-200ms inference backends, and resilient full-stack platforms — from async FastAPI gateways and Blender BIM engines to PyTorch computer vision.',
} as const;

export const CHAPTERS: ChapterItem[] = [
  { id: 'hero', code: '01', label: 'HERO' },
  { id: 'systems', code: '02', label: 'SYSTEMS' },
  { id: 'lab', code: '03', label: 'LAB' },
  { id: 'track', code: '04', label: 'TRACK' },
  { id: 'contact', code: '05', label: 'CONTACT' },
];

export const METRICS: MetricItem[] = [
  {
    id: 'commits',
    value: '450+',
    numericTarget: 450,
    suffix: '+',
    label: 'Commits Shipped',
    detail: 'Production engineering across 2025–2026 repositories',
  },
  {
    id: 'systems',
    value: '9+',
    numericTarget: 9,
    suffix: '+',
    label: 'Production AI & Full-Stack Systems',
    detail: 'Gateways, multi-agent councils, BIM pipelines & CV suites',
  },
  {
    id: 'latency',
    value: '<200ms',
    prefix: '<',
    numericTarget: 200,
    suffix: 'ms',
    label: 'Recommendation API p95',
    detail: 'GoCare bilingual EN/AR ranking service in production',
  },
  {
    id: 'honors',
    value: 'Top 10',
    label: 'IBM DEPI Egypt · B.Sc. AI',
    detail: 'Faculty of Artificial Intelligence, Kafr El-Sheikh University',
  },
];

export const TECH_MARQUEE: string[] = [
  'FASTAPI',
  'LANGGRAPH',
  'PYTORCH',
  'REACT 19',
  'POSTGRESQL',
  'DOCKER',
  'THREE.JS',
  'CHROMADB',
  'PINECONE',
  'BLENDER BPY',
  'TAILWIND V4',
  'LANGSMITH',
];

export const FEATURED_SYSTEMS: FeaturedSystem[] = [
  {
    id: 'adwat-ai-platform',
    index: '01',
    simulatorId: 'adwat-gateway',
    title: 'Adwat AI Platform',
    subtitle: 'Unified Enterprise AI Gateway & Multi-Product Workspace',
    organization: 'Adwat Information Technology',
    role: 'AI Systems & Full-Stack Engineer',
    period: '2026',
    visibility: 'private',
    badge: 'Private Production System',
    summary:
      'Unified multi-product AI workspace and async gateway handling authentication, real USD provider-cost credit metering, external service health probing, and bilingual EN/AR editorial delivery.',
    highlights: [
      'Unified ChatGPT-style conversation history spanning multiple internal AI products via one async FastAPI gateway',
      'Exact USD provider-cost credit metering ledger backed by PostgreSQL 16 and Redis caching',
      'External service onboarding and automated /v1.5b/health prober for downstream suites like GoCare',
      'Bilingual EN/AR editorial frontend in React 19, TanStack Router/Query, and Tailwind CSS v4',
      'Nginx forwarded-IP trust, strict CSP headers, refresh-token revocation, encrypted backups, and E2E test coverage',
    ],
    stack: [
      'FastAPI',
      'React 19',
      'TanStack',
      'Tailwind v4',
      'PostgreSQL 16',
      'Redis',
      'Nginx',
      'Docker',
    ],
    metrics: [
      { label: 'Billing Precision', value: 'Exact USD Ledger' },
      { label: 'Hardening', value: 'Strict CSP + Token Revocation' },
      { label: 'Localization', value: 'Bilingual EN / AR' },
    ],
    dossier: {
      problem:
        'Multiple internal AI products operated with fragmented sessions, inconsistent token accounting, and ad-hoc auth boundaries that prevented unified enterprise governance.',
      architecture:
        'Nginx edge proxy enforcing strict CSP and forwarded-IP trust routes into an async FastAPI gateway backed by PostgreSQL 16 for relational credit ledgers, Redis for session/rate state, and an external health prober polling registered microservices.',
      decisions: [
        'Moved billing from approximate token buckets to exact provider-cost USD credit metering per model invocation.',
        'Enforced refresh-token revocation lists and strict Nginx forwarded-IP trust before exposing multi-product workspaces.',
        'Automated encrypted PostgreSQL backup pipelines and end-to-end gateway verification tests before release.',
      ],
      outcomes: [
        'Consolidated multi-product AI workspaces behind a single resilient gateway and bilingual EN/AR interface.',
        'Eliminated silent downstream outages through continuous external service onboarding and health probing.',
      ],
    },
  },
  {
    id: 'llm-council',
    index: '02',
    simulatorId: 'llm-council',
    title: 'Multi-Model & Persona LLM Council',
    subtitle: 'Multi-Agent Deliberation & Anonymous Cross-Review System',
    organization: 'Adwat Information Technology',
    role: 'AI Systems Architect',
    period: '2026',
    visibility: 'private',
    badge: 'Private Production System',
    summary:
      'Structured three-stage deliberation system where heterogeneous models and company personas review whole PDFs independently, cross-critique anonymously, face a Devil’s Advocate, and yield a Chairman synthesis.',
    highlights: [
      'Company-persona meetings and multi-model judging operating across complete executive PDF documents',
      'Anonymous peer cross-review eliminating model-identity bias during Stage 2 critique',
      'Dedicated Devil’s Advocate role guaranteeing at least one explicit counter-risk objection before verdict',
      'Per-stage and per-model LangSmith run tracing with automatic provider fallback tracking and prompt caching',
      'Hardened non-root Docker CI pipeline and disciplined 110 kB frontend bundle budget',
    ],
    stack: [
      'LangGraph',
      'LangSmith',
      'FastAPI',
      'Prompt Caching',
      'React',
      'Docker CI',
    ],
    metrics: [
      { label: 'Deliberation Flow', value: '3-Stage Consensus' },
      { label: 'Frontend Budget', value: '110 kB Gzipped' },
      { label: 'Observability', value: 'Per-Stage LangSmith' },
    ],
    dossier: {
      problem:
        'Single-shot LLM summaries on high-stakes strategy PDFs suffer from sycophancy, blind spots, and unchallenged hallucinations without adversarial review.',
      architecture:
        'Three-stage graph orchestrator: Stage 1 fans out parallel independent assessments over cached PDF context; Stage 2 strips model identifiers for anonymous cross-review alongside a forced Devil’s Advocate pass; Stage 3 synthesizes consensus, disagreements, and action items via a Neutral Chairman.',
      decisions: [
        'Anonymized model responses during Stage 2 peer critique so seats evaluate arguments rather than brand priors.',
        'Added prompt caching across large PDF context windows and instrumented every fallback in LangSmith.',
        'Constrained the executive UI to a strict 110 kB bundle budget and non-root Docker container builds in CI.',
      ],
      outcomes: [
        'Surfaced concrete operational risks in executive briefings before decisions reached leadership.',
        'Delivered deterministic cost and latency attribution per council stage and model seat.',
      ],
    },
  },
  {
    id: 'ai-fitout-pipeline',
    index: '03',
    simulatorId: 'ai-fitout',
    title: 'AI Fit-Out Pipeline',
    subtitle: 'Generative Architecture Spec to 3D Blender & IFC BIM Engine',
    organization: 'Adwat Information Technology',
    role: 'AI & Computational Geometry Engineer',
    period: '2026',
    visibility: 'private',
    badge: 'Private Production System',
    summary:
      'End-to-end generative architecture pipeline transforming natural-language interior briefs into validated JSON spatial specs, procedural Blender (.blend) scenes, multi-angle renders, and IFC4 BIM schedules.',
    highlights: [
      'Brief-to-JSON structured architectural specification compiler enforcing dimensional and furniture constraints',
      'Procedural Blender (bpy) builder generating parameterized .blend 3D rooms and multi-angle orthographic/perspective renders',
      'Native IFC4 BIM export producing floor plans, elevations, and structured quantity takeoff schedules',
      'Automated spatial accuracy validator verifying wall clearances, fixture counts, and spec fidelity',
      'Automated CI/CD geometry and schema regression test suite',
    ],
    stack: [
      'Python',
      'Blender bpy',
      'IfcOpenShell (IFC4)',
      'Structured LLM',
      'Three.js',
      'CI/CD',
    ],
    metrics: [
      { label: 'BIM Standard', value: 'IFC4 Native' },
      { label: 'Spec Fidelity', value: '100% Automated Audit' },
      { label: '3D Artifact', value: '.blend + Multi-Angle' },
    ],
    dossier: {
      problem:
        'Translating client fit-out briefs into 3D interior models and BIM quantity takeoffs required days of manual drafting and frequently drifted from stated room dimensions.',
      architecture:
        'Four-stage compiler: natural-language brief -> schema-validated JSON spatial spec -> headless Blender (bpy) procedural mesh assembly and camera rig -> IfcOpenShell IFC4 export + automated bounding-box accuracy audit.',
      decisions: [
        'Separated spatial intent (validated JSON spec) from Blender bpy geometry generation so tolerances can be unit-tested before rendering.',
        'Automated multi-angle camera rigs and IFC4 quantity schedule extraction inside the same deterministic pipeline.',
        'Built an automated spec-accuracy verifier comparing generated 3D bounding volumes against requested dimensions.',
      ],
      outcomes: [
        'Compressed early architectural concept-to-BIM iteration from manual drafting cycles to automated pipeline runs.',
        'Guaranteed traceable furniture counts and clearance tolerances across every exported IFC4 schedule.',
      ],
    },
  },
  {
    id: 'gocare-ai-suite',
    index: '04',
    simulatorId: 'gocare-suite',
    title: 'GoCare AI Suite',
    subtitle: 'Beauty E-Commerce LangGraph Agents & Sub-200ms Recommender',
    organization: 'Adwat Information Technology',
    role: 'Applied ML & Backend Engineer',
    period: '2026',
    visibility: 'private',
    badge: 'Private Production System',
    summary:
      'Production AI commerce suite combining structured salon aftercare guidance, concurrent Saudi beauty market pricing intelligence, and a bilingual EN/AR sub-200ms cross-sell/upsell recommendation service.',
    highlights: [
      'Single-call few-shot Salon Aftercare engine with strict schema contract post-processing',
      'Concurrent Saudi beauty pricing agent extracting live Serper results with deduplicated SAR competitor matrices',
      'CSV-sourced training CLI pipelines for Cross-Sell, Upsell, and Bundle rankers with offline Hit Rate & NDCG evaluators',
      'Snapshot pricing synchronization and bilingual EN/AR model routing in production FastAPI',
      'Sub-200ms p95 recommendation serving verified under production load and external gateway health checks',
    ],
    stack: [
      'FastAPI',
      'LangGraph',
      'Python ML',
      'Serper API',
      'Pandas / NumPy',
      'Docker',
    ],
    metrics: [
      { label: 'Recommender p95', value: '<200ms' },
      { label: 'Language Models', value: 'Bilingual EN / AR' },
      { label: 'Market Currency', value: 'Live SAR Matrix' },
    ],
    dossier: {
      problem:
        'E-commerce beauty shoppers needed instant Arabic/English product pairing and safe salon aftercare guidance, while merchandisers lacked real-time Saudi competitor SAR benchmarks.',
      architecture:
        'Dual-plane Python/FastAPI suite: (1) an agent plane running structured single-call aftercare contracts and concurrent Serper-backed Saudi pricing extraction with deduplication; (2) a low-latency recommendation plane trained via CSV CLI pipelines and evaluated offline on Hit Rate and NDCG.',
      decisions: [
        'Replaced multi-hop agent loops in salon aftercare with a deterministic single structured LLM call + contract validator to slash latency.',
        'Built offline Hit Rate and NDCG evaluation CLIs plus snapshot pricing tables before deploying bilingual EN/AR models.',
        'Exposed /v1.5b/health telemetry so the Adwat AI Gateway monitors GoCare readiness continuously.',
      ],
      outcomes: [
        'Delivered Cross-Sell, Upsell, and Bundle recommendations under 200ms p95 across English and Arabic storefronts.',
        'Automated Saudi competitor price discovery and deduplication into actionable SAR recommendations.',
      ],
    },
  },
];

export const LAB_PROJECTS: LabProject[] = [
  {
    id: 'seazera',
    title: 'Seazera — Aquaculture Disease Vision',
    category: 'Computer Vision',
    visibility: 'private',
    badge: 'Private Production System',
    featuredCv: true,
    organization: 'Seazera',
    summary:
      'Dual-stage deep learning diagnostics platform for Nile tilapia aquaculture: ResNet50 6-class pathology classification paired with pixel-level U-Net and YOLOv8m-seg Streptococcus lesion segmentation.',
    highlights: [
      'ResNet50 (PyTorch) 6-class tilapia disease classifier trained on curated clinical aquaculture imagery',
      'Pixel-level Streptococcus lesion segmentation benchmarking TensorFlow/Keras U-Net against YOLOv8m-seg',
      'Deployment-ready inference diagnostics exposing Dice, IoU, lesion surface area ratio, and class confidence',
    ],
    stack: ['PyTorch', 'ResNet50', 'TensorFlow/Keras', 'U-Net', 'YOLOv8m-seg', 'OpenCV'],
    metrics: [
      { label: 'Classes', value: '6 Pathology States' },
      { label: 'Seg Models', value: 'U-Net & YOLOv8m-seg' },
    ],
  },
  {
    id: 'anibot',
    title: 'AniBot — AI Anime Recommendation Agent',
    category: 'AI & Agents',
    visibility: 'public',
    badge: 'Public Open Source + Live Space',
    repoUrl: 'https://github.com/Abdullah-dev2/Anime-Recommendation-System',
    liveUrl: 'https://huggingface.co/spaces/Orsted0/Anime-recommender',
    summary:
      'Conversational anime discovery agent built on a 3-node LangGraph workflow integrating OpenRouter LLMs, live Jikan API metadata, FastAPI backend, React/Tailwind UI, and Docker deployment.',
    highlights: [
      '3-node LangGraph state machine handling intent parsing, Jikan API retrieval, and personalized ranking',
      'Live deployed on Hugging Face Spaces with containerized FastAPI + React/Tailwind interface',
    ],
    stack: ['LangGraph', 'FastAPI', 'OpenRouter', 'Jikan API', 'React', 'Docker'],
  },
  {
    id: 'medical-chatbot',
    title: 'Medical RAG Chatbot',
    category: 'AI & Agents',
    visibility: 'public',
    badge: 'Public Open Source',
    repoUrl: 'https://github.com/Abdullah-dev2/Medical-Chatbot',
    summary:
      'Retrieval-augmented medical Q&A assistant indexing clinical literature with Sentence-Transformers into Pinecone Vector DB, orchestrated via LangChain, AI21 Labs, Flask, and Docker.',
    highlights: [
      'Dense medical passage retrieval via Sentence-Transformers embeddings and Pinecone vector indexing',
      'Grounded LangChain RAG pipeline served behind Flask and packaged for reproducible Docker runs',
    ],
    stack: ['LangChain', 'Pinecone', 'Sentence-Transformers', 'AI21 Labs', 'Flask', 'Docker'],
  },
  {
    id: 'neo-arabic-llm',
    title: 'NEO — Arabic & Saudi Dialect LLM Evaluation',
    category: 'AI & Agents',
    visibility: 'private',
    badge: 'Private Production System',
    organization: 'Adwat Information Technology',
    summary:
      'Streamlined Arabic and Saudi dialect LLM evaluation harness built on PyTorch and lm-evaluation-harness, integrating Absher benchmark suites and PEFT adapter pipelines.',
    highlights: [
      'Custom Absher benchmark integration inside lm-evaluation-harness for Saudi dialect accuracy',
      'Modular PyTorch PEFT adapter training and evaluation workflow',
    ],
    stack: ['PyTorch', 'lm-evaluation-harness', 'PEFT', 'Arabic NLP'],
  },
  {
    id: 'wizlly-agent',
    title: 'Wizlly — Brand & Sonic Identity Multi-Agent',
    category: 'AI & Agents',
    visibility: 'private',
    badge: 'Private Production System',
    organization: 'Adwat Information Technology',
    summary:
      'Multi-agent creative orchestration backend extracting cultural brand attributes and compiling structured 5-stem sonic logo specifications via FastAPI, LangGraph, and DeepSeek.',
    highlights: [
      'Cultural brand extraction graph translating positioning briefs into structured musical parameters',
      'Deterministic 5-stem sonic logo JSON schema driving downstream audio synthesis pipelines',
    ],
    stack: ['FastAPI', 'LangGraph', 'DeepSeek', 'Structured Output'],
  },
  {
    id: 'nayara-abaya',
    title: 'Nayara Abaya — Multi-Region DTC E-Commerce',
    category: 'Full-Stack',
    visibility: 'private',
    badge: 'Private Production System',
    organization: 'Adwat Information Technology',
    summary:
      'Production multi-region direct-to-consumer storefront and CMS engineered with full-stack TypeScript, PostgreSQL, Redis, Docker, and hardened Content Security Policy controls.',
    highlights: [
      'Multi-region catalog, currency, and custom CMS workflows backed by PostgreSQL and Redis',
      'Strict CSP hardening and containerized production deployment architecture',
    ],
    stack: ['TypeScript', 'PostgreSQL', 'Redis', 'Docker', 'CMS', 'CSP'],
  },
  {
    id: 'yolo-gesture',
    title: 'Hand Gesture Recognition (YOLO)',
    category: 'Computer Vision',
    visibility: 'public',
    badge: 'Published Study + Public Repo',
    repoUrl: 'https://github.com/Abdullah-dev2/YOLO_MODEL',
    publicationNote: 'Published Study · 95% Recognition Accuracy',
    summary:
      'Real-time computer vision hand gesture detection and classification model built on YOLO, achieving 95% recognition accuracy in published evaluation benchmarks.',
    highlights: [
      'Real-time bounding-box gesture classification pipeline tuned for low-latency inference',
      'Documented 95% gesture recognition accuracy with open-source weights and training notebooks',
    ],
    stack: ['YOLO', 'PyTorch', 'OpenCV', 'Computer Vision'],
  },
];

export const SIMULATOR_DATA = {
  adwatGateway: {
    scenarios: [
      {
        id: 'chat-workspace',
        label: 'Chat Workspace',
        endpoint: '/v1/workspace/chat/stream',
        method: 'POST',
        statusCode: 200,
        latencyMs: 148,
        costUsd: 0.0042,
        activePath: ['client-nginx', 'nginx-gateway', 'gateway-pg', 'gateway-redis', 'gateway-meter'],
        activeNodes: ['client', 'nginx', 'gateway', 'postgres', 'redis', 'meter'],
        summary:
          'Streams unified multi-product workspace turn, persists thread to PostgreSQL 16, caches session state in Redis, and commits exact USD provider cost.',
        auditLog:
          '[200 OK] POST /v1/workspace/chat/stream · user_id=usr_94a · forwarded-IP verified · cost=$0.0042 committed to USD credit ledger',
      },
      {
        id: 'gocare-probe',
        label: 'GoCare External Probe',
        endpoint: '/v1.5b/health',
        method: 'GET',
        statusCode: 200,
        latencyMs: 34,
        costUsd: 0.0,
        activePath: ['client-nginx', 'nginx-gateway', 'gateway-gocare'],
        activeNodes: ['client', 'nginx', 'gateway', 'gocare'],
        summary:
          'Dispatches authenticated external service probe from the Adwat gateway to GoCare /v1.5b/health to verify EN/AR recommendation models and SAR pricing workers.',
        auditLog:
          '[200 OK] GET /v1.5b/health · target=gocare-suite · p95=142ms · EN/AR models=READY · zero provider token charge ($0.0000)',
      },
      {
        id: 'security-audit',
        label: 'Admin Security Audit',
        endpoint: '/v1/admin/security/audit',
        method: 'POST',
        statusCode: 200,
        latencyMs: 62,
        costUsd: 0.0008,
        activePath: ['client-nginx', 'nginx-gateway', 'gateway-pg', 'gateway-redis', 'gateway-meter'],
        activeNodes: ['client', 'nginx', 'gateway', 'postgres', 'redis', 'meter'],
        summary:
          'Verifies Nginx forwarded-IP trust chain, strict CSP policy headers, active refresh-token revocation list in Redis, and encrypted PostgreSQL backup snapshot.',
        auditLog:
          '[200 OK] POST /v1/admin/security/audit · strict CSP enforced · Nginx forwarded-IP trust=OK · 3 stale refresh tokens revoked · encrypted backup verified',
      },
    ] satisfies AdwatScenario[],
  },
  llmCouncil: {
    prompts: [
      {
        id: 'arabic-rag-vs-peft',
        tabLabel: 'Prompt 1 · RAG vs Dialect PEFT',
        title: 'Prompt 1: Enterprise Saudi Compliance Copilot Architecture',
        prompt:
          'Evaluate a 64-page regulatory PDF: should Adwat deploy hybrid Arabic RAG with prompt caching or fine-tune a Saudi dialect PEFT adapter for Q3 production?',
        seats: [
          {
            seatId: 'Seat A',
            roleLabel: 'Systems Architect Persona',
            stance: 'SUPPORT',
            tokens: 1840,
            costUsd: 0.0031,
            latencyMs: 1120,
            position:
              'Hybrid Arabic RAG with prompt caching preserves exact citation traceability across regulatory revisions without re-training cycles.',
            critiqueTarget: 'Seat B',
            critiqueNote:
              'Seat B underestimates citation drift when legal clauses change mid-quarter.',
          },
          {
            seatId: 'Seat B',
            roleLabel: 'Applied NLP Persona',
            stance: 'CONDITIONAL',
            tokens: 2090,
            costUsd: 0.0038,
            latencyMs: 1290,
            position:
              'Base RAG handles MSA policy text, but Saudi dialect query rewriting needs a lightweight PEFT reranker to avoid recall collapse.',
            critiqueTarget: 'Seat C',
            critiqueNote:
              'Seat C overlooks colloquial phrasing in field-agent voice transcripts.',
          },
          {
            seatId: 'Seat C',
            roleLabel: 'FinOps & Risk Persona',
            stance: 'OPPOSE',
            tokens: 1620,
            costUsd: 0.0024,
            latencyMs: 980,
            position:
              'Full generative PEFT hosting breaks Q3 GPU budget; keep frozen foundation weights with deterministic prompt-cached retrieval.',
            critiqueTarget: 'Seat A',
            critiqueNote:
              'Seat A assumes zero cache invalidation overhead across multi-tenant PDFs.',
          },
        ],
        devilsAdvocate: {
          label: "Devil's Advocate Objection",
          riskScore: 'HIGH UNRESOLVED RISK',
          objection:
            'None of the three seats bounded worst-case retrieval failure when bilingual EN/AR tables span split PDF pages — silent table truncation will pass schema checks while dropping numeric thresholds.',
        },
        chairman: {
          consensus:
            'Ship prompt-cached hybrid RAG first using frozen foundation models so regulatory citations stay deterministic and GPU spend remains bounded.',
          disagreements:
            'Seat B advocates a lightweight Saudi dialect query-rewrite adapter immediately; Seat C blocks custom adapter hosting until query telemetry justifies the footprint.',
          actionItems: [
            'Implement layout-aware PDF table chunking with bilingual span verification before Q3 pilot.',
            'Instrument LangSmith fallback traces and dialect recall metrics on anonymized queries.',
            'Re-evaluate lightweight PEFT query reranker only if dialect recall drops below 92%.',
          ],
          totalCostUsd: 0.0129,
          totalLatencyMs: 3420,
        },
      },
      {
        id: 'gateway-failover-cache',
        tabLabel: 'Prompt 2 · Multi-Provider Failover',
        title: 'Prompt 2: Gateway Failover & Prompt Cache Policy',
        prompt:
          'Review our 42-page SLA incident postmortem: how should the Adwat gateway balance automated provider fallback with exact USD credit metering?',
        seats: [
          {
            seatId: 'Seat A',
            roleLabel: 'Platform Reliability Persona',
            stance: 'SUPPORT',
            tokens: 1710,
            costUsd: 0.0028,
            latencyMs: 1040,
            position:
              'Enable sub-second circuit breakers across primary and secondary providers while keeping strict idempotency keys on credit debits.',
            critiqueTarget: 'Seat C',
            critiqueNote:
              'Seat C’s manual failover gate violates our 99.9% workspace uptime target.',
          },
          {
            seatId: 'Seat B',
            roleLabel: 'Ledger & Billing Persona',
            stance: 'CONDITIONAL',
            tokens: 1920,
            costUsd: 0.0033,
            latencyMs: 1180,
            position:
              'Allow automatic fallback only across price-equivalent tiers so enterprise workspaces never absorb silent 4x token cost spikes.',
            critiqueTarget: 'Seat A',
            critiqueNote:
              'Seat A did not cap fallback cost variance per tenant ledger.',
          },
          {
            seatId: 'Seat C',
            roleLabel: 'Security Governance Persona',
            stance: 'OPPOSE',
            tokens: 1550,
            costUsd: 0.0022,
            latencyMs: 910,
            position:
              'Block cross-region provider fallback for regulated tenants unless explicit data-residency flags match the workspace contract.',
            critiqueTarget: 'Seat B',
            critiqueNote:
              'Seat B optimizes price parity without checking tenant residency bounds.',
          },
        ],
        devilsAdvocate: {
          label: "Devil's Advocate Objection",
          riskScore: 'CONCURRENCY EDGE CASE',
          objection:
            'If a primary stream times out after partial token generation and falls back to a secondary provider, naive post-hoc billing double-charges the client ledger unless pre-commit reservations are rolled back.',
        },
        chairman: {
          consensus:
            'Deploy automatic circuit-breaker failover constrained by tenant data-residency policy and two-phase credit ledger reservation.',
          disagreements:
            'Seat A prioritizes unconditional availability while Seat B and Seat C enforce strict cost-tier and regional residency ceilings.',
          actionItems: [
            'Wrap streaming invocations in two-phase Redis reservation + PostgreSQL commit transactions.',
            'Attach explicit residency & max-multiplier tags to every tenant fallback policy.',
            'Emit LangSmith fallback span alerts whenever secondary routes exceed 2% of traffic.',
          ],
          totalCostUsd: 0.0114,
          totalLatencyMs: 3110,
        },
      },
    ] satisfies CouncilPromptPreset[],
  },
  aiFitOut: {
    stages: [
      {
        stage: 0,
        code: '01',
        label: '01 Brief',
        headline: 'Architectural Client Brief',
        description:
          'Natural-language interior requirement captured before structured compilation.',
        briefText:
          'Design Executive Boardroom M01 (6.4m x 4.8m x 3.1m ceiling): walnut conference table for 8 seats, acoustic slatted timber north wall, frameless glass corridor partition, and recessed 3000K linear ceiling luminaire.',
        jsonSpec: `{
  "room_id": "meeting_room_m01",
  "status": "pending_compile"
}`,
        ifcSchedule: [
          { ifcClass: 'IfcSpace', element: 'meeting_room_m01 envelope', qty: '30.72 m²', tolerance: 'Target brief' },
        ],
        accuracyChecks: [
          { check: 'Brief dimensional constraints parsed', status: 'PASS', value: '6400 x 4800 x 3100 mm' },
        ],
        accuracyScore: '98.4%',
      },
      {
        stage: 1,
        code: '02',
        label: '02 AI Spec JSON',
        headline: 'Validated Spatial JSON Spec',
        description:
          'Structured LLM compiler emits deterministic millimeter coordinates, clearances, and material anchors.',
        briefText:
          'Compiled JSON enforces minimum 1100mm perimeter chair clearance and locks luminaire centerline to conference table axis.',
        jsonSpec: `{
  "room_id": "meeting_room_m01",
  "dimensions_mm": { "length": 6400, "width": 4800, "height": 3100 },
  "assemblies": {
    "conference_table": { "width_mm": 3200, "depth_mm": 1250, "finish": "walnut_matte" },
    "ergonomic_seating": { "count": 8, "clearance_mm": 1125 },
    "glass_partition": { "wall": "south", "thickness_mm": 12 },
    "linear_luminaire": { "kelvin": 3000, "length_mm": 2800 }
  }
}`,
        ifcSchedule: [
          { ifcClass: 'IfcSpace', element: 'meeting_room_m01', qty: '30.72 m²', tolerance: '±0 mm' },
          { ifcClass: 'IfcFurniture', element: 'Conference Table 3.2m', qty: '1 ea', tolerance: '1125 mm clear' },
          { ifcClass: 'IfcFurniture', element: 'Ergonomic Task Chair', qty: '8 ea', tolerance: 'Symmetric' },
        ],
        accuracyChecks: [
          { check: 'JSON schema & clearance constraints', status: 'PASS', value: '100% valid' },
          { check: 'Perimeter walkway >= 1100 mm', status: 'PASS', value: '1125 mm' },
        ],
        accuracyScore: '99.2%',
      },
      {
        stage: 2,
        code: '03',
        label: '03 3D .blend / IFC',
        headline: 'Blender bpy + IFC4 BIM Export',
        description:
          'Headless Blender Python builds the lit .blend scene and exports IFC4 floor plans, elevations, and Quantity Schedule.',
        briefText:
          'Generated meeting_room_m01.blend, 4 camera angles, and IFC4 BIM package ready for contractor quantity takeoff.',
        jsonSpec: `{
  "room_id": "meeting_room_m01",
  "artifacts": [
    "meeting_room_m01.blend",
    "meeting_room_m01.ifc (IFC4)",
    "renders/iso_01.png",
    "schedules/quantity_takeoff.json"
  ]
}`,
        ifcSchedule: [
          { ifcClass: 'IfcWallStandardCase', element: 'Acoustic Timber & Drywall', qty: '69.44 m²', tolerance: 'IFC4 Valid' },
          { ifcClass: 'IfcCurtainWall', element: 'Frameless Glass Partition', qty: '19.84 m²', tolerance: '12 mm tempered' },
          { ifcClass: 'IfcFurniture', element: 'Walnut Table + 8 Chairs', qty: '9 pcs', tolerance: 'BIM Tagged' },
          { ifcClass: 'IfcLightFixture', element: 'Recessed 3000K Linear', qty: '2.80 m', tolerance: 'Axis Locked' },
        ],
        accuracyChecks: [
          { check: 'IFC4 schema & Quantity Schedule export', status: 'PASS', value: '4 classes' },
          { check: 'Multi-angle Blender render rig', status: 'PASS', value: '4 cameras' },
        ],
        accuracyScore: '100%',
      },
      {
        stage: 3,
        code: '04',
        label: '04 Accuracy Check',
        headline: 'Automated Spatial Spec Audit',
        description:
          'Geometry verifier checks every exported mesh bounding box and IFC quantity against the compiled specification.',
        briefText:
          'Zero collision intersections detected. All 9 furniture instances, glass partition bounds, and lighting fixtures match specification.',
        jsonSpec: `{
  "room_id": "meeting_room_m01",
  "audit_result": "PASSED",
  "spatial_spec_match": "100%",
  "mesh_collisions": 0,
  "ifc_quantity_delta": 0.0
}`,
        ifcSchedule: [
          { ifcClass: 'IfcSpace', element: 'Envelope Volume Audit', qty: '95.23 m³', tolerance: '0.0% delta' },
          { ifcClass: 'IfcFurniture', element: 'Clearance & Count Audit', qty: '9 / 9', tolerance: '100% match' },
          { ifcClass: 'IfcCurtainWall', element: 'Glazing Area Audit', qty: '19.84 m²', tolerance: '100% match' },
          { ifcClass: 'IfcLightFixture', element: 'Luminaire Alignment', qty: '±0.5 mm', tolerance: 'PASS' },
        ],
        accuracyChecks: [
          { check: 'Spatial bounding-box vs JSON spec', status: 'PASS', value: '100% match' },
          { check: 'Furniture intersection & clearance', status: 'PASS', value: '0 collisions' },
          { check: 'IFC4 Quantity Schedule parity', status: 'PASS', value: '100% verified' },
        ],
        accuracyScore: '100%',
      },
    ] satisfies FitOutStagePreset[],
  },
  goCare: {
    aftercareScenario: {
      treatment: 'Keratin Smoothing + Low-Porosity Scalp Reset',
      query:
        'Client just completed keratin smoothing in Riyadh; can she use a clarifying sulfate shampoo tonight?',
      responseHeadline: 'Wait 72 hours · Sulfate-free cleanser required',
      structuredContract: {
        safeToWashTonight: false,
        waitWindowHours: 72,
        forbiddenIngredients: ['Sodium Lauryl Sulfate', 'Sodium Chloride'],
        recommendedStep:
          'Use pH-balanced amino cleanser after 72h and silk-wrap sleep protection.',
        contractStatus: 'Schema Validated · Single-Call LLM',
      },
    },
    pricingTargetProduct: 'K18 Leave-In Molecular Repair Mask 50ml',
    recommendedPriceSar: 259,
    pricingCompetitors: [
      { merchant: 'Nice One KSA', priceSar: 279, stockStatus: 'In Stock', deduped: true },
      { merchant: 'Faces Saudi', priceSar: 285, stockStatus: 'In Stock', deduped: true },
      { merchant: 'Boutique Care Riyadh', priceSar: 264, stockStatus: 'In Stock', deduped: true },
      { merchant: 'Noon KSA (Duplicate Seller Merged)', priceSar: 264, stockStatus: 'Low Stock', deduped: false },
    ] satisfies GoCareCompetitorPrice[],
    recommenderEval: {
      hitRateAt5: '0.842',
      ndcgAt5: '0.791',
      latencyMs: 142,
    },
    catalogItems: [
      {
        id: 'keratin-serum',
        nameEn: 'Argan Silk Thermal Serum 100ml',
        nameAr: 'سيروم الحرير بالأرغان للحماية الحرارية',
        category: 'Hair Repair',
        priceSar: 145,
        recommendations: {
          en: [
            { title: 'Sulfate-Free Amino Shampoo 300ml', strategy: 'Cross-Sell', priceSar: 118, score: 0.94 },
            { title: 'Molecular Peptide Repair Mask 50ml', strategy: 'Upsell', priceSar: 259, score: 0.91 },
            { title: 'Post-Keratin Thermal Duo Bundle', strategy: 'Bundle', priceSar: 235, score: 0.89 },
          ],
          ar: [
            { title: 'شامبو أميني خالي من السلفات ٣٠٠ مل', strategy: 'Cross-Sell', priceSar: 118, score: 0.94 },
            { title: 'ماسك الببتيد لإصلاح الشعر ٥٠ مل', strategy: 'Upsell', priceSar: 259, score: 0.91 },
            { title: 'مجموعة العناية الحرارية بعد الكيراتين', strategy: 'Bundle', priceSar: 235, score: 0.89 },
          ],
        },
      },
      {
        id: 'niacinamide-ampoule',
        nameEn: 'Barrier Calm Niacinamide 10% Ampoule',
        nameAr: 'أمبول النياسيناميد ١٠٪ لتهدئة البشرة',
        category: 'Derm Skincare',
        priceSar: 132,
        recommendations: {
          en: [
            { title: 'Ceramide Barrier Recovery Cream', strategy: 'Cross-Sell', priceSar: 168, score: 0.96 },
            { title: 'Clinical Peptide Night Elixir', strategy: 'Upsell', priceSar: 240, score: 0.88 },
            { title: 'Riyadh Dry-Climate Hydration Set', strategy: 'Bundle', priceSar: 265, score: 0.86 },
          ],
          ar: [
            { title: 'كريم السيراميد لترميم حاجز البشرة', strategy: 'Cross-Sell', priceSar: 168, score: 0.96 },
            { title: 'إكسير الببتيد الليلي المركز', strategy: 'Upsell', priceSar: 240, score: 0.88 },
            { title: 'مجموعة الترطيب المكثف للبشرة الجافة', strategy: 'Bundle', priceSar: 265, score: 0.86 },
          ],
        },
      },
      {
        id: 'scalp-tonic',
        nameEn: 'Rosemary Follicle Density Tonic',
        nameAr: 'تونيك إكليل الجبل لتكثيف فروة الرأس',
        category: 'Scalp Care',
        priceSar: 112,
        recommendations: {
          en: [
            { title: 'Silicone Scalp Micro-Massager Brush', strategy: 'Cross-Sell', priceSar: 48, score: 0.93 },
            { title: 'Clinical Caffeine Density Ampoules (12x)', strategy: 'Upsell', priceSar: 220, score: 0.87 },
            { title: '90-Day Scalp Renewal Kit', strategy: 'Bundle', priceSar: 289, score: 0.85 },
          ],
          ar: [
            { title: 'فرشاة تدليك فروة الرأس السيليكونية', strategy: 'Cross-Sell', priceSar: 48, score: 0.93 },
            { title: 'أمبولات الكافيين المكثفة (١٢ عبوة)', strategy: 'Upsell', priceSar: 220, score: 0.87 },
            { title: 'طقم تجديد فروة الرأس ٩٠ يوم', strategy: 'Bundle', priceSar: 289, score: 0.85 },
          ],
        },
      },
    ] satisfies GoCareCatalogItem[],
  },
  seazera: {
    classes: [
      { label: 'Streptococcus agalactiae', confidence: 0.942, severity: 'critical' },
      { label: 'Aeromonas Hemorrhage', confidence: 0.031, severity: 'moderate' },
      { label: 'Columnaris Lesion', confidence: 0.014, severity: 'moderate' },
      { label: 'Branchial Gill Necrosis', confidence: 0.007, severity: 'moderate' },
      { label: 'Saprolegnia Fungal', confidence: 0.004, severity: 'moderate' },
      { label: 'Healthy Tilapia', confidence: 0.002, severity: 'healthy' },
    ] satisfies SeazeraClassScore[],
    models: {
      unet: {
        id: 'unet',
        label: 'U-Net (TF/Keras)',
        framework: 'TensorFlow / Keras',
        dice: 0.918,
        iou: 0.849,
        inferenceMs: 38,
        lesionAreaPct: 14.6,
        contourSummary: 'Fine pixel-boundary mask capturing diffuse opercular & ocular lesions',
        polygons: [
          '215,96 244,90 264,110 258,136 228,140 208,120',
          '318,128 352,122 372,146 358,172 324,168 310,148',
          '152,134 172,129 180,145 166,156 148,148',
        ],
      },
      'yolov8m-seg': {
        id: 'yolov8m-seg',
        label: 'YOLOv8m-seg',
        framework: 'Ultralytics PyTorch',
        dice: 0.896,
        iou: 0.812,
        inferenceMs: 14,
        lesionAreaPct: 13.9,
        contourSummary: 'Real-time instance polygon mask optimized for edge pond camera streams',
        polygons: [
          '212,94 248,88 268,112 256,138 222,142 206,118',
          '314,126 356,120 374,149 354,175 320,170 308,145',
        ],
      },
    } satisfies Record<'unet' | 'yolov8m-seg', SeazeraModelPreset>,
  },
} as const;

export const TIMELINE: TimelineItem[] = [
  {
    id: 'adwat',
    period: 'Jun 2026 – Present',
    role: 'AI Systems & Full-Stack Engineer',
    organization: 'Adwat Information Technology',
    location: 'Riyadh / Remote',
    summary:
      'Architecting multi-product AI gateways, multi-agent LLM councils, procedural Blender/IFC BIM pipelines, and high-throughput e-commerce ML systems.',
    highlights: [
      'Adwat AI Platform: async FastAPI gateway, exact USD metering, React 19 + TanStack EN/AR UI, Nginx CSP hardening',
      'Multi-Model LLM Council: 3-stage anonymous peer review, Devil’s Advocate, LangSmith tracing, 110 kB UI budget',
      'AI Fit-Out Pipeline & GoCare AI Suite: Blender bpy + IFC4 export; sub-200ms bilingual recommender',
    ],
  },
  {
    id: 'seazera',
    period: '2025',
    role: 'Computer Vision & Deep Learning Lead',
    organization: 'Seazera',
    location: 'Egypt',
    summary:
      'Led deep learning pathology diagnostics for Nile tilapia aquaculture, uniting multi-class disease classification with pixel-level lesion segmentation.',
    highlights: [
      'Trained ResNet50 (PyTorch) 6-class aquaculture pathology classifier',
      'Evaluated U-Net (TensorFlow/Keras) and YOLOv8m-seg for Streptococcus lesion segmentation',
    ],
  },
  {
    id: 'uneeq',
    period: 'Jun 2025',
    role: 'Data Science Intern',
    organization: 'Uneeq Interns',
    location: 'Remote',
    summary:
      'Applied statistical feature engineering, supervised model calibration, and reproducible evaluation pipelines across real-world datasets.',
    highlights: [
      'Built end-to-end exploratory analysis, cross-validation, and error-diagnostic notebooks',
    ],
  },
  {
    id: 'ischool',
    period: 'Mar 2024 – 2025',
    role: 'Coding Instructor',
    organization: 'iSchool',
    location: 'Egypt',
    summary:
      'Taught Python, algorithmic problem-solving, and foundational AI concepts to student cohorts through hands-on project mentorship.',
    highlights: [
      'Mentored students from core syntax to building structured interactive software projects',
    ],
  },
  {
    id: 'al-mentor',
    period: '2023',
    role: 'AI Workshop Coordinator',
    organization: 'Al-mentor',
    location: 'Egypt',
    summary:
      'Coordinated technical AI learning workshops, curriculum logistics, and peer knowledge-sharing tracks.',
    highlights: [
      'Organized practical AI & data science sessions bridging university fundamentals with industry tooling',
    ],
  },
];

export const EDUCATION: EducationInfo = {
  degree: 'B.Sc. in Artificial Intelligence',
  faculty: 'Faculty of Artificial Intelligence',
  institution: 'Kafr El-Sheikh University',
  graduationYear: '2025',
  focus: 'Machine Learning, Deep Learning, Computer Vision & Intelligent Systems',
};

export const HONORS: HonorItem[] = [
  {
    id: 'ibm-depi',
    title: 'Top 10 in Egypt — IBM Digital Egypt Pioneers (DEPI)',
    issuer: 'IBM · MCIT Egypt',
    detail: 'Ranked among the top 10 participants nationwide in the AI & Data Science track.',
  },
  {
    id: 'mlsa-head',
    title: 'Best Head & Data Science Head',
    issuer: 'Microsoft Learn Student Ambassadors (LSA)',
    detail: 'Led technical data science tracks and recognized as Best Head for community impact.',
  },
  {
    id: 'competitive-prog',
    title: 'ECPC & Code-it Competitor',
    issuer: 'Egyptian Collegiate Programming Contest',
    detail: 'Algorithmic problem solving under timed competitive programming constraints.',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'nvidia-nlp',
    title: 'Transformer-Based Natural Language Processing',
    issuer: 'NVIDIA Deep Learning Institute',
    focus: 'Attention architectures, transformer fine-tuning & NLP inference',
  },
  {
    id: 'stanford-ml',
    title: 'Machine Learning Specialization',
    issuer: 'Stanford Online · Coursera',
    focus: 'Supervised learning, neural networks, recommender systems & RL',
  },
  {
    id: 'iti-ai',
    title: 'Summer Artificial Intelligence Training',
    issuer: 'Information Technology Institute (ITI)',
    focus: 'Applied ML engineering, computer vision & deep learning workflows',
  },
  {
    id: 'datacamp-da',
    title: 'Data Analyst Associate',
    issuer: 'DataCamp',
    focus: 'SQL analytics, statistical reasoning & exploratory visualization',
  },
  {
    id: 'huawei-ai',
    title: 'HCIA-AI Artificial Intelligence Certification',
    issuer: 'Huawei ICT Academy',
    focus: 'Deep learning frameworks, model deployment & AI engineering foundations',
  },
];
