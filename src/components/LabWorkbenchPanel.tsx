import {
  CheckCircle2,
  FlaskConical,
  FlipHorizontal2,
  Microscope,
  RefreshCcw,
  RotateCcw,
  RotateCw,
  Ruler,
  Search,
  Wrench,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  ChemicalDiscrepancyItem,
  HardwareDefectSpot,
  HardwareLensMode,
  HardwareSpecimen,
  InspectionClueHotspot,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { LabCourtroomBanner, LabEquipmentHeader, LabHelpButton } from './lab/LabPrimitives';
import { ThreeExhibitStage, type CameraCommand } from './three/ThreeExhibitStage';

interface LabWorkbenchPanelProps {
  investigationPhase: 1 | 2 | 3;
  discoveredEvidenceIds: string[];
  hardwareSpecimens: HardwareSpecimen[];
  chemicalDiscrepancies: ChemicalDiscrepancyItem[];
  flaggedHardwareIds: string[];
  flaggedDiscrepancyIds: string[];
  overlayRan: boolean;
  onFlagHardwareDefect: (defect: HardwareDefectSpot, specimen: HardwareSpecimen) => void;
  onRunChemicalOverlay: () => void;
  onToggleFlagDiscrepancy: (item: ChemicalDiscrepancyItem) => void;
  initialSpecimenEvidenceId?: string | null;
  initialSubMode?: 'physical' | 'chemical';
  activeSubMode?: 'physical' | 'chemical';
  onSubModeChange?: (mode: 'physical' | 'chemical') => void;
  onReplayTutorial?: (mode: 'physical' | 'chemical') => void;
  physicalPrompt?: {
    title: string;
    instruction: string;
    onPresentDefect: (defectId: string) => void;
  } | null;
  chemicalPrompt?: {
    title: string;
    instruction: string;
    onPresentDiscrepancy: (discrepancyId: string) => void;
  } | null;
}

const LENS_TABS: { id: HardwareLensMode; label: string; icon: typeof Search }[] = [
  { id: 'macro', label: 'Visual Macro', icon: Search },
  { id: 'metallurgy', label: 'Shear & Metallurgy', icon: Microscope },
  { id: 'caliper', label: 'Caliper & Spec', icon: Ruler },
];

export function LabWorkbenchPanel({
  investigationPhase,
  discoveredEvidenceIds,
  hardwareSpecimens,
  chemicalDiscrepancies,
  flaggedHardwareIds,
  flaggedDiscrepancyIds,
  overlayRan,
  onFlagHardwareDefect,
  onRunChemicalOverlay,
  onToggleFlagDiscrepancy,
  initialSpecimenEvidenceId = null,
  initialSubMode = 'physical',
  activeSubMode,
  onSubModeChange,
  onReplayTutorial,
  physicalPrompt,
  chemicalPrompt,
}: LabWorkbenchPanelProps) {
  const lockedPhysical = Boolean(physicalPrompt);
  const lockedChemical = Boolean(chemicalPrompt);

  const availableSpecimens = useMemo(
    () =>
      hardwareSpecimens.filter(
        (s) =>
          lockedPhysical ||
          (s.investigationPhase <= investigationPhase && discoveredEvidenceIds.includes(s.evidenceId))
      ),
    [hardwareSpecimens, lockedPhysical, investigationPhase, discoveredEvidenceIds]
  );

  const availableDiscrepancies = useMemo(
    () =>
      chemicalDiscrepancies.filter(
        (d) => lockedChemical || d.investigationPhase <= investigationPhase
      ),
    [chemicalDiscrepancies, lockedChemical, investigationPhase]
  );

  const hasChemicalUnlocked =
    lockedChemical || (investigationPhase >= 2 && availableDiscrepancies.length > 0);

  const [internalSubMode, setInternalSubMode] = useState<'physical' | 'chemical'>(
    lockedChemical ? 'chemical' : lockedPhysical ? 'physical' : activeSubMode ?? initialSubMode
  );
  const subMode: 'physical' | 'chemical' = lockedChemical
    ? 'chemical'
    : lockedPhysical
      ? 'physical'
      : activeSubMode ?? internalSubMode;

  const setSubMode = (nextMode: 'physical' | 'chemical') => {
    setInternalSubMode(nextMode);
    onSubModeChange?.(nextMode);
  };

  const initialMatchedSpecimen = initialSpecimenEvidenceId
    ? availableSpecimens.find((s) => s.evidenceId === initialSpecimenEvidenceId)
    : undefined;

  const [selectedSpecimenId, setSelectedSpecimenId] = useState<string>(
    initialMatchedSpecimen?.id ?? availableSpecimens[0]?.id ?? hardwareSpecimens[0]?.id ?? ''
  );
  const [lens, setLens] = useState<HardwareLensMode>(
    initialMatchedSpecimen?.defects[0]?.lens ??
      availableSpecimens[0]?.defects[0]?.lens ??
      'macro'
  );
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(null);
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [selectedDiscrepancyId, setSelectedDiscrepancyId] = useState<string>(
    availableDiscrepancies[0]?.id ?? chemicalDiscrepancies[0]?.id ?? ''
  );

  useEffect(() => {
    if (lockedChemical) setInternalSubMode('chemical');
    else if (lockedPhysical) setInternalSubMode('physical');
  }, [lockedChemical, lockedPhysical]);

  useEffect(() => {
    if (!initialSpecimenEvidenceId) return;
    const match = availableSpecimens.find((s) => s.evidenceId === initialSpecimenEvidenceId);
    if (match) {
      setSelectedSpecimenId(match.id);
      setSelectedDefectId(null);
      setCameraCommand(null);
      if (match.defects[0]) {
        setLens(match.defects[0].lens);
      }
    }
  }, [initialSpecimenEvidenceId, availableSpecimens]);

  useEffect(() => {
    if (!availableSpecimens.some((s) => s.id === selectedSpecimenId) && availableSpecimens[0]) {
      setSelectedSpecimenId(availableSpecimens[0].id);
      setSelectedDefectId(null);
      setCameraCommand(null);
      if (availableSpecimens[0].defects[0]) {
        setLens(availableSpecimens[0].defects[0].lens);
      }
    }
  }, [availableSpecimens, selectedSpecimenId]);

  useEffect(() => {
    if (
      !availableDiscrepancies.some((d) => d.id === selectedDiscrepancyId) &&
      availableDiscrepancies[0]
    ) {
      setSelectedDiscrepancyId(availableDiscrepancies[0].id);
    }
  }, [availableDiscrepancies, selectedDiscrepancyId]);

  const activeSpecimen =
    availableSpecimens.find((s) => s.id === selectedSpecimenId) ?? availableSpecimens[0] ?? null;

  const visibleDefects = useMemo(
    () => (activeSpecimen ? activeSpecimen.defects.filter((d) => d.lens === lens) : []),
    [activeSpecimen, lens]
  );

  const stageClues: InspectionClueHotspot[] = useMemo(
    () =>
      visibleDefects.map((defect) => ({
        id: defect.id,
        face: 'front',
        label: defect.label,
        shortBadge: defect.tagCode,
        xPercent: defect.xPercent,
        yPercent: defect.yPercent,
        findingText: defect.findingSummary,
        contradictionNote: defect.contradictionHook,
      })),
    [visibleDefects]
  );

  const selectedDefect =
    visibleDefects.find((d) => d.id === selectedDefectId) ??
    visibleDefects[0] ??
    activeSpecimen?.defects.find((d) => d.id === selectedDefectId) ??
    null;

  const selectedDiscrepancy =
    availableDiscrepancies.find((d) => d.id === selectedDiscrepancyId) ??
    availableDiscrepancies[0] ??
    null;

  const caliperHudText = useMemo(() => {
    if (!activeSpecimen) return undefined;
    const primaryAnomaly = activeSpecimen.telemetrySpecs.find((r) => r.status === 'Anomaly');
    if (!primaryAnomaly) return activeSpecimen.tag;
    return `${activeSpecimen.tag} · ${primaryAnomaly.label}: ${primaryAnomaly.measured} (OEM ${primaryAnomaly.oem})`;
  }, [activeSpecimen]);

  const sendCameraCommand = (type: CameraCommand['type']) => {
    audioEngine.playClick();
    setCameraCommand((prev) => ({ type, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleSelectSpecimen = (spec: HardwareSpecimen) => {
    audioEngine.playClick();
    setSelectedSpecimenId(spec.id);
    setSelectedDefectId(null);
    setCameraCommand(null);
    if (!spec.defects.some((d) => d.lens === lens) && spec.defects[0]) {
      setLens(spec.defects[0].lens);
    }
  };

  const handleSelect3dDefect = (clue: InspectionClueHotspot) => {
    if (!activeSpecimen) return;
    const defect = activeSpecimen.defects.find((d) => d.id === clue.id);
    if (!defect) return;
    setSelectedDefectId(defect.id);
    if (!flaggedHardwareIds.includes(defect.id)) {
      audioEngine.playEvidenceChime();
      onFlagHardwareDefect(defect, activeSpecimen);
    } else {
      audioEngine.playClick();
    }
  };

  return (
    <div className="flex flex-col gap-3.5">
      {/* Unified Courtroom Follow-Up Directive Banner */}
      {physicalPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · PHYSICAL HARDWARE BENCH"
          title={physicalPrompt.title}
          instruction={physicalPrompt.instruction}
          selectedSummary={
            selectedDefect && activeSpecimen
              ? `Selected: ${activeSpecimen.tag} · ${selectedDefect.tagCode}`
              : undefined
          }
          actionLabel={selectedDefect ? 'Present Hardware Finding' : undefined}
          onAction={
            selectedDefect ? () => physicalPrompt.onPresentDefect(selectedDefect.id) : undefined
          }
        />
      )}
      {chemicalPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · CHEMICAL DISCREPANCY BENCH"
          title={chemicalPrompt.title}
          instruction={chemicalPrompt.instruction}
          selectedSummary={
            selectedDiscrepancy ? `Selected: ${selectedDiscrepancy.parameter}` : undefined
          }
          actionLabel={selectedDiscrepancy ? 'Present Chemical Discrepancy' : undefined}
          onAction={
            selectedDiscrepancy
              ? () => chemicalPrompt.onPresentDiscrepancy(selectedDiscrepancy.id)
              : undefined
          }
        />
      )}

      {/* Bench Sub-Mode Switcher (mobile-scrollable, zero progress counters) */}
      {!lockedPhysical && !lockedChemical && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-800 bg-[#070B12] px-3.5 py-2.5 sm:px-4">
          <div className="w-full min-w-0 sm:w-auto overflow-x-auto overscroll-x-contain scrollbar-hide">
            <div className="inline-flex items-center gap-1 rounded-lg bg-slate-900 p-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClick();
                  setSubMode('physical');
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3.5 py-2 font-display text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                  subMode === 'physical'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Wrench className="h-3.5 w-3.5" />
                Physical Hardware Bench
              </button>
              <button
                type="button"
                disabled={!hasChemicalUnlocked}
                onClick={() => {
                  audioEngine.playClick();
                  setSubMode('chemical');
                }}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md px-3.5 py-2 font-display text-xs font-bold transition-colors whitespace-nowrap shrink-0 disabled:opacity-40 disabled:cursor-not-allowed ${
                  subMode === 'chemical'
                    ? 'bg-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <FlaskConical className="h-3.5 w-3.5" />
                Chemical Discrepancy Bench
              </button>
            </div>
          </div>

          {onReplayTutorial && (
            <LabHelpButton onClick={() => onReplayTutorial(subMode)} />
          )}
        </div>
      )}

      {/* SUB-MODE A: UNIFIED 3D PHYSICAL HARDWARE ANALYSIS BENCH */}
      {subMode === 'physical' ? (
        availableSpecimens.length === 0 || !activeSpecimen ? (
          <div className="rounded-xl border border-slate-800 bg-[#070B12] py-12 text-center">
            <p className="font-display text-base font-bold text-slate-200">
              No physical hardware specimens logged yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Collect damaged valves, seals, or gaskets during your plant inspection to examine them here in 3D.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left / Center: Specimen Selector + Lens Switcher + Interactive 3D Stage */}
            <div className="space-y-3 lg:col-span-7">
              <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain scrollbar-hide">
                <div className="flex items-center gap-2">
                  {availableSpecimens.map((spec) => {
                    const active = spec.id === activeSpecimen.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => handleSelectSpecimen(spec)}
                        className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'border-amber-400 bg-amber-500/15 text-amber-200'
                            : 'border-slate-800 bg-[#070B12] text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                      >
                        <span className="font-mono font-bold">{spec.tag}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Diagnostic Lens Selector (mobile-scrollable, zero spoiler badges) */}
              <div
                data-spotlight-id="wb-lens-tabs"
                className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-800 bg-[#070B12] px-3.5 py-2.5"
              >
                <span className="font-mono text-[11px] font-semibold text-slate-400 whitespace-nowrap shrink-0">
                  Diagnostic Lens
                </span>
                <div className="w-full min-w-0 sm:w-auto overflow-x-auto overscroll-x-contain scrollbar-hide">
                  <div className="inline-flex items-center gap-1 rounded-lg bg-slate-900 p-1">
                    {LENS_TABS.map((lt) => {
                      const Icon = lt.icon;
                      const active = lens === lt.id;
                      return (
                        <button
                          key={lt.id}
                          type="button"
                          onClick={() => {
                            audioEngine.playClick();
                            setLens(lt.id);
                            setSelectedDefectId(null);
                          }}
                          className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-sky-500 text-slate-950'
                              : 'text-slate-300 hover:text-white'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {lt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Embedded Interactive 3D Hardware Diagnostic Stage */}
              <div
                data-spotlight-id="wb-schematic-stage"
                className="overflow-hidden rounded-xl border border-slate-800 bg-[#060B14]"
              >
                <div className="relative aspect-[16/10] w-full min-h-[260px]">
                  <ThreeExhibitStage
                    modelId={activeSpecimen.modelId}
                    clues={stageClues}
                    foundClueIds={flaggedHardwareIds}
                    activeClueId={selectedDefect?.id ?? null}
                    cameraCommand={cameraCommand}
                    onSelectClue={handleSelect3dDefect}
                    lensMode={lens}
                    caliperHudText={caliperHudText}
                  />
                </div>

                {/* Compact 3D Orbit & Camera Controls Strip */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-[#070B12] px-3 py-2">
                  <span className="font-mono text-[10.5px] text-slate-400">
                    Drag to orbit 360° · Tap highlighted hardware markers to log
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('rotateLeft')}
                      aria-label="Rotate specimen left"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('rotateRight')}
                      aria-label="Rotate specimen right"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <RotateCw className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('flip')}
                      aria-label="Flip specimen 180 degrees"
                      className="inline-flex h-8 items-center gap-1 rounded border border-slate-800 bg-slate-900 px-2 font-mono text-[10.5px] font-semibold text-slate-300 transition-colors hover:border-slate-600 hover:text-white whitespace-nowrap"
                    >
                      <FlipHorizontal2 className="h-3.5 w-3.5" />
                      Flip
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('zoomIn')}
                      aria-label="Zoom in"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <ZoomIn className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('zoomOut')}
                      aria-label="Zoom out"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <ZoomOut className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('reset')}
                      aria-label="Reset camera view"
                      className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-800 bg-slate-900 text-slate-300 transition-colors hover:border-slate-600 hover:text-white"
                    >
                      <RefreshCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Telemetry Table + Selected Defect Readout */}
            <div
              data-spotlight-id="wb-telemetry-panel"
              className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-[#070B13] p-4 lg:col-span-5"
            >
              <div className="space-y-3">
                <div>
                  <p className="font-mono text-[11px] text-amber-400">
                    {activeSpecimen.tag} · 3D Physical Metallurgy &amp; Tolerance Log
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-extrabold text-white">
                    {activeSpecimen.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">{activeSpecimen.subtitle}</p>
                </div>

                {/* OEM vs Measured Tolerance Table */}
                <div className="overflow-x-auto rounded-lg border border-slate-800">
                  <table className="w-full text-left font-mono text-[11px] tabular-nums">
                    <thead className="bg-slate-900/90 text-slate-400">
                      <tr>
                        <th className="px-2.5 py-1.5 font-semibold">Metric</th>
                        <th className="px-2.5 py-1.5 font-semibold">OEM Spec</th>
                        <th className="px-2.5 py-1.5 font-semibold">Measured</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {activeSpecimen.telemetrySpecs.map((row) => (
                        <tr key={row.label} className="bg-slate-950/60">
                          <td className="px-2.5 py-1.5 text-slate-300">{row.label}</td>
                          <td className="px-2.5 py-1.5 text-slate-400">{row.oem}</td>
                          <td
                            className={`px-2.5 py-1.5 font-bold ${
                              row.status === 'Anomaly' ? 'text-rose-300' : 'text-emerald-300'
                            }`}
                          >
                            {row.measured}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Selected Defect Detail Card */}
                {selectedDefect ? (
                  <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="font-bold text-amber-300">{selectedDefect.label}</span>
                      <span className="text-slate-400">
                        {flaggedHardwareIds.includes(selectedDefect.id)
                          ? 'Logged'
                          : 'Click 3D marker to log'}
                      </span>
                    </div>
                    <p className="mt-1.5 font-mono text-xs text-rose-300 tabular-nums">
                      Measured: {selectedDefect.measuredValue} · Spec: {selectedDefect.oemSpec}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-slate-200">
                      {selectedDefect.findingSummary}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-sky-300">
                      {selectedDefect.contradictionHook}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-slate-800 bg-slate-950/75 p-3.5">
                    <p className="text-xs leading-relaxed text-slate-300">
                      No anomalies detected under{' '}
                      <span className="font-semibold text-white">
                        {LENS_TABS.find((t) => t.id === lens)?.label}
                      </span>
                      . Switch to Shear &amp; Metallurgy or Caliper &amp; Spec to reveal internal defects on this 3D specimen.
                    </p>
                  </div>
                )}
              </div>

              {/* Action Footer */}
              {selectedDefect && (() => {
                const isDefectFlagged = flaggedHardwareIds.includes(selectedDefect.id);
                return (
                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-800 pt-3">
                    <button
                      type="button"
                      disabled={isDefectFlagged}
                      onClick={() => {
                        if (isDefectFlagged) return;
                        audioEngine.playEvidenceChime();
                        onFlagHardwareDefect(selectedDefect, activeSpecimen);
                      }}
                      className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        isDefectFlagged
                          ? 'border-emerald-500/55 bg-emerald-950/45 text-emerald-200 cursor-default'
                          : 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                      }`}
                    >
                      {isDefectFlagged && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      {isDefectFlagged ? 'Defect Logged' : 'Log Defect Finding'}
                    </button>
                    {physicalPrompt && (
                      <button
                        type="button"
                        onClick={() => physicalPrompt.onPresentDefect(selectedDefect.id)}
                        className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-red-600 px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-md hover:bg-red-500 whitespace-nowrap shrink-0"
                      >
                        Present Hardware Finding
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        )
      ) : (
        /* SUB-MODE B: CHEMICAL DISCREPANCY AUDIT BENCH */
        <div className="flex flex-col gap-3.5">
          <LabEquipmentHeader
            icon={<FlaskConical className="h-4 w-4" />}
            accentTone="cyan"
            title="Chemical Discrepancy Audit · Batch #P9-2209"
            subtitle="Official QA Certificate vs. Raw Instrument Measurement Overlay"
            actions={
              <button
                type="button"
                data-spotlight-id="wb-overlay-btn"
                disabled={overlayRan}
                onClick={() => {
                  if (overlayRan) return;
                  audioEngine.playEvidenceChime();
                  onRunChemicalOverlay();
                }}
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md px-4 py-2 font-display text-xs font-extrabold transition-colors whitespace-nowrap shrink-0 ${
                  overlayRan
                    ? 'border border-emerald-500/55 bg-emerald-950/45 text-emerald-200 cursor-default'
                    : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400'
                }`}
              >
                {overlayRan && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                {overlayRan ? 'Overlay Active' : 'Run Report vs. Raw Overlay'}
              </button>
            }
          />

          {/* Dual-Trace Overlay Chromatogram / Assay Comparison SVG */}
          <div
            data-spotlight-id="wb-overlay-chart"
            className="rounded-xl border border-slate-800 bg-[#060B14] p-3 sm:p-4"
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-400">
              <span>Overlay Trace · Official QA Report (Dashed Amber) vs. Raw Measured Sample (Solid Cyan)</span>
              <span>{overlayRan ? 'Measured Peaks Plotted' : 'Run Overlay to Plot Raw Sample'}</span>
            </div>
            <svg viewBox="0 0 760 210" className="h-auto w-full" role="img" aria-label="Chemical Report vs Raw Sample Overlay">
              <rect width="760" height="210" fill="#050912" rx="6" />
              {[40, 85, 130, 175].map((y) => (
                <line key={y} x1="46" y1={y} x2="736" y2={y} stroke="#1E293B" strokeWidth="1" />
              ))}
              <line x1="46" y1="175" x2="736" y2="175" stroke="#475569" strokeWidth="1.5" />

              {availableDiscrepancies.map((item, idx) => {
                const spacing = 640 / Math.max(1, availableDiscrepancies.length);
                const cx = 96 + idx * spacing;
                const repH = Math.max(6, (item.reportedPeakHeight / 100) * 130);
                const measH = Math.max(6, (item.measuredPeakHeight / 100) * 130);
                const isSelected = selectedDiscrepancy?.id === item.id;
                const isFlagged = flaggedDiscrepancyIds.includes(item.id);
                return (
                  <g
                    key={item.id}
                    className="cursor-pointer"
                    onClick={() => {
                      audioEngine.playClick();
                      setSelectedDiscrepancyId(item.id);
                    }}
                  >
                    {/* Reported QA Certificate peak (dashed amber) */}
                    <path
                      d={`M ${cx - 34} 175 Q ${cx} ${175 - repH * 1.4} ${cx + 34} 175`}
                      fill="rgba(245, 158, 11, 0.12)"
                      stroke="#F59E0B"
                      strokeWidth={isSelected ? '2.8' : '2'}
                      strokeDasharray="5 4"
                    />
                    {/* Measured raw chromatogram peak (solid cyan / crimson when anomalous) */}
                    {overlayRan && (
                      <path
                        d={`M ${cx - 28} 175 Q ${cx} ${175 - measH * 1.4} ${cx + 28} 175`}
                        fill={item.isViolation ? 'rgba(244, 63, 94, 0.22)' : 'rgba(56, 189, 248, 0.2)'}
                        stroke={item.isViolation ? '#FB7185' : '#38BDF8'}
                        strokeWidth={isSelected ? '3.2' : '2.2'}
                      />
                    )}
                    <text
                      x={cx}
                      y="196"
                      textAnchor="middle"
                      fontFamily="'JetBrains Mono', monospace"
                      fontSize="10.5"
                      fill={isSelected ? '#FFFFFF' : isFlagged ? '#34D399' : '#94A3B8'}
                      fontWeight={isSelected ? '700' : '500'}
                    >
                      {item.parameter}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Discrepancy Comparison Matrix & Inspector */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div
              data-spotlight-id="wb-discrepancy-table"
              className="overflow-x-auto rounded-xl border border-slate-800 bg-[#070B13] lg:col-span-7"
            >
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 bg-slate-900/90 font-mono text-[11px] text-slate-400">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Parameter</th>
                    <th className="px-3 py-2.5 font-semibold">Plant Report</th>
                    <th className="px-3 py-2.5 font-semibold">Raw Measured</th>
                    <th className="px-3 py-2.5 font-semibold">Safety Spec</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums">
                  {availableDiscrepancies.map((item) => {
                    const isSelected = selectedDiscrepancy?.id === item.id;
                    const isFlagged = flaggedDiscrepancyIds.includes(item.id);
                    return (
                      <tr
                        key={item.id}
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedDiscrepancyId(item.id);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-cyan-500/15 text-white'
                            : 'bg-slate-950/60 text-slate-300 hover:bg-slate-900/80'
                        }`}
                      >
                        <td className="px-3 py-2.5 font-sans font-semibold">
                          <span>{item.parameter}</span>
                          {isFlagged && (
                            <span className="ml-2 font-mono text-[10px] font-bold text-emerald-400">
                              FLAGGED
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-amber-200">{item.reportedValue}</td>
                        <td
                          className={`px-3 py-2.5 font-bold ${
                            overlayRan
                              ? item.isViolation
                                ? 'text-rose-300'
                                : 'text-emerald-300'
                              : 'text-slate-500'
                          }`}
                        >
                          {overlayRan ? item.measuredValue : 'Pending run'}
                        </td>
                        <td className="px-3 py-2.5 text-slate-400">{item.safetyLimit}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Selected Discrepancy Forensic Breakdown */}
            <div
              data-spotlight-id="wb-discrepancy-panel"
              className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-[#070B13] p-4 lg:col-span-5"
            >
              {selectedDiscrepancy ? (
                <>
                  <div className="space-y-2">
                    <p className="font-mono text-[11px] text-cyan-300">
                      {selectedDiscrepancy.methodTag} · {selectedDiscrepancy.regulationRef}
                    </p>
                    <h4 className="font-display text-base font-extrabold text-white">
                      {selectedDiscrepancy.violationTitle}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-200">
                      {overlayRan
                        ? selectedDiscrepancy.forensicExplanation
                        : 'Run the Report vs. Raw Overlay above to reveal measured laboratory deviations against the submitted QA certificate.'}
                    </p>
                  </div>

                  {((overlayRan && selectedDiscrepancy.isViolation) || Boolean(chemicalPrompt)) && (
                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-800 pt-3">
                      {overlayRan && selectedDiscrepancy.isViolation && (() => {
                        const isDiscrepancyFlagged = flaggedDiscrepancyIds.includes(
                          selectedDiscrepancy.id
                        );
                        return (
                          <button
                            type="button"
                            data-spotlight-id="wb-flag-violation-btn"
                            disabled={isDiscrepancyFlagged}
                            onClick={() => {
                              if (isDiscrepancyFlagged) return;
                              audioEngine.playEvidenceChime();
                              onToggleFlagDiscrepancy(selectedDiscrepancy);
                            }}
                            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-md border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                              isDiscrepancyFlagged
                                ? 'border-emerald-500/55 bg-emerald-950/45 text-emerald-200 cursor-default'
                                : 'border-cyan-400/70 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/60'
                            }`}
                          >
                            {isDiscrepancyFlagged && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                            {isDiscrepancyFlagged ? 'Violation Logged' : 'Flag Safety Violation'}
                          </button>
                        );
                      })()}

                      {chemicalPrompt && (
                        <button
                          type="button"
                          onClick={() => chemicalPrompt.onPresentDiscrepancy(selectedDiscrepancy.id)}
                          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-red-600 px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-md hover:bg-red-500 whitespace-nowrap shrink-0"
                        >
                          Present Chemical Discrepancy
                        </button>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-400">Select a parameter row to inspect discrepancies.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
