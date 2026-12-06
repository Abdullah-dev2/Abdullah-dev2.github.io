import { CASE_STUDIES } from '../data/caseStudies';
import { PIPELINE_LAYERS } from '../data/layers';

export interface StageCardProps {
  activeIndex: number;
}

const LAYER_ITEMS = PIPELINE_LAYERS.map((layer) => ({
  layer,
  related: CASE_STUDIES.filter((c) => c.layers.includes(layer.id)),
}));

function StageCardContent({
  item,
  interactive,
}: {
  item: (typeof LAYER_ITEMS)[number];
  interactive: boolean;
}) {
  return (
    <div
      aria-hidden={interactive ? undefined : true}
      className={
        interactive
          ? 'col-start-1 row-start-1'
          : 'invisible pointer-events-none select-none col-start-1 row-start-1'
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={[
            'flex items-center gap-2 font-mono text-xs uppercase tracking-[0.08em]',
            interactive ? 'text-fg' : '',
          ].join(' ')}
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full"
            style={interactive ? { backgroundColor: item.layer.cssColor } : undefined}
          />
          <span>
            {item.layer.index} {item.layer.name}
          </span>
        </p>
        <span className="font-mono text-xs text-fg-3">Click a layer to filter work</span>
      </div>
      <p className="mt-1.5 text-sm leading-snug text-fg-2">{item.layer.detail}</p>
      {item.related.length > 0 ? (
        <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5 text-xs leading-5">
          {item.related.map((study) => (
            <li key={study.slug}>
              {interactive ? (
                <a href={`/work/${study.slug}/`} className="ulink text-fg hover:text-accent">
                  {study.title}
                </a>
              ) : (
                <span className="ulink">{study.title}</span>
              )}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function StageCard({ activeIndex }: StageCardProps) {
  const safeIndex = activeIndex >= 0 && activeIndex < LAYER_ITEMS.length ? activeIndex : 0;
  const current = LAYER_ITEMS[safeIndex];

  return (
    <div
      data-testid="stage-card"
      className="mt-2.5 grid rounded-2xl border border-[var(--line)] bg-raise/90 p-3 text-sm sm:p-4"
    >
      {/* Reserve the tallest layer's height so switching layers never shifts the page vertically. */}
      {LAYER_ITEMS.map((item) => (
        <StageCardContent key={item.layer.id} item={item} interactive={false} />
      ))}

      {/* Active visible layer card */}
      <StageCardContent item={current} interactive />
    </div>
  );
}
