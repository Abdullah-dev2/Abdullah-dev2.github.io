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

  it('ships optimized portrait.webp and portrait.jpg assets', () => {
    const webp = resolve(process.cwd(), 'public/portrait.webp');
    const jpg = resolve(process.cwd(), 'public/portrait.jpg');
    expect(existsSync(webp)).toBe(true);
    expect(existsSync(jpg)).toBe(true);
    expect(statSync(webp).size).toBeGreaterThan(5_000);
    expect(statSync(jpg).size).toBeGreaterThan(5_000);
  });

  it('includes GitHub Pages workflow', () => {
    const wfPath = resolve(process.cwd(), '.github/workflows/deploy.yml');
    expect(existsSync(wfPath)).toBe(true);
    expect(readFileSync(wfPath, 'utf-8')).toContain('actions/deploy-pages@v4');
  });
});
