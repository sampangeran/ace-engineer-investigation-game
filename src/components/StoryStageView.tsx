import { ASSETS } from '../data/assets';
import type { CaseDefinition } from '../data/caseRegistry';
import type { DialogueLine, DialogueQueueContext, GameScreen } from '../types/game';
import { CharacterPortrait } from './CharacterPortrait';
import { DialogueBox } from './DialogueBox';

interface StoryStageViewProps {
  screen: GameScreen;
  caseDef: CaseDefinition;
  phaseLabel: string;
  dialogueQueue: DialogueLine[] | null;
  dialogueIdx: number;
  dialogueCtx: DialogueQueueContext | null;
  currentDialogueLine: DialogueLine | null;
  onAdvanceDialogue: () => void;
  keyboardEnabled: boolean;
  typingPaused: boolean;
}

export function StoryStageView({
  screen,
  caseDef,
  phaseLabel,
  dialogueQueue,
  dialogueIdx,
  dialogueCtx,
  currentDialogueLine,
  onAdvanceDialogue,
  keyboardEnabled,
  typingPaused,
}: StoryStageViewProps) {
  const lobbyChamberStartIdx =
    screen === 'HEARING_LOBBY' && dialogueQueue
      ? dialogueQueue.findIndex((line) => line.id === 'lob-1')
      : -1;
  const isInPreHearingLobby =
    screen === 'HEARING_LOBBY' &&
    lobbyChamberStartIdx > 0 &&
    dialogueIdx < lobbyChamberStartIdx;

  const epilogueCorridorStartIdx =
    dialogueCtx?.kind === 'epilogue' && dialogueQueue
      ? dialogueQueue.findIndex((line) => line.id === 'epi-9')
      : -1;
  const isInEpilogueCorridor =
    (caseDef.id !== 'case-01' && dialogueCtx?.kind === 'epilogue') ||
    (epilogueCorridorStartIdx >= 0 && dialogueIdx >= epilogueCorridorStartIdx);

  const cutsceneBackdrop =
    screen === 'STORY_PROLOGUE'
      ? caseDef.prologueBackdrop
      : screen === 'MID_DIALOGUE'
        ? caseDef.midDialogueBackdrop
        : isInPreHearingLobby || isInEpilogueCorridor
          ? ASSETS.courthouseCorridorBg
          : ASSETS.courtroomBg;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2.5 sm:gap-3 px-2.5 pb-4 pt-2 sm:px-4 sm:pb-5 sm:pt-3">
      <div className="relative aspect-[4/3] sm:aspect-[16/9] min-h-[250px] sm:min-h-0 max-h-[540px] w-full overflow-hidden rounded-xl border border-amber-500/35 bg-slate-950 shadow-[0_20px_60px_rgba(0,0,0,0.75)]">
        <img
          src={cutsceneBackdrop}
          alt={phaseLabel}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover brightness-90"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0A0F1D]/90 via-transparent to-[#0A0F1D]/55" />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center">
          {currentDialogueLine && currentDialogueLine.speakerId !== 'narrator' && (
            <CharacterPortrait
              speakerId={currentDialogueLine.speakerId}
              mood={currentDialogueLine.mood ?? 'neutral'}
              size="stage"
            />
          )}
        </div>
      </div>

      {currentDialogueLine && (
        <DialogueBox
          key={currentDialogueLine.id}
          line={currentDialogueLine}
          onAdvance={onAdvanceDialogue}
          keyboardEnabled={keyboardEnabled}
          paused={typingPaused}
        />
      )}
    </div>
  );
}
