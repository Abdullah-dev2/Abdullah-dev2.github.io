import { useId } from 'react';

const COUNCIL_STAGES = [
  { name: 'Question', detail: 'User prompt and conversation memory', owned: true },
  { name: 'Models answer', detail: 'Multiple models respond independently (Claude, GPT, Gemini)', owned: true },
  { name: 'Anonymous ranking', detail: 'Models rank each other’s answers anonymously', owned: true },
  { name: 'Revision', detail: 'Models revise using peer feedback', owned: true },
  { name: 'Chairman verdict', detail: 'Final answer streamed live to React UI (PDF/Markdown export)', owned: true },
];

export function CouncilDiagram() {
  const uid = useId().replace(/:/g, '');
  const groupName = `council-owner-${uid}`;
  const wholeId = `council-whole-${uid}`;
  const ownedId = `council-owned-${uid}`;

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
        <div className="space-y-3 md:col-span-5">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            Side inputs and external APIs
          </p>
          <div
            data-owned="true"
            className="rounded-xl border border-[var(--line-strong)] bg-bg/90 p-4"
          >
            <p className="diagram-node-text text-sm font-semibold text-fg">PDF RAG</p>
            <p className="diagram-node-text mt-1 text-xs text-fg-2">
              Document retrieval with numbered citations
            </p>
          </div>
          <div
            data-owned="true"
            className="rounded-xl border border-[var(--line-strong)] bg-bg/90 p-4"
          >
            <p className="diagram-node-text text-sm font-semibold text-fg">Web research</p>
            <p className="diagram-node-text mt-1 text-xs text-fg-2">
              Parallel retrieval via Tavily, Serper and Firecrawl
            </p>
          </div>
          <div
            data-owned="false"
            className="rounded-xl border border-[var(--line)] bg-bg/80 p-4"
          >
            <p className="diagram-node-text text-sm font-semibold text-fg">Hosted LLM APIs</p>
            <p className="diagram-node-text mt-1 text-xs text-fg-2">
              Claude, GPT and Gemini upstream providers
            </p>
          </div>
        </div>

        <div className="md:col-span-7">
          <p className="font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            Council flow (designed and built end to end)
          </p>
          <ol className="mt-3 space-y-2">
            {COUNCIL_STAGES.map((stage, i) => (
              <li key={stage.name}>
                <div
                  data-owned={stage.owned ? 'true' : 'false'}
                  className="rounded-xl border border-[var(--line-strong)] bg-bg/90 px-4 py-3 transition-colors"
                >
                  <p className="diagram-node-text text-sm font-semibold text-fg">{stage.name}</p>
                  <p className="diagram-node-text mt-0.5 text-xs text-fg-2">{stage.detail}</p>
                </div>
                {i < COUNCIL_STAGES.length - 1 ? (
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
