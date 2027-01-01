import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Flag,
  Layers,
  Play,
} from 'lucide-react';
import type { FtirBand, MsdsRecord } from '../types/game';
import { audioEngine } from '../utils/audio';
import { getLinkedMsdsRecord } from '../utils/msdsLabCrossRef';
import { LabCourtroomBanner, LabEquipmentHeader } from './lab/LabPrimitives';

interface FtirSpectrometerLabProps {
  bands: FtirBand[];
  msdsRecords?: MsdsRecord[];
  sampleLabel?: string;
  referenceLabel?: string;
  ftirRan: boolean;
  flaggedBandIds: string[];
  onRunFtirComplete: () => void;
  onToggleFlagBand: (band: FtirBand) => void;
  onJumpToMsds?: (msdsId: string) => void;
  onReplayTutorial?: () => void;
  courtroomPrompt?: {
    title: string;
    instruction: string;
    onPresentBand: (bandId: string) => void;
  };
}

const MIN_WN = 500;
const MAX_WN = 4000;

function wavenumberToX(wn: number, left: number, width: number): number {
  // Classic IR convention: decreasing wavenumber from left (4000 cm⁻¹) to right (500 cm⁻¹)
  const ratio = (MAX_WN - wn) / (MAX_WN - MIN_WN);
  return left + ratio * width;
}

function transmittanceToY(tPct: number, top: number, height: number): number {
  const clamped = Math.max(0, Math.min(100, tPct));
  return top + ((100 - clamped) / 100) * height;
}

function buildTransmittanceCurve(
  bands: FtirBand[],
  useRef: boolean,
  left: number,
  top: number,
  width: number,
  height: number
): string {
  const pts: string[] = [];
  const samples = 240;
  for (let i = 0; i <= samples; i++) {
    const wn = MAX_WN - (i / samples) * (MAX_WN - MIN_WN);
    let trans = 95.5;

    for (const band of bands) {
      const targetT = useRef ? band.refTransmittance : band.sampleTransmittance;
      const depth = Math.max(0, 95.5 - targetT);
      const sigma = band.widthCm1 * 0.55;
      const g = Math.exp(-Math.pow((wn - band.wavenumberCm1) / sigma, 2));
      trans -= g * depth;
    }

    trans = Math.max(8, Math.min(98, trans));
    const x = wavenumberToX(wn, left, width);
    const y = transmittanceToY(trans, top, height);
    pts.push(`${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return pts.join(' ');
}

export const FtirSpectrometerLab: React.FC<FtirSpectrometerLabProps> = ({
  bands,
  msdsRecords = [],
  sampleLabel = 'Process Sample',
  referenceLabel = 'Clean Reference Spec',
  ftirRan,
  flaggedBandIds,
  onRunFtirComplete,
  onToggleFlagBand,
  onJumpToMsds,
  onReplayTutorial,
  courtroomPrompt,
}) => {
  const [isSweeping, setIsSweeping] = useState(false);
  const [sweepPct, setSweepPct] = useState(ftirRan ? 100 : 0);
  const [showRefOverlay, setShowRefOverlay] = useState(true);
  const [selectedBandId, setSelectedBandId] = useState<string>(bands[0]?.id ?? '');

  useEffect(() => {
    if (!bands.some((b) => b.id === selectedBandId) && bands[0]) {
      setSelectedBandId(bands[0].id);
    }
  }, [bands, selectedBandId]);

  useEffect(() => {
    if (ftirRan && !isSweeping) {
      setSweepPct(100);
    }
  }, [ftirRan, isSweeping]);

  const svgW = 840;
  const svgH = 300;
  const padL = 56;
  const padR = 24;
  const padT = 22;
  const padB = 42;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const samplePath = useMemo(
    () => buildTransmittanceCurve(bands, false, padL, padT, plotW, plotH),
    [bands, plotW, plotH]
  );

  const refPath = useMemo(
    () => buildTransmittanceCurve(bands, true, padL, padT, plotW, plotH),
    [bands, plotW, plotH]
  );

  const activeBand = bands.find((b) => b.id === selectedBandId) ?? bands[0];
  const isRevealed = ftirRan || sweepPct >= 100;
  const linkedMsdsRecord = getLinkedMsdsRecord(msdsRecords, activeBand?.linkedMsdsId);

  const handleRunScan = () => {
    if (isSweeping) return;
    setIsSweeping(true);
    setSweepPct(0);
    audioEngine.playChromatogramSweep();

    const start = performance.now();
    const duration = 1400;
    const step = (now: number) => {
      const pct = Math.min(100, ((now - start) / duration) * 100);
      setSweepPct(pct);
      if (pct < 100) {
        requestAnimationFrame(step);
      } else {
        setIsSweeping(false);
        audioEngine.playEvidenceChime();
        onRunFtirComplete();
      }
    };
    requestAnimationFrame(step);
  };

  const wavenumbersAxis = [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500];
  const tAxis = [100, 75, 50, 25, 0];

  return (
    <div className="flex flex-col gap-3.5 text-slate-100">
      {/* Unified Crimson Courtroom Banner */}
      {courtroomPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · FTIR SPECTROMETER"
          title={courtroomPrompt.title}
          instruction={courtroomPrompt.instruction}
          selectedSummary={
            activeBand ? `Selected: ${activeBand.wavenumberCm1} cm⁻¹ · ${activeBand.functionalGroup}` : undefined
          }
          actionLabel={
            activeBand && isRevealed
              ? `Present ${activeBand.wavenumberCm1} cm⁻¹ Band`
              : 'Run FTIR Scan First'
          }
          actionDisabled={!isRevealed || !activeBand}
          onAction={activeBand ? () => courtroomPrompt.onPresentBand(activeBand.id) : undefined}
        />
      )}

      {/* Unified Instrument Header */}
      <LabEquipmentHeader
        spotlightId="ftir-controls"
        icon={<Activity className="h-4 w-4" />}
        accentTone="cyan"
        title={`FTIR Spectrometer · ${sampleLabel}`}
        subtitle="Infrared transmittance (%T) · 4000 – 500 cm⁻¹"
        onReplayTutorial={onReplayTutorial}
        actions={
          <>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowRefOverlay((v) => !v);
              }}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showRefOverlay
                  ? 'border-sky-400/60 bg-slate-800 text-sky-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              {referenceLabel}
            </button>

            <button
              type="button"
              onClick={handleRunScan}
              disabled={isSweeping}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-cyan-500 px-3.5 py-1.5 font-display text-xs font-bold text-slate-950 transition-colors hover:bg-cyan-400 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              {isSweeping
                ? `Scanning ${Math.round(sweepPct)}%`
                : isRevealed
                  ? 'Re-Run FTIR Scan'
                  : 'Run FTIR Scan'}
            </button>
          </>
        }
      />

      {/* Spectrum Canvas */}
      <div
        data-spotlight-id="ftir-chart"
        className="relative rounded-xl border border-slate-800 bg-[#070B12] p-3.5"
      >
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[11px] text-slate-400">
          <span>TRANSMITTANCE (%T) vs. WAVENUMBER (cm⁻¹)</span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <span className="inline-block h-0.5 w-3 bg-cyan-400" /> {sampleLabel}
            </span>
            {showRefOverlay && (
              <span className="flex items-center gap-1.5 text-slate-400">
                <span className="inline-block h-0.5 w-3 border-t border-dashed border-slate-400" />{' '}
                {referenceLabel}
              </span>
            )}
          </div>
        </div>

        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-56 w-full select-none rounded border border-slate-800/90 bg-[#05080F] sm:h-64"
          role="img"
          aria-label="FTIR Transmittance Spectrum"
        >
          <defs>
            <clipPath id="ftirSweepClip">
              <rect
                x={padL}
                y={padT - 6}
                width={(plotW * (isRevealed ? 100 : sweepPct)) / 100}
                height={plotH + 12}
              />
            </clipPath>
          </defs>

          {/* Gridlines */}
          {tAxis.map((t) => {
            const y = transmittanceToY(t, padT, plotH);
            return (
              <g key={`t-${t}`}>
                <line
                  x1={padL}
                  x2={padL + plotW}
                  y1={y}
                  y2={y}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {t}%
                </text>
              </g>
            );
          })}

          {wavenumbersAxis.map((wn) => {
            const x = wavenumberToX(wn, padL, plotW);
            return (
              <g key={`wn-${wn}`}>
                <line
                  x1={x}
                  x2={x}
                  y1={padT}
                  y2={padT + plotH}
                  stroke="#1e293b"
                  strokeWidth="1"
                />
                <text
                  x={x}
                  y={padT + plotH + 18}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {wn}
                </text>
              </g>
            );
          })}

          <text
            x={padL + plotW / 2}
            y={svgH - 6}
            textAnchor="middle"
            fill="#64748b"
            fontSize="10"
            fontFamily="monospace"
          >
            WAVENUMBER (cm⁻¹) — DECREASING →
          </text>

          {/* Reference Spec Overlay */}
          {showRefOverlay && (
            <path
              d={refPath}
              fill="none"
              stroke="#64748b"
              strokeWidth="1.5"
              strokeDasharray="5 4"
              opacity="0.7"
            />
          )}

          {/* Sample FTIR Transmittance Trace */}
          {(isRevealed || isSweeping) && (
            <path
              d={samplePath}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="2.4"
              clipPath="url(#ftirSweepClip)"
            />
          )}

          {/* Clickable Absorption Trough Markers */}
          {isRevealed &&
            bands.map((band) => {
              const bx = wavenumberToX(band.wavenumberCm1, padL, plotW);
              const by = transmittanceToY(band.sampleTransmittance, padT, plotH);
              const isSelected = activeBand?.id === band.id;
              const isFlagged = flaggedBandIds.includes(band.id);
              const strokeColor = band.isAnomalous
                ? isFlagged
                  ? '#10b981'
                  : '#f43f5e'
                : '#38bdf8';

              return (
                <g
                  key={band.id}
                  className="cursor-pointer"
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedBandId(band.id);
                  }}
                >
                  <line
                    x1={bx}
                    x2={bx}
                    y1={padT}
                    y2={by}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? '1.8' : '1'}
                    strokeDasharray="3 3"
                    opacity={isSelected ? 0.9 : 0.45}
                  />
                  <circle
                    cx={bx}
                    cy={by}
                    r={isSelected ? 7.5 : 5.5}
                    fill={isSelected ? strokeColor : '#0f172a'}
                    stroke={strokeColor}
                    strokeWidth="2.2"
                  />
                  <text
                    x={bx}
                    y={by + 19}
                    textAnchor="middle"
                    fill={isSelected ? '#ffffff' : strokeColor}
                    fontSize="10.5"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {band.wavenumberCm1}
                  </text>
                </g>
              );
            })}
        </svg>

        {!isRevealed && !isSweeping && (
          <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-slate-950/75">
            <button
              type="button"
              onClick={handleRunScan}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-cyan-500 px-5 py-2.5 font-display text-xs sm:text-sm font-extrabold text-slate-950 shadow-lg transition-colors hover:bg-cyan-400"
            >
              <Play className="h-4 w-4 fill-current" />
              Run FTIR Interferogram Scan
            </button>
          </div>
        )}
      </div>

      {/* Band Selector List + Diagnostic Readout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Quick Band Select List */}
        <div className="space-y-2 rounded-xl border border-slate-800 bg-[#070B12] p-3.5 lg:col-span-5">
          <p className="font-mono text-[10.5px] font-semibold tracking-wider text-slate-400">
            DETECTED ABSORPTION BANDS
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {bands.map((band) => {
              const isSelected = activeBand?.id === band.id;
              const isFlagged = flaggedBandIds.includes(band.id);
              return (
                <button
                  key={band.id}
                  type="button"
                  disabled={!isRevealed}
                  onClick={() => {
                    audioEngine.playClick();
                    setSelectedBandId(band.id);
                  }}
                  className={`flex min-h-[48px] w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left transition-colors disabled:opacity-45 ${
                    isSelected
                      ? 'border-cyan-400/80 bg-cyan-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                      <span
                        className={
                          band.isAnomalous ? 'font-bold text-rose-400' : 'font-bold text-sky-300'
                        }
                      >
                        {band.wavenumberCm1} cm⁻¹
                      </span>
                      <span className="text-[10.5px] text-slate-400">
                        {band.sampleTransmittance}% T
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-semibold">{band.functionalGroup}</p>
                  </div>
                  {isFlagged && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Band Diagnostic Panel */}
        {activeBand && (
          <div
            data-spotlight-id="ftir-band-panel"
            className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-[#070B12] p-4 lg:col-span-7"
          >
            <div className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-800 pb-3">
                <div>
                  <p className="font-mono text-[10.5px] font-semibold text-cyan-300 tabular-nums">
                    {activeBand.wavenumberCm1} cm⁻¹ · Functional Group Assignment
                  </p>
                  <h4 className="mt-0.5 font-display text-base font-extrabold text-white">
                    {activeBand.functionalGroup}
                  </h4>
                  <p className="mt-0.5 text-xs text-slate-300">{activeBand.assignment}</p>
                </div>
                <div className="text-right font-mono text-xs tabular-nums">
                  <div className="text-slate-400">
                    Ref: <span className="text-slate-200">{activeBand.refTransmittance}% T</span>
                  </div>
                  <div
                    className={
                      activeBand.isAnomalous ? 'font-bold text-rose-400' : 'font-bold text-sky-300'
                    }
                  >
                    Sample: {isRevealed ? `${activeBand.sampleTransmittance}% T` : '---'}
                  </div>
                </div>
              </div>

              {isRevealed ? (
                <div
                  className={`rounded-lg border p-3.5 text-xs leading-relaxed ${
                    activeBand.isAnomalous
                      ? 'border-rose-500/45 bg-rose-950/25 text-rose-100'
                      : 'border-slate-800 bg-slate-950/80 text-slate-300'
                  }`}
                >
                  <div className="mb-1 flex items-center gap-1.5 font-mono text-[10.5px] font-bold tracking-wider">
                    {activeBand.isAnomalous ? (
                      <span className="flex items-center gap-1 text-rose-300">
                        <AlertTriangle className="h-3.5 w-3.5" /> ANOMALOUS ABSORPTION BAND
                      </span>
                    ) : (
                      <span className="text-sky-300">BASELINE REFERENCE BAND</span>
                    )}
                  </div>
                  {activeBand.forensicNote}
                </div>
              ) : (
                <p className="text-xs leading-relaxed text-slate-400">
                  Run the FTIR interferogram scan above to resolve absorption troughs and compare the sample trace against {referenceLabel.toLowerCase()}.
                </p>
              )}
            </div>

            {(activeBand.isAnomalous ||
              Boolean(courtroomPrompt) ||
              (!courtroomPrompt && Boolean(onJumpToMsds) && Boolean(linkedMsdsRecord))) && (
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-800 pt-3">
                {!courtroomPrompt && onJumpToMsds && linkedMsdsRecord && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onJumpToMsds(linkedMsdsRecord.id);
                    }}
                    className={`inline-flex min-h-[42px] items-center justify-center rounded-md border px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      flaggedBandIds.includes(activeBand.id)
                        ? 'border-emerald-400/70 bg-emerald-950/55 text-emerald-200 hover:bg-emerald-900/70'
                        : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-400 hover:text-emerald-200'
                    }`}
                  >
                    View {linkedMsdsRecord.formula} MSDS ↗
                  </button>
                )}

                {activeBand.isAnomalous && (() => {
                  const isBandFlagged = flaggedBandIds.includes(activeBand.id);
                  return (
                    <button
                      type="button"
                      data-spotlight-id="ftir-flag-btn"
                      disabled={!isRevealed || isBandFlagged}
                      onClick={() => {
                        if (!isRevealed || isBandFlagged) return;
                        audioEngine.playEvidenceChime();
                        onToggleFlagBand(activeBand);
                      }}
                      className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-md border px-4 py-2 font-display text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                        !isRevealed ? 'disabled:opacity-45' : ''
                      } ${
                        isBandFlagged
                          ? 'border-emerald-500/55 bg-emerald-950/45 text-emerald-200 cursor-default'
                          : 'border-amber-400/70 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                      }`}
                    >
                      {isBandFlagged ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Flag className="h-3.5 w-3.5 shrink-0" />
                      )}
                      {isBandFlagged ? 'Band Logged' : 'Flag Band for Case File'}
                    </button>
                  );
                })()}

                {courtroomPrompt && (
                  <button
                    type="button"
                    disabled={!isRevealed}
                    onClick={() => courtroomPrompt.onPresentBand(activeBand.id)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-red-600 px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-md transition-colors hover:bg-red-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none whitespace-nowrap shrink-0"
                  >
                    Present {activeBand.wavenumberCm1} cm⁻¹ Band
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
