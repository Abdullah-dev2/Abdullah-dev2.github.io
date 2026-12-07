import { useId } from 'react';

const TRAINING_STAGES = [
  { name: 'Ingestion', detail: 'Catalog and interaction data intake' },
  { name: 'Durable job queue', detail: 'Redis Streams' },
  { name: 'Embeddings and catalog', detail: 'Multilingual Gemini embeddings + embedding cache' },
  { name: 'Trainers', detail: 'Model training pipeline' },
  { name: 'Evaluation', detail: 'Temporal split and popularity baseline' },
  { name: 'MLflow registry and releases', detail: 'Signed model artifacts' },
];

/**
 * CSS-only ownership view for the GoCare recommendation engine.
 * Renders a vertical staged list with arrows only between the training stages.
 */
export function RecommenderDiagram() {
  const uid = useId().replace(/:/g, '');
  const groupName = `rec-owner-${uid}`;
  const wholeId = `rec-whole-${uid}`;
  const ownedId = `rec-owned-${uid}`;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-raise/50 p-4 sm:p-5">
      <input
        type="radio"
        id={wholeId}
        name={groupName}
        defaultChecked
        className="diagram-radio-whole sr-only"
      />
      <input
        type="radio"
        id={ownedId}
        name={groupName}
        className="diagram-toggle-input sr-only"
      />

      <div
        className="diagram-controls flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Ownership highlight"
      >
        <label
          htmlFor={wholeId}
          className="diagram-label-whole tap-target inline-flex min-h-10 cursor-pointer items-center rounded-full border border-[var(--line)] bg-bg px-4 font-mono text-xs uppercase tracking-[0.08em] text-fg-2 transition-colors hover:border-[var(--line-strong)]"
        >
          Whole system
        </label>
        <label
          htmlFor={ownedId}
          className="diagram-label-owned tap-target inline-flex min-h-10 cursor-pointer items-center rounded-full border border-[var(--line)] bg-bg px-4 font-mono text-xs uppercase tracking-[0.08em] text-fg-2 transition-colors hover:border-[var(--line-strong)]"
        >
          What I owned
        </label>
      </div>

      <div className="diagram-canvas mt-5 grid gap-5 md:grid-cols-12">
        <div
          data-owned="false"
          className="flex flex-col justify-between rounded-xl border border-[var(--line)] bg-bg/80 p-4 md:col-span-5"
        >
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
              Inference service
            </p>
            <h3 className="diagram-node-text mt-2 text-base font-semibold text-fg">
              FastAPI / gRPC serving
            </h3>
            <p className="diagram-node-text mt-1.5 text-sm text-fg-2">
              Separate serving service: median latency 230 ms → 4.6 ms (up to 50× faster); peak
              throughput 16.5 → 214 requests per second.
            </p>
          </div>
          <p className="mt-4 font-mono text-xs text-fg-3">Co-led split</p>
        </div>

        <div className="md:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            Training service (owned end to end)
          </p>
          <ol className="mt-3 space-y-2">
            {TRAINING_STAGES.map((stage, i) => (
              <li key={stage.name}>
                <div
                  data-owned="true"
                  className="rounded-xl border border-[var(--line-strong)] bg-bg/90 px-4 py-3 transition-colors"
                >
                  <p className="diagram-node-text text-sm font-semibold text-fg">{stage.name}</p>
                  <p className="diagram-node-text mt-0.5 text-xs text-fg-2">{stage.detail}</p>
                </div>
                {i < TRAINING_STAGES.length - 1 ? (
                  <p
                    aria-hidden="true"
                    className="py-0.5 text-center font-mono text-xs text-fg-3"
                  >
                    ↓
                  </p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
