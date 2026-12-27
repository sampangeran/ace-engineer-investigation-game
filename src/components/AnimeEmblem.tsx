import { Award, FlaskConical, FolderOpen, Shield, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { ASSETS } from '../data/assets';

export type AnimeEmblemVariant =
  | 'logo'
  | 'verdict'
  | 'gameover'
  | 'lab'
  | 'casefile'
  | 'credibility';

export type AnimeEmblemSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'hero';

interface AnimeEmblemProps {
  variant: AnimeEmblemVariant;
  size?: AnimeEmblemSize;
  dimmed?: boolean;
  alt?: string;
  className?: string;
}

const EMBLEM_CONFIG: Record<
  AnimeEmblemVariant,
  {
    src: string;
    defaultAlt: string;
    shapeClass: string;
    imgScaleClass: string;
    borderClass: string;
    glowClass: string;
    fallbackBgClass: string;
    fallbackIconClass: string;
  }
> = {
  logo: {
    src: ASSETS.iconLogoCrest,
    defaultAlt: 'Alex Chen: Ace Engineer CSB Investigator Crest',
    shapeClass: 'rounded-2xl',
    imgScaleClass: 'scale-[1.06]',
    borderClass: 'border-amber-400/55',
    glowClass: 'shadow-[0_0_40px_rgba(245,158,11,0.28)]',
    fallbackBgClass: 'from-amber-500/20 via-slate-900 to-[#0A0F1D]',
    fallbackIconClass: 'text-amber-400',
  },
  verdict: {
    src: ASSETS.iconVerdictMedal,
    defaultAlt: 'Investigator Verdict Medallion',
    shapeClass: 'rounded-full',
    imgScaleClass: 'scale-[1.14]',
    borderClass: 'border-amber-400/70',
    glowClass: 'shadow-[0_0_24px_rgba(245,158,11,0.35)]',
    fallbackBgClass: 'from-amber-500/25 via-slate-900 to-[#0A0F1D]',
    fallbackIconClass: 'text-amber-400',
  },
  gameover: {
    src: ASSETS.iconGameOverCrest,
    defaultAlt: 'Hearing Adjourned Fractured Crest',
    shapeClass: 'rounded-2xl',
    imgScaleClass: 'scale-[1.06]',
    borderClass: 'border-red-500/55',
    glowClass: 'shadow-[0_0_32px_rgba(239,68,68,0.28)]',
    fallbackBgClass: 'from-red-500/20 via-slate-900 to-[#0A0F1D]',
    fallbackIconClass: 'text-red-400',
  },
  lab: {
    src: ASSETS.iconLabEmblem,
    defaultAlt: 'Forensic Lab Insignia',
    shapeClass: 'rounded-lg',
    imgScaleClass: 'scale-[1.08]',
    borderClass: 'border-cyan-400/45',
    glowClass: 'shadow-[0_0_16px_rgba(34,211,238,0.22)]',
    fallbackBgClass: 'from-cyan-500/20 via-slate-900 to-[#0A0F1D]',
    fallbackIconClass: 'text-cyan-400',
  },
  casefile: {
    src: ASSETS.iconCaseFileEmblem,
    defaultAlt: 'Case File Dossier Emblem',
    shapeClass: 'rounded-full',
    imgScaleClass: 'scale-[1.12]',
    borderClass: 'border-amber-400/50',
    glowClass: 'shadow-[0_0_16px_rgba(245,158,11,0.22)]',
    fallbackBgClass: 'from-amber-500/20 via-slate-900 to-[#0A0F1D]',
    fallbackIconClass: 'text-amber-400',
  },
  credibility: {
    src: ASSETS.iconCredibilityBadge,
    defaultAlt: 'CSB Credibility Badge',
    shapeClass: 'rounded-full',
    imgScaleClass: 'scale-[1.18]',
    borderClass: 'border-amber-400/70',
    glowClass: 'shadow-[0_0_10px_rgba(245,158,11,0.35)]',
    fallbackBgClass: 'from-amber-500/25 via-slate-900 to-[#0A0F1D]',
    fallbackIconClass: 'text-amber-400',
  },
};

const SIZE_CLASSES: Record<AnimeEmblemSize, { box: string; fallbackIcon: string; border: string }> = {
  xs: { box: 'h-5 w-5 sm:h-5.5 sm:w-5.5', fallbackIcon: 'h-3 w-3', border: 'border' },
  sm: { box: 'h-6 w-6 sm:h-7 sm:w-7', fallbackIcon: 'h-3.5 w-3.5', border: 'border' },
  md: { box: 'h-8 w-8 sm:h-9 sm:w-9', fallbackIcon: 'h-4 w-4', border: 'border' },
  lg: { box: 'h-14 w-14 sm:h-16 sm:w-16', fallbackIcon: 'h-7 w-7', border: 'border-2' },
  xl: { box: 'h-20 w-20 sm:h-24 sm:w-24', fallbackIcon: 'h-10 w-10', border: 'border-2' },
  hero: { box: 'h-28 w-28 sm:h-36 sm:w-36', fallbackIcon: 'h-14 w-14', border: 'border-2' },
};

function FallbackGlyph({ variant, className }: { variant: AnimeEmblemVariant; className: string }) {
  switch (variant) {
    case 'verdict':
      return <Award className={className} />;
    case 'gameover':
      return <ShieldAlert className={className} />;
    case 'lab':
      return <FlaskConical className={className} />;
    case 'casefile':
      return <FolderOpen className={className} />;
    case 'credibility':
    case 'logo':
    default:
      return <Shield className={className} />;
  }
}

export function AnimeEmblem({
  variant,
  size = 'md',
  dimmed = false,
  alt,
  className = '',
}: AnimeEmblemProps) {
  const [hasError, setHasError] = useState(false);
  const cfg = EMBLEM_CONFIG[variant];
  const dim = SIZE_CLASSES[size];

  // Compact sizes on non-circular variants look sharper with rounded-md than rounded-2xl
  const resolvedShape =
    (size === 'xs' || size === 'sm') && cfg.shapeClass === 'rounded-2xl'
      ? 'rounded-md'
      : cfg.shapeClass;

  const stateClasses = dimmed
    ? 'border-slate-700/70 opacity-25 grayscale contrast-75 shadow-none'
    : `${cfg.borderClass} ${cfg.glowClass}`;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden bg-[#0A0F1D] transition-[opacity,filter,transform] duration-200 ${dim.box} ${dim.border} ${resolvedShape} ${stateClasses} ${className}`}
    >
      {!hasError ? (
        <img
          src={cfg.src}
          alt={alt ?? cfg.defaultAlt}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setHasError(true)}
          className={`h-full w-full object-cover select-none ${cfg.imgScaleClass}`}
        />
      ) : (
        <span
          aria-label={alt ?? cfg.defaultAlt}
          className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${cfg.fallbackBgClass}`}
        >
          <FallbackGlyph
            variant={variant}
            className={`${dim.fallbackIcon} ${cfg.fallbackIconClass}`}
          />
        </span>
      )}
    </span>
  );
}
