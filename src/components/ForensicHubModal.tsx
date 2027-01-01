import { ArrowLeft, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getCaseDefinition } from '../data/caseRegistry';
import type {
  CaseId,
  ChemicalDiscrepancyItem,
  ChromatogramPeak,
  DialogueLine,
  EvidenceItem,
  ForensicHubTab,
  FtirBand,
  HardwareDefectSpot,
  HardwareSpecimen,
  InspectionClueHotspot,
  MsdsRecord,
  PidComponent,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';
import { BenchAssayLab } from './BenchAssayLab';
import { CharacterPortrait } from './CharacterPortrait';
import { DialogueBox } from './DialogueBox';
import { EvidenceInspector3D } from './EvidenceInspector3D';
import { FtirSpectrometerLab } from './FtirSpectrometerLab';
import { GcmsMsdsLab } from './GcmsMsdsLab';
import { LabWorkbenchPanel } from './LabWorkbenchPanel';
import { MsdsLibraryView } from './MsdsLibraryView';
import { PidBlueprintViewer } from './PidBlueprintViewer';

interface ForensicHubModalProps {
  caseId?: CaseId;
  investigationPhase?: 1 | 2 | 3;
  open: boolean;
  activeTab: ForensicHubTab;
  onChangeTab: (tab: ForensicHubTab) => void;
  onClose: () => void;
  discoveredEvidenceIds: string[];
  foundClueIds: string[];
  completedAssayIds: string[];
  ftirRan?: boolean;
  flaggedFtirBandIds?: string[];
  workbenchOverlayRan?: boolean;
  flaggedHardwareIds?: string[];
  flaggedDiscrepancyIds?: string[];
  chromatogramRan: boolean;
  flaggedPeakIds: string[];
  crossReferencedMsdsIds: string[];
  inspectedPidIds: string[];
  onDiscoverClue: (clue: InspectionClueHotspot, evidence: EvidenceItem) => void;
  onCompleteAssay: (assayId: string, assayName?: string) => void;
  onRunFtirComplete?: () => void;
  onToggleFlagFtirBand?: (band: FtirBand) => void;
  onReplayInspect3dTutorial?: () => void;
  onReplayAssaysTutorial?: () => void;
  onReplayFtirTutorial?: () => void;
  onReplayGcmsTutorial?: () => void;
  onReplayMsdsTutorial?: () => void;
  workbenchSubMode?: 'physical' | 'chemical';
  onWorkbenchSubModeChange?: (mode: 'physical' | 'chemical') => void;
  onReplayWorkbenchTutorial?: (mode: 'physical' | 'chemical') => void;
  onFlagHardwareDefect?: (defect: HardwareDefectSpot, specimen: HardwareSpecimen) => void;
  onRunChemicalOverlay?: () => void;
  onToggleFlagDiscrepancy?: (item: ChemicalDiscrepancyItem) => void;
  onRunChromatogramComplete: () => void;
  onToggleFlagPeak: (peak: ChromatogramPeak) => void;
  onCrossReferenceMsds: (msds: MsdsRecord) => void;
  onInspectPid: (comp: PidComponent) => void;
  courtroomPresentMode?: boolean;
  isFollowUpLocked?: boolean;
  presentActionLabel?: string;
  onPresentEvidence?: (evidenceId: string) => void;
  focusedEvidenceId?: string | null;
  onBackToExhibits?: () => void;
  gcmsPrompt?: {
    title: string;
    instruction: string;
    onPresentPeak: (peakId: string) => void;
    feedbackMessage?: string | null;
  } | null;
  msdsPrompt?: {
    title: string;
    instruction: string;
    onPresentMsds: (msdsId: string) => void;
    feedbackMessage?: string | null;
  } | null;
  pidPrompt?: {
    title: string;
    instruction: string;
    onPresentComponent: (componentId: string) => void;
    feedbackMessage?: string | null;
  } | null;
  assayPrompt?: {
    title: string;
    instruction: string;
    onPresentAssay: (assayId: string) => void;
  } | null;
  ftirPrompt?: {
    title: string;
    instruction: string;
    onPresentBand: (bandId: string) => void;
  } | null;
  workbenchPhysicalPrompt?: {
    title: string;
    instruction: string;
    onPresentDefect: (defectId: string) => void;
  } | null;
  workbenchChemicalPrompt?: {
    title: string;
    instruction: string;
    onPresentDiscrepancy: (discrepancyId: string) => void;
  } | null;
  labDialogue?: DialogueLine[] | null;
  labDialogueIndex?: number;
  onAdvanceLabDialogue?: () => void;
}

export function ForensicHubModal({
  caseId = 'case-01',
  investigationPhase = 1,
  open,
  activeTab,
  onChangeTab,
  onClose,
  discoveredEvidenceIds,
  foundClueIds,
  completedAssayIds,
  ftirRan = false,
  flaggedFtirBandIds = [],
  workbenchOverlayRan = false,
  flaggedHardwareIds = [],
  flaggedDiscrepancyIds = [],
  chromatogramRan,
  flaggedPeakIds,
  crossReferencedMsdsIds,
  inspectedPidIds,
  onDiscoverClue,
  onCompleteAssay,
  onRunFtirComplete,
  onToggleFlagFtirBand,
  onReplayInspect3dTutorial,
  onReplayAssaysTutorial,
  onReplayFtirTutorial,
  onReplayGcmsTutorial,
  onReplayMsdsTutorial,
  workbenchSubMode,
  onWorkbenchSubModeChange,
  onReplayWorkbenchTutorial,
  onFlagHardwareDefect,
  onRunChemicalOverlay,
  onToggleFlagDiscrepancy,
  onRunChromatogramComplete,
  onToggleFlagPeak,
  onCrossReferenceMsds,
  onInspectPid,
  courtroomPresentMode = false,
  isFollowUpLocked = false,
  presentActionLabel,
  onPresentEvidence,
  focusedEvidenceId = null,
  onBackToExhibits,
  gcmsPrompt,
  msdsPrompt,
  pidPrompt,
  assayPrompt,
  ftirPrompt,
  workbenchPhysicalPrompt,
  workbenchChemicalPrompt,
  labDialogue,
  labDialogueIndex = 0,
  onAdvanceLabDialogue,
}: ForensicHubModalProps) {
  const caseDef = getCaseDefinition(caseId);
  const visibleMsdsRecords = caseDef.msdsRecords.filter(
    (m) =>
      (caseId !== 'case-02' && caseId !== 'case-03' && caseId !== 'case-04') ||
      Boolean(msdsPrompt) ||
      (m.investigationPhase ?? 1) <= investigationPhase
  );
  const [selectedMsdsId, setSelectedMsdsId] = useState<string>(
    visibleMsdsRecords[0]?.id ?? caseDef.msdsRecords[0]?.id ?? 'msds_benzyl_chloride'
  );
  const tabStripRef = useRef<HTMLDivElement | null>(null);
  const tabButtonRefs = useRef<Partial<Record<ForensicHubTab, HTMLButtonElement | null>>>({});
  const [tabScrollEdges, setTabScrollEdges] = useState<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const updateTabScrollEdges = useCallback(() => {
    const el = tabStripRef.current;
    if (!el) return;
    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setTabScrollEdges({
      left: el.scrollLeft > 4,
      right: maxScrollLeft - el.scrollLeft > 4,
    });
  }, []);

  useEffect(() => {
    if (!visibleMsdsRecords.some((m) => m.id === selectedMsdsId) && visibleMsdsRecords[0]) {
      setSelectedMsdsId(visibleMsdsRecords[0].id);
    }
  }, [caseId, investigationPhase, msdsPrompt, visibleMsdsRecords, selectedMsdsId]);

  useEffect(() => {
    if (!open) return;
    const el = tabStripRef.current;
    if (!el) return;

    updateTabScrollEdges();
    const activeBtn = tabButtonRefs.current[activeTab];
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }

    const handleResize = () => updateTabScrollEdges();
    window.addEventListener('resize', handleResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(el);

    return () => {
      window.removeEventListener('resize', handleResize);
      resizeObserver?.disconnect();
    };
  }, [open, activeTab, caseId, investigationPhase, updateTabScrollEdges]);

  if (!open) return null;

  const isLockedToFollowUp = Boolean(isFollowUpLocked);
  const isFocusedExhibitView = Boolean(focusedEvidenceId && !isLockedToFollowUp);
  const focusedItem = focusedEvidenceId
    ? caseDef.evidenceItems.find((e) => e.id === focusedEvidenceId) ?? null
    : null;

  const currentLabLine =
    labDialogue && labDialogue.length > 0
      ? labDialogue[Math.min(Math.max(0, labDialogueIndex), labDialogue.length - 1)]
      : null;

  const gcmsEvId = caseDef.gcmsEvidenceId;
  const pidEvId = caseDef.pidEvidenceId;
  const hasVialInPhase2Plus = Boolean(
    caseDef.vialEvidenceId &&
      investigationPhase >= 2 &&
      discoveredEvidenceIds.includes(caseDef.vialEvidenceId)
  );

  const hasWorkbenchUnlocked =
    Boolean(workbenchPhysicalPrompt || workbenchChemicalPrompt) ||
    Boolean((caseDef.hardwareSpecimens?.length ?? 0) > 0 || (caseDef.chemicalDiscrepancies?.length ?? 0) > 0);

  const hasGcmsData = caseDef.gcmsPeaks.length > 0;
  const hasMsdsData = caseDef.msdsRecords.length > 0;
  const hasAssaysData = caseDef.benchAssays.length > 0;
  const hasFtirData = caseDef.ftirBands.length > 0;

  const hasGcmsUnlocked =
    Boolean(gcmsPrompt) || (hasGcmsData && discoveredEvidenceIds.includes(gcmsEvId));
  const hasMsdsUnlocked =
    Boolean(msdsPrompt) ||
    (hasMsdsData && (discoveredEvidenceIds.includes(gcmsEvId) || hasVialInPhase2Plus));
  const hasPidUnlocked =
    courtroomPresentMode || Boolean(pidPrompt) || discoveredEvidenceIds.includes(pidEvId);

  const hasAssaysUnlocked =
    Boolean(assayPrompt) || (hasAssaysData && hasVialInPhase2Plus);
  const hasFtirUnlocked =
    Boolean(ftirPrompt) || (hasFtirData && hasVialInPhase2Plus);

  const resolveEffectiveTab = (): ForensicHubTab => {
    if (activeTab === 'workbench' && hasWorkbenchUnlocked) return 'workbench';
    if (activeTab === 'assays' && hasAssaysUnlocked) return 'assays';
    if (activeTab === 'ftir' && hasFtirUnlocked) return 'ftir';
    if (activeTab === 'gcms' && hasGcmsUnlocked) return 'gcms';
    if (activeTab === 'msds' && hasMsdsUnlocked) return 'msds';
    if (activeTab === 'pid' && hasPidUnlocked) return 'pid';
    if (activeTab === 'samples') return 'samples';
    if (hasWorkbenchUnlocked) return 'workbench';
    if (hasAssaysUnlocked) return 'assays';
    if (hasFtirUnlocked) return 'ftir';
    if (hasGcmsUnlocked) return 'gcms';
    if (hasMsdsUnlocked) return 'msds';
    if (hasPidUnlocked) return 'pid';
    return 'samples';
  };

  const effectiveTab = resolveEffectiveTab();

  const handleJumpToMsds = (msdsId: string) => {
    setSelectedMsdsId(msdsId);
    onChangeTab('msds');
  };

  const labTabs: {
    id: ForensicHubTab;
    label: string;
    activeClass: string;
    inactiveClass: string;
  }[] = [
    {
      id: 'samples',
      label: '3D Evidence',
      activeClass: 'bg-amber-500 text-slate-950',
      inactiveClass: 'text-slate-300 hover:text-white',
    },
    ...(hasWorkbenchUnlocked
      ? [
          {
            id: 'workbench' as const,
            label: 'Lab Workbench',
            activeClass: 'bg-sky-400 text-slate-950',
            inactiveClass: 'text-sky-200 hover:text-white',
          },
        ]
      : []),
    ...(hasAssaysUnlocked
      ? [
          {
            id: 'assays' as const,
            label: 'Bench Assays',
            activeClass: 'bg-amber-400 text-slate-950',
            inactiveClass: 'text-amber-200 hover:text-white',
          },
        ]
      : []),
    ...(hasFtirUnlocked
      ? [
          {
            id: 'ftir' as const,
            label: 'FTIR',
            activeClass: 'bg-cyan-400 text-slate-950',
            inactiveClass: 'text-cyan-200 hover:text-white',
          },
        ]
      : []),
    ...(hasGcmsUnlocked
      ? [
          {
            id: 'gcms' as const,
            label: 'GC-MS',
            activeClass: 'bg-cyan-500 text-slate-950',
            inactiveClass: 'text-slate-300 hover:text-white',
          },
        ]
      : []),
    ...(hasMsdsUnlocked
      ? [
          {
            id: 'msds' as const,
            label: 'MSDS',
            activeClass: 'bg-emerald-500 text-slate-950',
            inactiveClass: 'text-slate-300 hover:text-white',
          },
        ]
      : []),
    ...(hasPidUnlocked
      ? [
          {
            id: 'pid' as const,
            label: 'P&ID',
            activeClass: 'bg-indigo-500 text-white',
            inactiveClass: 'text-slate-300 hover:text-white',
          },
        ]
      : []),
  ];

  const tabHeaderTitle = (tab: ForensicHubTab) => {
    switch (tab) {
      case 'workbench':
        return 'Lab Workbench';
      case 'assays':
        return 'Bench Chemical Assays';
      case 'ftir':
        return 'FTIR Spectrometer';
      case 'gcms':
        return 'GC-MS Analyzer';
      case 'msds':
        return 'MSDS Library';
      case 'pid':
        return `${caseDef.unitLabel} P&ID Blueprint`;
      default:
        return 'Forensic Lab';
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-2 sm:p-5 backdrop-blur-sm">
      <div className="relative flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-[#0A101E] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Top Modal Header */}
        {isFocusedExhibitView && focusedItem ? (
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-[#070B12] px-3.5 py-3 sm:px-5 sm:py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              {onBackToExhibits && (
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onBackToExhibits();
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-amber-400/60 hover:text-white whitespace-nowrap shrink-0"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Back to Case File
                </button>
              )}
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-amber-400 uppercase">
                  {effectiveTab === 'samples' ? 'INSPECTING EVIDENCE' : tabHeaderTitle(effectiveTab).toUpperCase()}
                </p>
                <h2 className="truncate font-display text-sm sm:text-base font-extrabold text-white">
                  {focusedItem.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {courtroomPresentMode && onPresentEvidence && (
                <button
                  type="button"
                  onClick={() => onPresentEvidence(focusedItem.id)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-red-600 px-4 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-md transition-colors hover:bg-red-500 whitespace-nowrap shrink-0"
                >
                  {presentActionLabel ?? 'Present Exhibit'}
                </button>
              )}
              <button
                type="button"
                disabled={Boolean(currentLabLine)}
                onClick={() => {
                  audioEngine.playClick();
                  onClose();
                }}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between border-b border-slate-800 bg-[#070B12] lg:flex-nowrap lg:gap-3 lg:px-5 lg:py-3.5">
            {/* Row 1 Left: Lab Title */}
            <div className="order-1 flex min-w-0 items-center gap-2.5 px-3.5 py-2.5 sm:px-5 sm:py-3 lg:p-0 shrink-0">
              <AnimeEmblem variant="lab" size="md" />
              <h2 className="truncate font-display text-sm sm:text-base font-extrabold tracking-tight text-white">
                {isLockedToFollowUp ? tabHeaderTitle(effectiveTab) : 'Forensic Lab'}
              </h2>
            </div>

            {/* Row 1 Right (Desktop Order 3): Close / Back to Hearing */}
            <div className="order-2 flex items-center px-3.5 py-2.5 sm:px-5 sm:py-3 lg:order-3 lg:p-0 shrink-0">
              <button
                type="button"
                disabled={Boolean(currentLabLine)}
                onClick={() => {
                  audioEngine.playClick();
                  onClose();
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 hover:text-white disabled:opacity-40 whitespace-nowrap shrink-0"
              >
                <X className="h-4 w-4" />
                {isLockedToFollowUp ? 'Back to Hearing' : 'Close'}
              </button>
            </div>

            {/* Row 2 on Phone/Tablet (Full-Width Swipeable Tab Strip) · Inline Scrollable on Desktop */}
            {!isLockedToFollowUp && (
              <div className="relative order-3 w-full min-w-0 border-t border-slate-800/90 bg-[#080E1B] px-3 py-2 sm:px-5 lg:order-2 lg:w-auto lg:flex-1 lg:border-t-0 lg:bg-transparent lg:px-0 lg:py-0">
                <div
                  ref={tabStripRef}
                  onScroll={updateTabScrollEdges}
                  role="tablist"
                  aria-label="Forensic Lab Equipment"
                  className="flex w-full min-w-0 items-center gap-1.5 overflow-x-auto overscroll-x-contain scrollbar-hide rounded-lg bg-slate-900/90 p-1 touch-pan-x"
                >
                  {labTabs.map((tab) => {
                    const isActive = effectiveTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        ref={(el) => {
                          tabButtonRefs.current[tab.id] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          audioEngine.playClick();
                          onChangeTab(tab.id);
                        }}
                        className={`inline-flex min-h-[42px] lg:min-h-[36px] items-center justify-center rounded-md px-3.5 lg:px-3 py-1.5 font-display text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          isActive ? tab.activeClass : tab.inactiveClass
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Subtle edge-fade hints when more tabs are scrollable left/right */}
                {tabScrollEdges.left && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-1.5 left-3 w-6 rounded-l-lg bg-gradient-to-r from-[#080E1B] via-[#080E1B]/75 to-transparent sm:left-5 lg:inset-y-0 lg:left-0 lg:from-[#070B12]"
                  />
                )}
                {tabScrollEdges.right && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-1.5 right-3 w-7 rounded-r-lg bg-gradient-to-l from-[#080E1B] via-[#080E1B]/80 to-transparent sm:right-5 lg:inset-y-0 lg:right-0 lg:from-[#070B12]"
                  />
                )}
              </div>
            )}
          </div>
        )}

        {/* Scrollable Workspace Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-5">
          {effectiveTab === 'samples' && (
            <EvidenceInspector3D
              caseId={caseId}
              discoveredEvidenceIds={discoveredEvidenceIds}
              foundClueIds={foundClueIds}
              completedAssayIds={completedAssayIds}
              onDiscoverClue={onDiscoverClue}
              onCompleteAssay={(id) => onCompleteAssay(id)}
              onReplayTutorial={onReplayInspect3dTutorial}
              canPresentInCourt={courtroomPresentMode && !isFocusedExhibitView}
              onPresentEvidence={onPresentEvidence}
              initialSelectedId={focusedEvidenceId}
              focusedSingleItem={isFocusedExhibitView}
            />
          )}

          {effectiveTab === 'workbench' && hasWorkbenchUnlocked && (
            <LabWorkbenchPanel
              investigationPhase={investigationPhase}
              discoveredEvidenceIds={discoveredEvidenceIds}
              hardwareSpecimens={caseDef.hardwareSpecimens ?? []}
              chemicalDiscrepancies={caseDef.chemicalDiscrepancies ?? []}
              flaggedHardwareIds={flaggedHardwareIds}
              flaggedDiscrepancyIds={flaggedDiscrepancyIds}
              overlayRan={workbenchOverlayRan}
              onFlagHardwareDefect={(defect, specimen) => onFlagHardwareDefect?.(defect, specimen)}
              onRunChemicalOverlay={() => onRunChemicalOverlay?.()}
              onToggleFlagDiscrepancy={(item) => onToggleFlagDiscrepancy?.(item)}
              initialSpecimenEvidenceId={focusedEvidenceId}
              initialSubMode={
                workbenchChemicalPrompt
                  ? 'chemical'
                  : focusedItem?.id === 'c4_ev_qa_report' || focusedItem?.id === 'c4_ev_styrene_vial'
                    ? 'chemical'
                    : 'physical'
              }
              activeSubMode={workbenchSubMode}
              onSubModeChange={onWorkbenchSubModeChange}
              onReplayTutorial={onReplayWorkbenchTutorial}
              physicalPrompt={workbenchPhysicalPrompt ?? undefined}
              chemicalPrompt={workbenchChemicalPrompt ?? undefined}
            />
          )}

          {effectiveTab === 'assays' && hasAssaysUnlocked && (
            <BenchAssayLab
              assays={caseDef.benchAssays}
              msdsRecords={caseDef.msdsRecords}
              sampleLabel={caseDef.benchSampleLabel}
              specLabel={caseDef.benchSpecLabel}
              completedAssayIds={completedAssayIds}
              onCompleteAssay={(id, name) => onCompleteAssay(id, name)}
              onJumpToMsds={
                !isLockedToFollowUp && !assayPrompt && hasMsdsUnlocked ? handleJumpToMsds : undefined
              }
              onReplayTutorial={onReplayAssaysTutorial}
              courtroomPrompt={assayPrompt ?? undefined}
            />
          )}

          {effectiveTab === 'ftir' && hasFtirUnlocked && (
            <FtirSpectrometerLab
              bands={caseDef.ftirBands}
              msdsRecords={caseDef.msdsRecords}
              sampleLabel={caseDef.ftirSampleLabel}
              referenceLabel={caseDef.ftirRefLabel}
              ftirRan={ftirRan}
              flaggedBandIds={flaggedFtirBandIds}
              onRunFtirComplete={() => onRunFtirComplete?.()}
              onToggleFlagBand={(band) => onToggleFlagFtirBand?.(band)}
              onJumpToMsds={
                !isLockedToFollowUp && !ftirPrompt && hasMsdsUnlocked ? handleJumpToMsds : undefined
              }
              onReplayTutorial={onReplayFtirTutorial}
              courtroomPrompt={ftirPrompt ?? undefined}
            />
          )}

          {effectiveTab === 'gcms' && hasGcmsUnlocked && (
            <GcmsMsdsLab
              caseId={caseId}
              investigationPhase={investigationPhase}
              chromatogramRan={chromatogramRan}
              flaggedPeakIds={flaggedPeakIds}
              onRunChromatogramComplete={onRunChromatogramComplete}
              onToggleFlagPeak={onToggleFlagPeak}
              onJumpToMsds={
                !isLockedToFollowUp && !gcmsPrompt && hasMsdsUnlocked ? handleJumpToMsds : undefined
              }
              onReplayTutorial={onReplayGcmsTutorial}
              courtroomPrompt={gcmsPrompt}
            />
          )}

          {effectiveTab === 'msds' && hasMsdsUnlocked && (
            <MsdsLibraryView
              caseId={caseId}
              investigationPhase={investigationPhase}
              selectedMsdsId={selectedMsdsId}
              onSelectMsdsId={setSelectedMsdsId}
              crossReferencedMsdsIds={crossReferencedMsdsIds}
              onCrossReferenceMsds={onCrossReferenceMsds}
              unlockedTools={{
                gcms: hasGcmsUnlocked,
                ftir: hasFtirUnlocked,
                assays: hasAssaysUnlocked,
              }}
              chromatogramRan={chromatogramRan}
              flaggedPeakIds={flaggedPeakIds}
              ftirRan={ftirRan}
              flaggedFtirBandIds={flaggedFtirBandIds}
              completedAssayIds={completedAssayIds}
              onJumpToLabTab={
                !isLockedToFollowUp && !msdsPrompt ? (tab) => onChangeTab(tab) : undefined
              }
              onReplayTutorial={onReplayMsdsTutorial}
              msdsPrompt={msdsPrompt}
            />
          )}

          {effectiveTab === 'pid' && hasPidUnlocked && (
            <PidBlueprintViewer
              caseId={caseId}
              inspectedPidIds={inspectedPidIds}
              onInspectComponent={onInspectPid}
              courtroomPrompt={pidPrompt}
            />
          )}
        </div>

        {/* In-Lab Evidence Update Commentary Overlay */}
        {currentLabLine && onAdvanceLabDialogue && (
          <div className="absolute inset-0 z-30 flex flex-col justify-end bg-slate-950/60 p-3 backdrop-blur-[1px] sm:p-5">
            <div className="mx-auto flex w-full max-w-4xl items-end gap-3">
              {currentLabLine.speakerId !== 'narrator' && (
                <div className="hidden shrink-0 sm:block">
                  <CharacterPortrait
                    speakerId={currentLabLine.speakerId}
                    mood={currentLabLine.mood ?? 'neutral'}
                    size="avatar"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <DialogueBox
                  key={currentLabLine.id}
                  line={currentLabLine}
                  onAdvance={onAdvanceLabDialogue}
                  headerMeta="CASE FILE UPDATED"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

