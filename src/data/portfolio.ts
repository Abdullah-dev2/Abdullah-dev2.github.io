export type SectionId = 'top' | 'experience' | 'projects' | 'background' | 'contact';

export interface NavItem {
  id: Exclude<SectionId, 'top'>;
  label: string;
}

export interface ProfileData {
  name: string;
  role: string;
  currentOrg: string;
  location: string;
  workMode: string;
  lead: string;
  bio: string;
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

export interface KeyMetric {
  value: string;
  label: string;
  note: string;
}

export interface AdwatTrack {
  area: string;
  headlineMetric: string;
  summary: string;
}

export interface RoleEntry {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  summary: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface CuratedProject {
  id: string;
  title: string;
  category: string;
  year: string;
  statusNote?: string;
  summary: string;
  metrics: ProjectMetric[];
  stack: string;
  repoUrl?: string;
  liveUrl?: string;
  notes: {
    context: string;
    tradeoff: string;
    shipped: string[];
  };
}

export interface SkillRow {
  group: string;
  tools: string;
}

export interface CredentialItem {
  title: string;
  detail: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'background', label: 'Background' },
  { id: 'contact', label: 'Contact' },
];

export const PROFILE: ProfileData = {
  name: 'Abdullah Hussien',
  role: 'AI Engineer',
  currentOrg: 'Adwat',
  location: 'Cairo, Egypt',
  workMode: 'Open to remote, hybrid, or relocation',
  lead: 'AI engineer building fast, reliable software for search, language models, and computer vision.',
  bio: 'Currently on the AI and Data team at Adwat. B.Sc. in Artificial Intelligence (2025). I focus on measurable latency, controlled inference cost, and strong automated test coverage.',
  email: 'abdullahhussien200377@gmail.com',
  githubHandle: 'Abdullah-dev2',
  githubUrl: 'https://github.com/Abdullah-dev2',
  linkedinUrl: 'https://www.linkedin.com/in/abdullah-hussein-0a7334258',
  domain: 'abdullahhussien.me',
  resumePath: '/resume.pdf',
  portraitWebp: '/portrait.webp',
  portraitFallback: '/portrait.jpg',
  portraitAlt:
    'Portrait of Abdullah Hussien wearing glasses, a navy suit, and a burgundy tie in natural daylight',
};

export const HERO_METRICS: KeyMetric[] = [
  {
    value: '50×',
    label: 'Lower serving latency',
    note: '230 ms to 4.6 ms p50',
  },
  {
    value: '3.6–4.1×',
    label: 'Lower LLM cost',
    note: '25-question eval benchmark',
  },
  {
    value: '~2,000',
    label: 'Automated tests',
    note: '95% ML pipeline coverage',
  },
  {
    value: '400+',
    label: 'Students taught',
    note: 'Python and computer vision',
  },
];

export const ADWAT_ROLE = {
  id: 'adwat',
  organization: 'Adwat',
  role: 'AI Engineer, AI and Data Team',
  period: 'May 2026 – Present',
  location: 'Cairo, Egypt',
  intro:
    'Shipping production ML services, LLM document pipelines, Arabic model evaluation suites, and bilingual web interfaces delivered with Python, FastAPI, Docker, and React.',
  footnote:
    'Client names and internal architectures are omitted here. Complete project history is in the\u00A0resume\u00A0PDF.',
};

export const ADWAT_TRACKS: AdwatTrack[] = [
  {
    area: 'Recommendation engine',
    headlineMetric: '50× faster p50',
    summary:
      'Co-led a service rewrite owning the training pipeline. Cut p50 latency from 230 ms to 4.6 ms, lifted throughput to 214 req/s, sped up warm retrains 37× with embedding caching, and grew tests from 479 to ~2,000 (95% coverage).',
  },
  {
    area: 'LLM and RAG workflows',
    headlineMetric: '3.6–4.1× lower cost',
    summary:
      'Built multi-model document RAG and parallel web research with citations. Quality benchmarking cut spend 3.6–4.1×, prompt caching cut session cost ~22%, long-PDF reports fell from $0.83 to $0.50, backed by 800+ offline-model tests.',
  },
  {
    area: 'Arabic LLM evaluation',
    headlineMetric: '18 dialect slices',
    summary:
      'Built an evaluation suite for Arabic language models covering an 18-slice dialect benchmark, Arabic MMLU, XNLI, and HumanEval (pass@1), plus a compute cost calculator for fine-tuning runs.',
  },
  {
    area: 'Bilingual platform UI',
    headlineMetric: '795 UI tests',
    summary:
      'Developed Arabic/English RTL React and TypeScript interfaces for model registries, releases, monitoring, and role-based access, verified with 660 unit tests and 135 Playwright end-to-end tests.',
  },
];

export const EARLIER_ROLES: RoleEntry[] = [
  {
    id: 'ischool',
    organization: 'iSchool',
    role: 'English Coding Instructor',
    period: 'Dec 2025 – May 2026',
    location: 'Remote',
    summary:
      'Taught programming fundamentals and game development to 200+ students in one-on-one English sessions, adapting pacing and project feedback individually.',
  },
  {
    id: 'hash-plus',
    organization: 'Hash Plus',
    role: 'AI and Computer Vision Instructor',
    period: 'Jun 2025 – Oct 2025',
    location: 'Egypt',
    summary:
      'Taught 200+ students to build computer vision models from scratch, mentored university ML and data science projects, and led hands-on AI workshops.',
  },
];

export const PROJECTS: CuratedProject[] = [
  {
    id: 'anibot',
    title: 'AniBot',
    category: 'Open source',
    year: '2026',
    statusNote: 'Live demo',
    summary:
      'Conversational anime recommender that turns free-text prompts about moods, themes, or similar titles into structured suggestions inside a containerized web chat app.',
    metrics: [
      { label: 'Workflow', value: '3-step graph' },
      { label: 'Rate limits', value: 'Offline fallback' },
      { label: 'Hosting', value: 'Hugging Face Spaces' },
    ],
    stack: 'Python, FastAPI, LangGraph, React, Tailwind CSS, Docker',
    liveUrl: 'https://huggingface.co/spaces/Orsted0/Anime-recommender',
    repoUrl: 'https://github.com/Abdullah-dev2/Anime-Recommendation-System',
    notes: {
      context:
        'Public end-to-end LLM project showing structured extraction, external catalog retrieval, graceful degradation, and single-container deployment. Note: the Hugging Face Space may take a few seconds to wake on first visit.',
      tradeoff:
        'Raw single-prompt chat repeats generic titles and fails when public anime catalog APIs throttle requests. Splitting extraction, catalog fetch, and response synthesis into explicit LangGraph nodes made deduplication and rate-limit fallbacks deterministic.',
      shipped: [
        'Three explicit workflow nodes: extract_preferences, fetch_recommendations (Jikan API), and generate_response.',
        'Local mock fallback dataset and deduplication so sessions remain usable during upstream API rate limits.',
        'FastAPI REST endpoints with Pydantic validation serving a React and Tailwind frontend in one Docker container.',
      ],
    },
  },
  {
    id: 'seazera',
    title: 'SeaZera',
    category: 'Graduation project',
    year: '2025',
    summary:
      'Three-stage computer vision pipeline for Nile tilapia aquaculture that localizes fish specimens, classifies disease states, and segments infected tissue regions at pixel level.',
    metrics: [
      { label: 'YOLO mAP@0.5', value: '93.6%' },
      { label: 'ResNet50 acc', value: '84.0%' },
      { label: 'U-Net Dice', value: '0.858' },
      { label: 'U-Net IoU', value: '0.751' },
    ],
    stack: 'Python, PyTorch, TensorFlow, OpenCV, YOLO, ResNet50,\u00A0U-Net',
    notes: {
      context:
        'B.Sc. Artificial Intelligence capstone project targeting practical fish-health screening from aquaculture imagery.',
      tradeoff:
        'Field photos vary sharply in water turbidity, glare, and lesion size. Training a single end-to-end classifier overfit to background water texture; separating detection, classification, and segmentation isolated each failure mode and let every stage be evaluated independently.',
      shipped: [
        'YOLO detector trained to crop fish specimens cleanly before pathology scoring (93.6% mAP@0.5).',
        'PyTorch ResNet50 multi-class classifier separating healthy fish from diseased states (84.0% test accuracy).',
        'TensorFlow U-Net model outlining infected surface lesions for visual inspection (0.858 Dice, 0.751 IoU).',
      ],
    },
  },
  {
    id: 'medical-rag',
    title: 'Medical AI Chatbot',
    category: 'Open source',
    year: '2025',
    summary:
      'Retrieval-augmented assistant answering medical questions from indexed PDF references using semantic vector search, packaged in Docker and deployed on AWS.',
    metrics: [
      { label: 'Grounding', value: 'Indexed PDF chunks' },
      { label: 'Architecture', value: 'Decoupled ingestion' },
      { label: 'License', value: 'MIT open source' },
    ],
    stack: 'Python, Flask, LangChain, Pinecone, Sentence Transformers, Docker, AWS',
    repoUrl: 'https://github.com/Abdullah-dev2/Medical-Chatbot',
    notes: {
      context:
        'Open-source MIT-licensed RAG project focused on grounding answers in source PDF literature rather than raw model recall.',
      tradeoff:
        'Dense medical reference PDFs quickly bloat prompt context if chunked too coarsely, or lose clinical caveats if cut too tightly. Separating offline ingestion (store_index.py) from Flask serving kept query latency predictable and chunking experiments easy to repeat.',
      shipped: [
        'Repeatable PDF ingestion pipeline generating semantic embeddings and indexing chunks into Pinecone.',
        'LangChain retrieval pipeline injecting matched passages into constrained prompt templates.',
        'Containerized Flask web service with Dockerfile and GitHub workflow ready for AWS deployment.',
      ],
    },
  },
];

export const SKILL_ROWS: SkillRow[] = [
  {
    group: 'Languages and data',
    tools: 'Python, SQL, TypeScript, Pandas, NumPy, REST APIs, Git, web scraping',
  },
  {
    group: 'LLMs and evaluation',
    tools:
      'Claude, GPT and Gemini APIs, RAG pipelines, agents and tool use, prompt caching, LangChain, LangGraph, LangSmith, PEFT / LoRA, lm-evaluation-harness, LightEval',
  },
  {
    group: 'Machine learning and vision',
    tools:
      'PyTorch, TensorFlow, scikit-learn, Sentence Transformers, embeddings, recommender systems, YOLO, ResNet, U-Net, OpenCV',
  },
  {
    group: 'Backend and MLOps',
    tools: 'FastAPI, gRPC, MLflow, Redis, PostgreSQL, SQLite, Pinecone, Docker, AWS, CI/CD, Linux',
  },
  {
    group: 'Frontend and testing',
    tools: 'React, Next.js, Tailwind CSS, Vitest, Playwright',
  },
];

export const EDUCATION = {
  degree: 'B.Sc. in Artificial Intelligence',
  school: 'Faculty of Artificial Intelligence, Kafr\u00A0El\u2011Sheikh\u00A0University',
  period: '2021 – 2025',
  note: 'Coursework and research centered on machine learning, deep learning, natural language processing, and computer vision.',
};

export const PUBLICATION = {
  title: 'Hand Gesture Recognition System',
  meta: 'Published undergraduate research, 2025',
  summary:
    'Real-time 10-class YOLOv5 and OpenCV desktop control system mapping hand gestures to volume, brightness, system commands, and voice activation.',
};

export const ACHIEVEMENTS: CredentialItem[] = [
  {
    title: '7th Place, ECPC Programming Competition',
    detail: 'Egyptian Collegiate Programming Contest',
  },
  {
    title: 'Best Head 2025',
    detail: 'Microsoft Learn Student Ambassadors',
  },
  {
    title: 'Top Achievers Across the Country',
    detail: 'Digital Egypt Pioneers Initiative (DEPI)',
  },
];

export const CERTIFICATIONS: CredentialItem[] = [
  { title: 'Machine Learning Specialization', detail: 'Andrew Ng, Stanford Online' },
  { title: 'Deep Learning Specialization', detail: 'Andrew Ng, DeepLearning.AI' },
  { title: 'Generative AI Track', detail: 'DEPI' },
  { title: 'IBM Data Science Track', detail: 'DEPI' },
  { title: 'Huawei Artificial Intelligence Course', detail: 'Huawei ICT Academy' },
];
