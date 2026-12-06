import {
  CheckCircle2,
  Cpu,
  Gauge,
  Languages,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SIMULATOR_DATA,
  type GoCareCatalogItem,
  type GoCareRecommendationItem,
} from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';
import { prefersReducedMotion } from '../../lib/motion';

export interface GoCareSuiteSimProps {
  autoTriggerKey?: number;
}

type GoCareMode = 'aftercare' | 'pricing' | 'recommender';
type ModelLang = 'en' | 'ar';

const AFTERCARE = SIMULATOR_DATA.goCare.aftercareScenario;
const PRICING_PRODUCT = SIMULATOR_DATA.goCare.pricingTargetProduct;
const RECOMMENDED_PRICE_SAR = SIMULATOR_DATA.goCare.recommendedPriceSar;
const PRICING_COMPETITORS = SIMULATOR_DATA.goCare.pricingCompetitors;
const CATALOG_ITEMS: GoCareCatalogItem[] = SIMULATOR_DATA.goCare.catalogItems;
const RECOMMENDER_EVAL = SIMULATOR_DATA.goCare.recommenderEval;

const ITEM_LATENCIES_MS: Record<string, number> = {
  'keratin-serum': RECOMMENDER_EVAL.latencyMs, // 142ms
  'niacinamide-ampoule': 128,
  'scalp-tonic': 156,
};

const CONTRACT_VERIFICATION_BADGES = [
  'schema_valid',
  'fallback_ready',
  'zero_hallucinated_sku',
] as const;

const STRATEGY_BADGE_CLASSES: Record<
  GoCareRecommendationItem['strategy'],
  string
> = {
  'Cross-Sell': 'border-signal/55 bg-signal/15 text-[#FF8452]',
  Upsell: 'border-telemetry/45 bg-telemetry/12 text-telemetry',
  Bundle: 'border-bone/30 bg-bone/10 text-bone',
};

/**
 * Interactive GoCare AI Beauty Commerce Suite simulator.
 * Exposes the LangGraph/Agent plane (Salon Aftercare structured single-call contract
 * & concurrent Saudi Serper SAR pricing agent) alongside the sub-200ms EN/AR recommender.
 */
export function GoCareSuiteSim({ autoTriggerKey }: GoCareSuiteSimProps) {
  const [mode, setMode] = useState<GoCareMode>('aftercare');
  const [modelLang, setModelLang] = useState<ModelLang>('en');
  const [selectedItemId, setSelectedItemId] = useState<string>(
    CATALOG_ITEMS[0].id
  );
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [runCount, setRunCount] = useState<number>(0);

  const timerRef = useRef<number | null>(null);
  const prevAutoKeyRef = useRef<number | undefined>(autoTriggerKey);
  const modeRef = useRef<GoCareMode>(mode);
  modeRef.current = mode;

  const clearPendingTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearPendingTimer();
    };
  }, [clearPendingTimer]);

  const triggerActionPulse = useCallback(
    (
      withSound: boolean,
      advanceCatalogOnRecommender = false,
      confirmOnSettle = true
    ) => {
      clearPendingTimer();
      setRunCount((c) => c + 1);

      if (advanceCatalogOnRecommender && modeRef.current === 'recommender') {
        setSelectedItemId((prevId) => {
          const idx = CATALOG_ITEMS.findIndex((i) => i.id === prevId);
          const next = CATALOG_ITEMS[(idx + 1) % CATALOG_ITEMS.length];
          return next.id;
        });
      }

      if (prefersReducedMotion()) {
        setIsProcessing(false);
        if (withSound) {
          if (confirmOnSettle) {
            soundEngine.playConfirm();
          } else {
            soundEngine.playTick();
          }
        }
        return;
      }

      setIsProcessing(true);
      if (withSound) {
        soundEngine.playTick();
      }

      timerRef.current = window.setTimeout(() => {
        setIsProcessing(false);
        if (withSound && confirmOnSettle) {
          soundEngine.playConfirm();
        }
      }, 240);
    },
    [clearPendingTimer]
  );

  useEffect(() => {
    if (
      autoTriggerKey !== undefined &&
      autoTriggerKey !== prevAutoKeyRef.current
    ) {
      prevAutoKeyRef.current = autoTriggerKey;
      triggerActionPulse(false, true);
    }
  }, [autoTriggerKey, triggerActionPulse]);

  const handleSelectMode = (nextMode: GoCareMode) => {
    clearPendingTimer();
    setIsProcessing(false);
    setMode(nextMode);
    soundEngine.playTick();
  };

  const handleSelectCatalogItem = (itemId: string) => {
    setSelectedItemId(itemId);
    triggerActionPulse(true, false, false);
  };

  const handleToggleLang = (nextLang: ModelLang) => {
    setModelLang(nextLang);
    soundEngine.playTick();
  };

  const selectedItem =
    CATALOG_ITEMS.find((item) => item.id === selectedItemId) ?? CATALOG_ITEMS[0];
  const activeRecommendations =
    modelLang === 'ar'
      ? selectedItem.recommendations.ar
      : selectedItem.recommendations.en;
  const activeLatencyMs =
    ITEM_LATENCIES_MS[selectedItem.id] ?? RECOMMENDER_EVAL.latencyMs;
  const latencyPct = Math.min(100, Math.round((activeLatencyMs / 200) * 100));

  const liveStatusMessage = isProcessing
    ? mode === 'aftercare'
      ? 'Validating single-call LLM contract'
      : mode === 'pricing'
        ? 'Extracting concurrent Serper KSA matrix'
        : `Scoring ${modelLang.toUpperCase()} catalog ranker`
    : mode === 'aftercare'
      ? 'Agents Plane · Contract Validated'
      : mode === 'pricing'
        ? `Agents Plane · Recommended ${RECOMMENDED_PRICE_SAR} SAR`
        : `ML Serving · ${activeLatencyMs} ms p95 (${modelLang.toUpperCase()})`;

  return (
    <div
      data-run-count={runCount}
      className="overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-plate"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-lg font-bold tracking-tight text-bone sm:text-xl">
            GoCare AI Beauty Suite
          </h3>
          <span className="rounded-full border border-[var(--border-strong)] bg-steel px-2.5 py-0.5 font-mono text-[11px] text-slate">
            Interactive simulation
          </span>
        </div>

        <div
          data-testid="gocare-live-status"
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-void/80 px-3 py-1 font-mono text-[11px] tabular-nums text-bone"
        >
          <span
            aria-hidden="true"
            className={[
              'h-2 w-2 rounded-full',
              isProcessing
                ? 'bg-signal pulse-telemetry'
                : 'bg-telemetry pulse-telemetry',
            ].join(' ')}
          />
          <span>{liveStatusMessage}</span>
        </div>
      </div>

      {/* Mode Switcher Bar: Agents vs ML Serving */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-void/45 px-4 py-3 sm:px-6">
        <div
          role="group"
          aria-label="GoCare AI Suite modes"
          className="flex flex-wrap items-center gap-2"
        >
          <span className="mr-1 font-mono text-[11px] text-slate">Agents:</span>
          <button
            type="button"
            data-cursor="AGENT"
            aria-pressed={mode === 'aftercare'}
            onClick={() => handleSelectMode('aftercare')}
            className={[
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
              mode === 'aftercare'
                ? 'border-signal/70 bg-signal/15 text-bone'
                : 'border-[var(--border-hairline)] bg-steel/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
            ].join(' ')}
          >
            <Sparkles
              className={[
                'h-3.5 w-3.5 shrink-0',
                mode === 'aftercare' ? 'text-signal' : 'text-slate',
              ].join(' ')}
              aria-hidden="true"
            />
            <span>Salon Aftercare Query</span>
          </button>

          <button
            type="button"
            data-cursor="AGENT"
            aria-pressed={mode === 'pricing'}
            onClick={() => handleSelectMode('pricing')}
            className={[
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
              mode === 'pricing'
                ? 'border-signal/70 bg-signal/15 text-bone'
                : 'border-[var(--border-hairline)] bg-steel/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
            ].join(' ')}
          >
            <Tag
              className={[
                'h-3.5 w-3.5 shrink-0',
                mode === 'pricing' ? 'text-signal' : 'text-slate',
              ].join(' ')}
              aria-hidden="true"
            />
            <span>Saudi Pricing Agent</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-slate">ML Serving:</span>
          <button
            type="button"
            data-cursor="RANKER"
            aria-pressed={mode === 'recommender'}
            onClick={() => handleSelectMode('recommender')}
            className={[
              'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
              mode === 'recommender'
                ? 'border-telemetry/70 bg-telemetry/15 text-telemetry'
                : 'border-[var(--border-hairline)] bg-steel/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
            ].join(' ')}
          >
            <Gauge
              className={[
                'h-3.5 w-3.5 shrink-0',
                mode === 'recommender' ? 'text-telemetry' : 'text-slate',
              ].join(' ')}
              aria-hidden="true"
            />
            <span>Sub-200ms Recommender</span>
          </button>
        </div>
      </div>

      {/* MODE 1: Salon Aftercare Query */}
      {mode === 'aftercare' ? (
        <div data-testid="gocare-aftercare-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-void/30 px-4 py-3.5 sm:px-6">
            <div>
              <p className="font-mono text-[11px] text-slate">
                Service Protocol · {AFTERCARE.treatment}
              </p>
              <p className="mt-1 text-sm font-medium text-bone">
                {AFTERCARE.query}
              </p>
              <p
                dir="rtl"
                lang="ar"
                className="mt-1 text-xs leading-relaxed text-slate"
              >
                العميلة أنهت جلسة كيراتين في الرياض؛ هل يمكنها استخدام شامبو سلفات منقّي الليلة؟
              </p>
            </div>

            <button
              type="button"
              data-cursor="RUN AGENT"
              onClick={() => triggerActionPulse(true)}
              className="inline-flex items-center gap-2 rounded-full border border-signal bg-signal px-4 py-1.5 text-xs font-semibold text-void transition-colors hover:border-[#ff7036] hover:bg-[#ff7036] sm:text-[13px]"
            >
              <RefreshCw
                className={[
                  'h-3.5 w-3.5 shrink-0',
                  isProcessing ? 'animate-spin' : '',
                ].join(' ')}
                aria-hidden="true"
              />
              <span>Run Contract Check</span>
            </button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="p-4 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-slate">
                  Structured Single-Call Guidance
                </span>
                <span className="font-mono text-[11px] text-telemetry">
                  {AFTERCARE.structuredContract.contractStatus}
                </span>
              </div>

              <h4 className="mt-2 font-display text-lg font-bold text-bone">
                {AFTERCARE.responseHeadline}
              </h4>

              <dl className="mt-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] font-mono text-xs tabular-nums">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate">safe_to_wash_tonight</dt>
                  <dd className="font-semibold text-[#FF8452]">
                    {String(AFTERCARE.structuredContract.safeToWashTonight)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate">wait_window_hours</dt>
                  <dd className="font-semibold text-bone">
                    {AFTERCARE.structuredContract.waitWindowHours} h
                  </dd>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-4 py-2.5">
                  <dt className="text-slate">forbidden_ingredients</dt>
                  <dd className="text-right text-[#FF8452]">
                    {AFTERCARE.structuredContract.forbiddenIngredients.join(' · ')}
                  </dd>
                </div>
                <div className="py-2.5">
                  <dt className="text-slate">recommended_step</dt>
                  <dd className="mt-1 font-sans text-xs leading-relaxed text-bone sm:text-[13px]">
                    {AFTERCARE.structuredContract.recommendedStep}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col justify-between bg-void/40 p-4 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className="h-4 w-4 text-telemetry"
                    aria-hidden="true"
                  />
                  <span className="font-display text-sm font-bold text-bone">
                    Contract Post-Processing Audit
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate">
                  Every single-call LLM response passes deterministic Pydantic schema validation, safe fallback gating, and catalog SKU grounding before reaching salon staff.
                </p>

                <ul className="mt-4 space-y-2">
                  {CONTRACT_VERIFICATION_BADGES.map((badge) => (
                    <li
                      key={badge}
                      className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] pb-2 font-mono text-[11px]"
                    >
                      <span className="inline-flex min-w-0 items-center gap-2 text-bone">
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-telemetry"
                          aria-hidden="true"
                        />
                        <span className="truncate">{badge}</span>
                      </span>
                      <span className="shrink-0 text-[10px] tracking-wider text-telemetry">VERIFIED</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex items-center justify-between font-mono text-[11px] text-slate">
                <span>Few-Shot Single-Call LLM</span>
                <span className="text-bone">0 Retries Needed</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* MODE 2: Saudi Pricing Agent */}
      {mode === 'pricing' ? (
        <div data-testid="gocare-pricing-panel">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-void/30 px-4 py-3.5 sm:px-6">
            <div>
              <p className="font-mono text-[11px] text-slate">
                Concurrent Serper KSA Extraction Target
              </p>
              <h4 className="mt-0.5 font-display text-base font-bold text-bone sm:text-lg">
                {PRICING_PRODUCT}
              </h4>
            </div>

            <button
              type="button"
              data-cursor="EXTRACT SAR"
              onClick={() => triggerActionPulse(true)}
              className="inline-flex items-center gap-2 rounded-full border border-signal bg-signal px-4 py-1.5 text-xs font-semibold text-void transition-colors hover:border-[#ff7036] hover:bg-[#ff7036] sm:text-[13px]"
            >
              <RefreshCw
                className={[
                  'h-3.5 w-3.5 shrink-0',
                  isProcessing ? 'animate-spin' : '',
                ].join(' ')}
                aria-hidden="true"
              />
              <span>Run Serper Matrix</span>
            </button>
          </div>

          <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Competitor SAR Table */}
            <div className="p-4 sm:p-6 lg:col-span-7">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-slate">
                  Live Saudi Market Price Matrix (Serper)
                </span>
                <span className="font-mono text-[11px] tabular-nums text-telemetry">
                  4 Extracted · 1 Duplicate Merged
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {PRICING_COMPETITORS.map((row) => (
                  <li
                    key={row.merchant}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-bone">
                        {row.merchant}
                      </p>
                      <p className="mt-0.5 font-mono text-[11px] text-slate">
                        {row.stockStatus}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {row.deduped ? (
                        <span className="rounded-full border border-telemetry/45 bg-telemetry/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-telemetry">
                          deduped
                        </span>
                      ) : (
                        <span className="rounded-full border border-signal/45 bg-signal/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#FF8452]">
                          duplicate merged
                        </span>
                      )}

                      <span
                        className={[
                          'min-w-[74px] text-right font-mono text-sm font-semibold tabular-nums',
                          row.deduped
                            ? 'text-bone'
                            : 'text-slate line-through',
                        ].join(' ')}
                      >
                        {row.priceSar} SAR
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recommended SAR Price Surface */}
            <div className="flex flex-col justify-between bg-steel/30 p-4 sm:p-6 lg:col-span-5">
              <div>
                <span className="font-mono text-[11px] text-slate">
                  Recommended GoCare Price
                </span>
                <div
                  data-testid="gocare-recommended-price"
                  className="mt-2 font-display text-4xl font-extrabold tracking-tight tabular-nums text-telemetry sm:text-5xl"
                >
                  {RECOMMENDED_PRICE_SAR} SAR
                </div>
                <p className="mt-2 font-mono text-xs tabular-nums text-bone">
                  Margin range: 18% – 22% · -5 SAR under lowest KSA competitor
                </p>
              </div>

              <dl className="mt-6 space-y-2 border-t border-[var(--border-hairline)] pt-4 font-mono text-xs tabular-nums">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate">Canonical KSA Sellers</dt>
                  <dd className="text-bone">3 verified</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate">KSA Market Spread</dt>
                  <dd className="text-bone">264 – 285 SAR</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-slate">Snapshot Sync</dt>
                  <dd className="text-telemetry">Synchronized</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      ) : null}

      {/* MODE 3: Sub-200ms Recommender */}
      {mode === 'recommender' ? (
        <div data-testid="gocare-recommender-panel">
          {/* Catalog Selector + EN / AR Model Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-void/30 px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4 text-telemetry" aria-hidden="true" />
              <span className="font-mono text-xs text-bone">
                Select Beauty Catalog SKU
              </span>
            </div>

            <div
              role="group"
              aria-label="Recommendation language model"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-void/75 p-0.5"
            >
              <Languages
                className="ml-2 h-3.5 w-3.5 text-slate"
                aria-hidden="true"
              />
              <button
                type="button"
                aria-pressed={modelLang === 'en'}
                onClick={() => handleToggleLang('en')}
                className={[
                  'rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors',
                  modelLang === 'en'
                    ? 'bg-steel text-telemetry'
                    : 'text-slate hover:text-bone',
                ].join(' ')}
              >
                EN Model
              </button>
              <button
                type="button"
                aria-pressed={modelLang === 'ar'}
                onClick={() => handleToggleLang('ar')}
                className={[
                  'rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors',
                  modelLang === 'ar'
                    ? 'bg-steel text-telemetry'
                    : 'text-slate hover:text-bone',
                ].join(' ')}
              >
                AR Model
              </button>
            </div>
          </div>

          {/* Clickable Catalog Items */}
          <div
            role="group"
            aria-label="GoCare beauty catalog items"
            className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] border-b border-[var(--border-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0"
          >
            {CATALOG_ITEMS.map((item) => {
              const isSelected = item.id === selectedItem.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-cursor="RANK SKUS"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectCatalogItem(item.id)}
                  className={[
                    'flex flex-col items-start justify-between gap-2 p-4 text-left transition-colors',
                    isSelected
                      ? 'bg-steel/75 text-bone'
                      : 'bg-plate text-slate hover:bg-steel/35 hover:text-bone',
                  ].join(' ')}
                >
                  <div className="flex w-full items-center justify-between gap-2 font-mono text-[11px]">
                    <span className={isSelected ? 'text-telemetry' : 'text-slate'}>
                      {item.category}
                    </span>
                    <span className="tabular-nums text-bone">
                      {item.priceSar} SAR
                    </span>
                  </div>

                  <span
                    dir={modelLang === 'ar' ? 'rtl' : 'ltr'}
                    lang={modelLang}
                    className="w-full text-sm font-semibold leading-snug text-bone"
                  >
                    {modelLang === 'ar' ? item.nameAr : item.nameEn}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ranked Cross-Sell / Upsell / Bundle Output + Latency & Evaluator Telemetry */}
          <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            <div className="p-4 sm:p-6 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-[11px] text-slate">
                  Ranked Recommendations ({modelLang === 'ar' ? 'AR RTL' : 'EN LTR'} Model)
                </span>
                <span
                  dir={modelLang === 'ar' ? 'rtl' : 'ltr'}
                  lang={modelLang}
                  className="font-mono text-[11px] text-bone"
                >
                  {modelLang === 'ar' ? selectedItem.nameAr : selectedItem.nameEn}
                </span>
              </div>

              <ul className="mt-3 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)]">
                {activeRecommendations.map((rec, idx) => (
                  <li
                    key={`${selectedItem.id}-${modelLang}-${rec.strategy}`}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <span className="font-mono text-xs tabular-nums text-slate">
                        #{idx + 1}
                      </span>
                      <span
                        className={[
                          'shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold',
                          STRATEGY_BADGE_CLASSES[rec.strategy],
                        ].join(' ')}
                      >
                        {rec.strategy}
                      </span>
                      <span
                        dir={modelLang === 'ar' ? 'rtl' : 'ltr'}
                        lang={modelLang}
                        className="truncate text-sm font-medium text-bone"
                      >
                        {rec.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-xs tabular-nums">
                      <span className="text-slate">
                        score <strong className="text-bone">{rec.score.toFixed(2)}</strong>
                      </span>
                      <span className="min-w-[64px] text-right font-semibold text-telemetry">
                        {rec.priceSar} SAR
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Latency SLA Bar + Offline Evaluator Metrics */}
            <div className="flex flex-col justify-between bg-void/40 p-4 sm:p-6 lg:col-span-5">
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-mono text-[11px] text-slate">
                    FastAPI Serving Latency
                  </span>
                  <span
                    data-testid="gocare-latency-readout"
                    className="font-mono text-lg font-bold tabular-nums text-telemetry"
                  >
                    {activeLatencyMs} ms
                  </span>
                </div>

                {/* Animated <200ms SLA Latency Bar */}
                <div
                  aria-label={`Inference latency ${activeLatencyMs} milliseconds out of 200 millisecond budget`}
                  className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full border border-[var(--border-hairline)] bg-steel"
                >
                  <div
                    className={[
                      'h-full rounded-full bg-telemetry',
                      prefersReducedMotion()
                        ? ''
                        : 'transition-[width] duration-300 ease-out',
                    ].join(' ')}
                    style={{ width: `${latencyPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono text-[10px] tabular-nums text-slate">
                  <span>0 ms</span>
                  <span className="text-telemetry">&lt;200 ms Production SLA</span>
                </div>
              </div>

              <dl className="mt-5 grid grid-cols-2 divide-x divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-4 font-mono tabular-nums">
                <div className="pr-3">
                  <dt className="text-[11px] text-slate">Hit Rate@5</dt>
                  <dd className="mt-1 text-xl font-bold text-bone">
                    {RECOMMENDER_EVAL.hitRateAt5}
                  </dd>
                </div>
                <div className="pl-4">
                  <dt className="text-[11px] text-slate">NDCG@5</dt>
                  <dd className="mt-1 text-xl font-bold text-telemetry">
                    {RECOMMENDER_EVAL.ndcgAt5}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
