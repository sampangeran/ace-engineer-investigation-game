import { FlipHorizontal2, RefreshCcw, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, EvidenceItem, InspectionClueHotspot } from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';
import { LabHelpButton } from './lab/LabPrimitives';
import { ThreeExhibitStage, type CameraCommand } from './three/ThreeExhibitStage';

interface EvidenceInspector3DProps {
  caseId?: CaseId;
  discoveredEvidenceIds: string[];
  foundClueIds: string[];
  completedAssayIds: string[];
  onDiscoverClue: (clue: InspectionClueHotspot, evidence: EvidenceItem) => void;
  onCompleteAssay: (assayId: string) => void;
  onReplayTutorial?: () => void;
  canPresentInCourt?: boolean;
  onPresentEvidence?: (evidenceId: string) => void;
  initialSelectedId?: string | null;
  focusedSingleItem?: boolean;
}

export function EvidenceInspector3D({
  caseId = 'case-01',
  discoveredEvidenceIds,
  foundClueIds,
  completedAssayIds,
  onDiscoverClue,
  onCompleteAssay,
  onReplayTutorial,
  canPresentInCourt = false,
  onPresentEvidence,
  initialSelectedId = null,
  focusedSingleItem = false,
}: EvidenceInspector3DProps) {
  const caseDef = getCaseDefinition(caseId);
  const [subTab, setSubTab] = useState<'inspect3d' | 'assays'>('inspect3d');
  const inspectableItems = caseDef.evidenceItems.filter(
    (e) => Boolean(e.inspectionModel) && discoveredEvidenceIds.includes(e.id)
  );

  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId ?? inspectableItems[0]?.id ?? ''
  );
  const [cameraCommand, setCameraCommand] = useState<CameraCommand | null>(null);
  const [facingBack, setFacingBack] = useState(false);
  const [activeClue, setActiveClue] = useState<InspectionClueHotspot | null>(null);

  // Chemical assay simulation state
  const [runningAssayId, setRunningAssayId] = useState<string | null>(null);
  const [assayProgress, setAssayProgress] = useState(0);

  const activeItem =
    inspectableItems.find((e) => e.id === selectedId) ?? inspectableItems[0] ?? null;

  useEffect(() => {
    if (
      initialSelectedId &&
      inspectableItems.some((item) => item.id === initialSelectedId) &&
      selectedId !== initialSelectedId
    ) {
      setSelectedId(initialSelectedId);
      setFacingBack(false);
      setActiveClue(null);
      setCameraCommand(null);
    }
  }, [initialSelectedId, inspectableItems, selectedId]);

  const sendCameraCommand = (type: CameraCommand['type']) => {
    audioEngine.playClick();
    setCameraCommand((prev) => ({ type, seq: (prev?.seq ?? 0) + 1 }));
  };

  const handleSelectItem = (id: string) => {
    audioEngine.playClick();
    setSelectedId(id);
    setFacingBack(false);
    setActiveClue(null);
    setCameraCommand(null);
  };

  const handleSelectClue = (clue: InspectionClueHotspot) => {
    if (!activeItem) return;
    setActiveClue(clue);
    if (!foundClueIds.includes(clue.id)) {
      audioEngine.playEvidenceChime();
      onDiscoverClue(clue, activeItem);
    } else {
      audioEngine.playClick();
    }
  };

  const handleRunAssay = (assayId: string) => {
    if (runningAssayId) return;
    audioEngine.playAssayBubble();
    setRunningAssayId(assayId);
    setAssayProgress(0);
    const start = performance.now();
    const duration = 1250;

    const tick = (now: number) => {
      const pct = Math.min(1, (now - start) / duration);
      setAssayProgress(pct);
      if (pct < 1) {
        window.requestAnimationFrame(tick);
      } else {
        setRunningAssayId(null);
        audioEngine.playEvidenceChime();
        onCompleteAssay(assayId);
      }
    };
    window.requestAnimationFrame(tick);
  };

  const itemClues = activeItem?.inspectionClues ?? [];
  const foundClues = itemClues.filter((c) => foundClueIds.includes(c.id));

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {/* Sub-mode Toggle (Only shown if Bench Chemical Assays feature flag is enabled) */}
      {Boolean(caseDef.enableInlineBenchAssays) && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-1.5 rounded-lg bg-slate-900 p-1">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSubTab('inspect3d');
              }}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'inspect3d'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              3D Evidence Inspector
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setSubTab('assays');
              }}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                subTab === 'assays'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Bench Chemical Assays
            </button>
          </div>
          <p className="font-mono text-[11px] text-slate-400">
            Drag to orbit 360° · Click highlighted parts or markers to log clues
          </p>
        </div>
      )}

      {subTab === 'inspect3d' || !caseDef.enableInlineBenchAssays ? (
        inspectableItems.length === 0 ? (
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-10 text-center">
            <p className="font-display text-base font-bold text-slate-300">
              No physical evidence collected yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Examine hotspots across {caseDef.unitLabel} to collect physical evidence and logs for 3D inspection.
            </p>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-3.5 sm:gap-4 ${
              focusedSingleItem ? '' : 'lg:grid-cols-12'
            }`}
          >
            {/* Left Exhibit Selector Tray (hidden when opened in focused single-exhibit mode) */}
            {!focusedSingleItem && (
              <div className="lg:col-span-3">
                <div className="flex gap-2 overflow-x-auto overscroll-x-contain scrollbar-hide pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
                  {inspectableItems.map((item) => {
                    const isSelected = activeItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectItem(item.id)}
                        className={`flex min-w-[164px] shrink-0 lg:min-w-0 lg:w-full items-center gap-2.5 rounded-lg border px-3 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-amber-400 bg-amber-500/15 text-white'
                            : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                        }`}
                      >
                        {item.thumbnailUrl ? (
                          <img
                            src={item.thumbnailUrl}
                            alt={item.shortTitle}
                            referrerPolicy="no-referrer"
                            className="h-10 w-10 shrink-0 rounded-md border border-slate-700/80 object-cover bg-slate-950"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-700/80 bg-slate-950">
                            <AnimeEmblem variant="casefile" size="sm" />
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <span className="block truncate font-display text-xs font-bold">
                            {item.shortTitle}
                          </span>
                          <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                            {item.category}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Center Real Three.js 3D Interactive Stage */}
            <div
              className={`${
                focusedSingleItem ? 'w-full' : 'lg:col-span-9'
              } flex flex-col gap-3`}
            >
              <div
                data-spotlight-id="inspect3d-stage"
                className="relative h-[340px] sm:h-[420px] w-full overflow-hidden rounded-xl border border-slate-800 bg-[#060B14] touch-none overscroll-none"
              >
                {/* Live Three.js WebGL Stage */}
                {activeItem?.inspectionModel && (
                  <ThreeExhibitStage
                    key={activeItem.id}
                    modelId={activeItem.inspectionModel}
                    clues={itemClues}
                    foundClueIds={foundClueIds}
                    activeClueId={activeClue?.id ?? null}
                    cameraCommand={cameraCommand}
                    onSelectClue={handleSelectClue}
                    onFacingBackChange={setFacingBack}
                  />
                )}

                {/* Minimal Top-Left Orientation Pill (solid bg, no backdrop-filter over WebGL) */}
                <div className="pointer-events-none absolute left-3 top-3 z-10 rounded border border-slate-700/90 bg-[#0A101E] px-2.5 py-1 font-mono text-[10.5px] text-slate-200">
                  {facingBack ? 'BACK VIEW' : 'FRONT VIEW'}
                </div>

                {/* Top-Right Help Control */}
                {onReplayTutorial && (
                  <div className="pointer-events-auto absolute right-3 top-3 z-20">
                    <LabHelpButton onClick={onReplayTutorial} />
                  </div>
                )}

                {/* Stage Controls Bar (pointer-events-none container so gaps pass touches to 3D orbit) */}
                <div
                  data-spotlight-id="inspect3d-controls"
                  className="pointer-events-none absolute bottom-2.5 inset-x-2.5 sm:bottom-3 sm:inset-x-3 z-20 flex flex-wrap items-center justify-between gap-1.5 sm:gap-2"
                >
                  <div className="pointer-events-auto flex flex-wrap items-center gap-1 sm:gap-1.5">
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('rotateLeft')}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-slate-700 bg-[#0B1220] px-2 py-1 text-slate-200 hover:border-amber-400 active:bg-slate-800"
                      title="Rotate Left"
                      aria-label="Rotate Left"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('rotateRight')}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-slate-700 bg-[#0B1220] px-2 py-1 text-slate-200 hover:border-amber-400 active:bg-slate-800"
                      title="Rotate Right"
                      aria-label="Rotate Right"
                    >
                      <RotateCw className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('zoomIn')}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-slate-700 bg-[#0B1220] px-2 py-1 text-slate-200 hover:border-amber-400 active:bg-slate-800"
                      title="Zoom In"
                      aria-label="Zoom In"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('zoomOut')}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded border border-slate-700 bg-[#0B1220] px-2 py-1 text-slate-200 hover:border-amber-400 active:bg-slate-800"
                      title="Zoom Out"
                      aria-label="Zoom Out"
                    >
                      <ZoomOut className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('flip')}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded border border-amber-500/60 bg-amber-950/90 px-2.5 sm:px-3 py-1 font-mono text-[11px] font-bold text-amber-200 hover:bg-amber-900 active:bg-amber-800 whitespace-nowrap shrink-0"
                    >
                      <FlipHorizontal2 className="h-3.5 w-3.5" />
                      {facingBack ? 'Flip to Front' : 'Flip to Back'}
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCameraCommand('reset')}
                      className="inline-flex min-h-[36px] items-center gap-1 rounded border border-slate-700 bg-[#0B1220] px-2.5 py-1 text-[11px] text-slate-200 hover:border-slate-500 active:bg-slate-800 whitespace-nowrap shrink-0"
                    >
                      <RefreshCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  </div>

                  {canPresentInCourt && activeItem && onPresentEvidence && (
                    <button
                      type="button"
                      onClick={() => onPresentEvidence(activeItem.id)}
                      className="pointer-events-auto min-h-[38px] rounded-md bg-red-600 px-3.5 py-1.5 font-display text-xs font-extrabold text-white shadow hover:bg-red-500 whitespace-nowrap shrink-0"
                    >
                      Present This Exhibit
                    </button>
                  )}
                </div>
              </div>

              {/* Active Clue Finding Callout */}
              {activeClue ? (
                <div className="rounded-xl border border-amber-500/50 bg-amber-950/25 p-3.5 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-[10.5px] font-bold tracking-wider text-amber-300">
                      FORENSIC DISCOVERY LOGGED
                    </p>
                    <span className="font-mono text-[10.5px] font-bold text-emerald-300">
                      {activeClue.contradictionNote}
                    </span>
                  </div>
                  <h4 className="mt-1 font-display text-sm sm:text-base font-bold text-white">
                    {activeClue.label}
                  </h4>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-200">
                    {activeClue.findingText}
                  </p>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
                  Drag to rotate this 3D evidence in full 360°—check the sides, cap, and back wall.
                  Click surface details to inspect and log findings.
                </div>
              )}

              {/* Logged Clues Summary List (shows discovered findings only) */}
              {foundClues.length > 0 && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {foundClues.map((clue) => (
                    <div
                      key={clue.id}
                      className="rounded-lg border border-emerald-500/45 bg-emerald-950/20 px-3 py-2.5 text-xs text-emerald-100"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] font-bold">
                        <span>{clue.shortBadge}</span>
                        <span>Logged</span>
                      </div>
                      <p className="mt-1 text-[11.5px] leading-snug">{clue.label}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )
      ) : (
        /* Bench Chemical Assays (Feature-Flagged for Future Episodes) */
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {caseDef.benchAssays.map((assay) => {
            const done = completedAssayIds.includes(assay.id);
            const running = runningAssayId === assay.id;
            return (
              <div
                key={assay.id}
                className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                  done
                    ? 'border-emerald-500/50 bg-emerald-950/15'
                    : 'border-slate-800 bg-slate-950/80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold text-cyan-300">
                      {assay.methodTag}
                    </span>
                    {done && (
                      <span className="font-mono text-[10px] font-bold text-emerald-400">
                        COMPLETE
                      </span>
                    )}
                  </div>
                  <h4 className="mt-1 font-display text-sm font-bold text-white">{assay.name}</h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {assay.visualDescription}
                  </p>
                </div>

                <div className="mt-4">
                  {done ? (
                    <div className="space-y-2 rounded-lg border border-slate-800 bg-slate-900/80 p-3">
                      <div className="flex items-baseline justify-between font-mono text-xs">
                        <span className="text-slate-400">Measured:</span>
                        <span className="font-bold text-red-400">
                          {assay.sampleMeasured} {assay.unit}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between font-mono text-xs">
                        <span className="text-slate-400">Spec Limit:</span>
                        <span className="text-emerald-300">
                          {assay.specLimit} {assay.unit}
                        </span>
                      </div>
                      <p className="border-t border-slate-800 pt-2 text-[11px] leading-relaxed text-slate-200">
                        {assay.contradictionSummary}
                      </p>
                    </div>
                  ) : running ? (
                    <div className="space-y-1.5 rounded-lg border border-cyan-500/40 bg-cyan-950/20 p-3">
                      <p className="font-mono text-[11px] font-bold text-cyan-300">
                        Running assay... {Math.round(assayProgress * 100)}%
                      </p>
                      <div className="h-2 w-full overflow-hidden rounded bg-slate-900">
                        <div
                          className="h-full bg-cyan-400 transition-all"
                          style={{ width: `${assayProgress * 100}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={Boolean(runningAssayId)}
                      onClick={() => handleRunAssay(assay.id)}
                      className="min-h-[42px] w-full rounded-md bg-emerald-500 px-3 py-2 font-display text-xs font-bold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-40"
                    >
                      Run Chemical Assay
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
