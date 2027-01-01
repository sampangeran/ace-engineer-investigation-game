import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FlaskConical,
  Play,
} from 'lucide-react';
import type { ChemicalAssay, MsdsRecord } from '../types/game';
import { audioEngine } from '../utils/audio';
import { getLinkedMsdsRecord } from '../utils/msdsLabCrossRef';
import { LabCourtroomBanner, LabEquipmentHeader } from './lab/LabPrimitives';

interface BenchAssayLabProps {
  assays: ChemicalAssay[];
  msdsRecords?: MsdsRecord[];
  sampleLabel?: string;
  specLabel?: string;
  completedAssayIds: string[];
  onCompleteAssay: (assayId: string, assayName: string) => void;
  onJumpToMsds?: (msdsId: string) => void;
  onReplayTutorial?: () => void;
  courtroomPrompt?: {
    title: string;
    instruction: string;
    onPresentAssay: (assayId: string) => void;
  };
}

export const BenchAssayLab: React.FC<BenchAssayLabProps> = ({
  assays,
  msdsRecords = [],
  sampleLabel = 'Process Sample Vial',
  specLabel = 'Clean Spec Control',
  completedAssayIds,
  onCompleteAssay,
  onJumpToMsds,
  onReplayTutorial,
  courtroomPrompt,
}) => {
  const [runningId, setRunningId] = useState<string | null>(null);
  const [progressPct, setProgressPct] = useState(0);
  const [selectedId, setSelectedId] = useState<string>(assays[0]?.id ?? '');

  useEffect(() => {
    if (!assays.some((a) => a.id === selectedId) && assays[0]) {
      setSelectedId(assays[0].id);
    }
  }, [assays, selectedId]);

  const handleRunAssay = (assay: ChemicalAssay) => {
    if (runningId) return;
    setSelectedId(assay.id);
    setRunningId(assay.id);
    setProgressPct(0);
    audioEngine.playAssayBubble();

    const start = performance.now();
    const duration = 1250;
    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setProgressPct(pct);
      if (pct < 100) {
        requestAnimationFrame(step);
      } else {
        setRunningId(null);
        audioEngine.playEvidenceChime();
        onCompleteAssay(assay.id, assay.name);
      }
    };
    requestAnimationFrame(step);
  };

  const activeAssay = assays.find((a) => a.id === selectedId) ?? assays[0];

  if (!activeAssay) return null;

  const isSelectedDone = completedAssayIds.includes(activeAssay.id);
  const isSelectedRunning = runningId === activeAssay.id;
  const linkedMsdsRecord = getLinkedMsdsRecord(msdsRecords, activeAssay.linkedMsdsId);

  return (
    <div className="flex flex-col gap-3.5 text-slate-100">
      {/* Unified Crimson Courtroom Banner */}
      {courtroomPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · BENCH CHEMICAL ASSAYS"
          title={courtroomPrompt.title}
          instruction={courtroomPrompt.instruction}
          selectedSummary={`Selected: ${activeAssay.methodTag} · ${activeAssay.name}`}
          actionLabel={
            isSelectedDone ? `Present ${activeAssay.methodTag} Assay` : 'Run This Assay First'
          }
          actionDisabled={!isSelectedDone || isSelectedRunning}
          onAction={() => courtroomPrompt.onPresentAssay(activeAssay.id)}
        />
      )}

      {/* Unified Equipment Header (zero X/Y counters) */}
      <LabEquipmentHeader
        icon={<FlaskConical className="h-4 w-4" />}
        accentTone="amber"
        title={`Bench Chemical Assays · ${sampleLabel}`}
        subtitle={`Titration, spot reagent, and fluorescence bench suite · Control: ${specLabel}`}
        onReplayTutorial={onReplayTutorial}
      />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Left: Assay Reagent Cards */}
        <div
          data-spotlight-id="assays-rack"
          className="grid grid-cols-1 content-start gap-3 sm:grid-cols-3 lg:col-span-7"
        >
          {assays.map((assay) => {
            const done = completedAssayIds.includes(assay.id);
            const isRunning = runningId === assay.id;
            const isSelected = selectedId === assay.id;
            const vialColor = done
              ? assay.reactedColor
              : isRunning
                ? assay.reactedColor
                : assay.idleColor;

            return (
              <div
                key={assay.id}
                onClick={() => {
                  audioEngine.playClick();
                  setSelectedId(assay.id);
                }}
                className={`flex cursor-pointer flex-col justify-between gap-3 rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? 'border-amber-400/80 bg-[#0B1221]'
                    : 'border-slate-800 bg-[#070B12] hover:border-slate-600'
                }`}
              >
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10.5px] font-semibold text-amber-300">
                      {assay.methodTag}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-300">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Logged
                      </span>
                    )}
                  </div>
                  <h4 className="min-h-[2.25rem] font-display text-xs sm:text-[13px] font-bold leading-snug text-white">
                    {assay.name}
                  </h4>
                </div>

                {/* Reaction Vial Pair (Sample vs Clean Control) */}
                <div className="flex items-end justify-center gap-6 rounded-lg border border-slate-800/90 bg-slate-950/90 px-2 py-3">
                  {/* Sample Vial */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="relative h-20 w-10 overflow-hidden rounded-b-xl border-2 border-slate-500/70 bg-slate-950">
                      <div
                        className="absolute inset-x-0 bottom-0 transition-all duration-700"
                        style={{
                          height: done ? '72%' : isRunning ? `${35 + progressPct * 0.37}%` : '48%',
                          backgroundColor: vialColor,
                          boxShadow: done ? `0 0 14px ${assay.reactedColor}88` : 'none',
                        }}
                      />
                      <div className="absolute inset-x-0 top-0 h-2 border-b border-slate-600/60 bg-slate-800/80" />
                    </div>
                    <span className="font-mono text-[10px] text-amber-200">Sample</span>
                  </div>

                  {/* Clean Spec Control Vial */}
                  <div className="flex flex-col items-center gap-1.5">
                    <div className="relative h-16 w-9 overflow-hidden rounded-b-xl border border-slate-600/70 bg-slate-950">
                      <div
                        className="absolute inset-x-0 bottom-0"
                        style={{
                          height: '62%',
                          backgroundColor: assay.controlColor,
                          opacity: 0.72,
                        }}
                      />
                    </div>
                    <span className="font-mono text-[10px] text-slate-400">Control</span>
                  </div>
                </div>

                {/* Measured vs Spec Readout */}
                <div className="space-y-1 font-mono text-[11px] tabular-nums">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Spec Limit</span>
                    <span className="text-slate-300">{assay.specLimit}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Measured</span>
                    <span className={done ? 'font-bold text-rose-400' : 'text-slate-500'}>
                      {done ? assay.sampleMeasured : '---'}
                    </span>
                  </div>
                </div>

                {/* Action Button */}
                {isRunning ? (
                  <div className="w-full">
                    <div className="h-2 w-full overflow-hidden rounded bg-slate-800">
                      <div
                        className="h-full bg-amber-400 transition-all duration-75"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                    <p className="mt-1 text-center font-mono text-[10px] text-amber-300 tabular-nums">
                      Reacting... {Math.round(progressPct)}%
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    data-spotlight-id={assay.id === assays[0]?.id ? 'assays-run-btn' : undefined}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (!done) {
                        handleRunAssay(assay);
                      } else {
                        audioEngine.playClick();
                        setSelectedId(assay.id);
                      }
                    }}
                    className={`inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-md px-3 py-2 font-display text-xs font-bold transition-colors whitespace-nowrap ${
                      done
                        ? 'border border-emerald-500/45 bg-emerald-950/50 text-emerald-200 hover:bg-emerald-900/60'
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    }`}
                  >
                    {done ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Assay Logged
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5 fill-current" />
                        Run Assay
                      </>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Right: Detailed Forensic Readout & Courtroom Present */}
        <div
          data-spotlight-id="assays-readout"
          className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#070B12] p-4 lg:col-span-5"
        >
          <div className="space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <p className="font-mono text-[10.5px] font-semibold text-amber-300">
                {activeAssay.methodTag} · Active Bench Readout
              </p>
              <h4 className="mt-1 font-display text-base font-extrabold text-white">
                {activeAssay.name}
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono tabular-nums">
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3">
                <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                  SAMPLE READING
                </p>
                <p
                  className={`mt-1 text-sm font-bold ${
                    isSelectedDone ? 'text-rose-400' : 'text-slate-500'
                  }`}
                >
                  {isSelectedDone ? activeAssay.sampleMeasured : 'Awaiting reaction...'}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">{activeAssay.unit}</p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3">
                <p className="text-[10px] font-semibold tracking-wider text-slate-400">
                  REFERENCE SPEC
                </p>
                <p className="mt-1 text-sm font-bold text-sky-300">{activeAssay.specLimit}</p>
                <p className="mt-0.5 text-[10px] text-slate-500">{specLabel}</p>
              </div>
            </div>

            <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/80 p-3.5">
              <p className="font-mono text-[10.5px] font-semibold tracking-wider text-slate-400">
                BENCH OBSERVATION
              </p>
              <p className="text-xs leading-relaxed text-slate-200">
                {isSelectedDone
                  ? activeAssay.visualDescription
                  : `Click "Run Assay" on this reagent vial to initiate testing and compare the sample response against ${specLabel.toLowerCase()}.`}
              </p>
            </div>

            {isSelectedDone && (
              <div className="space-y-1.5 rounded-lg border border-rose-500/45 bg-rose-950/25 p-3.5">
                <div className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-wider text-rose-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  FORENSIC FINDING
                </div>
                <p className="text-xs leading-relaxed text-rose-100/95">
                  {activeAssay.contradictionSummary}
                </p>
              </div>
            )}
          </div>

          {/* Bottom Action CTA */}
          <div className="flex flex-col gap-2 border-t border-slate-800 pt-3">
            {courtroomPrompt ? (
              <button
                type="button"
                disabled={!isSelectedDone || isSelectedRunning}
                onClick={() => courtroomPrompt.onPresentAssay(activeAssay.id)}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-md bg-red-600 px-4 py-2.5 font-display text-xs sm:text-sm font-extrabold text-white shadow-md transition-colors hover:bg-red-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none whitespace-nowrap"
              >
                {isSelectedDone
                  ? `Present ${activeAssay.methodTag} Assay`
                  : 'Run This Assay First'}
              </button>
            ) : !isSelectedDone ? (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={Boolean(runningId)}
                  onClick={() => handleRunAssay(activeAssay)}
                  className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-md bg-amber-500 px-4 py-2 font-display text-xs sm:text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Run Selected Assay
                </button>
                {onJumpToMsds && linkedMsdsRecord && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onJumpToMsds(linkedMsdsRecord.id);
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-emerald-400 hover:text-emerald-200 whitespace-nowrap shrink-0"
                  >
                    View {linkedMsdsRecord.formula} MSDS ↗
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[11px] text-emerald-300">
                  Assay verified and logged into Case File.
                </p>
                {onJumpToMsds && linkedMsdsRecord && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onJumpToMsds(linkedMsdsRecord.id);
                    }}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-md border border-emerald-400/70 bg-emerald-950/55 px-3.5 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-900/70 whitespace-nowrap shrink-0"
                  >
                    View {linkedMsdsRecord.formula} MSDS ↗
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
