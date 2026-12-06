import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

describe('Deployment and static asset scaffold', () => {
  it('configures public/CNAME for abdullahhussien.me', () => {
    const cnamePath = resolve(process.cwd(), 'public/CNAME');
    expect(existsSync(cnamePath)).toBe(true);
    expect(readFileSync(cnamePath, 'utf-8').trim()).toBe('abdullahhussien.me');
  });

  it('ships Abdullah Hussien real 2-page PDF CV at public/resume.pdf', () => {
    const pdfPath = resolve(process.cwd(), 'public/resume.pdf');
    expect(existsSync(pdfPath)).toBe(true);
    const header = readFileSync(pdfPath).subarray(0, 5).toString('ascii');
    expect(header).toBe('%PDF-');
    expect(statSync(pdfPath).size).toBeGreaterThan(20_000);
  });

  it('ships the avatar and portrait image assets', () => {
    for (const file of ['public/avatar.webp', 'public/portrait.jpg']) {
      const path = resolve(process.cwd(), file);
      expect(existsSync(path)).toBe(true);
      expect(statSync(path).size).toBeGreaterThan(2_000);
    }
    expect(existsSync(resolve(process.cwd(), 'public/portrait.webp'))).toBe(false);
  });

  it('includes GitHub Pages workflow', () => {
    const wfPath = resolve(process.cwd(), '.github/workflows/deploy.yml');
    expect(existsSync(wfPath)).toBe(true);
    expect(readFileSync(wfPath, 'utf-8')).toContain('actions/deploy-pages@v4');
  });
});
