import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { CopyState } from '../lib/hooks';

export interface ContactProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

export function Contact({ copyState, onCopyEmail }: ContactProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[var(--line)] py-12 sm:py-16 lg:py-24"
    >
      <div className="mx-auto grid max-w-[1240px] gap-6 px-4 sm:gap-10 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-6" data-reveal>
          <h2
            id="contact-heading"
            className="font-display text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] tracking-[-0.045em] text-fg"
          >
            Let’s <em className="not-italic text-accent">talk.</em>
          </h2>
          <p className="mt-5 max-w-[44ch] text-base leading-relaxed text-fg-2 sm:text-lg">
            Email is the fastest way to reach me. I’m happy to walk through any of this work in
            detail.
          </p>
        </div>

        <div className="self-end lg:col-span-6" data-reveal>
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Email</p>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-strong)] pb-4">
            <a
              href={`mailto:${PROFILE.email}`}
              data-testid="contact-email"
              style={{ overflowWrap: 'anywhere' }}
              className="min-w-0 font-mono text-base text-fg hover:text-accent"
            >
              {PROFILE.emailUser}@<wbr />
              {PROFILE.emailDomain}
            </a>
            <button
              type="button"
              onClick={onCopyEmail}
              aria-label={copyState === 'copied' ? 'Email address copied' : 'Copy email address'}
              className="tap-target inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 text-sm text-fg transition-colors hover:border-fg"
            >
              {copyState === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-live" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {copyState === 'failed' ? (
            <p className="mt-2 font-mono text-xs text-fg-2">
              Copy blocked. Select the address above to copy it.
            </p>
          ) : null}

          <ul className="mt-5 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <li>
              <a
                href={`mailto:${PROFILE.email}`}
                className="tap-target flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-raise px-4 py-3 text-fg transition-colors hover:border-[var(--line-strong)]"
              >
                Send an email
                <ArrowUpRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={PROFILE.resumePath}
                download={PROFILE.resumeFileName}
                className="tap-target flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-raise px-4 py-3 text-fg transition-colors hover:border-[var(--line-strong)]"
              >
                Download résumé (PDF)
                <ArrowDownToLine className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tap-target flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-raise px-4 py-3 text-fg transition-colors hover:border-[var(--line-strong)]"
              >
                LinkedIn
                <ArrowUpRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tap-target flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-raise px-4 py-3 text-fg transition-colors hover:border-[var(--line-strong)]"
              >
                GitHub
                <ArrowUpRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const year = typeof __BUILD_YEAR__ === 'number' ? __BUILD_YEAR__ : 2026;
  return (
    <footer role="contentinfo" className="border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-8 font-mono text-xs text-fg-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-8">
        <p>
          © {year} {PROFILE.name} · {PROFILE.location}
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <a
            href={PROFILE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ulink hover:text-fg"
          >
            Site source
          </a>
          <a href="#top" className="ulink hover:text-fg">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
