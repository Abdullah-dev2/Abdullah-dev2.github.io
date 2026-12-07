import { ANSWERS, type AnswerEntry } from '../data/answers';
import { rank, tokenize, type SearchDoc } from './tfidf';

/**
 * "Ask about me": retrieval, not generation. Ranks English queries against each
 * entry's normalized English corpus and Arabic queries against its Arabic phrasings,
 * returning 1.00 cosine when the normalized query matches a canonical question/chip.
 */

export interface AskResult {
  query: string;
  entry: AnswerEntry | null;
  /** Cosine similarity of the best match, computed live (0 when nothing matched). */
  score: number;
  /** Second-best entry, offered as "Closest thing I know about". */
  runnerUp: AnswerEntry | null;
}

/** Below this cosine the network admits it doesn't know. */
export const MIN_SCORE = 0.12;

const STOP = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'of', 'to', 'in', 'on', 'at', 'for', 'with', 'by', 'from', 'about',
  'is', 'are', 'was', 'were', 'be', 'been', 'am', 'do', 'does', 'did', 'have', 'has', 'had', 'can', 'could',
  'would', 'will', 'shall', 'should', 'may', 'might', 'i', 'me', 'my', 'you', 'your', 'yours', 'we', 'us',
  'our', 'he', 'him', 'his', 'she', 'her', 'it', 'its', 'they', 'them', 'their', 'this', 'that', 'these',
  'those', 'what', 'which', 'who', 'whom', 'whose', 'how', 'when', 'where', 'why', 'any', 'some', 'so',
  'if', 'then', 'than', 'too', 'very', 'just', 'there', 'here', 'tell', 'please', 'abdullah', 'hussien',
  'hussein', 'ever', 'also', 'much', 'many', 'more', 'most', 'into', 'out', 'up', 'down', 'over', 'not',
  'no', 'yes', 'hi', 'hello', 'hey', 'thanks',
]);

function stem(token: string): string {
  if (token.length > 4 && /[a-z]s$/.test(token) && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

/** Tokens that carry meaning, joined back into a string for `rank()`. */
export function normalizeQuery(text: string): string {
  return tokenize(text)
    .filter((t) => !STOP.has(t))
    .map(stem)
    .join(' ');
}

let enDocs: SearchDoc[] | null = null;
let arDocs: SearchDoc[] | null = null;
let exactMap: Map<string, string> | null = null;

function ensureIndexes() {
  if (enDocs && arDocs && exactMap) return { enDocs, arDocs, exactMap };
  const en: SearchDoc[] = [];
  const ar: SearchDoc[] = [];
  const exact = new Map<string, string>();

  for (const a of ANSWERS) {
    const qNorm = normalizeQuery(a.question);
    if (qNorm) exact.set(qNorm, a.id);
    if (a.chip) {
      const chipNorm = normalizeQuery(a.chip);
      if (chipNorm) exact.set(chipNorm, a.id);
    }

    const allTokens = normalizeQuery(`${a.question} ${a.phrasings.replace(/\|/g, ' ')}`).split(' ').filter(Boolean);
    const enTokens = allTokens.filter((t) => !/[\u0600-\u06FF]/.test(t));
    const arTokens = allTokens.filter((t) => /[\u0600-\u06FF]/.test(t));

    if (enTokens.length > 0) en.push({ id: a.id, title: enTokens.join(' '), lang: 'en' });
    if (arTokens.length > 0) ar.push({ id: a.id, title: arTokens.join(' '), lang: 'ar' });
  }

  enDocs = en;
  arDocs = ar;
  exactMap = exact;
  return { enDocs: en, arDocs: ar, exactMap: exact };
}

export function askNetwork(query: string): AskResult {
  const cleaned = normalizeQuery(query);
  if (!cleaned) return { query, entry: null, score: 0, runnerUp: null };

  const { enDocs: en, arDocs: ar, exactMap: exact } = ensureIndexes();
  const hasArabic = /[\u0600-\u06FF]/.test(cleaned);
  const ranked = rank(cleaned, hasArabic ? ar : en);
  const exactId = exact.get(cleaned);

  const byId = (id: string | undefined) => ANSWERS.find((a) => a.id === id) ?? null;

  if (exactId) {
    const second = ranked.find((r) => r.id !== exactId);
    return {
      query,
      entry: byId(exactId),
      score: 1,
      runnerUp: second && second.score >= MIN_SCORE ? byId(second.id) : null,
    };
  }

  const best = ranked[0];
  const second = ranked[1];
  if (!best || best.score < MIN_SCORE) {
    return { query, entry: null, score: best?.score ?? 0, runnerUp: byId(best?.id) };
  }
  return {
    query,
    entry: byId(best.id),
    score: best.score,
    runnerUp: second && second.score >= MIN_SCORE ? byId(second.id) : null,
  };
}

export function answerById(id: string): AnswerEntry | undefined {
  return ANSWERS.find((a) => a.id === id);
}
