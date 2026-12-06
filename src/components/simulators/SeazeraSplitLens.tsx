import { Activity, Microscope, SlidersHorizontal } from 'lucide-react';
import {
  useId,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  SIMULATOR_DATA,
  type SeazeraClassScore,
  type SeazeraModelPreset,
} from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';

export interface SeazeraSplitLensProps {
  embedded?: boolean;
}

type SegmentationModelId = 'unet' | 'yolov8m-seg';

const SEAZERA_CLASSES: SeazeraClassScore[] = SIMULATOR_DATA.seazera.classes;
const SEAZERA_MODELS: Record<SegmentationModelId, SeazeraModelPreset> =
  SIMULATOR_DATA.seazera.models;
const MODEL_OPTIONS: SeazeraModelPreset[] = [
  SEAZERA_MODELS.unet,
  SEAZERA_MODELS['yolov8m-seg'],
];

const SVG_WIDTH = 560;
const SVG_HEIGHT = 280;
const MIN_SPLIT = 8;
const MAX_SPLIT = 92;

function clampSplit(value: number): number {
  if (!Number.isFinite(value)) return 52;
  return Math.max(MIN_SPLIT, Math.min(MAX_SPLIT, Math.round(value)));
}

function getPolygonCentroid(pointsStr: string): { x: number; y: number } {
  const pairs = pointsStr
    .trim()
    .split(/\s+/)
    .map((pair) => pair.split(',').map(Number))
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));

  if (pairs.length === 0) return { x: 280, y: 140 };
  const sum = pairs.reduce(
    (acc, [x, y]) => ({ x: acc.x + x, y: acc.y + y }),
    { x: 0, y: 0 }
  );
  return { x: sum.x / pairs.length, y: sum.y / pairs.length };
}

/**
 * Interactive Seazera aquaculture computer-vision scanner comparing a dark-field
 * Nile tilapia optical/acoustic specimen frame against pixel-level Streptococcus
 * segmentation masks (U-Net TF/Keras vs YOLOv8m-seg) alongside ResNet50 6-class telemetry.
 */
export function SeazeraSplitLens({ embedded = false }: SeazeraSplitLensProps) {
  const [splitPct, setSplitPct] = useState<number>(52);
  const [activeModelId, setActiveModelId] =
    useState<SegmentationModelId>('unet');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const clipId = useId();

  const activeModel = SEAZERA_MODELS[activeModelId];
  const splitSvgX = (splitPct / 100) * SVG_WIDTH;
  const splitClipWidth = Math.max(0, SVG_WIDTH - splitSvgX);

  const updateSplitFromClientX = (clientX: number | undefined) => {
    if (typeof clientX !== 'number' || !Number.isFinite(clientX)) return;
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(clampSplit(pct));
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    activePointerIdRef.current =
      typeof event.pointerId === 'number' ? event.pointerId : null;
    setIsDragging(true);
    if (typeof event.pointerId === 'number') {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    updateSplitFromClientX(event.clientX);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    if (
      activePointerIdRef.current !== null &&
      typeof event.pointerId === 'number' &&
      activePointerIdRef.current !== event.pointerId
    ) {
      return;
    }
    updateSplitFromClientX(event.clientX);
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      activePointerIdRef.current !== null &&
      typeof event.pointerId === 'number' &&
      activePointerIdRef.current !== event.pointerId
    ) {
      return;
    }
    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    setIsDragging(false);
    if (
      typeof event.pointerId === 'number' &&
      event.currentTarget.hasPointerCapture?.(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (isDraggingRef.current) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    updateSplitFromClientX(event.clientX);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || activePointerIdRef.current !== null) return;
    updateSplitFromClientX(event.clientX);
  };

  const handleMouseUp = () => {
    if (activePointerIdRef.current !== null) return;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    if (activePointerIdRef.current !== null) return;
    isDraggingRef.current = false;
    setIsDragging(false);
  };

  const handleSelectModel = (modelId: SegmentationModelId) => {
    if (modelId === activeModelId) return;
    setActiveModelId(modelId);
    soundEngine.playTick();
  };

  const handleSliderChange = (nextPct: number) => {
    setSplitPct(clampSplit(nextPct));
  };

  const HeadingTag = embedded ? 'h4' : 'h3';

  return (
    <div
      className={
        embedded
          ? 'border-t border-[var(--border-hairline)] pt-5'
          : 'overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-plate'
      }
    >
      {/* Header & Model Switcher */}
      <div
        className={[
          'flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)]',
          embedded ? 'pb-4' : 'px-4 py-3.5 sm:px-6',
        ].join(' ')}
      >
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Microscope className="h-4 w-4 text-signal" aria-hidden="true" />
            <HeadingTag className="font-display text-base font-bold tracking-tight text-bone sm:text-lg">
              Aquaculture Lesion Split-Lens
            </HeadingTag>
          </div>
          <span className="rounded-full border border-[var(--border-strong)] bg-steel px-2.5 py-0.5 font-mono text-[11px] text-slate">
            Interactive simulation
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Segmentation model"
            className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-void/75 p-0.5"
          >
            {MODEL_OPTIONS.map((model) => {
              const isSelected = model.id === activeModelId;
              return (
                <button
                  key={model.id}
                  type="button"
                  aria-pressed={isSelected}
                  data-cursor="MODEL"
                  onClick={() => handleSelectModel(model.id)}
                  className={[
                    'rounded-full px-3 py-1 font-mono text-[11px] font-medium transition-colors',
                    isSelected
                      ? 'bg-steel text-telemetry'
                      : 'text-slate hover:text-bone',
                  ].join(' ')}
                >
                  {model.label}
                </button>
              );
            })}
          </div>

          <div
            aria-live="polite"
            className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-void/80 px-3 py-1 font-mono text-[11px] tabular-nums text-bone"
          >
            <span
              aria-hidden="true"
              className="pulse-telemetry h-2 w-2 rounded-full bg-signal"
            />
            <span>
              {activeModel.label} · Dice {activeModel.dice.toFixed(3)} ·{' '}
              {activeModel.inferenceMs} ms
            </span>
          </div>
        </div>
      </div>

      {/* Main Diagnostics Split: Left Optical Split Viewport + Right ResNet50 6-Class Panel */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Interactive Split-Lens Specimen Scanner */}
        <div
          className={[
            'flex flex-col justify-between lg:col-span-7',
            embedded ? 'pt-4 lg:pr-5' : 'p-4 sm:p-5',
          ].join(' ')}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 font-mono text-[11px]">
            <span className="inline-flex items-center gap-1.5 text-slate">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-bone/75"
              />
              <span>Raw Specimen Frame</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-signal">
              <span>Streptococcus Segmentation</span>
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-signal"
              />
            </span>
          </div>

          {/* Pointer-draggable SVG Split Viewport */}
          <div
            ref={stageRef}
            data-testid="seazera-split-stage"
            data-cursor="DRAG LENS"
            data-split-pct={splitPct}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseLeave}
            className="relative overflow-hidden rounded-[10px] border border-[var(--border-hairline)] bg-void/90 touch-none select-none cursor-ew-resize"
          >
            <svg
              role="img"
              aria-label={`Tilapia Streptococcus split-lens comparison using ${activeModel.label} at ${splitPct} percent split`}
              viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
              className="block h-auto w-full select-none"
            >
              <defs>
                <clipPath id={clipId}>
                  <rect
                    data-testid="seazera-mask-clip-rect"
                    x={splitSvgX}
                    y={0}
                    width={splitClipWidth}
                    height={SVG_HEIGHT}
                  />
                </clipPath>
              </defs>

              {/* Precision optical/acoustic calibration blueprint */}
              <g
                aria-hidden="true"
                stroke="rgba(244, 240, 232, 0.05)"
                strokeWidth="1"
              >
                <line x1="0" y1="70" x2={SVG_WIDTH} y2="70" />
                <line
                  x1="0"
                  y1="140"
                  x2={SVG_WIDTH}
                  y2="140"
                  strokeDasharray="4 5"
                />
                <line x1="0" y1="210" x2={SVG_WIDTH} y2="210" />
                <line x1="140" y1="0" x2="140" y2={SVG_HEIGHT} />
                <line x1="280" y1="0" x2="280" y2={SVG_HEIGHT} />
                <line x1="420" y1="0" x2="420" y2={SVG_HEIGHT} />
              </g>

              {/* Corner calibration brackets + 50mm specimen scale */}
              <g
                aria-hidden="true"
                stroke="rgba(244, 240, 232, 0.22)"
                strokeWidth="1.25"
                fill="none"
              >
                <path d="M 16 32 L 16 16 L 32 16" />
                <path d="M 528 16 L 544 16 L 544 32" />
                <path d="M 16 248 L 16 264 L 32 264" />
                <path d="M 528 264 L 544 264 L 544 248" />
                <line x1="28" y1="248" x2="108" y2="248" />
                <line x1="28" y1="244" x2="28" y2="252" />
                <line x1="68" y1="245" x2="68" y2="251" />
                <line x1="108" y1="244" x2="108" y2="252" />
              </g>
              <text
                x="28"
                y="238"
                fill="#9CA1AC"
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
              >
                50 mm · Oreochromis niloticus
              </text>

              {/* LEFT / BASE LAYER: Raw dark-field optical tilapia specimen geometry */}
              <g data-testid="seazera-raw-layer">
                {/* Dorsal, anal & pelvic geometric fin geometry */}
                <path
                  d="M 204 86 L 234 52 L 366 64 L 386 106"
                  fill="#12151C"
                  stroke="#666B76"
                  strokeWidth="1.2"
                />
                <path
                  d="M 226 190 L 248 220 L 284 196"
                  fill="#12151C"
                  stroke="#666B76"
                  strokeWidth="1.2"
                />
                <path
                  d="M 316 190 L 342 218 L 384 176"
                  fill="#12151C"
                  stroke="#666B76"
                  strokeWidth="1.2"
                />
                {/* Caudal fin geometry */}
                <path
                  d="M 406 125 L 478 82 L 466 139 L 478 194 L 406 151 Z"
                  fill="#12151C"
                  stroke="#666B76"
                  strokeWidth="1.25"
                />
                {/* Primary anatomical specimen contour */}
                <path
                  d="M 94 140 C 118 96, 184 74, 268 78 C 336 82, 384 106, 412 126 L 412 152 C 384 172, 336 196, 264 198 C 182 200, 118 176, 94 140 Z"
                  fill="#161920"
                  stroke="#9CA1AC"
                  strokeWidth="1.5"
                />
                {/* Myomere & fin ray technical calibration lines */}
                <g
                  aria-hidden="true"
                  stroke="rgba(244, 240, 232, 0.12)"
                  strokeWidth="1"
                  fill="none"
                >
                  <path d="M 228 84 Q 238 138 226 192" />
                  <path d="M 254 81 Q 264 138 252 195" />
                  <path d="M 280 82 Q 290 138 278 194" />
                  <path d="M 306 86 Q 316 138 304 191" />
                  <path d="M 332 92 Q 340 138 330 185" />
                  <path d="M 358 101 Q 364 138 356 175" />
                  <path d="M 384 112 Q 388 138 382 164" />
                  <line x1="414" y1="133" x2="469" y2="112" />
                  <line x1="414" y1="139" x2="466" y2="139" />
                  <line x1="414" y1="145" x2="469" y2="165" />
                </g>
                {/* Operculum gill plate & lateral sensory curve */}
                <path
                  d="M 192 92 C 210 116, 210 162, 188 186"
                  fill="none"
                  stroke="#9CA1AC"
                  strokeWidth="1.4"
                />
                <path
                  d="M 204 128 Q 294 114, 398 136"
                  fill="none"
                  stroke="rgba(244, 240, 232, 0.28)"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                />
                {/* Pectoral fin geometry */}
                <path
                  d="M 204 150 L 252 142 L 244 172 L 204 166 Z"
                  fill="#0E1014"
                  stroke="rgba(244, 240, 232, 0.32)"
                  strokeWidth="1.15"
                />
                {/* Ocular calibration reticle */}
                <circle
                  cx="142"
                  cy="124"
                  r="14"
                  fill="#0E1014"
                  stroke="#F4F0E8"
                  strokeOpacity="0.45"
                  strokeWidth="1.25"
                />
                <circle
                  cx="142"
                  cy="124"
                  r="6"
                  fill="#07080A"
                  stroke="#9CA1AC"
                  strokeWidth="1.1"
                />
                <line
                  x1="124"
                  y1="124"
                  x2="160"
                  y2="124"
                  stroke="rgba(244, 240, 232, 0.25)"
                  strokeWidth="0.9"
                />
                <line
                  x1="142"
                  y1="106"
                  x2="142"
                  y2="142"
                  stroke="rgba(244, 240, 232, 0.25)"
                  strokeWidth="0.9"
                />
              </g>

              {/* RIGHT / CLIPPED LAYER: Streptococcus lesion segmentation mask */}
              <g
                data-testid="seazera-mask-layer"
                clipPath={`url(#${clipId})`}
              >
                <rect
                  x="0"
                  y="0"
                  width={SVG_WIDTH}
                  height={SVG_HEIGHT}
                  fill="#FF5C1A"
                  fillOpacity="0.04"
                />

                {/* Highlighted anatomical wire overlay inside diagnostic region */}
                <path
                  d="M 94 140 C 118 96, 184 74, 268 78 C 336 82, 384 106, 412 126 L 412 152 C 384 172, 336 196, 264 198 C 182 200, 118 176, 94 140 Z"
                  fill="none"
                  stroke={activeModelId === 'unet' ? '#FF5C1A' : '#C8FF3D'}
                  strokeOpacity="0.48"
                  strokeWidth="1.35"
                />

                {/* Active Model Lesion Segmentation Polygons */}
                {activeModel.polygons.map((points, idx) => {
                  const center = getPolygonCentroid(points);
                  const strokeColor =
                    activeModelId === 'unet' ? '#FF5C1A' : '#C8FF3D';
                  return (
                    <g key={`${activeModel.id}-poly-${idx}`}>
                      <polygon
                        data-testid="seazera-lesion-polygon"
                        points={points}
                        fill="#FF5C1A"
                        fillOpacity="0.34"
                        stroke={strokeColor}
                        strokeWidth={activeModelId === 'unet' ? 2 : 1.75}
                        strokeDasharray={
                          activeModelId === 'yolov8m-seg' ? '5 3' : undefined
                        }
                      />
                      <circle
                        cx={center.x}
                        cy={center.y}
                        r="2.8"
                        fill={strokeColor}
                      />
                      <text
                        x={center.x + 6}
                        y={center.y - 6}
                        fill="#F4F0E8"
                        fontSize="9"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        L{idx + 1}
                      </text>
                    </g>
                  );
                })}

                <text
                  x={SVG_WIDTH - 24}
                  y="32"
                  textAnchor="end"
                  fill={activeModelId === 'unet' ? '#FF8452' : '#C8FF3D'}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {activeModel.id === 'unet'
                    ? 'PIXEL SEMANTIC MASK'
                    : 'INSTANCE POLYGON MASK'}
                </text>
              </g>
            </svg>

            {/* Glowing Split Beam Divider */}
            <div
              aria-hidden="true"
              className={[
                'pointer-events-none absolute inset-y-0 w-px bg-signal transition-shadow',
                isDragging
                  ? 'shadow-[0_0_16px_rgba(255,92,26,0.95)]'
                  : 'shadow-[0_0_10px_rgba(255,92,26,0.65)]',
              ].join(' ')}
              style={{ left: `${splitPct}%` }}
            >
              <div
                className={[
                  'absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-signal transition-transform',
                  isDragging
                    ? 'scale-110 bg-signal text-void'
                    : 'bg-void text-signal',
                ].join(' ')}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </div>
            </div>
          </div>

          {/* Accessible Keyboard Range Control */}
          <div className="mt-3 flex items-center gap-3">
            <label
              htmlFor={`seazera-slider-${clipId}`}
              className="shrink-0 font-mono text-[11px] tabular-nums text-slate"
            >
              Split {splitPct}%
            </label>
            <input
              id={`seazera-slider-${clipId}`}
              type="range"
              min={MIN_SPLIT}
              max={MAX_SPLIT}
              step={1}
              value={splitPct}
              aria-label="Segmentation lens split"
              onChange={(event) => handleSliderChange(Number(event.target.value))}
              className="h-1.5 w-full cursor-ew-resize accent-[#FF5C1A]"
            />
            <span className="hidden shrink-0 font-mono text-[11px] text-slate sm:inline">
              Drag or Arrow Keys
            </span>
          </div>

          {/* Model Segmentation Metrics Strip */}
          <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-[var(--border-hairline)] pt-3.5 font-mono tabular-nums sm:grid-cols-4">
            <div>
              <dt className="text-[11px] text-slate">Dice Score</dt>
              <dd
                data-testid="seazera-dice-readout"
                className="mt-0.5 text-sm font-semibold text-telemetry"
              >
                {activeModel.dice.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate">IoU</dt>
              <dd
                data-testid="seazera-iou-readout"
                className="mt-0.5 text-sm font-semibold text-bone"
              >
                {activeModel.iou.toFixed(3)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate">Inference</dt>
              <dd
                data-testid="seazera-latency-readout"
                className="mt-0.5 text-sm font-semibold text-signal"
              >
                {activeModel.inferenceMs} ms
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-slate">Lesion Area</dt>
              <dd
                data-testid="seazera-area-readout"
                className="mt-0.5 text-sm font-semibold text-bone"
              >
                {activeModel.lesionAreaPct.toFixed(1)}%
              </dd>
            </div>
          </dl>

          <p className="mt-2.5 text-xs leading-relaxed text-slate">
            {activeModel.contourSummary}
          </p>
        </div>

        {/* Adjacent ResNet50 (PyTorch) 6-Class Tilapia Pathology Panel */}
        <div
          className={[
            'flex flex-col justify-between lg:col-span-5',
            embedded ? 'pt-4 lg:pl-5 lg:pt-4' : 'bg-void/40 p-4 sm:p-5',
          ].join(' ')}
        >
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2">
                <Activity className="h-4 w-4 text-telemetry" aria-hidden="true" />
                <span className="font-display text-sm font-bold text-bone">
                  ResNet50 (PyTorch)
                </span>
              </div>
              <span className="font-mono text-[11px] text-slate">
                6-Class Classification
              </span>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate">
              Stage-1 pathology confidence distribution paired with pixel-level{' '}
              {activeModel.framework} lesion masks.
            </p>

            <ul className="mt-4 space-y-3">
              {SEAZERA_CLASSES.map((cls, index) => {
                const pct = (cls.confidence * 100).toFixed(1);
                const isTop = index === 0;
                const barWidth = Math.max(2, Math.round(cls.confidence * 100));

                return (
                  <li key={cls.label} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={[
                            'truncate font-medium',
                            isTop ? 'text-bone' : 'text-slate',
                          ].join(' ')}
                        >
                          {cls.label}
                        </span>
                        {isTop ? (
                          <span className="shrink-0 rounded-full border border-signal/55 bg-signal/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#FF8452]">
                            PREDICTED
                          </span>
                        ) : null}
                      </div>

                      <span
                        className={[
                          'shrink-0 font-mono text-xs font-semibold tabular-nums',
                          isTop
                            ? 'text-signal'
                            : cls.severity === 'healthy'
                              ? 'text-telemetry'
                              : 'text-slate',
                        ].join(' ')}
                      >
                        {pct}%
                      </span>
                    </div>

                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-steel">
                      <div
                        className={[
                          'h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
                          isTop
                            ? 'bg-signal'
                            : cls.severity === 'healthy'
                              ? 'bg-telemetry'
                              : 'bg-slate/55',
                        ].join(' ')}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-[var(--border-hairline)] pt-3 font-mono text-[11px] tabular-nums text-slate">
            <span>Dual-Stage Aquaculture CV</span>
            <span className="text-bone">
              Split {splitPct}% · {activeModel.framework}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
