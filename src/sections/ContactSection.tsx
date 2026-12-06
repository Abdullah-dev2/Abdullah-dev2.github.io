import { ArrowUpRight, Check, Copy, Download, Mail } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

export interface ContactSectionProps {
  onCopyEmail: () => void;
  emailCopied: boolean;
  copyError: boolean;
}

export function ContactSection({
  onCopyEmail,
  emailCopied,
  copyError,
}: ContactSectionProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-10 py-10 sm:py-14"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="border-t border-[var(--rule-strong)] pt-9 pb-2">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <h2
                id="contact-heading"
                className="text-balance text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-4xl"
              >
                Get in touch
              </h2>
              <p className="mt-3 max-w-[50ch] text-pretty text-base leading-relaxed text-ink-secondary">
                I&apos;m open to AI engineering, ML engineering, and full-stack AI roles, remote,
                hybrid, or relocating. If you&apos;re hiring or want to talk through my work, send
                me an email.
              </p>

              <p className="mt-5 font-mono text-sm font-medium text-ink select-all sm:text-base">
                {PROFILE.email}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onCopyEmail}
                  className="inline-flex items-center gap-2 rounded-md bg-navy px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-hover active:scale-[0.98]"
                >
                  {emailCopied ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Email copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Copy email</span>
                    </>
                  )}
                </button>

                <a
                  href={`mailto:${PROFILE.email}`}
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--rule-strong)] bg-surface/90 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-navy/50 hover:text-navy"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Send email</span>
                </a>

                <a
                  href={PROFILE.resumePath}
                  download="Abdullah-Hussien-CV.pdf"
                  className="inline-flex items-center gap-2 rounded-md border border-[var(--rule-strong)] bg-surface/90 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-navy/50 hover:text-navy"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Download resume</span>
                </a>
              </div>

              {copyError ? (
                <p role="alert" className="mt-3 text-xs font-medium text-oxblood">
                  Clipboard access was blocked. Copy {PROFILE.email} above or use Send email.
                </p>
              ) : null}
            </div>

            <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[var(--rule)] pt-5 text-sm lg:col-span-4 lg:grid-cols-1 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div>
                <dt className="text-xs text-ink-muted">Location</dt>
                <dd className="mt-0.5 font-medium text-ink">{PROFILE.location}</dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">Links</dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-4 font-medium text-ink">
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-navy hover:underline"
                  >
                    <span>LinkedIn</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  </a>
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 transition-colors hover:text-navy hover:underline"
                  >
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-ink-muted" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer
      role="contentinfo"
      className="relative z-10 border-t border-[var(--rule)] bg-paper/85 backdrop-blur-sm"
    >
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-4 py-6 text-xs text-ink-muted sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <p>&copy; 2026 {PROFILE.name}</p>
        <div className="flex flex-wrap items-center gap-5 font-medium text-ink-secondary">
          <a
            href={PROFILE.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 py-2 -my-2 transition-colors hover:text-navy hover:underline"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />
          </a>
          <a
            href={PROFILE.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 py-2 -my-2 transition-colors hover:text-navy hover:underline"
          >
            <span>LinkedIn</span>
            <ArrowUpRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />
          </a>
          <a
            href={PROFILE.resumePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 py-2 -my-2 transition-colors hover:text-navy hover:underline"
          >
            <span>Resume PDF</span>
            <ArrowUpRight className="h-3 w-3 text-ink-muted" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
