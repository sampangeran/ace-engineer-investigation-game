import { useId, type CSSProperties } from 'react';
import { ASSETS } from '../data/assets';
import { AnimeEmblem } from './AnimeEmblem';

interface AnimeTitleLogoStageProps {
  introPhase: 'playing' | 'settled';
  reducedMotion: boolean;
  logoLoadFailed: boolean;
  onLogoError: () => void;
}

function FourPointStar({ className = '' }: { className?: string }) {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M16 1 L19.4 12.6 L31 16 L19.4 19.4 L16 31 L12.6 19.4 L1 16 L12.6 12.6 Z"
        fill={`url(#${gradId})`}
      />
      <defs>
        <radialGradient id={gradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.1" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function AnimeTitleLogoStage({
  introPhase,
  reducedMotion,
  logoLoadFailed,
  onLogoError,
}: AnimeTitleLogoStageProps) {
  const isIntroPlaying = introPhase === 'playing' && !reducedMotion;
  const isIdleAnimated = introPhase === 'settled' && !reducedMotion;

  const alphaMaskStyle: CSSProperties = {
    maskImage: `url(${ASSETS.titleLogoAlexChen})`,
    WebkitMaskImage: `url(${ASSETS.titleLogoAlexChen})`,
    maskSize: '100% 100%',
    WebkitMaskSize: '100% 100%',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
    maskPosition: 'center',
    WebkitMaskPosition: 'center',
  };

  return (
    <div className="group relative z-10 flex w-full max-w-3xl flex-col items-center justify-center px-2 py-2">
      <h1 className="sr-only">Alex Chen: Ace Engineer</h1>

      {/* Intro Anime FX Layer (Crest Aura, Speedlines, Diagonal Slash, Impact Shockwave & Swallowtail Sparks) */}
      {isIntroPlaying && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
        >
          {/* Layer 1 FX: Radial manga speedline burst & golden crest halo ring */}
          <div className="speedlines-bg animate-title-speedlines absolute left-1/2 top-1/2 h-[340px] w-[340px] sm:h-[560px] sm:w-[560px] rounded-full [mask-image:radial-gradient(circle,black_18%,transparent_70%)]" />
          <div className="animate-title-crest-ring absolute h-36 w-36 sm:h-52 sm:w-52 rounded-full border border-amber-300/70 shadow-[0_0_24px_rgba(251,191,36,0.45)]" />

          {/* Layer 2 FX: Diagonal Ace Attorney crimson-and-gold slash before ALEX CHEN slams in */}
          <div className="animate-title-slash absolute left-1/2 top-1/2 flex h-12 sm:h-16 w-[135%] -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <div className="absolute inset-x-0 h-8 sm:h-11 bg-gradient-to-r from-transparent via-red-600/80 to-transparent blur-[2px]" />
            <div className="absolute inset-x-4 h-3 sm:h-4 bg-gradient-to-r from-transparent via-amber-300/95 to-transparent" />
            <div className="absolute inset-x-10 h-1 bg-gradient-to-r from-transparent via-white to-transparent" />
          </div>

          {/* Layer 2 FX: Expanding golden shockwave ring & 4 comic sparks at ALEX CHEN impact */}
          <div className="animate-title-impact-ring absolute h-44 w-44 sm:h-64 sm:w-64 rounded-full border-2 border-amber-200/85 shadow-[0_0_28px_rgba(251,191,36,0.55)]" />
          <FourPointStar className="animate-title-impact-spark absolute left-[10%] top-[18%] h-7 w-7 sm:h-10 sm:w-10" />
          <FourPointStar className="animate-title-impact-spark absolute right-[8%] top-[18%] h-8 w-8 sm:h-11 sm:w-11" />
          <FourPointStar className="animate-title-impact-spark absolute left-[16%] bottom-[26%] h-6 w-6 sm:h-8 sm:w-8" />
          <FourPointStar className="animate-title-impact-spark absolute right-[14%] bottom-[26%] h-7 w-7 sm:h-9 sm:w-9" />

          {/* Layer 3 FX: Twin swallowtail sparks when the ACE ENGINEER crimson ribbon snaps taut */}
          <FourPointStar className="animate-title-ribbon-spark absolute left-[9%] bottom-[12%] h-6 w-6 sm:h-9 sm:w-9 drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]" />
          <FourPointStar className="animate-title-ribbon-spark absolute right-[9%] bottom-[12%] h-6 w-6 sm:h-9 sm:w-9 drop-shadow-[0_0_10px_rgba(253,224,71,0.9)]" />
        </div>
      )}

      {/* Hero Logo Lockup (Live 3-Layer Sequential Assembly -> Live Settled Breathing Float) */}
      <div
        className={`relative w-full max-w-[330px] sm:max-w-[560px] md:max-w-[660px] ${
          isIdleAnimated ? 'animate-title-logo-float' : ''
        }`}
      >
        {!logoLoadFailed ? (
          <div
            role="img"
            aria-label="Alex Chen: Ace Engineer"
            className="relative inline-block w-full aspect-[1102/488] transition-transform duration-200 ease-out group-hover:scale-[1.025] motion-reduce:transform-none"
          >
            {/* Layer 1: Seamless Golden Shield Crest, Gavel, Hex Lattice & Full Laurel Wreath */}
            <img
              src={ASSETS.titleLogoLayerCrest}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              onError={onLogoError}
              className={`absolute inset-0 z-10 h-full w-full object-contain drop-shadow-[0_12px_28px_rgba(0,0,0,0.78)] ${
                isIntroPlaying ? 'animate-title-crest-bloom' : ''
              }`}
            />

            {/* Layer 2: Cleaned Metallic "ALEX CHEN" Main Title */}
            <img
              src={ASSETS.titleLogoLayerText}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              onError={onLogoError}
              className={`absolute inset-0 z-20 h-full w-full object-contain drop-shadow-[0_12px_26px_rgba(0,0,0,0.85)] ${
                isIntroPlaying ? 'animate-title-text-slam' : ''
              }`}
            />

            {/* Layer 3: Cleaned Crimson-and-Gold "ACE ENGINEER" Ribbon Banner */}
            <img
              src={ASSETS.titleLogoLayerRibbon}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              onError={onLogoError}
              className={`absolute inset-0 z-30 h-full w-full object-contain origin-center drop-shadow-[0_10px_22px_rgba(0,0,0,0.8)] ${
                isIntroPlaying ? 'animate-title-ribbon-unfurl' : ''
              }`}
            />

            {/* Alpha-Masked Diagonal Metallic Sheen (synced to exact 3-layer composite silhouette) */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                style={alphaMaskStyle}
                className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
              >
                <div
                  key={introPhase}
                  className={`absolute -inset-y-6 left-0 w-[34%] bg-gradient-to-r from-transparent via-white/85 to-transparent ${
                    isIntroPlaying
                      ? 'animate-title-sheen-intro'
                      : 'animate-title-sheen-idle'
                  }`}
                />
              </div>
            )}

            {/* Silent Settled 4-Point Anime Star Glints on Crest & Metallic Lettering */}
            {isIdleAnimated && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-40"
              >
                <FourPointStar
                  className="animate-title-star-glint absolute left-[48.5%] top-[9%] h-5 w-5 sm:h-7 sm:w-7 drop-shadow-[0_0_8px_rgba(253,224,71,0.85)]"
                />
                <div
                  style={{ animationDelay: '1.9s' }}
                  className="animate-title-star-glint absolute left-[10.5%] top-[27%] h-4 w-4 sm:h-6 sm:w-6 drop-shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                >
                  <FourPointStar className="h-full w-full" />
                </div>
                <div
                  style={{ animationDelay: '3.7s' }}
                  className="animate-title-star-glint absolute right-[7.5%] top-[28%] h-4 w-4 sm:h-6 sm:w-6 drop-shadow-[0_0_8px_rgba(253,224,71,0.85)]"
                >
                  <FourPointStar className="h-full w-full" />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="mb-4 sm:mb-6">
              <AnimeEmblem
                variant="logo"
                size="hero"
                className="group-hover:scale-[1.03]"
              />
            </div>
            <div
              aria-hidden="true"
              className="font-display text-4xl sm:text-7xl font-extrabold tracking-tight text-white [text-wrap:balance] leading-[1.06]"
            >
              <span className="block">ALEX CHEN</span>
              <span className="mt-1 block text-3xl sm:text-5xl tracking-[0.06em] bg-gradient-to-r from-amber-300 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                ACE ENGINEER
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
