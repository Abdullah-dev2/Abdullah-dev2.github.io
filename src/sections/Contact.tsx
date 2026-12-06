import { ArrowDownToLine, ArrowUpRight, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolio';
import type { CopyState } from '../lib/hooks';

export interface ContactProps {
  copyState: CopyState;
  onCopyEmail: () => void;
}

export function Contact({ copyState, onCopyEmail }: ContactProps) {
  return (
    <section id="contact" aria-labelledby="contact-heading" className="border-t border-[var(--line)]">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
        <div className="lg:col-span-7" data-reveal>
          <h2 id="contact-heading" className="font-serif text-[clamp(3.4rem,8vw,7rem)] leading-[0.92] tracking-[-0.025em]">
            Let’s <em className="italic text-accent">talk.</em>
          </h2>
          <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-fg-2">
            Hiring for an AI or ML engineering role? I’m open to remote, hybrid or relocation, and happy to
            walk through any of this work in detail.
          </p>
        </div>

        <div className="self-end lg:col-span-5" data-reveal style={{ ['--reveal-delay' as string]: '80ms' }}>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-fg-3">Email</p>
          <button
            type="button"
            onClick={onCopyEmail}
            className="group mt-3 flex w-full items-center justify-between gap-4 border-b border-[var(--line-strong)] pb-4 text-left transition-colors hover:border-fg"
            aria-label={`Copy email address ${PROFILE.email}`}
          >
            <span className="min-w-0 break-all font-mono text-[15px] text-fg sm:text-base">{PROFILE.email}</span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-sm text-fg-2 group-hover:text-fg">
              {copyState === 'copied' ? (
                <>
                  <Check className="h-4 w-4 text-live" aria-hidden="true" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" /> Copy
                </>
              )}
            </span>
          </button>

          <ul className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] text-[15px]">
            <li>
              <a href={`mailto:${PROFILE.email}`} className="flex h-full items-center justify-between gap-2 bg-bg px-5 py-4 transition-colors hover:bg-raise">
                Send an email <ArrowUpRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={PROFILE.resumePath} download={PROFILE.resumeFileName} className="flex h-full items-center justify-between gap-2 bg-bg px-5 py-4 transition-colors hover:bg-raise">
                Résumé (PDF) <ArrowDownToLine className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={PROFILE.linkedinUrl} target="_blank" rel="noopener noreferrer" className="flex h-full items-center justify-between gap-2 bg-bg px-5 py-4 transition-colors hover:bg-raise">
                LinkedIn <ArrowUpRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
            <li>
              <a href={PROFILE.githubUrl} target="_blank" rel="noopener noreferrer" className="flex h-full items-center justify-between gap-2 bg-bg px-5 py-4 transition-colors hover:bg-raise">
                GitHub <ArrowUpRight className="h-4 w-4 text-fg-3" aria-hidden="true" />
              </a>
            </li>
          </ul>
          <p aria-live="polite" className="mt-3 min-h-5 font-mono text-xs text-fg-3">
            {copyState === 'failed' ? 'Clipboard blocked — select the address above to copy it.' : ''}
          </p>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer role="contentinfo" className="border-t border-[var(--line)]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-5 py-8 font-mono text-[11px] text-fg-3 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p>© 2026 {PROFILE.name} · {PROFILE.location}</p>
        <a href="#top" className="ulink self-start hover:text-fg sm:self-auto">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
