import { EDUCATION, EXPERIENCE, TEACHING_SUMMARY } from './about';
import { PROFILE } from './profile';
import type { Source } from './types';

/**
 * Knowledge base for "Ask about me". Answers are written only from facts
 * already on this site (profile, about, caseStudies). Retrieval ranks the
 * `question`, `chip`, and `|`-separated `phrasings` with TF-IDF in the browser
 * (see lib/ask.ts); no model runs and nothing leaves the page.
 */

export interface AnswerLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface AnswerEntry {
  id: string;
  /** The question as shown on a suggestion chip and in "closest match". */
  question: string;
  /** Short chip label; falls back to `question`. */
  chip?: string;
  /** Extra words and `|`-delimited intent clauses in English and Arabic. */
  phrasings: string;
  answer: string;
  links: AnswerLink[];
  /** Pipeline layer index (0..5) whose column/scene illustrates the answer. */
  layer?: number;
  source: Source;
}

const adwat = EXPERIENCE.find((e) => e.id === 'adwat');
const RESUME: AnswerLink = { label: 'Résumé (PDF)', href: PROFILE.resumePath, external: true };
const EMAIL: AnswerLink = { label: 'Email me', href: `mailto:${PROFILE.email}` };

export const ANSWERS: AnswerEntry[] = [
  {
    id: 'hire',
    question: 'Why should we hire you?',
    chip: 'Why hire you?',
    phrasings:
      'why hire you | why would I hire him | should we hire | what makes you different strengths | good fit candidate pitch convince me value bring team worth it | لماذا نوظفك | لماذا نختارك | مميزاتك',
    answer:
      'I ship AI to production and measure it before it ships. At Adwat I co-led the GoCare recommendation rewrite (median latency up to 50× faster, peak throughput 16.5 → 214 requests per second) and built LLM Council, where one chairman model matched the full council at 3.6–4.1× lower cost. I work in Arabic and English.',
    links: [RESUME, { label: 'GoCare case study', href: '/work/gocare-recommender/' }],
    layer: 5,
    source: 'resume',
  },
  {
    id: 'about',
    question: 'Who are you?',
    phrasings:
      'who are you | tell me about yourself | introduce introduction summary bio background profile | من انت | عرفني بنفسك | نبذة عنك',
    answer: `I’m ${PROFILE.name}, an ${PROFILE.heroRole} ${PROFILE.heroValue}`,
    links: [RESUME, { label: 'About me', href: '#about' }],
    source: 'owner',
  },
  {
    id: 'experience',
    question: 'How much experience do you have?',
    chip: 'Experience?',
    phrasings:
      'years career history timeline work background | كم سنوات خبرتك | خبرتك | الخبرات السابقة',
    answer:
      'B.Sc. in Artificial Intelligence (2021–2025), followed by teaching 400+ students in computer vision, Python and game development at Hash Plus and iSchool (Jun 2025–May 2026), and building production ML, semantic search and LLM systems as an AI Engineer at Adwat (May 2026–present).',
    links: [{ label: 'Experience timeline', href: '#about' }, RESUME],
    source: 'resume',
  },
  {
    id: 'now',
    question: 'What are you working on now?',
    chip: 'Current role?',
    phrasings:
      'current job role now working work today present company employer position title adwat team | أين تعمل الآن | العمل الحالي | وظيفتك الحالية',
    answer: `I’m an ${adwat?.title ?? 'AI Engineer'} on the ${adwat?.team ?? 'AI & Data team'} at Adwat in Cairo (${adwat?.period ?? 'May 2026 – present'}). ${adwat?.summary ?? ''}`.trim(),
    links: [
      { label: 'GoCare recommendation engine', href: '/work/gocare-recommender/' },
      { label: 'LLM Council v2', href: '/work/llm-council/' },
    ],
    source: 'resume',
  },
  {
    id: 'impact',
    question: 'What is your biggest result?',
    chip: 'Biggest result?',
    phrasings:
      'biggest result impact achievement proud best win | how fast is the recommender latency | numbers metrics performance latency fast faster speed throughput scale optimization | أكبر إنجاز | أفضل نتيجة',
    answer:
      'Co-leading the GoCare recommendation-engine rewrite: median latency went from 230 ms to 4.6 ms (up to 50× faster) and peak throughput from 16.5 to 214 requests per second, while tests grew from 479 to about 2,000 at 95% coverage.',
    links: [{ label: 'Read the case study', href: '/work/gocare-recommender/' }],
    layer: 5,
    source: 'resume',
  },
  {
    id: 'arabic',
    question: 'Do you work with Arabic?',
    chip: 'Arabic?',
    phrasings:
      'arabic language languages bilingual english multilingual rtl saudi dialect | do you speak arabic | عربي | عربية | العربية | اللغة العربية | تتكلم عربي',
    answer:
      'Yes, Arabic and English end to end. I moved GoCare’s product search from TF-IDF to multilingual Gemini embeddings so Arabic and English queries find the same products, and built NEO, an evaluation suite for an Arabic LLM with an 18-slice Saudi-dialect benchmark.',
    links: [
      { label: 'GoCare search case study', href: '/work/gocare-recommender/' },
      { label: 'NEO case study', href: '/work/neo-arabic-eval/' },
    ],
    layer: 1,
    source: 'resume',
  },
  {
    id: 'availability',
    question: 'Are you open to relocation?',
    chip: 'Open to relocation?',
    phrasings:
      'relocate relocation | remote hybrid onsite on site available availability open roles | move abroad visa | where based location city country live egypt cairo timezone hiring | السفر | الانتقال | العمل عن بعد | القاهرة مصر',
    answer: `${PROFILE.availability} I’m based in ${PROFILE.location}.`,
    links: [EMAIL, RESUME],
    source: 'owner',
  },
  {
    id: 'contact',
    question: 'How can I contact you?',
    phrasings:
      'contact email mail reach phone message talk call interview get in touch linkedin github reach out | تواصل | إيميل | بريد | لينكدإن | جيتهاب',
    answer: `Email is fastest: ${PROFILE.email}. I’m also on LinkedIn and GitHub.`,
    links: [
      EMAIL,
      { label: 'LinkedIn', href: PROFILE.linkedinUrl, external: true },
      { label: 'GitHub', href: PROFILE.githubUrl, external: true },
    ],
    source: 'owner',
  },
  {
    id: 'code',
    question: 'Can I see your code or résumé?',
    phrasings:
      'resume cv pdf download | open source github code sample repo repository | سيرة ذاتية | سي في | كود مفتوح المصدر',
    answer:
      'Yes — my 2-page CV PDF is always linked in the top bar, and you can inspect open-source code for AniBot, my YOLOv5 hand-gesture research, and this portfolio itself on GitHub.',
    links: [
      RESUME,
      { label: 'AniBot source', href: 'https://github.com/Abdullah-dev2/Anime-Recommendation-System', external: true },
      { label: 'YOLOv5 gesture source', href: 'https://github.com/Abdullah-dev2/YOLO_MODEL', external: true },
      { label: 'Site source', href: PROFILE.repoUrl, external: true },
    ],
    source: 'repo',
  },
  {
    id: 'llm',
    question: 'What have you built with LLMs?',
    chip: 'LLM work?',
    phrasings:
      'llm llms gpt claude gemini large language model models | rag agents agent genai generative ai prompt council langgraph langchain | نماذج لغوية | ذكاء اصطناعي',
    answer:
      'LLM Council v2: several models answer, rank each other anonymously and revise, then a chairman writes the verdict, with PDF RAG, web research and cost tracing. Also three LLM agents for GoCare (competitor prices, product-photo audits, aftercare recommendations) and AniBot, an open-source LangGraph recommender.',
    links: [
      { label: 'LLM Council v2', href: '/work/llm-council/' },
      { label: 'GoCare AI agents', href: '/work/gocare-ai-agents/' },
      { label: 'AniBot', href: '/work/anibot/' },
    ],
    layer: 3,
    source: 'resume',
  },
  {
    id: 'vision',
    question: 'Do you do computer vision?',
    chip: 'Computer vision?',
    phrasings:
      'computer vision cv image images photo yolo detection detect segmentation unet u-net resnet opencv fish seazera gesture camera video | رؤية الحاسوب | رؤية حاسوبية | معالجة صور',
    answer:
      'Yes. SeaZera, my graduation project: YOLO finds the fish (93.6% mAP@0.5), ResNet50 names the disease (84% test accuracy) and U-Net outlines the infected tissue (Dice 0.858). I also published research on real-time hand-gesture recognition with YOLOv5.',
    links: [
      { label: 'SeaZera case study', href: '/work/seazera/' },
      { label: 'Hand gesture research', href: '/work/hand-gesture-yolov5/' },
    ],
    layer: 2,
    source: 'resume',
  },
  {
    id: 'evaluation',
    question: 'How do you test and evaluate?',
    phrasings:
      'test tests testing evaluation evaluate model models quality measure measuring benchmark baseline coverage reliable reliability cost trade off offline metrics | اختبار | تقييم | جودة النماذج',
    answer:
      'Every system gets a baseline it has to beat before it ships. On the recommender I rebuilt offline evaluation with a temporal split and a popularity baseline, and tests grew from 479 to about 2,000 at 95% coverage. On LLM Council a 25-question benchmark showed one chairman model matches the full council at 3.6–4.1× lower cost.',
    links: [
      { label: 'LLM Council v2', href: '/work/llm-council/' },
      { label: 'GoCare recommendation engine', href: '/work/gocare-recommender/' },
    ],
    layer: 4,
    source: 'resume',
  },
  {
    id: 'education',
    question: 'Where did you study?',
    phrasings:
      'education degree university study studied college bachelor bsc school graduate graduation faculty major | جامعة | كلية | تعليم | دراسة | بكالوريوس',
    answer: `${EDUCATION.degree} from the ${EDUCATION.fullSchool} (${EDUCATION.period}). My graduation project was SeaZera, a fish-disease detection pipeline.`,
    links: [{ label: 'SeaZera case study', href: '/work/seazera/' }],
    source: 'resume',
  },
  {
    id: 'teaching',
    question: 'Have you taught or mentored?',
    phrasings:
      'teach teaching taught instructor students mentor mentoring workshops ischool hash plus communication explain | تدريس | طلاب | شرح | معلم',
    answer: `I ${TEACHING_SUMMARY.text.replace(/^Taught/, 'taught')} At Hash Plus I also mentored university ML projects and ran AI workshops.`,
    links: [{ label: 'Experience', href: '#about' }],
    source: 'resume',
  },
  {
    id: 'stack',
    question: 'What is your tech stack?',
    chip: 'Tech stack?',
    phrasings:
      'stack skills skill tools technologies technology languages python pytorch tensorflow fastapi docker frameworks tech know use typescript react | مهارات | تقنيات | بايثون | أدوات',
    answer:
      'Python first. PyTorch, TensorFlow and scikit-learn for models; FastAPI, gRPC, Redis, PostgreSQL, MLflow and Docker for serving; Claude, GPT and Gemini APIs with LangChain and LangGraph for LLM work; TypeScript and React on the web.',
    links: [{ label: 'All skills', href: '#about' }],
    source: 'resume',
  },
  {
    id: 'awards',
    question: 'Any awards or certifications?',
    phrasings:
      'awards award recognition achievements competition ecpc programming contest ambassador prize honors certificates certifications certified courses andrew ng | جوائز | شهادات | مسابقات',
    answer:
      '7th place at the Egyptian Collegiate Programming Contest (ECPC), Best Head 2025 at Microsoft Learn Student Ambassadors, and top achievers nationwide in the Digital Egypt Pioneers Initiative. Certifications include Andrew Ng’s Machine Learning and Deep Learning specializations.',
    links: [{ label: 'Recognition', href: '#about' }],
    source: 'resume',
  },
  {
    id: 'site',
    question: 'How does this site work?',
    chip: 'How does this work?',
    phrasings:
      'how does this site website page work built made build portfolio network particles webgl answer search retrieval are you a bot chatbot ai real how did you | كيف يعمل الموقع',
    answer:
      'This answer was retrieved, not generated. Your question was tokenized and ranked against every answer here with TF-IDF cosine similarity, right in your browser: no LLM, and nothing is sent anywhere. The name at the top and the network it turns into are the same thousands of particles, drawn in hand-written WebGL with no 3D library.',
    links: [{ label: 'Site source on GitHub', href: PROFILE.repoUrl, external: true }],
    source: 'repo',
  },
];

/** Chips shown under the ask bar, in order. */
export const SUGGESTED: string[] = ['hire', 'impact', 'arabic', 'availability', 'llm', 'site'];
