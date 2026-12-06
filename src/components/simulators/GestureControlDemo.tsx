import { useState } from 'react';
import {
  Camera,
  Mic,
  Pause,
  Play,
  Power,
  RotateCcw,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GESTURE_PRESETS, type GesturePreset } from '../../data/portfolio';

export function GestureControlDemo() {
  const [selected, setSelected] = useState<GesturePreset>(GESTURE_PRESETS[0]);
  const [volume, setVolume] = useState(64);
  const [muted, setMuted] = useState(false);
  const [brightness, setBrightness] = useState(88);
  const [assistantActive, setAssistantActive] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [notice, setNotice] = useState('Select any gesture to preview the live response.');

  const applyGesture = (preset: GesturePreset) => {
    setSelected(preset);
    setAssistantActive(Boolean(preset.assistantActive));

    if (preset.id === 'vol-up') {
      const next = Math.min(100, volume + 14);
      setVolume(next);
      setMuted(false);
      setNotice(
        next === volume
          ? 'Volume already at maximum (100%).'
          : `Volume raised to ${next}% via ${preset.gestureName}.`
      );
      return;
    }
    if (preset.id === 'vol-down') {
      const next = Math.max(0, volume - 14);
      setVolume(next);
      setMuted(next === 0);
      setNotice(
        next === volume
          ? 'Volume already at minimum (0%).'
          : `Volume lowered to ${next}% via ${preset.gestureName}.`
      );
      return;
    }
    if (preset.id === 'bright-up') {
      const next = Math.min(100, brightness + 16);
      setBrightness(next);
      setNotice(
        next === brightness
          ? 'Display brightness already at maximum (100%).'
          : `Display brightness raised to ${next}%.`
      );
      return;
    }
    if (preset.id === 'bright-down') {
      const next = Math.max(25, brightness - 16);
      setBrightness(next);
      setNotice(
        next === brightness
          ? 'Display brightness already at minimum (25%).'
          : `Display brightness dimmed to ${next}%.`
      );
      return;
    }
    if (preset.id === 'mute') {
      setMuted((prev) => {
        const nextMuted = !prev;
        setNotice(nextMuted ? 'Audio muted instantly.' : `Audio restored (${volume}%).`);
        return nextMuted;
      });
      return;
    }
    if (preset.id === 'voice') {
      setNotice('Voice assistant listening for command...');
      return;
    }
    if (preset.id === 'play-pause') {
      setPlaying((prev) => {
        const next = !prev;
        setNotice(next ? 'Media playback resumed.' : 'Media playback paused.');
        return next;
      });
      return;
    }
    if (preset.systemNotice) {
      setNotice(preset.systemNotice);
    }
  };

  const renderHudIcon = () => {
    if (selected.id === 'mute' || selected.category === 'audio') {
      return muted ? (
        <VolumeX data-testid="hud-icon-muted" className="h-5 w-5 text-burgundy" aria-hidden="true" />
      ) : (
        <Volume2 data-testid="hud-icon-audio" className="h-5 w-5 text-cobalt" aria-hidden="true" />
      );
    }
    if (selected.category === 'display') {
      return <Sun data-testid="hud-icon-display" className="h-5 w-5 text-cobalt" aria-hidden="true" />;
    }
    if (selected.id === 'voice') {
      return <Mic data-testid="hud-icon-voice" className="h-5 w-5 text-cobalt" aria-hidden="true" />;
    }
    if (selected.id === 'play-pause') {
      return playing ? (
        <Play data-testid="hud-icon-play" className="h-5 w-5 text-emerald" aria-hidden="true" />
      ) : (
        <Pause data-testid="hud-icon-pause" className="h-5 w-5 text-ink-secondary" aria-hidden="true" />
      );
    }
    if (selected.id === 'screenshot') {
      return <Camera data-testid="hud-icon-camera" className="h-5 w-5 text-cobalt" aria-hidden="true" />;
    }
    if (selected.id === 'restart') {
      return <RotateCcw data-testid="hud-icon-restart" className="h-5 w-5 text-burgundy" aria-hidden="true" />;
    }
    return <Power data-testid="hud-icon-power" className="h-5 w-5 text-burgundy" aria-hidden="true" />;
  };

  const gestureGroups: { heading: string; ids: string[] }[] = [
    { heading: 'Audio & display', ids: ['vol-up', 'vol-down', 'bright-up', 'bright-down'] },
    { heading: 'Media & voice', ids: ['mute', 'voice', 'play-pause', 'screenshot'] },
    { heading: 'System guards', ids: ['restart', 'shutdown'] },
  ];

  const screenDimOpacity = Math.max(0, (92 - brightness) * 0.006);

  return (
    <div className="border-t border-[var(--border-hairline)]">
      <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Live reactive desktop HUD preview */}
        <div
          className="relative flex flex-col justify-between overflow-hidden bg-[#EEF3F9] p-5 transition-colors sm:p-7 lg:col-span-6"
          data-testid="gesture-hud-stage"
        >
          {/* Real interactive display brightness veil */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 motion-reduce:transition-none"
            style={{ opacity: screenDimOpacity }}
          />

          <div className="relative z-10 flex items-center justify-between gap-2 text-xs text-ink-secondary">
            <span className="font-mono font-medium">
              YOLOv5 · {selected.gestureName}
            </span>
            <span className="font-mono tabular-nums text-emerald font-semibold">
              conf {selected.confidence}
            </span>
          </div>

          {/* Center tactile OSD & simplified hand finger-state diagram */}
          <div className="relative z-10 my-5 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm">
                {renderHudIcon()}
              </div>
              <div>
                <p className="font-display text-lg font-bold text-ink">
                  {selected.actionLabel}
                </p>
                <p className="text-xs text-ink-secondary">{selected.description}</p>
              </div>
            </div>

            {/* Minimal geometric 5-finger activation vector */}
            <svg
              viewBox="0 0 96 72"
              width="96"
              height="72"
              aria-hidden="true"
              className="shrink-0"
            >
              <rect
                x="4"
                y="4"
                width="88"
                height="64"
                rx="8"
                fill="rgba(255,255,255,0.72)"
                stroke="#1B4D7E"
                strokeDasharray="4 3"
                strokeWidth="1.25"
              />
              {selected.fingerPattern.map((raised, idx) => {
                const heights = [18, 28, 32, 27, 21];
                const x = 18 + idx * 14;
                const h = raised ? heights[idx] : 10;
                const y = 46 - h;
                return (
                  <rect
                    key={idx}
                    x={x}
                    y={y}
                    width="8"
                    height={h}
                    rx="4"
                    fill={raised ? '#1B4D7E' : 'rgba(20, 22, 25, 0.18)'}
                  />
                );
              })}
              <rect x="20" y="48" width="56" height="10" rx="5" fill="#1B4D7E" fillOpacity="0.22" />
            </svg>
          </div>

          {/* Live state meters */}
          <div className="relative z-10 space-y-2.5 border-t border-ink/10 pt-4">
            <div className="flex items-center gap-3 text-xs">
              <span className="w-20 shrink-0 text-ink-secondary">Volume</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/80">
                <div
                  className={[
                    'h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none',
                    muted ? 'bg-burgundy/60' : 'bg-cobalt',
                  ].join(' ')}
                  style={{ width: `${muted ? 0 : volume}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right font-mono tabular-nums text-ink">
                {muted ? 'Mute' : `${volume}%`}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="w-20 shrink-0 text-ink-secondary">Brightness</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/80">
                <div
                  className="h-full rounded-full bg-cobalt-bright transition-[width] duration-300 motion-reduce:transition-none"
                  style={{ width: `${brightness}%` }}
                />
              </div>
              <span className="w-12 shrink-0 text-right font-mono tabular-nums text-ink">
                {brightness}%
              </span>
            </div>

            {assistantActive ? (
              <div className="flex items-center gap-2 pt-1 text-xs font-medium text-cobalt">
                <span className="inline-flex h-4 items-center gap-0.5" aria-hidden="true">
                  <span className="voice-bar h-3 w-0.5 rounded-full bg-cobalt" />
                  <span
                    className="voice-bar h-4 w-0.5 rounded-full bg-cobalt-bright"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="voice-bar h-2.5 w-0.5 rounded-full bg-cobalt"
                    style={{ animationDelay: '0.3s' }}
                  />
                  <span
                    className="voice-bar h-3.5 w-0.5 rounded-full bg-cobalt-bright"
                    style={{ animationDelay: '0.45s' }}
                  />
                </span>
                <span>Voice assistant active</span>
              </div>
            ) : null}

            <p role="status" aria-live="polite" className="pt-1 text-pretty text-xs font-medium text-ink">
              {notice}
            </p>
          </div>
        </div>

        {/* Right: Chunked 10-gesture trigger grid (<= 4 controls per group) */}
        <div className="flex flex-col justify-between p-5 sm:p-6 lg:col-span-6">
          <div className="space-y-3.5">
            {gestureGroups.map((group) => {
              const items = group.ids
                .map((id) => GESTURE_PRESETS.find((p) => p.id === id))
                .filter((p): p is GesturePreset => Boolean(p));
              return (
                <div key={group.heading}>
                  <p className="text-xs font-semibold text-ink-muted">{group.heading}</p>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {items.map((preset) => {
                      const isActive = preset.id === selected.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => applyGesture(preset)}
                          aria-pressed={isActive}
                          className={[
                            'flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors',
                            isActive
                              ? 'border-cobalt bg-cobalt-soft text-cobalt'
                              : 'border-[var(--border-hairline)] bg-paper/75 text-ink hover:border-[var(--border-strong)] hover:bg-white',
                          ].join(' ')}
                        >
                          <span className="text-xs font-semibold">{preset.actionLabel}</span>
                          <span className="mt-0.5 text-xs text-ink-muted">{preset.gestureName}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <p className="mt-4 text-xs text-ink-muted">
            Interactive preview mirroring the 10-class YOLOv5 webcam control bindings.
          </p>
        </div>
      </div>
    </div>
  );
}
