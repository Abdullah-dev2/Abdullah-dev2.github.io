import { PIPELINE_LAYERS } from '../../data/layers';

export interface StaticNetworkProps {
  /** Highlighted layer (0..5), or -1. */
  activeLayer: number;
}

const VIEW_W = 580;
const VIEW_H = 240;
const PAD_X = 52;
const COL_X = PIPELINE_LAYERS.map((_, l) =>
  PIPELINE_LAYERS.length <= 1
    ? VIEW_W / 2
    : Math.round(PAD_X + (l / (PIPELINE_LAYERS.length - 1)) * (VIEW_W - PAD_X * 2)),
);

const COLUMNS = PIPELINE_LAYERS.map((layer, l) => {
  const n = layer.nodes;
  const padY = 30;
  const span = VIEW_H - padY * 2;
  return Array.from({ length: n }, (_, j) => ({
    x: COL_X[l],
    y: n === 1 ? VIEW_H / 2 : padY + (j / (n - 1)) * span,
    color: layer.cssColor,
  }));
});

const EDGES = COLUMNS.slice(0, -1).flatMap((col, l) =>
  col.flatMap((a, ai) =>
    COLUMNS[l + 1].map((b, bi) => ({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, layer: l, key: `${l}-${ai}-${bi}` }))
  )
);

/** SVG network for the no-JS first paint and if the particle engine fails. */
export function StaticNetwork({ activeLayer }: StaticNetworkProps) {
  return (
    <div data-testid="pipeline-svg" className="flex h-full w-full items-center justify-center">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label={`Six-layer network: ${PIPELINE_LAYERS.map((l) => l.name).join(', ')}`}
        className="h-full max-h-[420px] w-full"
      >
        <g>
          {EDGES.map((e) => {
            const lit = activeLayer < 0 || e.layer === activeLayer || e.layer + 1 === activeLayer;
            return (
              <line
                key={e.key}
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                stroke="rgba(236, 231, 223, 0.22)"
                strokeWidth={lit && activeLayer >= 0 ? 1.1 : 0.7}
                opacity={lit ? 0.85 : 0.2}
              />
            );
          })}
        </g>
        <g>
          {COLUMNS.map((col, l) =>
            col.map((node, j) => {
              const focused = activeLayer === l;
              const dim = activeLayer >= 0 && !focused;
              return (
                <g key={`${l}-${j}`} opacity={dim ? 0.35 : 1}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={focused ? 11 : 8}
                    fill={node.color}
                    opacity={focused ? 0.3 : 0.16}
                    className="pipeline-pulse"
                    style={{ animationDelay: `${l * 320}ms` }}
                  />
                  <circle cx={node.x} cy={node.y} r={focused ? 5 : 4} fill={node.color} />
                </g>
              );
            })
          )}
        </g>
      </svg>
    </div>
  );
}
