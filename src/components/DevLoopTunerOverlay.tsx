import {
  Check,
  Copy,
  Lock,
  Maximize2,
  Minimize2,
  Play,
  RefreshCw,
  RotateCcw,
  SkipForward,
  Square,
  Wrench,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { audioManager, type DebugPlaybackSnapshot } from '../audio/AudioManager';
import { AUDIO_MANIFEST, type BgmCueId, type StingerCueId } from '../audio/audioManifest';
import { audioEngine } from '../utils/audio';

type SelectionKey = `bgm:${BgmCueId}` | `stinger:${StingerCueId}`;

interface DevLoopTunerOverlayProps {
  onClose: () => void;
}

function parseSelection(key: SelectionKey): {
  kind: 'bgm' | 'stinger';
  id: BgmCueId | StingerCueId;
} {
  if (key.startsWith('stinger:')) {
    return { kind: 'stinger', id: key.slice('stinger:'.length) as StingerCueId };
  }
  return { kind: 'bgm', id: key.slice('bgm:'.length) as BgmCueId };
}

function formatSec(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0.00';
  return sec.toFixed(2);
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to textarea fallback (common inside sandboxed iframes)
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.className = 'fixed -left-[9999px] top-0 opacity-0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function DevLoopTunerOverlay({ onClose }: DevLoopTunerOverlayProps) {
  const bgmIds = useMemo(() => Object.keys(AUDIO_MANIFEST.bgm) as BgmCueId[], []);
  const stingerIds = useMemo(() => Object.keys(AUDIO_MANIFEST.stingers) as StingerCueId[], []);

  const [selectedKey, setSelectedKey] = useState<SelectionKey>(() => {
    const active = audioManager.getActiveTrackId();
    return `bgm:${active ?? 'main_menu'}`;
  });
  const [collapsed, setCollapsed] = useState(false);

  // Selected item duration & draft editable fields
  const [durationSec, setDurationSec] = useState<number>(0);
  const [loadingBuffer, setLoadingBuffer] = useState<boolean>(false);
  const [overrideTick, setOverrideTick] = useState<number>(0);

  // BGM draft state
  const [loopStartStr, setLoopStartStr] = useState<string>('0');
  const [loopEndStr, setLoopEndStr] = useState<string>('');
  const [volumeStr, setVolumeStr] = useState<string>('0.52');

  // Stinger draft state
  const [startSecStr, setStartSecStr] = useState<string>('0');
  const [sliceDurStr, setSliceDurStr] = useState<string>('6');
  const [stingerEnabled, setStingerEnabled] = useState<boolean>(false);

  // Live playback polling state
  const [snapshot, setSnapshot] = useState<DebugPlaybackSnapshot>(() =>
    audioManager.getDebugPlaybackSnapshot()
  );
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const [appliedFlash, setAppliedFlash] = useState(false);
  const [seamFlash, setSeamFlash] = useState(false);

  const seekBarRef = useRef<HTMLDivElement | null>(null);
  const { kind, id } = useMemo(() => parseSelection(selectedKey), [selectedKey]);

  // Release adaptive BGM lock cleanly when the tuner closes/unmounts
  useEffect(() => {
    return () => {
      audioManager.setDebugLock(false);
    };
  }, []);

  // Load effective manifest values & decode duration whenever selection or overrideTick changes
  useEffect(() => {
    let cancelled = false;
    if (kind === 'bgm') {
      const cfg = audioManager.getEffectiveBgmConfig(id as BgmCueId);
      setLoopStartStr(String(round3(cfg.loopStart)));
      setLoopEndStr(cfg.loopEnd === null ? '' : String(round3(cfg.loopEnd)));
      setVolumeStr(String(round3(cfg.volume)));
    } else {
      const cfg = audioManager.getEffectiveStingerConfig(id as StingerCueId);
      setStartSecStr(String(round3(cfg.startSec)));
      setSliceDurStr(String(round3(cfg.durationSec)));
      setVolumeStr(String(round3(cfg.volume)));
      setStingerEnabled(cfg.enabled);
    }

    setLoadingBuffer(true);
    void audioManager.debugLoadDuration(kind, id).then((dur) => {
      if (cancelled) return;
      setDurationSec(dur);
      setLoadingBuffer(false);
    });

    return () => {
      cancelled = true;
    };
  }, [kind, id, overrideTick]);

  // Smooth rAF polling for live playback time readout and playhead position
  useEffect(() => {
    let rafId = 0;
    const poll = () => {
      const next = audioManager.getDebugPlaybackSnapshot();
      setSnapshot(next);
      rafId = window.requestAnimationFrame(poll);
    };
    rafId = window.requestAnimationFrame(poll);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const parseDraftBgm = useCallback(() => {
    const parsedStart = Number.parseFloat(loopStartStr);
    const parsedEnd = loopEndStr.trim() === '' ? null : Number.parseFloat(loopEndStr);
    const parsedVol = Number.parseFloat(volumeStr);

    const safeStart = Number.isFinite(parsedStart) ? Math.max(0, parsedStart) : 0;
    const safeEnd =
      parsedEnd !== null && Number.isFinite(parsedEnd)
        ? Math.max(safeStart + 0.05, durationSec > 0 ? Math.min(parsedEnd, durationSec) : parsedEnd)
        : null;
    const safeVol = Number.isFinite(parsedVol) ? Math.max(0, Math.min(1, parsedVol)) : 0.55;

    return {
      loopStart: round3(safeStart),
      loopEnd: safeEnd === null ? null : round3(safeEnd),
      volume: round3(safeVol),
    };
  }, [durationSec, loopEndStr, loopStartStr, volumeStr]);

  const parseDraftStinger = useCallback(() => {
    const parsedStart = Number.parseFloat(startSecStr);
    const parsedDur = Number.parseFloat(sliceDurStr);
    const parsedVol = Number.parseFloat(volumeStr);

    const safeStart = Number.isFinite(parsedStart) ? Math.max(0, parsedStart) : 0;
    const safeDur = Number.isFinite(parsedDur) ? Math.max(0.05, parsedDur) : 4;
    const safeVol = Number.isFinite(parsedVol) ? Math.max(0, Math.min(1, parsedVol)) : 0.6;

    return {
      startSec: round3(safeStart),
      durationSec: round3(safeDur),
      volume: round3(safeVol),
      enabled: stingerEnabled,
    };
  }, [sliceDurStr, startSecStr, stingerEnabled, volumeStr]);

  const persistCurrentDraft = useCallback(() => {
    if (kind === 'bgm') {
      const draft = parseDraftBgm();
      audioManager.setBgmOverride(id as BgmCueId, draft);
      setLoopStartStr(String(draft.loopStart));
      setLoopEndStr(draft.loopEnd === null ? '' : String(draft.loopEnd));
      setVolumeStr(String(draft.volume));
    } else {
      const draft = parseDraftStinger();
      audioManager.setStingerOverride(id as StingerCueId, draft);
      setStartSecStr(String(draft.startSec));
      setSliceDurStr(String(draft.durationSec));
      setVolumeStr(String(draft.volume));
    }
    setOverrideTick((t) => t + 1);
  }, [id, kind, parseDraftBgm, parseDraftStinger]);

  const handlePlay = useCallback(() => {
    audioEngine.unlock();
    persistCurrentDraft();
    if (kind === 'bgm') {
      void audioManager.debugPlayBgm(id as BgmCueId, 0);
    } else {
      void audioManager.debugPlayStinger(id as StingerCueId);
    }
  }, [id, kind, persistCurrentDraft]);

  const handleStop = useCallback(() => {
    audioManager.debugStop();
  }, []);

  const handleApplyLive = useCallback(() => {
    audioEngine.unlock();
    persistCurrentDraft();
    setAppliedFlash(true);
    window.setTimeout(() => setAppliedFlash(false), 900);

    if (kind === 'bgm') {
      // Restart active AudioBufferSourceNode immediately with updated loop points & volume
      const keepPos =
        snapshot.isPlaying && snapshot.kind === 'bgm' && snapshot.id === id
          ? snapshot.currentSec
          : 0;
      void audioManager.debugPlayBgm(id as BgmCueId, keepPos);
    } else {
      void audioManager.debugPlayStinger(id as StingerCueId);
    }
  }, [id, kind, persistCurrentDraft, snapshot.currentSec, snapshot.id, snapshot.isPlaying, snapshot.kind]);

  const handlePreviewSeam = useCallback(() => {
    audioEngine.unlock();
    persistCurrentDraft();
    setSeamFlash(true);
    window.setTimeout(() => setSeamFlash(false), 900);

    if (kind === 'bgm') {
      void audioManager.debugPreviewSeam(id as BgmCueId);
    } else {
      const draft = parseDraftStinger();
      const sliceEnd = draft.startSec + draft.durationSec;
      const jumpSec = Math.max(draft.startSec, sliceEnd - 4.0);
      void audioManager.debugPlayStinger(id as StingerCueId, jumpSec);
    }
  }, [id, kind, parseDraftStinger, persistCurrentDraft]);

  const handleSeekClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      e.stopPropagation();
      if (!seekBarRef.current || durationSec <= 0) return;
      const rect = seekBarRef.current.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
      const targetSec = round3(ratio * durationSec);

      audioEngine.unlock();
      persistCurrentDraft();
      if (kind === 'bgm') {
        void audioManager.debugPlayBgm(id as BgmCueId, targetSec);
      } else {
        void audioManager.debugPlayStinger(id as StingerCueId, targetSec);
      }
    },
    [durationSec, id, kind, persistCurrentDraft]
  );

  const nudgeLoopStart = (delta: number) => {
    const base = Number.parseFloat(loopStartStr);
    const current = Number.isFinite(base) ? base : 0;
    const maxVal = durationSec > 0 ? Math.max(0, durationSec - 0.1) : 9999;
    const next = round3(Math.max(0, Math.min(maxVal, current + delta)));
    setLoopStartStr(String(next));
  };

  const nudgeLoopEnd = (delta: number) => {
    const baseStart = Number.parseFloat(loopStartStr);
    const minVal = (Number.isFinite(baseStart) ? baseStart : 0) + 0.05;
    const current =
      loopEndStr.trim() === ''
        ? durationSec
        : Number.isFinite(Number.parseFloat(loopEndStr))
          ? Number.parseFloat(loopEndStr)
          : durationSec;
    const maxVal = durationSec > 0 ? durationSec : 9999;
    const next = round3(Math.max(minVal, Math.min(maxVal, current + delta)));
    setLoopEndStr(String(next));
  };

  const nudgeStartSec = (delta: number) => {
    const base = Number.parseFloat(startSecStr);
    const current = Number.isFinite(base) ? base : 0;
    const maxVal = durationSec > 0 ? Math.max(0, durationSec - 0.1) : 9999;
    const next = round3(Math.max(0, Math.min(maxVal, current + delta)));
    setStartSecStr(String(next));
  };

  const nudgeSliceDur = (delta: number) => {
    const base = Number.parseFloat(sliceDurStr);
    const current = Number.isFinite(base) ? base : 4;
    const next = round3(Math.max(0.05, current + delta));
    setSliceDurStr(String(next));
  };

  const nudgeVolume = (delta: number) => {
    const base = Number.parseFloat(volumeStr);
    const current = Number.isFinite(base) ? base : 0.55;
    const next = round3(Math.max(0, Math.min(1, current + delta)));
    setVolumeStr(String(next));
  };

  const handleResetCurrent = () => {
    if (kind === 'bgm') {
      audioManager.resetBgmOverride(id as BgmCueId);
    } else {
      audioManager.resetStingerOverride(id as StingerCueId);
    }
    setOverrideTick((t) => t + 1);
  };

  const handleResetAll = () => {
    audioManager.resetAllOverrides();
    setOverrideTick((t) => t + 1);
  };

  const handleCopyJson = async () => {
    persistCurrentDraft();
    const payload = audioManager.exportFullManifestTimingsJson();
    const ok = await copyTextSafe(payload);
    setCopyStatus(ok ? 'copied' : 'failed');
    window.setTimeout(() => setCopyStatus('idle'), 2000);
  };

  const isSelectedPlaying = snapshot.isPlaying && snapshot.kind === kind && snapshot.id === id;
  const displayCurrentSec = isSelectedPlaying ? snapshot.currentSec : 0;
  const displayTotalSec =
    isSelectedPlaying && snapshot.durationSec > 0 ? snapshot.durationSec : durationSec;

  // Compute SVG seek bar geometry (0..1000 coordinate space — zero inline styles)
  const safeTotal = Math.max(0.05, displayTotalSec);
  const draftHighlightStart =
    kind === 'bgm'
      ? Math.max(0, Math.min(safeTotal, Number.parseFloat(loopStartStr) || 0))
      : Math.max(0, Math.min(safeTotal, Number.parseFloat(startSecStr) || 0));
  const draftHighlightEnd =
    kind === 'bgm'
      ? loopEndStr.trim() === ''
        ? safeTotal
        : Math.max(
            draftHighlightStart,
            Math.min(safeTotal, Number.parseFloat(loopEndStr) || safeTotal)
          )
      : Math.min(safeTotal, draftHighlightStart + Math.max(0.05, Number.parseFloat(sliceDurStr) || 0.05));

  const regionX = Math.round((draftHighlightStart / safeTotal) * 1000);
  const regionW = Math.max(4, Math.round(((draftHighlightEnd - draftHighlightStart) / safeTotal) * 1000));
  const playheadX = Math.max(0, Math.min(1000, Math.round((displayCurrentSec / safeTotal) * 1000)));
  const seamPreviewX = Math.max(
    0,
    Math.min(1000, Math.round((Math.max(0, draftHighlightEnd - 4.0) / safeTotal) * 1000))
  );

  const overrideCount = audioManager.getOverrideCount();
  const isCurrentModified =
    kind === 'bgm'
      ? audioManager.hasBgmOverride(id as BgmCueId)
      : audioManager.hasStingerOverride(id as StingerCueId);
  const isLocked = audioManager.isDebugLocked();

  const stopBubble = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const handlePanelKeyDown = (e: React.KeyboardEvent) => {
    // Allow Ctrl+Shift+L shortcut to pass through so developer can toggle closed cleanly
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
      return;
    }
    e.stopPropagation();
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-[90] flex items-end justify-end p-3 sm:p-4">
      <section
        aria-label="Developer Audio Loop Tuner"
        data-audio-controls="true"
        onClick={stopBubble}
        onPointerDown={stopBubble}
        onKeyDown={handlePanelKeyDown}
        className={`pointer-events-auto flex flex-col rounded-xl border border-amber-500/45 bg-slate-950/95 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-md ${
          collapsed ? 'w-auto' : 'w-[368px] max-w-[calc(100vw-1.5rem)]'
        }`}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 px-3 py-2">
          <div className="flex items-center gap-2 min-w-0">
            <Wrench className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300 truncate">
              Loop Tuner
            </span>
            {isLocked && (
              <span
                title="Adaptive game BGM locked while auditioning"
                className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300"
              >
                <Lock className="h-2.5 w-2.5" />
                BGM Lock
              </span>
            )}
            {overrideCount > 0 && (
              <span className="rounded bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-300">
                {overrideCount} edited
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand loop tuner' : 'Collapse loop tuner'}
              title={collapsed ? 'Expand' : 'Minimize'}
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-700/80 bg-slate-900 text-slate-300 hover:border-slate-500 hover:text-white"
            >
              {collapsed ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close loop tuner and restore game music"
              title="Close (Ctrl+Shift+L)"
              className="inline-flex h-6 w-6 items-center justify-center rounded border border-slate-700/80 bg-slate-900 text-slate-300 hover:border-rose-500/70 hover:text-rose-300"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {!collapsed && (
          <div className="space-y-3 p-3 text-xs">
            {/* Track / Jingle Dropdown */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-wider text-slate-400">
                <label htmlFor="dev-loop-tuner-select">Track / Sprite</label>
                <span className="text-slate-500">
                  {kind === 'bgm'
                    ? AUDIO_MANIFEST.bgm[id as BgmCueId].filename
                    : AUDIO_MANIFEST.stingers[id as StingerCueId].filename}
                </span>
              </div>
              <select
                id="dev-loop-tuner-select"
                value={selectedKey}
                onChange={(e) => setSelectedKey(e.target.value as SelectionKey)}
                className="w-full rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
              >
                <optgroup label={`BGM Tracks (${bgmIds.length})`}>
                  {bgmIds.map((cueId) => (
                    <option key={cueId} value={`bgm:${cueId}`}>
                      {audioManager.hasBgmOverride(cueId) ? '• ' : ''}
                      {cueId} ({AUDIO_MANIFEST.bgm[cueId].filename})
                    </option>
                  ))}
                </optgroup>
                <optgroup label={`Jingle Sprites (${stingerIds.length})`}>
                  {stingerIds.map((stingerId) => (
                    <option key={stingerId} value={`stinger:${stingerId}`}>
                      {audioManager.hasStingerOverride(stingerId) ? '• ' : ''}
                      stinger:{stingerId}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            {/* Transport + Time Readout */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePlay}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-500/50 bg-emerald-950/50 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-300 hover:border-emerald-400 hover:bg-emerald-900/50"
                  >
                    <Play className="h-3 w-3" />
                    Play
                  </button>
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white"
                  >
                    <Square className="h-3 w-3" />
                    Stop
                  </button>
                </div>

                <div className="font-mono text-[11px] font-semibold tabular-nums text-slate-200">
                  {loadingBuffer ? (
                    <span className="text-slate-400">Decoding...</span>
                  ) : (
                    <>
                      <span className={isSelectedPlaying ? 'text-amber-300' : 'text-slate-400'}>
                        {formatSec(displayCurrentSec)}s
                      </span>
                      <span className="text-slate-600"> / </span>
                      <span>{formatSec(displayTotalSec)}s</span>
                    </>
                  )}
                </div>
              </div>

              {/* Clickable SVG Seek Bar */}
              <div
                ref={seekBarRef}
                role="slider"
                tabIndex={0}
                aria-label="Seek audio timeline"
                aria-valuemin={0}
                aria-valuemax={Math.round(displayTotalSec * 100) / 100}
                aria-valuenow={Math.round(displayCurrentSec * 100) / 100}
                onClick={handleSeekClick}
                title="Click anywhere to seek"
                className="group relative h-7 w-full cursor-pointer overflow-hidden rounded-md border border-slate-700/90 bg-slate-900/95 hover:border-amber-400/60"
              >
                <svg
                  viewBox="0 0 1000 28"
                  preserveAspectRatio="none"
                  className="h-full w-full block"
                  aria-hidden="true"
                >
                  {/* Base track */}
                  <rect x="0" y="0" width="1000" height="28" className="fill-slate-900" />
                  {/* Highlighted loop / slice span */}
                  <rect
                    x={regionX}
                    y="2"
                    width={regionW}
                    height="24"
                    className={
                      kind === 'bgm'
                        ? seamFlash
                          ? 'fill-amber-400/45'
                          : 'fill-amber-500/25'
                        : 'fill-cyan-500/30'
                    }
                  />
                  {/* Loop / Slice start & end markers */}
                  <line
                    x1={regionX}
                    y1="0"
                    x2={regionX}
                    y2="28"
                    strokeWidth="3"
                    className={kind === 'bgm' ? 'stroke-amber-400' : 'stroke-cyan-400'}
                  />
                  <line
                    x1={Math.min(1000, regionX + regionW)}
                    y1="0"
                    x2={Math.min(1000, regionX + regionW)}
                    y2="28"
                    strokeWidth="3"
                    className={kind === 'bgm' ? 'stroke-rose-400' : 'stroke-cyan-300'}
                  />
                  {/* End - 4s seam jump marker (BGM only) */}
                  {kind === 'bgm' && displayTotalSec > 4 && (
                    <line
                      x1={seamPreviewX}
                      y1="6"
                      x2={seamPreviewX}
                      y2="22"
                      strokeWidth="2"
                      strokeDasharray="3 2"
                      className="stroke-amber-200/70"
                    />
                  )}
                  {/* Live playhead */}
                  <line
                    x1={playheadX}
                    y1="0"
                    x2={playheadX}
                    y2="28"
                    strokeWidth="4"
                    className={isSelectedPlaying ? 'stroke-white' : 'stroke-slate-500'}
                  />
                </svg>
              </div>
            </div>

            {/* Numeric Inputs + Fine Nudges */}
            {kind === 'bgm' ? (
              <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                {/* loopStart */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="dev-loop-start"
                      className="font-mono text-[11px] font-semibold text-amber-300"
                    >
                      loopStart (s)
                    </label>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => nudgeLoopStart(-0.5)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-amber-400 hover:text-white"
                      >
                        -0.5
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeLoopStart(-0.05)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-amber-400 hover:text-white"
                      >
                        -0.05
                      </button>
                      <input
                        id="dev-loop-start"
                        type="number"
                        step="0.01"
                        min="0"
                        value={loopStartStr}
                        onChange={(e) => setLoopStartStr(e.target.value)}
                        className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right font-mono text-[11px] tabular-nums text-white focus:border-amber-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => nudgeLoopStart(0.05)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-amber-400 hover:text-white"
                      >
                        +0.05
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeLoopStart(0.5)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-amber-400 hover:text-white"
                      >
                        +0.5
                      </button>
                    </div>
                  </div>
                </div>

                {/* loopEnd */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <label
                        htmlFor="dev-loop-end"
                        className="font-mono text-[11px] font-semibold text-rose-300"
                      >
                        loopEnd (s)
                      </label>
                      <button
                        type="button"
                        onClick={() => setLoopEndStr('')}
                        title="Use full buffer duration (null)"
                        className="rounded border border-slate-700 bg-slate-950 px-1 py-0.5 font-mono text-[9px] text-slate-400 hover:border-slate-500 hover:text-slate-200"
                      >
                        Full
                      </button>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => nudgeLoopEnd(-0.5)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-rose-400 hover:text-white"
                      >
                        -0.5
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeLoopEnd(-0.05)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-rose-400 hover:text-white"
                      >
                        -0.05
                      </button>
                      <input
                        id="dev-loop-end"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={displayTotalSec > 0 ? formatSec(displayTotalSec) : 'full'}
                        value={loopEndStr}
                        onChange={(e) => setLoopEndStr(e.target.value)}
                        className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right font-mono text-[11px] tabular-nums text-white placeholder:text-slate-500 focus:border-rose-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => nudgeLoopEnd(0.05)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-rose-400 hover:text-white"
                      >
                        +0.05
                      </button>
                      <button
                        type="button"
                        onClick={() => nudgeLoopEnd(0.5)}
                        className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-rose-400 hover:text-white"
                      >
                        +0.5
                      </button>
                    </div>
                  </div>
                </div>

                {/* volume */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label
                    htmlFor="dev-track-volume"
                    className="font-mono text-[11px] font-semibold text-slate-300"
                  >
                    volume (0–1)
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => nudgeVolume(-0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-amber-400 hover:text-white"
                    >
                      -0.05
                    </button>
                    <input
                      id="dev-track-volume"
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      value={volumeStr}
                      onChange={(e) => setVolumeStr(e.target.value)}
                      className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right font-mono text-[11px] tabular-nums text-white focus:border-amber-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => nudgeVolume(0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-amber-400 hover:text-white"
                    >
                      +0.05
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/60 p-2.5">
                {/* startSec */}
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="dev-stinger-start"
                    className="font-mono text-[11px] font-semibold text-cyan-300"
                  >
                    startSec (s)
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => nudgeStartSec(-0.5)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      -0.5
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeStartSec(-0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      -0.05
                    </button>
                    <input
                      id="dev-stinger-start"
                      type="number"
                      step="0.01"
                      min="0"
                      value={startSecStr}
                      onChange={(e) => setStartSecStr(e.target.value)}
                      className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right font-mono text-[11px] tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => nudgeStartSec(0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      +0.05
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeStartSec(0.5)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      +0.5
                    </button>
                  </div>
                </div>

                {/* durationSec */}
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="dev-stinger-dur"
                    className="font-mono text-[11px] font-semibold text-cyan-200"
                  >
                    durationSec
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => nudgeSliceDur(-0.5)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      -0.5
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeSliceDur(-0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      -0.05
                    </button>
                    <input
                      id="dev-stinger-dur"
                      type="number"
                      step="0.01"
                      min="0.05"
                      value={sliceDurStr}
                      onChange={(e) => setSliceDurStr(e.target.value)}
                      className="w-20 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right font-mono text-[11px] tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => nudgeSliceDur(0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      +0.05
                    </button>
                    <button
                      type="button"
                      onClick={() => nudgeSliceDur(0.5)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      +0.5
                    </button>
                  </div>
                </div>

                {/* volume + enabled */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <label className="inline-flex items-center gap-1.5 font-mono text-[11px] text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={stingerEnabled}
                      onChange={(e) => setStingerEnabled(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-slate-600 bg-slate-950 accent-cyan-400"
                    />
                    <span>enabled</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <span className="font-mono text-[10px] text-slate-400">vol</span>
                    <button
                      type="button"
                      onClick={() => nudgeVolume(-0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      -0.05
                    </button>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="1"
                      aria-label="Stinger volume"
                      value={volumeStr}
                      onChange={(e) => setVolumeStr(e.target.value)}
                      className="w-16 rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 text-right font-mono text-[11px] tabular-nums text-white focus:border-cyan-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => nudgeVolume(0.05)}
                      className="rounded border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400 hover:text-white"
                    >
                      +0.05
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Primary Actions: Preview Seam + Apply Live */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handlePreviewSeam}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-amber-400/60 bg-amber-500/15 px-2.5 py-2 font-mono text-[11px] font-bold text-amber-200 transition-colors hover:border-amber-300 hover:bg-amber-500/25"
              >
                <SkipForward className="h-3.5 w-3.5 shrink-0" />
                <span>{kind === 'bgm' ? 'Preview Seam (-4s)' : 'Preview End (-4s)'}</span>
              </button>

              <button
                type="button"
                onClick={handleApplyLive}
                className={`inline-flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 font-mono text-[11px] font-bold transition-colors ${
                  appliedFlash
                    ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                    : 'border-cyan-400/60 bg-cyan-500/15 text-cyan-200 hover:border-cyan-300 hover:bg-cyan-500/25'
                }`}
              >
                {appliedFlash ? (
                  <>
                    <Check className="h-3.5 w-3.5 shrink-0" />
                    <span>Applied!</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                    <span>Apply Live</span>
                  </>
                )}
              </button>
            </div>

            {/* Footer Actions: Reset + Copy Manifest JSON */}
            <div className="flex items-center justify-between gap-2 border-t border-slate-800/90 pt-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={!isCurrentModified}
                  onClick={handleResetCurrent}
                  title="Reset current track/sprite to manifest defaults"
                  className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10px] font-semibold text-slate-300 hover:border-slate-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </button>
                {overrideCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetAll}
                    title="Clear all saved draft timings from localStorage"
                    className="rounded border border-rose-500/40 bg-rose-950/35 px-2 py-1 font-mono text-[10px] font-semibold text-rose-300 hover:border-rose-400 hover:text-rose-200"
                  >
                    Reset All
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => void handleCopyJson()}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 font-mono text-[11px] font-bold transition-colors ${
                  copyStatus === 'copied'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : copyStatus === 'failed'
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-slate-600 bg-slate-800/90 text-slate-100 hover:border-amber-400/70 hover:text-amber-200'
                }`}
              >
                {copyStatus === 'copied' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied JSON!</span>
                  </>
                ) : copyStatus === 'failed' ? (
                  <span>Copy Failed</span>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Manifest JSON</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
