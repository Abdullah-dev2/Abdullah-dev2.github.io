import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  CheckCircle2,
  MessageSquare,
  Play,
  Scale,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  SIMULATOR_DATA,
  type CouncilPromptPreset,
  type CouncilSeat,
} from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';

registerMotionPlugins();

export interface LlmCouncilSimProps {
  autoTriggerKey?: number;
}

type DeliberationStage = 1 | 2 | 3;

interface SeatCoords {
  x: number;
  y: number;
}

const SEAT_COORDS: Record<CouncilSeat['seatId'], SeatCoords> = {
  'Seat A': { x: 184, y: 112 },
  'Seat B': { x: 410, y: 58 },
  'Seat C': { x: 636, y: 112 },
};

const STANCE_STYLES: Record<
  CouncilSeat['stance'],
  { pill: string; svgStroke: string; svgFill: string; svgText: string }
> = {
  SUPPORT: {
    pill: 'border-telemetry/45 bg-telemetry/12 text-telemetry',
    svgStroke: '#C8FF3D',
    svgFill: '#141B0E',
    svgText: '#C8FF3D',
  },
  CONDITIONAL: {
    pill: 'border-bone/30 bg-bone/10 text-bone',
    svgStroke: '#F4F0E8',
    svgFill: '#1B1C22',
    svgText: '#F4F0E8',
  },
  OPPOSE: {
    pill: 'border-signal/55 bg-signal/15 text-[#FF8452]',
    svgStroke: '#FF5C1A',
    svgFill: '#1E1310',
    svgText: '#FF8452',
  },
};

const STAGE_ITEMS: Array<{ stage: DeliberationStage; label: string }> = [
  { stage: 1, label: 'Stage 1' },
  { stage: 2, label: 'Stage 2' },
  { stage: 3, label: 'Stage 3' },
];

const PROMPTS: CouncilPromptPreset[] = SIMULATOR_DATA.llmCouncil.prompts;

function buildCritiqueArcPath(
  fromId: CouncilSeat['seatId'],
  toId: CouncilSeat['seatId']
): string {
  const from = SEAT_COORDS[fromId];
  const to = SEAT_COORDS[toId];
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;
  const pullX = (410 - midX) * 0.28 + midX;
  const pullY = midY + 46;
  return `M ${from.x} ${from.y + 22} Q ${pullX} ${pullY} ${to.x} ${to.y + 22}`;
}

/**
 * Interactive 3-stage Multi-Model & Persona LLM Council simulator.
 * Visualizes independent Stage 1 positions around a semi-circular boardroom table,
 * Stage 2 anonymous cross-review critique arcs + Devil's Advocate risk challenge,
 * and Stage 3 Neutral Chairman Executive Verdict with cost & latency attribution.
 */
export function LlmCouncilSim({ autoTriggerKey }: LlmCouncilSimProps) {
  const [selectedPromptId, setSelectedPromptId] = useState<string>(
    PROMPTS[0].id
  );
  const [stage, setStage] = useState<DeliberationStage>(1);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);
  const prevAutoKeyRef = useRef<number | undefined>(autoTriggerKey);

  const activePrompt =
    PROMPTS.find((p) => p.id === selectedPromptId) ?? PROMPTS[0];

  const clearScheduledTimers = useCallback(() => {
    for (const timerId of timersRef.current) {
      window.clearTimeout(timerId);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const startDeliberation = useCallback(
    (withSound: boolean) => {
      clearScheduledTimers();

      if (prefersReducedMotion()) {
        setIsRunning(false);
        setStage(3);
        if (withSound) {
          soundEngine.playConfirm();
        }
        return;
      }

      setStage(1);
      setIsRunning(true);
      if (withSound) {
        soundEngine.playStageChime(1);
      }

      const stage2Timer = window.setTimeout(() => {
        setStage(2);
        if (withSound) {
          soundEngine.playStageChime(2);
        }
      }, 1250);

      const stage3Timer = window.setTimeout(() => {
        setStage(3);
        setIsRunning(false);
        if (withSound) {
          soundEngine.playStageChime(3);
          soundEngine.playConfirm();
        }
      }, 2600);

      timersRef.current = [stage2Timer, stage3Timer];
    },
    [clearScheduledTimers]
  );

  useEffect(() => {
    if (
      autoTriggerKey !== undefined &&
      autoTriggerKey !== prevAutoKeyRef.current
    ) {
      prevAutoKeyRef.current = autoTriggerKey;
      startDeliberation(false);
    }
  }, [autoTriggerKey, startDeliberation]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;

      if (stage === 2) {
        const arcs = gsap.utils.toArray<SVGPathElement>('.council-critique-path');
        if (arcs.length > 0) {
          gsap.fromTo(
            arcs,
            { strokeDashoffset: 560, opacity: 0.25 },
            {
              strokeDashoffset: 0,
              opacity: 0.92,
              duration: 0.65,
              stagger: 0.12,
              ease: 'power2.out',
              clearProps: 'opacity',
            }
          );
        }
      }

      if (stage === 3) {
        const verdictEl = rootRef.current?.querySelector(
          '[data-testid="council-verdict-card"]'
        );
        if (verdictEl) {
          gsap.fromTo(
            verdictEl,
            { y: 10, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.4,
              ease: 'expo.out',
              clearProps: 'transform,opacity',
            }
          );
        }
      }
    },
    {
      scope: rootRef,
      dependencies: [stage, activePrompt.id],
      revertOnUpdate: true,
    }
  );

  const handleSelectPrompt = (promptId: string) => {
    if (promptId === activePrompt.id) return;
    clearScheduledTimers();
    setIsRunning(false);
    setSelectedPromptId(promptId);
    setStage(1);
    soundEngine.playTick();
  };

  const handleJumpToStage = (targetStage: DeliberationStage) => {
    clearScheduledTimers();
    setIsRunning(false);
    setStage(targetStage);
    soundEngine.playStageChime(targetStage);
  };

  const cleanTopicTitle = activePrompt.title.replace(/^Prompt\s+\d+:\s*/i, '');

  const stageStatusLabel =
    stage === 1
      ? 'Stage 1 · Independent Positions'
      : stage === 2
        ? "Stage 2 · Anonymous Cross-Review & Devil's Advocate"
        : 'Stage 3 · Executive Verdict Synthesized';

  return (
    <div
      ref={rootRef}
      className="overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-plate"
    >
      {/* Header & Controls */}
      <div className="border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-display text-lg font-bold tracking-tight text-bone sm:text-xl">
              Multi-Model &amp; Persona LLM Council
            </h3>
            <span className="rounded-full border border-[var(--border-strong)] bg-steel px-2.5 py-0.5 font-mono text-[11px] text-slate">
              Interactive simulation
            </span>
          </div>

          <div
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-void/80 px-3 py-1 font-mono text-[11px] text-bone"
          >
            <span
              aria-hidden="true"
              className={[
                'h-2 w-2 rounded-full',
                isRunning
                  ? 'bg-signal pulse-telemetry'
                  : stage === 3
                    ? 'bg-telemetry'
                    : 'bg-bone/70',
              ].join(' ')}
            />
            <span>{isRunning ? 'Deliberation running' : stageStatusLabel}</span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Prompt switcher tabs */}
          <div
            role="group"
            aria-label="Executive briefing prompts"
            className="flex flex-wrap items-center gap-2"
          >
            {PROMPTS.map((preset) => {
              const isSelected = preset.id === activePrompt.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectPrompt(preset.id)}
                  className={[
                    'rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
                    isSelected
                      ? 'border-bone/45 bg-steel text-bone'
                      : 'border-[var(--border-hairline)] bg-void/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
                  ].join(' ')}
                >
                  {preset.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Primary deliberation trigger & direct stage pills */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-cursor="RUN COUNCIL"
              onClick={() => startDeliberation(true)}
              className="inline-flex items-center gap-2 rounded-full border border-signal bg-signal px-4 py-1.5 text-xs font-semibold text-void transition-colors hover:border-[#ff7036] hover:bg-[#ff7036] sm:text-[13px]"
            >
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Run Deliberation</span>
            </button>

            <div
              role="group"
              aria-label="Council deliberation stages"
              className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-void/70 p-0.5"
            >
              {STAGE_ITEMS.map((item) => {
                const isActive = stage === item.stage;
                return (
                  <button
                    key={item.stage}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleJumpToStage(item.stage)}
                    className={[
                      'rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors',
                      isActive
                        ? 'bg-steel text-telemetry'
                        : 'text-slate hover:text-bone',
                    ].join(' ')}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Executive Prompt Context */}
      <div className="border-b border-[var(--border-hairline)] bg-void/45 px-4 py-3 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="font-display text-sm font-bold text-bone sm:text-base">
            {cleanTopicTitle}
          </p>
          <span className="font-mono text-[11px] tabular-nums text-slate">
            LangSmith Prompt Cache Enabled
          </span>
        </div>
        <p className="mt-1 max-w-[78ch] text-xs leading-relaxed text-slate sm:text-sm">
          {activePrompt.prompt}
        </p>
      </div>

      {/* Semi-Circular Boardroom Council Table SVG */}
      <div className="border-b border-[var(--border-hairline)] bg-void/75 px-3 py-4 sm:px-6 sm:py-5">
        <svg
          role="img"
          aria-label="LLM Council semi-circular boardroom table diagram"
          viewBox="0 0 820 310"
          className="h-auto w-full select-none"
        >
          <defs>
            <marker
              id="council-critique-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#FF5C1A" />
            </marker>
            <marker
              id="council-verdict-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#C8FF3D" />
            </marker>
          </defs>

          {/* Semi-circular architectural boardroom table */}
          <g aria-hidden="true">
            <path
              d="M 140 244 A 270 208 0 0 1 680 244 L 570 244 A 160 120 0 0 0 250 244 Z"
              fill="#0E1014"
              stroke="rgba(244, 240, 232, 0.14)"
              strokeWidth="1.25"
            />
            <path
              d="M 218 244 A 192 146 0 0 1 602 244"
              fill="none"
              stroke="rgba(244, 240, 232, 0.06)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />
          </g>

          {/* Convergence lines toward Neutral Chairman */}
          <g aria-hidden="true">
            {activePrompt.seats.map((seat) => {
              const coord = SEAT_COORDS[seat.seatId];
              const lit = stage === 3;
              return (
                <line
                  key={`spoke-${seat.seatId}`}
                  x1={coord.x}
                  y1={coord.y + 30}
                  x2={410}
                  y2={212}
                  stroke={lit ? '#C8FF3D' : '#262B36'}
                  strokeWidth={lit ? 1.6 : 1}
                  strokeDasharray={lit ? undefined : '4 4'}
                  strokeOpacity={lit ? 0.78 : 0.65}
                  markerEnd={lit ? 'url(#council-verdict-arrow)' : undefined}
                />
              );
            })}

            {/* Cached PDF Context -> Table */}
            <line
              x1={194}
              y1={240}
              x2={326}
              y2={240}
              stroke="#9CA1AC"
              strokeWidth="1.2"
              strokeDasharray="3 4"
              strokeOpacity="0.45"
            />

            {/* Devil's Advocate Challenge Vector -> Chairman */}
            <line
              x1={624}
              y1={240}
              x2={498}
              y2={240}
              stroke={stage >= 2 ? '#FF5C1A' : '#262B36'}
              strokeWidth={stage >= 2 ? 1.8 : 1}
              strokeDasharray={stage >= 2 ? undefined : '4 4'}
              strokeOpacity={stage >= 2 ? 0.9 : 0.6}
              markerEnd={stage >= 2 ? 'url(#council-critique-arrow)' : undefined}
            />
          </g>

          {/* Stage 2 Anonymous Cross-Review Critique Arcs */}
          {stage >= 2 ? (
            <g aria-hidden="true">
              {activePrompt.seats.map((seat) => (
                <path
                  key={`critique-${seat.seatId}-${seat.critiqueTarget}`}
                  data-testid="council-critique-arc"
                  className="council-critique-path"
                  d={buildCritiqueArcPath(seat.seatId, seat.critiqueTarget)}
                  fill="none"
                  stroke="#FF5C1A"
                  strokeWidth="1.85"
                  strokeDasharray="560"
                  strokeDashoffset="0"
                  strokeOpacity="0.9"
                  markerEnd="url(#council-critique-arrow)"
                />
              ))}
            </g>
          ) : null}

          {/* Left Wing: Cached Executive PDF Node */}
          <g>
            <rect
              x="54"
              y="214"
              width="140"
              height="52"
              rx="10"
              fill="#12151C"
              stroke="rgba(244, 240, 232, 0.16)"
              strokeWidth="1"
            />
            <text
              x="124"
              y="236"
              textAnchor="middle"
              fill="#F4F0E8"
              fontSize="11.5"
              fontWeight="600"
              fontFamily="DM Sans, sans-serif"
            >
              Cached PDF Context
            </text>
            <text
              x="124"
              y="253"
              textAnchor="middle"
              fill="#9CA1AC"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              Anonymous Prompt Input
            </text>
          </g>

          {/* 3 Anonymous Council Seats */}
          {activePrompt.seats.map((seat) => {
            const coord = SEAT_COORDS[seat.seatId];
            const style = STANCE_STYLES[seat.stance];
            return (
              <g key={seat.seatId}>
                <rect
                  x={coord.x - 76}
                  y={coord.y - 30}
                  width="152"
                  height="60"
                  rx="10"
                  fill={style.svgFill}
                  stroke={style.svgStroke}
                  strokeWidth="1.4"
                />
                <text
                  x={coord.x}
                  y={coord.y - 9}
                  textAnchor="middle"
                  fill="#F4F0E8"
                  fontSize="12"
                  fontWeight="700"
                  fontFamily="DM Sans, sans-serif"
                >
                  {seat.seatId}
                </text>
                <text
                  x={coord.x}
                  y={coord.y + 8}
                  textAnchor="middle"
                  fill={style.svgText}
                  fontSize="10"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {seat.stance} · {seat.tokens.toLocaleString()} tok
                </text>
                <text
                  x={coord.x}
                  y={coord.y + 22}
                  textAnchor="middle"
                  fill="#9CA1AC"
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  ${seat.costUsd.toFixed(4)}
                </text>
              </g>
            );
          })}

          {/* Central Node: Neutral Chairman */}
          <g opacity={stage === 3 ? 1 : 0.76}>
            <rect
              x="328"
              y="212"
              width="164"
              height="56"
              rx="10"
              fill={stage === 3 ? '#141B0E' : '#12151C'}
              stroke={stage === 3 ? '#C8FF3D' : 'rgba(244, 240, 232, 0.16)'}
              strokeWidth={stage === 3 ? 1.6 : 1}
            />
            <text
              x="410"
              y="236"
              textAnchor="middle"
              fill={stage === 3 ? '#C8FF3D' : '#F4F0E8'}
              fontSize="12"
              fontWeight="700"
              fontFamily="DM Sans, sans-serif"
            >
              Neutral Chairman
            </text>
            <text
              x="410"
              y="254"
              textAnchor="middle"
              fill={stage === 3 ? '#F4F0E8' : '#9CA1AC'}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {stage === 3 ? 'Verdict Committed' : 'Awaiting Synthesis'}
            </text>
          </g>

          {/* Right Wing: Devil's Advocate */}
          <g opacity={stage >= 2 ? 1 : 0.74}>
            <rect
              x="626"
              y="214"
              width="140"
              height="52"
              rx="10"
              fill={stage >= 2 ? '#1E1310' : '#12151C'}
              stroke={stage >= 2 ? '#FF5C1A' : 'rgba(244, 240, 232, 0.16)'}
              strokeWidth={stage >= 2 ? 1.5 : 1}
            />
            <text
              x="696"
              y="236"
              textAnchor="middle"
              fill={stage >= 2 ? '#FF8452' : '#B8BDC7'}
              fontSize="11.5"
              fontWeight="700"
              fontFamily="DM Sans, sans-serif"
            >
              Devil&apos;s Advocate
            </text>
            <text
              x="696"
              y="253"
              textAnchor="middle"
              fill={stage >= 2 ? '#F4F0E8' : '#9CA1AC'}
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {stage >= 2 ? 'Risk Objection Active' : 'Stage 2 Gate'}
            </text>
          </g>
        </svg>
      </div>

      {/* Stage 1 & Stage 2: Anonymous Seat Positions + Cross-Review Ledger */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] md:grid-cols-3 md:divide-x md:divide-y-0">
        {activePrompt.seats.map((seat) => {
          const style = STANCE_STYLES[seat.stance];
          return (
            <div key={seat.seatId} className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="h-3.5 w-3.5 text-slate" aria-hidden="true" />
                    <span className="font-display text-sm font-bold text-bone">
                      {seat.seatId}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate">{seat.roleLabel}</p>
                </div>

                <span
                  className={[
                    'rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider',
                    style.pill,
                  ].join(' ')}
                >
                  {seat.stance}
                </span>
              </div>

              <p className="mt-2.5 font-mono text-[11px] tabular-nums text-slate">
                {seat.tokens.toLocaleString()} tok · ${seat.costUsd.toFixed(4)} ·{' '}
                {seat.latencyMs} ms
              </p>

              <p className="mt-2.5 text-xs leading-relaxed text-bone/90 sm:text-[13px]">
                {seat.position}
              </p>

              {stage >= 2 ? (
                <div className="mt-3 border-t border-[var(--border-hairline)] pt-2.5">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] text-signal">
                    <MessageSquare className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>Anonymous Critique → {seat.critiqueTarget}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate">
                    {seat.critiqueNote}
                  </p>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Stage 2+: Devil's Advocate Unresolved Risk Callout */}
      {stage >= 2 ? (
        <div className="border-t border-[var(--border-hairline)] bg-signal/[0.06] px-4 py-3.5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0 text-signal" aria-hidden="true" />
              <span className="font-display text-sm font-bold text-bone">
                {activePrompt.devilsAdvocate.label}
              </span>
            </div>
            <span className="rounded-full border border-signal/50 bg-signal/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FF8452]">
              {activePrompt.devilsAdvocate.riskScore}
            </span>
          </div>
          <p className="mt-2 max-w-[78ch] text-xs leading-relaxed text-bone/90 sm:text-sm">
            {activePrompt.devilsAdvocate.objection}
          </p>
        </div>
      ) : null}

      {/* Stage 3: Neutral Chairman Executive Verdict */}
      {stage === 3 ? (
        <div
          data-testid="council-verdict-card"
          className="border-t border-[var(--border-hairline)] bg-steel/45 px-4 py-4 sm:px-6 sm:py-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Scale className="h-4 w-4 shrink-0 text-telemetry" aria-hidden="true" />
              <h4 className="font-display text-base font-bold text-bone">
                Executive Verdict
              </h4>
              <span className="rounded-full border border-telemetry/40 bg-telemetry/12 px-2.5 py-0.5 font-mono text-[11px] text-telemetry">
                Neutral Chairman
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
              <span className="text-slate">
                Latency{' '}
                <strong className="font-semibold text-bone">
                  {activePrompt.chairman.totalLatencyMs} ms
                </strong>
              </span>
              <span className="text-slate">
                Total Run Cost{' '}
                <strong className="font-semibold text-telemetry">
                  ${activePrompt.chairman.totalCostUsd.toFixed(4)}
                </strong>
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div>
              <p className="font-mono text-[11px] font-medium text-telemetry">
                Consensus
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-bone sm:text-[13px]">
                {activePrompt.chairman.consensus}
              </p>
            </div>

            <div>
              <p className="font-mono text-[11px] font-medium text-[#FF8452]">
                Unresolved Disagreements
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate sm:text-[13px]">
                {activePrompt.chairman.disagreements}
              </p>
            </div>

            <div>
              <p className="font-mono text-[11px] font-medium text-bone">
                Action Items
              </p>
              <ol className="mt-1.5 space-y-1.5 text-xs leading-relaxed text-bone/90 sm:text-[13px]">
                {activePrompt.chairman.actionItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-telemetry"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
