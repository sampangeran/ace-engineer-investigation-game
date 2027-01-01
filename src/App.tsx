import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { CaseFileModal } from './components/CaseFileModal';
import { CharacterAcquiredBanner } from './components/CharacterAcquiredBanner';
import { ConfirmHomeModal } from './components/ConfirmHomeModal';
import { CourtroomFxOverlay } from './components/CourtroomFxOverlay';
import { CourtroomHearingView } from './components/CourtroomHearingView';
import { DevLoopTunerOverlay } from './components/DevLoopTunerOverlay';
import { EquipmentAcquiredBanner } from './components/EquipmentAcquiredBanner';
import { EvidenceAcquiredBanner } from './components/EvidenceAcquiredBanner';
import { EvidenceMatchModal } from './components/EvidenceMatchModal';
import { ForensicHubModal } from './components/ForensicHubModal';
import { GameOverView } from './components/GameOverView';
import { InvestigationView } from './components/InvestigationView';
import { LoadingScreen } from './components/LoadingScreen';
import { MainMenuFlow } from './components/MainMenuFlow';
import { MayaHintModal } from './components/MayaHintModal';
import { SceneTransitionOverlay } from './components/SceneTransitionOverlay';
import { SpotlightTutorialOverlay } from './components/SpotlightTutorialOverlay';
import { StoryStageView } from './components/StoryStageView';
import { TopNavBar } from './components/TopNavBar';
import { VerdictSummaryView } from './components/VerdictSummaryView';
import { ASSETS } from './data/assets';
import { CHARACTERS } from './data/cast';
import {
  getCaseDefinition,
  getCaseSummary,
  reconcileSavedDialogueQueue,
} from './data/caseRegistry';
import {
  INITIAL_BOOT_STATUS_TEXT,
  INITIAL_CASE_LAUNCH_STATUS_TEXT,
  INITIAL_RETURN_HOME_STATUS_TEXT,
} from './data/loadingCopy';
import {
  SHARED_COURTROOM_TUTORIAL,
  SHARED_FORENSIC_LAB_TUTORIAL,
  SHARED_INVESTIGATION_TUTORIAL,
} from './data/spotlightTours';
import { useAdaptiveBgm } from './hooks/useAdaptiveBgm';
import { useCourtroomFx } from './hooks/useCourtroomFx';
import { useCourtroomHandlers } from './hooks/useCourtroomHandlers';
import { useInvestigationHandlers } from './hooks/useInvestigationHandlers';
import type {
  CaseId,
  CharacterMood,
  DialogueLine,
  DialogueQueueContext,
  FollowUpStep,
  ForensicHubTab,
  GameScreen,
  HearingSubPhase,
  InvestigationZone,
  LabEquipmentId,
  PenaltyReopenModal,
  SavedProgress,
  SpeakerId,
  SpotlightTourId,
  VerdictStampKind,
  ZoneId,
} from './types/game';
import type { BgmCueId } from './audio/audioManifest';
import {
  evictCaseImageCache,
  getSpeakerImageUrls,
  preloadBootAssets,
  preloadCaseAssets,
  resolveInvestigationZoneBgm,
  resolveSteadyCrossExamTrack,
  retryFailedAssets,
  verifySceneAssets,
  waitForRenderedDomImages,
  type LoadingStage,
} from './utils/assetLoader';
import { audioEngine } from './utils/audio';
import { normalizeDialogueQueue } from './utils/dialoguePacing';
import {
  createInitialProgress,
  deriveAnnouncedZoneUnlocks,
  deriveMetCharacters,
  emitCampaignSync,
  loadCampaignRanks,
  loadIntroducedEquipmentIds,
  loadSavedProgress,
  markEquipmentIntroduced,
  recordCaseRank,
  saveProgress,
} from './utils/storage';

type EvidenceAfterAction =
  | 'forensic_tutorial'
  | 'gcms_tutorial'
  | 'assays_tutorial'
  | 'ftir_tutorial'
  | 'workbench_physical_tutorial'
  | 'workbench_chemical_tutorial'
  | 'ready_for_hearing';

interface EvidenceBannerPayload {
  evidenceId: string;
  afterAction?: EvidenceAfterAction;
}

interface LoadingOverlayState {
  mode: 'boot' | 'case' | 'home';
  kicker: string;
  title: string;
  subtitle?: string;
  percent: number;
  statusText: string;
  stage: LoadingStage;
  exiting: boolean;
  failedImageUrls?: string[];
  failedBgmIds?: BgmCueId[];
  retryingFailed?: boolean;
}

function getUnseenEquipmentForEvidence(
  evidenceId: string,
  caseId: CaseId,
  phase: 1 | 2 | 3,
  alreadyIntroduced: LabEquipmentId[]
): LabEquipmentId[] {
  const candidates: LabEquipmentId[] = [];
  if (caseId === 'case-04' && evidenceId === 'c4_ev_flush_valve') {
    candidates.push('workbench');
  }
  if (
    evidenceId === 'ev_gcms_report' ||
    evidenceId === 'c2_ev_surface_gcms' ||
    evidenceId === 'c3_ev_lab_dossier'
  ) {
    candidates.push('gcms');
  }
  if (caseId === 'case-02' && phase === 2 && evidenceId === 'c2_ev_sump_vial') {
    candidates.push('ftir');
  }
  if (caseId === 'case-03' && phase >= 2 && evidenceId === 'c3_ev_caustic_vial') {
    candidates.push('assays');
  }
  return candidates.filter((id) => !alreadyIntroduced.includes(id));
}

export default function App() {
  const [selectedCaseId, setSelectedCaseId] = useState<CaseId>('case-01');
  const [screen, setScreen] = useState<GameScreen>('MENU_PRESS_ANY_KEY');
  const [progress, setProgress] = useState<SavedProgress>(() => {
    const ranks = loadCampaignRanks();
    return createInitialProgress('case-01', ranks['case-01']);
  });

  useEffect(() => {
    emitCampaignSync();
  }, []);

  const [, setCaseBundleVersion] = useState(0);
  const activeCaseId: CaseId = progress.caseId ?? selectedCaseId;
  const caseDef = getCaseDefinition(activeCaseId);
  const isCase02 = activeCaseId === 'case-02';
  const isCase03 = activeCaseId === 'case-03';
  const isCase04 = activeCaseId === 'case-04';
  const currentPhase: 1 | 2 | 3 = progress.investigationPhase ?? 1;

  // Active Dialogue Queue
  const [dialogueQueue, setDialogueQueue] = useState<DialogueLine[] | null>(null);
  const [dialogueIdx, setDialogueIdx] = useState(0);
  const [dialogueCtx, setDialogueCtx] = useState<DialogueQueueContext | null>(null);

  // Hearing Interaction State
  const [hearingPhase, setHearingPhase] = useState<HearingSubPhase>('testimony_pass');
  const [statementIdx, setStatementIdx] = useState(0);
  const [pendingFollowUp, setPendingFollowUp] = useState(false);
  const [followUpStepIdx, setFollowUpStepIdx] = useState(0);
  const [followUpFeedback, setFollowUpFeedback] = useState<string | null>(null);
  const [witnessMoodOverride, setWitnessMoodOverride] = useState<CharacterMood | null>(null);
  const [visitedZones, setVisitedZones] = useState<ZoneId[]>(['reactor_bay']);

  // Modals, Banners & Audio Preferences
  const [caseFileOpen, setCaseFileOpen] = useState(false);
  const [caseFilePresentMode, setCaseFilePresentMode] = useState(false);
  const [caseFilePresentContext, setCaseFilePresentContext] = useState<'courtroom' | 'investigation'>(
    'courtroom'
  );
  const [caseFilePresentTarget, setCaseFilePresentTarget] = useState<'evidence' | 'profiles'>(
    'evidence'
  );
  const [caseFileLaunchTarget, setCaseFileLaunchTarget] = useState<{
    tab: 'evidence' | 'profiles';
    evidenceId?: string | null;
    characterId?: SpeakerId | null;
  } | null>(null);
  const [evidenceMatchModal, setEvidenceMatchModal] = useState<{
    matchId: string;
    initialEvidenceId?: string | null;
  } | null>(null);
  const [forensicOpen, setForensicOpen] = useState(false);
  const [forensicTab, setForensicTab] = useState<ForensicHubTab>('samples');
  const [focusedEvidenceId, setFocusedEvidenceId] = useState<string | null>(null);
  const [focusedReturnToPresent, setFocusedReturnToPresent] = useState(false);
  const [mayaHintOpen, setMayaHintOpen] = useState(false);
  const [confirmHomeOpen, setConfirmHomeOpen] = useState(false);
  const [audioDebugOpen, setAudioDebugOpen] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return new URLSearchParams(window.location.search).get('audioDebug') === '1';
    } catch {
      return false;
    }
  });
  const [audioSettings, setAudioSettings] = useState(() => audioEngine.getAudioSettings());
  const { musicVolume, sfxVolume, muted, musicMuted } = audioSettings;
  const syncAudioSettingsState = useCallback(() => {
    setAudioSettings(audioEngine.getAudioSettings());
  }, []);
  const handleMusicVolumeChange = useCallback(
    (volume: number) => {
      audioEngine.setMusicVolume(volume);
      syncAudioSettingsState();
    },
    [syncAudioSettingsState]
  );
  const handleSfxVolumeChange = useCallback(
    (volume: number) => {
      audioEngine.setSfxVolume(volume);
      syncAudioSettingsState();
    },
    [syncAudioSettingsState]
  );
  const handleToggleMute = useCallback(() => {
    audioEngine.toggleMute();
    syncAudioSettingsState();
  }, [syncAudioSettingsState]);
  const handleToggleMusicMute = useCallback(() => {
    if (audioEngine.isMuted()) {
      audioEngine.setMuted(false);
      if (audioEngine.isMusicMuted()) {
        audioEngine.setMusicMuted(false);
      }
    } else {
      audioEngine.toggleMusic();
    }
    syncAudioSettingsState();
  }, [syncAudioSettingsState]);
  const [introducedEquipmentIds, setIntroducedEquipmentIds] = useState<LabEquipmentId[]>(() =>
    loadIntroducedEquipmentIds()
  );
  const [workbenchSubMode, setWorkbenchSubMode] = useState<'physical' | 'chemical'>('physical');
  const [pendingEvidenceBanner, setPendingEvidenceBanner] = useState<EvidenceBannerPayload | null>(
    null
  );
  const [pendingCharacterBanner, setPendingCharacterBanner] = useState<{
    speakerId: SpeakerId;
    resumeAfter: 'advance_dialogue' | 'none';
  } | null>(null);
  const [pendingEquipmentBanner, setPendingEquipmentBanner] = useState<{
    queue: LabEquipmentId[];
    openDetailsAfter?: {
      tab: ForensicHubTab;
      evidenceId: string;
    };
    resumeAfter?: EvidenceBannerPayload;
    openFtirTutorialAfter?: boolean;
    openAssaysTutorialAfter?: boolean;
  } | null>(null);
  const [deferredBannerResume, setDeferredBannerResume] = useState<
    | { kind: 'character'; resumeAfter: 'advance_dialogue' | 'none' }
    | {
        kind: 'evidence';
        payload: EvidenceBannerPayload;
        remainingEquipmentIds: LabEquipmentId[];
      }
    | null
  >(null);
  const [activeSpotlight, setActiveSpotlight] = useState<SpotlightTourId | null>(null);
  const [pendingMsdsSpotlightAfterLabDialogue, setPendingMsdsSpotlightAfterLabDialogue] =
    useState(false);
  const [showEpilogueSummary, setShowEpilogueSummary] = useState(false);
  const [lastDismissalStamp, setLastDismissalStamp] = useState<VerdictStampKind>('NOT_GUILTY');

  const {
    activeShout,
    shoutNonce,
    flashActive,
    speedLinesActive,
    cutInSpeaker,
    shakeClass,
    spotlightEvidenceTitle,
    verdictStamp,
    setVerdictStamp,
    confettiActive,
    setConfettiActive,
    penaltyFx,
    setPenaltyFx,
    sceneTransition,
    scheduleFx,
    runSceneTransition,
    triggerBumper,
    triggerDramaFx,
  } = useCourtroomFx();

  const [bootReady, setBootReady] = useState(false);
  const [loadingOverlay, setLoadingOverlay] = useState<LoadingOverlayState | null>({
    mode: 'boot',
    kicker: 'Chemical Safety Board · Case Archive',
    title: 'Alex Chen: Ace Engineer',
    subtitle: 'Forensic Chemistry & Courtroom Drama',
    percent: 0,
    statusText: INITIAL_BOOT_STATUS_TEXT,
    stage: 'preparing',
    exiting: false,
  });
  const loadingSessionRef = useRef(0);
  const loadingTimersRef = useRef<number[]>([]);
  const pendingLoadingFinalizeRef = useRef<(() => void) | null>(null);

  const clearLoadingTimers = useCallback(() => {
    loadingTimersRef.current.forEach((id) => window.clearTimeout(id));
    loadingTimersRef.current = [];
    pendingLoadingFinalizeRef.current = null;
  }, []);

  /**
   * Commits the destination view underneath the opaque Loading Screen, waits for
   * every mounted browser `<img>` to decode and paint, and only then fades the
   * Loading Screen out so zero image pop-in can occur on reveal.
   */
  const finishLoadingReveal = useCallback(
    (
      sessionId: number,
      commitView: () => void,
      options: { settleDelayMs?: number; isCancelled?: () => boolean } = {}
    ) => {
      const { settleDelayMs = 80, isCancelled } = options;
      const isStale = () => Boolean(isCancelled?.()) || loadingSessionRef.current !== sessionId;
      if (isStale()) return;

      pendingLoadingFinalizeRef.current = null;
      commitView();

      void waitForRenderedDomImages({ timeoutMs: 3500 }).then(() => {
        if (isStale()) return;
        const t1 = window.setTimeout(() => {
          if (isStale()) return;
          setLoadingOverlay((prev) =>
            prev
              ? {
                  ...prev,
                  percent: 100,
                  stage: 'ready',
                  failedImageUrls: undefined,
                  failedBgmIds: undefined,
                  retryingFailed: false,
                  exiting: true,
                }
              : null
          );
          const t2 = window.setTimeout(() => {
            if (isStale()) return;
            setLoadingOverlay(null);
          }, 320);
          loadingTimersRef.current.push(t2);
        }, settleDelayMs);
        loadingTimersRef.current.push(t1);
      });
    },
    []
  );

  const handleRetryFailedLoading = useCallback(() => {
    if (!loadingOverlay || loadingOverlay.retryingFailed) return;
    const imageUrls = loadingOverlay.failedImageUrls ?? [];
    const bgmIds = loadingOverlay.failedBgmIds ?? [];
    if (imageUrls.length === 0 && bgmIds.length === 0) {
      pendingLoadingFinalizeRef.current?.();
      return;
    }

    const sessionId = loadingSessionRef.current;
    setLoadingOverlay((prev) =>
      prev
        ? {
            ...prev,
            retryingFailed: true,
            statusText: 'Re-verifying interrupted images and audio...',
          }
        : prev
    );

    void retryFailedAssets({
      imageUrls,
      bgmIds,
      isCancelled: () => loadingSessionRef.current !== sessionId,
    }).then(({ failedImageUrls, failedBgmIds }) => {
      if (loadingSessionRef.current !== sessionId) return;
      if (failedImageUrls.length === 0 && failedBgmIds.length === 0) {
        pendingLoadingFinalizeRef.current?.();
        return;
      }
      setLoadingOverlay((prev) =>
        prev
          ? {
              ...prev,
              retryingFailed: false,
              failedImageUrls,
              failedBgmIds,
              statusText: 'Some images or audio tracks still could not load.',
            }
          : prev
      );
    });
  }, [loadingOverlay]);

  const handleContinueAnywayLoading = useCallback(() => {
    if (!loadingOverlay || loadingOverlay.retryingFailed) return;
    pendingLoadingFinalizeRef.current?.();
  }, [loadingOverlay]);

  useEffect(() => {
    const unlockAudio = () => audioEngine.unlock();
    const handleDevShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault();
        setAudioDebugOpen((prev) => !prev);
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio);
    window.addEventListener('keydown', handleDevShortcut);
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
      window.removeEventListener('keydown', handleDevShortcut);
      clearLoadingTimers();
      audioEngine.setTrack('none');
    };
  }, [clearLoadingTimers]);

  // App Boot Preloader: hold the Title Screen until fonts, title/Case Select images, and menu BGM are verified and painted
  useEffect(() => {
    let cancelled = false;
    const sessionId = ++loadingSessionRef.current;

    void preloadBootAssets(
      (p) => {
        if (cancelled || loadingSessionRef.current !== sessionId) return;
        setLoadingOverlay((prev) =>
          prev
            ? {
                ...prev,
                percent: p.percent,
                statusText: p.statusText,
                stage: p.stage,
              }
            : prev
        );
      },
      () => cancelled || loadingSessionRef.current !== sessionId
    ).then(({ alreadyCached, failedImageUrls, failedBgmIds }) => {
      if (cancelled || loadingSessionRef.current !== sessionId) return;
      const finalize = () =>
        finishLoadingReveal(sessionId, () => setBootReady(true), {
          settleDelayMs: alreadyCached ? 60 : 100,
          isCancelled: () => cancelled,
        });

      if (failedImageUrls.length > 0 || failedBgmIds.length > 0) {
        pendingLoadingFinalizeRef.current = finalize;
        setLoadingOverlay((prev) =>
          prev
            ? {
                ...prev,
                percent: 100,
                stage: 'verifying',
                statusText: 'Connection interrupted during asset verification.',
                failedImageUrls,
                failedBgmIds,
                retryingFailed: false,
              }
            : prev
        );
        return;
      }

      finalize();
    });

    return () => {
      cancelled = true;
    };
  }, [finishLoadingReveal]);

  // Update core progression state; the live checkpoint effect below persists the complete snapshot with exact dialogue position
  const persistState = useCallback((next: SavedProgress) => {
    const stamped: SavedProgress = { ...next, savedAt: new Date().toISOString() };
    setProgress(stamped);
  }, []);

  const startDialogue = useCallback((lines: DialogueLine[], ctx: DialogueQueueContext) => {
    setDialogueQueue(normalizeDialogueQueue(lines));
    setDialogueIdx(0);
    setDialogueCtx(ctx);
  }, []);

  const startReadyForHearingDialogue = useCallback(
    (targetProgress: SavedProgress) => {
      const targetDef = getCaseDefinition(targetProgress.caseId ?? 'case-01');
      const phase: 1 | 2 | 3 = targetProgress.investigationPhase ?? 1;
      const lines =
        phase === 3 && targetDef.readyForHearing3Dialogue
          ? targetDef.readyForHearing3Dialogue
          : phase === 2 && targetDef.readyForHearing2Dialogue
            ? targetDef.readyForHearing2Dialogue
            : targetDef.readyForHearing1Dialogue;
      startDialogue(lines, { kind: 'ready_for_hearing', hearingNumber: phase });
    },
    [startDialogue]
  );

  const findNextUnannouncedUnlockedZone = useCallback(
    (nextProgress: SavedProgress): InvestigationZone | null => {
      const phase = nextProgress.investigationPhase ?? 1;
      const announced = new Set<ZoneId>(deriveAnnouncedZoneUnlocks(nextProgress));
      for (const zone of caseDef.zones) {
        if ((zone.investigationPhase ?? 1) !== phase) continue;
        if (!zone.unlockDialogue?.length) continue;
        if (announced.has(zone.id)) continue;
        if (caseDef.isZoneUnlocked(zone, nextProgress)) {
          return zone;
        }
      }
      return null;
    },
    [caseDef]
  );

  const triggerZoneUnlockAnnouncement = useCallback(
    (zoneId: ZoneId, baseProgress: SavedProgress) => {
      const zone = caseDef.zones.find((z) => z.id === zoneId);
      if (!zone || !zone.unlockDialogue?.length) return;
      const announced = new Set<ZoneId>(deriveAnnouncedZoneUnlocks(baseProgress));
      if (announced.has(zoneId)) return;
      announced.add(zoneId);
      persistState({
        ...baseProgress,
        announcedZoneUnlockIds: Array.from(announced),
      });
      audioEngine.playEvidenceChime();
      startDialogue(zone.unlockDialogue, { kind: 'investigation_inline' });
    },
    [caseDef.zones, persistState, startDialogue]
  );

  const activeHearing =
    caseDef.crossExaminations[progress.currentHearingIndex] ?? caseDef.crossExaminations[0];
  const activeFollowUpStep: FollowUpStep | null = pendingFollowUp
    ? activeHearing.followUpSteps?.[followUpStepIdx] ?? null
    : null;

  const closePresentationModals = useCallback(() => {
    setCaseFileOpen(false);
    setCaseFilePresentMode(false);
    setCaseFilePresentContext('courtroom');
    setCaseFilePresentTarget('evidence');
    setEvidenceMatchModal(null);
    setForensicOpen(false);
    setFocusedEvidenceId(null);
    setFocusedReturnToPresent(false);
  }, []);

  const clearDeferredBannerResume = useCallback(() => {
    setDeferredBannerResume(null);
  }, []);

  const {
    labDialogueQueue,
    labDialogueIdx,
    pendingAutoHearingAfterLab,
    setPendingAutoHearingAfterLab,
    resetLabDialogueState,
    handleInspectHotspot,
    handleSelectTalkTopic,
    handlePresentEvidenceToWitness,
    handleCompleteEvidenceMatch,
    handleMoveZone,
    handleAdvanceLabDialogue,
    handleDiscoverClue,
    handleCompleteAssay,
    handleRunFtirComplete,
    handleToggleFlagFtirBand,
    handleRunChromatogramComplete,
    handleToggleFlagPeak,
    handleCrossReferenceMsds,
    handleInspectPid,
    handleFlagHardwareDefect,
    handleRunChemicalOverlay,
    handleToggleFlagDiscrepancy,
  } = useInvestigationHandlers({
    caseDef,
    activeCaseId,
    currentPhase,
    screen,
    progress,
    visitedZones,
    setVisitedZones,
    persistState,
    startDialogue,
    startReadyForHearingDialogue,
    runSceneTransition,
    triggerDramaFx,
    setForensicOpen,
    setForensicTab,
    onClearDeferredBannerResume: clearDeferredBannerResume,
    pendingMsdsSpotlightAfterLabDialogue,
    setPendingMsdsSpotlightAfterLabDialogue,
  });

  const {
    firePenaltyImpact,
    handlePressStatement,
    triggerWrongPresentationPenalty,
    handleFollowUpSubmit,
    handlePresentCharacterId,
    handlePresentEvidenceId,
  } = useCourtroomHandlers({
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
    onClosePresentationModals: closePresentationModals,
  });

  const lastTriggeredFxLineIdRef = useRef<string | null>(null);
  const currentDialogueLine = dialogueQueue ? dialogueQueue[dialogueIdx] : null;
  const hasPendingMidTrialGrant = Boolean(
    currentDialogueLine?.grantsEvidenceId &&
      !progress.discoveredEvidenceIds.includes(currentDialogueLine.grantsEvidenceId)
  );
  const isLoadingBlocking = Boolean(loadingOverlay && !loadingOverlay.exiting);
  const isOverlayPausingFx =
    isLoadingBlocking ||
    sceneTransition.phase !== 'hidden' ||
    Boolean(pendingEvidenceBanner) ||
    Boolean(pendingCharacterBanner) ||
    Boolean(pendingEquipmentBanner) ||
    Boolean(evidenceMatchModal) ||
    confirmHomeOpen;
  const isDialogueTypingPaused = isOverlayPausingFx || hasPendingMidTrialGrant;

  // Trigger FX, delayed credibility penalties, and mid-trial court exhibit grants whenever active dialogue line becomes visible
  useEffect(() => {
    if (!currentDialogueLine) {
      lastTriggeredFxLineIdRef.current = null;
      return;
    }
    if (isOverlayPausingFx) return;
    if (lastTriggeredFxLineIdRef.current === currentDialogueLine.id) return;
    lastTriggeredFxLineIdRef.current = currentDialogueLine.id;

    const newlyGrantedEvidenceId =
      currentDialogueLine.grantsEvidenceId &&
      !progress.discoveredEvidenceIds.includes(currentDialogueLine.grantsEvidenceId)
        ? currentDialogueLine.grantsEvidenceId
        : null;

    if (newlyGrantedEvidenceId) {
      persistState({
        ...progress,
        discoveredEvidenceIds: [...progress.discoveredEvidenceIds, newlyGrantedEvidenceId],
      });
      audioEngine.playEvidenceChime();
      setPendingEvidenceBanner({ evidenceId: newlyGrantedEvidenceId });
    }

    if (currentDialogueLine.triggersPenaltyImpact) {
      firePenaltyImpact(currentDialogueLine.id);
    }

    if (
      currentDialogueLine.shout ||
      currentDialogueLine.shake ||
      currentDialogueLine.flash ||
      currentDialogueLine.cutInSpeaker ||
      currentDialogueLine.sfx
    ) {
      const isHoldIt = currentDialogueLine.shout === 'HOLD_IT';
      const isBigShout =
        currentDialogueLine.shout === 'OBJECTION' ||
        currentDialogueLine.shout === 'TAKE_THAT' ||
        isHoldIt;
      triggerDramaFx({
        shout: currentDialogueLine.shout,
        shake: currentDialogueLine.shake ?? (isHoldIt ? 'heavy' : undefined),
        flash: currentDialogueLine.flash ?? isHoldIt,
        speedLines: isBigShout,
        cutInSpeaker: currentDialogueLine.cutInSpeaker,
        sfx: currentDialogueLine.sfx ?? (isHoldIt ? 'shout_holdit' : undefined),
        speakerId: currentDialogueLine.speakerId,
        mood: currentDialogueLine.mood,
      });
    }
  }, [
    currentDialogueLine,
    firePenaltyImpact,
    isOverlayPausingFx,
    persistState,
    progress,
    triggerDramaFx,
  ]);

  const isMenuScreen =
    screen === 'MENU_PRESS_ANY_KEY' ||
    screen === 'MENU_CASE_SELECT' ||
    screen === 'MENU_START_MODE';

  const isReadyForHearing =
    screen === 'INVESTIGATION' && caseDef.getReadiness(progress).isReadyForHearing;
  const nextFollowUpStep: FollowUpStep | null =
    dialogueCtx?.kind === 'objection_success'
      ? activeHearing.followUpSteps?.[0] ?? null
      : dialogueCtx?.kind === 'followup_success'
        ? activeHearing.followUpSteps?.[followUpStepIdx + 1] ?? null
        : null;
  const hasNextFollowUpStep = Boolean(nextFollowUpStep);
  const isFinalShowdownContext = Boolean(
    activeFollowUpStep?.isFinalShowdown || nextFollowUpStep?.isFinalShowdown
  );

  useAdaptiveBgm({
    bootReady,
    isMenuScreen,
    screen,
    activeCaseId,
    investigationPhase: currentPhase,
    isReadyForHearing,
    activeZone: progress.activeZone,
    forensicOpen,
    verdictStamp,
    dialogueCtx,
    dialogueQueue,
    dialogueIdx,
    showEpilogueSummary,
    activeFollowUpStep,
    hasNextFollowUpStep,
    isFinalShowdownContext,
    pendingFollowUp,
    currentHearingIndex: progress.currentHearingIndex,
    hearingPhase,
    hearingCount: caseDef.crossExaminations.length,
    transitionPhase: sceneTransition.phase,
  });

  // Continuously checkpoint exact screen, active dialogue line, testimony statement, and follow-up state to localStorage
  useEffect(() => {
    if (isMenuScreen) return;

    const activeDialogue =
      dialogueQueue && dialogueQueue.length > 0 && dialogueCtx
        ? {
            queue: dialogueQueue,
            index: Math.min(Math.max(0, dialogueIdx), dialogueQueue.length - 1),
            ctx: dialogueCtx,
          }
        : null;

    const snapshot: SavedProgress = {
      ...progress,
      caseId: activeCaseId,
      screen,
      activeDialogue,
      hearingPhase,
      statementIndex: statementIdx,
      pendingFollowUp,
      followUpStepIndex: followUpStepIdx,
      pendingMotiveProof: Boolean(activeFollowUpStep?.isFinalShowdown),
      witnessMoodOverride,
      showEpilogueSummary,
      visitedZones,
      savedAt: new Date().toISOString(),
    };

    saveProgress(snapshot);
  }, [
    activeCaseId,
    activeFollowUpStep?.isFinalShowdown,
    dialogueCtx,
    dialogueIdx,
    dialogueQueue,
    followUpStepIdx,
    hearingPhase,
    isMenuScreen,
    pendingFollowUp,
    progress,
    screen,
    showEpilogueSummary,
    statementIdx,
    visitedZones,
    witnessMoodOverride,
  ]);

  // MENU HANDLERS
  const commitStartNewCase = useCallback(
    (targetCaseId: CaseId = activeCaseId) => {
      const targetDef = getCaseDefinition(targetCaseId);
      const ranks = loadCampaignRanks();
      const fresh = createInitialProgress(targetCaseId, ranks[targetCaseId]);
      setSelectedCaseId(targetCaseId);
      setVisitedZones([targetDef.initialZone]);
      setHearingPhase('testimony_pass');
      setStatementIdx(0);
      setPendingFollowUp(false);
      setFollowUpStepIdx(0);
      setFollowUpFeedback(null);
      setWitnessMoodOverride(null);
      setShowEpilogueSummary(false);
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentContext('courtroom');
      setCaseFilePresentTarget('evidence');
      setCaseFileLaunchTarget(null);
      setEvidenceMatchModal(null);
      setForensicOpen(false);
      setFocusedEvidenceId(null);
      setFocusedReturnToPresent(false);
      setVerdictStamp(null);
      setConfettiActive(false);
      resetLabDialogueState();
      setPendingEvidenceBanner(null);
      setPendingCharacterBanner(null);
      setPendingEquipmentBanner(null);
      setDeferredBannerResume(null);
      setActiveSpotlight(null);
      setPendingMsdsSpotlightAfterLabDialogue(false);
      setMayaHintOpen(false);
      setScreen('STORY_PROLOGUE');
      persistState(fresh);
      startDialogue(targetDef.prologueDialogue, { kind: 'prologue' });
    },
    [
      activeCaseId,
      persistState,
      resetLabDialogueState,
      setConfettiActive,
      setVerdictStamp,
      startDialogue,
    ]
  );

  const commitContinueCase = useCallback(
    (targetCaseId: CaseId = selectedCaseId) => {
      const loaded = loadSavedProgress(targetCaseId);
      if (!loaded) {
        commitStartNewCase(targetCaseId);
        return;
      }

      const loadedDef = getCaseDefinition(targetCaseId);
      setSelectedCaseId(targetCaseId);

      const restoredScreen: GameScreen =
        loaded.screen === 'MENU_PRESS_ANY_KEY' ||
        loaded.screen === 'MENU_CASE_SELECT' ||
        loaded.screen === 'MENU_START_MODE'
          ? 'STORY_PROLOGUE'
          : loaded.screen;

      const clampedHearingIndex = Math.min(
        Math.max(0, loaded.currentHearingIndex),
        Math.max(0, loadedDef.crossExaminations.length - 1)
      );
      const normalizedLoaded: SavedProgress =
        clampedHearingIndex !== loaded.currentHearingIndex
          ? { ...loaded, currentHearingIndex: clampedHearingIndex }
          : loaded;

      const loadedHearing =
        loadedDef.crossExaminations[clampedHearingIndex] ?? loadedDef.crossExaminations[0];
      const maxStepIdx = Math.max(0, (loadedHearing.followUpSteps?.length ?? 1) - 1);
      const restoredPendingFollowUp = Boolean(
        normalizedLoaded.pendingFollowUp || normalizedLoaded.pendingMotiveProof
      );
      const restoredStepIdx =
        typeof normalizedLoaded.followUpStepIndex === 'number'
          ? Math.min(Math.max(0, normalizedLoaded.followUpStepIndex), maxStepIdx)
          : normalizedLoaded.pendingMotiveProof
            ? maxStepIdx
            : 0;

      setProgress(normalizedLoaded);
      setVisitedZones(
        loaded.visitedZones && loaded.visitedZones.length > 0
          ? loaded.visitedZones
          : [loaded.activeZone]
      );
      setHearingPhase(loaded.hearingPhase ?? 'testimony_pass');
      setStatementIdx(
        typeof loaded.statementIndex === 'number' ? Math.max(0, loaded.statementIndex) : 0
      );
      setPendingFollowUp(restoredPendingFollowUp);
      setFollowUpStepIdx(restoredStepIdx);
      setFollowUpFeedback(null);
      setWitnessMoodOverride(loaded.witnessMoodOverride ?? null);
      setShowEpilogueSummary(
        typeof loaded.showEpilogueSummary === 'boolean'
          ? loaded.showEpilogueSummary
          : restoredScreen === 'EPILOGUE_VERDICT' && !loaded.activeDialogue
      );
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentContext('courtroom');
      setCaseFilePresentTarget('evidence');
      setCaseFileLaunchTarget(null);
      setEvidenceMatchModal(null);
      setForensicOpen(false);
      setFocusedEvidenceId(null);
      setFocusedReturnToPresent(false);
      setVerdictStamp(null);
      setConfettiActive(false);
      resetLabDialogueState();
      setPendingEvidenceBanner(null);
      setPendingCharacterBanner(null);
      setPendingEquipmentBanner(null);
      setDeferredBannerResume(null);
      setActiveSpotlight(null);
      setPendingMsdsSpotlightAfterLabDialogue(false);
      setMayaHintOpen(false);
      setScreen(restoredScreen);

      // 1. Exact saved mid-dialogue checkpoint
      if (
        loaded.activeDialogue &&
        Array.isArray(loaded.activeDialogue.queue) &&
        loaded.activeDialogue.queue.length > 0 &&
        loaded.activeDialogue.ctx
      ) {
        const refreshedQueue = normalizeDialogueQueue(
          reconcileSavedDialogueQueue(loadedDef, loaded.activeDialogue.queue)
        );
        const clampedIdx = Math.min(
          Math.max(0, loaded.activeDialogue.index),
          refreshedQueue.length - 1
        );
        setDialogueQueue(refreshedQueue);
        setDialogueIdx(clampedIdx);
        setDialogueCtx(loaded.activeDialogue.ctx);
        return;
      }

      const loadedPhase: 1 | 2 | 3 = loaded.investigationPhase ?? 1;

      // 2. Explicitly saved with no active dialogue
      if (loaded.activeDialogue === null) {
        if (restoredScreen === 'STORY_PROLOGUE') {
          startDialogue(loadedDef.prologueDialogue, { kind: 'prologue' });
        } else if (restoredScreen === 'MID_DIALOGUE') {
          const nextPhase: 2 | 3 = loadedPhase === 2 ? 3 : 2;
          const midLines =
            nextPhase === 3 && loadedDef.midDialogue2
              ? loadedDef.midDialogue2
              : loadedDef.midDialogue ?? [];
          startDialogue(midLines, { kind: 'mid_dialogue', nextPhase });
        } else if (restoredScreen === 'HEARING_LOBBY') {
          const hNum: 1 | 2 | 3 = loadedPhase === 3 ? 3 : loadedPhase === 2 ? 2 : 1;
          const lobbyLines =
            hNum === 3 && loadedDef.hearing3LobbyDialogue
              ? loadedDef.hearing3LobbyDialogue
              : hNum === 2 && loadedDef.hearing2LobbyDialogue
                ? loadedDef.hearing2LobbyDialogue
                : loadedDef.hearing1LobbyDialogue;
          startDialogue(lobbyLines, { kind: 'hearing_lobby', hearingNumber: hNum });
        } else if (restoredScreen === 'HEARING_INTERMISSION') {
          const nextIdx = Math.min(
            clampedHearingIndex + 1,
            loadedDef.crossExaminations.length - 1
          );
          const intermissionLines = loadedHearing.intermissionAfter;
          if (intermissionLines && intermissionLines.length > 0) {
            startDialogue(intermissionLines, {
              kind: 'intermission',
              nextHearingIndex: nextIdx,
            });
          } else {
            const targetHearing =
              loadedDef.crossExaminations[nextIdx] ?? loadedDef.crossExaminations[0];
            setScreen('CROSS_EXAMINATION');
            setHearingPhase('testimony_pass');
            startDialogue(targetHearing.introDialogue, { kind: 'hearing_intro' });
          }
        } else if (restoredScreen === 'EPILOGUE_VERDICT' && !loaded.showEpilogueSummary) {
          startDialogue(loadedDef.epilogueDialogue, { kind: 'epilogue' });
        } else if (
          restoredScreen === 'INVESTIGATION' &&
          loadedDef.getReadiness(loaded).isReadyForHearing
        ) {
          const readyLines =
            loadedPhase === 3 && loadedDef.readyForHearing3Dialogue
              ? loadedDef.readyForHearing3Dialogue
              : loadedPhase === 2 && loadedDef.readyForHearing2Dialogue
                ? loadedDef.readyForHearing2Dialogue
                : loadedDef.readyForHearing1Dialogue;
          startDialogue(readyLines, { kind: 'ready_for_hearing', hearingNumber: loadedPhase });
        } else {
          setDialogueQueue(null);
          setDialogueIdx(0);
          setDialogueCtx(null);
        }
        return;
      }

      // 3. Backward-compatible fallback for older saves without activeDialogue
      if (restoredScreen === 'STORY_PROLOGUE') {
        startDialogue(loadedDef.prologueDialogue, { kind: 'prologue' });
      } else if (restoredScreen === 'MID_DIALOGUE') {
        const nextPhase: 2 | 3 = loadedPhase === 2 ? 3 : 2;
        const midLines =
          nextPhase === 3 && loadedDef.midDialogue2
            ? loadedDef.midDialogue2
            : loadedDef.midDialogue ?? [];
        startDialogue(midLines, { kind: 'mid_dialogue', nextPhase });
      } else if (restoredScreen === 'INVESTIGATION') {
        setDialogueQueue(null);
        setDialogueIdx(0);
        setDialogueCtx(null);
      } else if (restoredScreen === 'HEARING_LOBBY') {
        const hNum: 1 | 2 | 3 = loadedPhase === 3 ? 3 : loadedPhase === 2 ? 2 : 1;
        const lobbyLines =
          hNum === 3 && loadedDef.hearing3LobbyDialogue
            ? loadedDef.hearing3LobbyDialogue
            : hNum === 2 && loadedDef.hearing2LobbyDialogue
              ? loadedDef.hearing2LobbyDialogue
              : loadedDef.hearing1LobbyDialogue;
        startDialogue(lobbyLines, { kind: 'hearing_lobby', hearingNumber: hNum });
      } else if (restoredScreen === 'EPILOGUE_VERDICT') {
        setShowEpilogueSummary(true);
        setDialogueQueue(null);
        setDialogueIdx(0);
        setDialogueCtx(null);
      } else if (restoredScreen === 'GAME_OVER') {
        setDialogueQueue(null);
        setDialogueIdx(0);
        setDialogueCtx(null);
      } else {
        const targetHearing =
          loadedDef.crossExaminations[clampedHearingIndex] ??
          loadedDef.crossExaminations[0];
        setScreen('CROSS_EXAMINATION');
        setHearingPhase('testimony_pass');
        startDialogue(targetHearing.introDialogue, { kind: 'hearing_intro' });
      }
    },
    [
      commitStartNewCase,
      resetLabDialogueState,
      selectedCaseId,
      setConfettiActive,
      setVerdictStamp,
      startDialogue,
    ]
  );

  const launchCaseWithLoading = useCallback(
    (targetCaseId: CaseId, mode: 'new' | 'continue') => {
      const targetSummary = getCaseSummary(targetCaseId);
      const savedForCase = mode === 'continue' ? loadSavedProgress(targetCaseId) : null;
      clearLoadingTimers();
      const sessionId = ++loadingSessionRef.current;

      setLoadingOverlay({
        mode: 'case',
        kicker: `${targetSummary.episodeNumber} · ${targetSummary.incidentDate}`,
        title: targetSummary.title,
        subtitle: targetSummary.facility,
        percent: 0,
        statusText: INITIAL_CASE_LAUNCH_STATUS_TEXT,
        stage: 'bundle',
        exiting: false,
      });

      void preloadCaseAssets(
        targetCaseId,
        mode,
        savedForCase,
        (p) => {
          if (loadingSessionRef.current !== sessionId) return;
          setLoadingOverlay((prev) =>
            prev
              ? {
                  ...prev,
                  percent: p.percent,
                  statusText: p.statusText,
                  stage: p.stage,
                }
              : prev
          );
        },
        () => loadingSessionRef.current !== sessionId
      ).then(({ alreadyCached, failedImageUrls, failedBgmIds }) => {
        if (loadingSessionRef.current !== sessionId) return;
        const finalize = () =>
          finishLoadingReveal(
            sessionId,
            () => {
              setCaseBundleVersion((v) => v + 1);
              if (mode === 'continue') {
                commitContinueCase(targetCaseId);
              } else {
                commitStartNewCase(targetCaseId);
              }
            },
            { settleDelayMs: alreadyCached ? 60 : 100 }
          );

        if (failedImageUrls.length > 0 || failedBgmIds.length > 0) {
          pendingLoadingFinalizeRef.current = finalize;
          setLoadingOverlay((prev) =>
            prev
              ? {
                  ...prev,
                  percent: 100,
                  stage: 'verifying',
                  statusText: 'Connection interrupted during asset verification.',
                  failedImageUrls,
                  failedBgmIds,
                  retryingFailed: false,
                }
              : prev
          );
          return;
        }

        finalize();
      });
    },
    [clearLoadingTimers, commitContinueCase, commitStartNewCase, finishLoadingReveal]
  );

  const returnHomeWithLoading = useCallback(
    (options?: { persistCurrent?: boolean }) => {
      if (options?.persistCurrent) {
        persistState(progress);
      }
      clearLoadingTimers();
      const sessionId = ++loadingSessionRef.current;

      setConfirmHomeOpen(false);
      setForensicOpen(false);
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentContext('courtroom');
      setCaseFilePresentTarget('evidence');
      setCaseFileLaunchTarget(null);
      setEvidenceMatchModal(null);
      setMayaHintOpen(false);
      setActiveSpotlight(null);
      setPendingEvidenceBanner(null);
      setPendingCharacterBanner(null);
      setPendingEquipmentBanner(null);
      setDeferredBannerResume(null);
      setPendingMsdsSpotlightAfterLabDialogue(false);
      setFocusedEvidenceId(null);
      setFocusedReturnToPresent(false);
      setVerdictStamp(null);
      setConfettiActive(false);
      setShowEpilogueSummary(false);
      setDialogueQueue(null);
      setDialogueIdx(0);
      setDialogueCtx(null);
      resetLabDialogueState();

      setLoadingOverlay({
        mode: 'home',
        kicker: 'Chemical Safety Board · Case Archive',
        title: 'Returning to Case Archive',
        subtitle: 'Alex Chen: Ace Engineer',
        percent: 0,
        statusText: INITIAL_RETURN_HOME_STATUS_TEXT,
        stage: 'preparing',
        exiting: false,
      });

      evictCaseImageCache();

      void preloadBootAssets(
        (p) => {
          if (loadingSessionRef.current !== sessionId) return;
          setLoadingOverlay((prev) =>
            prev
              ? {
                  ...prev,
                  percent: p.percent,
                  statusText: p.statusText,
                  stage: p.stage,
                }
              : prev
          );
        },
        () => loadingSessionRef.current !== sessionId
      ).then(({ alreadyCached, failedImageUrls, failedBgmIds }) => {
        if (loadingSessionRef.current !== sessionId) return;
        const finalize = () =>
          finishLoadingReveal(sessionId, () => setScreen('MENU_CASE_SELECT'), {
            settleDelayMs: alreadyCached ? 100 : 140,
          });

        if (failedImageUrls.length > 0 || failedBgmIds.length > 0) {
          pendingLoadingFinalizeRef.current = finalize;
          setLoadingOverlay((prev) =>
            prev
              ? {
                  ...prev,
                  percent: 100,
                  stage: 'verifying',
                  statusText: 'Connection interrupted during asset verification.',
                  failedImageUrls,
                  failedBgmIds,
                  retryingFailed: false,
                }
              : prev
          );
          return;
        }

        finalize();
      });
    },
    [
      clearLoadingTimers,
      finishLoadingReveal,
      persistState,
      progress,
      resetLabDialogueState,
      setConfettiActive,
      setVerdictStamp,
    ]
  );

  const handleStartNewCase = useCallback(
    (targetCaseId: CaseId = activeCaseId) => {
      launchCaseWithLoading(targetCaseId, 'new');
    },
    [activeCaseId, launchCaseWithLoading]
  );

  const handleContinueCase = useCallback(
    (targetCaseId: CaseId = selectedCaseId) => {
      launchCaseWithLoading(targetCaseId, 'continue');
    },
    [launchCaseWithLoading, selectedCaseId]
  );

  const enterHearingPhase = useCallback(
    (baseProgress: SavedProgress, hearingNumber: 1 | 2 | 3 = 1) => {
      const targetCaseId: CaseId = baseProgress.caseId ?? 'case-01';
      const targetDef = getCaseDefinition(targetCaseId);
      const session = targetDef.hearingSessions[hearingNumber] ?? targetDef.hearingSessions[1]!;
      const lobbyLines =
        hearingNumber === 3 && targetDef.hearing3LobbyDialogue
          ? targetDef.hearing3LobbyDialogue
          : hearingNumber === 2 && targetDef.hearing2LobbyDialogue
            ? targetDef.hearing2LobbyDialogue
            : targetDef.hearing1LobbyDialogue;

      runSceneTransition({
        tag: session.curtainTag,
        title: session.curtainTitle,
        verifyAssets: () =>
          verifySceneAssets({
            imageUrls: [
              ASSETS.courthouseCorridorBg,
              ASSETS.courtroomBg,
              ...getSpeakerImageUrls(['alex', 'maya', 'sterling', 'judge']),
            ],
            bgmIds: ['lobby', 'court_opening'],
          }),
        onSwap: () => {
          const next: SavedProgress = {
            ...baseProgress,
            screen: 'HEARING_LOBBY',
            investigationPhase: targetCaseId === 'case-01' ? baseProgress.investigationPhase : hearingNumber,
            credibility: targetCaseId === 'case-01' ? baseProgress.credibility : 5,
            discoveredEvidenceIds: Array.from(
              new Set([...baseProgress.discoveredEvidenceIds, ...session.guaranteedExhibitIds])
            ),
            currentHearingIndex: session.startIndex,
          };
          persistState(next);
          setScreen('HEARING_LOBBY');
          startDialogue(lobbyLines, {
            kind: 'hearing_lobby',
            hearingNumber: targetCaseId === 'case-01' ? 1 : hearingNumber,
          });
        },
      });
    },
    [persistState, runSceneTransition, startDialogue]
  );

  const beginCrossExamination = useCallback(
    (hearingIndex: number, baseProgress: SavedProgress, withTransition = true) => {
      const targetDef = getCaseDefinition(baseProgress.caseId ?? 'case-01');
      const hearing =
        targetDef.crossExaminations[hearingIndex] ?? targetDef.crossExaminations[0];
      const doStart = () => {
        const next: SavedProgress = {
          ...baseProgress,
          screen: 'CROSS_EXAMINATION',
          currentHearingIndex: hearingIndex,
        };
        persistState(next);
        setScreen('CROSS_EXAMINATION');
        setHearingPhase('testimony_pass');
        setStatementIdx(0);
        setPendingFollowUp(false);
        setFollowUpStepIdx(0);
        setFollowUpFeedback(null);
        setWitnessMoodOverride(null);
        setVerdictStamp(null);
        setConfettiActive(false);
        setCaseFileOpen(false);
        setCaseFilePresentMode(false);
        setForensicOpen(false);
        setMayaHintOpen(false);
        setFocusedEvidenceId(null);
        setFocusedReturnToPresent(false);

        startDialogue(hearing.introDialogue, { kind: 'hearing_intro' });
      };

      if (!withTransition) {
        doStart();
        return;
      }

      runSceneTransition({
        tag: hearing.transitionTag ?? `TESTIMONY ${hearingIndex + 1}`,
        title: hearing.transitionTitle ?? hearing.title,
        verifyAssets: () =>
          verifySceneAssets({
            imageUrls: [
              ASSETS.courtroomBg,
              ...getSpeakerImageUrls([hearing.witnessId, 'alex', 'maya', 'sterling', 'judge']),
            ],
            bgmIds: ['court_opening'],
          }),
        onSwap: doStart,
      });
    },
    [persistState, runSceneTransition, setConfettiActive, setVerdictStamp, startDialogue]
  );

  const openFollowUpTool = useCallback((step: FollowUpStep) => {
    setFocusedEvidenceId(null);
    setFocusedReturnToPresent(false);
    if (step.tool === 'case_file_profile') {
      setForensicOpen(false);
      setCaseFileLaunchTarget({ tab: 'profiles' });
      setCaseFilePresentContext('courtroom');
      setCaseFilePresentTarget('profiles');
      setCaseFilePresentMode(true);
      setCaseFileOpen(true);
    } else if (step.tool === 'case_file') {
      setForensicOpen(false);
      setCaseFileLaunchTarget(null);
      setCaseFilePresentContext('courtroom');
      setCaseFilePresentTarget('evidence');
      setCaseFilePresentMode(true);
      setCaseFileOpen(true);
    } else if (step.tool === 'workbench_physical' || step.tool === 'workbench_chemical') {
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentTarget('evidence');
      setForensicTab('workbench');
      setForensicOpen(true);
    } else if (step.tool === 'pid') {
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentTarget('evidence');
      setForensicTab('pid');
      setForensicOpen(true);
    } else if (step.tool === 'msds') {
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentTarget('evidence');
      setForensicTab('msds');
      setForensicOpen(true);
    } else if (step.tool === 'assays') {
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentTarget('evidence');
      setForensicTab('assays');
      setForensicOpen(true);
    } else if (step.tool === 'ftir') {
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentTarget('evidence');
      setForensicTab('ftir');
      setForensicOpen(true);
    } else {
      setCaseFileOpen(false);
      setCaseFilePresentMode(false);
      setCaseFilePresentTarget('evidence');
      setForensicTab('gcms');
      setForensicOpen(true);
    }
  }, []);

  const openForensicLabWithTransition = useCallback(
    (configure?: () => void) => {
      if (sceneTransition.phase !== 'hidden') return;
      if (screen === 'INVESTIGATION' && !forensicOpen) {
        runSceneTransition({
          tag: 'FORENSIC LAB',
          title: 'Analytical Bench & Instruments',
          verifyAssets: () =>
            verifySceneAssets({
              bgmIds: ['deduction'],
            }),
          onSwap: () => {
            configure?.();
            setForensicOpen(true);
          },
        });
        return;
      }
      configure?.();
      setForensicOpen(true);
    },
    [forensicOpen, runSceneTransition, sceneTransition.phase, screen]
  );

  const closeForensicLabWithTransition = useCallback(
    (opts?: { onSwapExtra?: () => void; onReveal?: () => void }) => {
      if (sceneTransition.phase !== 'hidden') return;
      const doClose = () => {
        setForensicOpen(false);
        setFocusedEvidenceId(null);
        setFocusedReturnToPresent(false);
        opts?.onSwapExtra?.();
      };
      if (screen === 'INVESTIGATION' && forensicOpen) {
        const activeZoneObj = caseDef.zones.find((z) => z.id === progress.activeZone);
        const zoneTitle = activeZoneObj?.name ?? caseDef.unitLabel;
        const zoneBgm = resolveInvestigationZoneBgm(progress.activeZone, currentPhase);
        runSceneTransition({
          tag: 'PLANT INVESTIGATION',
          title: zoneTitle,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [
                activeZoneObj?.backdropImage,
                ...getSpeakerImageUrls([activeZoneObj?.presentNpcId, 'alex', 'maya']),
              ],
              bgmIds: [zoneBgm],
            }),
          onSwap: doClose,
          onReveal: opts?.onReveal,
        });
        return;
      }
      doClose();
      opts?.onReveal?.();
    },
    [
      caseDef.unitLabel,
      caseDef.zones,
      currentPhase,
      forensicOpen,
      progress.activeZone,
      runSceneTransition,
      sceneTransition.phase,
      screen,
    ]
  );

  const handleFinishTestimonyPass = useCallback(() => {
    const hearing =
      caseDef.crossExaminations[progress.currentHearingIndex] ?? caseDef.crossExaminations[0];
    const needsTutorial =
      !isCase02 &&
      !isCase03 &&
      !isCase04 &&
      progress.currentHearingIndex === 0 &&
      !progress.seenTutorials.crossExamination;

    if (needsTutorial) {
      persistState({
        ...progress,
        seenTutorials: { ...progress.seenTutorials, crossExamination: true },
      });
    }

    const courtroomTutorial = caseDef.tutorials?.courtroom ?? SHARED_COURTROOM_TUTORIAL;
    const lines = needsTutorial
      ? [...hearing.postTestimonyChat, ...courtroomTutorial]
      : hearing.postTestimonyChat;

    startDialogue(lines, { kind: 'bench_chat' });
  }, [
    caseDef.crossExaminations,
    caseDef.tutorials?.courtroom,
    isCase02,
    isCase03,
    isCase04,
    persistState,
    progress,
    startDialogue,
  ]);

  const metCharacterIds = deriveMetCharacters(progress);

  // DIALOGUE ADVANCE ENGINE
  const advanceDialogueCore = useCallback(
    (skipCharacterCheck = false) => {
      if (
        !dialogueQueue ||
        !dialogueCtx ||
        pendingEvidenceBanner ||
        pendingEquipmentBanner ||
        isLoadingBlocking ||
        sceneTransition.phase !== 'hidden'
      ) {
        return;
      }

      // Show "Character Added to Case File" right after an eligible character's tagged name-introduction line finishes
      if (!skipCharacterCheck) {
        if (pendingCharacterBanner) return;
        const finishedLine = dialogueQueue[dialogueIdx];
        const introducedId = finishedLine?.introducesCharacterId;
        const isEligibleCaseFileChar =
          introducedId !== undefined &&
          introducedId !== 'narrator' &&
          introducedId !== 'judge' &&
          caseDef.profileOrder.includes(introducedId);
        if (
          introducedId !== undefined &&
          isEligibleCaseFileChar &&
          !metCharacterIds.includes(introducedId)
        ) {
          const nextMet = Array.from(new Set<SpeakerId>([...metCharacterIds, introducedId]));
          persistState({
            ...progress,
            metCharacterIds: nextMet,
          });
          audioEngine.playEvidenceChime();
          setPendingCharacterBanner({
            speakerId: introducedId,
            resumeAfter: 'advance_dialogue',
          });
          return;
        }
      }

      if (dialogueIdx + 1 < dialogueQueue.length) {
        const nextLine = dialogueQueue[dialogueIdx + 1];
        if (dialogueCtx.kind === 'hearing_lobby' && nextLine.id === 'lob-1') {
          runSceneTransition({
            tag: 'DECEMBER 18, 2023 · 09:45 AM',
            title: 'CSB Safety Hearing Room',
            verifyAssets: () =>
              verifySceneAssets({
                imageUrls: [
                  ASSETS.courtroomBg,
                  ...getSpeakerImageUrls(['alex', 'maya', 'sterling', 'judge']),
                ],
                bgmIds: ['court_opening'],
              }),
            onSwap: () => setDialogueIdx((i) => i + 1),
          });
          return;
        }
        if (dialogueCtx.kind === 'epilogue' && nextLine.id === 'epi-9') {
          setConfettiActive(false);
          runSceneTransition({
            tag: 'DECEMBER 18, 2023 · 11:24 AM',
            title: 'Courthouse Corridor',
            verifyAssets: () =>
              verifySceneAssets({
                imageUrls: [
                  ASSETS.courthouseCorridorBg,
                  ...getSpeakerImageUrls(['alex', 'maya', 'sterling']),
                ],
                bgmIds: ['sterling'],
              }),
            onSwap: () => setDialogueIdx((i) => i + 1),
          });
          return;
        }
        setDialogueIdx((i) => i + 1);
        return;
      }

      // Queue Finished -> Execute Context Transition
      // Keep the final cutscene line frozen while any fade-to-black curtain fades in;
      // only clear immediately for same-screen handoffs without a black curtain.
      const finishedCtx = dialogueCtx;
      const clearDialogue = () => {
        setDialogueQueue(null);
        setDialogueIdx(0);
        setDialogueCtx(null);
      };

      if (finishedCtx.kind === 'prologue') {
        const initialZoneObj =
          caseDef.zones.find((z) => z.id === caseDef.initialZone) ?? caseDef.zones[0];
        const initialZoneBgm = resolveInvestigationZoneBgm(caseDef.initialZone, 1);
        runSceneTransition({
          tag: caseDef.prologueExitCurtain.tag,
          title: caseDef.prologueExitCurtain.title,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [
                initialZoneObj.backdropImage,
                ...getSpeakerImageUrls([initialZoneObj.presentNpcId, 'alex', 'maya']),
              ],
              bgmIds: [initialZoneBgm],
            }),
          onSwap: () => {
            const next: SavedProgress = {
              ...progress,
              screen: 'INVESTIGATION',
              investigationPhase: 1,
              activeZone: caseDef.initialZone,
              seenTutorials: { ...progress.seenTutorials, investigation: true },
            };
            persistState(next);
            setScreen('INVESTIGATION');
            const invTutorial = caseDef.tutorials?.investigation ?? SHARED_INVESTIGATION_TUTORIAL;
            const introLines =
              isCase02 || isCase03 || isCase04
                ? initialZoneObj.entryDialogue
                : [...initialZoneObj.entryDialogue, ...invTutorial];
            startDialogue(introLines, { kind: 'investigation_inline' });
          },
        });
        return;
      }

      if (finishedCtx.kind === 'investigation_inline') {
        if (finishedCtx.openLabAfter && !finishedCtx.acquiredEvidenceId) {
          const openSpec = finishedCtx.openLabAfter;
          openForensicLabWithTransition(() => {
            clearDialogue();
            setFocusedEvidenceId(null);
            setFocusedReturnToPresent(false);
            if (openSpec.workbenchSubMode) {
              setWorkbenchSubMode(openSpec.workbenchSubMode);
            }
            setForensicTab(openSpec.tab);
          });
          return;
        }
        clearDialogue();
        if (finishedCtx.acquiredEvidenceId) {
          audioEngine.playEvidenceChime();
          setPendingEvidenceBanner({
            evidenceId: finishedCtx.acquiredEvidenceId,
            afterAction: finishedCtx.afterAction,
          });
          return;
        }
        if (finishedCtx.afterAction === 'ready_for_hearing') {
          startReadyForHearingDialogue(progress);
          return;
        }
        if (
          !isCase02 &&
          !isCase03 &&
          !isCase04 &&
          finishedCtx.afterAction === 'gcms_tutorial' &&
          !progress.seenSpotlights?.gcms &&
          caseDef.tutorials?.gcmsIntro
        ) {
          startDialogue(caseDef.tutorials.gcmsIntro, {
            kind: 'investigation_inline',
            openLabAfter: { tab: 'gcms', evidenceId: 'ev_gcms_report' },
          });
          return;
        }
        if (
          isCase02 &&
          finishedCtx.afterAction === 'ftir_tutorial' &&
          !progress.seenSpotlights?.ftir &&
          caseDef.tutorials?.ftirIntro
        ) {
          if (caseDef.getReadiness(progress).isReadyForHearing) {
            setPendingAutoHearingAfterLab(true);
          }
          if (!introducedEquipmentIds.includes('ftir')) {
            audioEngine.playEvidenceChime();
            setPendingEquipmentBanner({
              queue: ['ftir'],
              openFtirTutorialAfter: true,
            });
            return;
          }
          startDialogue(caseDef.tutorials.ftirIntro, {
            kind: 'investigation_inline',
            openLabAfter: { tab: 'ftir' },
          });
          return;
        }
        if (
          isCase03 &&
          finishedCtx.afterAction === 'assays_tutorial' &&
          !progress.seenSpotlights?.assays &&
          caseDef.tutorials?.assaysIntro
        ) {
          if (caseDef.getReadiness(progress).isReadyForHearing) {
            setPendingAutoHearingAfterLab(true);
          }
          if (!introducedEquipmentIds.includes('assays')) {
            audioEngine.playEvidenceChime();
            setPendingEquipmentBanner({
              queue: ['assays'],
              openAssaysTutorialAfter: true,
            });
            return;
          }
          startDialogue(caseDef.tutorials.assaysIntro, {
            kind: 'investigation_inline',
            openLabAfter: { tab: 'assays' },
          });
          return;
        }
        if (
          isCase04 &&
          finishedCtx.afterAction === 'workbench_physical_tutorial' &&
          !progress.seenSpotlights?.workbenchPhysical &&
          caseDef.tutorials?.workbenchPhysicalIntro
        ) {
          if (caseDef.getReadiness(progress).isReadyForHearing) {
            setPendingAutoHearingAfterLab(true);
          }
          startDialogue(caseDef.tutorials.workbenchPhysicalIntro, {
            kind: 'investigation_inline',
            openLabAfter: { tab: 'workbench', workbenchSubMode: 'physical' },
          });
          return;
        }
        if (
          isCase04 &&
          finishedCtx.afterAction === 'workbench_chemical_tutorial' &&
          !progress.seenSpotlights?.workbenchChemical &&
          caseDef.tutorials?.workbenchChemicalIntro
        ) {
          if (caseDef.getReadiness(progress).isReadyForHearing) {
            setPendingAutoHearingAfterLab(true);
          }
          startDialogue(caseDef.tutorials.workbenchChemicalIntro, {
            kind: 'investigation_inline',
            openLabAfter: { tab: 'workbench', workbenchSubMode: 'chemical' },
          });
          return;
        }
        if (
          !isCase02 &&
          !isCase03 &&
          !isCase04 &&
          finishedCtx.afterAction === 'forensic_tutorial' &&
          !progress.seenTutorials.forensicLab
        ) {
          const next: SavedProgress = {
            ...progress,
            seenTutorials: { ...progress.seenTutorials, forensicLab: true },
          };
          persistState(next);
          startDialogue(caseDef.tutorials?.forensicLab ?? SHARED_FORENSIC_LAB_TUTORIAL, {
            kind: 'investigation_inline',
            openLabAfter: { tab: 'samples' },
            afterAction: caseDef.getReadiness(next).isReadyForHearing
              ? 'ready_for_hearing'
              : undefined,
          });
        }
        return;
      }

      if (finishedCtx.kind === 'ready_for_hearing') {
        audioEngine.playGavel();
        enterHearingPhase(progress, finishedCtx.hearingNumber ?? currentPhase);
        return;
      }

      if (finishedCtx.kind === 'hearing_lobby') {
        const hNum: 1 | 2 | 3 = finishedCtx.hearingNumber ?? 1;
        const startIndex = caseDef.hearingSessions[hNum]?.startIndex ?? 0;
        beginCrossExamination(startIndex, progress);
        return;
      }

      if (finishedCtx.kind === 'hearing_intro') {
        clearDialogue();
        setHearingPhase('testimony_pass');
        setStatementIdx(0);
        triggerBumper('WITNESS_TESTIMONY');
        return;
      }

      if (finishedCtx.kind === 'bench_chat') {
        const steadyCeTrack = resolveSteadyCrossExamTrack(
          progress.currentHearingIndex,
          caseDef.crossExaminations.length
        );
        runSceneTransition({
          tag: 'CROSS-EXAMINATION',
          title: activeHearing.title,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [
                ASSETS.courtroomBg,
                ...getSpeakerImageUrls([activeHearing.witnessId, 'alex', 'maya', 'sterling', 'judge']),
              ],
              bgmIds: [steadyCeTrack],
            }),
          onSwap: () => {
            clearDialogue();
            setHearingPhase('cross_exam');
            setStatementIdx(0);
          },
          onReveal: () => {
            triggerBumper('CROSS_EXAMINATION');
          },
        });
        return;
      }

      if (finishedCtx.kind === 'press') {
        clearDialogue();
        if (finishedCtx.triggersPressAllAdvance && activeHearing.afterPressAllDialogue?.length) {
          startDialogue(activeHearing.afterPressAllDialogue, {
            kind: 'press_all_advance',
            nextHearingIndex: progress.currentHearingIndex + 1,
          });
          return;
        }
        if (finishedCtx.unlocksStatementId) {
          const targetId = finishedCtx.unlocksStatementId;
          const alreadyUnlocked = progress.unlockedStatementIds.includes(targetId);
          const next: SavedProgress = alreadyUnlocked
            ? progress
            : {
                ...progress,
                unlockedStatementIds: [...progress.unlockedStatementIds, targetId],
              };
          if (!alreadyUnlocked) {
            persistState(next);
          }
          const curHearing = caseDef.crossExaminations[progress.currentHearingIndex];
          const nextVisible = curHearing.statements.filter(
            (s) =>
              !s.unlockedByPressStatementId ||
              next.unlockedStatementIds.includes(s.id)
          );
          const unlockedIdx = nextVisible.findIndex((s) => s.id === targetId);
          if (unlockedIdx >= 0) setStatementIdx(unlockedIdx);
        }
        return;
      }

      if (finishedCtx.kind === 'press_all_advance') {
        const nextIdx = finishedCtx.nextHearingIndex ?? progress.currentHearingIndex + 1;
        beginCrossExamination(nextIdx, progress);
        return;
      }

      if (finishedCtx.kind === 'objection_success') {
        const steps = activeHearing.followUpSteps ?? [];
        if (steps.length > 0) {
          clearDialogue();
          setPendingFollowUp(true);
          setFollowUpStepIdx(0);
          setFollowUpFeedback(null);
          openFollowUpTool(steps[0]);
        } else if (activeHearing.dismissHearingAfter && activeHearing.dismissHearingAfter.length > 0) {
          startDialogue(activeHearing.dismissHearingAfter, {
            kind: 'hearing1_dismissal',
            nextPhase: activeHearing.nextInvestigationPhaseAfter ?? 2,
          });
        } else if (progress.currentHearingIndex + 1 < caseDef.crossExaminations.length) {
          const nextIdx = progress.currentHearingIndex + 1;
          if (activeHearing.intermissionAfter && activeHearing.intermissionAfter.length > 0) {
            setScreen('HEARING_INTERMISSION');
            startDialogue(activeHearing.intermissionAfter, {
              kind: 'intermission',
              nextHearingIndex: nextIdx,
            });
          } else {
            beginCrossExamination(nextIdx, progress);
          }
        } else {
          clearDialogue();
        }
        return;
      }

      if (finishedCtx.kind === 'followup_success') {
        const steps = activeHearing.followUpSteps ?? [];
        const nextStepIdx = followUpStepIdx + 1;
        if (nextStepIdx < steps.length) {
          clearDialogue();
          setFollowUpStepIdx(nextStepIdx);
          setPendingFollowUp(true);
          setFollowUpFeedback(null);
          openFollowUpTool(steps[nextStepIdx]);
          return;
        }

        // Hearing dismissal transitions to Mid Dialogue & next Investigation Phase
        if (activeHearing.dismissHearingAfter && activeHearing.dismissHearingAfter.length > 0) {
          setPendingFollowUp(false);
          setFollowUpStepIdx(0);
          setFollowUpFeedback(null);
          startDialogue(activeHearing.dismissHearingAfter, {
            kind: 'hearing1_dismissal',
            nextPhase: activeHearing.nextInvestigationPhaseAfter ?? 2,
          });
          return;
        }

        if (progress.currentHearingIndex + 1 < caseDef.crossExaminations.length) {
          const nextIdx = progress.currentHearingIndex + 1;
          if (activeHearing.intermissionAfter && activeHearing.intermissionAfter.length > 0) {
            setPendingFollowUp(false);
            setFollowUpStepIdx(0);
            setFollowUpFeedback(null);
            setScreen('HEARING_INTERMISSION');
            startDialogue(activeHearing.intermissionAfter, {
              kind: 'intermission',
              nextHearingIndex: nextIdx,
            });
          } else {
            beginCrossExamination(nextIdx, progress);
          }
          return;
        }

        runSceneTransition({
          tag: caseDef.verdictCurtainTag,
          title: 'Chemical Safety Board Verdict',
          holdMs: 1200,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [
                ASSETS.courtroomBg,
                ...getSpeakerImageUrls(['alex', 'maya', 'sterling', 'judge']),
              ],
            }),
          onSwap: () => {
            setPendingFollowUp(false);
            setFollowUpStepIdx(0);
            setFollowUpFeedback(null);
            const rank: 'S' | 'A' | 'B' =
              progress.mistakesCount === 0 && progress.credibility === 5
                ? 'S'
                : progress.credibility >= 3
                  ? 'A'
                  : 'B';
            const bestRank =
              progress.bestRank === 'S'
                ? 'S'
                : rank === 'S'
                  ? 'S'
                  : progress.bestRank === 'A' || rank === 'A'
                    ? 'A'
                    : 'B';
            recordCaseRank(activeCaseId, bestRank);
            const next: SavedProgress = {
              ...progress,
              screen: 'EPILOGUE_VERDICT',
              bestRank,
            };
            persistState(next);
            setScreen('EPILOGUE_VERDICT');
            setShowEpilogueSummary(false);
            startDialogue(caseDef.verdictRulingDialogue, { kind: 'verdict_ruling' });
          },
        });
        return;
      }

      if (finishedCtx.kind === 'hearing1_dismissal') {
        const nextPhase: 2 | 3 = finishedCtx.nextPhase ?? 2;
        const midLines =
          nextPhase === 3 && caseDef.midDialogue2
            ? caseDef.midDialogue2
            : caseDef.midDialogue ?? [];
        const curtain = caseDef.midDialogueCurtains?.[nextPhase];
        runSceneTransition({
          tag: curtain?.dismissalTag ?? 'HEARING RECESSED',
          title: curtain?.dismissalTitle ?? 'Courthouse Corridor',
          holdMs: 1200,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [
                caseDef.midDialogueBackdrop,
                ...getSpeakerImageUrls(['alex', 'maya', 'sterling']),
              ],
              bgmIds: ['lobby'],
            }),
          onSwap: () => {
            const next: SavedProgress = {
              ...progress,
              screen: 'MID_DIALOGUE',
              investigationPhase: nextPhase === 3 ? 2 : 1,
            };
            persistState(next);
            setScreen('MID_DIALOGUE');
            startDialogue(midLines, { kind: 'mid_dialogue', nextPhase });
          },
        });
        return;
      }

      if (finishedCtx.kind === 'mid_dialogue') {
        const nextPhase: 2 | 3 = finishedCtx.nextPhase ?? 2;
        const nextZoneId =
          nextPhase === 3
            ? caseDef.phase3InitialZone ?? 'c3_director_annex'
            : caseDef.phase2InitialZone ?? 'c2_reboiler_sump';
        const nextZoneObj =
          caseDef.zones.find((z) => z.id === nextZoneId) ?? caseDef.zones[0];
        const nextZoneBgm = resolveInvestigationZoneBgm(nextZoneId, nextPhase);
        const curtain = caseDef.midDialogueCurtains?.[nextPhase];
        runSceneTransition({
          tag: curtain?.phaseStartTag ?? 'WARRANT GRANTED',
          title: nextZoneObj.name,
          holdMs: 1200,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [
                nextZoneObj.backdropImage,
                ...getSpeakerImageUrls([nextZoneObj.presentNpcId, 'alex', 'maya']),
              ],
              bgmIds: [nextZoneBgm],
            }),
          onSwap: () => {
            const next: SavedProgress = {
              ...progress,
              screen: 'INVESTIGATION',
              investigationPhase: nextPhase,
              activeZone: nextZoneId,
              credibility: 5,
            };
            setVisitedZones((prev) => Array.from(new Set([...prev, nextZoneId])));
            persistState(next);
            setScreen('INVESTIGATION');
            startDialogue(nextZoneObj.entryDialogue, { kind: 'investigation_inline' });
          },
        });
        return;
      }

      if (finishedCtx.kind === 'verdict_ruling') {
        clearDialogue();
        const winType = caseDef.winningVerdictStamp ?? 'GUILTY';
        const finaleDelayMs = winType === 'NOT_GUILTY' ? 1820 : 1610;
        setVerdictStamp({ type: winType, outcome: 'victory' });
        scheduleFx(() => {
          audioEngine.playVerdictFanfare();
          setConfettiActive(true);
        }, finaleDelayMs);
        scheduleFx(() => {
          runSceneTransition({
            tag: 'VERDICT RECORDED',
            title: caseDef.id === 'case-01' ? 'CSB Safety Hearing Room' : 'Courthouse Corridor',
            verifyAssets: () =>
              verifySceneAssets({
                imageUrls: [
                  caseDef.id === 'case-01' ? ASSETS.courtroomBg : ASSETS.courthouseCorridorBg,
                  ...getSpeakerImageUrls(['alex', 'maya', 'sterling']),
                ],
                bgmIds: ['victory'],
              }),
            onSwap: () => {
              setVerdictStamp(null);
              startDialogue(caseDef.epilogueDialogue, { kind: 'epilogue' });
            },
          });
        }, finaleDelayMs + 1600);
        scheduleFx(() => {
          setConfettiActive(false);
        }, finaleDelayMs + 6800);
        return;
      }

      if (finishedCtx.kind === 'dismissal_verdict') {
        clearDialogue();
        const stampType = finishedCtx.verdictStamp ?? 'NOT_GUILTY';
        const finaleDelayMs = stampType === 'NOT_GUILTY' ? 1820 : 1610;
        setLastDismissalStamp(stampType);
        setVerdictStamp({ type: stampType, outcome: 'defeat' });
        scheduleFx(() => {
          runSceneTransition({
            tag: 'HEARING ADJOURNED',
            title: 'Motion Dismissed',
            verifyAssets: () =>
              verifySceneAssets({
                imageUrls: [ASSETS.iconGameOverCrest],
                bgmIds: ['suspense'],
              }),
            onSwap: () => {
              setVerdictStamp(null);
              setScreen('GAME_OVER');
            },
          });
        }, finaleDelayMs + 1650);
        return;
      }

      if (finishedCtx.kind === 'intermission') {
        beginCrossExamination(finishedCtx.nextHearingIndex, progress);
        return;
      }

      if (finishedCtx.kind === 'epilogue') {
        setConfettiActive(false);
        runSceneTransition({
          tag: `${caseDef.episodeNumber.toUpperCase()} CLOSED`,
          title: 'Official Root Cause Summary',
          holdMs: 900,
          verifyAssets: () =>
            verifySceneAssets({
              imageUrls: [ASSETS.iconVerdictMedal],
              bgmIds: ['credits'],
            }),
          onSwap: () => {
            clearDialogue();
            setShowEpilogueSummary(true);
          },
        });
        return;
      }

      if (finishedCtx.kind === 'penalty') {
        clearDialogue();
        if (progress.credibility <= 0) {
          const dismissal = caseDef.getDismissalVerdict(progress.currentHearingIndex);
          setLastDismissalStamp(dismissal.verdictStamp);
          startDialogue(dismissal.dialogue, {
            kind: 'dismissal_verdict',
            verdictStamp: dismissal.verdictStamp,
          });
        } else if (finishedCtx.reopenModal) {
          const reopen = finishedCtx.reopenModal;
          if (reopen.kind === 'case_file') {
            const target = reopen.presentTarget ?? 'evidence';
            setCaseFileLaunchTarget(target === 'profiles' ? { tab: 'profiles' } : null);
            setCaseFilePresentTarget(target);
            setCaseFilePresentMode(reopen.presentMode);
            setCaseFileOpen(true);
          } else if (reopen.kind === 'forensic_lab') {
            setFocusedEvidenceId(reopen.focusedEvidenceId);
            setFocusedReturnToPresent(reopen.returnToPresent);
            setForensicTab(reopen.tab);
            setForensicOpen(true);
          }
        }
      }
    },
    [
      activeCaseId,
      activeHearing,
      beginCrossExamination,
      caseDef,
      currentPhase,
      dialogueCtx,
      dialogueIdx,
      dialogueQueue,
      enterHearingPhase,
      followUpStepIdx,
      introducedEquipmentIds,
      isCase02,
      isCase03,
      isCase04,
      isLoadingBlocking,
      metCharacterIds,
      openFollowUpTool,
      openForensicLabWithTransition,
      pendingCharacterBanner,
      pendingEquipmentBanner,
      pendingEvidenceBanner,
      persistState,
      progress,
      runSceneTransition,
      sceneTransition.phase,
      scheduleFx,
      setConfettiActive,
      setPendingAutoHearingAfterLab,
      setVerdictStamp,
      startDialogue,
      startReadyForHearingDialogue,
      triggerBumper,
    ]
  );

  const handleAdvanceDialogue = useCallback(() => {
    advanceDialogueCore(false);
  }, [advanceDialogueCore]);

  const runEvidencePostAction = useCallback(
    (payload: EvidenceBannerPayload) => {
      const { evidenceId, afterAction } = payload;

      if (
        isCase04 &&
        afterAction === 'workbench_physical_tutorial' &&
        !progress.seenSpotlights?.workbenchPhysical &&
        caseDef.tutorials?.workbenchPhysicalIntro
      ) {
        if (caseDef.getReadiness(progress).isReadyForHearing) {
          setPendingAutoHearingAfterLab(true);
        }
        startDialogue(caseDef.tutorials.workbenchPhysicalIntro, {
          kind: 'investigation_inline',
          openLabAfter: { tab: 'workbench', workbenchSubMode: 'physical' },
        });
        return;
      }
      if (
        isCase04 &&
        afterAction === 'workbench_chemical_tutorial' &&
        !progress.seenSpotlights?.workbenchChemical &&
        caseDef.tutorials?.workbenchChemicalIntro
      ) {
        if (caseDef.getReadiness(progress).isReadyForHearing) {
          setPendingAutoHearingAfterLab(true);
        }
        startDialogue(caseDef.tutorials.workbenchChemicalIntro, {
          kind: 'investigation_inline',
          openLabAfter: { tab: 'workbench', workbenchSubMode: 'chemical' },
        });
        return;
      }
      if (afterAction === 'ready_for_hearing') {
        startReadyForHearingDialogue(progress);
        return;
      }
      if (
        !isCase02 &&
        !isCase03 &&
        !isCase04 &&
        afterAction === 'gcms_tutorial' &&
        !progress.seenSpotlights?.gcms &&
        caseDef.tutorials?.gcmsIntro
      ) {
        startDialogue(caseDef.tutorials.gcmsIntro, {
          kind: 'investigation_inline',
          openLabAfter: { tab: 'gcms', evidenceId: 'ev_gcms_report' },
        });
        return;
      }
      if (
        isCase02 &&
        afterAction === 'ftir_tutorial' &&
        !progress.seenSpotlights?.ftir &&
        caseDef.tutorials?.ftirIntro
      ) {
        if (caseDef.getReadiness(progress).isReadyForHearing) {
          setPendingAutoHearingAfterLab(true);
        }
        startDialogue(caseDef.tutorials.ftirIntro, {
          kind: 'investigation_inline',
          openLabAfter: { tab: 'ftir' },
        });
        return;
      }
      if (
        isCase03 &&
        afterAction === 'assays_tutorial' &&
        !progress.seenSpotlights?.assays &&
        caseDef.tutorials?.assaysIntro
      ) {
        if (caseDef.getReadiness(progress).isReadyForHearing) {
          setPendingAutoHearingAfterLab(true);
        }
        startDialogue(caseDef.tutorials.assaysIntro, {
          kind: 'investigation_inline',
          openLabAfter: { tab: 'assays' },
        });
        return;
      }
      if (!isCase02 && !isCase03 && !isCase04 && afterAction === 'forensic_tutorial' && !progress.seenTutorials.forensicLab) {
        const next: SavedProgress = {
          ...progress,
          seenTutorials: { ...progress.seenTutorials, forensicLab: true },
        };
        persistState(next);
        const targetTab: ForensicHubTab = evidenceId === 'ev_gcms_report' ? 'gcms' : 'samples';
        startDialogue(caseDef.tutorials?.forensicLab ?? SHARED_FORENSIC_LAB_TUTORIAL, {
          kind: 'investigation_inline',
          openLabAfter: { tab: targetTab, evidenceId },
          afterAction: caseDef.getReadiness(next).isReadyForHearing
            ? 'ready_for_hearing'
            : undefined,
        });
      }
    },
    [
      caseDef,
      isCase02,
      isCase03,
      isCase04,
      persistState,
      progress,
      setPendingAutoHearingAfterLab,
      startDialogue,
      startReadyForHearingDialogue,
    ]
  );

  const handleDismissCharacterBanner = useCallback(() => {
    if (!pendingCharacterBanner) return;
    const { resumeAfter } = pendingCharacterBanner;
    setPendingCharacterBanner(null);
    if (resumeAfter === 'advance_dialogue') {
      advanceDialogueCore(true);
    }
  }, [advanceDialogueCore, pendingCharacterBanner]);

  const handleViewCharacterDetails = useCallback(() => {
    if (!pendingCharacterBanner) return;
    const { speakerId, resumeAfter } = pendingCharacterBanner;
    setPendingCharacterBanner(null);
    setDeferredBannerResume({ kind: 'character', resumeAfter });
    setCaseFilePresentMode(false);
    setCaseFileLaunchTarget({ tab: 'profiles', characterId: speakerId });
    setCaseFileOpen(true);
  }, [pendingCharacterBanner]);

  const handleDismissEvidenceBanner = useCallback(() => {
    if (!pendingEvidenceBanner) return;
    const payload = pendingEvidenceBanner;
    setPendingEvidenceBanner(null);

    const unseenEquip = getUnseenEquipmentForEvidence(
      payload.evidenceId,
      activeCaseId,
      currentPhase,
      introducedEquipmentIds
    );
    if (unseenEquip.length > 0) {
      audioEngine.playEvidenceChime();
      setPendingEquipmentBanner({
        queue: unseenEquip,
        resumeAfter: payload,
      });
      return;
    }

    runEvidencePostAction(payload);
  }, [
    activeCaseId,
    currentPhase,
    introducedEquipmentIds,
    pendingEvidenceBanner,
    runEvidencePostAction,
  ]);

  const handleViewEvidenceDetails = useCallback(() => {
    if (!pendingEvidenceBanner) return;
    const payload = pendingEvidenceBanner;
    const item = caseDef.evidenceItems.find((e) => e.id === payload.evidenceId);
    setPendingEvidenceBanner(null);

    if (!item) {
      runEvidencePostAction(payload);
      return;
    }

    const unseenEquip = getUnseenEquipmentForEvidence(
      payload.evidenceId,
      activeCaseId,
      currentPhase,
      introducedEquipmentIds
    );
    const has3dModel = Boolean(item.inspectionModel);
    const hasDedicatedLabTool = item.linkedTool !== 'samples';

    if (has3dModel || hasDedicatedLabTool) {
      const targetTab: ForensicHubTab = has3dModel ? 'samples' : item.linkedTool;
      if (
        (targetTab === 'gcms' ||
          targetTab === 'assays' ||
          targetTab === 'ftir' ||
          targetTab === 'workbench') &&
        unseenEquip.includes(targetTab)
      ) {
        audioEngine.playEvidenceChime();
        setPendingEquipmentBanner({
          queue: unseenEquip,
          openDetailsAfter: { tab: targetTab, evidenceId: item.id },
          resumeAfter: payload,
        });
        return;
      }

      openForensicLabWithTransition(() => {
        setDeferredBannerResume({
          kind: 'evidence',
          payload,
          remainingEquipmentIds: unseenEquip,
        });
        setFocusedReturnToPresent(false);
        setFocusedEvidenceId(item.id);
        setForensicTab(targetTab);
      });
      return;
    }

    // Fallback for text-only mid-trial court exhibits without 3D model or dedicated lab tool
    setDeferredBannerResume({
      kind: 'evidence',
      payload,
      remainingEquipmentIds: unseenEquip,
    });
    setCaseFilePresentMode(false);
    setCaseFileLaunchTarget({ tab: 'evidence', evidenceId: item.id });
    setCaseFileOpen(true);
  }, [
    activeCaseId,
    caseDef.evidenceItems,
    currentPhase,
    introducedEquipmentIds,
    openForensicLabWithTransition,
    pendingEvidenceBanner,
    runEvidencePostAction,
  ]);

  const handleDismissEquipmentBanner = useCallback(() => {
    if (!pendingEquipmentBanner) return;
    const [currentId, ...restQueue] = pendingEquipmentBanner.queue;
    if (currentId) {
      const updated = markEquipmentIntroduced(currentId);
      setIntroducedEquipmentIds(updated);
    }
    if (restQueue.length > 0) {
      audioEngine.playEvidenceChime();
      setPendingEquipmentBanner({
        ...pendingEquipmentBanner,
        queue: restQueue,
      });
      return;
    }

    const {
      openDetailsAfter,
      resumeAfter,
      openFtirTutorialAfter,
      openAssaysTutorialAfter,
    } = pendingEquipmentBanner;
    setPendingEquipmentBanner(null);

    if (openDetailsAfter) {
      openForensicLabWithTransition(() => {
        if (resumeAfter) {
          setDeferredBannerResume({
            kind: 'evidence',
            payload: resumeAfter,
            remainingEquipmentIds: [],
          });
        }
        setFocusedReturnToPresent(false);
        setFocusedEvidenceId(openDetailsAfter.evidenceId);
        setForensicTab(openDetailsAfter.tab);
      });
      return;
    }

    if (openFtirTutorialAfter && caseDef.tutorials?.ftirIntro) {
      startDialogue(caseDef.tutorials.ftirIntro, {
        kind: 'investigation_inline',
        openLabAfter: { tab: 'ftir' },
      });
      return;
    }

    if (openAssaysTutorialAfter && caseDef.tutorials?.assaysIntro) {
      startDialogue(caseDef.tutorials.assaysIntro, {
        kind: 'investigation_inline',
        openLabAfter: { tab: 'assays' },
      });
      return;
    }

    if (resumeAfter) {
      runEvidencePostAction(resumeAfter);
    }
  }, [
    caseDef.tutorials?.assaysIntro,
    caseDef.tutorials?.ftirIntro,
    openForensicLabWithTransition,
    pendingEquipmentBanner,
    runEvidencePostAction,
    startDialogue,
  ]);

  const flushDeferredBannerResume = useCallback(() => {
    if (!deferredBannerResume) return;
    const pending = deferredBannerResume;
    setDeferredBannerResume(null);

    if (pending.kind === 'character') {
      if (pending.resumeAfter === 'advance_dialogue') {
        advanceDialogueCore(true);
      }
      return;
    }

    const unseenRemaining = pending.remainingEquipmentIds.filter(
      (id) => !introducedEquipmentIds.includes(id)
    );
    if (unseenRemaining.length > 0) {
      audioEngine.playEvidenceChime();
      setPendingEquipmentBanner({
        queue: unseenRemaining,
        resumeAfter: pending.payload,
      });
      return;
    }

    runEvidencePostAction(pending.payload);
  }, [advanceDialogueCore, deferredBannerResume, introducedEquipmentIds, runEvidencePostAction]);

  const handleFinishSpotlight = useCallback(
    (tourId: SpotlightTourId) => {
      setActiveSpotlight(null);
      persistState({
        ...progress,
        seenSpotlights: {
          ...progress.seenSpotlights,
          [tourId]: true,
        },
      });
    },
    [persistState, progress]
  );

  // Reactively trigger unannounced zone unlock dialogue whenever idle on Investigation
  useEffect(() => {
    if (
      screen !== 'INVESTIGATION' ||
      forensicOpen ||
      caseFileOpen ||
      Boolean(evidenceMatchModal) ||
      Boolean(dialogueQueue) ||
      Boolean(pendingEvidenceBanner) ||
      Boolean(pendingCharacterBanner) ||
      Boolean(pendingEquipmentBanner) ||
      Boolean(deferredBannerResume) ||
      Boolean(activeSpotlight) ||
      sceneTransition.phase !== 'hidden'
    ) {
      return;
    }
    if (caseDef.getReadiness(progress).isReadyForHearing) return;
    const nextUnlocked = findNextUnannouncedUnlockedZone(progress);
    if (nextUnlocked) {
      triggerZoneUnlockAnnouncement(nextUnlocked.id, progress);
    }
  }, [
    activeSpotlight,
    caseDef,
    caseFileOpen,
    deferredBannerResume,
    dialogueQueue,
    evidenceMatchModal,
    findNextUnannouncedUnlockedZone,
    forensicOpen,
    pendingCharacterBanner,
    pendingEquipmentBanner,
    pendingEvidenceBanner,
    progress,
    sceneTransition.phase,
    screen,
    triggerZoneUnlockAnnouncement,
  ]);

  // Automatic first-time Spotlight Overlay triggers (gated cleanly behind transitions, bumpers & dialogues)
  const gcmsEvId = caseDef.gcmsEvidenceId;
  const pidEvId = caseDef.pidEvidenceId;
  const vialEvId = caseDef.vialEvidenceId ?? 'c2_ev_sump_vial';

  const hasInspectable3dItem = caseDef.evidenceItems.some(
    (e) => Boolean(e.inspectionModel) && progress.discoveredEvidenceIds.includes(e.id)
  );
  const hasWorkbenchUnlockedInLab =
    isCase04 ||
    activeFollowUpStep?.tool === 'workbench_physical' ||
    activeFollowUpStep?.tool === 'workbench_chemical';
  const hasGcmsUnlockedInLab =
    caseDef.gcmsPeaks.length > 0 &&
    ((screen === 'CROSS_EXAMINATION' && !dialogueQueue) ||
      activeFollowUpStep?.tool === 'gcms' ||
      Boolean(gcmsEvId && progress.discoveredEvidenceIds.includes(gcmsEvId)));
  const hasVialInPhase2Plus = Boolean(
    caseDef.vialEvidenceId &&
      currentPhase >= 2 &&
      progress.discoveredEvidenceIds.includes(caseDef.vialEvidenceId)
  );
  const hasMsdsUnlockedInLab =
    caseDef.msdsRecords.length > 0 &&
    ((screen === 'CROSS_EXAMINATION' && !dialogueQueue) ||
      activeFollowUpStep?.tool === 'msds' ||
      Boolean(gcmsEvId && progress.discoveredEvidenceIds.includes(gcmsEvId)) ||
      hasVialInPhase2Plus);
  const hasPidUnlockedInLab =
    caseDef.pidComponents.length > 0 &&
    ((screen === 'CROSS_EXAMINATION' && !dialogueQueue) ||
      activeFollowUpStep?.tool === 'pid' ||
      Boolean(pidEvId && progress.discoveredEvidenceIds.includes(pidEvId)));
  const hasAssaysUnlockedInLab =
    caseDef.benchAssays.length > 0 &&
    (activeFollowUpStep?.tool === 'assays' || hasVialInPhase2Plus);
  const hasFtirUnlockedInLab =
    caseDef.ftirBands.length > 0 &&
    (activeFollowUpStep?.tool === 'ftir' || hasVialInPhase2Plus);

  const effectiveForensicTab: ForensicHubTab = (() => {
    if (forensicTab === 'workbench' && hasWorkbenchUnlockedInLab) return 'workbench';
    if (forensicTab === 'assays' && hasAssaysUnlockedInLab) return 'assays';
    if (forensicTab === 'ftir' && hasFtirUnlockedInLab) return 'ftir';
    if (forensicTab === 'gcms' && hasGcmsUnlockedInLab) return 'gcms';
    if (forensicTab === 'msds' && hasMsdsUnlockedInLab) return 'msds';
    if (forensicTab === 'pid' && hasPidUnlockedInLab) return 'pid';
    if (forensicTab === 'samples') return 'samples';
    if (hasWorkbenchUnlockedInLab) return 'workbench';
    if (hasAssaysUnlockedInLab) return 'assays';
    if (hasFtirUnlockedInLab) return 'ftir';
    if (hasGcmsUnlockedInLab) return 'gcms';
    if (hasMsdsUnlockedInLab) return 'msds';
    if (hasPidUnlockedInLab) return 'pid';
    return 'samples';
  })();

  const hasWorkbenchPhysicalSpecimenInLab = Boolean(
    isCase04 &&
      (activeFollowUpStep?.tool === 'workbench_physical' ||
        (caseDef.hardwareSpecimens ?? []).some(
          (s) =>
            s.investigationPhase <= currentPhase &&
            progress.discoveredEvidenceIds.includes(s.evidenceId)
        ))
  );
  const hasWorkbenchChemicalAuditInLab = Boolean(
    isCase04 &&
      (activeFollowUpStep?.tool === 'workbench_chemical' ||
        (currentPhase >= 2 && (caseDef.chemicalDiscrepancies ?? []).length > 0))
  );
  const effectiveWorkbenchSubMode: 'physical' | 'chemical' =
    activeFollowUpStep?.tool === 'workbench_chemical'
      ? 'chemical'
      : activeFollowUpStep?.tool === 'workbench_physical'
        ? 'physical'
        : workbenchSubMode === 'chemical' && hasWorkbenchChemicalAuditInLab
          ? 'chemical'
          : 'physical';

  useEffect(() => {
    // Clear any stale spotlight if its backing screen or modal closed
    if (activeSpotlight) {
      if (
        (activeSpotlight === 'inspect3d' ||
          activeSpotlight === 'gcms' ||
          activeSpotlight === 'msds' ||
          activeSpotlight === 'assays' ||
          activeSpotlight === 'ftir' ||
          activeSpotlight === 'workbenchPhysical' ||
          activeSpotlight === 'workbenchChemical') &&
        !forensicOpen
      ) {
        setActiveSpotlight(null);
      } else if (
        activeSpotlight === 'workbenchPhysical' &&
        (effectiveForensicTab !== 'workbench' || effectiveWorkbenchSubMode !== 'physical')
      ) {
        setActiveSpotlight(null);
      } else if (
        activeSpotlight === 'workbenchChemical' &&
        (effectiveForensicTab !== 'workbench' || effectiveWorkbenchSubMode !== 'chemical')
      ) {
        setActiveSpotlight(null);
      } else if (activeSpotlight === 'crossExam' && screen !== 'CROSS_EXAMINATION') {
        setActiveSpotlight(null);
      }
      return;
    }

    if (
      sceneTransition.phase !== 'hidden' ||
      Boolean(pendingEvidenceBanner) ||
      Boolean(pendingCharacterBanner) ||
      Boolean(pendingEquipmentBanner) ||
      Boolean(verdictStamp) ||
      Boolean(activeShout) ||
      mayaHintOpen
    ) {
      return;
    }

    // 1. Inside Forensic Lab Modal (Workbench, 3D Inspect, Bench Assays, FTIR, GC-MS, MSDS)
    if (forensicOpen) {
      if (labDialogueQueue) return;

      let nextTour: SpotlightTourId | null = null;
      if (
        effectiveForensicTab === 'workbench' &&
        hasWorkbenchUnlockedInLab &&
        effectiveWorkbenchSubMode === 'physical' &&
        hasWorkbenchPhysicalSpecimenInLab &&
        !progress.seenSpotlights?.workbenchPhysical
      ) {
        nextTour = 'workbenchPhysical';
      } else if (
        effectiveForensicTab === 'workbench' &&
        hasWorkbenchUnlockedInLab &&
        effectiveWorkbenchSubMode === 'chemical' &&
        hasWorkbenchChemicalAuditInLab &&
        !progress.seenSpotlights?.workbenchChemical
      ) {
        nextTour = 'workbenchChemical';
      } else if (
        effectiveForensicTab === 'assays' &&
        hasAssaysUnlockedInLab &&
        !progress.seenSpotlights?.assays
      ) {
        nextTour = 'assays';
      } else if (
        effectiveForensicTab === 'ftir' &&
        hasFtirUnlockedInLab &&
        !progress.seenSpotlights?.ftir
      ) {
        nextTour = 'ftir';
      } else if (
        effectiveForensicTab === 'samples' &&
        hasInspectable3dItem &&
        !progress.seenSpotlights?.inspect3d
      ) {
        nextTour = 'inspect3d';
      } else if (
        effectiveForensicTab === 'gcms' &&
        hasGcmsUnlockedInLab &&
        !progress.seenSpotlights?.gcms
      ) {
        nextTour = 'gcms';
      } else if (
        effectiveForensicTab === 'msds' &&
        hasMsdsUnlockedInLab &&
        !progress.seenSpotlights?.msds
      ) {
        nextTour = 'msds';
      }

      if (nextTour) {
        const chosen = nextTour;
        const timer = window.setTimeout(() => {
          if (chosen === 'msds') {
            setPendingMsdsSpotlightAfterLabDialogue(false);
          }
          setActiveSpotlight(chosen);
        }, 180);
        return () => window.clearTimeout(timer);
      }
      return;
    }

    // 2. Courtroom Cross-Examination Console
    if (
      screen === 'CROSS_EXAMINATION' &&
      hearingPhase === 'cross_exam' &&
      !dialogueQueue &&
      !pendingFollowUp &&
      !caseFileOpen &&
      !progress.seenSpotlights?.crossExam
    ) {
      const timer = window.setTimeout(() => {
        setActiveSpotlight('crossExam');
      }, 220);
      return () => window.clearTimeout(timer);
    }
  }, [
    activeShout,
    activeSpotlight,
    caseFileOpen,
    dialogueQueue,
    effectiveForensicTab,
    effectiveWorkbenchSubMode,
    forensicOpen,
    hasAssaysUnlockedInLab,
    hasFtirUnlockedInLab,
    hasGcmsUnlockedInLab,
    hasInspectable3dItem,
    hasMsdsUnlockedInLab,
    hasWorkbenchChemicalAuditInLab,
    hasWorkbenchPhysicalSpecimenInLab,
    hasWorkbenchUnlockedInLab,
    hearingPhase,
    labDialogueQueue,
    mayaHintOpen,
    pendingCharacterBanner,
    pendingEquipmentBanner,
    pendingEvidenceBanner,
    pendingFollowUp,
    progress.seenSpotlights?.assays,
    progress.seenSpotlights?.crossExam,
    progress.seenSpotlights?.ftir,
    progress.seenSpotlights?.gcms,
    progress.seenSpotlights?.inspect3d,
    progress.seenSpotlights?.msds,
    progress.seenSpotlights?.workbenchChemical,
    progress.seenSpotlights?.workbenchPhysical,
    sceneTransition.phase,
    screen,
    verdictStamp,
  ]);

  const handleReplayTutorial = useCallback(
    (which: 'investigation' | 'forensicLab' | 'crossExamination') => {
      if (which === 'forensicLab') {
        persistState({
          ...progress,
          seenSpotlights: {
            ...progress.seenSpotlights,
            inspect3d: false,
            gcms: false,
            msds: false,
            assays: false,
            ftir: false,
            workbenchPhysical: false,
            workbenchChemical: false,
          },
        });
        if (isCase04) {
          const targetSubMode: 'physical' | 'chemical' =
            hasWorkbenchChemicalAuditInLab && effectiveWorkbenchSubMode === 'chemical'
              ? 'chemical'
              : 'physical';
          startDialogue(
            targetSubMode === 'chemical'
              ? (caseDef.tutorials?.workbenchChemicalIntro ?? SHARED_FORENSIC_LAB_TUTORIAL)
              : (caseDef.tutorials?.workbenchPhysicalIntro ?? SHARED_FORENSIC_LAB_TUTORIAL),
            {
              kind: 'investigation_inline',
              openLabAfter: { tab: 'workbench', workbenchSubMode: targetSubMode },
            }
          );
          return;
        }
        const targetTab: ForensicHubTab = hasAssaysUnlockedInLab
          ? 'assays'
          : hasInspectable3dItem
            ? 'samples'
            : hasGcmsUnlockedInLab
              ? 'gcms'
              : 'samples';
        startDialogue(caseDef.tutorials?.forensicLab ?? SHARED_FORENSIC_LAB_TUTORIAL, {
          kind: 'investigation_inline',
          openLabAfter:
            hasInspectable3dItem || hasGcmsUnlockedInLab || hasAssaysUnlockedInLab
              ? { tab: targetTab }
              : undefined,
        });
        return;
      }

      if (which === 'crossExamination') {
        persistState({
          ...progress,
          seenSpotlights: {
            ...progress.seenSpotlights,
            crossExam: false,
          },
        });
        startDialogue(caseDef.tutorials?.courtroom ?? SHARED_COURTROOM_TUTORIAL, {
          kind: 'investigation_inline',
        });
        return;
      }

      startDialogue(caseDef.tutorials?.investigation ?? SHARED_INVESTIGATION_TUTORIAL, {
        kind: 'investigation_inline',
      });
    },
    [
      caseDef.tutorials,
      effectiveWorkbenchSubMode,
      hasAssaysUnlockedInLab,
      hasGcmsUnlockedInLab,
      hasInspectable3dItem,
      hasWorkbenchChemicalAuditInLab,
      isCase04,
      persistState,
      progress,
      startDialogue,
    ]
  );

  // Active hints for Maya's modal
  const currentMayaHints: [string, string, string] =
    screen === 'CROSS_EXAMINATION' && activeFollowUpStep?.isFinalShowdown
      ? isCase02 || isCase03 || isCase04
        ? activeHearing.mayaHints
        : [
            'Think back to the HR folder Dr. Elena Rostova tried to hide on her desk in the Analytical QA Lab before the hearing.',
            'What financial incentive depended on keeping Unit 204 running without any unscheduled shutdowns through December 31?',
            'Open the Case File and present the Q4 Executive Bonus Memo to prove her personal motive!',
          ]
      : screen === 'CROSS_EXAMINATION'
        ? activeHearing.mayaHints
        : isCase04
          ? [
              caseDef.getDynamicHint(progress),
              currentPhase === 3
                ? 'Inspect the Quench Bay and Lockout Locker, check QV-912 on the Physical Hardware Bench, and rotate every Phase 3 evidence item in 3D.'
                : currentPhase === 2
                  ? 'Run the Chemical Discrepancy Overlay in the Lab Workbench, inspect PRV-909 on the Physical Hardware Bench, and rotate every Phase 2 evidence item in 3D.'
                  : 'Recover the Flush Valve and Shift Strip across the Polymerization Deck and Sample Cage, inspect them in 3D, and flag FV-904 on the Lab Workbench.',
              'Talk with every witness in each unlocked zone—details in their interviews unlock new areas and reveal contradictions for the CSB Safety Hearing.',
            ]
          : isCase03
            ? [
                caseDef.getDynamicHint(progress),
                'Inspect every newly unlocked evidence item in 3D, run all Bench Chemical Assays and the GC-MS stack sweep in the Forensic Lab, and cross-reference relevant MSDS sheets.',
                'Use Talk with every witness in the current zone so no lead or zone unlock is missed before the next hearing session.',
              ]
            : isCase02
              ? [
                  caseDef.getDynamicHint(progress),
                  currentPhase === 2
                    ? 'Pull all evidence unlocked by the warrant across Reboiler Alley, the Wet-Chem Lab, and the Truck Rack, rotate each 3D model, run the FTIR scan to flag the anomalous absorption bands, and cross-reference the MSDS.'
                    : 'Collect the evidence in your current zone to unlock the next Meridian Petrochem area via Move, and rotate every log front and back in the Forensic Lab.',
                  'Use Talk with Samir, Nadia, and Hale—new findings open up locked zones and reveal details missing from the front of corporate paperwork.',
                ]
              : [
                  caseDef.getDynamicHint(progress),
                  'Use Talk in Control Room B and the QA Lab—witnesses often slip clues about what needs a closer look.',
                  'Gather every lead across the three plant zones, inspect each physical evidence item front and back in the Forensic Lab, run the GC-MS sweep, flag an anomalous peak, and link an MSDS sheet.',
                ];

  const phaseLabel =
    screen === 'STORY_PROLOGUE'
      ? `${caseDef.episodeNumber} · Prologue`
      : screen === 'MID_DIALOGUE'
        ? `${caseDef.episodeNumber} · Courthouse Corridor`
        : screen === 'INVESTIGATION'
          ? `Investigation · ${
              caseDef.zones.find((z) => z.id === progress.activeZone)?.shortName ??
              caseDef.unitLabel
            }`
          : screen === 'HEARING_LOBBY'
            ? caseDef.hearingSessions[currentPhase]?.lobbyLabel ??
              caseDef.hearingSessions[1]?.lobbyLabel ??
              'CSB Safety Hearing · Opening'
            : screen === 'EPILOGUE_VERDICT'
              ? 'CSB Safety Hearing · Verdict'
              : hearingPhase === 'testimony_pass'
                ? `Witness Testimony · ${activeHearing.title}`
                : `Cross-Examination · ${activeHearing.title}`;

  const isOverlayBlockingInput =
    isLoadingBlocking ||
    forensicOpen ||
    caseFileOpen ||
    Boolean(evidenceMatchModal) ||
    mayaHintOpen ||
    confirmHomeOpen ||
    Boolean(activeSpotlight) ||
    Boolean(pendingEvidenceBanner) ||
    Boolean(pendingCharacterBanner) ||
    Boolean(pendingEquipmentBanner) ||
    sceneTransition.phase !== 'hidden' ||
    Boolean(verdictStamp) ||
    activeShout === 'WITNESS_TESTIMONY' ||
    activeShout === 'CROSS_EXAMINATION';

  const renderWithLoadingOverlay = (content: ReactNode) => (
    <>
      {bootReady ? content : <div className="min-h-screen w-full bg-[#0A0F1D]" />}
      {loadingOverlay && (
        <LoadingScreen
          visible
          exiting={loadingOverlay.exiting}
          kicker={loadingOverlay.kicker}
          title={loadingOverlay.title}
          subtitle={loadingOverlay.subtitle}
          percent={loadingOverlay.percent}
          statusText={loadingOverlay.statusText}
          stage={loadingOverlay.stage}
          failedImageCount={loadingOverlay.failedImageUrls?.length ?? 0}
          failedBgmCount={loadingOverlay.failedBgmIds?.length ?? 0}
          retryingFailed={Boolean(loadingOverlay.retryingFailed)}
          onRetryFailed={handleRetryFailedLoading}
          onContinueAnyway={handleContinueAnywayLoading}
        />
      )}
      {audioDebugOpen && <DevLoopTunerOverlay onClose={() => setAudioDebugOpen(false)} />}
    </>
  );

  if (isMenuScreen) {
    return renderWithLoadingOverlay(
      <MainMenuFlow
        screen={screen}
        selectedCaseId={selectedCaseId}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        muted={muted}
        musicMuted={musicMuted}
        onMusicVolumeChange={handleMusicVolumeChange}
        onSfxVolumeChange={handleSfxVolumeChange}
        onToggleMute={handleToggleMute}
        onToggleMusic={handleToggleMusicMute}
        onSelectCase={setSelectedCaseId}
        onNavigate={(next) => setScreen(next)}
        onContinueCase={handleContinueCase}
        onStartNewCase={handleStartNewCase}
      />
    );
  }

  if (screen === 'EPILOGUE_VERDICT' && showEpilogueSummary) {
    return renderWithLoadingOverlay(
      <VerdictSummaryView
        progress={progress}
        onReturnToCampaign={() => returnHomeWithLoading()}
        onPlayAgain={() => handleStartNewCase(activeCaseId)}
        onPlayNextEpisode={
          caseDef.nextCaseId
            ? () => handleStartNewCase(caseDef.nextCaseId!)
            : undefined
        }
      />
    );
  }

  if (screen === 'GAME_OVER') {
    return renderWithLoadingOverlay(
      <GameOverView
        dismissalStamp={lastDismissalStamp}
        onRetryHearing={() => {
          const retryHearing =
            caseDef.crossExaminations[progress.currentHearingIndex] ??
            caseDef.crossExaminations[0];
          const currentHearingStatementIds = new Set(retryHearing.statements.map((s) => s.id));
          const restored: SavedProgress = {
            ...progress,
            credibility: 5,
            unlockedStatementIds: progress.unlockedStatementIds.filter(
              (id) => !currentHearingStatementIds.has(id)
            ),
            pressedStatementIds: (progress.pressedStatementIds ?? []).filter(
              (id) => !currentHearingStatementIds.has(id)
            ),
          };
          beginCrossExamination(progress.currentHearingIndex, restored);
        }}
        onReturnToCaseSelect={() => returnHomeWithLoading()}
      />
    );
  }

  const activeInvestigationZone =
    caseDef.zones.find((z) => z.id === progress.activeZone) ?? caseDef.zones[0];
  const availableEvidenceMatch =
    (caseDef.physicalEvidenceMatches ?? []).find(
      (m) =>
        progress.discoveredEvidenceIds.includes(m.topEvidenceId) &&
        progress.discoveredEvidenceIds.includes(m.bottomEvidenceId) &&
        !(progress.matchedEvidencePairIds ?? []).includes(m.id)
    ) ?? null;
  const activeMatchDef = evidenceMatchModal
    ? (caseDef.physicalEvidenceMatches ?? []).find((m) => m.id === evidenceMatchModal.matchId) ??
      null
    : null;

  const evidenceBannerHasTutorial = Boolean(
    pendingEvidenceBanner &&
      ((!isCase02 &&
        !isCase03 &&
        !isCase04 &&
        pendingEvidenceBanner.afterAction === 'gcms_tutorial' &&
        !progress.seenSpotlights?.gcms) ||
        (!isCase02 &&
          !isCase03 &&
          !isCase04 &&
          pendingEvidenceBanner.afterAction === 'forensic_tutorial' &&
          !progress.seenTutorials.forensicLab) ||
        (isCase02 &&
          pendingEvidenceBanner.afterAction === 'ftir_tutorial' &&
          !progress.seenSpotlights?.ftir) ||
        (isCase03 &&
          pendingEvidenceBanner.afterAction === 'assays_tutorial' &&
          !progress.seenSpotlights?.assays) ||
        (isCase04 &&
          pendingEvidenceBanner.afterAction === 'workbench_physical_tutorial' &&
          !progress.seenSpotlights?.workbenchPhysical) ||
        (isCase04 &&
          pendingEvidenceBanner.afterAction === 'workbench_chemical_tutorial' &&
          !progress.seenSpotlights?.workbenchChemical))
  );

  return renderWithLoadingOverlay(
    <div
      className={`flex min-h-screen w-full flex-col bg-[#0A0F1D] text-slate-100 ${
        shakeClass === 'heavy'
          ? 'animate-shake-heavy'
          : shakeClass === 'light'
            ? 'animate-shake-light'
            : ''
      }`}
    >
      <TopNavBar
        phaseLabel={phaseLabel}
        credibility={progress.credibility}
        penaltyFx={penaltyFx}
        musicVolume={musicVolume}
        sfxVolume={sfxVolume}
        musicMuted={musicMuted}
        muted={muted}
        onOpenCaseFile={() => {
          audioEngine.playClick();
          setCaseFileLaunchTarget(null);
          setCaseFilePresentMode(false);
          setCaseFilePresentContext('courtroom');
          setCaseFilePresentTarget('evidence');
          setCaseFileOpen(true);
        }}
        onOpenForensicLab={() => {
          audioEngine.playClick();
          openForensicLabWithTransition(() => {
            setFocusedEvidenceId(null);
            setFocusedReturnToPresent(false);
            if (screen === 'CROSS_EXAMINATION') {
              if (activeHearing.acceptedAssayIds?.length && hasAssaysUnlockedInLab) {
                setForensicTab('assays');
              } else if (activeHearing.acceptedFtirBandIds?.length && hasFtirUnlockedInLab) {
                setForensicTab('ftir');
              } else if (activeHearing.acceptedPeakIds?.length && hasGcmsUnlockedInLab) {
                setForensicTab('gcms');
              } else if (activeHearing.acceptedMsdsIds?.length && hasMsdsUnlockedInLab) {
                setForensicTab('msds');
              }
            }
          });
        }}
        onOpenMayaHints={() => {
          audioEngine.playClick();
          setMayaHintOpen(true);
        }}
        onMusicVolumeChange={handleMusicVolumeChange}
        onSfxVolumeChange={handleSfxVolumeChange}
        onToggleMusic={handleToggleMusicMute}
        onToggleMute={handleToggleMute}
        onRequestHome={() => {
          audioEngine.playClick();
          setConfirmHomeOpen(true);
        }}
      />

      {/* Main Active View */}
      <main className="flex flex-1 flex-col">
        {screen === 'INVESTIGATION' ? (
          <InvestigationView
            caseId={activeCaseId}
            investigationPhase={currentPhase}
            progress={progress}
            activeZoneId={progress.activeZone}
            inspectedHotspotIds={progress.inspectedHotspotIds}
            readTalkTopicIds={progress.readTalkTopicIds}
            activeDialogue={dialogueQueue}
            dialogueIndex={dialogueIdx}
            onAdvanceDialogue={handleAdvanceDialogue}
            onInspectHotspot={handleInspectHotspot}
            onSelectTalkTopic={handleSelectTalkTopic}
            onMoveZone={handleMoveZone}
            onOpenWitnessPresent={() => {
              setCaseFileLaunchTarget(null);
              setCaseFilePresentTarget('evidence');
              setCaseFilePresentContext('investigation');
              setCaseFilePresentMode(true);
              setCaseFileOpen(true);
            }}
            availableEvidenceMatchId={availableEvidenceMatch?.id ?? null}
            onOpenEvidenceMatch={(matchId) => {
              const target = (caseDef.physicalEvidenceMatches ?? []).find((m) => m.id === matchId);
              setEvidenceMatchModal({
                matchId,
                initialEvidenceId: target?.topEvidenceId ?? null,
              });
            }}
            suppressKeyboard={isOverlayBlockingInput}
            typingPaused={isDialogueTypingPaused}
          />
        ) : screen === 'CROSS_EXAMINATION' ? (
          <CourtroomHearingView
            hearing={activeHearing}
            hearingPhase={hearingPhase}
            unlockedStatementIds={progress.unlockedStatementIds}
            statementIndex={statementIdx}
            onChangeStatementIndex={setStatementIdx}
            onFinishTestimonyPass={handleFinishTestimonyPass}
            activeDialogue={dialogueQueue}
            dialogueIndex={dialogueIdx}
            onAdvanceDialogue={handleAdvanceDialogue}
            onPressStatement={handlePressStatement}
            onOpenPresentModal={() => {
              setCaseFileLaunchTarget(null);
              setCaseFilePresentContext('courtroom');
              setCaseFilePresentTarget('evidence');
              setCaseFilePresentMode(true);
              setCaseFileOpen(true);
            }}
            activeFollowUpStep={activeFollowUpStep}
            onLaunchFollowUp={() => {
              if (activeFollowUpStep) {
                openFollowUpTool(activeFollowUpStep);
              }
            }}
            witnessMoodOverride={witnessMoodOverride}
            pressedStatementIds={progress.pressedStatementIds}
            suppressKeyboard={isOverlayBlockingInput}
            typingPaused={isDialogueTypingPaused}
            isTransitioning={sceneTransition.phase !== 'hidden'}
          />
        ) : (
          <StoryStageView
            screen={screen}
            caseDef={caseDef}
            phaseLabel={phaseLabel}
            dialogueQueue={dialogueQueue}
            dialogueIdx={dialogueIdx}
            dialogueCtx={dialogueCtx}
            currentDialogueLine={currentDialogueLine}
            onAdvanceDialogue={handleAdvanceDialogue}
            keyboardEnabled={!isOverlayBlockingInput}
            typingPaused={isDialogueTypingPaused}
          />
        )}
      </main>

      {/* Modals & Dramatic Courtroom FX Overlay */}
      <CaseFileModal
        caseId={activeCaseId}
        open={caseFileOpen}
        onClose={() => {
          setCaseFileOpen(false);
          setCaseFilePresentMode(false);
          setCaseFilePresentContext('courtroom');
          setCaseFilePresentTarget('evidence');
          setCaseFileLaunchTarget(null);
          flushDeferredBannerResume();
        }}
        discoveredEvidenceIds={progress.discoveredEvidenceIds}
        metCharacterIds={metCharacterIds}
        readTalkTopicIds={progress.readTalkTopicIds}
        presentedWitnessReactionIds={progress.presentedWitnessReactionIds ?? []}
        matchedEvidencePairIds={progress.matchedEvidencePairIds ?? []}
        foundClueIds={progress.foundInspectionClueIds}
        completedAssayIds={progress.completedAssayIds}
        flaggedFtirBandIds={progress.flaggedFtirBandIds ?? []}
        flaggedHardwareIds={progress.flaggedHardwareIds ?? []}
        flaggedDiscrepancyIds={progress.flaggedDiscrepancyIds ?? []}
        workbenchOverlayRan={Boolean(progress.workbenchOverlayRan)}
        flaggedPeakIds={progress.flaggedPeakIds}
        crossReferencedMsdsIds={progress.crossReferencedMsdsIds}
        inspectedPidIds={progress.inspectedPidIds}
        presentMode={caseFilePresentMode}
        presentTone={caseFilePresentContext}
        presentTarget={caseFilePresentTarget}
        presentTitle={
          caseFilePresentMode && caseFilePresentContext === 'investigation'
            ? `Show Evidence to ${CHARACTERS[activeInvestigationZone.presentNpcId].name}`
            : activeFollowUpStep?.tool === 'case_file' ||
                activeFollowUpStep?.tool === 'case_file_profile'
              ? activeFollowUpStep.promptTitle
              : undefined
        }
        presentActionLabel={
          caseFilePresentMode && caseFilePresentContext === 'investigation'
            ? 'Show Evidence'
            : undefined
        }
        onPresentEvidence={(item) => {
          if (caseFilePresentContext === 'investigation') {
            setCaseFileOpen(false);
            setCaseFilePresentMode(false);
            setCaseFilePresentContext('courtroom');
            setCaseFilePresentTarget('evidence');
            setCaseFileLaunchTarget(null);
            handlePresentEvidenceToWitness(item.id);
            return;
          }
          handlePresentEvidenceId(item.id);
        }}
        onPresentCharacter={handlePresentCharacterId}
        onOpenLabTool={(tab, evidenceId) => {
          const returnToPresent = caseFilePresentMode;
          openForensicLabWithTransition(() => {
            setCaseFileOpen(false);
            setCaseFilePresentMode(false);
            setCaseFilePresentContext('courtroom');
            setCaseFilePresentTarget('evidence');
            setCaseFileLaunchTarget(null);
            setFocusedReturnToPresent(returnToPresent);
            setFocusedEvidenceId(evidenceId ?? null);
            setForensicTab(tab);
          });
        }}
        onOpenEvidenceMatch={(matchId, initialEvidenceId) => {
          setCaseFileOpen(false);
          setCaseFilePresentMode(false);
          setCaseFilePresentContext('courtroom');
          setCaseFilePresentTarget('evidence');
          setCaseFileLaunchTarget(null);
          setEvidenceMatchModal({ matchId, initialEvidenceId });
        }}
        initialTab={caseFileLaunchTarget?.tab}
        initialSelectedEvidenceId={caseFileLaunchTarget?.evidenceId ?? null}
        initialSelectedCharacterId={caseFileLaunchTarget?.characterId ?? null}
      />

      <EvidenceMatchModal
        caseId={activeCaseId}
        open={Boolean(evidenceMatchModal && activeMatchDef)}
        matchDef={activeMatchDef}
        initialEvidenceId={evidenceMatchModal?.initialEvidenceId ?? null}
        discoveredEvidenceIds={progress.discoveredEvidenceIds}
        alreadyMatched={
          activeMatchDef
            ? (progress.matchedEvidencePairIds ?? []).includes(activeMatchDef.id)
            : false
        }
        onClose={() => setEvidenceMatchModal(null)}
        onCompleteMatch={(matchDef) => {
          setEvidenceMatchModal(null);
          handleCompleteEvidenceMatch(matchDef);
        }}
      />

      <ForensicHubModal
        caseId={activeCaseId}
        investigationPhase={currentPhase}
        open={forensicOpen}
        activeTab={forensicTab}
        onChangeTab={setForensicTab}
        onClose={() => {
          if (screen === 'INVESTIGATION' && pendingAutoHearingAfterLab) {
            closeForensicLabWithTransition({
              onSwapExtra: () => {
                setPendingAutoHearingAfterLab(false);
                setDeferredBannerResume(null);
              },
              onReveal: () => {
                startReadyForHearingDialogue(progress);
              },
            });
            return;
          }
          closeForensicLabWithTransition({
            onReveal: () => {
              flushDeferredBannerResume();
            },
          });
        }}
        discoveredEvidenceIds={progress.discoveredEvidenceIds}
        foundClueIds={progress.foundInspectionClueIds}
        completedAssayIds={progress.completedAssayIds}
        ftirRan={Boolean(progress.ftirRan)}
        flaggedFtirBandIds={progress.flaggedFtirBandIds ?? []}
        workbenchOverlayRan={Boolean(progress.workbenchOverlayRan)}
        flaggedHardwareIds={progress.flaggedHardwareIds ?? []}
        flaggedDiscrepancyIds={progress.flaggedDiscrepancyIds ?? []}
        chromatogramRan={progress.chromatogramRan}
        flaggedPeakIds={progress.flaggedPeakIds}
        crossReferencedMsdsIds={progress.crossReferencedMsdsIds}
        inspectedPidIds={progress.inspectedPidIds}
        onDiscoverClue={handleDiscoverClue}
        onCompleteAssay={handleCompleteAssay}
        onRunFtirComplete={handleRunFtirComplete}
        onToggleFlagFtirBand={handleToggleFlagFtirBand}
        onReplayInspect3dTutorial={() => setActiveSpotlight('inspect3d')}
        onReplayAssaysTutorial={() => setActiveSpotlight('assays')}
        onReplayFtirTutorial={() => setActiveSpotlight('ftir')}
        onReplayGcmsTutorial={() => setActiveSpotlight('gcms')}
        onReplayMsdsTutorial={() => setActiveSpotlight('msds')}
        workbenchSubMode={effectiveWorkbenchSubMode}
        onWorkbenchSubModeChange={setWorkbenchSubMode}
        onReplayWorkbenchTutorial={(mode) => {
          setWorkbenchSubMode(mode);
          setActiveSpotlight(mode === 'chemical' ? 'workbenchChemical' : 'workbenchPhysical');
        }}
        onFlagHardwareDefect={handleFlagHardwareDefect}
        onRunChemicalOverlay={handleRunChemicalOverlay}
        onToggleFlagDiscrepancy={handleToggleFlagDiscrepancy}
        onRunChromatogramComplete={handleRunChromatogramComplete}
        onToggleFlagPeak={handleToggleFlagPeak}
        onCrossReferenceMsds={handleCrossReferenceMsds}
        onInspectPid={handleInspectPid}
        courtroomPresentMode={
          screen === 'CROSS_EXAMINATION' &&
          !dialogueQueue &&
          ((hearingPhase === 'cross_exam' && !pendingFollowUp) ||
            activeFollowUpStep?.tool === 'case_file')
        }
        isFollowUpLocked={Boolean(
          activeFollowUpStep &&
            activeFollowUpStep.tool !== 'case_file' &&
            activeFollowUpStep.tool !== 'case_file_profile'
        )}
        presentActionLabel={undefined}
        onPresentEvidence={handlePresentEvidenceId}
        focusedEvidenceId={focusedEvidenceId}
        onBackToExhibits={
          focusedEvidenceId
            ? () => {
                const returnToPresent = focusedReturnToPresent;
                closeForensicLabWithTransition({
                  onSwapExtra: () => {
                    setCaseFileLaunchTarget(null);
                    setCaseFilePresentTarget('evidence');
                    setCaseFilePresentMode(returnToPresent);
                    setCaseFileOpen(true);
                  },
                });
              }
            : undefined
        }
        gcmsPrompt={
          activeFollowUpStep?.tool === 'gcms'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentPeak: (peakId) => handleFollowUpSubmit(peakId),
                feedbackMessage: followUpFeedback,
              }
            : screen === 'CROSS_EXAMINATION' &&
                Boolean(activeHearing.acceptedPeakIds?.length) &&
                hearingPhase === 'cross_exam' &&
                !pendingFollowUp &&
                !dialogueQueue
              ? {
                  title: `Present Chemical Peak — Statement ${statementIdx + 1}`,
                  instruction:
                    'Select a chromatogram peak, inspect its Mass Spectrum readout, and present it directly.',
                  onPresentPeak: (peakId) => {
                    if (activeHearing.acceptedPeakIds?.includes(peakId)) {
                      handlePresentEvidenceId(gcmsEvId);
                    } else {
                      const reopenModal: PenaltyReopenModal = {
                        kind: 'forensic_lab',
                        tab: 'gcms',
                        focusedEvidenceId,
                        returnToPresent: focusedReturnToPresent,
                      };
                      setForensicOpen(false);
                      setFocusedEvidenceId(null);
                      setFocusedReturnToPresent(false);
                      triggerWrongPresentationPenalty({
                        kind: 'ce_wrong_lab',
                        shoutType: 'OBJECTION',
                        source: 'gcms',
                        selectedId: peakId,
                        reopenModal,
                      });
                    }
                  },
                  feedbackMessage: null,
                }
              : null
        }
        assayPrompt={
          activeFollowUpStep?.tool === 'assays'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentAssay: (assayId) => handleFollowUpSubmit(assayId),
              }
            : screen === 'CROSS_EXAMINATION' &&
                Boolean(activeHearing.acceptedAssayIds?.length) &&
                hearingPhase === 'cross_exam' &&
                !pendingFollowUp &&
                !dialogueQueue
              ? {
                  title: `Present Bench Assay Result — Statement ${statementIdx + 1}`,
                  instruction: `Run and present the quantitative bench assay from ${
                    caseDef.benchSampleLabel ?? 'the active sample'
                  } that contradicts this claim.`,
                  onPresentAssay: (assayId) => {
                    if (activeHearing.acceptedAssayIds?.includes(assayId)) {
                      handlePresentEvidenceId(vialEvId);
                    } else {
                      const reopenModal: PenaltyReopenModal = {
                        kind: 'forensic_lab',
                        tab: 'assays',
                        focusedEvidenceId,
                        returnToPresent: focusedReturnToPresent,
                      };
                      setForensicOpen(false);
                      setFocusedEvidenceId(null);
                      setFocusedReturnToPresent(false);
                      triggerWrongPresentationPenalty({
                        kind: 'ce_wrong_lab',
                        shoutType: 'OBJECTION',
                        source: 'assays',
                        selectedId: assayId,
                        reopenModal,
                      });
                    }
                  },
                }
              : null
        }
        ftirPrompt={
          activeFollowUpStep?.tool === 'ftir'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentBand: (bandId) => handleFollowUpSubmit(bandId),
              }
            : screen === 'CROSS_EXAMINATION' &&
                Boolean(activeHearing.acceptedFtirBandIds?.length) &&
                hearingPhase === 'cross_exam' &&
                !pendingFollowUp &&
                !dialogueQueue
              ? {
                  title: `Present FTIR Absorption Band — Statement ${statementIdx + 1}`,
                  instruction:
                    'Select the anomalous infrared absorption band and present it directly to the Safety Board.',
                  onPresentBand: (bandId) => {
                    if (activeHearing.acceptedFtirBandIds?.includes(bandId)) {
                      handlePresentEvidenceId(vialEvId);
                    } else {
                      const reopenModal: PenaltyReopenModal = {
                        kind: 'forensic_lab',
                        tab: 'ftir',
                        focusedEvidenceId,
                        returnToPresent: focusedReturnToPresent,
                      };
                      setForensicOpen(false);
                      setFocusedEvidenceId(null);
                      setFocusedReturnToPresent(false);
                      triggerWrongPresentationPenalty({
                        kind: 'ce_wrong_lab',
                        shoutType: 'OBJECTION',
                        source: 'ftir',
                        selectedId: bandId,
                        reopenModal,
                      });
                    }
                  },
                }
              : null
        }
        workbenchPhysicalPrompt={
          activeFollowUpStep?.tool === 'workbench_physical'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentDefect: (defectId) => handleFollowUpSubmit(defectId),
              }
            : null
        }
        workbenchChemicalPrompt={
          activeFollowUpStep?.tool === 'workbench_chemical'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentDiscrepancy: (discrepancyId) => handleFollowUpSubmit(discrepancyId),
              }
            : null
        }
        msdsPrompt={
          activeFollowUpStep?.tool === 'msds'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentMsds: (msdsId) => handleFollowUpSubmit(msdsId),
                feedbackMessage: followUpFeedback,
              }
            : screen === 'CROSS_EXAMINATION' &&
                Boolean(activeHearing.acceptedMsdsIds?.length) &&
                hearingPhase === 'cross_exam' &&
                !pendingFollowUp &&
                !dialogueQueue
              ? {
                  title: `Present MSDS Safety Sheet — Statement ${statementIdx + 1}`,
                  instruction:
                    'Select the Safety Data Sheet whose regulatory hazard or limit contradicts this claim.',
                  onPresentMsds: (msdsId) => {
                    if (activeHearing.acceptedMsdsIds?.includes(msdsId)) {
                      handlePresentEvidenceId(gcmsEvId);
                    } else {
                      const reopenModal: PenaltyReopenModal = {
                        kind: 'forensic_lab',
                        tab: 'msds',
                        focusedEvidenceId,
                        returnToPresent: focusedReturnToPresent,
                      };
                      setForensicOpen(false);
                      setFocusedEvidenceId(null);
                      setFocusedReturnToPresent(false);
                      triggerWrongPresentationPenalty({
                        kind: 'ce_wrong_lab',
                        shoutType: 'OBJECTION',
                        source: 'msds',
                        selectedId: msdsId,
                        reopenModal,
                      });
                    }
                  },
                  feedbackMessage: null,
                }
              : null
        }
        pidPrompt={
          activeFollowUpStep?.tool === 'pid'
            ? {
                title: activeFollowUpStep.promptTitle,
                instruction: activeFollowUpStep.promptInstruction,
                onPresentComponent: (compId) => handleFollowUpSubmit(compId),
                feedbackMessage: followUpFeedback,
              }
            : null
        }
        labDialogue={labDialogueQueue}
        labDialogueIndex={labDialogueIdx}
        onAdvanceLabDialogue={handleAdvanceLabDialogue}
      />

      <MayaHintModal
        open={mayaHintOpen}
        onClose={() => setMayaHintOpen(false)}
        contextTitle={phaseLabel}
        hints={currentMayaHints}
        onRevealHint={() => persistState({ ...progress, hintsUsed: progress.hintsUsed + 1 })}
        onReplayTutorial={handleReplayTutorial}
      />

      <CourtroomFxOverlay
        activeShout={activeShout}
        shoutNonce={shoutNonce}
        flashActive={flashActive}
        speedLinesActive={speedLinesActive}
        cutInSpeaker={cutInSpeaker}
        spotlightEvidenceTitle={spotlightEvidenceTitle}
        verdictStamp={verdictStamp}
        confettiActive={confettiActive}
      />

      <EvidenceAcquiredBanner
        evidence={
          pendingEvidenceBanner
            ? caseDef.evidenceItems.find((e) => e.id === pendingEvidenceBanner.evidenceId) ?? null
            : null
        }
        onDismiss={handleDismissEvidenceBanner}
        showDetails={!evidenceBannerHasTutorial}
        onViewDetails={handleViewEvidenceDetails}
      />

      <CharacterAcquiredBanner
        speakerId={pendingCharacterBanner?.speakerId ?? null}
        caseId={activeCaseId}
        onDismiss={handleDismissCharacterBanner}
        onViewDetails={handleViewCharacterDetails}
      />

      <EquipmentAcquiredBanner
        equipmentId={pendingEquipmentBanner?.queue[0] ?? null}
        onDismiss={handleDismissEquipmentBanner}
      />

      <SpotlightTutorialOverlay
        tourId={activeSpotlight}
        onComplete={handleFinishSpotlight}
        onSkip={handleFinishSpotlight}
      />

      {penaltyFx && (
        <div
          key={`edge-${penaltyFx.pulseId}`}
          aria-hidden="true"
          className="animate-penalty-edge pointer-events-none fixed inset-0 z-50"
          style={{
            boxShadow: 'inset 0 0 110px 28px rgba(225, 29, 72, 0.72)',
          }}
        />
      )}

      <ConfirmHomeModal
        open={confirmHomeOpen}
        onCancel={() => setConfirmHomeOpen(false)}
        onConfirm={() => returnHomeWithLoading({ persistCurrent: true })}
      />

      <SceneTransitionOverlay transition={sceneTransition} />
    </div>
  );
}
