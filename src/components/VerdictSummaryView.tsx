import { ASSETS } from '../data/assets';
import { getCaseDefinition } from '../data/caseRegistry';
import type { CaseId, SavedProgress } from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';

interface VerdictSummaryViewProps {
  progress: SavedProgress;
  onReturnToCampaign: () => void;
  onPlayAgain: () => void;
  onPlayNextEpisode?: () => void;
}

export function VerdictSummaryView({
  progress,
  onReturnToCampaign,
  onPlayAgain,
  onPlayNextEpisode,
}: VerdictSummaryViewProps) {
  const caseId: CaseId = progress.caseId ?? 'case-01';
  const caseDef = getCaseDefinition(caseId);
  const isCase02 = caseId === 'case-02';
  const isCase03 = caseId === 'case-03';
  const isCase04 = caseId === 'case-04';
  const isAcquittalWin = caseDef.winningVerdictStamp === 'NOT_GUILTY';

  const rank: 'S' | 'A' | 'B' =
    progress.mistakesCount === 0 && progress.credibility === 5
      ? 'S'
      : progress.credibility >= 3
        ? 'A'
        : 'B';

  const activeClueIds = new Set(
    caseDef.evidenceItems.flatMap((e) => (e.inspectionClues ?? []).map((c) => c.id))
  );
  const totalActive3dClues = activeClueIds.size;
  const activeFoundCluesCount = progress.foundInspectionClueIds.filter((id) =>
    activeClueIds.has(id)
  ).length;

  const summaryHeadline =
    caseDef.verdictSummaryHeadline ??
    (isCase02
      ? 'Meridian Petrochem & Victor Hale cited for willful hydrocarbon slop disposal, thermowell tampering, and falsified transfer manifests.'
      : caseId === 'case-03'
        ? 'Caledon Gas Recovery & Grant Mercer cited for deferred tower liner repair, depleted caustic scrubbing, and manual pump shutdown.'
        : 'Halcyon Specialty Chemicals & Dr. Elena Rostova cited for willful PSM & safety violations.');

  const nextCaseDef = caseDef.nextCaseId ? getCaseDefinition(caseDef.nextCaseId) : null;
  const nextEpisodeLabel = nextCaseDef
    ? `Play ${nextCaseDef.episodeNumber}: ${nextCaseDef.title}`
    : null;

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#0A0F1D] px-4 py-10">
      <img
        src={ASSETS.courtroomBg}
        alt="Chemical Safety Board Safety Hearing Room"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#0A0F1D]/85 via-[#0A0F1D]/85 to-[#0A0F1D]" />

      <div
        className={`relative z-10 w-full max-w-4xl rounded-2xl border bg-[#0B1220]/95 p-6 shadow-[0_24px_80px_rgba(0,0,0,0.85)] sm:p-8 ${
          isAcquittalWin ? 'border-sky-400/55' : 'border-amber-400/50'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-6">
          <div>
            <p
              className={`font-mono text-xs font-bold tracking-widest ${
                isAcquittalWin ? 'text-sky-400' : 'text-emerald-400'
              }`}
            >
              {caseDef.episodeNumber.toUpperCase()} CLOSED ·{' '}
              {isAcquittalWin
                ? 'VERDICT: NOT GUILTY · EXONERATION RECORDED'
                : 'CHEMICAL SAFETY BOARD FINAL RULING'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {caseDef.title} — {isAcquittalWin ? 'Witness Exonerated' : 'Root Cause Verified'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-300">{summaryHeadline}</p>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-amber-400/60 bg-amber-500/12 px-4 py-2.5 sm:px-5 sm:py-3">
            <AnimeEmblem variant="verdict" size="lg" />
            <div>
              <p className="font-mono text-[10px] font-semibold text-amber-300">INVESTIGATOR RANK</p>
              <p className="font-display text-3xl font-extrabold leading-none text-white">
                RANK {rank}
              </p>
            </div>
          </div>
        </div>

        {/* Performance Metrics Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
            <p className="font-mono text-[10px] text-slate-400">CREDIBILITY LEFT</p>
            <p className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
              {progress.credibility} / 5
            </p>
          </div>
          <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
            <p className="font-mono text-[10px] text-slate-400">3D CLUES LOGGED</p>
            <p className="mt-1 font-mono text-xl font-bold text-amber-300 tabular-nums">
              {activeFoundCluesCount} / {totalActive3dClues}
            </p>
          </div>
          {isCase04 ? (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">HARDWARE DEFECTS</p>
                <p className="mt-1 font-mono text-xl font-bold text-sky-300 tabular-nums">
                  {(progress.flaggedHardwareIds ?? []).length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">LAB DISCREPANCIES</p>
                <p className="mt-1 font-mono text-xl font-bold text-rose-300 tabular-nums">
                  {(progress.flaggedDiscrepancyIds ?? []).length}
                </p>
              </div>
            </>
          ) : isCase02 ? (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">FTIR BANDS FLAGGED</p>
                <p className="mt-1 font-mono text-xl font-bold text-violet-300 tabular-nums">
                  {(progress.flaggedFtirBandIds ?? []).length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">MSDS SHEETS LINKED</p>
                <p className="mt-1 font-mono text-xl font-bold text-cyan-300 tabular-nums">
                  {progress.crossReferencedMsdsIds.length} / {caseDef.msdsRecords.length}
                </p>
              </div>
            </>
          ) : isCase03 ? (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">BENCH ASSAYS RUN</p>
                <p className="mt-1 font-mono text-xl font-bold text-cyan-300 tabular-nums">
                  {progress.completedAssayIds.length} / {caseDef.benchAssays.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">GC-MS PEAKS FLAGGED</p>
                <p className="mt-1 font-mono text-xl font-bold text-rose-400 tabular-nums">
                  {progress.flaggedPeakIds.length}
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">MSDS SHEETS LINKED</p>
                <p className="mt-1 font-mono text-xl font-bold text-cyan-300 tabular-nums">
                  {progress.crossReferencedMsdsIds.length} / {caseDef.msdsRecords.length}
                </p>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/90 p-3.5">
                <p className="font-mono text-[10px] text-slate-400">GC-MS PEAKS FLAGGED</p>
                <p className="mt-1 font-mono text-xl font-bold text-rose-400 tabular-nums">
                  {progress.flaggedPeakIds.length}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Verified Root Cause Engineering Breakdown */}
        <div className="mt-6 space-y-3">
          <p className="font-mono text-xs font-bold text-amber-400">
            {isAcquittalWin ? 'OFFICIAL HEARING RECORD & OPEN INVESTIGATION' : 'OFFICIAL INCIDENT ROOT CAUSE CHAIN'}
          </p>
          {caseDef.rootCauseChain.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-slate-800 bg-slate-950/80 p-4"
            >
              <p className="font-display text-sm font-bold text-white">{item.step}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{item.detail}</p>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-end gap-3 border-t border-slate-800 pt-5">
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onReturnToCampaign();
            }}
            className="inline-flex items-center justify-center rounded-md border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
          >
            Case Selection
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playClick();
              onPlayAgain();
            }}
            className={`inline-flex items-center justify-center rounded-md px-5 py-2.5 font-display text-sm font-bold transition-colors whitespace-nowrap shrink-0 ${
              nextEpisodeLabel && onPlayNextEpisode
                ? 'border border-amber-400/60 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50'
                : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
            }`}
          >
            Play {caseDef.episodeNumber} Again
          </button>
          {nextEpisodeLabel && onPlayNextEpisode && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playMenuConfirm();
                onPlayNextEpisode();
              }}
              className="inline-flex items-center justify-center rounded-md bg-amber-500 px-5 py-2.5 font-display text-sm font-extrabold text-slate-950 shadow-lg transition-colors hover:bg-amber-400 whitespace-nowrap shrink-0"
            >
              {nextEpisodeLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
