import { useState } from 'react';
import { samples, SEAZERA_STEPS, type SeazeraStep } from '../../data/labs/seazera';

function SchematicSvg({ step }: { step: SeazeraStep['id'] }) {
  return (
    <div className="relative rounded-xl border border-[var(--line)] bg-bg p-4">
      <span className="absolute right-3 top-3 rounded-md border border-[var(--line)] bg-raise px-2 py-0.5 font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
        schematic
      </span>

      <svg
        viewBox="0 0 560 220"
        role="img"
        aria-label={
          step === 'detect'
            ? 'Schematic diagram of YOLO locating a fish inside a detection box'
            : step === 'classify'
              ? 'Schematic diagram of ResNet50 classifying the cropped fish'
              : 'Schematic diagram of U-Net outlining infected tissue on the fish'
        }
        className="mx-auto h-48 w-full max-w-lg"
      >
        {/* Subtle grid */}
        <line x1="20" y1="195" x2="540" y2="195" stroke="rgba(236,231,223,0.1)" />

        {/* Stylized fish silhouette */}
        <path
          d="M 110 112 C 140 62, 225 48, 322 58 C 378 64, 412 86, 434 106 L 496 66 L 480 112 L 496 158 L 434 118 C 412 138, 378 160, 322 166 C 225 176, 140 162, 110 112 Z"
          fill="rgba(143,173,219,0.14)"
          stroke="rgba(236,231,223,0.65)"
          strokeWidth="2"
        />
        <circle cx="164" cy="96" r="6" fill="none" stroke="rgba(236,231,223,0.75)" strokeWidth="2" />
        <path
          d="M 205 68 C 216 96, 216 128, 204 156"
          fill="none"
          stroke="rgba(236,231,223,0.45)"
          strokeWidth="1.5"
        />

        {/* Step 1: YOLO bounding box */}
        {step === 'detect' ? (
          <g>
            <rect
              x="94"
              y="40"
              width="416"
              height="144"
              rx="6"
              fill="none"
              stroke="#7fd69a"
              strokeWidth="2"
              strokeDasharray="7 5"
            />
            <rect x="94" y="18" width="128" height="22" rx="4" fill="#7fd69a" />
            <text x="104" y="33" fill="#0b0b0a" fontSize="12" fontFamily="monospace">
              YOLO: fish box
            </text>
          </g>
        ) : null}

        {/* Step 2: ResNet50 classification */}
        {step === 'classify' ? (
          <g>
            <rect
              x="94"
              y="40"
              width="416"
              height="144"
              rx="6"
              fill="none"
              stroke="rgba(240,232,217,0.5)"
              strokeWidth="1.5"
            />
            <rect
              x="160"
              y="186"
              width="240"
              height="26"
              rx="6"
              fill="#1b1b18"
              stroke="#f7c980"
            />
            <text
              x="280"
              y="203"
              textAnchor="middle"
              fill="#ece7df"
              fontSize="12"
              fontFamily="monospace"
            >
              ResNet50 → disease class
            </text>
          </g>
        ) : null}

        {/* Step 3: U-Net segmentation outline */}
        {step === 'segment' ? (
          <g>
            <path
              d="M 276 96 C 296 78, 344 82, 356 106 C 364 126, 336 144, 304 140 C 280 136, 266 114, 276 96 Z"
              fill="rgba(255,106,43,0.32)"
              stroke="#ff6a2b"
              strokeWidth="2.5"
            />
            <text x="242" y="198" fill="#ff8a57" fontSize="12" fontFamily="monospace">
              U-Net: infected-region mask
            </text>
          </g>
        ) : null}
      </svg>
    </div>
  );
}

export default function SeazeraStepper() {
  const [stepIdx, setStepIdx] = useState(0);
  const current = SEAZERA_STEPS[stepIdx];
  const sample = samples[0];

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-fg">SeaZera: three models, one diagnosis</h3>
        <p className="mt-1 text-sm text-fg-2">{current.plain}</p>
      </div>

      <ol className="grid gap-2.5 sm:grid-cols-3" aria-label="SeaZera pipeline steps">
        {SEAZERA_STEPS.map((step, i) => {
          const active = i === stepIdx;
          return (
            <li key={step.id}>
              <button
                type="button"
                aria-current={active ? 'step' : undefined}
                onClick={() => setStepIdx(i)}
                className={[
                  'tap-target flex w-full flex-col items-start rounded-xl border p-4 text-left transition-colors',
                  active
                    ? 'border-accent bg-raise-2 text-fg'
                    : 'border-[var(--line)] bg-bg/75 text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
                ].join(' ')}
              >
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
                  {step.stepNumber} · {step.model}
                </span>
                <span className="mt-1 text-base font-semibold text-fg">{step.title}</span>
                <span className="tabular mt-1.5 font-mono text-xs text-accent">{step.metric}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {sample ? (
        <figure className="overflow-hidden rounded-xl border border-[var(--line)] bg-bg p-3">
          <div className="relative">
            <img src={sample.imageSrc} alt={sample.alt} className="w-full rounded-lg" />
            <svg
              viewBox={`0 0 ${sample.width} ${sample.height}`}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {current.id === 'detect' ? (
                <rect
                  x={sample.box.x}
                  y={sample.box.y}
                  width={sample.box.width}
                  height={sample.box.height}
                  fill="none"
                  stroke="#7fd69a"
                  strokeWidth="3"
                  strokeDasharray="8 6"
                />
              ) : null}
              {current.id === 'segment' ? (
                <path
                  d={sample.maskPath}
                  fill="rgba(255,106,43,0.32)"
                  stroke="#ff6a2b"
                  strokeWidth="3"
                />
              ) : null}
            </svg>
          </div>
          <figcaption className="mt-2 font-mono text-xs text-fg-3">
            {current.model} — {current.id === 'classify' ? sample.diseaseLabel : current.metric}
          </figcaption>
        </figure>
      ) : (
        <SchematicSvg step={current.id} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-raise-2/70 p-4 text-sm">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            Active stage: {current.model}
          </p>
          <p className="mt-1 text-fg">
            {current.title} — <span className="tabular font-mono text-accent">{current.metric}</span>
          </p>
        </div>
        <a href="/work/seazera/" className="ulink text-sm font-medium text-fg hover:text-accent">
          Read SeaZera project page →
        </a>
      </div>
    </div>
  );
}
