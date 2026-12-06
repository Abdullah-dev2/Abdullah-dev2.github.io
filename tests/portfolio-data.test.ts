import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ACHIEVEMENTS,
  ADWAT_ROLE,
  ADWAT_TRACKS,
  CERTIFICATIONS,
  EARLIER_ROLES,
  HERO_METRICS,
  PROFILE,
  PROJECTS,
  PUBLICATION,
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

describe('Portfolio v3 data integrity & NDA confidentiality guard', () => {
  it('matches verified profile facts and links', () => {
    expect(PROFILE.name).toBe('Abdullah Hussien');
    expect(PROFILE.email).toBe('abdullahhussien200377@gmail.com');
    expect(PROFILE.githubUrl).toBe('https://github.com/Abdullah-dev2');
    expect(PROFILE.linkedinUrl).toBe('https://www.linkedin.com/in/abdullah-hussein-0a7334258');
    expect(PROFILE.domain).toBe('abdullahhussien.me');
    expect(PROFILE.location).toBe('Cairo, Egypt');
    expect(PROFILE.resumePath).toBe('/resume.pdf');
  });

  it('orders roles reverse-chronologically and keeps curated high-signal projects', () => {
    expect(HERO_METRICS).toHaveLength(4);
    expect(ADWAT_ROLE.period).toBe('May 2026 – Present');
    expect(ADWAT_TRACKS).toHaveLength(4);
    expect(EARLIER_ROLES.map((r) => r.organization)).toEqual(['iSchool', 'Hash Plus']);
    expect(PROJECTS.map((p) => p.id)).toEqual(['anibot', 'seazera', 'medical-rag']);
    expect(PUBLICATION.title).toContain('Hand Gesture');
    expect(CERTIFICATIONS).toHaveLength(5);
    expect(ACHIEVEMENTS.some((a) => a.title.includes('ECPC'))).toBe(true);
  });

  it('keeps verified SeaZera metrics and live/repo URLs', () => {
    const anibot = PROJECTS.find((p) => p.id === 'anibot');
    expect(anibot?.liveUrl).toBe('https://huggingface.co/spaces/Orsted0/Anime-recommender');
    expect(anibot?.repoUrl).toBe('https://github.com/Abdullah-dev2/Anime-Recommendation-System');

    const seazera = PROJECTS.find((p) => p.id === 'seazera');
    expect(seazera?.metrics.map((m) => m.value)).toEqual(['93.6%', '84.0%', '0.858', '0.751']);

    const med = PROJECTS.find((p) => p.id === 'medical-rag');
    expect(med?.repoUrl).toBe('https://github.com/Abdullah-dev2/Medical-Chatbot');
  });

  it('prevents leaking Adwat client names, internal endpoints, or pricing formulas in src/', () => {
    const forbiddenPatterns = [
      /\bgocare\b/i,
      /\bwizlly\b/i,
      /\benablr\b/i,
      /\bnayara\b/i,
      /\bmedusa\b/i,
      /\bdoppler\b/i,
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
