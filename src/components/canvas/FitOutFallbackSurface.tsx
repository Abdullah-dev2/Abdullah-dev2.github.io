export interface FitOutFallbackSurfaceProps {
  stage: 0 | 1 | 2 | 3;
  className?: string;
}

export const ROOM_LENGTH = 6.4;
export const ROOM_DEPTH = 4.8;
export const ROOM_HEIGHT = 3.1;
export const HALF_L = ROOM_LENGTH / 2; // 3.2
export const HALF_D = ROOM_DEPTH / 2; // 2.4

export const TABLE_LENGTH = 3.2;
export const TABLE_DEPTH = 1.25;
export const TABLE_TOP_Y = 0.75;

export const CHAIR_SLOTS: Array<{ x: number; z: number; yaw: number }> = [
  { x: -1.04, z: -1.04, yaw: 0 },
  { x: 0, z: -1.04, yaw: 0 },
  { x: 1.04, z: -1.04, yaw: 0 },
  { x: -2.02, z: 0, yaw: Math.PI / 2 },
  { x: 2.02, z: 0, yaw: -Math.PI / 2 },
  { x: -1.04, z: 1.04, yaw: Math.PI },
  { x: 0, z: 1.04, yaw: Math.PI },
  { x: 1.04, z: 1.04, yaw: Math.PI },
];

export const FLOOR_GRID_X: number[] = [-3.2, -2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4, 3.2];
export const FLOOR_GRID_Z: number[] = [-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4];

interface IsoPoint {
  x: number;
  y: number;
}

const ISO_ORIGIN_X = 340;
const ISO_ORIGIN_Y = 256;
const ISO_SCALE = 35;
const ISO_COS = 0.8660254;
const ISO_SIN = 0.5;

function iso(x: number, y: number, z: number): IsoPoint {
  return {
    x: Number((ISO_ORIGIN_X + (x - z) * ISO_SCALE * ISO_COS).toFixed(1)),
    y: Number(
      (ISO_ORIGIN_Y + (x + z) * ISO_SCALE * ISO_SIN - y * ISO_SCALE * 0.95).toFixed(1)
    ),
  };
}

function pts(coords: Array<[number, number, number]>): string {
  return coords
    .map(([x, y, z]) => {
      const p = iso(x, y, z);
      return `${p.x},${p.y}`;
    })
    .join(' ');
}

function boxTopFace(
  cx: number,
  cz: number,
  w: number,
  d: number,
  y: number
): string {
  const hw = w / 2;
  const hd = d / 2;
  return pts([
    [cx - hw, y, cz - hd],
    [cx + hw, y, cz - hd],
    [cx + hw, y, cz + hd],
    [cx - hw, y, cz + hd],
  ]);
}

function boxFrontSouthFace(
  cx: number,
  cz: number,
  w: number,
  d: number,
  yBottom: number,
  yTop: number
): string {
  const hw = w / 2;
  const hd = d / 2;
  return pts([
    [cx - hw, yBottom, cz + hd],
    [cx + hw, yBottom, cz + hd],
    [cx + hw, yTop, cz + hd],
    [cx - hw, yTop, cz + hd],
  ]);
}

function boxRightEastFace(
  cx: number,
  cz: number,
  w: number,
  d: number,
  yBottom: number,
  yTop: number
): string {
  const hw = w / 2;
  const hd = d / 2;
  return pts([
    [cx + hw, yBottom, cz - hd],
    [cx + hw, yBottom, cz + hd],
    [cx + hw, yTop, cz + hd],
    [cx + hw, yTop, cz - hd],
  ]);
}

function renderBackChair(c: { x: number; z: number; yaw: number }, idx: number) {
  const seatEl = (
    <polygon
      points={boxTopFace(c.x, c.z, 0.56, 0.56, 0.47)}
      fill="#272C38"
      stroke="#4B5366"
      strokeWidth="0.9"
    />
  );

  // North-row chairs face +z toward the table, so backrests sit along the outer -z edge.
  if (c.yaw === 0) {
    return (
      <g key={`chair-back-${idx}`}>
        <polygon
          points={boxFrontSouthFace(c.x, c.z - 0.22, 0.5, 0.1, 0.47, 0.96)}
          fill="#222733"
          stroke="#4B5366"
          strokeWidth="0.8"
        />
        <polygon
          points={boxRightEastFace(c.x, c.z - 0.22, 0.5, 0.1, 0.47, 0.96)}
          fill="#1C2029"
          stroke="#3E4554"
          strokeWidth="0.8"
        />
        <polygon
          points={boxTopFace(c.x, c.z - 0.22, 0.5, 0.1, 0.96)}
          fill="#272C38"
          stroke="#4B5366"
          strokeWidth="0.8"
        />
        {seatEl}
      </g>
    );
  }

  // West head-of-table chair faces +x, so backrest sits along outer -x edge behind seat.
  if (c.yaw > 0) {
    return (
      <g key={`chair-back-${idx}`}>
        <polygon
          points={boxRightEastFace(c.x - 0.22, c.z, 0.1, 0.5, 0.47, 0.96)}
          fill="#222733"
          stroke="#4B5366"
          strokeWidth="0.8"
        />
        <polygon
          points={boxFrontSouthFace(c.x - 0.22, c.z, 0.1, 0.5, 0.47, 0.96)}
          fill="#1C2029"
          stroke="#3E4554"
          strokeWidth="0.8"
        />
        <polygon
          points={boxTopFace(c.x - 0.22, c.z, 0.1, 0.5, 0.96)}
          fill="#272C38"
          stroke="#4B5366"
          strokeWidth="0.8"
        />
        {seatEl}
      </g>
    );
  }

  // East head-of-table chair faces -x, so backrest sits along outer +x edge in front of seat.
  return (
    <g key={`chair-back-${idx}`}>
      {seatEl}
      <polygon
        points={boxFrontSouthFace(c.x + 0.22, c.z, 0.1, 0.5, 0.47, 0.96)}
        fill="#1C2029"
        stroke="#3E4554"
        strokeWidth="0.8"
      />
      <polygon
        points={boxRightEastFace(c.x + 0.22, c.z, 0.1, 0.5, 0.47, 0.96)}
        fill="#222733"
        stroke="#4B5366"
        strokeWidth="0.8"
      />
      <polygon
        points={boxTopFace(c.x + 0.22, c.z, 0.1, 0.5, 0.96)}
        fill="#272C38"
        stroke="#4B5366"
        strokeWidth="0.8"
      />
    </g>
  );
}

/**
 * Isometric SVG architectural blueprint of Executive Boardroom M01 (6.4m x 4.8m x 3.1m).
 * Transforms cleanly across all 4 pipeline stages for Suspense, ErrorBoundary, non-WebGL, and test environments.
 */
export function FitOutFallbackSurface({
  stage,
  className = '',
}: FitOutFallbackSurfaceProps) {
  const floorPoly = pts([
    [-HALF_L, 0, -HALF_D],
    [HALF_L, 0, -HALF_D],
    [HALF_L, 0, HALF_D],
    [-HALF_L, 0, HALF_D],
  ]);

  const northWallPoly = pts([
    [-HALF_L, 0, -HALF_D],
    [HALF_L, 0, -HALF_D],
    [HALF_L, ROOM_HEIGHT, -HALF_D],
    [-HALF_L, ROOM_HEIGHT, -HALF_D],
  ]);

  const westWallPoly = pts([
    [-HALF_L, 0, -HALF_D],
    [-HALF_L, 0, HALF_D],
    [-HALF_L, ROOM_HEIGHT, HALF_D],
    [-HALF_L, ROOM_HEIGHT, -HALF_D],
  ]);

  const southGlassPoly = pts([
    [-HALF_L, 0, HALF_D],
    [HALF_L, 0, HALF_D],
    [HALF_L, ROOM_HEIGHT - 0.04, HALF_D],
    [-HALF_L, ROOM_HEIGHT - 0.04, HALF_D],
  ]);

  const dim64Start = iso(-HALF_L, 0, HALF_D + 0.45);
  const dim64End = iso(HALF_L, 0, HALF_D + 0.45);
  const dim64Mid = iso(0, 0, HALF_D + 0.68);

  const dim48Start = iso(HALF_L + 0.45, 0, -HALF_D);
  const dim48End = iso(HALF_L + 0.45, 0, HALF_D);
  const dim48Mid = iso(HALF_L + 0.72, 0, 0);

  const dim31Start = iso(-HALF_L - 0.42, 0, -HALF_D);
  const dim31End = iso(-HALF_L - 0.42, ROOM_HEIGHT, -HALF_D);
  const dim31Mid = iso(-HALF_L - 0.68, ROOM_HEIGHT / 2, -HALF_D);

  const backChairs = CHAIR_SLOTS.slice(0, 5);
  const frontChairs = CHAIR_SLOTS.slice(5);

  const wireStroke = stage === 1 ? '#FF5C1A' : '#9CA1AC';
  const wireOpacity = stage === 1 ? 0.92 : stage >= 2 ? 0.34 : 0.25;

  const anchorPoints = [
    iso(-HALF_L, 0, -HALF_D),
    iso(HALF_L, 0, -HALF_D),
    iso(-HALF_L, ROOM_HEIGHT, -HALF_D),
    iso(HALF_L, ROOM_HEIGHT, -HALF_D),
    iso(-HALF_L, 0, HALF_D),
    iso(HALF_L, 0, HALF_D),
    iso(-1.6, TABLE_TOP_Y, -0.625),
    iso(1.6, TABLE_TOP_Y, 0.625),
  ];

  const verificationNodes = [
    iso(-HALF_L, ROOM_HEIGHT, -HALF_D),
    iso(0, TABLE_TOP_Y + 0.15, 0),
    iso(0, ROOM_HEIGHT - 0.2, HALF_D),
  ];

  return (
    <div
      data-testid="fitout-fallback-surface"
      data-stage={stage}
      className={[
        'relative flex h-full min-h-[300px] w-full items-center justify-center overflow-hidden bg-void/90 select-none sm:min-h-[350px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <svg
        role="img"
        aria-label={`Architectural isometric view of Executive Boardroom M01 at stage ${stage + 1}`}
        viewBox="0 0 680 390"
        className="h-full w-full max-h-[380px]"
      >
        <defs>
          <linearGradient id="fitout-luminaire-pool" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFD5A1" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FFD5A1" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Architectural drafting floor grid */}
        <g aria-hidden="true" stroke="#F4F0E8" strokeOpacity="0.07" strokeWidth="1">
          {FLOOR_GRID_X.map((x) => {
            const p1 = iso(x, 0, -HALF_D);
            const p2 = iso(x, 0, HALF_D);
            return (
              <line key={`gx-${x}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />
            );
          })}
          {FLOOR_GRID_Z.map((z) => {
            const p1 = iso(-HALF_L, 0, z);
            const p2 = iso(HALF_L, 0, z);
            return (
              <line key={`gz-${z}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} />
            );
          })}
        </g>

        {/* Stage 2 & 3: Solid lit architectural surfaces */}
        {stage >= 2 ? (
          <g data-testid="fitout-svg-solids">
            {/* Floor slab */}
            <polygon
              points={floorPoly}
              fill="#11141B"
              stroke="rgba(244, 240, 232, 0.16)"
              strokeWidth="1"
            />
            {/* Warm 3000K luminaire pool on floor */}
            <polygon
              points={boxTopFace(0, 0, 3.8, 2.0, 0.01)}
              fill="url(#fitout-luminaire-pool)"
            />

            {/* West structural gypsum wall */}
            <polygon
              points={westWallPoly}
              fill="#191D26"
              stroke="rgba(244, 240, 232, 0.18)"
              strokeWidth="1"
            />

            {/* North acoustic slatted timber wall */}
            <polygon
              points={northWallPoly}
              fill="#221913"
              stroke="rgba(244, 240, 232, 0.2)"
              strokeWidth="1"
            />
            {Array.from({ length: 16 }, (_, idx) => {
              const sx = -HALF_L + 0.2 + idx * 0.4;
              const b = iso(sx, 0.05, -HALF_D + 0.02);
              const t = iso(sx, ROOM_HEIGHT - 0.05, -HALF_D + 0.02);
              return (
                <line
                  key={`slat-${idx}`}
                  x1={b.x}
                  y1={b.y}
                  x2={t.x}
                  y2={t.y}
                  stroke="#734A2F"
                  strokeWidth="3"
                  strokeOpacity="0.65"
                />
              );
            })}

            {/* Back & side ergonomic chairs */}
            {backChairs.map((c, idx) => renderBackChair(c, idx))}

            {/* Executive Walnut Conference Table */}
            <polygon
              points={boxFrontSouthFace(-1.05, 0, 0.22, 0.86, 0, TABLE_TOP_Y - 0.06)}
              fill="#141820"
              stroke="#323846"
              strokeWidth="0.8"
            />
            <polygon
              points={boxFrontSouthFace(1.05, 0, 0.22, 0.86, 0, TABLE_TOP_Y - 0.06)}
              fill="#141820"
              stroke="#323846"
              strokeWidth="0.8"
            />
            <polygon
              points={boxFrontSouthFace(0, 0, TABLE_LENGTH, TABLE_DEPTH, TABLE_TOP_Y - 0.07, TABLE_TOP_Y)}
              fill="#462D1D"
              stroke="#7E5337"
              strokeWidth="0.8"
            />
            <polygon
              points={boxRightEastFace(0, 0, TABLE_LENGTH, TABLE_DEPTH, TABLE_TOP_Y - 0.07, TABLE_TOP_Y)}
              fill="#3B2518"
              stroke="#7E5337"
              strokeWidth="0.8"
            />
            <polygon
              points={boxTopFace(0, 0, TABLE_LENGTH, TABLE_DEPTH, TABLE_TOP_Y)}
              fill="#6A442C"
              stroke="#9D6C4B"
              strokeWidth="1"
            />
            {/* Recessed power management spine */}
            <polygon
              points={boxTopFace(0, 0, 1.5, 0.16, TABLE_TOP_Y + 0.005)}
              fill="#171A21"
              stroke="#3B4252"
              strokeWidth="0.7"
            />

            {/* Front ergonomic chairs */}
            {frontChairs.map((c, idx) => (
              <g key={`chair-front-${idx}`}>
                <polygon
                  points={boxTopFace(c.x, c.z, 0.56, 0.56, 0.47)}
                  fill="#272C38"
                  stroke="#4B5366"
                  strokeWidth="0.9"
                />
                <polygon
                  points={boxFrontSouthFace(c.x, c.z, 0.56, 0.56, 0.36, 0.47)}
                  fill="#1C2029"
                  stroke="#3E4554"
                  strokeWidth="0.8"
                />
                <polygon
                  points={boxFrontSouthFace(c.x, c.z + 0.22, 0.5, 0.1, 0.47, 0.96)}
                  fill="#222733"
                  stroke="#4B5366"
                  strokeWidth="0.8"
                />
              </g>
            ))}

            {/* Suspended 3000K linear luminaire */}
            <polygon
              points={boxTopFace(0, 0, 2.8, 0.14, 2.66)}
              fill="#2A303D"
              stroke="#687285"
              strokeWidth="0.9"
            />
            <polygon
              points={boxFrontSouthFace(0, 0, 2.8, 0.14, 2.59, 2.66)}
              fill="#FFD5A1"
              stroke="#FFE8C7"
              strokeWidth="0.8"
            />

            {/* Frosted translucent south glass partition */}
            <polygon
              points={southGlassPoly}
              fill="rgba(182, 202, 226, 0.14)"
              stroke="rgba(244, 240, 232, 0.42)"
              strokeWidth="1.2"
            />
            {[-1.6, 0, 1.6].map((mx) => {
              const b = iso(mx, 0, HALF_D);
              const t = iso(mx, ROOM_HEIGHT - 0.04, HALF_D);
              return (
                <line
                  key={`mullion-${mx}`}
                  x1={b.x}
                  y1={b.y}
                  x2={t.x}
                  y2={t.y}
                  stroke="rgba(244, 240, 232, 0.25)"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
              );
            })}
          </g>
        ) : null}

        {/* Stage 0: Brief spatial footprint + bounding volume */}
        {stage === 0 ? (
          <g data-testid="fitout-svg-footprint">
            <polygon
              points={floorPoly}
              fill="rgba(255, 92, 26, 0.06)"
              stroke="#FF5C1A"
              strokeWidth="1.8"
            />
            <polygon
              points={boxTopFace(0, 0, TABLE_LENGTH, TABLE_DEPTH, 0.01)}
              fill="rgba(255, 92, 26, 0.08)"
              stroke="#FF5C1A"
              strokeWidth="1.25"
              strokeDasharray="5 4"
            />
            {/* Faint bounding envelope */}
            <polygon
              points={pts([
                [-HALF_L, ROOM_HEIGHT, -HALF_D],
                [HALF_L, ROOM_HEIGHT, -HALF_D],
                [HALF_L, ROOM_HEIGHT, HALF_D],
                [-HALF_L, ROOM_HEIGHT, HALF_D],
              ])}
              fill="none"
              stroke="#FF5C1A"
              strokeOpacity="0.34"
              strokeWidth="1"
              strokeDasharray="4 5"
            />
            {[
              [-HALF_L, -HALF_D],
              [HALF_L, -HALF_D],
              [HALF_L, HALF_D],
              [-HALF_L, HALF_D],
            ].map(([cx, cz], idx) => {
              const p0 = iso(cx, 0, cz);
              const p1 = iso(cx, ROOM_HEIGHT, cz);
              return (
                <line
                  key={`env-${idx}`}
                  x1={p0.x}
                  y1={p0.y}
                  x2={p1.x}
                  y2={p1.y}
                  stroke="#FF5C1A"
                  strokeOpacity="0.34"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                />
              );
            })}
          </g>
        ) : null}

        {/* Stage 1: Extruded Wireframe CAD + Structural Anchors (subtle edges preserved in Stage 2+) */}
        {stage >= 1 ? (
          <g data-testid="fitout-svg-wireframe">
            <polygon
              points={northWallPoly}
              fill="none"
              stroke={wireStroke}
              strokeOpacity={wireOpacity}
              strokeWidth={stage === 1 ? 1.5 : 0.9}
            />
            <polygon
              points={westWallPoly}
              fill="none"
              stroke={wireStroke}
              strokeOpacity={wireOpacity}
              strokeWidth={stage === 1 ? 1.5 : 0.9}
            />
            <polygon
              points={southGlassPoly}
              fill="none"
              stroke={stage === 1 ? '#F4F0E8' : wireStroke}
              strokeOpacity={stage === 1 ? 0.55 : 0.28}
              strokeWidth="1.1"
              strokeDasharray={stage === 1 ? '6 3' : undefined}
            />
            <polygon
              points={boxTopFace(0, 0, TABLE_LENGTH, TABLE_DEPTH, TABLE_TOP_Y)}
              fill={stage === 1 ? 'rgba(255, 92, 26, 0.08)' : 'none'}
              stroke={wireStroke}
              strokeOpacity={wireOpacity}
              strokeWidth={stage === 1 ? 1.4 : 0.8}
            />
            {stage === 1 ? (
              <>
                {Array.from({ length: 10 }, (_, idx) => {
                  const sx = -HALF_L + 0.35 + idx * 0.63;
                  const b = iso(sx, 0, -HALF_D);
                  const t = iso(sx, ROOM_HEIGHT, -HALF_D);
                  return (
                    <line
                      key={`wire-slat-${idx}`}
                      x1={b.x}
                      y1={b.y}
                      x2={t.x}
                      y2={t.y}
                      stroke="#FF5C1A"
                      strokeOpacity="0.38"
                      strokeWidth="1"
                    />
                  );
                })}
                {CHAIR_SLOTS.map((c, idx) => (
                  <polygon
                    key={`wire-chair-${idx}`}
                    points={boxTopFace(c.x, c.z, 0.56, 0.56, 0.48)}
                    fill="none"
                    stroke="#F4F0E8"
                    strokeOpacity="0.6"
                    strokeWidth="1"
                  />
                ))}
                {anchorPoints.map((pt, idx) => (
                  <circle
                    key={`anchor-${idx}`}
                    cx={pt.x}
                    cy={pt.y}
                    r="3.4"
                    fill="#FF5C1A"
                    stroke="#07080A"
                    strokeWidth="1"
                  />
                ))}
              </>
            ) : null}
          </g>
        ) : null}

        {/* Stage 3: Telemetry Lime Tolerance Verification Cages + Checkmarks */}
        {stage === 3 ? (
          <g data-testid="fitout-svg-tolerance">
            <polygon
              points={floorPoly}
              fill="none"
              stroke="#C8FF3D"
              strokeWidth="1.6"
              strokeOpacity="0.88"
            />
            <polygon
              points={boxTopFace(0, 0, TABLE_LENGTH + 0.14, TABLE_DEPTH + 0.14, TABLE_TOP_Y + 0.08)}
              fill="none"
              stroke="#C8FF3D"
              strokeWidth="1.5"
              strokeDasharray="6 3"
            />
            <polygon
              points={boxTopFace(0, 0, 4.7, 2.7, 0.04)}
              fill="none"
              stroke="#C8FF3D"
              strokeWidth="1.2"
              strokeOpacity="0.65"
              strokeDasharray="4 4"
            />
            <polygon
              points={southGlassPoly}
              fill="none"
              stroke="#C8FF3D"
              strokeWidth="1.4"
              strokeOpacity="0.78"
            />
            {verificationNodes.map((pt, idx) => (
              <g key={`tol-badge-${idx}`} transform={`translate(${pt.x}, ${pt.y})`}>
                <circle r="9" fill="#07080A" stroke="#C8FF3D" strokeWidth="1.5" />
                <path
                  d="M -3.5 0.3 L -1 3 L 4 -2.5"
                  fill="none"
                  stroke="#C8FF3D"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            ))}
          </g>
        ) : null}

        {/* Architectural Dimension Callouts */}
        <g aria-hidden="true" fontFamily="JetBrains Mono, monospace" fontSize="10.5">
          {/* 6.4m Length */}
          <line
            x1={dim64Start.x}
            y1={dim64Start.y}
            x2={dim64End.x}
            y2={dim64End.y}
            stroke="#9CA1AC"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text x={dim64Mid.x} y={dim64Mid.y + 8} textAnchor="middle" fill="#9CA1AC">
            6.4 m
          </text>

          {/* 4.8m Depth */}
          <line
            x1={dim48Start.x}
            y1={dim48Start.y}
            x2={dim48End.x}
            y2={dim48End.y}
            stroke="#9CA1AC"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text x={dim48Mid.x + 14} y={dim48Mid.y + 4} textAnchor="start" fill="#9CA1AC">
            4.8 m
          </text>

          {/* 3.1m Height */}
          <line
            x1={dim31Start.x}
            y1={dim31Start.y}
            x2={dim31End.x}
            y2={dim31End.y}
            stroke="#9CA1AC"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <text x={dim31Mid.x - 6} y={dim31Mid.y + 3} textAnchor="end" fill="#9CA1AC">
            3.1 m
          </text>
        </g>
      </svg>
    </div>
  );
}
