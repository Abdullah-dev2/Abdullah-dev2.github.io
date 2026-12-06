export interface SearchDoc {
  id: string;
  title: string;
  lang: 'en' | 'ar';
}

export interface RankedResult {
  id: string;
  score: number;
}

const ARABIC_DIACRITICS = /[\u064B-\u065F\u0670\u0640]/g;
const NON_WORD = /[^\p{L}\p{N}]+/gu;

/**
 * Tokenizes English or Arabic text for TF-IDF keyword matching.
 * Lowercases, strips Arabic diacritics/tatweel, removes leading `ال`,
 * and splits on whitespace and punctuation.
 */
export function tokenize(text: string, lang?: 'en' | 'ar'): string[] {
  const cleaned = text.toLowerCase().replace(ARABIC_DIACRITICS, '');
  const rawTokens = cleaned.split(NON_WORD).filter(Boolean);
  return rawTokens.map((tok) => {
    const looksArabic = lang === 'ar' || /[\u0600-\u06FF]/.test(tok);
    if (looksArabic && tok.startsWith('ال') && tok.length > 3) {
      return tok.slice(2);
    }
    return tok;
  });
}

function termCounts(tokens: string[]): Map<string, number> {
  const map = new Map<string, number>();
  for (const t of tokens) {
    map.set(t, (map.get(t) ?? 0) + 1);
  }
  return map;
}

/**
 * Computes TF-IDF cosine similarity in the browser over `docs`.
 * Returns matches with score > 0 sorted descending, rounded to 2 decimals.
 */
export function rank(query: string, docs: SearchDoc[]): RankedResult[] {
  const qTokens = tokenize(query);
  if (qTokens.length === 0 || docs.length === 0) return [];

  const docTokenLists = docs.map((d) => tokenize(d.title, d.lang));
  const df = new Map<string, number>();

  for (const tokens of docTokenLists) {
    const unique = new Set(tokens);
    for (const t of unique) {
      df.set(t, (df.get(t) ?? 0) + 1);
    }
  }

  const N = docs.length;
  const idf = (term: string): number => Math.log((N + 1) / ((df.get(term) ?? 0) + 1)) + 1;

  const qCounts = termCounts(qTokens);
  const qWeights = new Map<string, number>();
  let qNormSq = 0;
  for (const [term, count] of qCounts.entries()) {
    const w = (count / qTokens.length) * idf(term);
    qWeights.set(term, w);
    qNormSq += w * w;
  }
  const qNorm = Math.sqrt(qNormSq);
  if (qNorm === 0) return [];

  const scored: RankedResult[] = [];

  docs.forEach((doc, idx) => {
    const tokens = docTokenLists[idx];
    if (tokens.length === 0) return;

    const dCounts = termCounts(tokens);
    let dot = 0;
    let dNormSq = 0;

    for (const [term, count] of dCounts.entries()) {
      const dw = (count / tokens.length) * idf(term);
      dNormSq += dw * dw;
      const qw = qWeights.get(term);
      if (qw !== undefined) {
        dot += qw * dw;
      }
    }

    const dNorm = Math.sqrt(dNormSq);
    if (dot > 0 && dNorm > 0) {
      const score = Math.round((dot / (qNorm * dNorm)) * 100) / 100;
      if (score > 0) {
        scored.push({ id: doc.id, score });
      }
    }
  });

  scored.sort((a, b) => b.score - a.score || a.id.localeCompare(b.id));
  return scored;
}
