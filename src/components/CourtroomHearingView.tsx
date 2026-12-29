import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { CHARACTERS } from '../data/cast';
import type {
  CharacterMood,
  CrossExaminationChallenge,
  DialogueLine,
  FollowUpStep,
  HearingSubPhase,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { CharacterPortrait } from './CharacterPortrait';
import { DialogueBox } from './DialogueBox';

interface CourtroomHearingViewProps {
  hearing: CrossExaminationChallenge;
  hearingPhase: HearingSubPhase;
  unlockedStatementIds: string[];
  statementIndex: number;
  onChangeStatementIndex: (nextIdx: number) => void;
  onFinishTestimonyPass: () => void;
  activeDialogue: DialogueLine[] | null;
  dialogueIndex: number;
  onAdvanceDialogue: () => void;
  onPressStatement: () => void;
  onOpenPresentModal: () => void;
  activeFollowUpStep: FollowUpStep | null;
  onLaunchFollowUp: () => void;
  witnessMoodOverride: CharacterMood | null;
  pressedStatementIds?: string[];
  suppressKeyboard?: boolean;
  typingPaused?: boolean;
  isTransitioning?: boolean;
}

export function CourtroomHearingView({
  hearing,
  hearingPhase,
  unlockedStatementIds,
  statementIndex,
  onChangeStatementIndex,
  onFinishTestimonyPass,
  activeDialogue,
  dialogueIndex,
  onAdvanceDialogue,
  onPressStatement,
  onOpenPresentModal,
  activeFollowUpStep,
  onLaunchFollowUp,
  witnessMoodOverride,
  pressedStatementIds = [],
  suppressKeyboard = false,
  typingPaused = false,
  isTransitioning = false,
}: CourtroomHearingViewProps) {
  const visibleStatements = hearing.statements.filter(
    (s) => !s.unlockedByPressStatementId || unlockedStatementIds.includes(s.id)
  );
  const safeIdx = Math.min(statementIndex, Math.max(0, visibleStatements.length - 1));
  const currentStatement = visibleStatements[safeIdx];
  const currentLine = activeDialogue ? activeDialogue[dialogueIndex] : null;
  const isTestimonyPass = hearingPhase === 'testimony_pass';

  const activeSpeaker = currentLine ? currentLine.speakerId : hearing.witnessId;

  const derivedTestimonyMood: CharacterMood = activeFollowUpStep
    ? 'sweating'
    : currentStatement.unlockedByPressStatementId
      ? 'sweating'
      : hearing.witnessId === 'rostova' && hearing.hearingIndex <= 3
        ? 'confident'
        : hearing.witnessId === 'rostova' && hearing.hearingIndex >= 4
          ? 'sweating'
          : hearing.witnessId === 'vance' && hearing.hearingIndex === 0 && safeIdx === 2
            ? 'confident'
            : hearing.witnessId === 'vance' && hearing.hearingIndex >= 1
              ? 'sweating'
              : hearing.witnessId === 'hale' && hearing.hearingIndex >= 6
                ? 'sweating'
                : hearing.witnessId === 'hale'
                  ? 'confident'
                  : (hearing.witnessId === 'kovacs' || hearing.witnessId === 'shaw') && safeIdx >= 2
                    ? 'sweating'
                    : hearing.witnessId === 'mercer' && hearing.hearingIndex >= 6
                      ? 'sweating'
                      : hearing.witnessId === 'mercer'
                        ? 'confident'
                        : hearing.witnessId === 'brooks' && hearing.hearingIndex >= 1
                          ? 'sweating'
                          : hearing.witnessId === 'lindholm'
                            ? 'confident'
                            : 'neutral';

  const activeMood: CharacterMood = currentLine
    ? currentLine.mood ?? 'neutral'
    : witnessMoodOverride ?? derivedTestimonyMood;

  const followUpToolLabel =
    activeFollowUpStep?.tool === 'pid'
      ? 'P&ID BLUEPRINT'
      : activeFollowUpStep?.tool === 'gcms'
        ? 'GC-MS ANALYZER'
        : activeFollowUpStep?.tool === 'msds'
          ? 'MSDS LIBRARY'
          : activeFollowUpStep?.tool === 'assays'
            ? 'BENCH CHEMICAL ASSAYS'
            : activeFollowUpStep?.tool === 'ftir'
              ? 'FTIR SPECTROMETER'
              : 'CASE FILE';

  const followUpButtonLabel =
    activeFollowUpStep?.buttonLabel ??
    (activeFollowUpStep?.isFinalShowdown
      ? 'Present Motive'
      : activeFollowUpStep?.tool === 'pid'
        ? 'Open P&ID Blueprint'
        : activeFollowUpStep?.tool === 'gcms'
          ? 'Open GC-MS Analyzer'
          : activeFollowUpStep?.tool === 'msds'
            ? 'Open MSDS Library'
            : activeFollowUpStep?.tool === 'assays'
              ? 'Open Bench Assays'
              : activeFollowUpStep?.tool === 'ftir'
                ? 'Open FTIR Spectrometer'
                : 'Open Case File');

  const witnessChar = CHARACTERS[hearing.witnessId];

  // Build synthetic DialogueLine for the current testimony statement when not in a press/objection cutscene
  // Witness testimonies never render tutorial-style yellow highlight underlines
  const statementAsLine: DialogueLine = {
    id: `stmt-${hearing.id}-${hearingPhase}-${currentStatement.id}`,
    speakerId: hearing.witnessId,
    mood: activeMood,
    style: 'speech',
    text: currentStatement.text,
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2.5 sm:gap-3 px-2.5 sm:px-4 pb-4 sm:pb-5 pt-2.5 sm:pt-3">
      {/* Main Courtroom Dramatic Stage (4:3 mobile-friendly, 16:9 desktop) */}
      <div className="relative aspect-[4/3] sm:aspect-[16/9] min-h-[270px] sm:min-h-0 max-h-[540px] w-full overflow-hidden rounded-xl border border-amber-500/35 bg-slate-950 shadow-[0_20px_60px_rgba(0,0,0,0.75)]">
        {/* Mahogany Courtroom Backdrop */}
        <img
          src={ASSETS.courtroomBg}
          alt="Chemical Safety Board Safety Hearing Room"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover brightness-90"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0F1D]/90 via-transparent to-[#0A0F1D]/55" />

        {/* Classic Ace Attorney Testimony Header Banner */}
        <div className="absolute inset-x-2.5 top-2.5 sm:inset-x-4 sm:top-3.5 z-10 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2">
          <div
            className={`rounded-md border px-2.5 py-1.5 sm:px-3.5 sm:py-2 backdrop-blur-sm ${
              isTestimonyPass && !currentLine
                ? 'border-sky-400/60 bg-[#071326]/90'
                : 'border-amber-400/50 bg-[#0A101E]/90'
            }`}
          >
            <p
              className={`font-mono text-[9.5px] sm:text-[10.5px] font-bold tracking-wider ${
                isTestimonyPass && !currentLine ? 'text-sky-300' : 'text-amber-400'
              }`}
            >
              {activeFollowUpStep?.isFinalShowdown
                ? 'FINAL PROOF · MOTIVE'
                : activeFollowUpStep
                  ? 'BOARD VERIFICATION'
                  : currentLine
                    ? 'HEARING IN SESSION'
                    : isTestimonyPass
                      ? 'WITNESS TESTIMONY'
                      : 'CROSS-EXAMINATION'}
            </p>
            <p className="font-display text-xs sm:text-sm font-bold text-white leading-tight">
              {hearing.title}
            </p>
          </div>

          {!currentLine && !activeFollowUpStep && !isTestimonyPass && (
            <div className="rounded-md border border-slate-700 bg-slate-950/90 px-2.5 py-1.5 sm:px-3.5 sm:py-2 font-mono text-[11px] sm:text-xs text-slate-200 tabular-nums backdrop-blur-sm">
              <span className="font-bold text-amber-300">{safeIdx + 1}</span> /{' '}
              {visibleStatements.length}
              <span className="hidden sm:inline mx-2 text-slate-600">·</span>
              <span className="hidden sm:inline text-slate-400">{witnessChar.name}</span>
              {hearing.requiresPressAllToAdvance && (
                <>
                  <span className="mx-2 text-slate-600">·</span>
                  <span className="text-sky-300">
                    Pressed{' '}
                    {
                      visibleStatements.filter((s) =>
                        pressedStatementIds.includes(s.id)
                      ).length
                    }
                    /{visibleStatements.length}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Character Portrait Centered Behind Witness Stand */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
          {activeSpeaker !== 'narrator' && (
            <CharacterPortrait speakerId={activeSpeaker} mood={activeMood} size="stage" />
          )}
        </div>

        {/* Wooden Witness / Counsel Rail Foreground Accent */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-6 sm:h-7 border-t-2 border-amber-500/45 bg-gradient-to-b from-[#4B2C17] to-[#26140A]"
          aria-hidden="true"
        />
      </div>

      {/* Lower Console: Cutscene Dialogue OR Witness Testimony Pass OR Interactive Cross-Examination */}
      {currentLine ? (
        <DialogueBox
          key={currentLine.id}
          line={currentLine}
          onAdvance={onAdvanceDialogue}
          keyboardEnabled={!suppressKeyboard}
          paused={typingPaused}
        />
      ) : activeFollowUpStep ? (
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 rounded-xl border-2 p-4 sm:p-5 shadow-lg ${
            activeFollowUpStep.isFinalShowdown
              ? 'border-amber-500/80 bg-gradient-to-r from-red-950/60 via-[#0B1220] to-amber-950/45'
              : 'border-red-500/70 bg-red-950/35'
          }`}
        >
          <div>
            <p
              className={`font-mono text-[11px] font-bold tracking-wider ${
                activeFollowUpStep.isFinalShowdown ? 'text-amber-300' : 'text-red-300'
              }`}
            >
              {activeFollowUpStep.isFinalShowdown
                ? 'FINAL PROOF · MOTIVE'
                : `BOARD VERIFICATION · ${followUpToolLabel}`}
            </p>
            <h3 className="mt-1 font-display text-base sm:text-lg font-extrabold text-white">
              {activeFollowUpStep.promptTitle}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-200">
              {activeFollowUpStep.promptInstruction}
            </p>
          </div>
          <button
            type="button"
            disabled={isTransitioning}
            onClick={() => {
              if (isTransitioning) return;
              audioEngine.playClick();
              onLaunchFollowUp();
            }}
            className={`inline-flex min-h-[46px] items-center justify-center rounded-md px-5 py-3 font-display text-sm font-extrabold text-white shadow-lg transition-all whitespace-nowrap shrink-0 disabled:opacity-60 ${
              activeFollowUpStep.isFinalShowdown
                ? 'bg-gradient-to-r from-red-600 to-amber-500 hover:brightness-110'
                : 'bg-red-600 hover:bg-red-500'
            }`}
          >
            {followUpButtonLabel}
          </button>
        </div>
      ) : isTestimonyPass ? (
        /* PASS 1: READ-ONLY WITNESS TESTIMONY */
        <DialogueBox
          key={statementAsLine.id}
          line={statementAsLine}
          onAdvance={() => {
            if (safeIdx + 1 < visibleStatements.length) {
              onChangeStatementIndex(safeIdx + 1);
            } else {
              onFinishTestimonyPass();
            }
          }}
          keyboardEnabled={!suppressKeyboard}
          paused={typingPaused}
          advanceLabel={
            safeIdx + 1 >= visibleStatements.length ? 'Finish Testimony' : 'Next Statement'
          }
          headerMeta="Witness Testimony"
        />
      ) : (
        /* PASS 2: INTERACTIVE CROSS-EXAMINATION */
        <div className="space-y-2.5">
          {/* Active Testimony Statement Display */}
          <div data-spotlight-id="ce-statement">
            <DialogueBox
              key={statementAsLine.id}
              line={statementAsLine}
              onAdvance={() =>
                onChangeStatementIndex((safeIdx + 1) % visibleStatements.length)
              }
              keyboardEnabled={!suppressKeyboard}
              paused={typingPaused}
              advanceLabel="Next Statement"
              headerMeta={`Cross-Examination · ${safeIdx + 1} / ${visibleStatements.length}`}
            />
          </div>

          {/* Iconic Ace Attorney Cross-Examination Action Bar (Mobile-First Thumb Layout) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 rounded-xl border border-slate-800 bg-[#070B12] p-3 sm:px-4 sm:py-3">
            {/* Prev / Next Statement Carousel */}
            <div data-spotlight-id="ce-nav" className="grid grid-cols-2 sm:flex items-center gap-2">
              <button
                type="button"
                disabled={isTransitioning}
                onClick={() => {
                  if (isTransitioning) return;
                  audioEngine.playClick();
                  onChangeStatementIndex(
                    (safeIdx - 1 + visibleStatements.length) % visibleStatements.length
                  );
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                <ChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                type="button"
                disabled={isTransitioning}
                onClick={() => {
                  if (isTransitioning) return;
                  audioEngine.playClick();
                  onChangeStatementIndex((safeIdx + 1) % visibleStatements.length);
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            {/* Primary Drama Actions: Press (triggers HOLD IT!) & Present (triggers OBJECTION!) */}
            <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5">
              <button
                type="button"
                disabled={isTransitioning}
                data-spotlight-id="ce-hold-it"
                onClick={() => {
                  if (isTransitioning) return;
                  audioEngine.unlock();
                  onPressStatement();
                }}
                className="inline-flex min-h-[46px] items-center justify-center rounded-md border-2 border-sky-300/85 bg-gradient-to-b from-blue-500 to-blue-700 px-5 sm:px-6 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_6px_20px_rgba(37,99,235,0.48)] transition-transform hover:scale-[1.02] hover:from-blue-400 hover:to-blue-600 active:scale-95 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                Press
              </button>

              <button
                type="button"
                disabled={isTransitioning}
                data-spotlight-id="ce-objection"
                onClick={() => {
                  if (isTransitioning) return;
                  audioEngine.unlock();
                  audioEngine.playClick();
                  onOpenPresentModal();
                }}
                className="inline-flex min-h-[46px] items-center justify-center rounded-md border-2 border-amber-300/90 bg-gradient-to-b from-red-500 to-red-700 px-5 sm:px-6 py-2.5 font-display text-xs sm:text-sm font-extrabold uppercase tracking-wider text-white shadow-[0_6px_22px_rgba(220,38,38,0.52)] transition-transform hover:scale-[1.02] hover:from-red-400 hover:to-red-600 active:scale-95 whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                Present
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
