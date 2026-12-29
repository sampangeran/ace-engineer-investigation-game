import { type Dispatch, type SetStateAction, useCallback, useRef } from 'react';
import type { CaseDefinition } from '../data/caseRegistry';
import type {
  CharacterMood,
  CourtroomPenaltyStance,
  CrossExaminationChallenge,
  DialogueLine,
  DialogueQueueContext,
  FollowUpStep,
  FollowUpToolType,
  ForensicHubTab,
  PenaltyReopenModal,
  SavedProgress,
  SpeakerId,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import {
  buildWrongPresentationDialogue,
  resolvePresentedSelectionLabel,
  type WrongPresentationKind,
} from '../utils/wrongPresentationDialogue';
import type { DramaFxOptions, PenaltyFxState } from './useCourtroomFx';

interface UseCourtroomHandlersOptions {
  caseDef: CaseDefinition;
  activeHearing: CrossExaminationChallenge;
  activeFollowUpStep: FollowUpStep | null;
  pendingFollowUp: boolean;
  statementIdx: number;
  progress: SavedProgress;
  persistState: (next: SavedProgress) => void;
  startDialogue: (lines: DialogueLine[], ctx: DialogueQueueContext) => void;
  setDialogueQueue: Dispatch<SetStateAction<DialogueLine[] | null>>;
  setPenaltyFx: Dispatch<SetStateAction<PenaltyFxState | null>>;
  scheduleFx: (fn: () => void, ms: number) => void;
  triggerDramaFx: (opts: DramaFxOptions) => void;
  setWitnessMoodOverride: Dispatch<SetStateAction<CharacterMood | null>>;
  setFollowUpFeedback: Dispatch<SetStateAction<string | null>>;
  caseFileOpen: boolean;
  caseFilePresentMode: boolean;
  forensicOpen: boolean;
  forensicTab: ForensicHubTab;
  focusedEvidenceId: string | null;
  focusedReturnToPresent: boolean;
  onClosePresentationModals: () => void;
}

export function useCourtroomHandlers({
  caseDef,
  activeHearing,
  activeFollowUpStep,
  pendingFollowUp,
  statementIdx,
  progress,
  persistState,
  startDialogue,
  setDialogueQueue,
  setPenaltyFx,
  scheduleFx,
  triggerDramaFx,
  setWitnessMoodOverride,
  setFollowUpFeedback,
  caseFileOpen,
  caseFilePresentMode,
  forensicOpen,
  forensicTab,
  focusedEvidenceId,
  focusedReturnToPresent,
  onClosePresentationModals,
}: UseCourtroomHandlersOptions) {
  const penaltyRotationRef = useRef<number>(0);

  const visibleStatements = activeHearing.statements.filter(
    (s) => !s.unlockedByPressStatementId || progress.unlockedStatementIds.includes(s.id)
  );
  const currentStatement =
    visibleStatements[Math.min(statementIdx, Math.max(0, visibleStatements.length - 1))];

  const firePenaltyImpact = useCallback(
    (lineId: string) => {
      const nextCred = Math.max(0, progress.credibility - 1);
      const lostIdx = nextCred;
      const pulseId = Date.now();

      setDialogueQueue((prev) =>
        prev
          ? prev.map((line) =>
              line.id === lineId ? { ...line, triggersPenaltyImpact: false } : line
            )
          : prev
      );

      persistState({
        ...progress,
        credibility: nextCred,
        mistakesCount: progress.mistakesCount + 1,
      });

      setPenaltyFx({ lostIndex: lostIdx, pulseId });

      scheduleFx(() => {
        audioEngine.playPenalty();
        triggerDramaFx({ shake: 'heavy' });
      }, 180);

      scheduleFx(() => {
        setPenaltyFx((prev) => (prev?.pulseId === pulseId ? null : prev));
      }, 1130);
    },
    [persistState, progress, scheduleFx, setDialogueQueue, setPenaltyFx, triggerDramaFx]
  );

  const handlePressStatement = useCallback(() => {
    if (!currentStatement) return;
    const prevPressed = progress.pressedStatementIds ?? [];
    const nextPressed = prevPressed.includes(currentStatement.id)
      ? prevPressed
      : [...prevPressed, currentStatement.id];
    const nextProgress: SavedProgress = {
      ...progress,
      pressedStatementIds: nextPressed,
    };
    persistState(nextProgress);

    const allVisiblePressed =
      Boolean(activeHearing.requiresPressAllToAdvance) &&
      visibleStatements.length > 0 &&
      visibleStatements.every((s) => nextPressed.includes(s.id));

    const pressLines =
      currentStatement.pressDialogue.length > 0 && !currentStatement.pressDialogue[0].shout
        ? [
            {
              ...currentStatement.pressDialogue[0],
              shout: 'HOLD_IT' as const,
              sfx: currentStatement.pressDialogue[0].sfx ?? ('shout_holdit' as const),
              flash: true,
              shake: 'heavy' as const,
            },
            ...currentStatement.pressDialogue.slice(1),
          ]
        : currentStatement.pressDialogue;

    startDialogue(pressLines, {
      kind: 'press',
      unlocksStatementId: currentStatement.unlocksStatementId,
      triggersPressAllAdvance: allVisiblePressed,
    });
  }, [
    activeHearing.requiresPressAllToAdvance,
    currentStatement,
    persistState,
    progress,
    startDialogue,
    visibleStatements,
  ]);

  const triggerWrongPresentationPenalty = useCallback(
    (params: {
      kind: WrongPresentationKind;
      shoutType: 'OBJECTION' | 'TAKE_THAT';
      source: 'evidence' | FollowUpToolType;
      selectedId: string;
      reopenModal?: PenaltyReopenModal;
      judgeOverruleText?: string;
      penaltyStance?: CourtroomPenaltyStance;
    }) => {
      const presented = resolvePresentedSelectionLabel(caseDef, params.source, params.selectedId);
      const rotationIndex = penaltyRotationRef.current;
      penaltyRotationRef.current += 1;

      const lines = buildWrongPresentationDialogue({
        caseDef,
        hearingId: activeHearing.id,
        kind: params.kind,
        shoutType: params.shoutType,
        presented,
        rotationIndex,
        judgeOverruleText: params.judgeOverruleText,
        penaltyStance: params.penaltyStance ?? activeHearing.penaltyStance,
      });

      startDialogue(lines, { kind: 'penalty', reopenModal: params.reopenModal });
    },
    [activeHearing.id, activeHearing.penaltyStance, caseDef, startDialogue]
  );

  const handleFollowUpSubmit = useCallback(
    (selectedId: string) => {
      const followUp = activeFollowUpStep;
      if (!followUp) return;

      onClosePresentationModals();
      setFollowUpFeedback(null);

      if (followUp.acceptedIds.includes(selectedId)) {
        setWitnessMoodOverride(
          followUp.successMood ?? (followUp.isFinalShowdown ? 'breakdown' : 'shocked')
        );
        startDialogue(followUp.successDialogue, { kind: 'followup_success' });
      } else {
        const reopenModal: PenaltyReopenModal =
          followUp.tool === 'case_file_profile'
            ? {
                kind: 'case_file',
                presentMode: true,
                presentTarget: 'profiles',
              }
            : followUp.tool === 'case_file'
              ? {
                  kind: 'case_file',
                  presentMode: true,
                  presentTarget: 'evidence',
                }
              : {
                  kind: 'forensic_lab',
                  tab:
                    followUp.tool === 'workbench_physical' ||
                    followUp.tool === 'workbench_chemical'
                      ? 'workbench'
                      : followUp.tool === 'pid'
                        ? 'pid'
                        : followUp.tool === 'msds'
                          ? 'msds'
                          : followUp.tool === 'assays'
                            ? 'assays'
                            : followUp.tool === 'ftir'
                              ? 'ftir'
                              : 'gcms',
                  focusedEvidenceId: null,
                  returnToPresent: false,
                };

        triggerWrongPresentationPenalty({
          kind: 'followup',
          shoutType: 'TAKE_THAT',
          source: followUp.tool,
          selectedId,
          reopenModal,
          judgeOverruleText: followUp.wrongFeedback,
          penaltyStance: followUp.penaltyStance ?? activeHearing.penaltyStance,
        });
      }
    },
    [
      activeFollowUpStep,
      activeHearing.penaltyStance,
      onClosePresentationModals,
      setFollowUpFeedback,
      setWitnessMoodOverride,
      startDialogue,
      triggerWrongPresentationPenalty,
    ]
  );

  const handlePresentCharacterId = useCallback(
    (speakerId: SpeakerId) => {
      if (pendingFollowUp && activeFollowUpStep?.tool === 'case_file_profile') {
        handleFollowUpSubmit(speakerId);
      }
    },
    [activeFollowUpStep?.tool, handleFollowUpSubmit, pendingFollowUp]
  );

  const handlePresentEvidenceId = useCallback(
    (evidenceId: string) => {
      if (pendingFollowUp && activeFollowUpStep?.tool === 'case_file') {
        handleFollowUpSubmit(evidenceId);
        return;
      }

      const reopenModal: PenaltyReopenModal | undefined = forensicOpen
        ? {
            kind: 'forensic_lab',
            tab: forensicTab,
            focusedEvidenceId,
            returnToPresent: focusedReturnToPresent,
          }
        : caseFileOpen
          ? {
              kind: 'case_file',
              presentMode: caseFilePresentMode,
            }
          : undefined;

      onClosePresentationModals();

      if (activeHearing.requiresPressAllToAdvance) {
        const hintLines: DialogueLine[] = activeHearing.pressAllPresentHint?.length
          ? activeHearing.pressAllPresentHint
          : [
              {
                id: `press-all-hint-${activeHearing.id}-${Date.now()}`,
                speakerId: 'maya',
                mood: 'thinking',
                style: 'speech',
                text: 'There is no contradiction here yet—try pressing every statement with HOLD IT!',
              },
            ];
        startDialogue(hintLines, { kind: 'press' });
        return;
      }

      const isRightStatement = currentStatement?.id === activeHearing.targetStatementId;
      const isRightEvidence = activeHearing.acceptedEvidenceIds.includes(evidenceId);

      if (isRightStatement && isRightEvidence) {
        setWitnessMoodOverride('shocked');
        startDialogue(activeHearing.objectionSuccessDialogue, { kind: 'objection_success' });
      } else if (!isRightStatement) {
        triggerWrongPresentationPenalty({
          kind: 'ce_wrong_statement',
          shoutType: 'OBJECTION',
          source: 'evidence',
          selectedId: evidenceId,
          reopenModal,
          judgeOverruleText: activeHearing.wrongStatementFeedback?.[0]?.text,
        });
      } else {
        triggerWrongPresentationPenalty({
          kind: 'ce_wrong_evidence',
          shoutType: 'OBJECTION',
          source: 'evidence',
          selectedId: evidenceId,
          reopenModal,
        });
      }
    },
    [
      activeFollowUpStep?.tool,
      activeHearing,
      caseFileOpen,
      caseFilePresentMode,
      currentStatement?.id,
      focusedEvidenceId,
      focusedReturnToPresent,
      forensicOpen,
      forensicTab,
      handleFollowUpSubmit,
      onClosePresentationModals,
      pendingFollowUp,
      setWitnessMoodOverride,
      startDialogue,
      triggerWrongPresentationPenalty,
    ]
  );

  return {
    visibleStatements,
    currentStatement,
    firePenaltyImpact,
    handlePressStatement,
    triggerWrongPresentationPenalty,
    handleFollowUpSubmit,
    handlePresentCharacterId,
    handlePresentEvidenceId,
  };
}
