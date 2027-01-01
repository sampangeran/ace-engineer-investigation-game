import { ArrowRight, Check, CheckCircle2, Lock, ShieldAlert } from 'lucide-react';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, MsdsRecord } from '../types/game';
import { audioEngine } from '../utils/audio';
import {
  getLabTabDisplayName,
  getLabTabShortName,
  resolveMsdsLabVerification,
  type LabSourceTab,
} from '../utils/msdsLabCrossRef';
import { LabCourtroomBanner, LabEquipmentHeader } from './lab/LabPrimitives';

interface MsdsLibraryViewProps {
  caseId?: CaseId;
  investigationPhase?: 1 | 2 | 3;
  selectedMsdsId: string;
  onSelectMsdsId: (msdsId: string) => void;
  crossReferencedMsdsIds: string[];
  onCrossReferenceMsds: (msds: MsdsRecord) => void;
  unlockedTools?: {
    gcms: boolean;
    ftir: boolean;
    assays: boolean;
  };
  chromatogramRan?: boolean;
  flaggedPeakIds?: string[];
  ftirRan?: boolean;
  flaggedFtirBandIds?: string[];
  completedAssayIds?: string[];
  onJumpToLabTab?: (tab: LabSourceTab) => void;
  onReplayTutorial?: () => void;
  msdsPrompt?: {
    title: string;
    instruction: string;
    onPresentMsds: (msdsId: string) => void;
    feedbackMessage?: string | null;
  } | null;
}

function NfpaDiamond({ nfpa }: { nfpa: MsdsRecord['nfpa'] }) {
  return (
    <svg viewBox="0 0 80 80" className="h-20 w-20 shrink-0" aria-label="NFPA 704 Hazard Diamond">
      {/* Top: Flammability (Red) */}
      <polygon points="40,4 58,22 40,40 22,22" fill="#DC2626" stroke="#0F172A" strokeWidth="1.5" />
      <text
        x="40"
        y="26"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {nfpa.flammability}
      </text>
      {/* Left: Health (Blue) */}
      <polygon points="22,22 40,40 22,58 4,40" fill="#2563EB" stroke="#0F172A" strokeWidth="1.5" />
      <text
        x="22"
        y="45"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="13"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {nfpa.health}
      </text>
      {/* Right: Instability (Yellow) */}
      <polygon points="58,22 76,40 58,58 40,40" fill="#FACC15" stroke="#0F172A" strokeWidth="1.5" />
      <text
        x="58"
        y="45"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="13"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {nfpa.instability}
      </text>
      {/* Bottom: Special (White) */}
      <polygon points="40,40 58,58 40,76 22,58" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.5" />
      <text
        x="40"
        y="63"
        textAnchor="middle"
        fill="#0F172A"
        fontSize="12"
        fontWeight="bold"
        fontFamily="monospace"
      >
        {nfpa.special ?? '—'}
      </text>
      {nfpa.special === 'W' && (
        <line x1="33" y1="59" x2="47" y2="59" stroke="#DC2626" strokeWidth="1.8" />
      )}
    </svg>
  );
}

export function MsdsLibraryView({
  caseId = 'case-01',
  investigationPhase = 1,
  selectedMsdsId,
  onSelectMsdsId,
  crossReferencedMsdsIds,
  onCrossReferenceMsds,
  unlockedTools = { gcms: true, ftir: false, assays: false },
  chromatogramRan = false,
  flaggedPeakIds = [],
  ftirRan = false,
  flaggedFtirBandIds = [],
  completedAssayIds = [],
  onJumpToLabTab,
  onReplayTutorial,
  msdsPrompt,
}: MsdsLibraryViewProps) {
  const caseDef = getCaseDefinition(caseId);
  const msdsRecords = caseDef.msdsRecords.filter(
    (m) =>
      (caseId !== 'case-02' && caseId !== 'case-03' && caseId !== 'case-04') ||
      Boolean(msdsPrompt) ||
      (m.investigationPhase ?? 1) <= investigationPhase
  );
  const selectedMsds = msdsRecords.find((m) => m.id === selectedMsdsId) ?? msdsRecords[0];

  if (!selectedMsds) {
    return (
      <div className="flex flex-col gap-3.5">
        <LabEquipmentHeader
          icon={<ShieldAlert className="h-4 w-4" />}
          accentTone="emerald"
          title={`MSDS Library · ${caseDef.unitLabel}`}
          subtitle="NFPA 704 hazard profiles, thermal onset limits, and Section 10 reactivity clauses"
          onReplayTutorial={onReplayTutorial}
        />
        <div className="rounded-xl border border-slate-800 bg-[#070B12] py-12 px-4 text-center">
          <p className="font-display text-base font-bold text-slate-200">
            No MSDS safety sheets unlocked for this phase yet.
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Collect chemical laboratory dossiers or process sample vials to access chemical safety data sheets here.
          </p>
        </div>
      </div>
    );
  }

  const canCrossReference =
    selectedMsds.isCaseRelevant ?? Boolean(selectedMsds.contradictsHearingId);
  const isSelectedMsdsLinked = crossReferencedMsdsIds.includes(selectedMsds.id);

  const selectedVerification = resolveMsdsLabVerification({
    caseDef,
    msdsRecord: selectedMsds,
    unlockedTools,
    chromatogramRan,
    flaggedPeakIds,
    ftirRan,
    flaggedFtirBandIds,
    completedAssayIds,
  });

  // Lab-first gating applies during investigation; courtroom presentation & already-linked saves are never blocked.
  const isCrossRefLockedByLab =
    canCrossReference &&
    !isSelectedMsdsLinked &&
    !msdsPrompt &&
    !selectedVerification.hasVerifiedLabMatch;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Unified Crimson Courtroom Banner */}
      {msdsPrompt && (
        <LabCourtroomBanner
          instrumentLabel="HEARING · MSDS LIBRARY"
          title={msdsPrompt.title}
          instruction={msdsPrompt.instruction}
          selectedSummary={`Selected: ${selectedMsds.formula} · ${selectedMsds.chemicalName}`}
          actionLabel={`Present MSDS "${selectedMsds.formula}"`}
          onAction={() => msdsPrompt.onPresentMsds(selectedMsds.id)}
          feedbackMessage={msdsPrompt.feedbackMessage}
        />
      )}

      {/* Unified Instrument Header */}
      <LabEquipmentHeader
        icon={<ShieldAlert className="h-4 w-4" />}
        accentTone="emerald"
        title={`MSDS Library · ${caseDef.unitLabel}`}
        subtitle="NFPA 704 hazard profiles, live lab verification, and Section 10 reactivity clauses"
        onReplayTutorial={onReplayTutorial}
      />

      {/* Dedicated Full-Width MSDS Reference Console */}
      <div className="grid flex-1 grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        {/* Left Chemical Selector Index (4 cols on desktop) */}
        <div className="flex flex-col rounded-xl border border-slate-800 bg-[#070B12] p-4 lg:col-span-4">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="font-display text-sm sm:text-base font-bold text-white">
              Chemical Safety Sheets
            </h3>
            <p className="mt-1 font-mono text-[11px] text-slate-400">
              Select a compound to compare lab findings and hazard limits
            </p>
          </div>

          <div
            data-spotlight-id="msds-tabs"
            className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1"
          >
            {msdsRecords.map((rec) => {
              const active = rec.id === selectedMsds.id;
              const linked = crossReferencedMsdsIds.includes(rec.id);
              const recRelevant = rec.isCaseRelevant ?? Boolean(rec.contradictsHearingId);
              const recVerification = resolveMsdsLabVerification({
                caseDef,
                msdsRecord: rec,
                unlockedTools,
                chromatogramRan,
                flaggedPeakIds,
                ftirRan,
                flaggedFtirBandIds,
                completedAssayIds,
              });
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    onSelectMsdsId(rec.id);
                  }}
                  className={`flex min-h-[48px] flex-col items-start justify-center rounded-lg border px-3 py-2.5 text-left transition-colors ${
                    active
                      ? 'border-emerald-400 bg-emerald-500/15 text-white'
                      : linked
                        ? 'border-emerald-500/40 bg-emerald-950/25 text-slate-200 hover:border-emerald-400/70'
                        : 'border-slate-800 bg-slate-900/80 text-slate-300 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={`font-mono text-xs font-bold ${
                        active ? 'text-emerald-300' : 'text-slate-100'
                      }`}
                    >
                      {rec.formula}
                    </span>
                    {linked ? (
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-emerald-300 whitespace-nowrap shrink-0">
                        <Check className="h-3 w-3" />
                        Linked
                      </span>
                    ) : recRelevant && recVerification.requiredMatches.length > 0 ? (
                      <span
                        className={`font-mono text-[10px] font-semibold whitespace-nowrap shrink-0 ${
                          recVerification.hasVerifiedLabMatch ? 'text-cyan-300' : 'text-amber-300/80'
                        }`}
                      >
                        {recVerification.hasVerifiedLabMatch ? 'Lab Ready' : 'Needs Lab'}
                      </span>
                    ) : null}
                  </div>
                  <span className="mt-0.5 line-clamp-1 text-xs text-slate-300">
                    {rec.chemicalName}
                  </span>
                  <span className="mt-0.5 hidden font-mono text-[10px] text-slate-500 tabular-nums lg:inline">
                    CAS {rec.casNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Active MSDS Safety Dossier Sheet (8 cols on desktop) */}
        <div
          data-spotlight-id="msds-card"
          className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#070B12] p-4 sm:p-5 lg:col-span-8"
        >
          <div data-spotlight-id="msds-safety-clause">
            {/* Chemical Identity & NFPA 704 Diamond */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="min-w-0">
                <p className="font-mono text-xs text-slate-400 tabular-nums">
                  CAS {selectedMsds.casNumber} · {selectedMsds.formula}
                </p>
                <h4 className="mt-1 font-display text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  {selectedMsds.chemicalName}
                </h4>
              </div>
              <NfpaDiamond nfpa={selectedMsds.nfpa} />
            </div>

            {/* Key Thermal & Physical Safety Limits */}
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 font-mono tabular-nums">
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 px-3.5 py-2.5">
                <span className="block text-[10px] font-semibold tracking-wider text-slate-400">
                  FLASH POINT
                </span>
                <span className="mt-1 block text-sm font-bold text-slate-100">
                  {selectedMsds.flashPointC}
                </span>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/80 px-3.5 py-2.5">
                <span className="block text-[10px] font-semibold tracking-wider text-slate-400">
                  DECOMPOSITION ONSET
                </span>
                <span className="mt-1 block text-sm font-bold text-amber-300">
                  {selectedMsds.thermalDecompositionC}
                </span>
              </div>
            </div>

            {/* Live Lab Evidence Comparison Panel */}
            {selectedVerification.matches.length > 0 && (
              <div className="mt-4 rounded-lg border border-slate-800 bg-[#0B1220] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/90 pb-2">
                  <span className="font-mono text-[10.5px] font-bold tracking-wider text-cyan-300">
                    LAB EVIDENCE COMPARISON
                  </span>
                  <span className="font-mono text-[10.5px] text-slate-400 tabular-nums">
                    {selectedVerification.requiredMatches.length > 0
                      ? `${selectedVerification.loggedRequiredCount}/${selectedVerification.requiredMatches.length} verified`
                      : 'Baseline control signal'}
                  </span>
                </div>

                <div className="mt-2.5 divide-y divide-slate-800/80">
                  {selectedVerification.matches.map((match) => {
                    const shortTab = getLabTabShortName(match.targetTab);
                    return (
                      <div
                        key={match.id}
                        className="flex flex-col gap-2 py-2.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] font-semibold tracking-wide text-slate-400 tabular-nums">
                            {match.instrumentLabel} · {match.locationTag}
                            {match.isSecondaryProof ? ' · Reaction Evidence' : ''}
                          </p>
                          <p className="mt-0.5 text-xs font-semibold text-slate-100">
                            {match.title}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                          <div className="font-mono text-xs tabular-nums sm:text-right">
                            {match.isLogged ? (
                              <>
                                <div className="flex items-center gap-2 sm:justify-end">
                                  <span
                                    className={`font-bold ${
                                      match.isAnomalous ? 'text-rose-300' : 'text-sky-300'
                                    }`}
                                  >
                                    {match.measuredText}
                                  </span>
                                  <span className="text-[10.5px] font-semibold text-emerald-300">
                                    ✓ Logged
                                  </span>
                                </div>
                                <p className="text-[10.5px] text-slate-400">
                                  vs. {match.specText}
                                </p>
                              </>
                            ) : (
                              <span className="text-[11px] text-amber-300/90">
                                ○ Pending lab verification
                              </span>
                            )}
                          </div>

                          {!msdsPrompt && onJumpToLabTab && (
                            <button
                              type="button"
                              onClick={() => {
                                audioEngine.playClick();
                                onJumpToLabTab(match.targetTab);
                              }}
                              className={`inline-flex min-h-[34px] items-center gap-1 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                                match.isLogged
                                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-cyan-400 hover:text-cyan-200'
                                  : 'border-amber-400/60 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25'
                              }`}
                            >
                              {match.isLogged ? `Inspect ${shortTab} ↗` : `Run ${shortTab} →`}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Incompatibilities */}
            <div className="mt-4">
              <p className="font-mono text-[10.5px] font-semibold tracking-wider text-slate-400">
                INCOMPATIBLE MATERIALS
              </p>
              <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 text-xs sm:text-[13px] text-slate-200">
                {selectedMsds.incompatibilities.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <span className="font-mono text-amber-400" aria-hidden="true">
                      –
                    </span>
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Governing Safety Clause */}
            <div className="mt-4 rounded-lg border border-rose-500/45 bg-rose-950/25 p-3.5 sm:p-4">
              <p className="font-mono text-[10.5px] font-bold tracking-wider text-rose-300">
                GOVERNING SAFETY CLAUSE
              </p>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-rose-100">
                {selectedMsds.criticalClause}
              </p>
            </div>

            {/* Section 10 Reactivity Summary */}
            <p className="mt-3.5 text-xs sm:text-[13px] leading-relaxed text-slate-300">
              {selectedMsds.section10Summary}
            </p>
          </div>

          {/* Action Footer */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-800 pt-4">
            {isCrossRefLockedByLab ? (
              <div className="flex items-center gap-2 font-mono text-[11px] text-amber-300/95">
                <Lock className="h-3.5 w-3.5 shrink-0" />
                <span>{selectedVerification.lockReasonText}</span>
              </div>
            ) : !canCrossReference && !msdsPrompt ? (
              <span className="font-mono text-[11px] text-slate-400">
                Baseline Reference · No violation to link
              </span>
            ) : (
              <span />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5">
              {isCrossRefLockedByLab &&
                selectedVerification.recommendedJumpTab &&
                onJumpToLabTab && (
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playClick();
                      onJumpToLabTab(selectedVerification.recommendedJumpTab!);
                    }}
                    className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md border border-cyan-400/70 bg-cyan-950/50 px-3.5 py-2 font-display text-xs sm:text-sm font-bold text-cyan-200 transition-colors hover:bg-cyan-900/60 whitespace-nowrap shrink-0"
                  >
                    <span>
                      Go to {getLabTabDisplayName(selectedVerification.recommendedJumpTab)}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                )}

              {canCrossReference && (
                <button
                  type="button"
                  data-spotlight-id="msds-link-btn"
                  disabled={isSelectedMsdsLinked || isCrossRefLockedByLab}
                  onClick={() => {
                    if (isSelectedMsdsLinked || isCrossRefLockedByLab) return;
                    audioEngine.playEvidenceChime();
                    onCrossReferenceMsds(selectedMsds);
                  }}
                  className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-md px-4 py-2 font-display text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
                    isSelectedMsdsLinked
                      ? 'border border-emerald-500/55 bg-emerald-950/45 text-emerald-200 cursor-default'
                      : isCrossRefLockedByLab
                        ? 'border border-slate-700 bg-slate-900 text-slate-500 cursor-not-allowed'
                        : msdsPrompt
                          ? 'border border-slate-700 bg-slate-900 text-slate-200 hover:border-amber-400 hover:text-white'
                          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  {isSelectedMsdsLinked ? (
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  ) : isCrossRefLockedByLab ? (
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                  ) : null}
                  {isSelectedMsdsLinked
                    ? 'Linked to Case File'
                    : `Cross-Reference MSDS w/ ${caseDef.unitLabel}`}
                </button>
              )}

              {msdsPrompt && (
                <button
                  type="button"
                  onClick={() => msdsPrompt.onPresentMsds(selectedMsds.id)}
                  className="inline-flex min-h-[42px] items-center justify-center rounded-md bg-red-600 px-5 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-md transition-colors hover:bg-red-500 whitespace-nowrap shrink-0"
                >
                  Present {selectedMsds.formula} MSDS
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
