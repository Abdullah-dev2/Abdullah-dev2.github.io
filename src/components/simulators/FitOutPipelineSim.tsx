import {
  Box,
  CheckCircle2,
  Code2,
  Compass,
  FileText,
  Layers,
  Play,
  ShieldCheck,
} from 'lucide-react';
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { SIMULATOR_DATA, type FitOutStagePreset } from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';
import { prefersReducedMotion } from '../../lib/motion';
import { canUseWebGL } from '../../lib/webgl';
import { FitOutFallbackSurface } from '../canvas/FitOutFallbackSurface';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const FitOut3DRoomCanvas = lazy(
  () => import('../canvas/FitOut3DRoomCanvas')
);

export interface FitOutPipelineSimProps {
  autoTriggerKey?: number;
}

const STAGES: FitOutStagePreset[] = SIMULATOR_DATA.aiFitOut.stages;

const BRIEF_REQUIREMENT_CHIPS = [
  '6.4m × 4.8m × 3.1m',
  'Walnut Table · 8 Seats',
  'Acoustic Timber North Wall',
  '12mm Frameless Glass South',
  'Recessed 3000K Linear LED',
];

const STAGE_VIEWPORT_CAPTIONS: Record<0 | 1 | 2 | 3, string> = {
  0: 'Spatial footprint perimeter & 30.72 m² bounding envelope',
  1: 'Extruded millimeter wireframe & structural anchor nodes',
  2: 'Lit .blend architectural solids & IFC4 assembly geometry',
  3: 'Telemetry-lime bounding cages & clearance tolerance verification',
};

function renderHighlightedJsonLine(line: string, lineIndex: number): ReactNode {
  const tokenRegex =
    /("(?:\\.|[^"\\])*")(?=\s*:)|("(?:\\.|[^"\\])*")|\b(-?\d+(?:\.\d+)?)\b|\b(true|false|null)\b/g;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null = tokenRegex.exec(line);

  while (match !== null) {
    if (match.index > lastIndex) {
      parts.push(
        <span key={`p-${lineIndex}-${lastIndex}`} className="text-slate">
          {line.slice(lastIndex, match.index)}
        </span>
      );
    }

    if (match[1] !== undefined) {
      parts.push(
        <span key={`k-${lineIndex}-${match.index}`} className="text-[#FF8452]">
          {match[1]}
        </span>
      );
    } else if (match[2] !== undefined) {
      parts.push(
        <span key={`s-${lineIndex}-${match.index}`} className="text-telemetry">
          {match[2]}
        </span>
      );
    } else if (match[3] !== undefined) {
      parts.push(
        <span
          key={`n-${lineIndex}-${match.index}`}
          className="font-semibold text-bone"
        >
          {match[3]}
        </span>
      );
    } else if (match[4] !== undefined) {
      parts.push(
        <span key={`b-${lineIndex}-${match.index}`} className="text-[#FF8452]">
          {match[4]}
        </span>
      );
    }

    lastIndex = match.index + match[0].length;
    match = tokenRegex.exec(line);
  }

  if (lastIndex < line.length) {
    parts.push(
      <span key={`e-${lineIndex}-${lastIndex}`} className="text-slate">
        {line.slice(lastIndex)}
      </span>
    );
  }

  return parts;
}

function getStageIcon(stage: 0 | 1 | 2 | 3) {
  switch (stage) {
    case 0:
      return FileText;
    case 1:
      return Code2;
    case 2:
      return Box;
    case 3:
      return ShieldCheck;
  }
}

/**
 * Interactive 4-stage AI Fit-Out 3D architectural pipeline simulator.
 * Synchronizes raw Three.js (or isometric SVG fallback) room geometry across Brief,
 * AI Spec JSON, 3D .blend / IFC4 BIM Quantity Schedule, and Automated Spec Accuracy Audit.
 */
export function FitOutPipelineSim({ autoTriggerKey }: FitOutPipelineSimProps) {
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [webglSupported, setWebglSupported] = useState<boolean>(false);

  const timersRef = useRef<number[]>([]);
  const prevAutoKeyRef = useRef<number | undefined>(autoTriggerKey);

  useEffect(() => {
    setWebglSupported(canUseWebGL());
  }, []);

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
    };
  }, [clearScheduledTimers]);

  const runPipelineSweep = useCallback(
    (withSound: boolean) => {
      clearScheduledTimers();

      if (prefersReducedMotion()) {
        setIsAutoPlaying(false);
        setStage(3);
        if (withSound) {
          soundEngine.playConfirm();
        }
        return;
      }

      setStage(0);
      setIsAutoPlaying(true);
      if (withSound) {
        soundEngine.playStageChime(1);
      }

      const t1 = window.setTimeout(() => {
        setStage(1);
        if (withSound) soundEngine.playStageChime(2);
      }, 950);

      const t2 = window.setTimeout(() => {
        setStage(2);
        if (withSound) soundEngine.playStageChime(3);
      }, 2050);

      const t3 = window.setTimeout(() => {
        setStage(3);
        setIsAutoPlaying(false);
        if (withSound) {
          soundEngine.playStageChime(4);
          soundEngine.playConfirm();
        }
      }, 3200);

      timersRef.current = [t1, t2, t3];
    },
    [clearScheduledTimers]
  );

  useEffect(() => {
    if (
      autoTriggerKey !== undefined &&
      autoTriggerKey !== prevAutoKeyRef.current
    ) {
      prevAutoKeyRef.current = autoTriggerKey;
      runPipelineSweep(false);
    }
  }, [autoTriggerKey, runPipelineSweep]);

  const handleSelectStage = (nextStage: 0 | 1 | 2 | 3) => {
    clearScheduledTimers();
    setIsAutoPlaying(false);
    setStage(nextStage);
    soundEngine.playStageChime(nextStage + 1);
  };

  const activePreset = STAGES[stage] ?? STAGES[0];
  const StageIcon = getStageIcon(stage);
  const jsonLines = activePreset.jsonSpec.split('\n');

  const liveStatusText = isAutoPlaying
    ? `Compiling stage ${activePreset.code} · ${activePreset.headline}`
    : stage === 3
      ? `Audit passed · ${activePreset.accuracyScore} spec fidelity`
      : `Stage ${activePreset.code} · ${activePreset.headline}`;

  return (
    <div className="overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-plate">
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-lg font-bold tracking-tight text-bone sm:text-xl">
            AI Fit-Out 3D &amp; BIM Pipeline
          </h3>
          <span className="rounded-full border border-[var(--border-strong)] bg-steel px-2.5 py-0.5 font-mono text-[11px] text-slate">
            Interactive simulation
          </span>
        </div>

        <div
          data-testid="fitout-status-badge"
          aria-live="polite"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-void/80 px-3 py-1 font-mono text-[11px] text-bone"
        >
          <span
            aria-hidden="true"
            className={[
              'h-2 w-2 rounded-full',
              isAutoPlaying
                ? 'bg-signal pulse-telemetry'
                : stage === 3
                  ? 'bg-telemetry'
                  : 'bg-bone/75',
            ].join(' ')}
          />
          <span>{liveStatusText}</span>
        </div>
      </div>

      {/* Stage Navigation + Run Pipeline Trigger */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-void/45 px-4 py-3 sm:px-6">
        <div
          role="group"
          aria-label="AI Fit-Out compilation stages"
          className="flex flex-wrap items-center gap-2"
        >
          {STAGES.map((preset) => {
            const isSelected = preset.stage === stage;
            const BtnIcon = getStageIcon(preset.stage);
            return (
              <button
                key={preset.code}
                type="button"
                data-cursor="STAGE"
                aria-pressed={isSelected}
                onClick={() => handleSelectStage(preset.stage)}
                className={[
                  'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
                  isSelected
                    ? preset.stage === 3
                      ? 'border-telemetry/70 bg-telemetry/15 text-telemetry'
                      : 'border-signal/70 bg-signal/15 text-bone'
                    : 'border-[var(--border-hairline)] bg-steel/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
                ].join(' ')}
              >
                <BtnIcon
                  className={[
                    'h-3.5 w-3.5 shrink-0',
                    isSelected
                      ? preset.stage === 3
                        ? 'text-telemetry'
                        : 'text-signal'
                      : 'text-slate',
                  ].join(' ')}
                  aria-hidden="true"
                />
                <span>{preset.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          data-cursor="RUN PIPELINE"
          onClick={() => runPipelineSweep(true)}
          className="inline-flex items-center gap-2 rounded-full border border-signal bg-signal px-4 py-1.5 text-xs font-semibold text-void transition-colors hover:border-[#ff7036] hover:bg-[#ff7036] sm:text-[13px]"
        >
          <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Run Pipeline</span>
        </button>
      </div>

      {/* Main Split: 3D Architectural Viewport + Synchronized Stage Telemetry */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Interactive 3D Room Canvas or Isometric Blueprint Fallback */}
        <div className="flex flex-col lg:col-span-7">
          <div className="relative flex-1 bg-void/85">
            {webglSupported ? (
              <ErrorBoundary fallback={<FitOutFallbackSurface stage={stage} />}>
                <Suspense fallback={<FitOutFallbackSurface stage={stage} />}>
                  <FitOut3DRoomCanvas stage={stage} />
                </Suspense>
              </ErrorBoundary>
            ) : (
              <FitOutFallbackSurface stage={stage} />
            )}
          </div>

          {/* Viewport Architectural Footer Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-void/70 px-4 py-2.5 font-mono text-[11px] text-slate sm:px-5">
            <div className="inline-flex items-center gap-2">
              <Compass className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
              <span>{STAGE_VIEWPORT_CAPTIONS[stage]}</span>
            </div>
            <span className="tabular-nums text-bone/85">
              6.4m × 4.8m × 3.1m · {webglSupported ? 'Drag 3D Orbit' : 'Isometric Projection'}
            </span>
          </div>
        </div>

        {/* Right: Synchronized Stage Telemetry Panel */}
        <div
          data-testid="fitout-stage-panel"
          className="flex flex-col justify-between bg-plate lg:col-span-5"
        >
          <div>
            {/* Stage Headline & Accuracy Score */}
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-4 sm:px-5">
              <div>
                <div className="flex items-center gap-2">
                  <StageIcon
                    className={[
                      'h-4 w-4 shrink-0',
                      stage === 3 ? 'text-telemetry' : 'text-signal',
                    ].join(' ')}
                    aria-hidden="true"
                  />
                  <h4 className="font-display text-base font-bold text-bone">
                    {activePreset.headline}
                  </h4>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate sm:text-[13px]">
                  {activePreset.description}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <span className="block font-mono text-[10px] text-slate">
                  Spec Match
                </span>
                <span
                  data-testid="fitout-accuracy-score"
                  className={[
                    'font-mono text-base font-bold tabular-nums',
                    stage >= 2 ? 'text-telemetry' : 'text-bone',
                  ].join(' ')}
                >
                  {activePreset.accuracyScore}
                </span>
              </div>
            </div>

            {/* Stage-Specific Payload */}
            <div className="px-4 py-4 sm:px-5">
              {stage === 0 ? (
                <div className="space-y-4">
                  <div>
                    <p className="font-mono text-[11px] font-medium text-slate">
                      Natural-Language Brief Input
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-bone sm:text-[13px]">
                      {activePreset.briefText}
                    </p>
                  </div>

                  <div>
                    <p className="font-mono text-[11px] font-medium text-slate">
                      Extracted Spatial Constraints
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {BRIEF_REQUIREMENT_CHIPS.map((chip) => (
                        <span
                          key={chip}
                          className="rounded-full border border-[var(--border-strong)] bg-steel/70 px-2.5 py-1 font-mono text-[11px] text-bone"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {stage === 1 ? (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-slate">
                    {activePreset.briefText}
                  </p>
                  <div
                    data-testid="fitout-json-viewer"
                    className="-mx-4 overflow-x-auto border-t border-[var(--border-hairline)] bg-void/90 px-4 py-3 font-mono text-[11px] leading-relaxed tabular-nums sm:-mx-5 sm:px-5"
                  >
                    <pre className="m-0">
                      <code>
                        {jsonLines.map((line, idx) => (
                          <span key={`line-${idx}`} className="block">
                            {renderHighlightedJsonLine(line, idx)}
                          </span>
                        ))}
                      </code>
                    </pre>
                  </div>
                </div>
              ) : null}

              {stage === 2 ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-bone">
                      <Layers className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                      <span>Quantity Schedule</span>
                    </div>
                    <span className="font-mono text-[11px] text-slate">
                      .blend + 4 cameras
                    </span>
                  </div>

                  <div
                    data-testid="fitout-quantity-schedule"
                    className="-mx-4 overflow-x-auto border-t border-[var(--border-hairline)] bg-void/75 sm:-mx-5"
                  >
                    <table className="w-full border-collapse text-left font-mono text-[11px] tabular-nums">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] text-slate">
                          <th className="px-4 py-2 font-medium sm:px-5">Class</th>
                          <th className="px-2.5 py-2 font-medium">Element</th>
                          <th className="px-2.5 py-2 font-medium">Qty</th>
                          <th className="px-4 py-2 font-medium sm:px-5">Spec</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        {activePreset.ifcSchedule.map((row) => (
                          <tr key={`${row.ifcClass}-${row.element}`}>
                            <td className="px-4 py-2 text-[#FF8452] sm:px-5">
                              {row.ifcClass}
                            </td>
                            <td className="px-2.5 py-2 font-sans text-xs text-bone">
                              {row.element}
                            </td>
                            <td className="px-2.5 py-2 text-bone">{row.qty}</td>
                            <td className="px-4 py-2 text-telemetry sm:px-5">
                              {row.tolerance}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : null}

              {stage === 3 ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-medium text-slate">
                      Automated Spatial Tolerance Checks
                    </span>
                    <span className="rounded-full border border-telemetry/45 bg-telemetry/12 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-telemetry">
                      AUDIT PASSED
                    </span>
                  </div>

                  <ul className="-mx-4 divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] bg-void/75 sm:-mx-5">
                    {activePreset.accuracyChecks.map((item) => (
                      <li
                        key={item.check}
                        className="flex items-center justify-between gap-3 px-4 py-2.5 sm:px-5"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2
                            className="h-3.5 w-3.5 shrink-0 text-telemetry"
                            aria-hidden="true"
                          />
                          <span className="text-xs text-bone">{item.check}</span>
                        </div>
                        <span className="shrink-0 font-mono text-[11px] tabular-nums text-telemetry">
                          {item.value}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px] tabular-nums">
                    {activePreset.ifcSchedule.map((row) => (
                      <div
                        key={row.element}
                        className="flex items-center justify-between gap-2 text-slate"
                      >
                        <span className="truncate">{row.element}</span>
                        <span className="shrink-0 text-bone">{row.qty}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          {/* Bottom Pipeline Telemetry Footer */}
          <div className="flex items-center justify-between gap-2 border-t border-[var(--border-hairline)] bg-void/45 px-4 py-2.5 font-mono text-[11px] tabular-nums text-slate sm:px-5">
            <span>Blender bpy + IfcOpenShell</span>
            <span>Stage {activePreset.code} / 04</span>
          </div>
        </div>
      </div>
    </div>
  );
}
