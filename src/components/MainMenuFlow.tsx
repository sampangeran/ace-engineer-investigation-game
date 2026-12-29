import { AlertTriangle, ArrowLeft, ChevronRight, Lock, Music, RotateCcw, VolumeX, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ASSETS } from '../data/assets';
import { CAMPAIGN_CASES, CHARACTERS } from '../data/cast';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, GameScreen, SavedProgress } from '../types/game';
import { audioEngine } from '../utils/audio';
import { isCaseUnlocked, loadCampaignRanks, loadSavedProgress } from '../utils/storage';
import { AnimeTitleLogoStage } from './AnimeTitleLogoStage';

interface MainMenuFlowProps {
  screen: 'MENU_PRESS_ANY_KEY' | 'MENU_CASE_SELECT' | 'MENU_START_MODE';
  selectedCaseId: CaseId;
  musicMuted: boolean;
  onToggleMusic: () => void;
  onSelectCase: (caseId: CaseId) => void;
  onNavigate: (next: GameScreen) => void;
  onContinueCase: (caseId: CaseId) => void;
  onStartNewCase: (caseId: CaseId) => void;
}

function formatSavedPhase(save: SavedProgress): string {
  const caseDef = getCaseDefinition(save.caseId ?? 'case-01');
  switch (save.screen) {
    case 'STORY_PROLOGUE':
      return 'Prologue';
    case 'INVESTIGATION': {
      const zoneName =
        caseDef.zones.find((z) => z.id === save.activeZone)?.shortName ??
        save.activeZone.replace(/_/g, ' ');
      return `Investigation · ${zoneName}`;
    }
    case 'MID_DIALOGUE':
      return 'Courthouse Corridor';
    case 'HEARING_LOBBY':
      return caseDef.hasThreeHearings
        ? save.investigationPhase === 3
          ? 'Session 3'
          : save.investigationPhase === 2
            ? 'Session 2'
            : 'Session 1'
        : caseDef.hasTwoHearings
          ? save.investigationPhase === 2
            ? 'Reconvened Hearing'
            : 'CSB Safety Hearing'
          : 'CSB Safety Hearing Room';
    case 'CROSS_EXAMINATION':
    case 'HEARING_INTERMISSION': {
      return `Hearing · Testimony ${save.currentHearingIndex + 1}`;
    }
    case 'EPILOGUE_VERDICT':
      return save.showEpilogueSummary === false
        ? 'Final Verdict'
        : 'Case Cleared';
    case 'GAME_OVER':
      return `Hearing · Retry Ready`;
    default:
      return 'In Progress';
  }
}

function formatSavedCheckpoint(save: SavedProgress): string | null {
  if (save.activeDialogue && save.activeDialogue.queue.length > 0) {
    const idx = Math.min(
      Math.max(0, save.activeDialogue.index),
      save.activeDialogue.queue.length - 1
    );
    const line = save.activeDialogue.queue[idx];
    const speakerName = line.speakerNameOverride ?? CHARACTERS[line.speakerId]?.name ?? 'Dialogue';
    return `Resume: ${speakerName}`;
  }
  if (save.screen === 'CROSS_EXAMINATION') {
    if (save.pendingFollowUp) return 'Resume at Board Verification';
    if (save.hearingPhase === 'testimony_pass') return 'Resume Witness Testimony';
    if (typeof save.statementIndex === 'number') {
      return `Resume Cross-Examination`;
    }
  }
  return null;
}

export function MainMenuFlow({
  screen,
  selectedCaseId,
  musicMuted,
  onToggleMusic,
  onSelectCase,
  onNavigate,
  onContinueCase,
  onStartNewCase,
}: MainMenuFlowProps) {
  const [lockedNotice, setLockedNotice] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [logoLoadFailed, setLogoLoadFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
  const [introPhase, setIntroPhase] = useState<'playing' | 'settled'>(() =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'settled'
      : 'playing'
  );
  const introTimersRef = useRef<number[]>([]);

  const clearIntroTimers = useCallback(() => {
    introTimersRef.current.forEach((id) => window.clearTimeout(id));
    introTimersRef.current = [];
  }, []);

  // Track prefers-reduced-motion dynamically
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => {
      setReducedMotion(event.matches);
      if (event.matches) {
        clearIntroTimers();
        setIntroPhase('settled');
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [clearIntroTimers]);

  // Attempt starting main menu music right when the Welcome screen mounts
  useEffect(() => {
    if (screen === 'MENU_PRESS_ANY_KEY' && !musicMuted) {
      audioEngine.attemptAutoplay();
    }
  }, [screen, musicMuted]);

  // Play 3-layer anime title intro choreography & layer-synced procedural SFX (~2.2s)
  useEffect(() => {
    clearIntroTimers();
    if (screen !== 'MENU_PRESS_ANY_KEY') return;

    if (reducedMotion) {
      setIntroPhase('settled');
      return;
    }

    setIntroPhase('playing');
    introTimersRef.current = [
      window.setTimeout(() => audioEngine.playTitleCrestBloom(), 50),
      window.setTimeout(() => audioEngine.playTitleLogoSlash(), 560),
      window.setTimeout(() => audioEngine.playTitleLogoSlam(), 780),
      window.setTimeout(() => audioEngine.playTitleRibbonUnfurl(), 1140),
      window.setTimeout(() => audioEngine.playTitleLogoGleam(false), 1580),
      window.setTimeout(() => {
        introTimersRef.current = [];
        setIntroPhase('settled');
      }, 2220),
    ];

    return () => clearIntroTimers();
  }, [screen, reducedMotion, clearIntroTimers]);

  // Unified title interaction: first tap/key skips to settled logo, next advances to Case Select
  const handleTitleAdvance = useCallback(() => {
    if (introPhase === 'playing') {
      clearIntroTimers();
      audioEngine.unlock();
      audioEngine.playTitleLogoGleam(true);
      setIntroPhase('settled');
      return;
    }
    audioEngine.unlock();
    audioEngine.playMenuConfirm();
    onNavigate('MENU_CASE_SELECT');
  }, [introPhase, clearIntroTimers, onNavigate]);

  // Screen 1: Listen for ANY key press to skip intro or advance (unless focused on the Music toggle button)
  useEffect(() => {
    if (screen !== 'MENU_PRESS_ANY_KEY') return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.key === 'Tab') return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button[data-menu-audio-toggle="true"]')) return;
      e.preventDefault();
      handleTitleAdvance();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [screen, handleTitleAdvance]);

  // Screen 3: Allow Escape key to close the Start Fresh confirmation dialog
  useEffect(() => {
    if (screen !== 'MENU_START_MODE' || !confirmReset) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        audioEngine.playClick();
        setConfirmReset(false);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [screen, confirmReset]);

  const renderMusicToggle = (stopParent = false, compact = false) => (
    <button
      type="button"
      data-menu-audio-toggle="true"
      aria-pressed={!musicMuted}
      aria-label={musicMuted ? 'Turn menu music on' : 'Turn menu music off'}
      onClick={(e) => {
        if (stopParent) e.stopPropagation();
        onToggleMusic();
      }}
      onKeyDown={(e) => {
        if (stopParent && (e.key === 'Enter' || e.key === ' ')) {
          e.stopPropagation();
        }
      }}
      className={`inline-flex items-center gap-2 rounded-md border text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 whitespace-nowrap shrink-0 ${
        compact ? 'min-h-[38px] px-3 py-1.5' : 'min-h-[42px] px-3.5 py-2'
      } ${
        musicMuted
          ? 'border-slate-700/90 bg-slate-900/85 text-slate-400 hover:border-slate-500 hover:text-slate-200'
          : 'border-amber-400/50 bg-slate-900/85 text-amber-300 hover:border-amber-300 hover:bg-slate-900'
      }`}
    >
      {musicMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Music className="h-3.5 w-3.5" />}
      <span>{musicMuted ? 'Music Off' : 'Music On'}</span>
    </button>
  );

  const campaignRanks = loadCampaignRanks();
  const selectedSave = loadSavedProgress(selectedCaseId);
  const hasResumableSave =
    selectedSave !== null &&
    selectedSave.screen !== 'MENU_PRESS_ANY_KEY' &&
    selectedSave.screen !== 'MENU_CASE_SELECT' &&
    selectedSave.screen !== 'MENU_START_MODE';

  // SCREEN 1: PRESS ANY KEY / TAP TO CONTINUE
  if (screen === 'MENU_PRESS_ANY_KEY') {
    const isIntroPlaying = introPhase === 'playing' && !reducedMotion;

    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleTitleAdvance}
        className={`relative flex min-h-screen w-full cursor-pointer flex-col items-center justify-between overflow-hidden bg-[#0A0F1D] px-5 py-10 sm:px-6 sm:py-12 text-center select-none ${
          isIntroPlaying ? 'animate-title-stage-jolt' : ''
        }`}
      >
        {/* Dramatic Courtroom Backdrop */}
        <img
          src={ASSETS.courtroomBg}
          alt="Chemical Safety Board Safety Hearing Room"
          referrerPolicy="no-referrer"
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 ${
            isIntroPlaying ? 'animate-title-bg-settle' : ''
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0F1D]/85 via-[#0A0F1D]/55 to-[#0A0F1D]/95" />

        {/* Full-Stage White-Gold Impact Flash synced to logo slam */}
        {isIntroPlaying && (
          <div
            aria-hidden="true"
            className="animate-title-impact-flash pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(255,251,235,0.92)_0%,rgba(251,191,36,0.34)_45%,transparent_78%)]"
          />
        )}

        {/* Subtle Top-Right Menu Music Control (does not advance or skip Welcome screen) */}
        <div className="absolute right-4 top-4 z-30 sm:right-6 sm:top-6">
          {renderMusicToggle(true)}
        </div>

        {/* Subtle Top Header Label */}
        <div
          className={`relative z-10 pt-10 sm:pt-0 text-[11px] sm:text-xs font-medium tracking-[0.22em] text-amber-300/90 ${
            isIntroPlaying ? 'animate-title-chrome-reveal' : ''
          }`}
        >
          CHEMICAL SAFETY BOARD · COURTROOM MYSTERY
        </div>

        {/* Center Animated Anime Logo Stage */}
        <AnimeTitleLogoStage
          introPhase={introPhase}
          reducedMotion={reducedMotion}
          logoLoadFailed={logoLoadFailed}
          onLogoError={() => setLogoLoadFailed(true)}
        />

        {/* Classic Ace Attorney Press Any Key Prompt */}
        <div
          className={`relative z-10 flex flex-col items-center ${
            isIntroPlaying ? 'animate-title-chrome-reveal' : ''
          }`}
        >
          <div className="animate-press-pulse rounded-md border border-amber-400/60 bg-slate-950/80 px-6 py-3 sm:px-8 sm:py-3.5 font-display text-sm sm:text-lg font-bold tracking-wider text-amber-300 shadow-[0_0_24px_rgba(245,158,11,0.25)]">
            PRESS ANY KEY OR TAP TO START
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 2: CASE SELECTION (CAMPAIGN)
  if (screen === 'MENU_CASE_SELECT') {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-[#0A0F1D] px-4 py-8 sm:px-6 sm:py-10">
        <img
          src={ASSETS.courtroomBg}
          alt="Courtroom background"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0F1D]/90 via-[#0A0F1D]/80 to-[#0A0F1D]" />

        <div className="relative z-10 mx-auto max-w-6xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-5">
            <div>
              <p className="font-mono text-xs text-amber-400">CASE ARCHIVE</p>
              <h1 className="mt-1 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
                Case Selection
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              {renderMusicToggle(false)}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  onNavigate('MENU_PRESS_ANY_KEY');
                }}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-md border border-slate-700 bg-slate-900/90 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="h-4 w-4" />
                Title
              </button>
            </div>
          </div>

          {lockedNotice && (
            <div className="mt-5 flex items-center justify-between rounded-md border border-amber-500/40 bg-amber-950/40 px-4 py-3 text-sm text-amber-200">
              <span>{lockedNotice}</span>
              <button
                type="button"
                onClick={() => setLockedNotice(null)}
                className="ml-4 text-xs font-semibold text-amber-300 hover:underline whitespace-nowrap shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Campaign Grid */}
          <div className="mt-6 sm:mt-8 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
            {CAMPAIGN_CASES.map((episode) => {
              const isReleased = episode.status === 'playable';
              const isUnlocked = isReleased && isCaseUnlocked(episode.id as CaseId);
              const caseRank =
                episode.id === 'case-01' ||
                episode.id === 'case-02' ||
                episode.id === 'case-03' ||
                episode.id === 'case-04'
                  ? campaignRanks[episode.id]
                  : undefined;

              return (
                <button
                  key={episode.id}
                  type="button"
                  onClick={() => {
                    audioEngine.unlock();
                    if (
                      isUnlocked &&
                      (episode.id === 'case-01' ||
                        episode.id === 'case-02' ||
                        episode.id === 'case-03' ||
                        episode.id === 'case-04')
                    ) {
                      audioEngine.playMenuConfirm();
                      setLockedNotice(null);
                      setConfirmReset(false);
                      onSelectCase(episode.id);
                      onNavigate('MENU_START_MODE');
                    } else if (isReleased && !isUnlocked) {
                      audioEngine.playClick();
                      const reqCase = CAMPAIGN_CASES.find(
                        (c) => c.id === episode.requiresCaseCleared
                      );
                      const reqLabel = reqCase
                        ? `${reqCase.episodeNumber}: ${reqCase.title}`
                        : 'the previous case';
                      setLockedNotice(
                        `Clear ${reqLabel} to unlock ${episode.episodeNumber}: "${episode.title}".`
                      );
                    } else {
                      audioEngine.playClick();
                      setLockedNotice(
                        `${episode.episodeNumber}: "${episode.title}" is sealed — Coming Soon.`
                      );
                    }
                  }}
                  className={`group relative flex flex-col justify-between rounded-xl border p-5 sm:p-6 text-left transition-all ${
                    isUnlocked
                      ? 'border-amber-400/60 bg-slate-900/90 shadow-[0_14px_40px_rgba(0,0,0,0.5)] hover:-translate-y-0.5 hover:border-amber-300 hover:bg-slate-900'
                      : 'border-slate-800 bg-slate-950/75 opacity-80 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-semibold text-amber-400">
                        {episode.episodeNumber} · {episode.incidentDate}
                      </span>
                      {isUnlocked ? (
                        <span className="font-mono text-xs font-semibold text-emerald-400">
                          {caseRank ? `CLEARED · RANK ${caseRank}` : 'PLAYABLE'}
                        </span>
                      ) : isReleased ? (
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-300/80">
                          <Lock className="h-3.5 w-3.5" />
                          LOCKED
                        </span>
                      ) : (
                        <span className="font-mono text-xs text-slate-400">
                          COMING SOON
                        </span>
                      )}
                    </div>

                    <h2
                      className={`mt-2 font-display text-xl sm:text-2xl font-bold tracking-tight ${
                        isUnlocked ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {episode.title}
                    </h2>
                    <p className="mt-1 text-xs sm:text-sm font-medium text-slate-400">
                      {episode.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-800/90 pt-3.5">
                    <span className="text-xs text-slate-400">{episode.facility}</span>
                    {isUnlocked ? (
                      <span className="inline-flex items-center gap-1 font-display text-sm font-bold text-amber-300 group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0">
                        Open Case
                        <ChevronRight className="h-4 w-4" />
                      </span>
                    ) : isReleased ? (
                      <span className="font-mono text-[11px] text-slate-400">
                        {(() => {
                          const reqCase = CAMPAIGN_CASES.find(
                            (c) => c.id === episode.requiresCaseCleared
                          );
                          return reqCase
                            ? `Clear ${reqCase.episodeNumber} to unlock`
                            : 'Clear previous case to unlock';
                        })()}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-slate-500">SEALED</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-5 sm:mt-6 flex items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-slate-950/70 px-5 py-4 text-center">
            <p className="font-display text-sm sm:text-base font-bold tracking-wide text-slate-200">
              More Cases Coming Soon
            </p>
          </div>
        </div>
      </div>
    );
  }

  // SCREEN 3: CONTINUE VS START FROM BEGINNING
  const selectedCaseDef = getCaseDefinition(selectedCaseId);
  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0A0F1D] px-4 py-8 sm:px-6 sm:py-10">
      <img
        src={selectedCaseDef.prologueBackdrop}
        alt={selectedCaseDef.facility}
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0F1D]/85 via-[#0A0F1D]/80 to-[#0A0F1D]/95" />

      <div className="relative z-10 w-full max-w-2xl rounded-xl border border-amber-500/40 bg-slate-950/95 p-5 shadow-[0_24px_64px_rgba(0,0,0,0.75)] sm:p-8">
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <span className="font-mono text-xs font-semibold text-amber-400">
            {selectedCaseDef.episodeNumber} · {selectedCaseDef.facility}
          </span>
          <div className="flex items-center gap-3">
            {renderMusicToggle(false, true)}
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setConfirmReset(false);
                onNavigate('MENU_CASE_SELECT');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Cases
            </button>
          </div>
        </div>

        <h1 className="mt-5 font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
          {selectedCaseDef.title}
        </h1>
        <p className="mt-1 text-xs sm:text-sm font-medium text-slate-400">
          {selectedCaseDef.subtitle}
        </p>

        {/* Selection Buttons: Continue vs Start from Beginning */}
        <div className="mt-6 sm:mt-7 grid grid-cols-1 gap-3.5 sm:gap-4 sm:grid-cols-2">
          {/* CONTINUE OPTION */}
          <button
            type="button"
            disabled={!hasResumableSave}
            onClick={() => {
              audioEngine.unlock();
              audioEngine.playMenuConfirm();
              onContinueCase(selectedCaseId);
            }}
            className={`flex min-h-[120px] flex-col justify-between rounded-lg border p-4 sm:p-5 text-left transition-all ${
              hasResumableSave
                ? 'border-amber-400 bg-amber-500/15 hover:bg-amber-500/25 text-white'
                : 'cursor-not-allowed border-slate-800 bg-slate-900/50 text-slate-500'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold">Continue</span>
            </div>
            {hasResumableSave && selectedSave ? (
              <div className="mt-3 space-y-1 text-xs text-slate-300">
                <p className="font-medium text-amber-200">{formatSavedPhase(selectedSave)}</p>
                {formatSavedCheckpoint(selectedSave) && (
                  <p className="text-[11px] text-slate-200/90">
                    {formatSavedCheckpoint(selectedSave)}
                  </p>
                )}
                <p className="font-mono tabular-nums text-slate-400">
                  Credibility: {selectedSave.credibility}/5
                </p>
              </div>
            ) : (
              <p className="mt-3 text-xs text-slate-500">
                No saved progress yet.
              </p>
            )}
          </button>

          {/* START FROM BEGINNING OPTION */}
          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              if (hasResumableSave) {
                audioEngine.playClick();
                setConfirmReset(true);
              } else {
                audioEngine.playMenuConfirm();
                onStartNewCase(selectedCaseId);
              }
            }}
            className="flex min-h-[120px] flex-col justify-between rounded-lg border border-slate-700 bg-slate-900/90 p-4 sm:p-5 text-left text-white transition-all hover:border-sky-400 hover:bg-slate-800/90"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-lg font-bold">New Case</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              {hasResumableSave
                ? 'Start from the opening scene and overwrite your saved progress.'
                : 'Start from the opening scene.'}
            </p>
          </button>
        </div>
      </div>

      {/* Start Fresh Overwrite Confirmation Dialog */}
      {confirmReset && hasResumableSave && selectedSave && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-start-fresh-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => {
            audioEngine.playClick();
            setConfirmReset(false);
          }}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-lg border border-amber-500/40 bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/90 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <RotateCcw className="h-4 w-4 text-amber-400" />
                <h2
                  id="confirm-start-fresh-title"
                  className="font-display text-base font-bold tracking-tight text-slate-100"
                >
                  Start Fresh?
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close confirmation dialog"
                onClick={() => {
                  audioEngine.playClick();
                  setConfirmReset(false);
                }}
                className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-700/80 bg-slate-900 text-slate-400 transition hover:border-slate-500 hover:text-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4 px-5 py-5">
              <p className="text-sm leading-relaxed text-slate-300">
                Start{' '}
                <span className="font-semibold text-white">
                  {selectedCaseDef.episodeNumber}: {selectedCaseDef.title}
                </span>{' '}
                from the beginning?
              </p>

              <div className="flex items-start gap-3 rounded-md border border-amber-500/35 bg-amber-950/35 px-3.5 py-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <div className="space-y-1">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-wider text-amber-300">
                    Saved Progress Will Be Overwritten
                  </p>
                  <p className="text-xs leading-relaxed text-amber-100/85">
                    Current checkpoint: {formatSavedPhase(selectedSave)}
                    {formatSavedCheckpoint(selectedSave)
                      ? ` (${formatSavedCheckpoint(selectedSave)})`
                      : ''}{' '}
                    · Credibility {selectedSave.credibility}/5.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-slate-800 bg-slate-900/60 px-5 py-3.5">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setConfirmReset(false);
                }}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.unlock();
                  audioEngine.playMenuConfirm();
                  setConfirmReset(false);
                  onStartNewCase(selectedCaseId);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md bg-rose-600 px-4 py-2 font-display text-sm font-bold text-white transition hover:bg-rose-500 whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-4 w-4" />
                Start Fresh
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
