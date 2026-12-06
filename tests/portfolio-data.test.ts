import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENTS,
  ADWAT_IMPACT_OUTCOMES,
  CERTIFICATIONS,
  EXPERIENCE,
  GESTURE_PRESETS,
  HERO_STATS,
  PROFILE,
  PROJECTS,
  SEAZERA_DEMO_DATA,
} from '../src/data/portfolio';

function collectSourceFiles(dir: string): string[] {
  const entries = readdirSync(dir);
  const files: string[] = [];
  for (const entry of entries) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css)$/.test(entry)) {
      files.push(full);
    }
  }
  return files;
}

describe('Portfolio data integrity & NDA confidentiality guard', () => {
  it('matches verified profile facts and spelling', () => {
    expect(PROFILE.name).toBe('Abdullah Hussien');
    expect(PROFILE.email).toBe('abdullahhussien200377@gmail.com');
    expect(PROFILE.githubUrl).toBe('https://github.com/Abdullah-dev2');
    expect(PROFILE.linkedinUrl).toBe('https://www.linkedin.com/in/abdullah-hussein-0a7334258');
    expect(PROFILE.domain).toBe('abdullahhussien.me');
    expect(PROFILE.availability).toContain('Cairo, Egypt');
    expect(PROFILE.resumePath).toBe('/resume.pdf');
  });

  it('aligns experience, metrics, and SeaZera scores strictly with the real CV', () => {
    expect(HERO_STATS).toHaveLength(4);
    expect(ADWAT_IMPACT_OUTCOMES).toHaveLength(4);
    expect(EXPERIENCE.map((e) => e.organization)).toEqual(['Adwat', 'iSchool', 'Hash Plus']);
    expect(EXPERIENCE[0].period).toBe('May 2026 – Present');
    expect(SEAZERA_DEMO_DATA.yoloMap).toBe('93.6%');
    expect(SEAZERA_DEMO_DATA.resnetAccuracy).toBe('84.0%');
    expect(SEAZERA_DEMO_DATA.unetDice).toBe('0.858');
    expect(SEAZERA_DEMO_DATA.unetIou).toBe('0.751');
    expect(GESTURE_PRESETS).toHaveLength(10);
    expect(CERTIFICATIONS).toHaveLength(5);
    expect(ACHIEVEMENTS.some((a) => a.title.includes('7th Place'))).toBe(true);
  });

  it('contains valid public repo & live demo URLs', () => {
    const anibot = PROJECTS.find((p) => p.id === 'anibot');
    expect(anibot?.repoUrl).toBe('https://github.com/Abdullah-dev2/Anime-Recommendation-System');
    expect(anibot?.liveUrl).toBe('https://huggingface.co/spaces/Orsted0/Anime-recommender');

    const med = PROJECTS.find((p) => p.id === 'medical-rag');
    expect(med?.repoUrl).toBe('https://github.com/Abdullah-dev2/Medical-Chatbot');

    const gesture = PROJECTS.find((p) => p.id === 'hand-gesture');
    expect(gesture?.repoUrl).toBe('https://github.com/Abdullah-dev2/YOLO_MODEL');
  });

  it('prevents leaking Adwat client names, internal endpoints, or pricing formulas anywhere in src/', () => {
    const forbiddenPatterns = [
      /\bgocare\b/i,
      /\bwizlly\b/i,
      /\benablr\b/i,
      /\bnayara\b/i,
      /\bmedusa\b/i,
      /\bnice one\b/i,
      /\bfaces saudi\b/i,
      /\bboutique care\b/i,
      /\bnoon ksa\b/i,
      /\babsher\b/i,
      /\/v1\/workspace\//i,
      /\/v1\.5b\/health/i,
      /\/v1\/admin\/security/i,
      /safe_to_wash_tonight/i,
      /zero_hallucinated_sku/i,
      /forwarded-ip/i,
      /refresh-token revocation/i,
      /foundry init/i,
      /18%\s*[–-]\s*22%/i,
      /-5\s*SAR/i,
    ];

    const files = collectSourceFiles(resolve(process.cwd(), 'src'));
    for (const file of files) {
      const content = readFileSync(file, 'utf-8');
      for (const pattern of forbiddenPatterns) {
        expect(content, `Forbidden term ${pattern} found in ${file}`).not.toMatch(pattern);
      }
    }
  });
});
