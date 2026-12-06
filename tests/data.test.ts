import { describe, expect, it } from 'vitest';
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
