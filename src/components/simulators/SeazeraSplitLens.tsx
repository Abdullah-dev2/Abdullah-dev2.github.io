import { useCallback, useId, useRef, useState } from 'react';
import { MoveHorizontal, ScanLine } from 'lucide-react';
import { SEAZERA_DEMO_DATA } from '../../data/portfolio';

const MIN_SPLIT = 10;
const MAX_SPLIT = 90;

function clampSplit(value: number): number {
  return Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, Math.round(value)));
}

export function SeazeraSplitLens() {
  const [split, setSplit] = useState(42);
  const [showYoloBox, setShowYoloBox] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const isMouseDraggingRef = useRef(false);
  const maskClipId = useId();
  const gridPatternId = useId();

  const updateFromClientX = useCallback((clientX: number) => {
    if (!Number.isFinite(clientX)) return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(clampSplit(pct));
  }, []);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    activePointerIdRef.current = event.pointerId;
    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Ignore synthetic events in tests without active pointer
    }
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    activePointerIdRef.current = null;
    try {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      // Ignore synthetic pointer capture release errors
    }
  };

  const handleMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null) return;
    isMouseDraggingRef.current = true;
    updateFromClientX(event.clientX);
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null || !isMouseDraggingRef.current) return;
    updateFromClientX(event.clientX);
  };

  const handleMouseEnd = () => {
    if (activePointerIdRef.current !== null) return;
    isMouseDraggingRef.current = false;
  };

  const clipX = (split / 100) * 600;

  return (
    <div className="border-t border-[var(--border-hairline)]">
      {/* Compact control bar (<= 2 controls) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-paper/70 px-5 py-3 sm:px-7">
        <span className="text-xs font-medium text-ink-secondary">
          Drag split lens · Raw image vs. U-Net lesion mask
        </span>

        <button
          type="button"
          onClick={() => setShowYoloBox((prev) => !prev)}
          aria-pressed={showYoloBox}
          className={[
            'inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
            showYoloBox
              ? 'border-cobalt bg-cobalt-soft text-cobalt'
              : 'border-[var(--border-strong)] bg-white text-ink-secondary hover:text-ink',
          ].join(' ')}
        >
          <ScanLine className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{showYoloBox ? 'YOLO box: On' : 'YOLO box: Off'}</span>
        </button>
      </div>

      {/* Flush 2-column split (zero nested bordered cards) */}
      <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Interactive split-lens viewport */}
        <div className="flex flex-col lg:col-span-7">
          <div
            ref={stageRef}
            data-testid="seazera-lens-stage"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseEnd}
            onMouseLeave={handleMouseEnd}
            className="relative cursor-ew-resize select-none overflow-hidden bg-[#101926] touch-none"
          >
            {/* Always-crisp >=12px HTML viewport edge labels (never shrunk inside SVG on mobile) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3.5 py-2.5 font-mono text-xs"
            >
              <span className="rounded bg-[#101926]/80 px-1.5 py-0.5 text-[#CBD5E1]">
                Raw frame
              </span>
              <span className="rounded bg-[#101926]/80 px-1.5 py-0.5 text-[#93C5FD]">
                U-Net mask
              </span>
            </div>

            <svg
              viewBox="0 0 600 280"
              role="img"
              aria-label={`Illustrative tilapia inspection frame with U-Net segmentation overlay at ${split}% split`}
              className="block h-auto w-full"
            >
              <defs>
                <pattern
                  id={gridPatternId}
                  width="30"
                  height="30"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 30 0 L 0 0 0 30"
                    fill="none"
                    stroke="rgba(232, 240, 250, 0.06)"
                    strokeWidth="1"
                  />
                </pattern>
                <clipPath id={maskClipId}>
                  <rect x={clipX} y="0" width={600 - clipX} height="280" />
                </clipPath>
              </defs>

              <rect width="600" height="280" fill="#101926" />
              <rect width="600" height="280" fill={`url(#${gridPatternId})`} />

              {/* Base anatomical Nile tilapia geometric contour */}
              <g>
                {/* Dorsal fin */}
                <path
                  d="M 218 86 C 275 56, 355 58, 412 88 L 402 104 C 345 86, 275 84, 224 102 Z"
                  fill="#1C2C42"
                  stroke="#64748B"
                  strokeWidth="1.2"
                />
                {/* Tail fin */}
                <path
                  d="M 442 134 L 516 86 L 502 142 L 516 198 L 442 150 Z"
                  fill="#1C2C42"
                  stroke="#64748B"
                  strokeWidth="1.2"
                />
                {/* Anal & pelvic fins */}
                <path
                  d="M 342 192 L 406 208 L 394 182 Z"
                  fill="#19283C"
                  stroke="#64748B"
                  strokeWidth="1.1"
                />
                <path
                  d="M 225 190 L 258 214 L 266 193 Z"
                  fill="#19283C"
                  stroke="#64748B"
                  strokeWidth="1.1"
                />
                {/* Body silhouette */}
                <path
                  d="M 102 146 C 122 102, 188 84, 286 84 C 368 84, 424 108, 452 136 L 452 148 C 424 178, 368 200, 286 200 C 188 200, 122 184, 102 146 Z"
                  fill="#23364F"
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                {/* Subtle scale striations */}
                <path
                  d="M 210 100 C 202 130, 202 156, 210 184 M 248 92 C 240 128, 240 158, 248 192 M 288 89 C 280 128, 280 160, 288 195 M 328 93 C 320 128, 320 158, 328 191 M 368 102 C 360 128, 360 156, 368 182"
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.2)"
                  strokeWidth="1"
                />
                {/* Gill operculum */}
                <path
                  d="M 188 102 C 198 130, 198 158, 185 184"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1.4"
                />
                {/* Eye */}
                <circle cx="144" cy="130" r="10.5" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.3" />
                <circle cx="143" cy="129" r="4.5" fill="#E2E8F0" />
                {/* Subtle raw tissue darkening */}
                <ellipse cx="322" cy="146" rx="34" ry="22" fill="rgba(125, 41, 62, 0.24)" />
                <ellipse cx="216" cy="154" rx="18" ry="13" fill="rgba(125, 41, 62, 0.18)" />
              </g>

              {/* Clipped U-Net semantic segmentation mask side */}
              <g clipPath={`url(#${maskClipId})`}>
                <rect width="600" height="280" fill="rgba(29, 78, 216, 0.1)" />
                {/* Re-highlight body contour */}
                <path
                  d="M 102 146 C 122 102, 188 84, 286 84 C 368 84, 424 108, 452 136 L 452 148 C 424 178, 368 200, 286 200 C 188 200, 122 184, 102 146 Z"
                  fill="rgba(56, 189, 248, 0.14)"
                  stroke="#60A5FA"
                  strokeWidth="1.6"
                />
                {/* Primary infected lesion polygon (U-Net mask) */}
                <polygon
                  points="292,138 308,123 334,122 354,133 359,152 344,167 316,170 296,158"
                  fill="rgba(244, 63, 94, 0.42)"
                  stroke="#FDA4AF"
                  strokeWidth="1.8"
                />
                <polygon
                  points="306,142 320,132 341,134 347,149 334,159 314,157"
                  fill="rgba(225, 29, 72, 0.45)"
                />
                {/* Secondary opercular lesion polygon */}
                <polygon
                  points="199,149 211,139 229,142 235,156 223,167 205,164"
                  fill="rgba(244, 63, 94, 0.38)"
                  stroke="#FDA4AF"
                  strokeWidth="1.6"
                />
                {/* Small dorsal margin patch */}
                <polygon
                  points="382,126 396,120 407,130 398,141 384,137"
                  fill="rgba(244, 63, 94, 0.34)"
                  stroke="#FDA4AF"
                  strokeWidth="1.5"
                />
                <text
                  x="325"
                  y="150"
                  textAnchor="middle"
                  fill="#FFF1F2"
                  fontSize="12"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  L1
                </text>
              </g>

              {/* Toggleable YOLO species detection bounding box */}
              {showYoloBox ? (
                <g data-testid="yolo-bbox-overlay">
                  <rect
                    x="92"
                    y="58"
                    width="434"
                    height="164"
                    rx="4"
                    fill="none"
                    stroke="#34D399"
                    strokeWidth="1.5"
                    strokeDasharray="6 4"
                  />
                  <rect x="92" y="37" width="182" height="21" rx="3" fill="#13734F" />
                  <text
                    x="100"
                    y="52"
                    fill="#FFFFFF"
                    fontSize="12"
                    fontWeight="600"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    tilapia · 93.6% mAP
                  </text>
                </g>
              ) : null}

              {/* Vertical draggable split line */}
              <line
                x1={clipX}
                y1="0"
                x2={clipX}
                y2="280"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </svg>

            {/* Centered grab handle */}
            <div
              aria-hidden="true"
              style={{ left: `${split}%` }}
              className="pointer-events-none absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/80 bg-cobalt text-white shadow-md"
            >
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>

          {/* Accessible range slider & real test-set metrics (flex-1 keeps bottom flush with right pane) */}
          <div className="flex flex-1 flex-col justify-center gap-3 border-t border-[var(--border-hairline)] bg-paper/60 px-5 py-4 sm:px-7">
            <div className="flex items-center gap-3">
              <label
                htmlFor="seazera-split-range"
                className="shrink-0 font-mono text-xs tabular-nums text-ink-secondary"
              >
                Split {split}%
              </label>
              <input
                id="seazera-split-range"
                type="range"
                min={MIN_SPLIT}
                max={MAX_SPLIT}
                value={split}
                aria-label="Segmentation lens split"
                onChange={(event) => setSplit(clampSplit(Number(event.target.value)))}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-ink/15 accent-cobalt"
              />
            </div>

            <dl className="grid grid-cols-3 gap-3 pt-1">
              <div>
                <dt className="text-xs text-ink-muted">YOLO mAP@0.5</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink">
                  {SEAZERA_DEMO_DATA.yoloMap}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">U-Net Dice</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-cobalt">
                  {SEAZERA_DEMO_DATA.unetDice}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-ink-muted">U-Net IoU</dt>
                <dd className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-ink">
                  {SEAZERA_DEMO_DATA.unetIou}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: ResNet50 Classification Readout (strictly >= 12px text) */}
        <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <h4 className="font-display text-base font-bold text-ink">
                ResNet50 Classifier
              </h4>
              <span className="font-mono text-xs font-semibold tabular-nums text-emerald">
                {SEAZERA_DEMO_DATA.resnetAccuracy} test acc
              </span>
            </div>
            <p className="mt-1.5 max-w-[44ch] text-pretty text-xs leading-relaxed text-ink-secondary">
              {SEAZERA_DEMO_DATA.caption}
            </p>

            <ul className="mt-5 space-y-3" aria-label="Illustrative ResNet50 class probabilities">
              {SEAZERA_DEMO_DATA.classes.map((cls) => (
                <li key={cls.label}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={
                        cls.predicted ? 'font-semibold text-ink' : 'text-ink-secondary'
                      }
                    >
                      {cls.label}
                    </span>
                    <span
                      className={[
                        'shrink-0 font-mono tabular-nums',
                        cls.predicted ? 'font-semibold text-cobalt' : 'text-ink-muted',
                      ].join(' ')}
                    >
                      {cls.share.toFixed(1)}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-tint">
                    <div
                      className={[
                        'h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none',
                        cls.predicted ? 'bg-cobalt' : 'bg-ink/25',
                      ].join(' ')}
                      style={{ width: `${Math.max(cls.share, 2)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 border-t border-[var(--border-hairline)] pt-3 text-xs text-ink-muted">
            Specimen: {SEAZERA_DEMO_DATA.species}
          </p>
        </div>
      </div>
    </div>
  );
}
