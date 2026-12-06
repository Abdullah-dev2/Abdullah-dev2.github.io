import { describe, expect, it } from 'vitest';
import {
  PROFILE,
  METRICS,
  TECH_MARQUEE,
  CHAPTERS,
  FEATURED_SYSTEMS,
  LAB_PROJECTS,
  SIMULATOR_DATA,
  TIMELINE,
  EDUCATION,
  HONORS,
  CERTIFICATIONS,
} from '../src/data/portfolio';

describe('Portfolio data integrity', () => {
  it('contains verified contact and profile URLs with no placeholders', () => {
    expect(PROFILE.name).toBe('Abdullah Hussien');
    expect(PROFILE.email).toBe('abdullahhussien200377@gmail.com');
    expect(PROFILE.githubUrl).toBe('https://github.com/Abdullah-dev2');
    expect(PROFILE.linkedinUrl).toBe('https://www.linkedin.com/in/abdullah-hussein-0a7334258/');
    expect(PROFILE.domain).toBe('abdullahhussien.me');
    expect(PROFILE.resumePath).toBe('/resume.pdf');
    expect(CHAPTERS.map((c) => c.id)).toEqual(['hero', 'systems', 'lab', 'track', 'contact']);
    expect(TECH_MARQUEE.length).toBeGreaterThanOrEqual(10);
  });

  it('defines 4 flagship systems with simulator ids and zero dead private repo links', () => {
    expect(FEATURED_SYSTEMS).toHaveLength(4);
    const ids = FEATURED_SYSTEMS.map((s) => s.simulatorId);
    expect(ids).toEqual(['adwat-gateway', 'llm-council', 'ai-fitout', 'gocare-suite']);
    for (const sys of FEATURED_SYSTEMS) {
      expect(sys.visibility).toBe('private');
      expect(sys.repoUrl).toBeUndefined();
      expect(sys.highlights.length).toBeGreaterThanOrEqual(3);
      expect(sys.stack.length).toBeGreaterThanOrEqual(3);
      expect(sys.metrics.length).toBeGreaterThanOrEqual(2);
      expect(sys.dossier.problem.length).toBeGreaterThan(20);
      expect(sys.dossier.architecture.length).toBeGreaterThan(20);
      expect(sys.dossier.decisions.length).toBeGreaterThanOrEqual(3);
      expect(sys.dossier.outcomes.length).toBeGreaterThanOrEqual(2);
    }
  });

  it('includes public GitHub and HF Space links for public open-source repos only', () => {
    expect(LAB_PROJECTS).toHaveLength(7);

    const seazera = LAB_PROJECTS.find((p) => p.id === 'seazera');
    expect(seazera?.featuredCv).toBe(true);
    expect(seazera?.category).toBe('Computer Vision');

    const anibot = LAB_PROJECTS.find((p) => p.id === 'anibot');
    expect(anibot?.visibility).toBe('public');
    expect(anibot?.repoUrl).toBe('https://github.com/Abdullah-dev2/Anime-Recommendation-System');
    expect(anibot?.liveUrl).toBe('https://huggingface.co/spaces/Orsted0/Anime-recommender');

    const med = LAB_PROJECTS.find((p) => p.id === 'medical-chatbot');
    expect(med?.visibility).toBe('public');
    expect(med?.repoUrl).toBe('https://github.com/Abdullah-dev2/Medical-Chatbot');

    const yolo = LAB_PROJECTS.find((p) => p.id === 'yolo-gesture');
    expect(yolo?.visibility).toBe('public');
    expect(yolo?.repoUrl).toBe('https://github.com/Abdullah-dev2/YOLO_MODEL');

    const privateLab = LAB_PROJECTS.filter((p) => p.visibility === 'private');
    expect(privateLab.length).toBeGreaterThanOrEqual(3);
    for (const p of privateLab) {
      expect(p.repoUrl).toBeUndefined();
    }
  });

  it('exposes complete simulator presets for all 5 interactive modules', () => {
    expect(SIMULATOR_DATA.adwatGateway.scenarios).toHaveLength(3);
    expect(SIMULATOR_DATA.llmCouncil.prompts).toHaveLength(2);
    for (const prompt of SIMULATOR_DATA.llmCouncil.prompts) {
      expect(prompt.seats).toHaveLength(3);
      expect(prompt.devilsAdvocate.objection.length).toBeGreaterThan(10);
      expect(prompt.chairman.actionItems.length).toBeGreaterThanOrEqual(2);
    }
    expect(SIMULATOR_DATA.aiFitOut.stages).toHaveLength(4);
    expect(SIMULATOR_DATA.goCare.pricingCompetitors.length).toBeGreaterThanOrEqual(3);
    expect(SIMULATOR_DATA.goCare.catalogItems.length).toBeGreaterThanOrEqual(3);
    expect(SIMULATOR_DATA.seazera.classes).toHaveLength(6);
    expect(SIMULATOR_DATA.seazera.models).toHaveProperty('unet');
    expect(SIMULATOR_DATA.seazera.models).toHaveProperty('yolov8m-seg');
  });

  it('exposes complete metrics, timeline, education, honors, and certifications', () => {
    expect(METRICS).toHaveLength(4);
    expect(TIMELINE).toHaveLength(5);
    expect(EDUCATION.institution).toContain('Kafr El-Sheikh University');
    expect(HONORS.length).toBeGreaterThanOrEqual(3);
    expect(CERTIFICATIONS.length).toBeGreaterThanOrEqual(5);
  });
});
