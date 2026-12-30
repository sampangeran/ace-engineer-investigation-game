export interface SceneTransitionState {
  phase: 'hidden' | 'fading_in' | 'holding' | 'fading_out';
  tag: string;
  title: string;
}

interface SceneTransitionOverlayProps {
  transition: SceneTransitionState;
}

export function SceneTransitionOverlay({ transition }: SceneTransitionOverlayProps) {
  const isHidden = transition.phase === 'hidden';
  const isOpaque = transition.phase === 'fading_in' || transition.phase === 'holding';
  const showCaption = transition.phase === 'holding';

  return (
    <div
      aria-live="polite"
      aria-hidden={isHidden}
      className={`fixed inset-0 z-[80] flex items-center justify-center bg-[#04070E] px-6 transition-opacity duration-500 ease-in-out ${
        isOpaque ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
      }`}
    >
      {!isHidden && (
        <div
          className={`flex max-w-xl flex-col items-center text-center transition-all duration-500 ${
            showCaption ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
          }`}
        >
          <p className="font-mono text-xs font-semibold tracking-[0.22em] text-amber-400/95 uppercase">
            {transition.tag}
          </p>
          <div className="my-3 h-px w-16 bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
          <p className="font-display text-xl font-bold tracking-tight text-slate-100 sm:text-2xl">
            {transition.title}
          </p>
        </div>
      )}
    </div>
  );
}
