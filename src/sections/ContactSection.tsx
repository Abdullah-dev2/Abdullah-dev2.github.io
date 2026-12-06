import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Github,
  Linkedin,
  Mail,
} from 'lucide-react';
import { EDUCATION, PROFILE } from '../data/portfolio';
import { MagneticButton } from '../components/ui/MagneticButton';
import { SpotlightCard } from '../components/ui/SpotlightCard';

export interface ContactSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
}

export function ContactSection({ onCopyEmail, emailCopied }: ContactSectionProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Direct human contact invitation */}
          <div className="lg:col-span-7">
            <h2
              id="contact-heading"
              className="text-balance font-display text-[clamp(2.25rem,5vw,3.9rem)] font-extrabold leading-[1.04] tracking-[-0.03em] text-ink"
            >
              Let&apos;s work together.
            </h2>
            <p className="mt-4 max-w-[46ch] text-pretty text-base leading-relaxed text-ink-secondary sm:text-lg">
              Looking for an AI Engineer who cares about accuracy, speed, clean tests, and clear
              communication? I&apos;d love to hear from your team.
            </p>

            {/* Always-visible selectable email address on every viewport including 390px */}
            <p className="mt-6 font-mono text-sm font-medium text-ink select-all sm:text-base">
              {PROFILE.email}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <MagneticButton variant="primary" onClick={onCopyEmail}>
                {emailCopied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Email copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </MagneticButton>

              <MagneticButton
                as="a"
                href={`mailto:${PROFILE.email}`}
                variant="secondary"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send email</span>
              </MagneticButton>
            </div>
          </div>

          {/* Right: Balanced Quick Recruiter Snapshot plate (no empty 45% void) */}
          <SpotlightCard as="aside" aria-label="Recruiter quick summary" className="p-6 sm:p-7 lg:col-span-5">
            <h3 className="font-display text-lg font-bold text-ink">
              Quick recruiter snapshot
            </h3>

            <dl className="mt-4 divide-y divide-[var(--border-hairline)] text-sm">
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Target roles</dt>
                <dd className="text-right font-medium text-ink">AI / ML / Full-Stack</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Location</dt>
                <dd className="text-right font-medium text-ink">{PROFILE.location}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Work mode</dt>
                <dd className="text-right font-medium text-ink">Remote, hybrid or relocation</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-2.5">
                <dt className="text-ink-muted">Degree</dt>
                <dd className="text-right font-medium text-ink">
                  {EDUCATION.degree} (2025)
                </dd>
              </div>
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={PROFILE.resumePath}
                download="Abdullah-Hussien-CV.pdf"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-cobalt-soft px-3 py-2 text-xs font-semibold text-cobalt transition-colors hover:bg-cobalt hover:text-white"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Resume PDF</span>
              </a>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-cobalt/50 hover:text-cobalt"
              >
                <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>LinkedIn</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-[var(--border-strong)] bg-white px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-cobalt/50 hover:text-cobalt"
              >
                <Github className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer
      role="contentinfo"
      className="relative z-10 border-t border-[var(--border-hairline)] bg-white/75 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:px-6 lg:px-8">
        <p>
          &copy; 2026 <span className="font-semibold text-ink">{PROFILE.name}</span> ·{' '}
          {PROFILE.domain}
        </p>

        <div className="flex flex-wrap items-center gap-5 font-medium text-ink-secondary">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-cobalt hover:underline"
          >
            GitHub
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-cobalt hover:underline"
          >
            LinkedIn
          </a>
          <a
            href={PROFILE.resumePath}
            download="Abdullah-Hussien-CV.pdf"
            className="transition-colors hover:text-cobalt hover:underline"
          >
            Resume (PDF)
          </a>
        </div>
      </div>
    </footer>
  );
}
