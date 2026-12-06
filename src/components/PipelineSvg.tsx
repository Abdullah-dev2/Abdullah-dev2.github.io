import { PIPELINE_LAYERS } from '../data/layers';
import type { LayerId } from '../data/types';

export interface PipelineSvgProps {
  activeLayer: number;
  onHighlight: (index: number) => void;
  onSelect: (layerId: LayerId) => void;
}

const COL_X = [60, 175, 290, 405, 520];
const VIEW_W = 580;
const VIEW_H = 220;

interface NodePoint {
  x: number;
  y: number;
  layer: number;
  color: string;
}

function buildSvgGeometry() {
  const columns: NodePoint[][] = PIPELINE_LAYERS.map((layer, l) => {
    const n = layer.nodes;
    const padY = 26;
    const span = VIEW_H - padY * 2;
    return Array.from({ length: n }, (_, j) => ({
      x: COL_X[l],
      y: n === 1 ? VIEW_H / 2 : padY + (j / (n - 1)) * span,
      layer: l,
      color: layer.cssColor,
    }));
  });

  const edges: { x1: number; y1: number; x2: number; y2: number; layer: number; key: string }[] = [];
  for (let l = 0; l < columns.length - 1; l += 1) {
    columns[l].forEach((a, ai) => {
      columns[l + 1].forEach((b, bi) => {
        edges.push({ x1: a.x, y1: a.y, x2: b.x, y2: b.y, layer: l, key: `${l}-${ai}-${bi}` });
      });
    });
  }

  return { columns, edges };
}

const GEOMETRY = buildSvgGeometry();

export function PipelineSvg({ activeLayer, onHighlight, onSelect }: PipelineSvgProps) {
  return (
    <div
      data-testid="pipeline-svg"
      className="flex flex-col justify-between rounded-2xl border border-[var(--line)] bg-raise/60 p-3 sm:p-4 lg:h-[460px]"
    >
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="img"
        aria-label="Five-stage AI pipeline: Data, Embeddings, Models, Evaluation, Production"
        className="h-[150px] w-full sm:h-[180px] lg:h-[360px]"
      >
        <g>
          {GEOMETRY.edges.map((e) => {
            const emphasized =
              activeLayer < 0 || e.layer === activeLayer || e.layer + 1 === activeLayer;
            return (
              <line
                key={e.key}
                x1={e.x1}
                y1={e.y1}
                x2={e.x2}
                y2={e.y2}
                stroke="rgba(236, 231, 223, 0.22)"
                strokeWidth={emphasized && activeLayer >= 0 ? 1.15 : 0.7}
                opacity={emphasized ? 0.85 : 0.2}
              />
            );
          })}
        </g>

        <g>
          {GEOMETRY.columns.map((col, l) =>
            col.map((node, j) => {
              const isFocused = activeLayer === l;
              const isDim = activeLayer >= 0 && !isFocused;
              return (
                <g key={`${l}-${j}`} opacity={isDim ? 0.35 : 1}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isFocused ? 10 : 7.5}
                    fill={node.color}
                    opacity={isFocused ? 0.3 : 0.16}
                    className="pipeline-pulse"
                    style={{ animationDelay: `${l * 320}ms` }}
                  />
                  <circle cx={node.x} cy={node.y} r={isFocused ? 4.8 : 3.8} fill={node.color} />
                </g>
              );
            })
          )}
        </g>
      </svg>

      <div
        className="mt-2 grid grid-cols-2 gap-1.5 sm:grid-cols-5"
        role="group"
        aria-label="Pipeline stages"
      >
        {PIPELINE_LAYERS.map((layer, i) => {
          const isCurrent = activeLayer === i;
          return (
            <button
              key={layer.id}
              type="button"
              onMouseEnter={() => onHighlight(i)}
              onFocus={() => onHighlight(i)}
              onClick={() => onSelect(layer.id)}
              className={[
                'tap-target inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border px-2 py-1.5 font-mono text-xs uppercase tracking-[0.06em] transition-colors',
                isCurrent
                  ? 'border-accent bg-raise-2 text-fg'
                  : 'border-[var(--line)] bg-bg/75 text-fg-2 hover:border-[var(--line-strong)] hover:text-fg',
              ].join(' ')}
            >
              <span className="text-fg-3">{layer.index}</span>{' '}
              <span>{layer.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
