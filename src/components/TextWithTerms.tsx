import type { ReactNode } from 'react';
import type { GlossaryKey } from '../data/glossary';
import { Term } from './Term';

interface PatternDef {
  key: GlossaryKey;
  regex: RegExp;
}

/** Ordered longest-match-first so multi-word phrases wrap cleanly. */
const PATTERNS: PatternDef[] = [
  { key: 'p50', regex: /\b(?:p50\s*\/\s*median latency|median latency|p50)\b/i },
  { key: 'rps', regex: /\brequests per second\b/i },
  { key: 'tfidf', regex: /\bTF-IDF\b/ },
  { key: 'embeddings', regex: /\bembeddings?\b/i },
  { key: 'grpc', regex: /\bgRPC\b/ },
  { key: 'mlflow', regex: /\bMLflow(?:\s+model)?\s+registry\b/i },
  { key: 'temporal-split', regex: /\btemporal split\b/i },
  { key: 'popularity-baseline', regex: /\bpopularity baseline\b/i },
  { key: 'rag', regex: /\bRAG\b/ },
  { key: 'peft', regex: /\bPEFT(?:\s*\/\s*LoRA)?\b/ },
  { key: 'pass1', regex: /\bpass@1\b/i },
  { key: 'map50', regex: /\bmAP@0\.5\b/i },
  { key: 'dice-iou', regex: /\b(?:Dice\s*\/\s*IoU|Dice(?:\s+\d+\.\d+)?|IoU(?:\s+\d+\.\d+)?)\b/ },
];

export interface TextWithTermsProps {
  text: string;
  used: Set<GlossaryKey>;
}

/**
 * Wraps the first occurrence of each glossary jargon term on a page in <Term>.
 * Uses a deterministic per-render Set so SSR and client hydration always match.
 */
export function TextWithTerms({ text, used }: TextWithTermsProps) {
  const nodes: ReactNode[] = [];
  let remaining = text;
  let pieceIndex = 0;

  while (remaining.length > 0) {
    let bestMatch: { key: GlossaryKey; index: number; length: number; matched: string } | null = null;

    for (const def of PATTERNS) {
      if (used.has(def.key)) continue;
      const m = def.regex.exec(remaining);
      if (m && (bestMatch === null || m.index < bestMatch.index)) {
        bestMatch = { key: def.key, index: m.index, length: m[0].length, matched: m[0] };
      }
    }

    if (!bestMatch) {
      nodes.push(remaining);
      break;
    }

    if (bestMatch.index > 0) {
      nodes.push(remaining.slice(0, bestMatch.index));
    }

    used.add(bestMatch.key);
    nodes.push(
      <Term key={`${bestMatch.key}-${pieceIndex}`} id={bestMatch.key}>
        {bestMatch.matched}
      </Term>
    );
    pieceIndex += 1;
    remaining = remaining.slice(bestMatch.index + bestMatch.length);
  }

  return <>{nodes}</>;
}
