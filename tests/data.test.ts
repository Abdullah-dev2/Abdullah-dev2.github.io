import { describe, expect, it } from 'vitest';
import {
  HEADLINE_METRICS,
  PIPELINE_LAYERS,
  PROFILE,
  PROJECTS,
  ROLES,
  SKILL_GROUPS,
} from '../src/data/portfolio';
import { layoutFor } from '../src/components/LatentSpace';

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
});

describe('Hero network layout', () => {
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
