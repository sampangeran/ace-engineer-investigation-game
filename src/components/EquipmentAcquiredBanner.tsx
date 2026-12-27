import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LAB_EQUIPMENT_CATALOG } from '../data/equipmentCatalog';
import type { LabEquipmentId } from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';

interface EquipmentAcquiredBannerProps {
  equipmentId: LabEquipmentId | null;
  onDismiss: () => void;
}

function EquipmentSchematic({ equipmentId }: { equipmentId: LabEquipmentId }) {
  if (equipmentId === 'gcms') {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        role="img"
        aria-label="GC-MS chromatogram and mass spectrum schematic"
      >
        <defs>
          <linearGradient id="gcmsFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#22D3EE" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        {/* Technical coordinate grid */}
        <g stroke="#1E293B" strokeWidth="0.75">
          <line x1="16" y1="24" x2="106" y2="24" />
          <line x1="16" y1="46" x2="106" y2="46" />
          <line x1="16" y1="68" x2="106" y2="68" />
          <line x1="38" y1="18" x2="38" y2="92" />
          <line x1="62" y1="18" x2="62" y2="92" />
          <line x1="86" y1="18" x2="86" y2="92" />
        </g>
        {/* Axes */}
        <line x1="16" y1="18" x2="16" y2="92" stroke="#475569" strokeWidth="1.25" />
        <line x1="16" y1="92" x2="106" y2="92" stroke="#475569" strokeWidth="1.25" />
        {/* Chromatogram trace with sharp retention peaks */}
        <path
          d="M 16 90 L 28 90 L 33 56 L 38 90 L 50 90 L 55 30 L 60 90 L 72 90 L 76 66 L 80 90 L 89 90 L 93 44 L 98 90 L 106 90"
          fill="url(#gcmsFill)"
          stroke="#22D3EE"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        {/* Peak marker ticks */}
        <circle cx="55" cy="30" r="2.8" fill="#67E8F9" />
        <circle cx="93" cy="44" r="2.5" fill="#22D3EE" />
        <text
          x="18"
          y="107"
          fill="#94A3B8"
          fontSize="7.5"
          fontFamily="monospace"
          letterSpacing="0.8"
        >
          RT · m/z SCAN
        </text>
      </svg>
    );
  }

  if (equipmentId === 'assays') {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        role="img"
        aria-label="Bench chemical assays titration flask schematic"
      >
        <defs>
          <linearGradient id="assayLiquid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34D399" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#059669" stopOpacity="0.3" />
          </linearGradient>
        </defs>
        {/* Graduated scale lines */}
        <g stroke="#1E293B" strokeWidth="0.9">
          <line x1="20" y1="30" x2="28" y2="30" />
          <line x1="20" y1="45" x2="26" y2="45" />
          <line x1="20" y1="60" x2="28" y2="60" />
          <line x1="20" y1="75" x2="26" y2="75" />
          <line x1="20" y1="90" x2="28" y2="90" />
        </g>
        {/* Burette nozzle above flask */}
        <line x1="60" y1="12" x2="60" y2="30" stroke="#94A3B8" strokeWidth="2.5" />
        <line x1="54" y1="22" x2="66" y2="22" stroke="#34D399" strokeWidth="2" />
        {/* Reagent droplet */}
        <path
          d="M 60 35 C 62.5 39 62.5 42 60 42 C 57.5 42 57.5 39 60 35 Z"
          fill="#6EE7B7"
        />
        {/* Erlenmeyer flask liquid */}
        <path
          d="M 41 69 L 79 69 L 89 87 C 90 89.5 88.5 92 85.5 92 L 34.5 92 C 31.5 92 30 89.5 31 87 Z"
          fill="url(#assayLiquid)"
        />
        {/* Erlenmeyer flask glass outline */}
        <path
          d="M 48 38 L 72 38 M 51 38 L 51 52 L 31 87 C 29.8 89.5 31.5 92 34.5 92 L 85.5 92 C 88.5 92 90.2 89.5 89 87 L 69 52 L 69 38"
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Meniscus highlight */}
        <line x1="42" y1="69" x2="78" y2="69" stroke="#6EE7B7" strokeWidth="1.6" />
        <text
          x="19"
          y="107"
          fill="#94A3B8"
          fontSize="7.5"
          fontFamily="monospace"
          letterSpacing="0.8"
        >
          BENCH ASSAY
        </text>
      </svg>
    );
  }

  if (equipmentId === 'workbench') {
    return (
      <svg
        viewBox="0 0 120 120"
        className="h-full w-full"
        role="img"
        aria-label="Physical and chemical lab workbench schematic"
      >
        <g stroke="#1E293B" strokeWidth="0.75">
          <line x1="16" y1="26" x2="106" y2="26" />
          <line x1="16" y1="54" x2="106" y2="54" />
          <line x1="16" y1="82" x2="106" y2="82" />
        </g>
        <rect x="24" y="34" width="34" height="32" rx="4" fill="#1E293B" stroke="#F59E0B" strokeWidth="2" />
        <circle cx="41" cy="50" r="9" fill="none" stroke="#FCD34D" strokeWidth="2" />
        <path
          d="M 64 78 L 74 78 L 80 44 L 88 78 L 96 60 L 104 78"
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <text
          x="18"
          y="107"
          fill="#94A3B8"
          fontSize="7.2"
          fontFamily="monospace"
          letterSpacing="0.6"
        >
          LAB WORKBENCH
        </text>
      </svg>
    );
  }

  // FTIR Spectrometer — downward mid-infrared absorption troughs against clean baseline
  return (
    <svg
      viewBox="0 0 120 120"
      className="h-full w-full"
      role="img"
      aria-label="FTIR mid-infrared transmittance spectrum schematic"
    >
      <defs>
        <linearGradient id="ftirFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#A78BFA" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#A78BFA" stopOpacity="0.34" />
        </linearGradient>
      </defs>
      {/* Coordinate grid */}
      <g stroke="#1E293B" strokeWidth="0.75">
        <line x1="16" y1="28" x2="106" y2="28" />
        <line x1="16" y1="50" x2="106" y2="50" />
        <line x1="16" y1="72" x2="106" y2="72" />
        <line x1="39" y1="18" x2="39" y2="92" />
        <line x1="63" y1="18" x2="63" y2="92" />
        <line x1="87" y1="18" x2="87" y2="92" />
      </g>
      {/* Axes */}
      <line x1="16" y1="18" x2="16" y2="92" stroke="#475569" strokeWidth="1.25" />
      <line x1="16" y1="92" x2="106" y2="92" stroke="#475569" strokeWidth="1.25" />
      {/* Reference baseline (dashed) */}
      <line
        x1="16"
        y1="28"
        x2="106"
        y2="28"
        stroke="#64748B"
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      {/* Downward IR absorption troughs */}
      <path
        d="M 16 28 L 28 28 C 32 28 34 62 39 62 C 44 62 46 28 50 28 L 62 28 L 67 80 L 72 28 L 80 28 L 85 74 L 90 42 L 94 68 L 99 28 L 106 28"
        fill="url(#ftirFill)"
        stroke="#A78BFA"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="67" cy="80" r="2.7" fill="#C4B5FD" />
      <circle cx="85" cy="74" r="2.4" fill="#A78BFA" />
      <text
        x="17"
        y="107"
        fill="#94A3B8"
        fontSize="7.5"
        fontFamily="monospace"
        letterSpacing="0.5"
      >
        4000–400 cm⁻¹
      </text>
    </svg>
  );
}

const ACCENT_STYLES = {
  cyan: {
    cardBorder: 'border-cyan-400/75',
    headerBorder: 'border-cyan-500/35',
    headerGradient: 'from-cyan-500/20 via-[#0C1629] to-[#070B12]',
    headerText: 'text-cyan-300',
    frameBorder: 'border-cyan-400/55 shadow-[0_10px_30px_rgba(34,211,238,0.18)]',
    buttonBg: 'bg-cyan-400 hover:bg-cyan-300 text-slate-950',
  },
  emerald: {
    cardBorder: 'border-emerald-400/75',
    headerBorder: 'border-emerald-500/35',
    headerGradient: 'from-emerald-500/20 via-[#0C1629] to-[#070B12]',
    headerText: 'text-emerald-300',
    frameBorder: 'border-emerald-400/55 shadow-[0_10px_30px_rgba(16,185,129,0.18)]',
    buttonBg: 'bg-emerald-400 hover:bg-emerald-300 text-slate-950',
  },
  violet: {
    cardBorder: 'border-violet-400/75',
    headerBorder: 'border-violet-500/35',
    headerGradient: 'from-violet-500/20 via-[#0C1629] to-[#070B12]',
    headerText: 'text-violet-300',
    frameBorder: 'border-violet-400/55 shadow-[0_10px_30px_rgba(167,139,250,0.18)]',
    buttonBg: 'bg-violet-400 hover:bg-violet-300 text-slate-950',
  },
} as const;

export function EquipmentAcquiredBanner({
  equipmentId,
  onDismiss,
}: EquipmentAcquiredBannerProps) {
  const [canDismiss, setCanDismiss] = useState(false);

  useEffect(() => {
    if (!equipmentId) return;
    setCanDismiss(false);
    const guardTimer = window.setTimeout(() => setCanDismiss(true), 280);
    return () => window.clearTimeout(guardTimer);
  }, [equipmentId]);

  useEffect(() => {
    if (!equipmentId || !canDismiss) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        audioEngine.playClick();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [canDismiss, equipmentId, onDismiss]);

  if (!equipmentId) return null;

  const equipment = LAB_EQUIPMENT_CATALOG[equipmentId];
  const styles = ACCENT_STYLES[equipment.accent];

  const handleContinue = () => {
    if (!canDismiss) return;
    audioEngine.playClick();
    onDismiss();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`New equipment available: ${equipment.name}`}
      onClick={handleContinue}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04070E]/82 p-3 sm:p-6 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-2xl overflow-hidden rounded-2xl border-2 ${styles.cardBorder} bg-[#0A1120] shadow-[0_28px_90px_rgba(0,0,0,0.9)]`}
      >
        {/* Top Forensic Lab Accent Header */}
        <div
          className={`flex items-center justify-between gap-3 border-b ${styles.headerBorder} bg-gradient-to-r ${styles.headerGradient} px-4 py-2.5 sm:px-6`}
        >
          <div className="flex items-center gap-2">
            <AnimeEmblem variant="lab" size="xs" />
            <span
              className={`font-mono text-[11px] font-extrabold tracking-[0.2em] ${styles.headerText} uppercase`}
            >
              New Equipment Available
            </span>
          </div>
          <span className="font-mono text-[10.5px] text-slate-400">
            {equipment.category}
          </span>
        </div>

        {/* Main Horizontal Equipment Showcase */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-5 p-4 sm:p-6">
          {/* 1:1 Framed Instrument Schematic */}
          <div
            className={`relative h-32 w-32 sm:h-36 sm:w-36 shrink-0 overflow-hidden rounded-xl border-2 bg-[#070C17] p-1 ${styles.frameBorder}`}
          >
            <EquipmentSchematic equipmentId={equipmentId} />
          </div>

          {/* Equipment Name & Spoiler-Free Capability Description */}
          <div className="flex-1 text-center sm:text-left min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
              {equipment.name}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
              {equipment.description}
            </p>
          </div>
        </div>

        {/* Bottom Resume Bar (Continue Only) */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-800/90 bg-[#070B12] px-4 py-3 sm:px-6">
          <span className="font-mono text-[11px] text-slate-400">
            Added to Forensic Lab · Press Space or Continue
          </span>
          <button
            type="button"
            onClick={handleContinue}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-md px-5 py-2 font-display text-xs sm:text-sm font-extrabold shadow transition-colors whitespace-nowrap shrink-0 ${styles.buttonBg}`}
          >
            Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
