import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CHARACTERS,
  getCharacterBio,
  getCharacterUnlockedNotes,
} from '../data/cast';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, EvidenceItem, ForensicHubTab, SpeakerId } from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';
import { CharacterPortrait } from './CharacterPortrait';

interface CaseFileModalProps {
  caseId?: CaseId;
  open: boolean;
  onClose: () => void;
  discoveredEvidenceIds: string[];
  metCharacterIds: SpeakerId[];
  readTalkTopicIds?: string[];
  presentedWitnessReactionIds?: string[];
  matchedEvidencePairIds?: string[];
  foundClueIds: string[];
  completedAssayIds: string[];
  flaggedFtirBandIds?: string[];
  flaggedHardwareIds?: string[];
  flaggedDiscrepancyIds?: string[];
  workbenchOverlayRan?: boolean;
  flaggedPeakIds: string[];
  crossReferencedMsdsIds: string[];
  inspectedPidIds?: string[];
  presentMode: boolean;
  presentTone?: 'courtroom' | 'investigation';
  presentTarget?: 'evidence' | 'profiles';
  presentTitle?: string;
  presentActionLabel?: string;
  onPresentEvidence: (evidence: EvidenceItem) => void;
  onPresentCharacter?: (speakerId: SpeakerId) => void;
  onOpenLabTool: (tab: ForensicHubTab, evidenceId?: string) => void;
  onOpenEvidenceMatch?: (matchId: string, initialEvidenceId: string) => void;
  initialTab?: 'evidence' | 'profiles';
  initialSelectedEvidenceId?: string | null;
  initialSelectedCharacterId?: SpeakerId | null;
}

function EvidenceThumbnail({
  item,
  sizeClass,
}: {
  item: EvidenceItem;
  sizeClass: string;
}) {
  const [failed, setFailed] = useState(false);

  if (item.thumbnailUrl && !failed) {
    return (
      <img
        src={item.thumbnailUrl}
        alt={item.shortTitle}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${sizeClass} object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-950`}
    >
      <AnimeEmblem
        variant={
          item.linkedTool === 'gcms' || item.linkedTool === 'assays' || item.linkedTool === 'ftir'
            ? 'lab'
            : 'casefile'
        }
        size="md"
        alt={item.shortTitle}
      />
    </div>
  );
}

export function CaseFileModal({
  caseId = 'case-01',
  open,
  onClose,
  discoveredEvidenceIds,
  metCharacterIds,
  readTalkTopicIds = [],
  presentedWitnessReactionIds = [],
  matchedEvidencePairIds = [],
  foundClueIds,
  completedAssayIds,
  flaggedFtirBandIds = [],
  flaggedHardwareIds = [],
  flaggedDiscrepancyIds = [],
  workbenchOverlayRan = false,
  flaggedPeakIds,
  crossReferencedMsdsIds,
  inspectedPidIds = [],
  presentMode,
  presentTone = 'courtroom',
  presentTarget = 'evidence',
  presentTitle,
  presentActionLabel,
  onPresentEvidence,
  onPresentCharacter,
  onOpenLabTool,
  onOpenEvidenceMatch,
  initialTab,
  initialSelectedEvidenceId = null,
  initialSelectedCharacterId = null,
}: CaseFileModalProps) {
  const [tab, setTab] = useState<'evidence' | 'profiles'>('evidence');
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [selectedCharacterId, setSelectedCharacterId] = useState<SpeakerId | null>(null);
  const caseDef = getCaseDefinition(caseId);

  // Initialize tab and target selection whenever Case File opens
  useEffect(() => {
    if (open) {
      if (presentMode) {
        setTab(presentTarget === 'profiles' ? 'profiles' : 'evidence');
        setSelectedEvidenceId(presentTarget === 'profiles' ? null : initialSelectedEvidenceId ?? null);
        setSelectedCharacterId(presentTarget === 'profiles' ? initialSelectedCharacterId ?? null : null);
      } else {
        setTab(initialTab ?? 'evidence');
        setSelectedEvidenceId(initialSelectedEvidenceId ?? null);
        setSelectedCharacterId(initialSelectedCharacterId ?? null);
      }
    }
  }, [open, presentMode, presentTarget, initialTab, initialSelectedEvidenceId, initialSelectedCharacterId]);

  if (!open) return null;

  const collectedItems = caseDef.evidenceItems.filter((e) =>
    discoveredEvidenceIds.includes(e.id)
  );

  const visibleCharacters = caseDef.profileOrder.filter(
    (id) => id !== 'judge' && id !== 'narrator' && metCharacterIds.includes(id)
  );

  const selectedItem =
    selectedEvidenceId !== null
      ? collectedItems.find((e) => e.id === selectedEvidenceId) ?? null
      : null;

  const selectedCharacter =
    selectedCharacterId !== null && visibleCharacters.includes(selectedCharacterId)
      ? selectedCharacterId
      : null;

  const getEvidenceProgress = (item: EvidenceItem): {
    fullyAnalyzed: boolean;
    findings: { label: string; detail: string }[];
  } => {
    const findings: { label: string; detail: string }[] = [];

    if (item.id === 'ev_gcms_report') {
      const anomalousPeaks = caseDef.gcmsPeaks.filter((p) => p.isAnomalous);
      const flaggedAnomalous = anomalousPeaks.filter((p) => flaggedPeakIds.includes(p.id));
      for (const peak of flaggedAnomalous) {
        findings.push({
          label: `GC-MS Peak · RT ${peak.retentionTimeMin.toFixed(2)} min`,
          detail: `${peak.compoundName}: ${peak.measuredConc} ${peak.unit} (Spec: ${peak.specConc} ${peak.unit}).`,
        });
      }
      const linkedMsds = caseDef.msdsRecords.filter(
        (m) => m.isCaseRelevant !== false && crossReferencedMsdsIds.includes(m.id)
      );
      for (const msds of linkedMsds) {
        findings.push({
          label: `MSDS Cross-Reference · ${msds.chemicalName}`,
          detail: msds.criticalClause,
        });
      }
      const fullyAnalyzed =
        anomalousPeaks.length > 0 &&
        flaggedAnomalous.length === anomalousPeaks.length &&
        linkedMsds.length > 0;
      return { fullyAnalyzed, findings };
    }

    if (item.isNoteOnly) {
      return { fullyAnalyzed: false, findings };
    }

    if (item.id === 'c2_ev_surface_gcms' || item.id === 'c3_ev_lab_dossier') {
      const anomalousPeaks = caseDef.gcmsPeaks.filter((p) => p.isAnomalous);
      const flaggedAnomalous = anomalousPeaks.filter((p) => flaggedPeakIds.includes(p.id));
      for (const peak of flaggedAnomalous) {
        findings.push({
          label: `GC-MS Peak · RT ${peak.retentionTimeMin.toFixed(2)} min`,
          detail: `${peak.compoundName}: ${peak.measuredConc} ${peak.unit} (Spec: ${peak.specConc} ${peak.unit}).`,
        });
      }
      const linkedMsds = caseDef.msdsRecords.filter(
        (m) => m.isCaseRelevant !== false && crossReferencedMsdsIds.includes(m.id)
      );
      for (const msds of linkedMsds) {
        findings.push({
          label: `MSDS Cross-Reference · ${msds.chemicalName}`,
          detail: msds.criticalClause,
        });
      }
      return {
        fullyAnalyzed:
          item.id === 'c3_ev_lab_dossier'
            ? anomalousPeaks.length > 0 &&
              flaggedAnomalous.length === anomalousPeaks.length &&
              linkedMsds.length > 0
            : anomalousPeaks.length > 0 && flaggedAnomalous.length === anomalousPeaks.length,
        findings,
      };
    }

    if (item.id === 'c4_ev_qa_report') {
      const clues = item.inspectionClues ?? [];
      const foundClues = clues.filter((c) => foundClueIds.includes(c.id));
      for (const clue of foundClues) {
        findings.push({
          label: `3D Inspection · ${clue.label}`,
          detail: clue.findingText,
        });
      }
      const loggedDiscrepancies = (caseDef.chemicalDiscrepancies ?? []).filter((d) =>
        flaggedDiscrepancyIds.includes(d.id)
      );
      for (const disc of loggedDiscrepancies) {
        findings.push({
          label: `Chemical Audit · ${disc.parameter}`,
          detail: `${disc.measuredValue} ${disc.unit} (Reported: ${disc.reportedValue}; Spec: ${disc.safetyLimit}) — ${disc.violationTitle}.`,
        });
      }
      const anomalousPeaks = caseDef.gcmsPeaks.filter((p) => p.isAnomalous);
      const flaggedAnomalous = anomalousPeaks.filter((p) => flaggedPeakIds.includes(p.id));
      for (const peak of flaggedAnomalous) {
        findings.push({
          label: `GC-MS Peak · RT ${peak.retentionTimeMin.toFixed(2)} min`,
          detail: `${peak.compoundName}: ${peak.measuredConc} ${peak.unit} (Spec: ${peak.specConc} ${peak.unit}).`,
        });
      }
      const linkedMsds = caseDef.msdsRecords.filter(
        (m) => m.isCaseRelevant !== false && crossReferencedMsdsIds.includes(m.id)
      );
      for (const msds of linkedMsds) {
        findings.push({
          label: `MSDS Cross-Reference · ${msds.chemicalName}`,
          detail: msds.criticalClause,
        });
      }
      return {
        fullyAnalyzed:
          foundClues.length === clues.length &&
          workbenchOverlayRan &&
          loggedDiscrepancies.length > 0,
        findings,
      };
    }

    if (item.id === 'ev_pid_blueprint' || item.id === 'c2_ev_pid' || item.id === 'c3_ev_pid' || item.id === 'c4_ev_pid') {
      return {
        fullyAnalyzed: inspectedPidIds.length > 0,
        findings,
      };
    }

    if (item.id === 'c2_ev_sump_vial' || item.id === 'c3_ev_caustic_vial' || item.id === 'c4_ev_styrene_vial') {
      const clues = item.inspectionClues ?? [];
      const foundClues = clues.filter((c) => foundClueIds.includes(c.id));
      for (const clue of foundClues) {
        findings.push({
          label: `3D Inspection · ${clue.label}`,
          detail: clue.findingText,
        });
      }
      if (item.id === 'c4_ev_styrene_vial') {
        const loggedDiscrepancies = (caseDef.chemicalDiscrepancies ?? []).filter((d) =>
          flaggedDiscrepancyIds.includes(d.id)
        );
        for (const disc of loggedDiscrepancies) {
          findings.push({
            label: `Chemical Audit · ${disc.parameter}`,
            detail: `${disc.measuredValue} ${disc.unit} (Reported: ${disc.reportedValue}; Spec: ${disc.safetyLimit}) — ${disc.violationTitle}.`,
          });
        }
      }
      const doneAssays = caseDef.benchAssays.filter((a) => completedAssayIds.includes(a.id));
      for (const assay of doneAssays) {
        findings.push({
          label: `Bench Assay · ${assay.name}`,
          detail: `${assay.sampleMeasured} ${assay.unit} (Spec: ${assay.specLimit}) — ${assay.contradictionSummary}`,
        });
      }
      const anomalousBands = caseDef.ftirBands.filter((b) => b.isAnomalous);
      const flaggedBands = anomalousBands.filter((b) => flaggedFtirBandIds.includes(b.id));
      for (const band of flaggedBands) {
        findings.push({
          label: `FTIR Band · ${band.wavenumberCm1} cm⁻¹`,
          detail: `${band.functionalGroup} (${band.assignment}).`,
        });
      }
      const hasAssays = caseDef.benchAssays.length > 0;
      const hasFtir = anomalousBands.length > 0;
      const fullyAnalyzed =
        item.id === 'c4_ev_styrene_vial'
          ? foundClues.length === clues.length &&
            workbenchOverlayRan &&
            (caseDef.chemicalDiscrepancies ?? []).some((d) =>
              flaggedDiscrepancyIds.includes(d.id)
            )
          : foundClues.length === clues.length &&
            (!hasAssays || doneAssays.length === caseDef.benchAssays.length) &&
            (!hasFtir || flaggedBands.length === anomalousBands.length);
      return { fullyAnalyzed, findings };
    }

    if (item.inspectionClues && item.inspectionClues.length > 0) {
      const foundClues = item.inspectionClues.filter((c) => foundClueIds.includes(c.id));
      for (const clue of foundClues) {
        findings.push({
          label: clue.label,
          detail: clue.findingText,
        });
      }
      const linkedSpecimen = (caseDef.hardwareSpecimens ?? []).find(
        (s) => s.evidenceId === item.id
      );
      const flaggedSpecDefects = linkedSpecimen
        ? linkedSpecimen.defects.filter((d) => flaggedHardwareIds.includes(d.id))
        : [];
      for (const defect of flaggedSpecDefects) {
        findings.push({
          label: `Hardware Bench · ${defect.tagCode} (${defect.label})`,
          detail: `${defect.measuredValue} (OEM Spec: ${defect.oemSpec}) — ${defect.findingSummary}`,
        });
      }
      const isHardwareDone = linkedSpecimen ? flaggedSpecDefects.length > 0 : true;
      const linkedMatch = (caseDef.physicalEvidenceMatches ?? []).find(
        (m) => m.topEvidenceId === item.id || m.bottomEvidenceId === item.id
      );
      const isMatchDone = linkedMatch ? matchedEvidencePairIds.includes(linkedMatch.id) : true;
      if (linkedMatch && isMatchDone) {
        findings.push({
          label: linkedMatch.findingLabel,
          detail: linkedMatch.findingDetail,
        });
      }
      return {
        fullyAnalyzed:
          foundClues.length === item.inspectionClues.length && isMatchDone && isHardwareDone,
        findings,
      };
    }

    return { fullyAnalyzed: false, findings };
  };

  const getInspectButtonMeta = (item: EvidenceItem) => {
    if (item.linkedTool === 'pid') {
      return {
        label: 'Open P&ID Blueprint',
        tone: 'border-indigo-400/60 bg-indigo-950/50 text-indigo-200 hover:bg-indigo-900/60',
      };
    }
    if (item.linkedTool === 'gcms') {
      return {
        label: 'Open GC-MS Analyzer',
        tone: 'border-cyan-400/60 bg-cyan-950/50 text-cyan-200 hover:bg-cyan-900/60',
      };
    }
    if (item.linkedTool === 'assays') {
      return {
        label: 'Open Bench Assays',
        tone: 'border-emerald-400/60 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/60',
      };
    }
    if (item.linkedTool === 'ftir') {
      return {
        label: 'Open FTIR Spectrometer',
        tone: 'border-violet-400/60 bg-violet-950/50 text-violet-200 hover:bg-violet-900/60',
      };
    }
    if (item.linkedTool === 'workbench') {
      return {
        label: 'Open Lab Workbench',
        tone: 'border-amber-400/60 bg-amber-950/45 text-amber-200 hover:bg-amber-900/55',
      };
    }
    return {
      label: 'Inspect in 3D',
      tone: 'border-amber-400/50 bg-amber-950/35 text-amber-200 hover:bg-amber-900/45',
    };
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-2 sm:p-5 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-amber-500/45 bg-[#0B1220] shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 bg-[#070B12] px-4 py-3 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2.5">
              <AnimeEmblem variant="casefile" size="md" />
              <h2 className="font-display text-sm sm:text-base font-extrabold text-white">
                {presentMode
                  ? presentTitle ?? (presentTone === 'investigation' ? 'Show Evidence' : 'Present Exhibit')
                  : 'Case File'}
              </h2>
            </div>

            {!presentMode && (
              <div className="flex items-center gap-1 rounded-lg bg-slate-900 p-1">
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setTab('evidence');
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tab === 'evidence'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Evidence
                </button>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setTab('profiles');
                  }}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    tab === 'profiles'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Characters
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onClose();
            }}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:border-slate-500 whitespace-nowrap shrink-0"
          >
            <X className="h-4 w-4" />
            Close
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          {tab === 'evidence' && !(presentMode && presentTarget === 'profiles') ? (
            collectedItems.length === 0 ? (
              <div className="py-12 text-center">
                <p className="font-display text-base font-bold text-slate-300">
                  No evidence logged yet.
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Collect evidence during your investigation to populate your Case File.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Top Zone: Compact Anime Prop Thumbnail Icon Tray */}
                <div>
                  <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
                    {collectedItems.map((item) => {
                      const isSelected = selectedItem?.id === item.id;

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            audioEngine.playClick();
                            setSelectedEvidenceId(item.id);
                          }}
                          className={`group flex flex-col items-center rounded-xl border-2 p-2 text-center transition-all ${
                            isSelected
                              ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_24px_rgba(245,158,11,0.3)] -translate-y-0.5'
                              : 'border-slate-800 bg-slate-950/90 hover:border-slate-600 hover:bg-slate-900'
                          }`}
                        >
                          <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-slate-800/90 bg-[#070B14]">
                            <EvidenceThumbnail item={item} sizeClass="h-full w-full" />
                          </div>
                          <span
                            className={`mt-2 line-clamp-2 font-display text-[11px] sm:text-xs font-bold leading-tight ${
                              isSelected
                                ? 'text-amber-200'
                                : 'text-slate-200 group-hover:text-white'
                            }`}
                          >
                            {item.shortTitle}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Zone: Dedicated Evidence Detail Window (Hidden behind prompt until first click) */}
                <div className="min-h-[196px] rounded-xl border border-slate-800 bg-[#070B13] p-4 sm:p-5">
                  {selectedItem ? (
                    (() => {
                      const { fullyAnalyzed, findings } = getEvidenceProgress(selectedItem);
                      const inspectMeta = getInspectButtonMeta(selectedItem);
                      const canOpenLabInspect =
                        !selectedItem.isNoteOnly &&
                        (selectedItem.linkedTool !== 'samples' || Boolean(selectedItem.inspectionModel));
                      const canAlsoInspect3D =
                        !selectedItem.isNoteOnly &&
                        selectedItem.linkedTool !== 'samples' &&
                        Boolean(selectedItem.inspectionModel);
                      const linkedMatch = (caseDef.physicalEvidenceMatches ?? []).find(
                        (m) =>
                          (m.topEvidenceId === selectedItem.id ||
                            m.bottomEvidenceId === selectedItem.id) &&
                          discoveredEvidenceIds.includes(m.topEvidenceId) &&
                          discoveredEvidenceIds.includes(m.bottomEvidenceId)
                      );
                      const isLinkedMatchDone = linkedMatch
                        ? matchedEvidencePairIds.includes(linkedMatch.id)
                        : false;
                      const showFullSummary =
                        fullyAnalyzed ||
                        Boolean(selectedItem.midTrialCourtExhibit) ||
                        Boolean(selectedItem.isNoteOnly);
                      return (
                        <div className="flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-400">
                              <span>{selectedItem.category}</span>
                              {selectedItem.midTrialCourtExhibit ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-bold text-amber-300">
                                    Entered in Court
                                  </span>
                                </>
                              ) : (
                                !selectedItem.isNoteOnly &&
                                fullyAnalyzed && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="font-bold text-emerald-400">
                                      Analyzed
                                    </span>
                                  </>
                                )
                              )}
                            </div>

                            <h3 className="mt-1 font-display text-base sm:text-lg font-extrabold text-white">
                              {selectedItem.title}
                            </h3>

                            <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-200">
                              {showFullSummary
                                ? selectedItem.upgradedSummary
                                : selectedItem.summary}
                            </p>

                            {(!showFullSummary || isLinkedMatchDone) && findings.length > 0 && (
                              <div className="mt-3 space-y-2 border-t border-slate-800/80 pt-3">
                                <p className="font-mono text-[10px] font-bold tracking-wider text-amber-400 uppercase">
                                  Logged Findings
                                </p>
                                {findings.map((finding, idx) => (
                                  <div
                                    key={`${selectedItem.id}-finding-${idx}`}
                                    className="rounded-lg border border-slate-800 bg-slate-950/90 px-3 py-2"
                                  >
                                    <p className="font-mono text-[10.5px] font-bold text-amber-200">
                                      {finding.label}
                                    </p>
                                    <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                                      {finding.detail}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {(canOpenLabInspect || linkedMatch || presentMode) && (
                            <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800/90 pt-3.5">
                              <div className="flex flex-wrap items-center gap-2">
                                {canOpenLabInspect && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      audioEngine.playClick();
                                      onOpenLabTool(selectedItem.linkedTool, selectedItem.id);
                                    }}
                                    className={`inline-flex min-h-[42px] items-center justify-center rounded-md border px-4 py-2 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${inspectMeta.tone}`}
                                  >
                                    {inspectMeta.label}
                                  </button>
                                )}

                                {canAlsoInspect3D && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      audioEngine.playClick();
                                      onOpenLabTool('samples', selectedItem.id);
                                    }}
                                    className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-slate-600/80 bg-slate-900/90 px-4 py-2 text-xs sm:text-sm font-bold text-slate-200 transition-colors hover:border-amber-400/60 hover:text-white whitespace-nowrap shrink-0"
                                  >
                                    Inspect in 3D
                                  </button>
                                )}

                                {linkedMatch && onOpenEvidenceMatch && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      audioEngine.playClick();
                                      onOpenEvidenceMatch(linkedMatch.id, selectedItem.id);
                                    }}
                                    className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-emerald-400/60 bg-emerald-950/45 px-4 py-2 text-xs sm:text-sm font-bold text-emerald-200 transition-colors hover:bg-emerald-900/55 whitespace-nowrap shrink-0"
                                  >
                                    {isLinkedMatchDone ? 'Review Tear-Edge Match' : 'Match Physical Edge'}
                                  </button>
                                )}
                              </div>

                              {presentMode && (
                                <button
                                  type="button"
                                  onClick={() => onPresentEvidence(selectedItem)}
                                  className={`inline-flex min-h-[44px] items-center justify-center rounded-md px-5 py-2 font-display text-xs sm:text-sm font-extrabold shadow-md transition-colors whitespace-nowrap shrink-0 ${
                                    presentTone === 'investigation'
                                      ? 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                                      : 'bg-red-600 text-white hover:bg-red-500'
                                  }`}
                                >
                                  {presentActionLabel ?? 'Present'}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })()
                  ) : (
                    <div className="flex min-h-[156px] flex-col items-center justify-center gap-2 text-center">
                      <p className="font-display text-sm sm:text-base font-bold text-slate-200">
                        Select an evidence item above
                      </p>
                      <p className="max-w-md text-xs text-slate-400">
                        Click any evidence icon to view its full details, inspect blueprints or lab
                        charts
                        {presentMode
                          ? presentTone === 'investigation'
                            ? ', or show it to the witness.'
                            : ', or present it to the Safety Board.'
                          : '.'}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )
          ) : visibleCharacters.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-base font-bold text-slate-300">
                No characters logged yet.
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Meet people during your investigation to add them to your Case File.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Top Zone: Uniform Character Portrait Thumbnail Tray */}
              <div>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 sm:gap-3">
                  {visibleCharacters.map((id) => {
                    const c = CHARACTERS[id];
                    const isSelected = selectedCharacter === id;

                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedCharacterId(id);
                        }}
                        className={`group flex flex-col items-center rounded-xl border-2 p-2 text-center transition-all ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/15 shadow-[0_0_24px_rgba(245,158,11,0.3)] -translate-y-0.5'
                            : 'border-slate-800 bg-slate-950/90 hover:border-slate-600 hover:bg-slate-900'
                        }`}
                      >
                        <div className="relative aspect-square w-full overflow-hidden rounded-lg border border-slate-800/90 bg-[#070B14]">
                          <CharacterPortrait speakerId={id} mood="neutral" size="cutin" />
                        </div>
                        <span
                          className={`mt-2 line-clamp-2 font-display text-[11px] sm:text-xs font-bold leading-tight ${
                            isSelected
                              ? 'text-amber-200'
                              : 'text-slate-200 group-hover:text-white'
                          }`}
                        >
                          {c.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Zone: Uniform Character Detail Window (Hidden behind prompt until first click) */}
              <div className="min-h-[196px] rounded-xl border border-slate-800 bg-[#070B13] p-4 sm:p-5">
                {selectedCharacter ? (
                  (() => {
                    const unlockedNotes = getCharacterUnlockedNotes(
                      selectedCharacter,
                      readTalkTopicIds,
                      presentedWitnessReactionIds
                    );
                    return (
                      <div className="flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-[11px] text-slate-400">
                            <span>Character File</span>
                          </div>

                          <h3 className="mt-1 font-display text-base sm:text-lg font-extrabold text-white">
                            {CHARACTERS[selectedCharacter].name}
                          </h3>

                          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-200">
                            {getCharacterBio(selectedCharacter, caseId)}
                          </p>

                          {unlockedNotes.length > 0 && (
                            <div className="mt-3.5 border-t border-slate-800/80 pt-3">
                              <p className="font-mono text-[11px] font-semibold text-amber-300/90">
                                Investigation Notes
                              </p>
                              <ul className="mt-1.5 space-y-1.5 text-xs sm:text-sm leading-relaxed text-slate-300">
                                {unlockedNotes.map((note, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span
                                      aria-hidden="true"
                                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-amber-400/80"
                                    />
                                    <span>{note}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {presentMode && presentTarget === 'profiles' && onPresentCharacter && (
                            <div className="mt-4 flex items-center justify-end border-t border-slate-800/90 pt-3.5">
                              <button
                                type="button"
                                onClick={() => onPresentCharacter(selectedCharacter)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-red-600 px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-md transition-colors hover:bg-red-500 whitespace-nowrap shrink-0"
                              >
                                {presentActionLabel ?? 'Present Profile'}
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })()
                ) : (
                  <div className="flex min-h-[156px] flex-col items-center justify-center gap-2 text-center">
                    <p className="font-display text-sm sm:text-base font-bold text-slate-200">
                      Select a character thumbnail above
                    </p>
                    <p className="max-w-md text-xs text-slate-400">
                      {presentMode && presentTarget === 'profiles'
                        ? 'Click a character portrait to summon them before the Safety Board.'
                        : 'Click any character portrait to review their background and connection to the case.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
