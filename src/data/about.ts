import type { Source } from './types';

export interface ExperienceItem {
  id: string;
  org: string;
  team?: string;
  title: string;
  period: string;
  location: string;
  current?: boolean;
  summary: string;
  links?: { label: string; href: string }[];
  source: Source;
}

export interface SkillGroup {
  category: string;
  items: string[];
  source: Source;
}

export interface CredentialItem {
  title: string;
  context: string;
  url?: string;
  internalHref?: string;
  source: Source;
}

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'adwat',
    org: 'Adwat',
    team: 'AI & Data team',
    title: 'AI Engineer',
    period: 'May 2026 – present',
    location: 'Cairo, Egypt',
    current: true,
    summary:
      'Built production recommendation, semantic search, multi-model LLM and Arabic evaluation services in Python behind REST and gRPC, plus the central AI platform frontend.',
    links: [
      { label: 'GoCare recommendation engine', href: '/work/gocare-recommender/' },
      { label: 'LLM Council v2', href: '/work/llm-council/' },
      { label: 'NEO: Arabic LLM evaluation', href: '/work/neo-arabic-eval/' },
      { label: 'GoCare AI agents', href: '/work/gocare-ai-agents/' },
    ],
    source: 'resume',
  },
  {
    id: 'ischool',
    org: 'iSchool',
    title: 'English Coding Instructor',
    period: 'Dec 2025 – May 2026',
    location: 'Remote',
    summary: 'Taught programming and game development to 200+ students in one-on-one English sessions.',
    source: 'resume',
  },
  {
    id: 'hash-plus',
    org: 'Hash Plus',
    title: 'AI / Computer Vision Instructor',
    period: 'Jun – Oct 2025',
    location: 'Egypt',
    summary:
      'Taught 200+ students to build computer vision models from scratch, mentored university ML projects and ran AI workshops.',
    source: 'resume',
  },
];

export const EDUCATION = {
  degree: 'B.Sc. Artificial Intelligence',
  school: 'Kafr El-Sheikh University',
  fullSchool: 'Faculty of Artificial Intelligence, Kafr El-Sheikh University',
  period: '2021 – 2025',
  source: 'resume' as Source,
};

export const TEACHING_SUMMARY = {
  text: 'Taught 400+ students in total: programming, game development and computer vision (iSchool, Hash Plus).',
  source: 'resume' as Source,
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'LLMs & agents',
    items: [
      'Claude, GPT & Gemini APIs',
      'RAG',
      'Agents & tool use',
      'Prompt caching',
      'LangChain',
      'LangGraph',
      'LangSmith',
    ],
    source: 'resume',
  },
  {
    category: 'ML & vision',
    items: [
      'PyTorch',
      'TensorFlow',
      'scikit-learn',
      'Embeddings',
      'Recommender systems',
      'YOLO',
      'ResNet50',
      'U-Net',
      'OpenCV',
    ],
    source: 'resume',
  },
  {
    category: 'Eval & fine-tuning',
    items: [
      'PEFT / LoRA',
      'lm-evaluation-harness',
      'LightEval',
      'Benchmark design',
      'Quality-vs-cost analysis',
    ],
    source: 'resume',
  },
  {
    category: 'Backend & MLOps',
    items: ['FastAPI', 'gRPC', 'Redis Streams', 'PostgreSQL', 'MLflow', 'Pinecone', 'Docker', 'AWS', 'CI/CD'],
    source: 'resume',
  },
  {
    category: 'Languages & web',
    items: ['Python', 'SQL', 'TypeScript', 'React', 'Next.js', 'Tailwind', 'Vitest', 'Playwright'],
    source: 'resume',
  },
];

export const RECOGNITION: CredentialItem[] = [
  { title: '7th place, ECPC', context: 'Egyptian Collegiate Programming Contest', source: 'resume' },
  { title: 'Best Head 2025', context: 'Microsoft Learn Student Ambassadors', source: 'resume' },
  { title: 'Top achievers nationwide', context: 'Digital Egypt Pioneers Initiative', source: 'resume' },
  {
    title: 'Published research paper',
    context: 'Real-time computer vision, YOLOv5',
    internalHref: '/work/hand-gesture-yolov5/',
    source: 'resume',
  },
];

export const CERTIFICATIONS: CredentialItem[] = [
  { title: 'Machine Learning Specialization', context: 'Stanford Online (Andrew Ng)', source: 'resume' },
  { title: 'Deep Learning Specialization', context: 'DeepLearning.AI (Andrew Ng)', source: 'resume' },
  { title: 'Generative AI track', context: 'DEPI', source: 'resume' },
  { title: 'IBM Data Science track', context: 'DEPI', source: 'resume' },
  { title: 'Artificial Intelligence course', context: 'Huawei ICT Academy', source: 'resume' },
];
