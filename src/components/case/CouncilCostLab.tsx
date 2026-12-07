import { useState } from 'react';
import { COUNCIL_NUMBERS } from '../../data/caseStudies';

export function CouncilCostLab() {
  const [strategy, setStrategy] = useState<'council' | 'chairman'>('chairman');
  const [caching, setCaching] = useState(true);
  const [reports, setReports] = useState(100);

  const {
    councilMinRatio,
    councilMaxRatio,
    chairmanRatio,
    benchmarkQuestions,
    cachingSavingPct,
    pdfCostBefore,
    pdfCostAfter,
  } = COUNCIL_NUMBERS;

  const beforeTotal = pdfCostBefore * reports;
  const afterTotal = pdfCostAfter * reports;
  const savedTotal = beforeTotal - afterTotal;

  const barScaleMax = councilMaxRatio;
  const minPct = (councilMinRatio / barScaleMax) * 100;
  const maxPct = (councilMaxRatio / barScaleMax) * 100;
  const chairPct = (chairmanRatio / barScaleMax) * 100;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-bg/65 p-4 sm:p-5">
      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-accent">
        Interactive proof · Quality vs. cost
      </p>
      <h3 className="mt-0.5 font-display text-base font-semibold text-fg sm:text-lg">
        Benchmark cost comparison & long-PDF savings
      </h3>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--line)] bg-raise/70 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">
              Relative cost per answer
            </span>
            <div role="group" aria-label="Verdict strategy" className="inline-flex rounded-full border border-[var(--line)] bg-bg p-0.5">
              <button
                type="button"
                aria-pressed={strategy === 'council'}
                onClick={() => setStrategy('council')}
                className={[
                  'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                  strategy === 'council' ? 'bg-accent text-bg' : 'text-fg-2 hover:text-fg',
                ].join(' ')}
              >
                Full council
              </button>
              <button
                type="button"
                aria-pressed={strategy === 'chairman'}
                onClick={() => setStrategy('chairman')}
                className={[
                  'rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors',
                  strategy === 'chairman' ? 'bg-accent text-bg' : 'text-fg-2 hover:text-fg',
                ].join(' ')}
              >
                Chairman
              </button>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            <div className="relative h-4 w-full overflow-hidden rounded-full bg-bg">
              {strategy === 'council' ? (
                <>
                  <div
                    className="absolute inset-y-0 left-0 rounded-l-full bg-fg-2"
                    style={{ width: `${minPct}%` }}
                  />
                  <div
                    className="absolute inset-y-0 rounded-r-full bg-accent/70"
                    style={{ left: `${minPct}%`, width: `${maxPct - minPct}%` }}
                  />
                </>
              ) : (
                <div
                  className="absolute inset-y-0 left-0 rounded-full bg-live"
                  style={{ width: `${chairPct}%` }}
                />
              )}
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-mono font-semibold text-fg tabular">
                {strategy === 'council'
                  ? `${councilMinRatio}–${councilMaxRatio}×`
                  : `${chairmanRatio}.0×`}
              </span>
              <span className="text-fg-3">
                Matched quality on a {benchmarkQuestions}-question benchmark
              </span>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[var(--line)] pt-2.5 text-xs">
            <span className="text-fg-2">
              {caching
                ? `Prompt caching cut meeting cost by ~${cachingSavingPct}%.`
                : 'Prompt caching off (baseline meeting cost).'}
            </span>
            <button
              type="button"
              aria-pressed={caching}
              onClick={() => setCaching((v) => !v)}
              className={[
                'shrink-0 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors',
                caching ? 'border-live/60 bg-bg text-live' : 'border-[var(--line)] bg-bg text-fg-3',
              ].join(' ')}
            >
              Cache: {caching ? 'On' : 'Off'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--line)] bg-raise/70 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="council-pdf-slider" className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-3">
              Long-PDF reports / month
            </label>
            <span className="font-mono text-sm font-semibold text-accent tabular">{reports}</span>
          </div>

          <input
            id="council-pdf-slider"
            type="range"
            min={10}
            max={1000}
            step={10}
            value={reports}
            onChange={(e) => setReports(Number(e.target.value))}
            className="mt-2.5 w-full accent-[var(--color-accent)]"
          />

          <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
            <div>
              <dt className="text-fg-3">Before</dt>
              <dd className="font-mono font-semibold text-fg-2 tabular">${beforeTotal.toFixed(2)}</dd>
            </div>
            <div>
              <dt className="text-fg-3">After</dt>
              <dd className="font-mono font-semibold text-fg tabular">${afterTotal.toFixed(2)}</dd>
            </div>
            <div>
              <dt className="text-fg-3">Saved</dt>
              <dd className="font-mono font-semibold text-live tabular">${savedTotal.toFixed(2)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-[11px] leading-snug text-fg-3">
            Uses the measured cost of one long-PDF report (${pdfCostBefore.toFixed(2)} → ${pdfCostAfter.toFixed(2)}). Real costs depend on document length.
          </p>
        </div>
      </div>
    </div>
  );
}
