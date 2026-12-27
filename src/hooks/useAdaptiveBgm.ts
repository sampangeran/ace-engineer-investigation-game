import { useEffect } from 'react';
import type { SceneTransitionState } from '../components/SceneTransitionOverlay';
import type {
  BgmTrackId,
  DialogueLine,
  DialogueQueueContext,
  FollowUpStep,
  GameScreen,
  VerdictStampType,
} from '../types/game';
import { audioEngine } from '../utils/audio';

interface UseAdaptiveBgmOptions {
  isMenuScreen: boolean;
  screen: GameScreen;
  verdictStamp: VerdictStampType;
  dialogueCtx: DialogueQueueContext | null;
  dialogueQueue: DialogueLine[] | null;
  dialogueIdx: number;
  showEpilogueSummary: boolean;
  activeFollowUpStep: FollowUpStep | null;
  pendingFollowUp: boolean;
  credibility: number;
  currentHearingIndex: number;
  transitionPhase: SceneTransitionState['phase'];
}

export function useAdaptiveBgm({
  isMenuScreen,
  screen,
  verdictStamp,
  dialogueCtx,
  dialogueQueue,
  dialogueIdx,
  showEpilogueSummary,
  activeFollowUpStep,
  pendingFollowUp,
  credibility,
  currentHearingIndex,
  transitionPhase,
}: UseAdaptiveBgmOptions) {
  useEffect(() => {
    let desiredTrack: BgmTrackId = 'none';

    if (isMenuScreen) {
      desiredTrack = 'menu_theme';
    } else if (
      screen === 'GAME_OVER' ||
      Boolean(verdictStamp) ||
      dialogueCtx?.kind === 'verdict_ruling'
    ) {
      desiredTrack = 'none';
    } else if (screen === 'EPILOGUE_VERDICT') {
      desiredTrack =
        dialogueCtx?.kind === 'epilogue' || showEpilogueSummary ? 'epilogue' : 'none';
    } else if (screen === 'STORY_PROLOGUE') {
      desiredTrack = 'cornered_taunt';
    } else if (screen === 'INVESTIGATION' || screen === 'MID_DIALOGUE') {
      desiredTrack = 'investigation';
    } else if (screen === 'HEARING_LOBBY') {
      const lobbyChamberIdx = dialogueQueue
        ? dialogueQueue.findIndex((line) => line.id === 'lob-1')
        : -1;
      const inPreHearingLobby = lobbyChamberIdx > 0 && dialogueIdx < lobbyChamberIdx;
      desiredTrack = inPreHearingLobby ? 'investigation' : 'cross_exam';
    } else if (screen === 'HEARING_INTERMISSION') {
      desiredTrack = 'cross_exam';
    } else if (screen === 'CROSS_EXAMINATION') {
      if (dialogueCtx?.kind === 'dismissal_verdict' || dialogueCtx?.kind === 'hearing1_dismissal') {
        desiredTrack = 'cornered_taunt';
      } else if (activeFollowUpStep?.isFinalShowdown && !dialogueQueue) {
        desiredTrack = 'cornered_taunt';
      } else if (dialogueCtx?.kind === 'followup_success') {
        const tauntLineId = activeFollowUpStep?.tauntLineId;
        const tauntStartIdx =
          tauntLineId && dialogueQueue
            ? dialogueQueue.findIndex((line) => line.id === tauntLineId)
            : -1;
        desiredTrack =
          tauntStartIdx >= 0 && dialogueIdx >= tauntStartIdx ? 'cornered_taunt' : 'pursuit';
      } else if (dialogueCtx?.kind === 'objection_success' || pendingFollowUp) {
        desiredTrack = 'pursuit';
      } else if (dialogueCtx?.kind === 'penalty' && credibility <= 2) {
        desiredTrack = 'cornered_taunt';
      } else {
        desiredTrack = 'cross_exam';
      }
    }

    let desiredIntensity = 1.0;
    if (
      activeFollowUpStep?.isFinalShowdown ||
      desiredTrack === 'pursuit' ||
      (screen === 'CROSS_EXAMINATION' && credibility <= 2)
    ) {
      desiredIntensity = 1.22;
    } else if (screen === 'CROSS_EXAMINATION' && currentHearingIndex >= 3) {
      desiredIntensity = 1.12;
    } else if (desiredTrack === 'epilogue') {
      desiredIntensity = 1.04;
    } else if (desiredTrack === 'menu_theme') {
      desiredIntensity = 0.9;
    } else if (desiredTrack === 'investigation') {
      desiredIntensity = 0.92;
    }

    audioEngine.setTrack(desiredTrack);
    audioEngine.setBgmIntensity(desiredIntensity);
  }, [
    activeFollowUpStep?.isFinalShowdown,
    activeFollowUpStep?.tauntLineId,
    credibility,
    currentHearingIndex,
    dialogueCtx,
    dialogueIdx,
    dialogueQueue,
    isMenuScreen,
    pendingFollowUp,
    screen,
    showEpilogueSummary,
    verdictStamp,
  ]);

  // Pause background music smoothly during fade-to-black transitions and continue once fade-in finishes
  useEffect(() => {
    audioEngine.setTransitionPaused(transitionPhase !== 'hidden');
    return () => {
      audioEngine.setTransitionPaused(false);
    };
  }, [transitionPhase]);
}
