import { type Dispatch, type SetStateAction, useCallback, useState } from 'react';
import type { CaseDefinition } from '../data/caseRegistry';
import type {
  CaseId,
  ChemicalDiscrepancyItem,
  ChromatogramPeak,
  DialogueLine,
  DialogueQueueContext,
  EvidenceItem,
  ForensicHubTab,
  FtirBand,
  GameScreen,
  HardwareDefectSpot,
  HardwareSpecimen,
  InspectionClueHotspot,
  MsdsRecord,
  PhysicalEvidenceMatch,
  PidComponent,
  SavedProgress,
  SceneHotspot,
  TalkTopic,
  ZoneId,
} from '../types/game';
import {
  getSpeakerImageUrls,
  resolveInvestigationZoneBgm,
  verifySceneAssets,
} from '../utils/assetLoader';
import { audioEngine } from '../utils/audio';
import { normalizeDialogueQueue } from '../utils/dialoguePacing';
import type { DramaFxOptions } from './useCourtroomFx';

interface UseInvestigationHandlersOptions {
  caseDef: CaseDefinition;
  activeCaseId: CaseId;
  currentPhase: 1 | 2 | 3;
  screen: GameScreen;
  progress: SavedProgress;
  visitedZones: ZoneId[];
  setVisitedZones: Dispatch<SetStateAction<ZoneId[]>>;
  persistState: (next: SavedProgress) => void;
  startDialogue: (lines: DialogueLine[], ctx: DialogueQueueContext) => void;
  startReadyForHearingDialogue: (targetProgress: SavedProgress) => void;
  runSceneTransition: (opts: {
    tag: string;
    title: string;
    holdMs?: number;
    onSwap: () => void;
    onReveal?: () => void;
    verifyAssets?: () => Promise<void>;
  }) => void;
  triggerDramaFx: (opts: DramaFxOptions) => void;
  setForensicOpen: Dispatch<SetStateAction<boolean>>;
  setForensicTab: Dispatch<SetStateAction<ForensicHubTab>>;
  onClearDeferredBannerResume: () => void;
  pendingMsdsSpotlightAfterLabDialogue: boolean;
  setPendingMsdsSpotlightAfterLabDialogue: Dispatch<SetStateAction<boolean>>;
}

export function useInvestigationHandlers({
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
  onClearDeferredBannerResume,
  pendingMsdsSpotlightAfterLabDialogue,
  setPendingMsdsSpotlightAfterLabDialogue,
}: UseInvestigationHandlersOptions) {
  const isCase02 = activeCaseId === 'case-02';
  const isCase03 = activeCaseId === 'case-03';
  const isCase04 = activeCaseId === 'case-04';

  const [labDialogueQueue, setLabDialogueQueue] = useState<DialogueLine[] | null>(null);
  const [labDialogueIdx, setLabDialogueIdx] = useState(0);
  const [pendingAutoHearingAfterLab, setPendingAutoHearingAfterLab] = useState(false);

  const resetLabDialogueState = useCallback(() => {
    setLabDialogueQueue(null);
    setLabDialogueIdx(0);
    setPendingAutoHearingAfterLab(false);
  }, []);

  const handleInspectHotspot = useCallback(
    (hotspot: SceneHotspot) => {
      const newlyDiscoveredEvidence =
        hotspot.grantsEvidenceId && !progress.discoveredEvidenceIds.includes(hotspot.grantsEvidenceId)
          ? hotspot.grantsEvidenceId
          : null;

      const next: SavedProgress = {
        ...progress,
        inspectedHotspotIds: Array.from(new Set([...progress.inspectedHotspotIds, hotspot.id])),
        discoveredEvidenceIds: newlyDiscoveredEvidence
          ? [...progress.discoveredEvidenceIds, newlyDiscoveredEvidence]
          : progress.discoveredEvidenceIds,
      };
      persistState(next);

      const shouldTriggerReadyForHearing = caseDef.getReadiness(next).isReadyForHearing;
      const shouldTriggerGcmsTutorial =
        !isCase02 &&
        !isCase03 &&
        !isCase04 &&
        !shouldTriggerReadyForHearing &&
        newlyDiscoveredEvidence === 'ev_gcms_report' &&
        !progress.seenSpotlights?.gcms;
      const shouldTriggerLabTutorial =
        !isCase02 &&
        !isCase03 &&
        !isCase04 &&
        !shouldTriggerReadyForHearing &&
        !shouldTriggerGcmsTutorial &&
        Boolean(newlyDiscoveredEvidence) &&
        !progress.seenTutorials.forensicLab &&
        (newlyDiscoveredEvidence === 'ev_sample_vial' ||
          newlyDiscoveredEvidence === 'ev_sensor_log');

      const isFtirBenchHotspot = isCase02 && hotspot.id === 'c2_hs_ftir_bench';
      const shouldTriggerFtirTutorial =
        isFtirBenchHotspot && !shouldTriggerReadyForHearing && !progress.seenSpotlights?.ftir;
      const shouldTriggerWorkbenchPhysicalTutorial =
        isCase04 &&
        newlyDiscoveredEvidence === 'c4_ev_flush_valve' &&
        !progress.seenSpotlights?.workbenchPhysical;
      const hasChemicalPairAfter =
        isCase04 &&
        currentPhase >= 2 &&
        next.discoveredEvidenceIds.includes('c4_ev_qa_report') &&
        next.discoveredEvidenceIds.includes('c4_ev_styrene_vial');
      const shouldTriggerWorkbenchChemicalTutorial =
        isCase04 &&
        (newlyDiscoveredEvidence === 'c4_ev_qa_report' ||
          newlyDiscoveredEvidence === 'c4_ev_styrene_vial') &&
        hasChemicalPairAfter &&
        !progress.seenSpotlights?.workbenchChemical;
      startDialogue(hotspot.dialogue, {
        kind: 'investigation_inline',
        acquiredEvidenceId: newlyDiscoveredEvidence ?? undefined,
        openLabAfter:
          isFtirBenchHotspot && !shouldTriggerReadyForHearing && !shouldTriggerFtirTutorial
            ? { tab: 'ftir' }
            : undefined,
        afterAction: shouldTriggerWorkbenchPhysicalTutorial
          ? 'workbench_physical_tutorial'
          : shouldTriggerWorkbenchChemicalTutorial
            ? 'workbench_chemical_tutorial'
            : shouldTriggerReadyForHearing
              ? 'ready_for_hearing'
              : shouldTriggerGcmsTutorial
                ? 'gcms_tutorial'
                : shouldTriggerFtirTutorial
                  ? 'ftir_tutorial'
                  : shouldTriggerLabTutorial
                    ? 'forensic_tutorial'
                    : undefined,
      });
    },
    [
      caseDef,
      currentPhase,
      isCase02,
      isCase03,
      isCase04,
      persistState,
      progress,
      startDialogue,
    ]
  );

  const handleSelectTalkTopic = useCallback(
    (topic: TalkTopic) => {
      const newlyDiscoveredEvidence =
        topic.grantsEvidenceId && !progress.discoveredEvidenceIds.includes(topic.grantsEvidenceId)
          ? topic.grantsEvidenceId
          : null;

      const next: SavedProgress = {
        ...progress,
        readTalkTopicIds: Array.from(new Set([...progress.readTalkTopicIds, topic.id])),
        discoveredEvidenceIds: newlyDiscoveredEvidence
          ? [...progress.discoveredEvidenceIds, newlyDiscoveredEvidence]
          : progress.discoveredEvidenceIds,
      };
      persistState(next);

      const shouldTriggerReadyForHearing = caseDef.getReadiness(next).isReadyForHearing;
      const lines = caseDef.resolveTalkTopicDialogue
        ? caseDef.resolveTalkTopicDialogue(topic, next)
        : topic.dialogue;
      startDialogue(lines, {
        kind: 'investigation_inline',
        acquiredEvidenceId: newlyDiscoveredEvidence ?? undefined,
        afterAction: shouldTriggerReadyForHearing ? 'ready_for_hearing' : undefined,
      });
    },
    [caseDef, persistState, progress, startDialogue]
  );

  const handlePresentEvidenceToWitness = useCallback(
    (evidenceId: string) => {
      const zone = caseDef.zones.find((z) => z.id === progress.activeZone);
      if (!zone) return;

      const reaction = zone.presentReactions?.find((r) =>
        r.acceptedEvidenceIds.includes(evidenceId)
      );

      if (reaction) {
        const existingReactions = progress.presentedWitnessReactionIds ?? [];
        const newlyDiscoveredEvidence =
          reaction.grantsEvidenceId &&
          !progress.discoveredEvidenceIds.includes(reaction.grantsEvidenceId)
            ? reaction.grantsEvidenceId
            : null;
        const next: SavedProgress = {
          ...progress,
          presentedWitnessReactionIds: Array.from(new Set([...existingReactions, reaction.id])),
          discoveredEvidenceIds: newlyDiscoveredEvidence
            ? [...progress.discoveredEvidenceIds, newlyDiscoveredEvidence]
            : progress.discoveredEvidenceIds,
        };
        persistState(next);

        const shouldTriggerReadyForHearing = caseDef.getReadiness(next).isReadyForHearing;

        startDialogue(reaction.dialogue, {
          kind: 'investigation_inline',
          acquiredEvidenceId: newlyDiscoveredEvidence ?? undefined,
          afterAction: shouldTriggerReadyForHearing ? 'ready_for_hearing' : undefined,
        });
        return;
      }

      const fallbackLines: DialogueLine[] =
        zone.defaultPresentFallback && zone.defaultPresentFallback.length > 0
          ? zone.defaultPresentFallback
          : [
              {
                id: `inv-present-fallback-${zone.id}-${evidenceId}`,
                speakerId: zone.presentNpcId,
                mood: 'neutral',
                style: 'speech',
                text: 'I am not sure how that connects to my shift. Maybe check with someone else or look closer at the plant records.',
              },
            ];
      startDialogue(fallbackLines, { kind: 'investigation_inline' });
    },
    [caseDef, persistState, progress, startDialogue]
  );

  const handleCompleteEvidenceMatch = useCallback(
    (matchDef: PhysicalEvidenceMatch) => {
      const existing = progress.matchedEvidencePairIds ?? [];
      const alreadyDone = existing.includes(matchDef.id);
      const next: SavedProgress = alreadyDone
        ? progress
        : {
            ...progress,
            matchedEvidencePairIds: [...existing, matchDef.id],
          };

      if (!alreadyDone) {
        persistState(next);
        audioEngine.playEvidenceChime();
        triggerDramaFx({
          shout: 'EVIDENCE_UPDATED',
          spotlightTitle: matchDef.findingLabel,
        });
      }

      const shouldTriggerReadyForHearing =
        screen === 'INVESTIGATION' && caseDef.getReadiness(next).isReadyForHearing;

      startDialogue(matchDef.successDialogue, {
        kind: 'investigation_inline',
        afterAction: shouldTriggerReadyForHearing ? 'ready_for_hearing' : undefined,
      });
    },
    [caseDef, persistState, progress, screen, startDialogue, triggerDramaFx]
  );

  const handleMoveZone = useCallback(
    (zoneId: ZoneId) => {
      const zone = caseDef.zones.find((z) => z.id === zoneId);
      if (!zone) return;
      if (!caseDef.isZoneUnlocked(zone, progress)) return;

      const zoneBgm = resolveInvestigationZoneBgm(zoneId, currentPhase);
      runSceneTransition({
        tag: 'PLANT INVESTIGATION',
        title: zone.name,
        holdMs: 650,
        verifyAssets: () =>
          verifySceneAssets({
            imageUrls: [zone.backdropImage, ...getSpeakerImageUrls([zone.presentNpcId, 'alex', 'maya'])],
            bgmIds: [zoneBgm],
          }),
        onSwap: () => {
          const next: SavedProgress = { ...progress, activeZone: zoneId };
          persistState(next);

          if (!visitedZones.includes(zoneId)) {
            setVisitedZones((prev) => [...prev, zoneId]);
            const entryLines = caseDef.resolveZoneEntryDialogue
              ? caseDef.resolveZoneEntryDialogue(zone, next)
              : zone.entryDialogue;
            startDialogue(entryLines, { kind: 'investigation_inline' });
          }
        },
      });
    },
    [
      caseDef,
      currentPhase,
      persistState,
      progress,
      runSceneTransition,
      setVisitedZones,
      startDialogue,
      visitedZones,
    ]
  );

  const triggerInLabEvidenceCommentary = useCallback(
    (lines: DialogueLine[], nextProgress: SavedProgress) => {
      if (screen !== 'INVESTIGATION') return;
      const isReady = caseDef.getReadiness(nextProgress).isReadyForHearing;
      if (lines.length === 0) {
        if (isReady) {
          setForensicOpen(false);
          startReadyForHearingDialogue(nextProgress);
        }
        return;
      }
      setLabDialogueQueue(normalizeDialogueQueue(lines));
      setLabDialogueIdx(0);
      if (isReady) {
        setPendingAutoHearingAfterLab(true);
      }
    },
    [caseDef, screen, setForensicOpen, startReadyForHearingDialogue]
  );

  const handleAdvanceLabDialogue = useCallback(() => {
    if (!labDialogueQueue) return;
    if (labDialogueIdx + 1 < labDialogueQueue.length) {
      setLabDialogueIdx((i) => i + 1);
      return;
    }
    setLabDialogueQueue(null);
    setLabDialogueIdx(0);
    if (
      screen === 'INVESTIGATION' &&
      (pendingAutoHearingAfterLab || caseDef.getReadiness(progress).isReadyForHearing)
    ) {
      setPendingAutoHearingAfterLab(false);
      setPendingMsdsSpotlightAfterLabDialogue(false);
      onClearDeferredBannerResume();
      setForensicOpen(false);
      startReadyForHearingDialogue(progress);
      return;
    }
    if (
      !isCase02 &&
      !isCase03 &&
      !isCase04 &&
      pendingMsdsSpotlightAfterLabDialogue &&
      !progress.seenSpotlights?.msds
    ) {
      setPendingMsdsSpotlightAfterLabDialogue(false);
      setForensicTab('msds');
    }
  }, [
    caseDef,
    isCase02,
    isCase03,
    isCase04,
    labDialogueIdx,
    labDialogueQueue,
    onClearDeferredBannerResume,
    pendingAutoHearingAfterLab,
    pendingMsdsSpotlightAfterLabDialogue,
    progress,
    screen,
    setForensicOpen,
    setForensicTab,
    setPendingMsdsSpotlightAfterLabDialogue,
    startReadyForHearingDialogue,
  ]);

  const handleDiscoverClue = useCallback(
    (clue: InspectionClueHotspot, evidence: EvidenceItem) => {
      if (progress.foundInspectionClueIds.includes(clue.id)) return;
      const next: SavedProgress = {
        ...progress,
        foundInspectionClueIds: [...progress.foundInspectionClueIds, clue.id],
      };
      persistState(next);
      triggerDramaFx({
        shout: 'EVIDENCE_UPDATED',
        spotlightTitle: `${evidence.shortTitle}: ${clue.shortBadge}`,
      });
      triggerInLabEvidenceCommentary(
        caseDef.buildEvidenceUpdateDialogue(
          { kind: 'clue', clueId: clue.id, evidenceId: evidence.id },
          next
        ),
        next
      );
    },
    [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]
  );

  const handleCompleteAssay = useCallback(
    (assayId: string, assayName?: string) => {
      if (progress.completedAssayIds.includes(assayId)) return;
      const next: SavedProgress = {
        ...progress,
        completedAssayIds: [...progress.completedAssayIds, assayId],
        discoveredEvidenceIds:
          isCase02 || isCase03 || isCase04
            ? progress.discoveredEvidenceIds
            : Array.from(new Set([...progress.discoveredEvidenceIds, 'ev_gcms_report'])),
      };
      persistState(next);
      triggerDramaFx({
        shout: 'EVIDENCE_UPDATED',
        spotlightTitle: assayName ? `Assay Complete: ${assayName}` : 'Lab Chemical Assay Logged',
      });
      triggerInLabEvidenceCommentary(
        caseDef.buildEvidenceUpdateDialogue(
          { kind: 'assay', assayId, assayName: assayName ?? assayId },
          next
        ),
        next
      );
    },
    [
      caseDef,
      isCase02,
      isCase03,
      isCase04,
      persistState,
      progress,
      triggerDramaFx,
      triggerInLabEvidenceCommentary,
    ]
  );

  const handleRunFtirComplete = useCallback(() => {
    if (progress.ftirRan) return;
    const next: SavedProgress = {
      ...progress,
      ftirRan: true,
    };
    persistState(next);
    triggerDramaFx({
      shout: 'EVIDENCE_UPDATED',
      spotlightTitle: 'FTIR Infrared Spectrum Complete',
    });
    triggerInLabEvidenceCommentary(
      caseDef.buildEvidenceUpdateDialogue({ kind: 'ftir_sweep' }, next),
      next
    );
  }, [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]);

  const handleToggleFlagFtirBand = useCallback(
    (band: FtirBand) => {
      const currentFlags = progress.flaggedFtirBandIds ?? [];
      const exists = currentFlags.includes(band.id);
      const nextFlags = exists
        ? currentFlags.filter((id) => id !== band.id)
        : [...currentFlags, band.id];
      const next: SavedProgress = { ...progress, flaggedFtirBandIds: nextFlags };
      persistState(next);
      if (!exists) {
        triggerDramaFx({
          shout: 'EVIDENCE_UPDATED',
          spotlightTitle: `FTIR Band Flagged: ${band.wavenumberCm1} cm⁻¹`,
        });
        triggerInLabEvidenceCommentary(
          caseDef.buildEvidenceUpdateDialogue(
            {
              kind: 'ftir_band_flag',
              bandId: band.id,
              wavenumberCm1: band.wavenumberCm1,
              functionalGroup: band.functionalGroup,
              isAnomalous: band.isAnomalous,
            },
            next
          ),
          next
        );
      }
    },
    [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]
  );

  const handleRunChromatogramComplete = useCallback(() => {
    const shouldAutoOpenMsds =
      !isCase02 && !isCase03 && !isCase04 && screen === 'INVESTIGATION' && !progress.seenSpotlights?.msds;
    if (progress.chromatogramRan) {
      if (shouldAutoOpenMsds) {
        setForensicTab('msds');
      }
      return;
    }
    if (shouldAutoOpenMsds) {
      setPendingMsdsSpotlightAfterLabDialogue(true);
    }
    const next: SavedProgress = {
      ...progress,
      chromatogramRan: true,
      discoveredEvidenceIds: Array.from(
        new Set([...progress.discoveredEvidenceIds, caseDef.gcmsEvidenceId])
      ),
    };
    persistState(next);
    triggerDramaFx({
      shout: 'EVIDENCE_UPDATED',
      spotlightTitle: 'GC-MS Chromatogram Trace Complete',
    });
    triggerInLabEvidenceCommentary(
      caseDef.buildEvidenceUpdateDialogue({ kind: 'gcms_sweep' }, next),
      next
    );
  }, [
    caseDef,
    isCase02,
    isCase03,
    isCase04,
    persistState,
    progress,
    screen,
    setForensicTab,
    setPendingMsdsSpotlightAfterLabDialogue,
    triggerDramaFx,
    triggerInLabEvidenceCommentary,
  ]);

  const handleToggleFlagPeak = useCallback(
    (peak: ChromatogramPeak) => {
      const exists = progress.flaggedPeakIds.includes(peak.id);
      const nextFlags = exists
        ? progress.flaggedPeakIds.filter((id) => id !== peak.id)
        : [...progress.flaggedPeakIds, peak.id];
      const next: SavedProgress = { ...progress, flaggedPeakIds: nextFlags };
      persistState(next);
      if (!exists) {
        triggerDramaFx({
          shout: 'EVIDENCE_UPDATED',
          spotlightTitle: `Flagged Peak: ${peak.retentionTimeMin.toFixed(2)} min`,
        });
        triggerInLabEvidenceCommentary(
          caseDef.buildEvidenceUpdateDialogue(
            {
              kind: 'gcms_peak_flag',
              peakId: peak.id,
              compoundName: peak.compoundName,
              rtMin: peak.retentionTimeMin,
              isAnomalous: peak.isAnomalous,
            },
            next
          ),
          next
        );
      }
    },
    [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]
  );

  const handleCrossReferenceMsds = useCallback(
    (msds: MsdsRecord) => {
      if (progress.crossReferencedMsdsIds.includes(msds.id)) return;
      const next: SavedProgress = {
        ...progress,
        crossReferencedMsdsIds: [...progress.crossReferencedMsdsIds, msds.id],
      };
      persistState(next);
      triggerDramaFx({
        shout: 'EVIDENCE_UPDATED',
        spotlightTitle: `MSDS Linked: ${msds.formula}`,
      });
      triggerInLabEvidenceCommentary(
        caseDef.buildEvidenceUpdateDialogue(
          { kind: 'msds_link', msdsId: msds.id, chemicalName: msds.chemicalName },
          next
        ),
        next
      );
    },
    [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]
  );

  const handleInspectPid = useCallback(
    (comp: PidComponent) => {
      if (progress.inspectedPidIds.includes(comp.id)) return;
      persistState({
        ...progress,
        inspectedPidIds: [...progress.inspectedPidIds, comp.id],
      });
    },
    [persistState, progress]
  );

  const handleFlagHardwareDefect = useCallback(
    (defect: HardwareDefectSpot, specimen: HardwareSpecimen) => {
      const current = progress.flaggedHardwareIds ?? [];
      if (current.includes(defect.id)) return;
      const next: SavedProgress = {
        ...progress,
        flaggedHardwareIds: [...current, defect.id],
      };
      persistState(next);
      triggerDramaFx({
        shout: 'EVIDENCE_UPDATED',
        spotlightTitle: `${specimen.tag}: ${defect.tagCode}`,
      });
      triggerInLabEvidenceCommentary(
        caseDef.buildEvidenceUpdateDialogue(
          {
            kind: 'workbench_hardware',
            specimenName: specimen.title,
            defectLabel: defect.label,
          },
          next
        ),
        next
      );
    },
    [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]
  );

  const handleRunChemicalOverlay = useCallback(() => {
    if (progress.workbenchOverlayRan) return;
    const next: SavedProgress = {
      ...progress,
      workbenchOverlayRan: true,
    };
    persistState(next);
    triggerDramaFx({
      shout: 'EVIDENCE_UPDATED',
      spotlightTitle: 'QA Report vs. Raw Lab Overlay Complete',
    });
    triggerInLabEvidenceCommentary(
      caseDef.buildEvidenceUpdateDialogue({ kind: 'workbench_overlay' }, next),
      next
    );
  }, [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]);

  const handleToggleFlagDiscrepancy = useCallback(
    (item: ChemicalDiscrepancyItem) => {
      const current = progress.flaggedDiscrepancyIds ?? [];
      const exists = current.includes(item.id);
      const nextIds = exists ? current.filter((id) => id !== item.id) : [...current, item.id];
      const next: SavedProgress = {
        ...progress,
        flaggedDiscrepancyIds: nextIds,
      };
      persistState(next);
      if (!exists) {
        triggerDramaFx({
          shout: 'EVIDENCE_UPDATED',
          spotlightTitle: `Discrepancy Flagged: ${item.parameter}`,
        });
        triggerInLabEvidenceCommentary(
          caseDef.buildEvidenceUpdateDialogue(
            {
              kind: 'workbench_discrepancy',
              parameter: item.parameter,
            },
            next
          ),
          next
        );
      }
    },
    [caseDef, persistState, progress, triggerDramaFx, triggerInLabEvidenceCommentary]
  );

  return {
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
  };
}
