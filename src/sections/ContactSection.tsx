import {
  ArrowDownToLine,
  ArrowUpRight,
  Check,
  Command,
  Copy,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { MagneticButton } from '../components/ui/MagneticButton';
import { PROFILE } from '../data/portfolio';
import { soundEngine } from '../lib/audio';

export interface ContactSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  onOpenPalette: () => void;
}

/**
 * Act 05 Contact Finale & Footer:
 * Oversized kinetic Syne + Instrument Serif closing invitation over an ambient
 * ember radial backdrop, paired with magnetic clipboard copy, direct links,
 * and a minimal engineering telemetry footer.
 */
export function ContactSection({
  onCopyEmail,
  emailCopied,
  onOpenPalette,
}: ContactSectionProps) {
  return (
    <>
      <section
        id="contact"
        aria-labelledby="contact-heading"
        className="relative overflow-hidden border-t border-[var(--border-hairline)] bg-void py-24 sm:py-32"
      >
        {/* Subtle ambient radial ember backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(62% 56% at 24% 58%, rgba(255, 92, 26, 0.14) 0%, rgba(255, 92, 26, 0.04) 44%, rgba(7, 8, 10, 0) 78%)',
          }}
        />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 lg:pr-36">
          <div className="max-w-4xl">
            <h2
              id="contact-heading"
              className="font-display text-[clamp(2.75rem,6.5vw,5.75rem)] font-extrabold leading-[0.95] tracking-[-0.03em] text-bone text-balance"
            >
              Let&apos;s build something{' '}
              <em className="font-serif text-[1.06em] font-normal italic tracking-[-0.015em] text-signal">
                real.
              </em>
            </h2>

            <p className="mt-6 max-w-[60ch] text-base leading-relaxed text-slate sm:text-lg">
              Open for AI systems engineering, multi-agent reasoning pipelines,
              and resilient full-stack architecture across production teams.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <MagneticButton
                variant="primary"
                cursorLabel={emailCopied ? 'COPIED' : 'COPY'}
                aria-label={
                  emailCopied
                    ? `Copy email — ${PROFILE.email} ready in clipboard`
                    : `Copy email (${PROFILE.email})`
                }
                onClick={onCopyEmail}
                className="h-12 px-6 text-sm"
              >
                {emailCopied ? (
                  <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{emailCopied ? 'Copied' : 'Copy email'}</span>
                <span className="hidden font-mono text-xs opacity-85 sm:inline">
                  · {PROFILE.email}
                </span>
              </MagneticButton>

              <MagneticButton
                as="a"
                href={`mailto:${PROFILE.email}`}
                variant="secondary"
                cursorLabel="EMAIL"
                onClick={() => soundEngine.playTick()}
                className="h-12 px-5 text-sm"
              >
                <Mail className="h-4 w-4 text-signal" aria-hidden="true" />
                <span>Send email</span>
              </MagneticButton>
            </div>

            <p
              data-testid="contact-copy-status"
              aria-live="polite"
              className="mt-3.5 min-h-5 font-mono text-xs text-telemetry"
            >
              {emailCopied
                ? `${PROFILE.email} is ready in your clipboard.`
                : ''}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--border-hairline)] pt-7">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="GITHUB"
                onMouseEnter={() => soundEngine.playTick()}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-plate px-4 py-2 text-sm font-medium text-bone transition-colors hover:border-[var(--border-strong)] hover:bg-steel"
              >
                <Github className="h-4 w-4 text-signal" aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="LINKEDIN"
                onMouseEnter={() => soundEngine.playTick()}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-plate px-4 py-2 text-sm font-medium text-bone transition-colors hover:border-[var(--border-strong)] hover:bg-steel"
              >
                <Linkedin className="h-4 w-4 text-signal" aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
              </a>

              <a
                href={PROFILE.resumePath}
                download
                data-cursor="RESUME"
                onMouseEnter={() => soundEngine.playTick()}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-plate px-4 py-2 text-sm font-medium text-bone transition-colors hover:border-[var(--border-strong)] hover:bg-steel"
              >
                <ArrowDownToLine
                  className="h-4 w-4 text-telemetry"
                  aria-hidden="true"
                />
                <span>Resume PDF</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer
        role="contentinfo"
        className="border-t border-[var(--border-hairline)] bg-void py-8"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:pr-36">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-display text-sm font-bold text-bone">
              {PROFILE.name}
            </span>
            <span className="font-mono text-xs text-slate">
              {PROFILE.domain}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="font-mono text-xs text-slate">
              React 19 · GSAP · Three.js · Lenis
            </span>

            <button
              type="button"
              onClick={() => {
                soundEngine.playTick();
                onOpenPalette();
              }}
              data-cursor="PALETTE"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-steel/70 px-3.5 py-1.5 font-mono text-xs text-slate transition-colors hover:border-[var(--border-strong)] hover:text-bone"
            >
              <Command className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              <span>Press ⌘K anywhere</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
