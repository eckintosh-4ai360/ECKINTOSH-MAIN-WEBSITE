import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, MousePointer2, Pause, Play, RotateCcw } from 'lucide-react';
import { useInView, useReducedMotion } from '../hooks';
import type { AccentTheme } from './theme';
import type { SystemDefinition } from './types';

interface SystemViewerProps {
  system: SystemDefinition;
  accent: AccentTheme;
  /** Compact drops the caption strip and shrinks the chrome. */
  compact?: boolean;
  className?: string;
}

/** Cursor rest positions (percent of frame) cycled through while a scene plays. */
const CURSOR_PATH: [number, number][] = [
  [26, 34],
  [62, 27],
  [48, 62],
  [78, 48],
  [34, 71],
  [68, 78],
];

/**
 * How far a screenshot frame magnifies on a phone, as a multiple of the frame
 * width. Enough that a desktop capture's text survives the shrink, not so much
 * that a hotspot loses its surroundings.
 */
const NARROW_ZOOM = 2.6;

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Plays a system's screens as a scrubbable walkthrough.
 * The "video" is live DOM, so it stays crisp at any size, weighs nothing,
 * and every screen inside it is real markup rather than a bitmap.
 */
export const SystemViewer: React.FC<SystemViewerProps> = ({ system, accent, compact = false, className = '' }) => {
  const reducedMotion = useReducedMotion();
  const { ref: viewRef, inView } = useInView<HTMLDivElement>({ threshold: 0.3, once: false });

  const [playing, setPlaying] = useState(!reducedMotion);
  const [elapsed, setElapsed] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const [failedFrames, setFailedFrames] = useState<Record<string, boolean>>({});

  // Screenshot frames are captured at desktop width, so on a phone the frame
  // zooms to whichever hotspot the cursor is on rather than shrinking the
  // whole screenshot into illegibility.
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 639px)');
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);

  const scenes = system.scenes;
  const starts = useMemo(() => {
    const times = [0];
    for (const scene of scenes) times.push(times[times.length - 1] + scene.duration);
    return times;
  }, [scenes]);
  const total = starts[scenes.length];
  const nextScene = starts.findIndex((start) => start > elapsed);
  const activeIndex = nextScene < 0 ? scenes.length - 1 : nextScene - 1;
  const active = scenes[activeIndex];
  const running = playing && inView;

  // Transport clock.
  useEffect(() => {
    if (!running) return;
    let previous = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const delta = (now - previous) / 1000;
      previous = now;
      setElapsed((time) => Math.min(time + delta, total));
    }, 100);
    return () => window.clearInterval(timer);
  }, [running, total]);

  useEffect(() => {
    if (elapsed >= total) setPlaying(false);
  }, [elapsed, total]);

  const cursorPath = active?.image?.hotspots?.length
    ? active.image.hotspots
    : active?.hotspots?.length
      ? active.hotspots
      : CURSOR_PATH;
  const cursorStep = reducedMotion ? 0 : Math.floor((elapsed - starts[activeIndex]) / 2.2);
  const cursor = cursorPath[cursorStep % cursorPath.length];

  /**
   * A captured screenshot frame.
   *
   * The frame is painted as a background rather than an `<img>` so that
   * `background-position` can do the aiming: a position of `x% y%` lines the
   * image's own `x% y%` point up with the same point of the frame, which is
   * exactly "put the hotspot under the cursor", and it clamps at the edges
   * instead of exposing blank space. Wide screens show the whole capture;
   * narrow ones zoom in and pan between hotspots so a desktop-width
   * screenshot stays legible on a phone.
   */
  const renderImageFrame = (scene: (typeof scenes)[number]) => {
    const frame = scene.image;
    if (!frame) return null;

    if (failedFrames[frame.src]) {
      return (
        <div className="h-full w-full grid place-items-center bg-slate-100 px-6 text-center text-sm text-slate-700">
          This screen is unavailable. Choose another screen to continue.
        </div>
      );
    }

    const zoomed = narrow;
    const focus = zoomed ? cursor : null;

    return (
      <div
        className="h-full w-full bg-slate-900"
        role="img"
        aria-label={frame.alt ?? scene.label}
        style={{
          backgroundImage: `url(${frame.src})`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: zoomed ? `${NARROW_ZOOM * 100}% auto` : 'cover',
          backgroundPosition: focus ? `${focus[0]}% ${focus[1]}%` : 'center top',
          transition: reducedMotion ? 'none' : 'background-position 900ms ease-out',
        }}
      >
        {/* Loads the same (cached) URL purely so a missing file can be caught. */}
        <img src={frame.src} alt="" aria-hidden className="hidden" onError={() => setFailedFrames((prev) => ({ ...prev, [frame.src]: true }))} />
      </div>
    );
  };

  return (
    <div ref={viewRef} className={className}>
      <div className="overflow-hidden rounded-lg border border-slate-200">
        {/* Screen */}
        <div
          className={`relative bg-slate-100 overflow-hidden aspect-[3/4] sm:aspect-[16/10] ${
            compact ? '' : 'lg:aspect-[16/9.4]'
          }`}
        >
          <div key={active.id} className="absolute inset-0">
            {active.image ? renderImageFrame(active) : active.render?.({ accent })}
          </div>

          {/* Scripted pointer */}
          {running && !reducedMotion && (
            <div
              className="absolute pointer-events-none z-30 transition-[left,top,transform] duration-[900ms] ease-out"
              style={{ left: `${cursor[0]}%`, top: `${cursor[1]}%`, transform: 'translate(-2px, -2px)' }}
            >
              <MousePointer2
                className="w-4 h-4 drop-shadow-lg"
                style={{ color: accent.hex, fill: 'white', strokeWidth: 1.6 }}
              />
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 border-t border-slate-200 px-2 py-1">
          <button
            type="button"
            onClick={() => {
              if (elapsed >= total) setElapsed(0);
              setPlaying(!playing);
            }}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-900 hover:bg-slate-100"
            aria-label={playing ? 'Pause walkthrough' : 'Play walkthrough'}
          >
            {playing ? <Pause /> : <Play />}
          </button>

          <button
            type="button"
            onClick={() => {
              setElapsed(0);
              setPlaying(true);
            }}
            className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
            aria-label="Restart walkthrough"
          >
            <RotateCcw />
          </button>

          <input
            type="range"
            aria-label="Walkthrough position"
            aria-valuetext={`${formatTime(elapsed)} of ${formatTime(total)}`}
            className="mx-2 h-11 min-w-0 flex-1 cursor-pointer accent-blue-600"
            min={0}
            max={total}
            step={0.1}
            value={elapsed}
            onChange={(event) => {
              setPlaying(false);
              setElapsed(event.currentTarget.valueAsNumber);
            }}
          />
          <span className="hidden shrink-0 text-sm tabular-nums text-slate-600 sm:block">
            {formatTime(elapsed)} / {formatTime(total)}
          </span>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
        <label className="relative flex shrink-0 items-center text-sm font-medium">
          <select
            aria-label="Demo screen"
            className="h-11 w-full appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-9 sm:w-auto"
            value={activeIndex}
            onChange={(event) => {
              setPlaying(false);
              setElapsed(starts[Number(event.currentTarget.value)]);
            }}
          >
            {scenes.map((scene, index) => (
              <option key={scene.id} value={index}>{scene.label}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 size-4 text-slate-600" aria-hidden="true" />
        </label>
        {!compact && active && <p className="text-sm leading-6 text-slate-700">{active.caption}</p>}
      </div>
    </div>
  );
};
