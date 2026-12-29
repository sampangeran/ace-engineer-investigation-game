import { CheckCircle2, FlaskConical, Microscope, Ruler, Search, Wrench } from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  ChemicalDiscrepancyItem,
  HardwareDefectSpot,
  HardwareLensMode,
  HardwareSpecimen,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { LabCourtroomBanner, LabEquipmentHeader, LabHelpButton } from './lab/LabPrimitives';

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

function HardwareSchematicSvg({
  kind,
  lens,
}: {
  kind: HardwareSpecimen['schematicKind'];
  lens: HardwareLensMode;
}) {
  const isMetal = lens === 'metallurgy';
  const isCaliper = lens === 'caliper';

  if (kind === 'flush_valve_fv904') {
    return (
      <svg viewBox="0 0 640 340" className="h-full w-full" role="img" aria-label="Flush Valve FV-904 cutaway">
        <defs>
          <pattern id="wb-grid-fv" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="1" />
          </pattern>
          <linearGradient id="fv-bronze" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={isMetal ? '#64748B' : '#D99B4E'} />
            <stop offset="55%" stopColor={isMetal ? '#334155' : '#9E6628'} />
            <stop offset="100%" stopColor={isMetal ? '#1E293B' : '#653D12'} />
          </linearGradient>
          <linearGradient id="fv-steel" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#CBD5E1" />
            <stop offset="50%" stopColor="#64748B" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
        </defs>

        <rect width="640" height="340" fill="#060B14" />
        <rect width="640" height="340" fill="url(#wb-grid-fv)" opacity="0.65" />

        {/* Horizontal process pipe axis */}
        <line x1="28" y1="196" x2="612" y2="196" stroke="#38BDF8" strokeDasharray="6 6" strokeOpacity="0.28" />

        {/* Left & right valve body ports */}
        <rect x="82" y="148" width="128" height="96" rx="8" fill="url(#fv-bronze)" stroke="#090D16" strokeWidth="3.5" />
        <rect x="430" y="148" width="128" height="96" rx="8" fill="url(#fv-bronze)" stroke="#090D16" strokeWidth="3.5" />

        {/* Central valve housing */}
        <path
          d="M 204 128 L 436 128 L 448 258 L 192 258 Z"
          fill="url(#fv-bronze)"
          stroke="#090D16"
          strokeWidth="3.5"
        />

        {/* Cutaway interior bore */}
        <rect x="110" y="172" width="420" height="48" rx="4" fill="#0B1324" stroke="#475569" strokeWidth="2" />

        {/* Mechanical seal cartridge collar (left flange) */}
        <rect x="148" y="138" width="54" height="116" rx="6" fill="url(#fv-steel)" stroke="#090D16" strokeWidth="3" />
        <rect x="164" y="144" width="10" height="104" fill="#0F172A" />
        <rect x="180" y="144" width="10" height="104" fill="#38BDF8" fillOpacity="0.45" />

        {/* Upper bonnet & twisted bronze drive stem */}
        <rect x="272" y="88" width="96" height="44" rx="5" fill="url(#fv-steel)" stroke="#090D16" strokeWidth="3" />
        <rect x="303" y="42" width="34" height="148" rx="3" fill="url(#fv-steel)" stroke="#090D16" strokeWidth="3" />
        {/* Stem hex drive head with subtle torque-shear notch */}
        <polygon points="292,38 348,38 354,60 286,60" fill="#94A3B8" stroke="#090D16" strokeWidth="3" />

        {/* Valve plug seated shut */}
        <polygon points="286,184 354,184 344,218 296,218" fill="#E2E8F0" stroke="#090D16" strokeWidth="3" />

        {/* Metallurgy Lens: torsional shear stress lines & cheater-bar gouge highlights */}
        {isMetal && (
          <g>
            <path d="M 304 66 L 336 86 M 304 78 L 336 98 M 304 90 L 336 110" stroke="#F43F5E" strokeWidth="2.8" />
            <circle cx="320" cy="84" r="34" fill="none" stroke="#F43F5E" strokeWidth="2" strokeDasharray="5 4" />
            <path d="M 160 156 L 194 170 M 160 226 L 194 214" stroke="#F59E0B" strokeWidth="2.4" />
          </g>
        )}

        {/* Caliper Lens: precision tolerance measurement callouts */}
        {isCaliper && (
          <g stroke="#38BDF8" strokeWidth="1.8" fill="#7DD3FC" fontFamily="'JetBrains Mono', monospace" fontSize="11">
            <line x1="286" y1="22" x2="354" y2="22" />
            <line x1="286" y1="16" x2="286" y2="28" />
            <line x1="354" y1="16" x2="354" y2="28" />
            <text x="320" y="15" textAnchor="middle" stroke="none">
              STEM TWIST: 24.2° CW (OEM ±1.0°)
            </text>

            <line x1="148" y1="286" x2="202" y2="286" />
            <line x1="148" y1="278" x2="148" y2="294" />
            <line x1="202" y1="278" x2="202" y2="294" />
            <text x="175" y="308" textAnchor="middle" stroke="none">
              SEAL SEAT GAP: 2.80 mm (-1.40 mm)
            </text>
          </g>
        )}
      </svg>
    );
  }

  if (kind === 'relief_spring_prv909') {
    return (
      <svg viewBox="0 0 640 340" className="h-full w-full" role="img" aria-label="Relief Valve PRV-909 Spring Assembly">
        <defs>
          <pattern id="wb-grid-prv" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="640" height="340" fill="#060B14" />
        <rect width="640" height="340" fill="url(#wb-grid-prv)" opacity="0.65" />

        {/* Brass top bonnet & set-pressure bolt */}
        <rect x="242" y="36" width="156" height="36" rx="6" fill="#C48F3A" stroke="#090D16" strokeWidth="3.5" />
        <rect x="296" y="18" width="48" height="22" rx="3" fill="#E5B964" stroke="#090D16" strokeWidth="3" />

        {/* Vertical housing walls (cutaway) */}
        <rect x="224" y="72" width="22" height="202" fill="#475569" stroke="#090D16" strokeWidth="3" />
        <rect x="394" y="72" width="22" height="202" fill="#475569" stroke="#090D16" strokeWidth="3" />

        {/* Coiled spring */}
        {[98, 128, 158, 188, 218, 248].map((y) => (
          <path
            key={y}
            d={`M 256 ${y} L 384 ${y + 16}`}
            stroke={isMetal ? '#94A3B8' : '#CBD5E1'}
            strokeWidth="12"
            strokeLinecap="round"
          />
        ))}
        {/* Added unauthorized brass shim washer under top retainer */}
        <rect x="252" y="74" width="136" height="14" rx="2" fill="#F59E0B" stroke="#090D16" strokeWidth="2.5" />

        {/* Lower disc seat */}
        <rect x="206" y="274" width="228" height="34" rx="5" fill="#64748B" stroke="#090D16" strokeWidth="3.5" />

        {isMetal && (
          <g>
            <rect x="248" y="70" width="144" height="22" fill="none" stroke="#F43F5E" strokeWidth="2.5" strokeDasharray="5 4" />
            <path d="M 304 20 L 334 34 M 334 20 L 304 34" stroke="#F59E0B" strokeWidth="2.5" />
          </g>
        )}

        {isCaliper && (
          <g stroke="#38BDF8" strokeWidth="1.8" fill="#7DD3FC" fontFamily="'JetBrains Mono', monospace" fontSize="11">
            <line x1="436" y1="88" x2="436" y2="262" />
            <line x1="428" y1="88" x2="444" y2="88" />
            <line x1="428" y1="262" x2="444" y2="262" />
            <text x="452" y="176" stroke="none">
              FREE LENGTH: 164 mm
            </text>
            <text x="452" y="194" fill="#F59E0B" stroke="none">
              SHIM OFFSET: +6.5 mm
            </text>
            <text x="452" y="212" fill="#F43F5E" stroke="none">
              LIFT SETPOINT: 118.4 psi (SPEC 90)
            </text>
          </g>
        )}
      </svg>
    );
  }

  // quench_gasket_qv912
  return (
    <svg viewBox="0 0 640 340" className="h-full w-full" role="img" aria-label="Quench Valve QV-912 Gasket & Flange">
      <defs>
        <pattern id="wb-grid-qv" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#1E293B" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="640" height="340" fill="#060B14" />
      <rect width="640" height="340" fill="url(#wb-grid-qv)" opacity="0.65" />

      {/* Outer elastomer red gasket ring */}
      <circle cx="320" cy="170" r="126" fill={isMetal ? '#475569' : '#B91C1C'} stroke="#090D16" strokeWidth="4" />
      <circle cx="320" cy="170" r="78" fill="#060B14" stroke="#090D16" strokeWidth="4" />

      {/* 8 bolt holes */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = 320 + Math.cos(rad) * 102;
        const cy = 170 + Math.sin(rad) * 102;
        return <circle key={deg} cx={cx} cy={cy} r="10" fill="#0F172A" stroke="#090D16" strokeWidth="2.5" />;
      })}

      {/* Fresh counter-clockwise emergency quench rotation scuff & radial extrusion tear */}
      <path d="M 382 114 L 418 88 L 412 124" fill="none" stroke="#FDE047" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M 242 214 Q 266 238 298 242" fill="none" stroke="#38BDF8" strokeWidth="4" strokeDasharray="6 4" />

      {isMetal && (
        <g>
          <circle cx="398" cy="108" r="28" fill="none" stroke="#10B981" strokeWidth="2.5" strokeDasharray="5 4" />
          <path d="M 250 170 A 70 70 0 0 1 320 100" fill="none" stroke="#FDE047" strokeWidth="3" />
        </g>
      )}

      {isCaliper && (
        <g stroke="#38BDF8" strokeWidth="1.8" fill="#7DD3FC" fontFamily="'JetBrains Mono', monospace" fontSize="11">
          <line x1="194" y1="312" x2="446" y2="312" />
          <text x="320" y="328" textAnchor="middle" stroke="none">
            FLANGE OD 240 mm · FRESH CCW QUENCH STROKE @ 11:57 PM
          </text>
        </g>
      )}
    </svg>
  );
}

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
  initialSubMode = 'physical',
  activeSubMode,
  onSubModeChange,
  onReplayTutorial,
  physicalPrompt,
  chemicalPrompt,
}: LabWorkbenchPanelProps) {
  const lockedPhysical = Boolean(physicalPrompt);
  const lockedChemical = Boolean(chemicalPrompt);

  const availableSpecimens = hardwareSpecimens.filter(
    (s) =>
      lockedPhysical ||
      (s.investigationPhase <= investigationPhase && discoveredEvidenceIds.includes(s.evidenceId))
  );
  const availableDiscrepancies = chemicalDiscrepancies.filter(
    (d) => lockedChemical || d.investigationPhase <= investigationPhase
  );
  const hasChemicalUnlocked = lockedChemical || (investigationPhase >= 2 && availableDiscrepancies.length > 0);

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

  const [selectedSpecimenId, setSelectedSpecimenId] = useState<string>(
    availableSpecimens[0]?.id ?? hardwareSpecimens[0]?.id ?? ''
  );
  const [lens, setLens] = useState<HardwareLensMode>('macro');
  const [selectedDefectId, setSelectedDefectId] = useState<string | null>(null);
  const [selectedDiscrepancyId, setSelectedDiscrepancyId] = useState<string>(
    availableDiscrepancies[0]?.id ?? chemicalDiscrepancies[0]?.id ?? ''
  );

  useEffect(() => {
    if (lockedChemical) setInternalSubMode('chemical');
    else if (lockedPhysical) setInternalSubMode('physical');
  }, [lockedChemical, lockedPhysical]);

  useEffect(() => {
    if (!availableSpecimens.some((s) => s.id === selectedSpecimenId) && availableSpecimens[0]) {
      setSelectedSpecimenId(availableSpecimens[0].id);
      setSelectedDefectId(null);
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

  const visibleDefects = activeSpecimen
    ? activeSpecimen.defects.filter((d) => d.lens === lens)
    : [];

  const selectedDefect =
    activeSpecimen?.defects.find((d) => d.id === selectedDefectId) ?? visibleDefects[0] ?? null;

  const selectedDiscrepancy =
    availableDiscrepancies.find((d) => d.id === selectedDiscrepancyId) ??
    availableDiscrepancies[0] ??
    null;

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

      {/* SUB-MODE A: PHYSICAL HARDWARE ANALYSIS BENCH */}
      {subMode === 'physical' ? (
        availableSpecimens.length === 0 || !activeSpecimen ? (
          <div className="rounded-xl border border-slate-800 bg-[#070B12] py-12 text-center">
            <p className="font-display text-base font-bold text-slate-200">
              No physical hardware specimens logged yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Collect damaged valves, seals, or gaskets during your plant inspection to examine them here.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Left / Center: Specimen Selector + Lens Switcher + Interactive Schematic */}
            <div className="space-y-3 lg:col-span-7">
              <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain scrollbar-hide">
                <div className="flex items-center gap-2">
                  {availableSpecimens.map((spec) => {
                    const active = spec.id === activeSpecimen.id;
                    return (
                      <button
                        key={spec.id}
                        type="button"
                        onClick={() => {
                          audioEngine.playClick();
                          setSelectedSpecimenId(spec.id);
                          setSelectedDefectId(null);
                        }}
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

              {/* Diagnostic Lens Selector (zero spoiler markers, mobile-scrollable) */}
              <div
                data-tour-id="wb-lens-tabs"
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

              {/* Interactive Cutaway Schematic Stage */}
              <div
                data-tour-id="wb-schematic-stage"
                className="relative overflow-hidden rounded-xl border border-slate-800 bg-[#060B14] aspect-[16/9]"
              >
                <HardwareSchematicSvg kind={activeSpecimen.schematicKind} lens={lens} />

                {/* Interactive Defect Markers for Active Lens */}
                {visibleDefects.map((defect) => {
                  const isFlagged = flaggedHardwareIds.includes(defect.id);
                  const isSelected = selectedDefect?.id === defect.id;
                  return (
                    <button
                      key={defect.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playClick();
                        setSelectedDefectId(defect.id);
                        if (!isFlagged) {
                          onFlagHardwareDefect(defect, activeSpecimen);
                        }
                      }}
                      style={{
                        left: `${defect.xPercent}%`,
                        top: `${defect.yPercent}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 inline-flex min-h-[38px] items-center gap-1.5 rounded-md border-2 px-2.5 py-1 font-mono text-[11px] font-bold shadow-lg transition-transform hover:scale-105 whitespace-nowrap ${
                        isSelected
                          ? 'border-white bg-amber-500 text-slate-950'
                          : isFlagged
                            ? 'border-emerald-300 bg-emerald-950/90 text-emerald-200'
                            : 'border-amber-300 bg-slate-950/90 text-amber-200'
                      }`}
                    >
                      {isFlagged && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
                      <span>{defect.tagCode}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Telemetry Table + Selected Defect Readout */}
            <div
              data-tour-id="wb-telemetry-panel"
              className="flex flex-col justify-between space-y-3 rounded-xl border border-slate-800 bg-[#070B13] p-4 lg:col-span-5"
            >
              <div className="space-y-3">
                <div>
                  <p className="font-mono text-[11px] text-amber-400">
                    {activeSpecimen.tag} · Physical Metallurgy &amp; Tolerance Log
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
                        {flaggedHardwareIds.includes(selectedDefect.id) ? 'Logged' : 'Click marker to log'}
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
                  <p className="text-xs text-slate-400">
                    Switch inspection lenses and click any hardware marker on the schematic to log physical defects.
                  </p>
                )}
              </div>

              {/* Action Footer */}
              {selectedDefect && (
                <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-800 pt-3">
                  {!flaggedHardwareIds.includes(selectedDefect.id) && (
                    <button
                      type="button"
                      onClick={() => onFlagHardwareDefect(selectedDefect, activeSpecimen)}
                      className="inline-flex min-h-[42px] items-center justify-center rounded-md border border-amber-400/70 bg-amber-500/15 px-4 py-2 text-xs font-bold text-amber-200 hover:bg-amber-500/25 whitespace-nowrap shrink-0"
                    >
                      Log Defect Finding
                    </button>
                  )}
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
              )}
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
                data-tour-id="wb-overlay-btn"
                onClick={() => {
                  audioEngine.playEvidenceChime();
                  onRunChemicalOverlay();
                }}
                className="inline-flex min-h-[40px] items-center justify-center rounded-md bg-cyan-500 px-4 py-2 font-display text-xs font-extrabold text-slate-950 transition-colors hover:bg-cyan-400 whitespace-nowrap shrink-0"
              >
                {overlayRan ? 'Overlay Active' : 'Run Report vs. Raw Overlay'}
              </button>
            }
          />

          {/* Dual-Trace Overlay Chromatogram / Assay Comparison SVG */}
          <div
            data-tour-id="wb-overlay-chart"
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
              data-tour-id="wb-discrepancy-table"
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
              data-tour-id="wb-discrepancy-panel"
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

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-800 pt-3">
                    {overlayRan && (
                      <button
                        type="button"
                        data-tour-id="wb-flag-violation-btn"
                        onClick={() => onToggleFlagDiscrepancy(selectedDiscrepancy)}
                        className={`inline-flex min-h-[40px] items-center justify-center rounded-md border px-3.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
                          flaggedDiscrepancyIds.includes(selectedDiscrepancy.id)
                            ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                            : 'border-cyan-400/70 bg-cyan-950/40 text-cyan-200 hover:bg-cyan-900/60'
                        }`}
                      >
                        {flaggedDiscrepancyIds.includes(selectedDiscrepancy.id)
                          ? 'Discrepancy Logged'
                          : 'Flag Safety Violation'}
                      </button>
                    )}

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
