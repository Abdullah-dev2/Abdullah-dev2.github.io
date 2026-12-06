import { ANSWERS, type AnswerEntry } from '../data/answers';
import { rank, tokenize, type SearchDoc } from './tfidf';

/**
 * "Ask the network": retrieval, not generation. The question and every
 * answer's question + phrasings are normalized (stop words dropped, a light
 * plural strip), then ranked with the same TF-IDF cosine used by Lab A.
 */

export interface AskResult {
  query: string;
  entry: AnswerEntry | null;
  /** Cosine similarity of the best match, computed live (0 when nothing matched). */
  score: number;
  /** Second-best entry, offered as "or did you mean". */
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

let docs: SearchDoc[] | null = null;
function corpus(): SearchDoc[] {
  if (!docs) {
    docs = ANSWERS.map((a) => ({
      id: a.id,
      title: normalizeQuery(`${a.question} ${a.phrasings}`),
      lang: 'en' as const,
    }));
  }
  return docs;
}

export function askNetwork(query: string): AskResult {
  const cleaned = normalizeQuery(query);
  if (!cleaned) return { query, entry: null, score: 0, runnerUp: null };
  const ranked = rank(cleaned, corpus());
  const best = ranked[0];
  const second = ranked[1];
  const byId = (id: string | undefined) => ANSWERS.find((a) => a.id === id) ?? null;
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
