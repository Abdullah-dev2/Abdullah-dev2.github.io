import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Activity, Play, Terminal } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { SIMULATOR_DATA, type AdwatScenario } from '../../data/portfolio';
import { soundEngine } from '../../lib/audio';
import { prefersReducedMotion, registerMotionPlugins } from '../../lib/motion';

registerMotionPlugins();

export interface AdwatGatewaySimProps {
  autoTriggerKey?: number;
}

interface TopologyNodeSpec {
  id: string;
  label: string;
  sublabel: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tone: 'signal' | 'telemetry';
}

interface TopologyEdgeSpec {
  id: string;
  d: string;
  tone: 'signal' | 'telemetry';
}

interface AuditEntry {
  seq: number;
  scenarioId: AdwatScenario['id'];
  label: string;
  method: AdwatScenario['method'];
  statusCode: number;
  latencyMs: number;
  costUsd: number;
  log: string;
}

const TOPOLOGY_NODES: TopologyNodeSpec[] = [
  {
    id: 'client',
    label: 'Workspace Client',
    sublabel: 'React 19 · EN / AR',
    x: 24,
    y: 122,
    width: 162,
    height: 76,
    tone: 'signal',
  },
  {
    id: 'nginx',
    label: 'Nginx · Strict CSP',
    sublabel: 'Forwarded-IP Trust',
    x: 236,
    y: 122,
    width: 160,
    height: 76,
    tone: 'signal',
  },
  {
    id: 'gateway',
    label: 'FastAPI Async Gateway',
    sublabel: 'Auth · Policy · Router',
    x: 446,
    y: 110,
    width: 172,
    height: 100,
    tone: 'signal',
  },
  {
    id: 'postgres',
    label: 'PostgreSQL 16',
    sublabel: 'Threads · Credit Ledger',
    x: 676,
    y: 25,
    width: 160,
    height: 54,
    tone: 'telemetry',
  },
  {
    id: 'redis',
    label: 'Redis',
    sublabel: 'Sessions · Revocation',
    x: 676,
    y: 97,
    width: 160,
    height: 54,
    tone: 'telemetry',
  },
  {
    id: 'gocare',
    label: 'GoCare External Prober',
    sublabel: 'Beauty Recommender',
    x: 676,
    y: 169,
    width: 160,
    height: 54,
    tone: 'signal',
  },
  {
    id: 'meter',
    label: 'USD Credit Meter',
    sublabel: 'Exact Provider Cost',
    x: 676,
    y: 241,
    width: 160,
    height: 54,
    tone: 'telemetry',
  },
];

const TOPOLOGY_EDGES: TopologyEdgeSpec[] = [
  { id: 'client-nginx', d: 'M 186 160 L 236 160', tone: 'signal' },
  { id: 'nginx-gateway', d: 'M 396 160 L 446 160', tone: 'signal' },
  {
    id: 'gateway-pg',
    d: 'M 618 136 C 646 136, 646 52, 676 52',
    tone: 'telemetry',
  },
  {
    id: 'gateway-redis',
    d: 'M 618 150 C 644 150, 648 124, 676 124',
    tone: 'telemetry',
  },
  {
    id: 'gateway-gocare',
    d: 'M 618 170 C 644 170, 648 196, 676 196',
    tone: 'signal',
  },
  {
    id: 'gateway-meter',
    d: 'M 618 184 C 646 184, 646 268, 676 268',
    tone: 'telemetry',
  },
];

const SCENARIOS = SIMULATOR_DATA.adwatGateway.scenarios;

/**
 * Interactive Adwat AI Platform Gateway topology simulator.
 * Animates glowing signal packets along active Nginx -> FastAPI -> Persistence/Prober/Meter
 * SVG routes, updates tabular USD cost and latency counters, and logs structured audit events.
 */
export function AdwatGatewaySim({ autoTriggerKey }: AdwatGatewaySimProps) {
  const scenarios = SCENARIOS;
  const initialScenario = scenarios[0];

  const [activeScenarioId, setActiveScenarioId] = useState<AdwatScenario['id']>(
    initialScenario.id
  );
  const [runNonce, setRunNonce] = useState<number>(0);
  const [isTransiting, setIsTransiting] = useState<boolean>(false);
  const [displayCostUsd, setDisplayCostUsd] = useState<number>(
    initialScenario.costUsd
  );
  const [displayLatencyMs, setDisplayLatencyMs] = useState<number>(
    initialScenario.latencyMs
  );
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([
    {
      seq: 1,
      scenarioId: initialScenario.id,
      label: initialScenario.label,
      method: initialScenario.method,
      statusCode: initialScenario.statusCode,
      latencyMs: initialScenario.latencyMs,
      costUsd: initialScenario.costUsd,
      log: initialScenario.auditLog,
    },
  ]);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pathRefs = useRef<Record<string, SVGPathElement | null>>({});
  const packetRefs = useRef<Record<string, SVGCircleElement | null>>({});
  const costReadoutRef = useRef<HTMLElement | null>(null);
  const latencyReadoutRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const prevAutoKeyRef = useRef<number | undefined>(autoTriggerKey);
  const costValueRef = useRef<number>(initialScenario.costUsd);
  const latencyValueRef = useRef<number>(initialScenario.latencyMs);
  const seqRef = useRef<number>(1);
  const activeScenarioIdRef = useRef<AdwatScenario['id']>(initialScenario.id);

  activeScenarioIdRef.current = activeScenarioId;

  const activeScenario =
    scenarios.find((s) => s.id === activeScenarioId) ?? initialScenario;

  const cleanupTimersAndTweens = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupTimersAndTweens();
    };
  }, [cleanupTimersAndTweens]);

  const animateRoute = useCallback((scenario: AdwatScenario) => {
    cleanupTimersAndTweens();

    for (const edge of TOPOLOGY_EDGES) {
      const circle = packetRefs.current[edge.id];
      if (circle) {
        circle.setAttribute('opacity', '0');
      }
    }

    const canAnimateSvgPath =
      !prefersReducedMotion() &&
      TOPOLOGY_EDGES.some((edge) => {
        const el = pathRefs.current[edge.id];
        return (
          el !== null &&
          typeof el?.getTotalLength === 'function' &&
          typeof el?.getPointAtLength === 'function'
        );
      });

    if (!canAnimateSvgPath) {
      costValueRef.current = scenario.costUsd;
      latencyValueRef.current = scenario.latencyMs;
      setIsTransiting(false);
      setDisplayCostUsd(scenario.costUsd);
      setDisplayLatencyMs(scenario.latencyMs);
      return;
    }

    setIsTransiting(true);

    const tl = gsap.timeline({
      onComplete: () => {
        for (const edge of TOPOLOGY_EDGES) {
          const circle = packetRefs.current[edge.id];
          if (circle) {
            circle.setAttribute('opacity', '0');
          }
        }
        costValueRef.current = scenario.costUsd;
        latencyValueRef.current = scenario.latencyMs;
        if (costReadoutRef.current) {
          costReadoutRef.current.textContent = `$${scenario.costUsd.toFixed(4)}`;
        }
        if (latencyReadoutRef.current) {
          latencyReadoutRef.current.textContent = `${scenario.latencyMs} ms`;
        }
        setDisplayCostUsd(scenario.costUsd);
        setDisplayLatencyMs(scenario.latencyMs);
        setIsTransiting(false);
      },
    });
    timelineRef.current = tl;

    const ingressIds = ['client-nginx', 'nginx-gateway'].filter((id) =>
      scenario.activePath.includes(id)
    );
    const branchIds = scenario.activePath.filter(
      (id) => id !== 'client-nginx' && id !== 'nginx-gateway'
    );

    const animateEdgePacket = (
      edgeId: string,
      duration: number,
      position: number | string
    ) => {
      const pathEl = pathRefs.current[edgeId];
      const circleEl = packetRefs.current[edgeId];
      if (
        !pathEl ||
        !circleEl ||
        typeof pathEl.getTotalLength !== 'function' ||
        typeof pathEl.getPointAtLength !== 'function'
      ) {
        return;
      }

      const totalLength = pathEl.getTotalLength();
      const proxy = { progress: 0 };

      tl.to(
        proxy,
        {
          progress: 1,
          duration,
          ease: 'power2.inOut',
          onStart: () => {
            const start = pathEl.getPointAtLength(0);
            circleEl.setAttribute('cx', String(start.x));
            circleEl.setAttribute('cy', String(start.y));
            circleEl.setAttribute('opacity', '1');
          },
          onUpdate: () => {
            const pt = pathEl.getPointAtLength(proxy.progress * totalLength);
            circleEl.setAttribute('cx', String(pt.x));
            circleEl.setAttribute('cy', String(pt.y));
          },
          onComplete: () => {
            circleEl.setAttribute('opacity', '0');
          },
        },
        position
      );
    };

    ingressIds.forEach((edgeId, idx) => {
      animateEdgePacket(edgeId, 0.24, idx * 0.2);
    });

    const branchStart = ingressIds.length * 0.2;
    branchIds.forEach((edgeId) => {
      animateEdgePacket(edgeId, 0.34, branchStart);
    });

    const readoutProxy = {
      cost: costValueRef.current,
      latency: latencyValueRef.current,
    };

    tl.to(
      readoutProxy,
      {
        cost: scenario.costUsd,
        latency: scenario.latencyMs,
        duration: 0.48,
        ease: 'power2.out',
        onUpdate: () => {
          const nextCost = readoutProxy.cost;
          const nextLatency = Math.round(readoutProxy.latency);
          costValueRef.current = nextCost;
          latencyValueRef.current = nextLatency;
          if (costReadoutRef.current) {
            costReadoutRef.current.textContent = `$${nextCost.toFixed(4)}`;
          }
          if (latencyReadoutRef.current) {
            latencyReadoutRef.current.textContent = `${nextLatency} ms`;
          }
        },
      },
      0.08
    );
  }, [cleanupTimersAndTweens]);

  const { contextSafe } = useGSAP(
    () => {
      // Scope container registered for deterministic React cleanup on unmount.
    },
    { scope: rootRef }
  );

  const triggerScenario = useCallback(
    (scenario: AdwatScenario, withSound: boolean) => {
      if (withSound) {
        soundEngine.playTick();
      }

      setActiveScenarioId(scenario.id);
      setRunNonce((n) => n + 1);

      seqRef.current += 1;
      const nextSeq = seqRef.current;

      setAuditEntries((prev) => {
        const filtered = prev.filter((item) => item.scenarioId !== scenario.id);
        return [
          ...filtered.slice(-2),
          {
            seq: nextSeq,
            scenarioId: scenario.id,
            label: scenario.label,
            method: scenario.method,
            statusCode: scenario.statusCode,
            latencyMs: scenario.latencyMs,
            costUsd: scenario.costUsd,
            log: scenario.auditLog,
          },
        ];
      });

      animateRoute(scenario);

      if (withSound && !prefersReducedMotion()) {
        settleTimerRef.current = window.setTimeout(() => {
          soundEngine.playConfirm();
        }, 420);
      }
    },
    [animateRoute]
  );

  const handleSelectScenario = contextSafe((scenario: AdwatScenario) => {
    triggerScenario(scenario, true);
  });

  useEffect(() => {
    if (
      autoTriggerKey !== undefined &&
      autoTriggerKey !== prevAutoKeyRef.current
    ) {
      prevAutoKeyRef.current = autoTriggerKey;
      const current =
        scenarios.find((s) => s.id === activeScenarioIdRef.current) ??
        scenarios[0];
      triggerScenario(current, false);
    }
  }, [autoTriggerKey, scenarios, triggerScenario]);

  const activeNodeSet = new Set(activeScenario.activeNodes);
  const activePathSet = new Set(activeScenario.activePath);

  return (
    <div
      ref={rootRef}
      data-run-nonce={runNonce}
      className="overflow-hidden rounded-[14px] border border-[var(--border-hairline)] bg-plate"
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-lg font-bold tracking-tight text-bone sm:text-xl">
            Adwat AI Gateway Topology
          </h3>
          <span className="rounded-full border border-[var(--border-strong)] bg-steel px-2.5 py-0.5 font-mono text-[11px] text-slate">
            Interactive simulation
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-void/80 px-3 py-1 font-mono text-[11px] tabular-nums text-bone">
          <span
            aria-hidden="true"
            className={[
              'h-2 w-2 rounded-full',
              isTransiting
                ? 'bg-signal pulse-telemetry'
                : 'bg-telemetry pulse-telemetry',
            ].join(' ')}
          />
          <span>
            {isTransiting
              ? 'PACKET IN TRANSIT'
              : `${activeScenario.statusCode} OK · ROUTE ACTIVE`}
          </span>
        </div>
      </div>

      {/* Scenario trigger buttons */}
      <div
        role="group"
        aria-label="Gateway routing scenarios"
        className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-void/45 px-4 py-3 sm:px-6"
      >
        <div className="flex flex-wrap items-center gap-2">
          {scenarios.map((scenario) => {
            const isSelected = scenario.id === activeScenario.id;
            return (
              <button
                key={scenario.id}
                type="button"
                data-cursor="RUN ROUTE"
                aria-pressed={isSelected}
                onClick={() => handleSelectScenario(scenario)}
                className={[
                  'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-[13px]',
                  isSelected
                    ? 'border-signal/70 bg-signal/15 text-bone'
                    : 'border-[var(--border-hairline)] bg-steel/60 text-slate hover:border-[var(--border-strong)] hover:text-bone',
                ].join(' ')}
              >
                <Play
                  className={[
                    'h-3 w-3 shrink-0',
                    isSelected ? 'text-signal' : 'text-slate',
                  ].join(' ')}
                  aria-hidden="true"
                />
                <span>{scenario.label}</span>
              </button>
            );
          })}
        </div>

        <div className="hidden items-center gap-1.5 font-mono text-[11px] text-slate md:inline-flex">
          <Activity className="h-3.5 w-3.5 text-telemetry" aria-hidden="true" />
          <span>Async FastAPI + Nginx CSP Edge</span>
        </div>
      </div>

      {/* Responsive SVG Gateway Topology Diagram */}
      <div className="border-b border-[var(--border-hairline)] bg-void/75 px-3 py-4 sm:px-6 sm:py-5">
        <svg
          role="img"
          aria-label="Adwat AI Platform gateway routing topology"
          viewBox="0 0 860 320"
          className="h-auto w-full select-none"
        >
          <defs>
            <filter id="gateway-packet-glow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Subtle blueprint axis grid lines */}
          <g aria-hidden="true" stroke="rgba(244,240,232,0.04)" strokeWidth="1">
            <line x1="24" y1="160" x2="836" y2="160" strokeDasharray="3 5" />
            <line x1="211" y1="18" x2="211" y2="302" />
            <line x1="421" y1="18" x2="421" y2="302" />
            <line x1="646" y1="18" x2="646" y2="302" />
          </g>

          {/* Route paths */}
          <g aria-hidden="true">
            {TOPOLOGY_EDGES.map((edge) => {
              const isActive = activePathSet.has(edge.id);
              const activeStroke =
                edge.tone === 'signal' ? '#FF5C1A' : '#C8FF3D';
              return (
                <g key={edge.id}>
                  <path
                    ref={(el) => {
                      pathRefs.current[edge.id] = el;
                    }}
                    d={edge.d}
                    fill="none"
                    stroke={isActive ? activeStroke : '#2A2F3B'}
                    strokeWidth={isActive ? 2.25 : 1.35}
                    strokeDasharray={isActive ? undefined : '4 4'}
                    strokeOpacity={isActive ? 0.92 : 0.65}
                  />
                  <circle
                    ref={(el) => {
                      packetRefs.current[edge.id] = el;
                    }}
                    r="4.5"
                    cx="0"
                    cy="0"
                    opacity="0"
                    fill={activeStroke}
                    filter="url(#gateway-packet-glow)"
                  />
                </g>
              );
            })}
          </g>

          {/* Persistence cluster connector bracket (PostgreSQL 16 + Redis) */}
          <g aria-hidden="true">
            <path
              d="M 840 44 L 848 44 L 848 132 L 840 132"
              fill="none"
              stroke={
                activeNodeSet.has('postgres') || activeNodeSet.has('redis')
                  ? '#C8FF3D'
                  : '#2E3442'
              }
              strokeWidth="1.25"
              strokeOpacity="0.65"
            />
          </g>

          {/* Architecture Nodes */}
          {TOPOLOGY_NODES.map((node) => {
            const isActive = activeNodeSet.has(node.id);
            const accentHex = node.tone === 'signal' ? '#FF5C1A' : '#C8FF3D';
            const fillHex = isActive ? '#161920' : '#0E1014';
            const strokeHex = isActive ? accentHex : 'rgba(244, 240, 232, 0.14)';
            const labelHex = isActive ? '#F4F0E8' : '#B8BDC7';
            const subHex = '#9CA1AC';
            const centerX = node.x + node.width / 2;
            const labelY = node.y + (node.height >= 76 ? 34 : 23);
            const subY = node.y + (node.height >= 76 ? 53 : 40);

            return (
              <g
                key={node.id}
                data-node-id={node.id}
                data-active={isActive ? 'true' : 'false'}
                opacity={isActive ? 1 : 0.74}
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.width}
                  height={node.height}
                  rx="10"
                  fill={fillHex}
                  stroke={strokeHex}
                  strokeWidth={isActive ? 1.5 : 1}
                />
                <circle
                  cx={node.x + 14}
                  cy={node.y + 14}
                  r="3.2"
                  fill={isActive ? accentHex : '#3A3F4B'}
                />
                <text
                  x={centerX}
                  y={labelY}
                  textAnchor="middle"
                  fill={labelHex}
                  fontSize={node.height >= 76 ? '12.5' : '11.5'}
                  fontWeight="600"
                  fontFamily="DM Sans, sans-serif"
                >
                  {node.label}
                </text>
                <text
                  x={centerX}
                  y={subY}
                  textAnchor="middle"
                  fill={subHex}
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Tabular Telemetry Readout Row */}
      <dl className="grid grid-cols-2 divide-y border-b border-[var(--border-hairline)] divide-[var(--border-hairline)] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
        <div className="px-4 py-3 sm:px-5">
          <dt className="font-mono text-[11px] text-slate">Active Route</dt>
          <dd
            data-testid="gateway-route-label"
            className="mt-1 text-sm font-medium text-bone"
          >
            {activeScenario.label}
          </dd>
        </div>

        <div className="px-4 py-3 sm:px-5">
          <dt className="font-mono text-[11px] text-slate">Gateway Status</dt>
          <dd
            data-testid="gateway-status-readout"
            className="mt-1 font-mono text-sm font-medium tabular-nums text-bone"
          >
            {activeScenario.method} · {activeScenario.statusCode} OK
          </dd>
        </div>

        <div className="px-4 py-3 sm:px-5">
          <dt className="font-mono text-[11px] text-slate">Route Latency</dt>
          <dd
            ref={latencyReadoutRef}
            data-testid="gateway-latency-readout"
            className="mt-1 font-mono text-sm font-semibold tabular-nums text-signal"
          >
            {displayLatencyMs} ms
          </dd>
        </div>

        <div className="px-4 py-3 sm:px-5">
          <dt className="font-mono text-[11px] text-slate">Provider Credit</dt>
          <dd
            ref={costReadoutRef}
            data-testid="gateway-cost-readout"
            className="mt-1 font-mono text-sm font-semibold tabular-nums text-telemetry"
          >
            ${displayCostUsd.toFixed(4)}
          </dd>
        </div>
      </dl>

      {/* Live Audit Log Strip */}
      <div className="bg-void/90 px-4 py-3.5 sm:px-6">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 font-mono text-[11px] text-slate">
            <Terminal className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
            <span>Gateway Audit Telemetry Stream</span>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-slate">
            Exact Credit &amp; Session Telemetry
          </span>
        </div>

        <ul
          data-testid="gateway-audit-log"
          aria-live="polite"
          className="mt-2.5 space-y-1.5 font-mono text-xs leading-relaxed tabular-nums"
        >
          {auditEntries.map((entry, idx) => {
            const isLatest = idx === auditEntries.length - 1;
            return (
              <li
                key={`${entry.seq}-${entry.scenarioId}`}
                className={[
                  'flex items-start gap-2.5',
                  isLatest ? 'text-bone' : 'text-slate/80',
                ].join(' ')}
              >
                <span
                  className={[
                    'shrink-0',
                    isLatest ? 'text-telemetry' : 'text-slate',
                  ].join(' ')}
                >
                  #{String(entry.seq).padStart(2, '0')}
                </span>
                <span className="break-words">
                  {isLatest
                    ? entry.log
                    : `${entry.label} · ${entry.method} ${entry.statusCode} · ${entry.latencyMs} ms · $${entry.costUsd.toFixed(4)}`}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
