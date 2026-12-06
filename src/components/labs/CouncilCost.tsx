import { useState } from 'react';
import { COUNCIL_NUMBERS } from '../../data/caseStudies';

type Strategy = 'council' | 'chairman';

function formatUsd(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export default function CouncilCost() {
  const [strategy, setStrategy] = useState<Strategy>('council');
  const [cachingOn, setCachingOn] = useState(false);
  const [reportsPerMonth, setReportsPerMonth] = useState(100);

  const {
    councilMinRatio,
    councilMaxRatio,
    chairmanRatio,
    benchmarkQuestions,
    cachingSavingPct,
    pdfCostBefore,
    pdfCostAfter,
  } = COUNCIL_NUMBERS;

  const maxBar = Math.ceil(councilMaxRatio * 10) / 10;
  const minPct = (councilMinRatio / maxBar) * 100;
  const maxPct = (councilMaxRatio / maxBar) * 100;
  const chairmanPct = (chairmanRatio / maxBar) * 100;

  const beforeTotal = pdfCostBefore * reportsPerMonth;
  const afterTotal = pdfCostAfter * reportsPerMonth;
  const savingsTotal = beforeTotal - afterTotal;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-fg">LLM Council: same quality, lower cost</h3>
        <p className="mt-1 text-sm text-fg-2">
          All numbers below come directly from the LLM Council v2 benchmark and measured report
          costs.
        </p>
      </div>

      {/* Strategy + Caching controls */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="rounded-xl border border-[var(--line)] bg-bg/80 p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
              Relative cost per answer
            </p>
            <div
              className="inline-flex rounded-full border border-[var(--line)] bg-raise p-1"
              role="group"
              aria-label="Answering strategy"
            >
              <button
                type="button"
                aria-pressed={strategy === 'council'}
                onClick={() => setStrategy('council')}
                className={[
                  'tap-target min-h-10 rounded-full px-3.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
                  strategy === 'council' ? 'bg-accent font-medium text-bg' : 'text-fg-2 hover:text-fg',
                ].join(' ')}
              >
                Full council
              </button>
              <button
                type="button"
                aria-pressed={strategy === 'chairman'}
                onClick={() => setStrategy('chairman')}
                className={[
                  'tap-target min-h-10 rounded-full px-3.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
                  strategy === 'chairman' ? 'bg-accent font-medium text-bg' : 'text-fg-2 hover:text-fg',
                ].join(' ')}
              >
                Chairman only
              </button>
            </div>
          </div>

          <div className="mt-5 space-y-4">
            {/* Council bar shown as range band 3.6 - 4.1 */}
            <div>
              <div className="flex items-baseline justify-between text-sm">
                <span className={strategy === 'council' ? 'font-medium text-fg' : 'text-fg-2'}>
                  Full council
                </span>
                <span className="tabular font-mono text-xs text-fg">
                  {councilMinRatio}–{councilMaxRatio}× relative cost per answer
                </span>
              </div>
              <div className="relative mt-2 h-4 w-full overflow-hidden rounded-full bg-raise">
                <div
                  className="h-full rounded-l-full bg-fg-3/50"
                  style={{ width: `${minPct}%` }}
                />
                <div
                  data-testid="council-range-band"
                  aria-label={`Range from ${councilMinRatio} to ${councilMaxRatio}`}
                  className="absolute top-0 h-full rounded-r-full border-l border-bg bg-accent/85"
                  style={{ left: `${minPct}%`, width: `${maxPct - minPct}%` }}
                />
              </div>
            </div>

            {/* Chairman bar at 1.0 */}
            <div>
              <div className="flex items-baseline justify-between text-sm">
                <span className={strategy === 'chairman' ? 'font-medium text-fg' : 'text-fg-2'}>
                  Chairman only
                </span>
                <span className="tabular font-mono text-xs text-fg">
                  {chairmanRatio.toFixed(1)}× relative cost per answer
                </span>
              </div>
              <div className="mt-2 h-4 w-full overflow-hidden rounded-full bg-raise">
                <div
                  className="h-full rounded-full bg-live"
                  style={{ width: `${chairmanPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--line)] pt-3 text-sm">
              <span className="font-mono text-xs uppercase tracking-[0.06em] text-fg-3">
                Quality
              </span>
              <span className="text-fg">
                Matched on a {benchmarkQuestions}-question benchmark
              </span>
            </div>
          </div>
        </div>

        {/* Prompt caching standalone toggle */}
        <div className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-bg/80 p-5 lg:col-span-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
              Prompt caching
            </p>
            <div
              className="mt-3 inline-flex rounded-full border border-[var(--line)] bg-raise p-1"
              role="group"
              aria-label="Prompt caching"
            >
              <button
                type="button"
                aria-pressed={!cachingOn}
                onClick={() => setCachingOn(false)}
                className={[
                  'tap-target min-h-10 rounded-full px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
                  !cachingOn ? 'bg-accent font-medium text-bg' : 'text-fg-2 hover:text-fg',
                ].join(' ')}
              >
                Off
              </button>
              <button
                type="button"
                aria-pressed={cachingOn}
                onClick={() => setCachingOn(true)}
                className={[
                  'tap-target min-h-10 rounded-full px-4 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
                  cachingOn ? 'bg-accent font-medium text-bg' : 'text-fg-2 hover:text-fg',
                ].join(' ')}
              >
                On
              </button>
            </div>
            <p className="mt-4 text-base text-fg">
              {cachingOn
                ? `Prompt caching cut meeting cost by about ${cachingSavingPct}%.`
                : `Without prompt caching, repeated context is resent on each turn. Turning it on cut meeting cost by about ${cachingSavingPct}%.`}
            </p>
          </div>
          <p className="mt-4 font-mono text-xs text-fg-3">
            Measured separately from the council vs. chairman ratio.
          </p>
        </div>
      </div>

      {/* Report calculator */}
      <div className="rounded-xl border border-[var(--line)] bg-bg/80 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <label
            htmlFor="pdf-report-slider"
            className="font-mono text-xs uppercase tracking-[0.08em] text-fg-2"
          >
            Long-PDF reports per month
          </label>
          <span className="tabular font-mono text-sm text-fg">{reportsPerMonth} reports / mo</span>
        </div>

        <input
          id="pdf-report-slider"
          type="range"
          min={10}
          max={1000}
          step={10}
          value={reportsPerMonth}
          onChange={(e) => setReportsPerMonth(Number(e.target.value))}
          className="mt-3 h-2 w-full cursor-pointer accent-[var(--color-accent)]"
        />

        <dl className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-[var(--line)] bg-raise p-3.5">
            <dt className="font-mono text-xs uppercase tracking-[0.06em] text-fg-3">Before</dt>
            <dd data-testid="calc-before" className="tabular mt-1 font-display text-2xl text-fg">
              {formatUsd(beforeTotal)}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-raise p-3.5">
            <dt className="font-mono text-xs uppercase tracking-[0.06em] text-fg-3">After</dt>
            <dd data-testid="calc-after" className="tabular mt-1 font-display text-2xl text-live">
              {formatUsd(afterTotal)}
            </dd>
          </div>
          <div className="rounded-xl border border-[var(--line)] bg-raise p-3.5">
            <dt className="font-mono text-xs uppercase tracking-[0.06em] text-fg-3">Difference</dt>
            <dd data-testid="calc-diff" className="tabular mt-1 font-display text-2xl text-accent">
              −{formatUsd(savingsTotal)}
            </dd>
          </div>
        </dl>

        <p className="mt-3 font-mono text-xs text-fg-3">
          Uses the measured cost of one long-PDF report ({formatUsd(pdfCostBefore)} →{' '}
          {formatUsd(pdfCostAfter)}). Real costs depend on document length.
        </p>
      </div>

      {/* Static SVG flow */}
      <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-bg/80 p-4">
        <p className="mb-2 font-mono text-xs uppercase tracking-[0.08em] text-fg-3">Council flow</p>
        <svg
          viewBox="0 0 760 150"
          role="img"
          aria-label="LLM Council flow: Question to Models answer to Anonymous ranking to Revision to Chairman verdict, with side inputs PDF RAG and web research"
          className="h-auto min-w-[600px] w-full"
        >
          {/* Side inputs */}
          <rect x="10" y="10" width="150" height="34" rx="8" fill="#141412" stroke="rgba(236,231,223,0.2)" />
          <text x="85" y="31" textAnchor="middle" fill="#ece7df" fontSize="12" fontFamily="monospace">
            PDF RAG
          </text>
          <rect x="180" y="10" width="270" height="34" rx="8" fill="#141412" stroke="rgba(236,231,223,0.2)" />
          <text x="315" y="31" textAnchor="middle" fill="#ece7df" fontSize="12" fontFamily="monospace">
            Web research (Tavily, Serper, Firecrawl)
          </text>
          <line x1="85" y1="44" x2="215" y2="82" stroke="#8d877e" strokeDasharray="3 3" />
          <line x1="315" y1="44" x2="225" y2="82" stroke="#8d877e" strokeDasharray="3 3" />

          {/* Main flow */}
          {[
            { x: 10, w: 112, label: 'Question' },
            { x: 152, w: 132, label: 'Models answer' },
            { x: 314, w: 146, label: 'Anonymous ranking' },
            { x: 490, w: 100, label: 'Revision' },
            { x: 620, w: 130, label: 'Chairman verdict', accent: true },
          ].map((node, i, arr) => (
            <g key={node.label}>
              <rect
                x={node.x}
                y={82}
                width={node.w}
                height={44}
                rx={10}
                fill={node.accent ? '#1b1b18' : '#141412'}
                stroke={node.accent ? '#ff6a2b' : 'rgba(236,231,223,0.22)'}
              />
              <text
                x={node.x + node.w / 2}
                y={108}
                textAnchor="middle"
                fill="#ece7df"
                fontSize="12"
                fontFamily="sans-serif"
              >
                {node.label}
              </text>
              {i < arr.length - 1 ? (
                <text
                  x={node.x + node.w + 15}
                  y={109}
                  textAnchor="middle"
                  fill="#8d877e"
                  fontSize="14"
                >
                  →
                </text>
              ) : null}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
