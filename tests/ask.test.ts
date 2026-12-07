import { describe, expect, it } from 'vitest';
import { ANSWERS, SUGGESTED } from '../src/data/answers';
import { askNetwork, MIN_SCORE } from '../src/lib/ask';

describe('Ask the network (in-browser retrieval)', () => {
  const cases: [string, string][] = [
    ['Why should we hire you?', 'hire'],
    ['why would I hire him', 'hire'],
    ['what is your biggest achievement', 'impact'],
    ['how fast is the recommender latency', 'impact'],
    ['do you speak arabic', 'arabic'],
    ['عربي', 'arabic'],
    ['are you open to remote work', 'availability'],
    ['where are you based', 'availability'],
    ['can you relocate to Berlin', 'availability'],
    ['what is your email', 'contact'],
    ['experience with RAG and agents', 'llm'],
    ['have you used YOLO', 'vision'],
    ['how do you evaluate models', 'evaluation'],
    ['what degree do you have', 'education'],
    ['did you teach students', 'teaching'],
    ['what tools do you use', 'stack'],
    ['any certifications', 'awards'],
    ['how does this website work', 'site'],
    ['are you a chatbot', 'site'],
    ['tell me about yourself', 'about'],
    ['where do you work now', 'now'],
    ['how many years of experience do you have', 'experience'],
    ['can I see your resume pdf and github code', 'code'],
    ['من أنت', 'about'],
    ['لماذا نوظفك', 'hire'],
    ['السفر والعمل عن بعد', 'availability'],
  ];

  it.each(cases)('routes "%s" to %s', (query, id) => {
    const result = askNetwork(query);
    expect(result.entry?.id).toBe(id);
    expect(result.score).toBeGreaterThanOrEqual(MIN_SCORE);
  });

  it('scores exact questions at >= 0.95 cosine', () => {
    expect(askNetwork('Why should we hire you?').score).toBeGreaterThanOrEqual(0.95);
    expect(askNetwork('How much experience do you have?').score).toBeGreaterThanOrEqual(0.95);
  });

  it('admits it does not know instead of guessing', () => {
    for (const q of ['what is the capital of france', 'banana', '', '???']) {
      expect(askNetwork(q).entry, q).toBeNull();
    }
  });

  it('answers every suggested chip with its own entry', () => {
    for (const id of SUGGESTED) {
      const entry = ANSWERS.find((a) => a.id === id)!;
      expect(entry).toBeDefined();
      expect(askNetwork(entry.question).entry?.id).toBe(id);
    }
  });

  it('never renders placeholders and keeps ids unique', () => {
    const ids = new Set<string>();
    for (const a of ANSWERS) {
      expect(ids.has(a.id)).toBe(false);
      ids.add(a.id);
      expect(a.answer).not.toMatch(/TODO|TBD|OWNER INPUT|undefined/);
      if (a.layer !== undefined) expect(a.layer).toBeGreaterThanOrEqual(0);
      if (a.layer !== undefined) expect(a.layer).toBeLessThanOrEqual(5);
    }
  });
});
