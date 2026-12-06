import { CASE_STUDIES } from '../data/caseStudies';
import { PIPELINE_LAYERS } from '../data/layers';

export interface StageCardProps {
  activeIndex: number;
}

export function StageCard({ activeIndex }: StageCardProps) {
  const safeIndex = activeIndex >= 0 && activeIndex < PIPELINE_LAYERS.length ? activeIndex : 0;
  const layer = PIPELINE_LAYERS[safeIndex];
  const related = CASE_STUDIES.filter((c) => c.layers.includes(layer.id));

  return (
    <div
      data-testid="stage-card"
      className="mt-2.5 rounded-2xl border border-[var(--line)] bg-raise/90 p-3 text-sm sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em] text-fg">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: layer.cssColor }}
          />
          <span>
            {layer.index} {layer.name}
          </span>
        </p>
        <span className="font-mono text-xs text-fg-3">Click a layer to filter work</span>
      </div>
      <p className="mt-1.5 text-sm leading-snug text-fg-2">{layer.detail}</p>
      {related.length > 0 ? (
        <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5">
          {related.map((study) => (
            <li key={study.slug}>
              <a
                href={`/work/${study.slug}/`}
                className="ulink text-xs text-fg hover:text-accent"
              >
                {study.title}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
