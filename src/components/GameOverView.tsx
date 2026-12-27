import type { VerdictStampKind } from '../types/game';
import { audioEngine } from '../utils/audio';
import { AnimeEmblem } from './AnimeEmblem';

interface GameOverViewProps {
  dismissalStamp?: VerdictStampKind;
  onRetryHearing: () => void;
  onReturnToCaseSelect: () => void;
}

export function GameOverView({
  dismissalStamp = 'NOT_GUILTY',
  onRetryHearing,
  onReturnToCaseSelect,
}: GameOverViewProps) {
  const isWrongfulGuilty = dismissalStamp === 'GUILTY';

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#090E1A] px-4">
      <div className="w-full max-w-md rounded-2xl border border-red-500/50 bg-[#0B1220] p-5 sm:p-7 text-center shadow-2xl">
        <div className="flex justify-center">
          <AnimeEmblem variant="gameover" size="xl" />
        </div>
        <h1 className="mt-4 font-display text-xl sm:text-2xl font-extrabold text-white">
          {isWrongfulGuilty ? 'Guilty Ruling Entered' : 'Hearing Adjourned'}
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-300">
          {isWrongfulGuilty
            ? 'Chair Morales entered a guilty verdict after credibility ran out. Review the record and take the floor again.'
            : 'Chair Morales dismissed your challenge after credibility ran out. Review the record and take the floor again.'}
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={() => {
              audioEngine.playMenuConfirm();
              onRetryHearing();
            }}
            className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-amber-500 px-5 py-2.5 font-display text-sm font-bold text-slate-950 hover:bg-amber-400"
          >
            Retry Current Hearing
          </button>
          <button
            type="button"
            onClick={onReturnToCaseSelect}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:border-slate-500"
          >
            Case Selection
          </button>
        </div>
      </div>
    </div>
  );
}
