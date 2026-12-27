import { HelpCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { audioEngine } from '../../utils/audio';

interface LabEquipmentHeaderProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  accentTone?: 'amber' | 'cyan' | 'emerald' | 'indigo' | 'sky';
  onReplayTutorial?: () => void;
  actions?: ReactNode;
  spotlightId?: string;
}

const ACCENT_ICON_STYLES: Record<NonNullable<LabEquipmentHeaderProps['accentTone']>, string> = {
  amber: 'border-amber-400/40 bg-amber-500/15 text-amber-300',
  cyan: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300',
  emerald: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
  indigo: 'border-indigo-400/40 bg-indigo-500/15 text-indigo-300',
  sky: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
};

export function LabHelpButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={() => {
        audioEngine.playClick();
        onClick();
      }}
      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition-colors hover:border-amber-400/70 hover:text-amber-200 whitespace-nowrap shrink-0"
    >
      <HelpCircle className="h-3.5 w-3.5 shrink-0" />
      How to Use
    </button>
  );
}

export function LabEquipmentHeader({
  icon,
  title,
  subtitle,
  accentTone = 'sky',
  onReplayTutorial,
  actions,
  spotlightId,
}: LabEquipmentHeaderProps) {
  return (
    <div
      data-spotlight-id={spotlightId}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#070B12] px-3.5 py-3 sm:px-4"
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${ACCENT_ICON_STYLES[accentTone]}`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm sm:text-base font-extrabold tracking-tight text-white">
            {title}
          </h3>
          <p className="mt-0.5 truncate font-mono text-[11px] text-slate-400">{subtitle}</p>
        </div>
      </div>

      {(actions || onReplayTutorial) && (
        <div className="flex flex-wrap items-center gap-2">
          {onReplayTutorial && <LabHelpButton onClick={onReplayTutorial} />}
          {actions}
        </div>
      )}
    </div>
  );
}

interface LabCourtroomBannerProps {
  instrumentLabel: string;
  title: string;
  instruction: string;
  selectedSummary?: string;
  actionLabel?: string;
  actionDisabled?: boolean;
  onAction?: () => void;
  feedbackMessage?: string | null;
}

export function LabCourtroomBanner({
  instrumentLabel,
  title,
  instruction,
  selectedSummary,
  actionLabel,
  actionDisabled = false,
  onAction,
  feedbackMessage,
}: LabCourtroomBannerProps) {
  return (
    <div className="rounded-xl border border-red-500/75 bg-gradient-to-r from-red-950/55 via-[#150A14] to-red-950/35 px-3.5 py-3 sm:px-4 sm:py-3.5 shadow-md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10.5px] font-bold tracking-wider text-red-300">
            {instrumentLabel}
          </p>
          <p className="mt-0.5 font-display text-sm sm:text-base font-extrabold text-white">
            {title}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-red-100/90">{instruction}</p>
        </div>

        {(selectedSummary || (actionLabel && onAction)) && (
          <div className="flex flex-col items-stretch gap-1.5 sm:items-end shrink-0">
            {selectedSummary && (
              <span className="font-mono text-[11px] font-semibold text-amber-300 tabular-nums">
                {selectedSummary}
              </span>
            )}
            {actionLabel && onAction && (
              <button
                type="button"
                disabled={actionDisabled}
                onClick={onAction}
                className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-red-600 px-4 py-2 font-display text-xs sm:text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(220,38,38,0.4)] transition-colors hover:bg-red-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:shadow-none whitespace-nowrap shrink-0"
              >
                {actionLabel}
              </button>
            )}
          </div>
        )}
      </div>

      {feedbackMessage && (
        <p className="mt-2.5 rounded-md border border-amber-500/40 bg-slate-950/90 px-3 py-2 text-xs font-semibold text-amber-300">
          {feedbackMessage}
        </p>
      )}
    </div>
  );
}
