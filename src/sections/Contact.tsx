import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react';
import type { MouseEvent } from 'react';
import { PROFILE } from '../data/profile';
import type { CopyState } from '../lib/hooks';
import { prefersReducedMotion } from '../lib/motion';

export interface ContactProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

export function Contact({ copyState, onCopyEmail }: ContactProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 pb-8 pt-2 sm:pb-12 sm:pt-4"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-8">
        <div
          data-reveal
          className="grid gap-6 rounded-2xl border border-[var(--line-strong)] bg-bg/84 p-5 backdrop-blur-md sm:p-7 lg:grid-cols-12 lg:items-center"
        >
          <div className="lg:col-span-5">
            <h2
              id="contact-heading"
              className="font-display text-[clamp(2.25rem,5vw,3.5rem)] font-bold leading-[0.94] tracking-[-0.04em] text-fg"
            >
              Let’s <em className="not-italic text-accent">talk.</em>
            </h2>
            <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-fg-2 sm:text-base">
              Email is the fastest way to reach me. I’m happy to walk through any of this work in detail.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line-strong)] bg-raise/75 px-3.5 py-2.5 sm:px-4">
              <a
                href={`mailto:${PROFILE.email}`}
                data-testid="contact-email"
                style={{ overflowWrap: 'anywhere' }}
                className="min-w-0 font-mono text-sm text-fg hover:text-accent sm:text-base"
              >
                {PROFILE.emailUser}@<wbr />
                {PROFILE.emailDomain}
              </a>
              <button
                type="button"
                onClick={onCopyEmail}
                aria-label={copyState === 'copied' ? 'Email address copied' : 'Copy email address'}
                className="tap-target inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-bg px-3.5 text-xs font-medium text-fg transition-colors hover:border-fg sm:text-sm"
              >
                {copyState === 'copied' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-live" aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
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

            <ul className="mt-3 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              <li>
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full bg-accent px-4 font-semibold text-bg transition-colors hover:bg-accent-soft"
                >
                  Send an email
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={PROFILE.resumePath}
                  download={PROFILE.resumeFileName}
                  className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-raise px-4 text-fg transition-colors hover:border-fg"
                >
                  Résumé (PDF)
                  <ArrowDownToLine className="h-3.5 w-3.5 text-fg-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-raise px-4 text-fg transition-colors hover:border-[var(--line-strong)]"
                >
                  LinkedIn
                  <ArrowUpRight className="h-3.5 w-3.5 text-fg-3" aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tap-target inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--line)] bg-raise px-4 text-fg transition-colors hover:border-[var(--line-strong)]"
                >
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5 text-fg-3" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const year = typeof __BUILD_YEAR__ === 'number' ? __BUILD_YEAR__ : 2026;

  const handleBackToTop = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      if (window.location.hash) {
        window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
      }
    }
  };

  return (
    <footer role="contentinfo" className="relative z-10 border-t border-[var(--line)] bg-bg/85 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 font-mono text-xs text-fg-3 sm:flex-row sm:items-center sm:justify-between sm:px-8 sm:py-6">
        <p>
          © {year} {PROFILE.name} · {PROFILE.location}
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <a
            href={PROFILE.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="tap-target ulink inline-flex items-center hover:text-fg"
          >
            Site source
          </a>
          <a
            href="#top"
            onClick={handleBackToTop}
            className="tap-target ulink inline-flex items-center hover:text-fg"
          >
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
