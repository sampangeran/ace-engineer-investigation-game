import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  MoveLeft,
  MoveRight,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, ChromatogramPeak } from '../types/game';
import { audioEngine } from '../utils/audio';
import { LabCourtroomBanner, LabEquipmentHeader } from './lab/LabPrimitives';

interface GcmsMsdsLabProps {
  caseId?: CaseId;
  investigationPhase?: 1 | 2 | 3;
  chromatogramRan: boolean;
  flaggedPeakIds: string[];
  onRunChromatogramComplete: () => void;
  onToggleFlagPeak: (peak: ChromatogramPeak) => void;
  onJumpToMsds?: (msdsId: string) => void;
  onReplayTutorial?: () => void;
  courtroomPrompt?: {
    title: string;
    instruction: string;
    onPresentPeak: (peakId: string) => void;
    feedbackMessage?: string | null;
  } | null;
}

function gaussian(x: number, mean: number, sigma: number, height: number): number {
  const z = (x - mean) / sigma;
  return height * Math.exp(-0.5 * z * z);
}

export function GcmsMsdsLab({
  caseId = 'case-01',
  investigationPhase = 1,
  chromatogramRan,
  flaggedPeakIds,
  onRunChromatogramComplete,
  onToggleFlagPeak,
  onJumpToMsds,
  onReplayTutorial,
  courtroomPrompt,
}: GcmsMsdsLabProps) {
  const caseDef = getCaseDefinition(caseId);
  const peaks = caseDef.gcmsPeaks;
  const msdsRecords = caseDef.msdsRecords.filter(
    (m) =>
      (caseId !== 'case-02' && caseId !== 'case-03' && caseId !== 'case-04') ||
      (m.investigationPhase ?? 1) <= investigationPhase
  );

  const [isRunning, setIsRunning] = useState(false);
  const [sweepProgress, setSweepProgress] = useState(chromatogramRan ? 1 : 0);
  const [viewRange, setViewRange] = useState<[number, number]>([0, 15]);
  const [showRefOverlay, setShowRefOverlay] = useState(true);
  const [selectedPeakId, setSelectedPeakId] = useState<string>(peaks[0]?.id ?? '');
  const [hoverRt, setHoverRt] = useState<number | null>(null);
  const [dragWindow, setDragWindow] = useState<{ startRt: number; endRt: number } | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    if (!peaks.some((p) => p.id === selectedPeakId) && peaks[0]) {
      setSelectedPeakId(peaks[0].id);
    }
  }, [caseId, peaks, selectedPeakId]);

  useEffect(() => {
    if (chromatogramRan && !isRunning) {
      setSweepProgress(1);
    }
  }, [chromatogramRan, isRunning]);

  const handleRunChromatogram = () => {
    if (isRunning) return;
    audioEngine.unlock();
    audioEngine.playChromatogramSweep();
    setIsRunning(true);
    setSweepProgress(0);
    setViewRange([0, 15]);

    const start = performance.now();
    const duration = 1250;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      setSweepProgress(p);
      if (p < 1) {
        requestAnimationFrame(tick);
      } else {
        setIsRunning(false);
        audioEngine.playEvidenceChime();
        onRunChromatogramComplete();
      }
    };
    requestAnimationFrame(tick);
  };

  const selectedPeak = peaks.find((p) => p.id === selectedPeakId) ?? peaks[0];
  const linkedMsdsRecord = selectedPeak.linkedMsdsId
    ? msdsRecords.find((m) => m.id === selectedPeak.linkedMsdsId) ?? null
    : null;

  // Full-width calibrated chromatogram geometry
  const W = 860;
  const H = 235;
  const PAD_L = 48;
  const PAD_R = 20;
  const PAD_T = 24;
  const PAD_B = 34;
  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;

  const [minRt, maxRt] = viewRange;
  const spanRt = maxRt - minRt;
  const zoomFactor = Number((15 / spanRt).toFixed(1));

  // Scale peak height visibly across both % wt and trace ppm scales while retaining exact numeric readouts
  const visualHeight = (conc: number, unit: ChromatogramPeak['unit']) => {
    if (conc <= 0) return 0;
    if (unit === 'ppm') {
      return Math.min(90, Math.pow(conc, 0.34) * 10.5 + 4);
    }
    return Math.min(96, Math.pow(conc, 0.52) * 14.5 + (conc > 0.4 ? 12 : 3));
  };

  const { samplePath, refPath } = useMemo(() => {
    const steps = 320;
    const maxDrawnRt = sweepProgress * 15;
    const samplePts: string[] = [];
    const refPts: string[] = [];

    for (let i = 0; i <= steps; i++) {
      const rt = minRt + (i / steps) * spanRt;
      const x = PAD_L + ((rt - minRt) / spanRt) * plotW;

      let ySample = 2.2 + Math.sin(rt * 7.3) * 0.45;
      let yRef = 2.2;

      for (const pk of peaks) {
        ySample += gaussian(rt, pk.retentionTimeMin, pk.widthMin * 0.45, visualHeight(pk.measuredConc, pk.unit));
        yRef += gaussian(rt, pk.retentionTimeMin, pk.widthMin * 0.45, visualHeight(pk.specConc, pk.unit));
      }

      const pyRef = PAD_T + plotH - (Math.min(100, yRef) / 100) * plotH;
      refPts.push(`${x.toFixed(1)},${pyRef.toFixed(1)}`);

      if (rt <= maxDrawnRt) {
        const pySample = PAD_T + plotH - (Math.min(100, ySample) / 100) * plotH;
        samplePts.push(`${x.toFixed(1)},${pySample.toFixed(1)}`);
      }
    }

    return {
      samplePath: samplePts.length > 1 ? `M ${samplePts.join(' L ')}` : '',
      refPath: refPts.length > 1 ? `M ${refPts.join(' L ')}` : '',
    };
  }, [peaks, minRt, spanRt, sweepProgress, plotW, plotH]);

  const rtFromClientX = (clientX: number): number => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!rect) return minRt;
    const svgX = ((clientX - rect.left) / rect.width) * W;
    const clamped = Math.max(PAD_L, Math.min(W - PAD_R, svgX));
    return minRt + ((clamped - PAD_L) / plotW) * spanRt;
  };

  const handleZoom = (factor: number, focusRt?: number) => {
    audioEngine.playClick();
    const center = focusRt ?? (minRt + maxRt) / 2;
    const nextSpan = Math.max(1.8, Math.min(15, spanRt / factor));
    let nextMin = center - nextSpan / 2;
    let nextMax = center + nextSpan / 2;
    if (nextMin < 0) {
      nextMin = 0;
      nextMax = nextSpan;
    }
    if (nextMax > 15) {
      nextMax = 15;
      nextMin = 15 - nextSpan;
    }
    setViewRange([Number(nextMin.toFixed(2)), Number(nextMax.toFixed(2))]);
  };

  const handlePan = (deltaFraction: number) => {
    audioEngine.playClick();
    const shift = spanRt * deltaFraction;
    let nextMin = minRt + shift;
    let nextMax = maxRt + shift;
    if (nextMin < 0) {
      nextMin = 0;
      nextMax = spanRt;
    }
    if (nextMax > 15) {
      nextMax = 15;
      nextMin = 15 - spanRt;
    }
    setViewRange([Number(nextMin.toFixed(2)), Number(nextMax.toFixed(2))]);
  };

  const selectPeak = (peak: ChromatogramPeak) => {
    audioEngine.playClick();
    setSelectedPeakId(peak.id);
  };

  const isSelectedPeakFlagged = flaggedPeakIds.includes(selectedPeak.id);

  return (
    <div className="flex flex-col gap-3.5">
      {/* Unified Crimson Courtroom Banner */}
      {courtroomPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · GC-MS CHROMATOGRAM"
          title={courtroomPrompt.title}
          instruction={courtroomPrompt.instruction}
          selectedSummary={
            sweepProgress >= 1
              ? `Selected: RT ${selectedPeak.retentionTimeMin.toFixed(2)} min · ${selectedPeak.formula}`
              : undefined
          }
          actionLabel={
            sweepProgress >= 1
              ? `Present Peak "${selectedPeak.retentionTimeMin.toFixed(2)} min"`
              : 'Run Chromatogram First'
          }
          actionDisabled={sweepProgress < 1}
          onAction={() => courtroomPrompt.onPresentPeak(selectedPeak.id)}
          feedbackMessage={courtroomPrompt.feedbackMessage}
        />
      )}

      {/* Unified Instrument Header & Controls */}
      <LabEquipmentHeader
        spotlightId="gcms-controls"
        icon={<Activity className="h-4 w-4" />}
        accentTone="cyan"
        title={`GC-MS Analyzer · ${caseDef.gcmsSampleCode}`}
        subtitle={`Total Ion Chromatogram (GC-MS TIC) & EI-MS · Reference: ${caseDef.gcmsSpecLabel}`}
        onReplayTutorial={onReplayTutorial}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleRunChromatogram}
              disabled={isRunning}
              className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-cyan-500 px-3.5 py-1.5 font-display text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isRunning
                ? 'Sweeping Detector...'
                : sweepProgress >= 1
                  ? 'Re-Run GC-MS'
                  : 'Run Chromatogram'}
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.75)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:border-cyan-500 whitespace-nowrap shrink-0"
            >
              <ZoomIn className="h-3.5 w-3.5" />
              Zoom
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.57)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2 text-slate-200 hover:border-cyan-500"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handlePan(-0.25)}
              disabled={minRt <= 0}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2 text-slate-200 hover:border-cyan-500 disabled:opacity-35"
              aria-label="Pan left"
            >
              <MoveLeft className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handlePan(0.25)}
              disabled={maxRt >= 15}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2 text-slate-200 hover:border-cyan-500 disabled:opacity-35"
              aria-label="Pan right"
            >
              <MoveRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setViewRange([0, 15]);
              }}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-2 text-slate-300 hover:border-cyan-500"
              aria-label="Reset zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowRefOverlay((v) => !v);
              }}
              className={`inline-flex min-h-[40px] items-center rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showRefOverlay
                  ? 'border-sky-400/60 bg-slate-800 text-sky-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Ref Spec Overlay
            </button>
            <span className="font-mono text-xs text-cyan-300 tabular-nums px-1">
              {zoomFactor.toFixed(1)}× · {minRt.toFixed(1)}–{maxRt.toFixed(1)}m
            </span>
          </div>
        }
      />

      {/* Interactive Full-Width SVG Chromatogram Canvas */}
      <div
        data-spotlight-id="gcms-chart"
        className="relative rounded-xl border border-slate-800 bg-[#070B12] p-3.5"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="font-mono font-semibold text-cyan-300 uppercase">
            TOTAL ION CHROMATOGRAM (GC-MS TIC) · {caseDef.gcmsSampleCode} vs. {caseDef.gcmsSpecLabel}
          </span>
          <span className="font-mono text-slate-400 tabular-nums">
            {hoverRt !== null
              ? `Crosshair RT: ${hoverRt.toFixed(2)} min`
              : 'Drag chart to zoom · Click peaks'}
          </span>
        </div>

        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="w-full cursor-crosshair select-none rounded border border-slate-800/90 bg-[#05080F]"
          onMouseMove={(e) => {
            const rt = rtFromClientX(e.clientX);
            setHoverRt(rt);
            if (dragWindow) {
              setDragWindow((prev) => (prev ? { ...prev, endRt: rt } : null));
            }
          }}
          onMouseLeave={() => {
            setHoverRt(null);
            setDragWindow(null);
          }}
          onMouseDown={(e) => {
            if ((e.target as Element).closest('[data-peak-hit="true"]')) return;
            const rt = rtFromClientX(e.clientX);
            setDragWindow({ startRt: rt, endRt: rt });
          }}
          onMouseUp={() => {
            if (dragWindow) {
              const a = Math.min(dragWindow.startRt, dragWindow.endRt);
              const b = Math.max(dragWindow.startRt, dragWindow.endRt);
              if (b - a > 0.45) {
                setViewRange([Number(a.toFixed(2)), Number(b.toFixed(2))]);
                audioEngine.playClick();
              }
              setDragWindow(null);
            }
          }}
        >
          {/* Horizontal Gridlines */}
          {[0, 25, 50, 75, 100].map((val) => {
            const y = PAD_T + plotH - (val / 100) * plotH;
            return (
              <g key={val}>
                <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke="#1E293B" strokeWidth="1" />
                <text
                  x={PAD_L - 8}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="10"
                  fill="#64748B"
                  fontFamily="monospace"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Vertical Retention Time Ticks */}
          {Array.from({ length: 7 }).map((_, i) => {
            const rt = minRt + (i / 6) * spanRt;
            const x = PAD_L + (i / 6) * plotW;
            return (
              <g key={i}>
                <line x1={x} y1={PAD_T} x2={x} y2={H - PAD_B} stroke="#131D2E" strokeWidth="1" />
                <text
                  x={x}
                  y={H - 12}
                  textAnchor="middle"
                  fontSize="10"
                  fill="#94A3B8"
                  fontFamily="monospace"
                >
                  {rt.toFixed(1)}m
                </text>
              </g>
            );
          })}

          {/* Drag-to-Zoom Highlight Selection */}
          {dragWindow && Math.abs(dragWindow.endRt - dragWindow.startRt) > 0.1 && (
            <rect
              x={PAD_L + ((Math.min(dragWindow.startRt, dragWindow.endRt) - minRt) / spanRt) * plotW}
              y={PAD_T}
              width={(Math.abs(dragWindow.endRt - dragWindow.startRt) / spanRt) * plotW}
              height={plotH}
              fill="rgba(6, 182, 212, 0.18)"
              stroke="#06B6D4"
              strokeDasharray="3 2"
            />
          )}

          {/* Hover Crosshair */}
          {hoverRt !== null && hoverRt >= minRt && hoverRt <= maxRt && (
            <line
              x1={PAD_L + ((hoverRt - minRt) / spanRt) * plotW}
              y1={PAD_T}
              x2={PAD_L + ((hoverRt - minRt) / spanRt) * plotW}
              y2={H - PAD_B}
              stroke="#475569"
              strokeDasharray="3 3"
            />
          )}

          {/* Reference Spec Baseline Curve (Dashed) */}
          {showRefOverlay && refPath && (
            <path
              d={refPath}
              fill="none"
              stroke="#94A3B8"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              opacity="0.7"
            />
          )}

          {/* Measured Sample #204-B Chromatogram Trace */}
          {samplePath && (
            <path d={samplePath} fill="none" stroke="#06B6D4" strokeWidth="2.3" />
          )}

          {/* Interactive Peak Selection Markers */}
          {sweepProgress >= 0.95 &&
            peaks.map((pk) => {
              if (pk.retentionTimeMin < minRt || pk.retentionTimeMin > maxRt) return null;
              const x = PAD_L + ((pk.retentionTimeMin - minRt) / spanRt) * plotW;
              const yPeak =
                PAD_T +
                plotH -
                (Math.min(
                  100,
                  Math.max(
                    visualHeight(pk.measuredConc, pk.unit),
                    visualHeight(pk.specConc, pk.unit)
                  ) + 3
                ) /
                  100) *
                  plotH;
              const isSelected = pk.id === selectedPeak.id;
              const isFlagged = flaggedPeakIds.includes(pk.id);
              const dotColor = isFlagged
                ? '#F43F5E'
                : pk.isAnomalous
                  ? '#F59E0B'
                  : '#38BDF8';

              return (
                <g
                  key={pk.id}
                  data-peak-hit="true"
                  onClick={() => selectPeak(pk)}
                  className="cursor-pointer"
                >
                  {isSelected && (
                    <line
                      x1={x}
                      y1={PAD_T}
                      x2={x}
                      y2={H - PAD_B}
                      stroke={dotColor}
                      strokeWidth="1.2"
                      strokeDasharray="3 2"
                    />
                  )}
                  <circle
                    cx={x}
                    cy={yPeak}
                    r={isSelected ? 7.5 : 5.5}
                    fill={dotColor}
                    stroke="#05080F"
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={Math.max(15, yPeak - 11)}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="bold"
                    fill={isSelected ? '#FFFFFF' : dotColor}
                    fontFamily="monospace"
                  >
                    {isFlagged ? '⚑ ' : ''}
                    {pk.retentionTimeMin.toFixed(2)}m
                  </text>
                </g>
              );
            })}
        </svg>

        {sweepProgress === 0 && !isRunning && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="rounded-lg border border-cyan-500/50 bg-slate-950/95 px-5 py-3 text-center shadow-xl">
              <p className="font-display text-sm font-bold text-white">
                {caseDef.gcmsSampleCode} Loaded in Autosampler
              </p>
              <p className="mt-0.5 text-xs text-cyan-300">
                Click &ldquo;Run Chromatogram&rdquo; above to sweep the GC-MS detector.
              </p>
            </div>
          </div>
        )}

        {/* Quick Peak Selector Bar (revealed after chromatogram sweep) */}
        {sweepProgress >= 1 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {peaks.map((pk) => {
              const isSelected = pk.id === selectedPeak.id;
              const isFlagged = flaggedPeakIds.includes(pk.id);
              return (
                <button
                  key={pk.id}
                  type="button"
                  onClick={() => {
                    selectPeak(pk);
                    handleZoom(2.4, pk.retentionTimeMin);
                  }}
                  className={`rounded-md border px-2.5 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'border-amber-400 bg-amber-500/20 font-bold text-amber-200'
                      : isFlagged
                        ? 'border-rose-500/70 bg-rose-950/40 text-rose-200'
                        : 'border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {isFlagged ? '⚑ ' : ''}
                  {pk.retentionTimeMin.toFixed(2)}m · {pk.formula}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Linked Mass Spectrometry (m/z) Fragmentation Panel */}
      <div
        data-spotlight-id="gcms-ms-panel"
        className="rounded-xl border border-slate-800 bg-[#070B12] p-4"
      >
        {sweepProgress < 1 ? (
          <div className="flex min-h-[168px] flex-col items-center justify-center text-center">
            <p className="font-mono text-[11px] font-semibold tracking-wider text-slate-400">
              MASS SPECTRUM (EI-MS 70 eV) · STANDBY
            </p>
            <p className="mt-1.5 text-xs text-slate-400">
              Run the chromatogram above to detect peaks and inspect mass spectra.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <p className="font-mono text-[10.5px] font-semibold text-amber-400 tabular-nums">
                  MASS SPECTRUM (EI-MS 70 eV) · PEAK RT {selectedPeak.retentionTimeMin.toFixed(2)} MIN
                </p>
                <h4 className="mt-0.5 font-display text-base font-bold text-white">
                  {selectedPeak.compoundName}{' '}
                  <span className="font-mono text-xs text-slate-400">({selectedPeak.formula})</span>
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="font-mono text-xs tabular-nums">
                  <span className="text-slate-400">
                    Spec: {selectedPeak.specConc.toFixed(selectedPeak.unit === 'ppm' ? 1 : 2)}{' '}
                    {selectedPeak.unit}
                  </span>
                  <span className="mx-2 text-slate-600">·</span>
                  <span className={selectedPeak.isAnomalous ? 'font-bold text-rose-400' : 'text-cyan-300'}>
                    Measured: {selectedPeak.measuredConc.toFixed(selectedPeak.unit === 'ppm' ? 1 : 2)}{' '}
                    {selectedPeak.unit}
                  </span>
                </div>

                {/* Quick Peak-to-MSDS Jump (only during free browsing / investigation, hidden during courtroom prompts) */}
                {!courtroomPrompt && onJumpToMsds && linkedMsdsRecord && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onJumpToMsds(linkedMsdsRecord.id);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-emerald-500/55 bg-emerald-950/35 px-3 py-1.5 font-display text-xs font-bold text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-900/45 whitespace-nowrap shrink-0"
                  >
                    View {linkedMsdsRecord.formula} MSDS
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                )}

                {selectedPeak.isAnomalous && (
                  <button
                    type="button"
                    data-spotlight-id="gcms-flag-btn"
                    disabled={isSelectedPeakFlagged}
                    onClick={() => {
                      if (isSelectedPeakFlagged) return;
                      audioEngine.playEvidenceChime();
                      onToggleFlagPeak(selectedPeak);
                    }}
                    className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-md px-3.5 py-1.5 font-display text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                      isSelectedPeakFlagged
                        ? 'border border-emerald-500/55 bg-emerald-950/45 text-emerald-200 cursor-default'
                        : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                    }`}
                  >
                    {isSelectedPeakFlagged && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                    {isSelectedPeakFlagged ? 'Peak Logged' : 'Flag Peak'}
                  </button>
                )}
              </div>
            </div>

            {/* Wide-Format m/z Bar Chart SVG */}
            <svg viewBox="0 0 760 120" className="mt-3 w-full rounded bg-[#05080F]">
              <line x1="42" y1="92" x2="736" y2="92" stroke="#334155" strokeWidth="1" />
              {selectedPeak.mzFragments.map((frag) => {
                const x = 58 + (frag.mz / 245) * 655;
                const barH = (frag.relIntensity / 100) * 68;
                const y = 92 - barH;
                const color = frag.isDiagnostic ? '#F43F5E' : '#38BDF8';
                return (
                  <g key={frag.mz}>
                    <line
                      x1={x}
                      y1={92}
                      x2={x}
                      y2={y}
                      stroke={color}
                      strokeWidth={frag.isDiagnostic ? 5 : 3.5}
                    />
                    <text
                      x={x}
                      y={107}
                      textAnchor="middle"
                      fontSize="9.5"
                      fill="#94A3B8"
                      fontFamily="monospace"
                    >
                      {frag.mz}
                    </text>
                    {frag.label && (
                      <text
                        x={x}
                        y={Math.max(13, y - 5)}
                        textAnchor="middle"
                        fontSize="9"
                        fontWeight="bold"
                        fill={frag.isDiagnostic ? '#FDA4AF' : '#CBD5E1'}
                        fontFamily="monospace"
                      >
                        {frag.label}
                      </text>
                    )}
                  </g>
                );
              })}
              <text
                x="736"
                y="115"
                textAnchor="end"
                fontSize="9"
                fill="#64748B"
                fontFamily="monospace"
              >
                m/z Ratio →
              </text>
            </svg>

            <p className="mt-2.5 text-xs sm:text-[13px] leading-relaxed text-slate-300">
              {selectedPeak.forensicNote}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
