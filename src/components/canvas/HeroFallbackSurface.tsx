export interface HeroFallbackSurfaceProps {
  className?: string;
}

/**
 * Architectural CSS + geometric SVG contour backdrop rendered inside Suspense,
 * ErrorBoundary, when WebGL is unsupported, or under `prefers-reduced-motion`.
 */
export function HeroFallbackSurface({ className = '' }: HeroFallbackSurfaceProps) {
  return (
    <div
      data-testid="hero-fallback-surface"
      aria-hidden="true"
      className={[
        'pointer-events-none absolute inset-0 overflow-hidden bg-void',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(64% 58% at 74% 46%, rgba(255, 92, 26, 0.11) 0%, rgba(22, 25, 32, 0.55) 48%, rgba(7, 8, 10, 0.98) 100%)',
        }}
      />
      <svg
        viewBox="0 0 1440 900"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-80"
      >
        <g stroke="#F4F0E8" strokeOpacity="0.08" strokeWidth="1">
          <ellipse cx="1010" cy="430" rx="560" ry="270" transform="rotate(-14 1010 430)" />
          <ellipse cx="1010" cy="430" rx="470" ry="222" transform="rotate(-14 1010 430)" />
          <ellipse cx="1010" cy="430" rx="385" ry="178" transform="rotate(-14 1010 430)" />
          <ellipse cx="1010" cy="430" rx="300" ry="136" transform="rotate(-14 1010 430)" />
        </g>
        <g stroke="#FF5C1A" strokeOpacity="0.34" strokeWidth="1.2">
          <ellipse cx="1020" cy="422" rx="220" ry="98" transform="rotate(-14 1020 422)" />
          <ellipse cx="1026" cy="416" rx="142" ry="62" transform="rotate(-14 1026 416)" />
        </g>
        <ellipse
          cx="1032"
          cy="412"
          rx="68"
          ry="29"
          transform="rotate(-14 1032 412)"
          stroke="#C8FF3D"
          strokeOpacity="0.38"
          strokeWidth="1.1"
        />
        <g stroke="#F4F0E8" strokeOpacity="0.07" strokeWidth="1">
          <line x1="1020" y1="90" x2="1020" y2="760" />
          <line x1="420" y1="425" x2="1380" y2="425" />
        </g>
      </svg>
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(7, 8, 10, 0.94) 0%, rgba(7, 8, 10, 0.72) 45%, rgba(7, 8, 10, 0.25) 100%)',
        }}
      />
    </div>
  );
}
