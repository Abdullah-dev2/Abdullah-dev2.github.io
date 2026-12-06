import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';

const KeywordVsMeaning = lazy(() => import('../components/labs/KeywordVsMeaning'));
const CouncilCost = lazy(() => import('../components/labs/CouncilCost'));
const SeazeraStepper = lazy(() => import('../components/labs/SeazeraStepper'));

const TABS = [
  { id: 'search', label: 'GoCare search' },
  { id: 'council', label: 'LLM Council cost' },
  { id: 'seazera', label: 'SeaZera vision' },
] as const;

type TabId = (typeof TABS)[number]['id'];

export function ProofLabs() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [active, setActive] = useState<TabId>('search');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setReady(true);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setReady(true);
          io.disconnect();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next = idx;
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    else return;

    e.preventDefault();
    setActive(TABS[next].id);
    setReady(true);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      id="labs"
      ref={sectionRef}
      aria-labelledby="labs-heading"
      className="border-t border-[var(--line)] py-16 lg:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div data-reveal>
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            Interactive workbench
          </p>
          <h2
            id="labs-heading"
            className="mt-3 font-serif text-[clamp(2rem,3.4vw,3rem)] leading-none tracking-[-0.02em] text-fg"
          >
            Proof Labs
          </h2>
          <p className="mt-3 max-w-[60ch] text-base text-fg-2">
            Three hands-on walkthroughs built directly from production measurements and browser
            computation.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Proof Labs"
          className="mt-5 flex flex-wrap gap-1.5 sm:mt-7 sm:gap-2"
        >
          {TABS.map((tab, i) => {
            const selected = active === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`lab-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`lab-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => {
                  setActive(tab.id);
                  setReady(true);
                }}
                onKeyDown={(e) => onTabKeyDown(e, i)}
                className={[
                  'tap-target inline-flex min-h-11 items-center rounded-full border px-3.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors sm:px-5',
                  selected
                    ? 'border-accent bg-accent font-medium text-bg'
                    : 'border-[var(--line)] bg-raise text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
                ].join(' ')}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          id={`lab-panel-${active}`}
          role="tabpanel"
          aria-labelledby={`lab-tab-${active}`}
          className="mt-4 rounded-2xl border border-[var(--line)] bg-raise/70 p-4 sm:mt-6 sm:p-7"
        >
          {ready ? (
            <ErrorBoundary
              fallback={
                <p className="text-sm text-fg-2">
                  This interactive lab could not load in your browser. All underlying metrics are
                  documented in the case studies above.
                </p>
              }
            >
              <Suspense
                fallback={
                  <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
                    Loading lab…
                  </p>
                }
              >
                {active === 'search' ? (
                  <KeywordVsMeaning />
                ) : active === 'council' ? (
                  <CouncilCost />
                ) : (
                  <SeazeraStepper />
                )}
              </Suspense>
            </ErrorBoundary>
          ) : (
            <p className="text-sm text-fg-2">
              Select a tab above to inspect GoCare bilingual search, LLM Council cost trade-offs, or
              the SeaZera three-stage vision pipeline.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
