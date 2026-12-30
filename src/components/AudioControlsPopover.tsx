import { Music, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { audioEngine } from '../utils/audio';

export interface AudioControlsPopoverProps {
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
  musicMuted: boolean;
  onMusicVolumeChange: (volume: number) => void;
  onSfxVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  onToggleMusicMute: () => void;
  variant?: 'icon' | 'menu' | 'menu-compact';
  stopParentPropagation?: boolean;
}

export function AudioControlsPopover({
  musicVolume,
  sfxVolume,
  muted,
  musicMuted,
  onMusicVolumeChange,
  onSfxVolumeChange,
  onToggleMute,
  onToggleMusicMute,
  variant = 'icon',
  stopParentPropagation = false,
}: AudioControlsPopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown, true);
    };
  }, [open]);

  const effectiveMusicPct = muted || musicMuted ? 0 : Math.round(musicVolume * 100);
  const effectiveSfxPct = muted ? 0 : Math.round(sfxVolume * 100);
  const isAllSilent = muted || (effectiveMusicPct === 0 && effectiveSfxPct === 0);

  const stopIfNeeded = (e: React.SyntheticEvent) => {
    if (stopParentPropagation) {
      e.stopPropagation();
    }
  };

  return (
    <div
      ref={containerRef}
      data-audio-controls="true"
      onClick={stopIfNeeded}
      onKeyDown={stopIfNeeded}
      className="relative inline-flex"
    >
      {variant === 'icon' ? (
        <button
          type="button"
          data-audio-controls="true"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Audio settings"
          title={isAllSilent ? 'Audio Muted — Open Audio Settings' : 'Audio Settings'}
          onClick={() => {
            audioEngine.unlock();
            audioEngine.playClick();
            setOpen((prev) => !prev);
          }}
          className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
            open
              ? 'border-amber-400/70 bg-amber-950/45 text-amber-200'
              : isAllSilent
                ? 'border-slate-700 bg-slate-900 text-rose-400 hover:border-slate-500'
                : 'border-slate-700 bg-slate-900 text-amber-300 hover:border-amber-400/60 hover:text-amber-200'
          }`}
        >
          {isAllSilent ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      ) : (
        <button
          type="button"
          data-audio-controls="true"
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Open audio settings"
          onClick={() => {
            audioEngine.unlock();
            audioEngine.playClick();
            setOpen((prev) => !prev);
          }}
          className={`inline-flex items-center gap-2 rounded-md border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 ${
            variant === 'menu-compact' ? 'min-h-[38px] px-3 py-1.5' : 'min-h-[42px] px-3.5 py-2'
          } ${
            open
              ? 'border-amber-400 bg-slate-900 text-amber-200'
              : isAllSilent
                ? 'border-slate-700/90 bg-slate-900/85 text-slate-400 hover:border-slate-500 hover:text-slate-200'
                : 'border-amber-400/50 bg-slate-900/85 text-amber-300 hover:border-amber-300 hover:bg-slate-900'
          }`}
        >
          {isAllSilent ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5" />}
          <span>Audio</span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Audio volume controls"
          className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-slate-700/85 bg-slate-950/95 p-3.5 text-left shadow-[0_18px_48px_rgba(0,0,0,0.8)] backdrop-blur-md"
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-800/90 pb-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              <SlidersHorizontal className="h-3.5 w-3.5 text-amber-400" />
              <span>Audio Mix</span>
            </div>

            <button
              type="button"
              aria-pressed={muted}
              onClick={onToggleMute}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md border px-2.5 py-1 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                muted
                  ? 'border-rose-500/50 bg-rose-950/45 text-rose-300 hover:border-rose-400'
                  : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500 hover:text-white'
              }`}
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-emerald-400" />}
              <span>{muted ? 'Muted' : 'Mute'}</span>
            </button>
          </div>

          <div className="mt-3 space-y-3.5">
            {/* Music Volume */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  aria-pressed={!musicMuted && !muted}
                  aria-label={musicMuted ? 'Unmute music' : 'Mute music'}
                  onClick={() => {
                    audioEngine.playClick();
                    onToggleMusicMute();
                  }}
                  className={`inline-flex items-center gap-1.5 rounded text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    musicMuted || muted
                      ? 'text-slate-500 hover:text-slate-300'
                      : 'text-amber-300 hover:text-amber-200'
                  }`}
                >
                  <Music className="h-3.5 w-3.5" />
                  <span>Music</span>
                </button>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-300">
                  {effectiveMusicPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={effectiveMusicPct}
                aria-label="Music volume"
                onChange={(e) => onMusicVolumeChange(Number(e.target.value) / 100)}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            {/* SFX Volume */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                    muted ? 'text-slate-500' : 'text-cyan-300'
                  }`}
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  <span>SFX & Voices</span>
                </span>
                <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-300">
                  {effectiveSfxPct}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={effectiveSfxPct}
                aria-label="Sound effects volume"
                onChange={(e) => onSfxVolumeChange(Number(e.target.value) / 100)}
                onPointerUp={() => {
                  if (!muted && sfxVolume > 0) {
                    audioEngine.playClick();
                  }
                }}
                className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
