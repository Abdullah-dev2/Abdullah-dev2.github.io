import { useCallback, useId, useRef, useState } from 'react';

const MIN = 8;
const MAX = 92;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, Math.round(v)));

const BODY =
  'M 102 146 C 122 102, 188 84, 286 84 C 368 84, 424 108, 452 136 L 452 148 C 424 178, 368 200, 286 200 C 188 200, 122 184, 102 146 Z';

/**
 * Illustrative inspection frame: drag to compare the raw frame against a
 * U-Net style lesion mask, with the YOLO detection box on top.
 */
export function SeazeraLens() {
  const [split, setSplit] = useState(46);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragging = useRef<number | null>(null);
  const clipId = useId();
  const gridId = useId();

  const fromClientX = useCallback((clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    setSplit(clamp(((clientX - rect.left) / rect.width) * 100));
  }, []);

  const x = (split / 100) * 600;

  return (
    <div className="relative">
      <div
        ref={stageRef}
        data-testid="seazera-lens"
        onPointerDown={(e) => {
          dragging.current = e.pointerId;
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            /* synthetic events */
          }
          fromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging.current === e.pointerId) fromClientX(e.clientX);
        }}
        onPointerUp={() => {
          dragging.current = null;
        }}
        onPointerCancel={() => {
          dragging.current = null;
        }}
        className="relative cursor-ew-resize touch-pan-y select-none overflow-hidden bg-[#0e0f10]"
      >
        <svg
          viewBox="0 0 600 270"
          role="img"
          aria-label={`Illustrative tilapia frame, ${split}% raw image and ${100 - split}% segmentation mask`}
          className="block h-auto w-full"
        >
          <defs>
            <pattern id={gridId} width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(236,231,223,0.05)" strokeWidth="1" />
            </pattern>
            <clipPath id={clipId}>
              <rect x={x} y="0" width={600 - x} height="270" />
            </clipPath>
          </defs>
          <rect width="600" height="270" fill={`url(#${gridId})`} />

          <g transform="translate(0,-6)">
            {/* Raw frame */}
            <path d="M 218 86 C 275 56, 355 58, 412 88 L 402 104 C 345 86, 275 84, 224 102 Z" fill="#1e2226" stroke="#545a60" strokeWidth="1.2" />
            <path d="M 442 134 L 516 86 L 502 142 L 516 198 L 442 150 Z" fill="#1e2226" stroke="#545a60" strokeWidth="1.2" />
            <path d="M 342 192 L 406 208 L 394 182 Z" fill="#1a1d20" stroke="#545a60" strokeWidth="1.1" />
            <path d="M 225 190 L 258 214 L 266 193 Z" fill="#1a1d20" stroke="#545a60" strokeWidth="1.1" />
            <path d={BODY} fill="#262b30" stroke="#8b9096" strokeWidth="1.4" />
            <path
              d="M 210 100 C 202 130, 202 156, 210 184 M 248 92 C 240 128, 240 158, 248 192 M 288 89 C 280 128, 280 160, 288 195 M 328 93 C 320 128, 320 158, 328 191 M 368 102 C 360 128, 360 156, 368 182"
              fill="none"
              stroke="rgba(236,231,223,0.12)"
            />
            <path d="M 188 102 C 198 130, 198 158, 185 184" fill="none" stroke="#8b9096" strokeWidth="1.3" />
            <circle cx="144" cy="130" r="10" fill="#0b0b0a" stroke="#b4aea5" strokeWidth="1.2" />
            <circle cx="143" cy="129" r="4" fill="#ece7df" />
            <ellipse cx="322" cy="146" rx="34" ry="22" fill="rgba(255,106,43,0.12)" />
            <ellipse cx="216" cy="154" rx="18" ry="13" fill="rgba(255,106,43,0.1)" />

            {/* Mask side */}
            <g clipPath={`url(#${clipId})`}>
              <rect y="-10" width="600" height="290" fill="#0b0b0a" />
              <rect y="-10" width="600" height="290" fill={`url(#${gridId})`} />
              <path d={BODY} fill="rgba(142,163,184,0.16)" stroke="#8ea3b8" strokeWidth="1.4" />
              <polygon points="292,138 308,123 334,122 354,133 359,152 344,167 316,170 296,158" fill="rgba(255,106,43,0.55)" stroke="#ff8a57" strokeWidth="1.5" />
              <polygon points="306,142 320,132 341,134 347,149 334,159 314,157" fill="rgba(255,106,43,0.75)" />
              <polygon points="199,149 211,139 229,142 235,156 223,167 205,164" fill="rgba(255,106,43,0.5)" stroke="#ff8a57" strokeWidth="1.4" />
              <polygon points="382,126 396,120 407,130 398,141 384,137" fill="rgba(255,106,43,0.42)" stroke="#ff8a57" strokeWidth="1.3" />
            </g>

            {/* Detection box */}
            <rect x="92" y="62" width="434" height="160" rx="3" fill="none" stroke="#7fd69a" strokeWidth="1.3" strokeDasharray="5 4" />
            <rect x="92" y="42" width="128" height="20" fill="#7fd69a" />
            <text x="100" y="56" fill="#0b0b0a" fontSize="11" fontFamily="JetBrains Mono, monospace">
              tilapia 0.94
            </text>
          </g>

          <line x1={x} y1="0" x2={x} y2="270" stroke="#ece7df" strokeWidth="1.5" />
        </svg>

        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-3 font-mono text-[10px] uppercase tracking-[0.14em]">
          <span className="text-fg-2">Raw frame</span>
          <span className="text-accent-soft">U-Net mask</span>
        </div>
        <div
          aria-hidden="true"
          style={{ left: `${split}%` }}
          className="pointer-events-none absolute top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-fg font-mono text-[11px] text-bg shadow-[0_0_0_6px_rgba(11,11,10,0.5)]"
        >
          ↔
        </div>
      </div>

      <label className="sr-only" htmlFor="seazera-split">
        Segmentation comparison split
      </label>
      <input
        id="seazera-split"
        type="range"
        min={MIN}
        max={MAX}
        value={split}
        onChange={(e) => setSplit(clamp(Number(e.target.value)))}
        className="sr-only focus:not-sr-only focus:absolute focus:bottom-2 focus:left-1/2 focus:-translate-x-1/2"
      />
    </div>
  );
}
