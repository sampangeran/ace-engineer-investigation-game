import { Home, Music, Volume2, VolumeX } from 'lucide-react';
import type { PenaltyFxState } from '../hooks/useCourtroomFx';
import { AnimeEmblem } from './AnimeEmblem';

interface TopNavBarProps {
  phaseLabel: string;
  credibility: number;
  penaltyFx: PenaltyFxState | null;
  musicMuted: boolean;
  muted: boolean;
  onOpenCaseFile: () => void;
  onOpenForensicLab: () => void;
  onOpenMayaHints: () => void;
  onToggleMusic: () => void;
  onToggleMute: () => void;
  onRequestHome: () => void;
}

export function TopNavBar({
  phaseLabel,
  credibility,
  penaltyFx,
  musicMuted,
  muted,
  onOpenCaseFile,
  onOpenForensicLab,
  onOpenMayaHints,
  onToggleMusic,
  onToggleMute,
  onRequestHome,
}: TopNavBarProps) {
  return (
    <header className="sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1.5 border-b border-slate-800/90 bg-[#070B12]/95 px-2.5 py-2 backdrop-blur-md sm:px-6 sm:py-2.5">
      {/* Zone 1: Brand + Phase Context */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2 shrink-0">
          <AnimeEmblem variant="logo" size="sm" />
          <span className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
            Alex Chen: <span className="text-amber-400">Ace Engineer</span>
          </span>
        </div>
        <span className="hidden text-slate-700 lg:inline" aria-hidden="true">
          |
        </span>
        <span className="hidden font-mono text-xs text-slate-300 lg:inline whitespace-nowrap">
          {phaseLabel}
        </span>
      </div>

      {/* Zone 2: Credibility Meter */}
      <div
        key={penaltyFx ? `cred-hit-${penaltyFx.pulseId}` : 'cred-idle'}
        className={`flex items-center gap-1.5 sm:gap-2 rounded-lg px-2 py-1 transition-colors ${
          penaltyFx
            ? 'animate-credibility-bar bg-rose-950/75 ring-1 ring-rose-500/80'
            : ''
        }`}
      >
        <span className="hidden font-mono text-[11px] text-slate-400 xl:inline">CREDIBILITY</span>
        <div className="flex items-center gap-1" aria-label={`Credibility ${credibility} of 5`}>
          {Array.from({ length: 5 }).map((_, idx) => {
            const isJustLost = penaltyFx?.lostIndex === idx;
            return (
              <div key={idx} className="relative flex items-center justify-center">
                {isJustLost && (
                  <>
                    <span
                      aria-hidden="true"
                      className="animate-credibility-ring pointer-events-none absolute inset-0 rounded-full border-2 border-rose-400"
                    />
                    <span
                      aria-hidden="true"
                      className="animate-credibility-minus pointer-events-none absolute -top-2 left-1/2 z-20 font-mono text-xs font-extrabold text-rose-400 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
                    >
                      -1
                    </span>
                  </>
                )}
                <div className={isJustLost ? 'animate-credibility-break' : undefined}>
                  <AnimeEmblem
                    variant="credibility"
                    size="xs"
                    dimmed={idx >= credibility && !isJustLost}
                    alt={idx < credibility ? 'Active credibility badge' : 'Lost credibility badge'}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <span
          className={`hidden font-mono text-xs font-bold tabular-nums sm:inline ${
            penaltyFx ? 'text-rose-400' : 'text-amber-300'
          }`}
        >
          {credibility}/5
        </span>
      </div>

      {/* Zone 3: Unified Top Navigation Bar */}
      <nav aria-label="Case navigation" className="flex items-center gap-1 sm:gap-2">
        <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/90 p-0.5 sm:p-1">
          <button
            type="button"
            onClick={onOpenCaseFile}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap shrink-0"
          >
            <AnimeEmblem variant="casefile" size="xs" />
            <span className="hidden sm:inline">Case File</span>
            <span className="sm:hidden">File</span>
          </button>

          <button
            type="button"
            onClick={onOpenForensicLab}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md bg-cyan-950/50 px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-cyan-200 transition-colors hover:bg-cyan-900/60 hover:text-white whitespace-nowrap shrink-0"
          >
            <AnimeEmblem variant="lab" size="xs" />
            <span className="hidden sm:inline">Forensic Lab</span>
            <span className="sm:hidden">Lab</span>
          </button>

          <button
            type="button"
            onClick={onOpenMayaHints}
            className="inline-flex min-h-[36px] items-center justify-center rounded-md bg-sky-950/45 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-sky-200 transition-colors hover:bg-sky-900/55 hover:text-white whitespace-nowrap shrink-0"
          >
            <span className="hidden sm:inline">Ask Maya</span>
            <span className="sm:hidden">Maya</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMusic}
          className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border px-2 py-1.5 text-xs font-semibold transition-colors ${
            musicMuted || muted
              ? 'border-slate-800 bg-slate-950 text-slate-500 hover:border-slate-600'
              : 'border-amber-500/45 bg-amber-950/30 text-amber-300 hover:border-amber-400'
          }`}
          aria-label={musicMuted ? 'Turn music on' : 'Turn music off'}
          title={musicMuted ? 'Music Off' : 'Music On'}
        >
          <Music className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white"
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          title={muted ? 'Audio Muted' : 'Audio On'}
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-rose-400" />
          ) : (
            <Volume2 className="h-4 w-4 text-emerald-400" />
          )}
        </button>

        <button
          type="button"
          onClick={onRequestHome}
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-slate-500 hover:text-white"
          aria-label="Return to Case Selection Menu"
          title="Home"
        >
          <Home className="h-4 w-4" />
        </button>
      </nav>
    </header>
  );
}
