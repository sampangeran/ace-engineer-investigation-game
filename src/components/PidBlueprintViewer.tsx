import { Network, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, PidComponent } from '../types/game';
import { audioEngine } from '../utils/audio';
import { LabCourtroomBanner, LabEquipmentHeader } from './lab/LabPrimitives';
import { Case01PidSvg } from './pid/Case01PidSvg';
import { Case02PidSvg } from './pid/Case02PidSvg';
import { Case03PidSvg } from './pid/Case03PidSvg';
import { Case04PidSvg } from './pid/Case04PidSvg';

interface PidBlueprintViewerProps {
  caseId?: CaseId;
  inspectedPidIds: string[];
  onInspectComponent: (component: PidComponent) => void;
  courtroomPrompt?: {
    title: string;
    instruction: string;
    onPresentComponent: (componentId: string) => void;
    feedbackMessage?: string | null;
  } | null;
}

const SHORT_COMPONENT_LABELS: Record<string, string> = {
  'T-101': 'Feed Tank',
  'P-201': 'Charge Pump',
  'V-204B': 'CW Control Valve',
  'R-204': 'Reactor Kettle',
  'V-207': 'Manual Bypass',
  'RD-204': 'Rupture Disc',
  'C-301': 'Scrubber',
  'T-410': 'Frac Column',
  'E-410B': 'Kettle Reboiler',
  'TI-410B': 'Thermowell',
  'V-412': 'Sump Bypass',
  'E-411': 'Condenser',
  'D-410': 'Reflux Drum',
  'FL-410': 'Flare Header',
  'A-301': 'Amine Tower',
  'D-302': 'KO Drum',
  'T-305': 'Caustic Scrubber',
  'V-312': 'Bypass Valve',
  'P-305': 'Spray Pump',
  'GS-305': 'Gas Sensor',
  'FL-300': 'Vent Stack',
  'D-901': 'Feed Drum',
  'FV-904': 'Seal Flush Valve',
  'CSTR-9': 'Polymer Reactor',
  'PRV-909': 'Relief Valve',
  'QV-912': 'Emergency Quench',
};

export function PidBlueprintViewer({
  caseId = 'case-01',
  inspectedPidIds,
  onInspectComponent,
  courtroomPrompt,
}: PidBlueprintViewerProps) {
  const caseDef = getCaseDefinition(caseId);
  const components = caseDef.pidComponents;
  const defaultId =
    caseId === 'case-04'
      ? 'CSTR-9'
      : caseId === 'case-03'
        ? 'T-305'
        : caseId === 'case-02'
          ? 'E-410B'
          : 'R-204';

  const [selectedId, setSelectedId] = useState<string>(defaultId);
  const [showFlow, setShowFlow] = useState(true);
  const [showTelemetry, setShowTelemetry] = useState(true);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!components.some((c) => c.id === selectedId)) {
      setSelectedId(defaultId);
    }
  }, [caseId, components, defaultId, selectedId]);

  const selected = components.find((c) => c.id === selectedId) ?? components[0];

  const handleSelect = (comp: PidComponent) => {
    audioEngine.playClick();
    setSelectedId(comp.id);
    onInspectComponent(comp);
  };

  const statusTone = (status: PidComponent['statusLabel']) => {
    switch (status) {
      case 'Critical':
      case 'Tampered':
        return 'text-rose-400 border-rose-500/60 bg-rose-950/40';
      case 'Faulted':
        return 'text-amber-300 border-amber-500/50 bg-amber-950/40';
      default:
        return 'text-emerald-300 border-emerald-500/40 bg-emerald-950/30';
    }
  };

  const nodeStroke = (comp: PidComponent) => {
    if (comp.id === selected.id) return '#FBBF24';
    if (comp.statusLabel === 'Critical' || comp.statusLabel === 'Tampered') return '#F43F5E';
    if (comp.statusLabel === 'Faulted') return '#F59E0B';
    return '#38BDF8';
  };

  const isSelectedComp = (comp: PidComponent) => comp.id === selected.id;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Unified Crimson Courtroom Banner */}
      {courtroomPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · P&ID BLUEPRINT"
          title={courtroomPrompt.title}
          instruction={courtroomPrompt.instruction}
          selectedSummary={`Selected: ${selected.tag} · ${selected.name}`}
          actionLabel={`Present "${selected.tag}"`}
          onAction={() => courtroomPrompt.onPresentComponent(selected.id)}
          feedbackMessage={courtroomPrompt.feedbackMessage}
        />
      )}

      {/* Unified Instrument Header & Layer Controls */}
      <LabEquipmentHeader
        icon={<Network className="h-4 w-4" />}
        accentTone="indigo"
        title={`${caseDef.unitLabel} P&ID Blueprint`}
        subtitle={`${caseDef.pidDrawingCode} · Shift ${caseDef.pidShiftLabel}`}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowFlow((v) => !v);
              }}
              className={`inline-flex min-h-[40px] items-center rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showFlow
                  ? 'border-cyan-500/60 bg-cyan-950/40 text-cyan-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Process Flow
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playClick();
                setShowTelemetry((v) => !v);
              }}
              className={`inline-flex min-h-[40px] items-center rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                showTelemetry
                  ? 'border-sky-500/60 bg-sky-950/40 text-sky-200'
                  : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Labels &amp; Readings
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-200 hover:border-cyan-400"
              aria-label="Zoom in blueprint"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-200 hover:border-cyan-400"
              aria-label="Zoom out blueprint"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom(1)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:border-cyan-400"
              aria-label="Reset blueprint zoom"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      {/* Main Split: Interactive P&ID Schematic + Quick-Select Strip (8 cols) + Component Inspector (4 cols) */}
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#050A14] p-2.5 sm:p-3 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10.5px] text-slate-400">
            <span>{caseDef.pidDrawingCode}</span>
            <span className="font-bold text-amber-300">
              ACTIVE: {selected.tag} ({SHORT_COMPONENT_LABELS[selected.id] ?? selected.name})
            </span>
          </div>

          <div className="overflow-x-auto rounded border border-slate-800/80 bg-[#071120]">
            <svg
              viewBox="0 0 880 430"
              className="min-w-[540px] sm:min-w-0 w-full transition-transform duration-200 origin-center"
              style={{ transform: `scale(${zoom})` }}
            >
              {/* Blueprint Grid & Amber Selection Glow */}
              <defs>
                <pattern id="pidGrid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#112138" strokeWidth="1" />
                </pattern>
                <filter id="amberGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <rect width="880" height="430" fill="url(#pidGrid)" />

              {caseId === 'case-04' ? (
                <Case04PidSvg
                  components={components}
                  showFlow={showFlow}
                  showTelemetry={showTelemetry}
                  isSelectedComp={isSelectedComp}
                  nodeStroke={nodeStroke}
                  onSelect={handleSelect}
                />
              ) : caseId === 'case-03' ? (
                <Case03PidSvg
                  components={components}
                  showFlow={showFlow}
                  showTelemetry={showTelemetry}
                  isSelectedComp={isSelectedComp}
                  nodeStroke={nodeStroke}
                  onSelect={handleSelect}
                />
              ) : caseId === 'case-02' ? (
                <Case02PidSvg
                  components={components}
                  showFlow={showFlow}
                  showTelemetry={showTelemetry}
                  isSelectedComp={isSelectedComp}
                  nodeStroke={nodeStroke}
                  onSelect={handleSelect}
                />
              ) : (
                <Case01PidSvg
                  components={components}
                  showFlow={showFlow}
                  showTelemetry={showTelemetry}
                  isSelectedComp={isSelectedComp}
                  nodeStroke={nodeStroke}
                  onSelect={handleSelect}
                />
              )}
            </svg>
          </div>

          {/* Synced Component Quick-Select Strip directly below the blueprint */}
          <div className="rounded-lg border border-slate-800/90 bg-[#08101E] p-2.5 sm:p-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-mono text-[10.5px] font-bold tracking-wide text-cyan-300 uppercase">
                Select Component to Inspect{courtroomPrompt ? ' or Present' : ''}
              </span>
              <span className="font-mono text-[10px] text-slate-400">
                Tap diagram or button
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-7">
              {components.map((comp) => {
                const isSel = comp.id === selected.id;
                const isSeen = inspectedPidIds.includes(comp.id);
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => handleSelect(comp)}
                    className={`flex min-h-[44px] flex-col items-center justify-center rounded-lg border-2 px-2 py-1.5 text-center transition-all ${
                      isSel
                        ? 'border-amber-400 bg-amber-500/20 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.3)]'
                        : isSeen
                          ? 'border-emerald-500/40 bg-slate-900/90 text-emerald-200 hover:border-cyan-500/60 hover:text-white'
                          : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:border-cyan-500/60 hover:text-white'
                    }`}
                  >
                    <span className="font-mono text-xs font-extrabold">
                      {comp.tag}
                    </span>
                    <span className="mt-0.5 truncate max-w-full text-[10px] text-slate-400">
                      {SHORT_COMPONENT_LABELS[comp.id] ?? comp.type}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Engineering Inspector Card */}
        <div className="flex flex-col justify-between rounded-xl border border-amber-500/35 bg-[#070B12] p-3.5 sm:p-4 lg:col-span-4">
          <div>
            <div className="flex items-start justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-wider text-amber-400 uppercase">
                  SELECTED · {selected.type}
                </p>
                <h3 className="mt-0.5 font-display text-base sm:text-lg font-extrabold text-white">
                  {selected.tag} — {selected.name}
                </h3>
              </div>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[10px] font-bold shrink-0 ${statusTone(
                  selected.statusLabel
                )}`}
              >
                {selected.statusLabel}
              </span>
            </div>

            <div className="mt-3.5 space-y-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="font-mono text-[10px] text-slate-500">DESIGN SPECIFICATION</p>
                <p className="mt-1 font-mono text-slate-200">{selected.designSpec}</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="font-mono text-[10px] font-bold text-amber-400">
                  SHIFT READING ({caseDef.pidShiftLabel})
                </p>
                <p className="mt-1 font-mono font-semibold text-amber-100">
                  {selected.incidentReading}
                </p>
                <p className="mt-1.5 text-slate-300">{selected.telemetryNotes}</p>
              </div>

              <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
                <p className="font-mono text-[10px] text-slate-500">OPERATING NOTES</p>
                <p className="mt-1 leading-relaxed text-slate-200">{selected.failureMechanism}</p>
              </div>
            </div>
          </div>

          {courtroomPrompt && (
            <div className="mt-4 border-t border-slate-800 pt-3.5">
              <button
                type="button"
                onClick={() => courtroomPrompt.onPresentComponent(selected.id)}
                className="flex w-full min-h-[46px] items-center justify-center rounded-md bg-red-600 px-4 py-2.5 font-display text-sm font-extrabold text-white shadow-lg transition-colors hover:bg-red-500"
              >
                Present {selected.tag}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
