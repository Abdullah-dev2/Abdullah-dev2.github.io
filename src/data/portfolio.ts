export type SectionId = 'hero' | 'work' | 'impact' | 'experience' | 'contact';

export interface NavItem {
  id: SectionId;
  label: string;
}

export interface ProfileData {
  name: string;
  monogram: string;
  role: string;
  location: string;
  availability: string;
  headline: string;
  summary: string;
  email: string;
  githubHandle: string;
  githubUrl: string;
  linkedinUrl: string;
  domain: string;
  resumePath: string;
  portraitWebp: string;
  portraitFallback: string;
  portraitAlt: string;
}

export interface HeroStat {
  value: string;
  label: string;
  detail: string;
}

export interface ProjectOverview {
  context: string;
  challenge: string;
  approach: string[];
  results: string[];
}

export interface PortfolioProject {
  id: 'seazera' | 'hand-gesture' | 'anibot' | 'medical-rag';
  title: string;
  subtitle: string;
  kind: string;
  year: string;
  summary: string;
  keyStats: { label: string; value: string }[];
  stack: string[];
  repoUrl?: string;
  liveUrl?: string;
  overview: ProjectOverview;
}

export interface ImpactOutcome {
  metric: string;
  label: string;
  summary: string;
}

export interface ExperienceEntry {
  id: string;
  organization: string;
  team?: string;
  role: string;
  period: string;
  location: string;
  current?: boolean;
  summary: string;
  highlights: string[];
  note?: string;
}

export interface SkillGroup {
  category: string;
  items: string;
}

export interface AchievementItem {
  title: string;
  context: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
}

export interface SeazeraClassScore {
  label: string;
  share: number;
  predicted?: boolean;
}

export interface GesturePreset {
  id: string;
  gestureName: string;
  actionLabel: string;
  category: 'audio' | 'display' | 'assistant' | 'media' | 'system';
  confidence: string;
  description: string;
  assistantActive?: boolean;
  systemNotice?: string;
  fingerPattern: [boolean, boolean, boolean, boolean, boolean]; // thumb, index, middle, ring, pinky
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'work', label: 'Work' },
  { id: 'impact', label: 'Impact' },
  { id: 'experience', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

export const PROFILE: ProfileData = {
  name: 'Abdullah Hussien',
  monogram: 'A.',
  role: 'AI Engineer',
  location: 'Cairo, Egypt',
  availability: 'Cairo, Egypt · Open to remote, hybrid & relocation',
  headline: 'AI systems built to perform in production.',
  summary:
    "I'm Abdullah Hussien — an AI Engineer with a B.Sc. in Artificial Intelligence. I turn language models, semantic search, and computer vision into fast, tested software people rely on.",
  email: 'abdullahhussien200377@gmail.com',
  githubHandle: 'Abdullah-dev2',
  githubUrl: 'https://github.com/Abdullah-dev2',
  linkedinUrl: 'https://www.linkedin.com/in/abdullah-hussein-0a7334258',
  domain: 'abdullahhussien.me',
  resumePath: '/resume.pdf',
  portraitWebp: '/portrait.webp',
  portraitFallback: '/portrait.jpg',
  portraitAlt: 'Portrait of Abdullah Hussien wearing glasses, a navy suit, and a burgundy tie in natural daylight',
};

export const HERO_STATS: HeroStat[] = [
  {
    value: '50×',
    label: 'Lower serving latency',
    detail: '230 ms down to 4.6 ms p50',
  },
  {
    value: '3.6–4.1×',
    label: 'Lower LLM cost',
    detail: 'Measured against baselines',
  },
  {
    value: '400+',
    label: 'Students mentored',
    detail: 'Python, AI & computer vision',
  },
  {
    value: '7th',
    label: 'Place at ECPC',
    detail: 'Competitive programming',
  },
];

export const PROJECTS: PortfolioProject[] = [
  {
    id: 'seazera',
    title: 'SeaZera — Fish Disease Detection',
    subtitle: 'End-to-end aquaculture computer vision pipeline',
    kind: 'Graduation Project',
    year: '2025',
    summary:
      'Three-stage computer vision pipeline detecting tilapia species, classifying pathology states, and isolating infected lesion regions at pixel resolution.',
    keyStats: [
      { label: 'YOLO Detection', value: '93.6% mAP@0.5' },
      { label: 'ResNet50 Accuracy', value: '84% test' },
      { label: 'U-Net Segmentation', value: '0.858 Dice · 0.751 IoU' },
    ],
    stack: ['Python', 'PyTorch', 'TensorFlow', 'OpenCV', 'YOLO', 'ResNet50', 'U-Net'],
    overview: {
      context:
        'B.Sc. Artificial Intelligence graduation project designed to help aquaculture operators flag tilapia disease early using automated visual inspection.',
      challenge:
        'Field imagery varies heavily in lighting, water turbidity, and lesion scale, making single-model diagnosis fragile without separating localization from classification and pixel segmentation.',
      approach: [
        'Trained a YOLO detector to localize fish specimens cleanly before downstream analysis.',
        'Evaluated a PyTorch ResNet50 classifier to distinguish healthy fish from diseased pathology states.',
        'Trained a TensorFlow/Keras U-Net segmentation model to highlight infected surface tissue for visual verification.',
      ],
      results: [
        'Achieved 93.6% mAP@0.5 on species detection.',
        'Reached 84% test accuracy on multi-class ResNet50 disease classification.',
        'Delivered 0.858 Dice score and 0.751 IoU on U-Net infected-region segmentation.',
      ],
    },
  },
  {
    id: 'hand-gesture',
    title: 'Hand Gesture Recognition System',
    subtitle: 'Touchless computer control powered by real-time vision',
    kind: 'Published Research',
    year: '2025',
    summary:
      'Real-time YOLOv5 vision pipeline recognizing 10 distinct hand gestures to control system volume, screen brightness, media, restart, shutdown, and a voice assistant.',
    keyStats: [
      { label: 'Gesture Classes', value: '10 commands' },
      { label: 'Inference Mode', value: 'Real-time webcam' },
      { label: 'Publication', value: 'Published paper' },
    ],
    stack: ['Python', 'YOLOv5', 'OpenCV', 'TensorFlow'],
    repoUrl: 'https://github.com/Abdullah-dev2/YOLO_MODEL',
    overview: {
      context:
        'Published undergraduate research project exploring low-latency, hardware-free human-computer interaction using a standard webcam.',
      challenge:
        'Preventing accidental system commands (like shutdown or restart) while keeping continuous controls (volume and brightness) responsive across varying indoor lighting.',
      approach: [
        'Curated and annotated a 10-class gesture dataset covering audio, display, media, voice, and power actions.',
        'Fine-tuned a lightweight YOLOv5 detection model for smooth real-time webcam frame rates.',
        'Connected detections directly to OS control bindings plus an integrated voice assistant trigger.',
      ],
      results: [
        'Reliably recognizes 10 live hand gestures for everyday touchless workstation control.',
        'Published research demonstrating practical deep learning for accessibility and HCI.',
        'Open-source training and detection pipeline hosted on GitHub.',
      ],
    },
  },
  {
    id: 'anibot',
    title: 'AniBot — Conversational Recommender',
    subtitle: 'Natural-language anime discovery agent with live web UI',
    kind: 'Open Source · Live Demo',
    year: '2026',
    summary:
      'Accepts free-text requests like moods, themes, or similar titles, extracts structured preferences via a multi-step agent workflow, and returns tailored picks inside a live chat app.',
    keyStats: [
      { label: 'Workflow', value: '3-step LangGraph' },
      { label: 'Status', value: 'Live on HF Spaces' },
    ],
    stack: ['Python', 'FastAPI', 'LangGraph', 'React', 'Tailwind CSS', 'Docker'],
    repoUrl: 'https://github.com/Abdullah-dev2/Anime-Recommendation-System',
    liveUrl: 'https://huggingface.co/spaces/Orsted0/Anime-recommender',
    overview: {
      context:
        'Public end-to-end LLM project demonstrating structured preference extraction, external catalog search, offline resilience, and containerized deployment.',
      challenge:
        'Raw chat prompts often repeat generic titles or break when external anime catalog APIs throttle requests.',
      approach: [
        'Separated preference extraction, live catalog retrieval (Jikan API), and persona response synthesis into explicit LangGraph nodes.',
        'Added deduplication and an offline fallback dataset so conversations stay reliable during API rate limits.',
        'Shipped a responsive React and Tailwind chat interface with session memory in a single Docker container.',
      ],
      results: [
        'Deployed live and publicly testable on Hugging Face Spaces.',
        'Clean FastAPI REST endpoints with Pydantic validation and health monitoring.',
      ],
    },
  },
  {
    id: 'medical-rag',
    title: 'Medical AI Chatbot (RAG)',
    subtitle: 'Document-grounded medical Q&A deployed on AWS',
    kind: 'Open Source · Cloud',
    year: '2025',
    summary:
      'Retrieval-augmented assistant answering medical questions from indexed PDF literature using semantic vector search, packaged in Docker and deployed on AWS.',
    keyStats: [
      { label: 'Retrieval', value: 'Pinecone vector search' },
      { label: 'Deployment', value: 'Docker on AWS' },
    ],
    stack: ['Python', 'Flask', 'LangChain', 'Pinecone', 'Sentence Transformers', 'Docker', 'AWS'],
    repoUrl: 'https://github.com/Abdullah-dev2/Medical-Chatbot',
    overview: {
      context:
        'Open-source retrieval-augmented generation system designed to ground LLM responses in verified medical PDF references rather than raw model recall.',
      challenge:
        'Chunking dense medical texts cleanly so semantic search surfaces relevant clinical passages fast without bloating prompt context.',
      approach: [
        'Built an ingestion pipeline parsing medical PDFs into semantic embeddings with Sentence Transformers and indexing them in Pinecone.',
        'Wired LangChain retrieval chains to inject top-matched context passages into structured prompt templates.',
        'Containerized the Flask backend and web interface with Docker for repeatable deployment on AWS.',
      ],
      results: [
        'End-to-end grounded medical Q&A with transparent separation between ingestion, retrieval, and serving.',
        'Public MIT-licensed repository with reproducible Docker setup.',
      ],
    },
  },
];

export const ADWAT_IMPACT_OUTCOMES: ImpactOutcome[] = [
  {
    metric: '50×',
    label: 'Lower serving latency',
    summary: 'Cut recommendation p50 latency from 230 ms to 4.6 ms and raised peak throughput from 16.5 to 214 req/s.',
  },
  {
    metric: '37×',
    label: 'Faster warm retrains',
    summary: 'Skipped repeat embedding costs on unchanged catalog items during scheduled model updates.',
  },
  {
    metric: '3.6–4.1×',
    label: 'Lower LLM cost',
    summary: 'Validated quality-vs-cost against baselines; cut session spend ~22% and long-PDF reports from $0.83 to $0.50.',
  },
  {
    metric: '~2,000',
    label: 'Automated tests (95%)',
    summary: 'Expanded coverage across core ML pipelines alongside 800+ tests on LLM apps and full CI checks.',
  },
];

export const ADWAT_CONFIDENTIALITY_NOTE =
  'System architecture diagrams and internal endpoints are omitted on this public site. Selected scope is included in the resume or available upon request.';

export const EXPERIENCE: ExperienceEntry[] = [
  {
    id: 'adwat',
    organization: 'Adwat',
    team: 'AI & Data Team',
    role: 'AI Engineer',
    period: 'May 2026 – Present',
    location: 'Cairo, Egypt',
    current: true,
    summary:
      'Building and shipping LLM document workflows, semantic search and recommendation systems, Arabic LLM evaluation benchmarks, and bilingual web interfaces.',
    highlights: [
      'Co-led a recommendation engine rewrite (owning the training pipeline) alongside semantic matching and LLM document workflows.',
      'Benchmark commercial and open models for quality-vs-cost trade-offs before shipping prompt and caching optimizations.',
      'Built an evaluation suite for Arabic language models covering dialectal benchmarks, accuracy, and fine-tuning cost planning.',
      'Shipped production Python APIs and bilingual React web interfaces backed by automated CI checks and clear baselines.',
    ],
    note: ADWAT_CONFIDENTIALITY_NOTE,
  },
  {
    id: 'ischool',
    organization: 'iSchool',
    role: 'English Coding Instructor',
    period: 'Dec 2025 – May 2026',
    location: 'Egypt · Remote',
    summary:
      'Taught programming fundamentals and game development to 200+ students in one-on-one English sessions.',
    highlights: [
      'Adapted lesson pacing and project feedback individually across 200+ learners.',
    ],
  },
  {
    id: 'hash-plus',
    organization: 'Hash Plus',
    role: 'AI / Computer Vision Instructor',
    period: 'Jun 2025 – Oct 2025',
    location: 'Egypt',
    summary:
      'Taught 200+ students to build computer vision models from scratch, mentored university ML and data science projects, and led hands-on AI workshops.',
    highlights: [
      'Guided students from raw image preprocessing through training, evaluation, and live project demos.',
    ],
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Languages & Data',
    items: 'Python (strong) · SQL · TypeScript · Pandas · NumPy · REST APIs · Web Scraping · Sentence Transformers',
  },
  {
    category: 'LLMs & Agents',
    items: 'Claude, GPT & Gemini APIs · RAG Pipelines · Agents & Tool Use · Prompt Caching · LangChain · LangGraph · LangSmith',
  },
  {
    category: 'Fine-Tuning & Eval',
    items: 'PEFT / LoRA · lm-evaluation-harness · LightEval · Benchmark Design · Quality-vs-Cost Comparison',
  },
  {
    category: 'ML & Vision',
    items: 'PyTorch · TensorFlow · scikit-learn · Embeddings · Recommender Systems · YOLO · OpenCV · U-Net · ResNet',
  },
  {
    category: 'Backend & MLOps',
    items: 'MLflow · FastAPI · gRPC · Redis · PostgreSQL · SQLite · Pinecone · AWS · Docker · CI/CD · Linux',
  },
  {
    category: 'Frontend & Testing',
    items: 'React · Next.js · Tailwind CSS · Vitest · Playwright',
  },
];

export const EDUCATION = {
  degree: 'B.Sc. in Artificial Intelligence',
  school: 'Faculty of Artificial Intelligence',
  period: '2021 – 2025',
  note: 'Kafr El-Sheikh University · Focus on machine learning, deep learning, NLP, and computer vision.',
};

export const ACHIEVEMENTS: AchievementItem[] = [
  {
    title: '7th Place — ECPC Programming Competition',
    context: 'Egyptian Collegiate Programming Contest',
  },
  {
    title: 'Best Head 2025',
    context: 'Microsoft Learn Student Ambassadors',
  },
  {
    title: 'Top Achievers Across the Country',
    context: 'Digital Egypt Pioneers Initiative (DEPI)',
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: 'Machine Learning Specialization',
    issuer: 'Andrew Ng · Stanford Online',
  },
  {
    title: 'Deep Learning Specialization',
    issuer: 'Andrew Ng',
  },
  {
    title: 'Generative AI Track',
    issuer: 'DEPI',
  },
  {
    title: 'IBM Data Science Track',
    issuer: 'DEPI',
  },
  {
    title: 'Huawei Artificial Intelligence Course',
    issuer: 'Huawei ICT Academy',
  },
];

export const SEAZERA_DEMO_DATA = {
  species: 'Oreochromis niloticus (Nile tilapia)',
  yoloMap: '93.6%',
  resnetAccuracy: '84.0%',
  unetDice: '0.858',
  unetIou: '0.751',
  caption: 'Illustrative visual preview paired with actual test-set metrics from the SeaZera graduation project.',
  classes: [
    { label: 'Bacterial Streptococcosis', share: 84.0, predicted: true },
    { label: 'Aeromonas Infection', share: 6.4 },
    { label: 'Columnaris Lesion', share: 4.1 },
    { label: 'Gill Necrosis', share: 2.8 },
    { label: 'Fungal Saprolegniasis', share: 1.5 },
    { label: 'Healthy Specimen', share: 1.2 },
  ] as SeazeraClassScore[],
};

export const GESTURE_PRESETS: GesturePreset[] = [
  {
    id: 'vol-up',
    gestureName: 'Thumbs Up',
    actionLabel: 'Volume Up',
    category: 'audio',
    confidence: '0.96',
    description: 'Raises workstation audio output smoothly while held.',
    fingerPattern: [true, false, false, false, false],
  },
  {
    id: 'vol-down',
    gestureName: 'One Finger Down',
    actionLabel: 'Volume Down',
    category: 'audio',
    confidence: '0.94',
    description: 'Lowers output gain without touching the keyboard.',
    fingerPattern: [false, true, false, false, false],
  },
  {
    id: 'bright-up',
    gestureName: 'Open Palm',
    actionLabel: 'Brightness +',
    category: 'display',
    confidence: '0.97',
    description: 'Boosts display luminance for bright daylight rooms.',
    fingerPattern: [true, true, true, true, true],
  },
  {
    id: 'bright-down',
    gestureName: 'Two Fingers',
    actionLabel: 'Brightness −',
    category: 'display',
    confidence: '0.93',
    description: 'Dims screen smoothly for comfortable evening focus.',
    fingerPattern: [false, true, true, false, false],
  },
  {
    id: 'mute',
    gestureName: 'Closed Fist',
    actionLabel: 'Toggle Mute',
    category: 'audio',
    confidence: '0.98',
    description: 'Instantly silences system playback during calls.',
    fingerPattern: [false, false, false, false, false],
  },
  {
    id: 'voice',
    gestureName: 'OK / Three Up',
    actionLabel: 'Voice Assistant',
    category: 'assistant',
    confidence: '0.95',
    description: 'Wakes the integrated voice assistant hands-free.',
    assistantActive: true,
    fingerPattern: [false, true, true, true, false],
  },
  {
    id: 'play-pause',
    gestureName: 'Pinch Hold',
    actionLabel: 'Play / Pause',
    category: 'media',
    confidence: '0.94',
    description: 'Pauses or resumes active video and music streams.',
    fingerPattern: [true, false, true, false, false],
  },
  {
    id: 'screenshot',
    gestureName: 'L-Frame',
    actionLabel: 'Capture Screen',
    category: 'media',
    confidence: '0.92',
    description: 'Captures the active monitor frame to the clipboard.',
    systemNotice: 'Screenshot captured cleanly to clipboard.',
    fingerPattern: [true, true, false, false, false],
  },
  {
    id: 'restart',
    gestureName: 'Four Fingers',
    actionLabel: 'Restart Prompt',
    category: 'system',
    confidence: '0.95',
    description: 'Triggers a safe hold-to-confirm restart dialog.',
    systemNotice: 'Safety guard: hold 2.0 s to confirm system restart.',
    fingerPattern: [false, true, true, true, true],
  },
  {
    id: 'shutdown',
    gestureName: 'Rock / Call',
    actionLabel: 'Shutdown Guard',
    category: 'system',
    confidence: '0.93',
    description: 'Prompts safe workstation shutdown with cancel window.',
    systemNotice: 'Safety guard: hold 2.0 s to confirm shutdown.',
    fingerPattern: [true, false, false, false, true],
  },
];
