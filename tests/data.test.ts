import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { PROFILE, HEADLINE } from '../src/data/profile';
import { CASE_STUDIES, AI_PLATFORM_CARD, COUNCIL_NUMBERS } from '../src/data/caseStudies';
import { PIPELINE_LAYERS } from '../src/data/layers';
import { EXPERIENCE, EDUCATION, RECOGNITION, CERTIFICATIONS, SKILL_GROUPS } from '../src/data/about';
import { GLOSSARY } from '../src/data/glossary';
import { CATALOG_ITEMS } from '../src/data/labs/catalog';
import { SEAZERA_STEPS } from '../src/data/labs/seazera';
import { buildNetwork, mulberry32 } from '../src/lib/scenes';
import { pickParticleCount } from '../src/lib/latentField';

function walkFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walkFiles(full));
    else if (full.endsWith('.ts') || full.endsWith('.tsx')) out.push(full);
  }
  return out;
}

describe('v2 data model and fact ledger (T1.1)', () => {
  const validSources = new Set(['resume', 'portfolio', 'repo', 'owner']);

  it('uses real, secure profile links and canonical name', () => {
    expect(PROFILE.name).toBe('Abdullah Hussien');
    expect(PROFILE.alternateName).toBe('Abdullah Hussein');
    expect(PROFILE.portraitJpg).toBe('/portrait.jpg');
    expect('portrait' in PROFILE).toBe(false);
    expect(PROFILE.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
    expect(PROFILE.githubUrl).toBe('https://github.com/Abdullah-dev2');
    expect(PROFILE.linkedinUrl).toMatch(/^https:\/\/www\.linkedin\.com\/in\//);
  });

  it('sets a valid source on every headline and case-study metric', () => {
    expect(HEADLINE).toHaveLength(4);
    for (const m of HEADLINE) expect(validSources.has(m.source)).toBe(true);
    for (const c of CASE_STUDIES) {
      for (const m of c.results) expect(validSources.has(m.source)).toBe(true);
      for (const d of c.decisions) expect(validSources.has(d.source)).toBe(true);
    }
  });

  it('contains no placeholders, tilapia, or unqualified 50× anywhere in src/data/**', () => {
    const files = walkFiles(resolve(process.cwd(), 'src/data'));
    for (const file of files) {
      const text = readFileSync(file, 'utf-8');
      expect(text, file).not.toMatch(/\[OWNER INPUT|TODO|TBD/);
      expect(text.toLowerCase(), file).not.toContain('tilapia');
      for (const match of text.matchAll(/50×/g)) {
        const idx = match.index ?? 0;
        const before = text.slice(Math.max(0, idx - 12), idx).toLowerCase();
        expect(before, `${file} @ ${idx}`).toMatch(/up to\s+$/);
      }
    }
  });

  it('validates case-study structure, unique slugs, and no Medical-Chatbot links', () => {
    const slugs = new Set<string>();
    for (const c of CASE_STUDIES) {
      expect(slugs.has(c.slug)).toBe(false);
      slugs.add(c.slug);
      expect(c.plain.length).toBeGreaterThan(10);
      expect(c.plain.length).toBeLessThanOrEqual(160);
      expect(c.built.length).toBeGreaterThanOrEqual(c.slug === 'hand-gesture-yolov5' ? 1 : 2);
      expect(c.layers.length).toBeGreaterThanOrEqual(1);
      for (const link of c.links) {
        expect(link.href).toMatch(/^https:\/\//);
        expect(link.href.toLowerCase()).not.toContain('medical-chatbot');
      }
    }
    expect(AI_PLATFORM_CARD.layers).toEqual(['production']);
    expect(COUNCIL_NUMBERS.councilMinRatio).toBe(3.6);
    expect(COUNCIL_NUMBERS.councilMaxRatio).toBe(4.1);
    expect(COUNCIL_NUMBERS.pdfCostBefore).toBe(0.83);
    expect(COUNCIL_NUMBERS.pdfCostAfter).toBe(0.5);
  });

  it('keeps layers, about, skills, glossary and labs complete', () => {
    expect(PIPELINE_LAYERS.map((l) => l.name)).toEqual(['Data', 'Embeddings', 'Models', 'Evaluation', 'Production']);
    expect(EXPERIENCE.map((e) => e.org)).toEqual(['Adwat', 'iSchool', 'Hash Plus']);
    expect(EDUCATION.school).toBe('Kafr El-Sheikh University');
    for (const group of SKILL_GROUPS) expect(group.items.length).toBeGreaterThan(2);
    expect(RECOGNITION.length).toBe(4);
    expect(CERTIFICATIONS.length).toBe(5);
    expect(Object.keys(GLOSSARY).length).toBe(13);
    expect(CATALOG_ITEMS.filter((i) => i.lang === 'en')).toHaveLength(8);
    expect(CATALOG_ITEMS.filter((i) => i.lang === 'ar')).toHaveLength(8);
    expect(SEAZERA_STEPS).toHaveLength(3);
  });
});

describe('Hero network engine (T1.2)', () => {
  it('builds finite particle geometry with anchors for every layer', () => {
    const count = 2000;
    const net = buildNetwork(count, PIPELINE_LAYERS, mulberry32(7));
    expect(net.shape.pos).toHaveLength(count * 3);
    expect(net.shape.col).toHaveLength(count * 4);
    expect(net.shape.pos.every(Number.isFinite)).toBe(true);
    expect(net.shape.col.every(Number.isFinite)).toBe(true);
    PIPELINE_LAYERS.forEach((_, i) => expect(net.shape.anchors[`layer-${i}`]).toBeDefined());
  });

  it('selects 6000 or 10000 particles depending on hardware', () => {
    expect([6000, 10000]).toContain(pickParticleCount());
  });
});
