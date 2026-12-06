import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import {
  CHAPTERS,
  CONCEPTS,
  DATA_TOKENS,
  HEADLINE_METRICS,
  PIPELINE_LAYERS,
  PROFILE,
  PROJECTS,
  ROLES,
  SKILL_GROUPS,
} from '../src/data/portfolio';
import { PROFILE as PROFILE_V2, HEADLINE } from '../src/data/profile';
import { CASE_STUDIES, AI_PLATFORM_CARD, COUNCIL_NUMBERS } from '../src/data/caseStudies';
import { PIPELINE_LAYERS as LAYERS_V2 } from '../src/data/layers';
import { EXPERIENCE, EDUCATION, RECOGNITION, CERTIFICATIONS } from '../src/data/about';
import { GLOSSARY } from '../src/data/glossary';
import { CATALOG_ITEMS } from '../src/data/labs/catalog';
import { SEAZERA_STEPS } from '../src/data/labs/seazera';
import { layoutFor } from '../src/components/LatentSpace';
import { stageFromCenters } from '../src/lib/stage';
import { barSpecs, buildBars, buildClusters, buildFlow, buildNetwork, flowPoint, mulberry32, type Shape } from '../src/lib/scenes';

describe('Portfolio data', () => {
  it('uses real, secure profile links', () => {
    expect(PROFILE.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]+$/);
    expect(PROFILE.githubUrl).toBe('https://github.com/Abdullah-dev2');
    expect(PROFILE.linkedinUrl).toMatch(/^https:\/\/www\.linkedin\.com\/in\//);
  });

  it('only links projects to public https URLs', () => {
    for (const project of PROJECTS) {
      for (const url of [project.repoUrl, project.liveUrl].filter(Boolean)) {
        expect(url).toMatch(/^https:\/\//);
      }
    }
  });

  it('drops the gesture project from the site', () => {
    expect(PROJECTS.map((p) => p.id)).toEqual(['seazera', 'anibot', 'medical-rag']);
  });

  it('keeps the current role first and dated', () => {
    expect(ROLES[0].org).toBe('Adwat');
    expect(ROLES[0].current).toBe(true);
    for (const role of ROLES) expect(role.period).toMatch(/20\d\d/);
  });

  it('has four headline metrics with labels and context', () => {
    expect(HEADLINE_METRICS).toHaveLength(4);
    for (const m of HEADLINE_METRICS) {
      expect(m.value).toBeGreaterThan(0);
      expect(m.label.length).toBeGreaterThan(3);
      expect(m.detail.length).toBeGreaterThan(3);
    }
  });

  it('describes the hero network as a five-stage pipeline', () => {
    expect(PIPELINE_LAYERS.map((l) => l.name)).toEqual(['Data', 'Embeddings', 'Models', 'Evaluation', 'Production']);
    for (const layer of PIPELINE_LAYERS) {
      expect(layer.nodes).toBeGreaterThan(0);
      expect(layer.color.every((c) => c >= 0 && c <= 1)).toBe(true);
    }
  });

  it('groups skills without empty buckets', () => {
    for (const group of SKILL_GROUPS) expect(group.items.length).toBeGreaterThan(2);
  });

  it('has one short chapter per pipeline layer, in order', () => {
    expect(CHAPTERS.map((c) => c.layer)).toEqual(PIPELINE_LAYERS.map((l) => l.name));
    CHAPTERS.forEach((chapter, i) => {
      expect(chapter.stage).toBe(i + 1);
      expect(chapter.stats.length).toBeGreaterThan(0);
      expect(chapter.body.split(/\s+/).length).toBeLessThan(45);
    });
  });

  it('pairs every data word with a real concept in both languages', () => {
    for (const token of DATA_TOKENS) expect(CONCEPTS[token.concept]).toBeDefined();
    CONCEPTS.forEach((_, k) => {
      const langs = DATA_TOKENS.filter((t) => t.concept === k).map((t) => t.lang).sort();
      expect(langs).toEqual(['ar', 'en']);
    });
  });

  it('gives every project a one-line summary', () => {
    for (const project of PROJECTS) {
      expect(project.short.length).toBeGreaterThan(20);
      expect(project.short.length).toBeLessThan(140);
    }
  });
});

describe('Scroll stage', () => {
  const centers = [450, 1350, 2250];

  it('clamps before the first and after the last section', () => {
    expect(stageFromCenters(0, centers)).toBe(0);
    expect(stageFromCenters(9999, centers)).toBe(2);
    expect(stageFromCenters(100, [])).toBe(0);
  });

  it('interpolates between neighbouring sections', () => {
    expect(stageFromCenters(450, centers)).toBe(0);
    expect(stageFromCenters(900, centers)).toBeCloseTo(0.5);
    expect(stageFromCenters(1350, centers)).toBeCloseTo(1);
    expect(stageFromCenters(2025, centers)).toBeCloseTo(1.75);
  });
});

describe('Particle scenes', () => {
  const count = 2000;

  function expectFinite(shape: Shape) {
    expect(shape.pos).toHaveLength(count * 3);
    expect(shape.col).toHaveLength(count * 4);
    expect(shape.pos.every(Number.isFinite)).toBe(true);
    expect(shape.col.every(Number.isFinite)).toBe(true);
  }

  it('builds the network with a label anchor per layer', () => {
    const net = buildNetwork(count, PIPELINE_LAYERS, mulberry32(7));
    expectFinite(net.shape);
    PIPELINE_LAYERS.forEach((_, i) => expect(net.shape.anchors[`layer-${i}`]).toBeDefined());
  });

  it('draws the evaluation bars to scale', () => {
    const [council, single, before, now] = barSpecs();
    expect(council.h / single.h).toBeCloseTo(4.1);
    expect(now.h / before.h).toBeCloseTo(2000 / 479);
    expectFinite(buildBars(count, mulberry32(3)));
  });

  it('puts each word in the cluster of its meaning', () => {
    const owner = new Int16Array(count).map((_, i) => (i % 10 === 0 ? -1 : i % DATA_TOKENS.length));
    const shape = buildClusters(count, DATA_TOKENS, owner, mulberry32(5));
    expectFinite(shape);
    CONCEPTS.forEach((_, k) => expect(shape.anchors[`cluster-${k}`]).toBeDefined());
  });

  it('keeps request packets moving along finite paths', () => {
    const shape = buildFlow(count, mulberry32(9));
    expectFinite(shape);
    expect(shape.flow).toBeDefined();
    const out = new Float32Array(3);
    for (let i = 0; i < count; i += 97) {
      flowPoint(shape, i, 12.5, out);
      expect(Array.from(out).every(Number.isFinite)).toBe(true);
    }
  });
});

describe('Scene layout', () => {
  it('sits in the right half on desktop', () => {
    const lay = layoutFor(1440, 900);
    expect(lay.cx).toBeGreaterThan(0.3);
    expect(lay.height).toBeGreaterThan(0.5);
    expect(lay.height).toBeLessThanOrEqual(1.6);
  });

  it('centres above the text on phones', () => {
    const lay = layoutFor(375, 360);
    expect(lay.cx).toBe(0);
    expect(lay.height).toBeLessThanOrEqual(1.5);
  });
});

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

  it('sets a valid source on every headline and case-study metric', () => {
    expect(HEADLINE).toHaveLength(4);
    for (const m of HEADLINE) expect(validSources.has(m.source)).toBe(true);
    for (const c of CASE_STUDIES) {
      for (const m of c.results) expect(validSources.has(m.source)).toBe(true);
      for (const d of c.decisions) expect(validSources.has(d.source)).toBe(true);
    }
  });

  it('uses canonical spelling and alternateName in PROFILE', () => {
    expect(PROFILE_V2.name).toBe('Abdullah Hussien');
    expect(PROFILE_V2.alternateName).toBe('Abdullah Hussein');
    expect(PROFILE_V2.portraitJpg).toBe('/portrait.jpg');
    expect('portrait' in PROFILE_V2).toBe(false);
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

  it('keeps layers, about, glossary and labs complete', () => {
    expect(LAYERS_V2).toHaveLength(5);
    expect(EXPERIENCE.map((e) => e.org)).toEqual(['Adwat', 'iSchool', 'Hash Plus']);
    expect(EDUCATION.school).toBe('Kafr El-Sheikh University');
    expect(RECOGNITION.length).toBe(4);
    expect(CERTIFICATIONS.length).toBe(5);
    expect(Object.keys(GLOSSARY).length).toBe(13);
    expect(CATALOG_ITEMS.filter((i) => i.lang === 'en')).toHaveLength(8);
    expect(CATALOG_ITEMS.filter((i) => i.lang === 'ar')).toHaveLength(8);
    expect(SEAZERA_STEPS).toHaveLength(3);
  });
});
