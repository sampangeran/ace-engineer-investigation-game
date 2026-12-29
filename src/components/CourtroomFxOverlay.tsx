import { useEffect, useState } from 'react';
import { CHARACTERS } from '../data/cast';
import type { ShoutType, SpeakerId, VerdictStampType } from '../types/game';
import { audioEngine } from '../utils/audio';
import { CharacterPortrait } from './CharacterPortrait';

interface CourtroomFxOverlayProps {
  activeShout: ShoutType | null;
  shoutNonce?: number;
  flashActive: boolean;
  speedLinesActive: boolean;
  cutInSpeaker: SpeakerId | null;
  spotlightEvidenceTitle: string | null;
  verdictStamp?: VerdictStampType;
  confettiActive?: boolean;
}

type PrimaryShoutType = 'OBJECTION' | 'HOLD_IT' | 'TAKE_THAT';
type RibbonShoutType = 'EVIDENCE_UPDATED' | 'TESTIMONY_UPDATED';
type BumperShoutType = 'WITNESS_TESTIMONY' | 'CROSS_EXAMINATION';

interface StarburstPalette {
  id: string;
  label: string;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  rimColor: string;
  sparkPrimary: string;
  sparkSecondary: string;
  dotColor: string;
  textTop: string;
  textBottom: string;
  glowRgba: string;
  fontSize: number;
  rotateDeg: number;
}

const STARBURST_PALETTES: Record<PrimaryShoutType, StarburstPalette> = {
  OBJECTION: {
    id: 'obj',
    label: 'OBJECTION',
    gradStart: '#FF4D3D',
    gradMid: '#DC1620',
    gradEnd: '#8B0812',
    rimColor: '#FFF3B0',
    sparkPrimary: '#FFE066',
    sparkSecondary: '#FFFFFF',
    dotColor: '#45040A',
    textTop: '#FFFFFF',
    textBottom: '#FFE680',
    glowRgba: 'rgba(239, 68, 68, 0.72)',
    fontSize: 96,
    rotateDeg: -4.5,
  },
  HOLD_IT: {
    id: 'hold',
    label: 'HOLD IT',
    gradStart: '#38BDF8',
    gradMid: '#1D4ED8',
    gradEnd: '#10246B',
    rimColor: '#E0F7FF',
    sparkPrimary: '#7DD3FC',
    sparkSecondary: '#FFFFFF',
    dotColor: '#07143D',
    textTop: '#FFFFFF',
    textBottom: '#BAE6FD',
    glowRgba: 'rgba(37, 99, 235, 0.76)',
    fontSize: 108,
    rotateDeg: -4,
  },
  TAKE_THAT: {
    id: 'take',
    label: 'TAKE THAT',
    gradStart: '#FDE047',
    gradMid: '#F97316',
    gradEnd: '#C81E1E',
    rimColor: '#FEF9C3',
    sparkPrimary: '#FDE047',
    sparkSecondary: '#FFFFFF',
    dotColor: '#5C1108',
    textTop: '#FFFFFF',
    textBottom: '#FEF08A',
    glowRgba: 'rgba(249, 115, 22, 0.76)',
    fontSize: 94,
    rotateDeg: -5,
  },
};

const RIBBON_PALETTES: Record<
  RibbonShoutType,
  {
    id: string;
    label: string;
    kicker: string;
    gradStart: string;
    gradMid: string;
    gradEnd: string;
    rimColor: string;
    slashCore: string;
    slashEdge: string;
    chevronColor: string;
    sparkColor: string;
    dotColor: string;
    textTop: string;
    textBottom: string;
    glowRgba: string;
  }
> = {
  TESTIMONY_UPDATED: {
    id: 'test-upd',
    label: 'TESTIMONY UPDATED!',
    kicker: 'CROSS-EXAMINATION RECORD',
    gradStart: '#FDE047',
    gradMid: '#F59E0B',
    gradEnd: '#B45309',
    rimColor: '#FFFBEB',
    slashCore: '#FFFFFF',
    slashEdge: '#FDE047',
    chevronColor: '#FEF08A',
    sparkColor: '#FDE047',
    dotColor: '#451A03',
    textTop: '#FFFFFF',
    textBottom: '#FEF08A',
    glowRgba: 'rgba(245, 158, 11, 0.78)',
  },
  EVIDENCE_UPDATED: {
    id: 'ev-upd',
    label: 'EVIDENCE UPDATED!',
    kicker: 'CASE FILE RECORD',
    gradStart: '#34D399',
    gradMid: '#059669',
    gradEnd: '#065F46',
    rimColor: '#CCFBF1',
    slashCore: '#FFFFFF',
    slashEdge: '#5EEAD4',
    chevronColor: '#99F6E4',
    sparkColor: '#6EE7B7',
    dotColor: '#022C22',
    textTop: '#FFFFFF',
    textBottom: '#A7F3D0',
    glowRgba: 'rgba(16, 185, 129, 0.78)',
  },
};

const BUMPER_PALETTES: Record<
  BumperShoutType,
  {
    id: string;
    label: string;
    bandGrad: string;
    accentStripe: string;
    sparkColor: string;
    textTop: string;
    textBottom: string;
    glowRgba: string;
  }
> = {
  WITNESS_TESTIMONY: {
    id: 'wit',
    label: 'WITNESS TESTIMONY',
    bandGrad: 'from-[#07152E]/96 via-[#14468E]/96 to-[#07152E]/96',
    accentStripe: '#7DD3FC',
    sparkColor: '#BAE6FD',
    textTop: '#FFFFFF',
    textBottom: '#7DD3FC',
    glowRgba: 'rgba(14, 165, 233, 0.72)',
  },
  CROSS_EXAMINATION: {
    id: 'ce',
    label: 'CROSS-EXAMINATION',
    bandGrad: 'from-[#2A070C]/96 via-[#B43310]/96 to-[#2A070C]/96',
    accentStripe: '#FCD34D',
    sparkColor: '#FDE047',
    textTop: '#FFFFFF',
    textBottom: '#FCD34D',
    glowRgba: 'rgba(245, 158, 11, 0.75)',
  },
};

// Classic 20-point Phoenix Wright asymmetric starburst speech bubble with sharp lower-left shout tail
const OUTER_STARBURST_POINTS = [
  '440,22',
  '492,76',
  '576,26',
  '592,90',
  '704,48',
  '684,116',
  '826,96',
  '754,174',
  '856,214',
  '756,256',
  '828,332',
  '690,308',
  '712,380',
  '596,334',
  '578,396',
  '492,344',
  '434,398',
  '376,342',
  '288,392',
  '264,332',
  '122,404',
  '188,314',
  '62,334',
  '130,256',
  '26,216',
  '128,174',
  '58,100',
  '196,118',
  '174,48',
  '288,92',
  '304,28',
  '388,78',
].join(' ');

const INNER_RIM_POINTS = [
  '440,42',
  '488,90',
  '562,48',
  '578,104',
  '678,70',
  '662,128',
  '786,114',
  '724,180',
  '816,214',
  '726,248',
  '788,314',
  '668,294',
  '686,356',
  '584,318',
  '566,374',
  '488,328',
  '434,376',
  '382,326',
  '302,370',
  '280,316',
  '164,372',
  '210,298',
  '100,314',
  '158,248',
  '66,216',
  '156,180',
  '96,116',
  '216,130',
  '198,70',
  '300,106',
  '316,50',
  '392,92',
].join(' ');

const CONFETTI_PIECES = Array.from({ length: 46 }, (_, i) => {
  const colors = ['#F59E0B', '#38BDF8', '#10B981', '#F43F5E', '#FDE047', '#A78BFA', '#FFFFFF'];
  return {
    id: i,
    leftPercent: (i * 23 + (i % 5) * 7) % 98,
    delayMs: (i % 12) * 140,
    durationMs: 2600 + (i % 7) * 340,
    color: colors[i % colors.length],
    widthPx: 7 + (i % 4) * 2,
    heightPx: 11 + (i % 3) * 4,
    driftPx: ((i % 9) - 4) * 18,
  };
});

function ComicShoutBubble({ shout }: { shout: PrimaryShoutType }) {
  const p = STARBURST_PALETTES[shout];
  const gradId = `shout-grad-${p.id}`;
  const textGradId = `shout-txt-${p.id}`;
  const dotPatternId = `shout-dots-${p.id}`;
  const clipId = `shout-clip-${p.id}`;

  return (
    <div className="relative flex items-center justify-center">
      {/* Explosive behind-bubble comic spark burst */}
      <svg
        viewBox="0 0 960 480"
        className="animate-comic-spark pointer-events-none absolute w-[min(100vw,780px)] h-auto overflow-visible"
        aria-hidden="true"
      >
        <g stroke="#090D16" strokeWidth="4" strokeLinejoin="miter">
          <polygon points="480,4 504,108 456,108" fill={p.sparkPrimary} />
          <polygon points="782,28 712,130 680,104" fill={p.sparkSecondary} />
          <polygon points="944,174 824,218 814,176" fill={p.sparkPrimary} />
          <polygon points="928,342 806,304 826,268" fill={p.sparkSecondary} />
          <polygon points="738,464 674,364 714,344" fill={p.sparkPrimary} />
          <polygon points="452,474 476,374 430,374" fill={p.sparkSecondary} />
          <polygon points="154,458 242,368 206,342" fill={p.sparkPrimary} />
          <polygon points="22,318 144,282 132,324" fill={p.sparkSecondary} />
          <polygon points="34,136 154,180 134,216" fill={p.sparkPrimary} />
          <polygon points="204,24 274,122 238,144" fill={p.sparkSecondary} />
        </g>
        {/* Flying angular comic impact shards */}
        <polygon points="84,74 114,58 104,92" fill={p.sparkPrimary} stroke="#090D16" strokeWidth="3.5" />
        <polygon points="856,78 892,62 874,104" fill={p.sparkSecondary} stroke="#090D16" strokeWidth="3.5" />
        <polygon points="870,398 906,416 860,424" fill={p.sparkPrimary} stroke="#090D16" strokeWidth="3.5" />
        <polygon points="76,396 112,384 96,426" fill={p.sparkSecondary} stroke="#090D16" strokeWidth="3.5" />
      </svg>

      {/* Main Slamming Ace Attorney Starburst Speech Bubble */}
      <div
        className="animate-shout-slam relative w-[min(94vw,670px)]"
        style={{ filter: `drop-shadow(0 14px 30px ${p.glowRgba})` }}
      >
        <svg viewBox="0 0 880 420" className="h-auto w-full overflow-visible" role="img" aria-label={`${p.label}!`}>
          <defs>
            <radialGradient id={gradId} cx="48%" cy="46%" r="60%">
              <stop offset="0%" stopColor={p.gradStart} />
              <stop offset="56%" stopColor={p.gradMid} />
              <stop offset="100%" stopColor={p.gradEnd} />
            </radialGradient>
            <linearGradient id={textGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={p.textTop} />
              <stop offset="68%" stopColor={p.textTop} />
              <stop offset="100%" stopColor={p.textBottom} />
            </linearGradient>
            <pattern id={dotPatternId} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
              <circle cx="4" cy="4" r="2.2" fill={p.dotColor} fillOpacity="0.32" />
            </pattern>
            <clipPath id={clipId}>
              <polygon points={OUTER_STARBURST_POINTS} />
            </clipPath>
          </defs>

          {/* Hard manga ink offset drop silhouette */}
          <polygon
            points={OUTER_STARBURST_POINTS}
            transform="translate(11 13)"
            fill="#090D16"
            stroke="#090D16"
            strokeWidth="12"
            strokeLinejoin="miter"
            strokeMiterlimit="10"
          />

          {/* Outer jagged starburst body with heavy comic ink border */}
          <polygon
            points={OUTER_STARBURST_POINTS}
            fill={`url(#${gradId})`}
            stroke="#090D16"
            strokeWidth="16"
            strokeLinejoin="miter"
            strokeMiterlimit="10"
          />

          {/* Manga Ben-Day halftone dot texture clipped inside starburst */}
          <g clipPath={`url(#${clipId})`}>
            <rect x="0" y="0" width="880" height="420" fill={`url(#${dotPatternId})`} />
            {/* Radial white comic speed highlights pointing inward */}
            <g fill="#FFFFFF" fillOpacity="0.16">
              <polygon points="440,210 280,10 340,10" />
              <polygon points="440,210 550,10 618,10" />
              <polygon points="440,210 870,95 870,152" />
              <polygon points="440,210 870,275 870,330" />
              <polygon points="440,210 210,415 290,415" />
              <polygon points="440,210 10,145 10,205" />
            </g>
          </g>

          {/* Inner bright comic rim echoing the starburst contour */}
          <polygon
            points={INNER_RIM_POINTS}
            fill="none"
            stroke={p.rimColor}
            strokeWidth="5.5"
            strokeLinejoin="miter"
            strokeMiterlimit="10"
            strokeOpacity="0.92"
          />

          {/* Multi-pass heavy ink-stroked italic English shout typography */}
          <g transform={`translate(442 228) rotate(${p.rotateDeg}) skewX(-10)`}>
            {/* Pass 1: Hard 3D ink extrusion shadow */}
            <text
              x="9"
              y="10"
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize={p.fontSize}
              letterSpacing="-2"
              fill="#090D16"
              stroke="#090D16"
              strokeWidth="22"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {p.label}
              <tspan fontSize={p.fontSize + 18} dx="4" dy="-2">
                !
              </tspan>
            </text>

            {/* Pass 2: Crisp comic ink outline + bright metallic gradient fill */}
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize={p.fontSize}
              letterSpacing="-2"
              fill={`url(#${textGradId})`}
              stroke="#090D16"
              strokeWidth="17"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {p.label}
              <tspan fontSize={p.fontSize + 18} dx="4" dy="-2">
                !
              </tspan>
            </text>
          </g>

          {/* Accent comic gleam stars */}
          <polygon
            points="162,116 170,136 190,144 170,152 162,172 154,152 134,144 154,136"
            fill="#FFFFFF"
            stroke="#090D16"
            strokeWidth="3"
          />
          <polygon
            points="724,252 730,268 746,274 730,280 724,296 718,280 702,274 718,268"
            fill={p.sparkPrimary}
            stroke="#090D16"
            strokeWidth="3"
          />
        </svg>
      </div>
    </div>
  );
}

function ComicRibbonStamp({ shout }: { shout: RibbonShoutType }) {
  const p = RIBBON_PALETTES[shout];
  const gradId = `rib-grad-${p.id}`;
  const textGradId = `rib-txt-${p.id}`;
  const dotId = `rib-dots-${p.id}`;
  const clipId = `rib-clip-${p.id}`;
  const slashGradId = `rib-slash-${p.id}`;

  useEffect(() => {
    audioEngine.playUpdateSlash(shout === 'TESTIMONY_UPDATED');
  }, [shout]);

  const ribbonPath =
    'M 42,42 L 154,36 L 186,18 L 764,18 L 792,38 L 900,32 L 858,108 L 910,178 L 784,174 L 748,194 L 170,194 L 138,172 L 24,180 L 72,108 Z';
  const innerRibbonPath =
    'M 64,56 L 158,50 L 190,32 L 758,32 L 784,52 L 872,46 L 838,108 L 880,164 L 776,160 L 742,180 L 176,180 L 146,158 L 50,164 L 90,108 Z';

  return (
    <div className="relative flex w-full items-center justify-center">
      {/* Beat 1: Razor diagonal energy slash slicing end-to-end across viewport */}
      <div
        className="animate-update-slash pointer-events-none absolute inset-x-[-10vw] flex items-center justify-center"
        aria-hidden="true"
      >
        <svg viewBox="0 0 1400 120" className="h-24 w-full overflow-visible sm:h-32">
          <defs>
            <linearGradient id={slashGradId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={p.slashEdge} stopOpacity="0" />
              <stop offset="22%" stopColor={p.slashEdge} stopOpacity="0.95" />
              <stop offset="50%" stopColor={p.slashCore} stopOpacity="1" />
              <stop offset="78%" stopColor={p.slashEdge} stopOpacity="0.95" />
              <stop offset="100%" stopColor={p.slashEdge} stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon
            points="0,62 660,34 1400,56 720,86"
            fill={`url(#${slashGradId})`}
            stroke="#090D16"
            strokeWidth="3.5"
          />
          <polygon points="120,60 700,48 1280,58 700,68" fill="#FFFFFF" fillOpacity="0.92" />
        </svg>
      </div>

      {/* Twin angular comic shards bursting at entry & exit of the slash */}
      <svg
        viewBox="0 0 1040 260"
        className="animate-update-spark pointer-events-none absolute w-[min(98vw,780px)] h-auto overflow-visible"
        aria-hidden="true"
      >
        <g stroke="#090D16" strokeWidth="3.5" strokeLinejoin="miter">
          <polygon points="18,162 86,120 72,158" fill={p.sparkColor} />
          <polygon points="56,42 114,76 80,92" fill="#FFFFFF" />
          <polygon points="942,36 1014,68 968,94" fill={p.sparkColor} />
          <polygon points="962,196 1026,154 988,216" fill="#FFFFFF" />
          <polygon points="212,18 242,4 234,34" fill={p.chevronColor} />
          <polygon points="798,238 836,222 818,252" fill={p.sparkColor} />
        </g>
      </svg>

      {/* Beat 2–4: Skewed Manga Ribbon Unfurl + Kinetic Stamp Lock-In */}
      <div
        className="animate-update-ribbon relative w-[min(94vw,670px)]"
        style={{ filter: `drop-shadow(0 14px 30px ${p.glowRgba})` }}
      >
        <svg viewBox="0 0 924 214" className="h-auto w-full overflow-visible" role="img" aria-label={p.label}>
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={p.gradStart} />
              <stop offset="50%" stopColor={p.gradMid} />
              <stop offset="100%" stopColor={p.gradEnd} />
            </linearGradient>
            <linearGradient id={textGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={p.textTop} />
              <stop offset="62%" stopColor={p.textTop} />
              <stop offset="100%" stopColor={p.textBottom} />
            </linearGradient>
            <pattern id={dotId} width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
              <circle cx="4" cy="4" r="2.1" fill={p.dotColor} fillOpacity="0.3" />
            </pattern>
            <clipPath id={clipId}>
              <path d={ribbonPath} />
            </clipPath>
          </defs>

          {/* Offset hard manga ink silhouette */}
          <path d={ribbonPath} transform="translate(10 11)" fill="#090D16" stroke="#090D16" strokeWidth="10" strokeLinejoin="miter" />

          {/* Main skewed manga ribbon with heavy ink outline */}
          <path d={ribbonPath} fill={`url(#${gradId})`} stroke="#090D16" strokeWidth="13" strokeLinejoin="miter" />

          {/* Clipped interior: Ben-Day halftone, kinetic chevrons, and diagonal metallic sheen */}
          <g clipPath={`url(#${clipId})`}>
            <rect x="0" y="0" width="924" height="214" fill={`url(#${dotId})`} />

            {/* Left & right kinetic anime speed chevrons */}
            <g fill={p.chevronColor} fillOpacity="0.9" stroke="#090D16" strokeWidth="3">
              <polygon points="84,108 130,66 154,66 108,108 154,150 130,150" />
              <polygon points="134,108 164,80 182,80 152,108 182,136 164,136" fillOpacity="0.6" />
              <polygon points="840,108 794,66 770,66 816,108 770,150 794,150" />
              <polygon points="790,108 760,80 742,80 772,108 742,136 760,136" fillOpacity="0.6" />
            </g>

            {/* Diagonal specular metallic sheen sweeping across ribbon */}
            <g className="animate-update-sheen">
              <rect x="290" y="-20" width="110" height="260" fill="#FFFFFF" fillOpacity="0.48" />
              <rect x="424" y="-20" width="28" height="260" fill="#FFFFFF" fillOpacity="0.32" />
            </g>
          </g>

          {/* Crisp inner bright comic rim */}
          <path d={innerRibbonPath} fill="none" stroke={p.rimColor} strokeWidth="4.5" strokeLinejoin="miter" strokeOpacity="0.94" />

          {/* Subtle high-contrast unboxed kicker along upper rail */}
          <text
            x="462"
            y="49"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="'JetBrains Mono', monospace"
            fontWeight="800"
            fontSize="16"
            letterSpacing="4.5"
            fill={p.rimColor}
            stroke="#090D16"
            strokeWidth="4.5"
            paintOrder="stroke"
          >
            {p.kicker}
          </text>

          {/* Heavy ink-stroked italic label slamming into locked focus */}
          <g transform="translate(462 114)">
            <g className="animate-update-text" style={{ transformOrigin: '0px 0px' }}>
              <g transform="skewX(-9)">
                <text
                  x="6"
                  y="7"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="58"
                  letterSpacing="0.5"
                  fill="#090D16"
                  stroke="#090D16"
                  strokeWidth="17"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {p.label}
                </text>
                <text
                  x="0"
                  y="0"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
                  fontWeight="900"
                  fontSize="58"
                  letterSpacing="0.5"
                  fill={`url(#${textGradId})`}
                  stroke="#090D16"
                  strokeWidth="12"
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {p.label}
                </text>
              </g>
            </g>
          </g>

          {/* Opposite-corner 4-point comic gleam stars */}
          <polygon
            points="106,36 113,56 133,63 113,70 106,90 99,70 79,63 99,56"
            fill="#FFFFFF"
            stroke="#090D16"
            strokeWidth="3.5"
          />
          <polygon
            points="816,128 823,148 843,155 823,162 816,182 809,162 789,155 809,148"
            fill={p.sparkColor}
            stroke="#090D16"
            strokeWidth="3.5"
          />
        </svg>
      </div>
    </div>
  );
}

function ComicBumperBanner({ shout }: { shout: BumperShoutType }) {
  const p = BUMPER_PALETTES[shout];
  const textGradId = `bumper-txt-${p.id}`;
  const dotId = `bumper-dots-${p.id}`;

  return (
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        className={`animate-bumper-sweep relative w-full border-y-[6px] border-[#090D16] bg-gradient-to-r ${p.bandGrad} py-4 sm:py-6`}
        style={{ filter: `drop-shadow(0 14px 34px ${p.glowRgba})` }}
      >
        {/* Inner high-contrast comic accent rails */}
        <div
          className="pointer-events-none absolute inset-x-0 top-1.5 h-[3px]"
          style={{ backgroundColor: p.accentStripe }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-1.5 h-[3px]"
          style={{ backgroundColor: p.accentStripe }}
          aria-hidden="true"
        />

        {/* SVG Halftone & Speed Chevrons + Heavy Inked Title */}
        <svg viewBox="0 0 1200 132" className="mx-auto block h-auto w-[min(98vw,1080px)] overflow-visible" role="img" aria-label={p.label}>
          <defs>
            <linearGradient id={textGradId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={p.textTop} />
              <stop offset="62%" stopColor={p.textTop} />
              <stop offset="100%" stopColor={p.textBottom} />
            </linearGradient>
            <pattern id={dotId} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
              <circle cx="4" cy="4" r="2.2" fill="#090D16" fillOpacity="0.34" />
            </pattern>
          </defs>

          <rect x="0" y="6" width="1200" height="120" fill={`url(#${dotId})`} />

          {/* Left kinetic speed chevrons */}
          <g fill={p.accentStripe} fillOpacity="0.88" stroke="#090D16" strokeWidth="3">
            <polygon points="24,66 78,24 108,24 54,66 108,108 78,108" />
            <polygon points="88,66 128,34 148,34 108,66 148,98 128,98" fillOpacity="0.55" />
          </g>

          {/* Right kinetic speed chevrons */}
          <g fill={p.accentStripe} fillOpacity="0.88" stroke="#090D16" strokeWidth="3">
            <polygon points="1176,66 1122,24 1092,24 1146,66 1092,108 1122,108" />
            <polygon points="1112,66 1072,34 1052,34 1092,66 1052,98 1072,98" fillOpacity="0.55" />
          </g>

          {/* Flanking comic starburst sparks */}
          <polygon
            points="178,34 185,54 205,61 185,68 178,88 171,68 151,61 171,54"
            fill={p.sparkColor}
            stroke="#090D16"
            strokeWidth="3.5"
          />
          <polygon
            points="1022,42 1029,62 1049,69 1029,76 1022,96 1015,76 995,69 1015,62"
            fill={p.sparkColor}
            stroke="#090D16"
            strokeWidth="3.5"
          />

          {/* Bold Ace Attorney ink-stroked banner text */}
          <g transform="translate(600 69) skewX(-9)">
            <text
              x="7"
              y="7"
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="74"
              letterSpacing="4"
              fill="#090D16"
              stroke="#090D16"
              strokeWidth="18"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {p.label}
            </text>
            <text
              x="0"
              y="0"
              textAnchor="middle"
              dominantBaseline="central"
              fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
              fontWeight="900"
              fontSize="74"
              letterSpacing="4"
              fill={`url(#${textGradId})`}
              stroke="#090D16"
              strokeWidth="13"
              strokeLinejoin="round"
              paintOrder="stroke"
            >
              {p.label}
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

interface VerdictTheme {
  id: string;
  kicker: string;
  tileTop: string;
  tileMid: string;
  tileBot: string;
  tileRim: string;
  textBottom: string;
  sparkPrimary: string;
  sparkSecondary: string;
  slashBgClass: string;
  railColor: string;
  chevronColor: string;
  backdropGradient: string;
  speedlineOpacity: string;
  glowRgba: string;
  showCrackLines: boolean;
}

function getVerdictTheme(
  type: 'GUILTY' | 'NOT_GUILTY',
  outcome: 'victory' | 'defeat'
): VerdictTheme {
  if (type === 'GUILTY' && outcome === 'victory') {
    return {
      id: 'g-win',
      kicker: 'FINAL VERDICT',
      tileTop: '#F87171',
      tileMid: '#DC2626',
      tileBot: '#7F1D1D',
      tileRim: '#FDE047',
      textBottom: '#FDE68A',
      sparkPrimary: '#FDE047',
      sparkSecondary: '#FFFFFF',
      slashBgClass: 'from-[#2A060B]/95 via-[#7F1219]/95 to-[#2A060B]/95',
      railColor: '#FDE047',
      chevronColor: '#FBBF24',
      backdropGradient:
        'radial-gradient(circle at 50% 50%, rgba(153, 27, 27, 0.42) 0%, rgba(10, 12, 24, 0.84) 70%, rgba(4, 6, 14, 0.94) 100%)',
      speedlineOpacity: 'opacity-70',
      glowRgba: 'rgba(239, 68, 68, 0.72)',
      showCrackLines: false,
    };
  }
  if (type === 'NOT_GUILTY' && outcome === 'victory') {
    return {
      id: 'ng-win',
      kicker: 'FINAL VERDICT',
      tileTop: '#38BDF8',
      tileMid: '#1D4ED8',
      tileBot: '#10246B',
      tileRim: '#FEF08A',
      textBottom: '#BAE6FD',
      sparkPrimary: '#FEF08A',
      sparkSecondary: '#7DD3FC',
      slashBgClass: 'from-[#071636]/95 via-[#13428C]/95 to-[#071636]/95',
      railColor: '#FEF08A',
      chevronColor: '#7DD3FC',
      backdropGradient:
        'radial-gradient(circle at 50% 50%, rgba(29, 78, 216, 0.44) 0%, rgba(8, 15, 34, 0.84) 70%, rgba(4, 8, 18, 0.94) 100%)',
      speedlineOpacity: 'opacity-70',
      glowRgba: 'rgba(56, 189, 248, 0.72)',
      showCrackLines: false,
    };
  }
  if (type === 'GUILTY' && outcome === 'defeat') {
    return {
      id: 'g-loss',
      kicker: 'BOARD RULING',
      tileTop: '#DC2626',
      tileMid: '#7F1D1D',
      tileBot: '#2C070B',
      tileRim: '#FCA5A5',
      textBottom: '#FECACA',
      sparkPrimary: '#F87171',
      sparkSecondary: '#FCA5A5',
      slashBgClass: 'from-[#160508]/97 via-[#450A0A]/96 to-[#160508]/97',
      railColor: '#F87171',
      chevronColor: '#DC2626',
      backdropGradient:
        'radial-gradient(circle at 50% 50%, rgba(69, 10, 10, 0.5) 0%, rgba(7, 9, 16, 0.92) 64%, rgba(2, 4, 9, 0.97) 100%)',
      speedlineOpacity: 'opacity-35',
      glowRgba: 'rgba(185, 28, 28, 0.65)',
      showCrackLines: true,
    };
  }
  // NOT_GUILTY + defeat (dismissed inquiry)
  return {
    id: 'ng-loss',
    kicker: 'BOARD RULING',
    tileTop: '#64748B',
    tileMid: '#1E3A5F',
    tileBot: '#0B172A',
    tileRim: '#CBD5E1',
    textBottom: '#CBD5E1',
    sparkPrimary: '#94A3B8',
    sparkSecondary: '#E2E8F0',
    slashBgClass: 'from-[#070D19]/97 via-[#172A46]/96 to-[#070D19]/97',
    railColor: '#94A3B8',
    chevronColor: '#64748B',
    backdropGradient:
      'radial-gradient(circle at 50% 50%, rgba(30, 58, 95, 0.42) 0%, rgba(7, 10, 20, 0.92) 64%, rgba(2, 5, 12, 0.97) 100%)',
    speedlineOpacity: 'opacity-30',
    glowRgba: 'rgba(100, 116, 139, 0.55)',
    showCrackLines: true,
  };
}

function AnimeGavelStrike({
  impacted,
  sparkPrimary,
  sparkSecondary,
}: {
  impacted: boolean;
  sparkPrimary: string;
  sparkSecondary: string;
}) {
  return (
    <div className="pointer-events-none relative flex h-60 w-64 items-center justify-center sm:h-72 sm:w-80">
      {/* Impact shockwave rings + angular anime sparks at 175ms strike */}
      {impacted && (
        <svg
          viewBox="0 0 360 360"
          className="animate-verdict-ring pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <circle cx="180" cy="212" r="92" fill="none" stroke={sparkPrimary} strokeWidth="9" />
          <circle cx="180" cy="212" r="118" fill="none" stroke="#090D16" strokeWidth="5" strokeDasharray="24 14" />
          <g stroke="#090D16" strokeWidth="3.5" strokeLinejoin="miter">
            <polygon points="180,34 196,104 164,104" fill={sparkPrimary} />
            <polygon points="318,128 248,166 238,136" fill={sparkSecondary} />
            <polygon points="334,254 258,236 268,208" fill={sparkPrimary} />
            <polygon points="28,248 104,234 94,204" fill={sparkSecondary} />
            <polygon points="44,124 114,164 124,134" fill={sparkPrimary} />
          </g>
        </svg>
      )}

      {/* Mahogany sounding block */}
      <svg
        viewBox="0 0 320 260"
        className="animate-verdict-block absolute inset-0 h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Hard ink drop silhouette */}
        <polygon points="62,202 258,202 272,232 48,232" transform="translate(6 7)" fill="#090D16" />
        {/* Sounding block base */}
        <polygon
          points="62,202 258,202 272,232 48,232"
          fill="#78350F"
          stroke="#090D16"
          strokeWidth="8"
          strokeLinejoin="miter"
        />
        {/* Block bevel highlight */}
        <polygon points="74,184 246,184 258,202 62,202" fill="#B45309" stroke="#090D16" strokeWidth="7" strokeLinejoin="miter" />
        <line x1="88" y1="192" x2="232" y2="192" stroke="#FDE68A" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.85" />
      </svg>

      {/* Swinging ink-outlined anime gavel */}
      <svg
        viewBox="0 0 320 260"
        className="animate-verdict-gavel absolute inset-0 h-full w-full overflow-visible"
        style={{ transformOrigin: '252px 176px' }}
        aria-hidden="true"
      >
        {/* Motion trail arc */}
        <path
          d="M 142,24 C 218,32 258,76 266,136"
          fill="none"
          stroke={sparkPrimary}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="16 10"
          strokeOpacity="0.85"
        />
        {/* Wooden handle */}
        <g transform="rotate(-14 176 154)">
          <rect
            x="166"
            y="142"
            width="136"
            height="24"
            rx="10"
            fill="#92400E"
            stroke="#090D16"
            strokeWidth="8"
          />
          <line x1="184" y1="150" x2="286" y2="150" stroke="#FDE68A" strokeWidth="3" strokeOpacity="0.7" />
        </g>
        {/* Gavel mallet head */}
        <g transform="translate(132 134) rotate(-14)">
          <rect x="-46" y="-42" width="92" height="84" rx="10" fill="#B45309" stroke="#090D16" strokeWidth="8.5" />
          {/* Gold brass end caps */}
          <rect x="-54" y="-36" width="18" height="72" rx="5" fill="#FDE047" stroke="#090D16" strokeWidth="6.5" />
          <rect x="36" y="-36" width="18" height="72" rx="5" fill="#FDE047" stroke="#090D16" strokeWidth="6.5" />
          {/* Specular wood highlight */}
          <rect x="-24" y="-28" width="48" height="12" rx="4" fill="#FEF08A" fillOpacity="0.65" />
        </g>
      </svg>
    </div>
  );
}

function ComicVerdictTile({
  text,
  theme,
  visible,
  tileIndex,
  compact = false,
}: {
  text: string;
  theme: VerdictTheme;
  visible: boolean;
  tileIndex: number;
  compact?: boolean;
}) {
  const isWordSlab = text.length > 1;
  const gradId = `verdict-tile-${theme.id}-${tileIndex}`;
  const txtGradId = `verdict-txt-${theme.id}-${tileIndex}`;
  const dotId = `verdict-dot-${theme.id}-${tileIndex}`;

  const sizeClass = isWordSlab
    ? 'h-[3.55rem] w-[7.2rem] sm:h-[5.4rem] sm:w-[10.8rem] md:h-[6.3rem] md:w-[12.4rem]'
    : compact
      ? 'h-[3.55rem] w-[2.85rem] sm:h-[5.4rem] sm:w-[4.25rem] md:h-[6.3rem] md:w-[4.9rem]'
      : 'h-[4.2rem] w-[3.35rem] sm:h-[6.3rem] sm:w-[4.95rem] md:h-[7.2rem] md:w-[5.6rem]';

  return (
    <span className={`relative inline-flex items-center justify-center ${sizeClass}`}>
      {/* Impact starburst behind each newly slammed slab or letter */}
      {visible && (
        <svg
          viewBox={isWordSlab ? '0 0 240 120' : '0 0 120 120'}
          className="animate-verdict-impact pointer-events-none absolute -inset-3.5 sm:-inset-5 h-[calc(100%+1.75rem)] w-[calc(100%+1.75rem)] overflow-visible"
          aria-hidden="true"
        >
          <polygon
            points={
              isWordSlab
                ? '120,2 142,32 194,10 174,44 236,36 196,64 234,92 176,84 190,118 140,92 118,118 96,92 48,118 64,84 6,90 44,62 4,34 66,44 48,10 98,32'
                : '60,2 72,38 108,18 84,52 118,68 80,76 98,112 64,86 44,118 44,80 6,86 36,58 10,24 46,42'
            }
            fill={theme.sparkPrimary}
            stroke="#090D16"
            strokeWidth="3.5"
          />
        </svg>
      )}

      {/* Skewed Chamfered Manga Stamp Slab */}
      <svg
        viewBox={isWordSlab ? '0 0 218 112' : '0 0 92 112'}
        className={`relative h-full w-full overflow-visible ${visible ? 'animate-verdict-letter opacity-100' : 'opacity-0'}`}
        aria-hidden={!visible}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={theme.tileTop} />
            <stop offset="54%" stopColor={theme.tileMid} />
            <stop offset="100%" stopColor={theme.tileBot} />
          </linearGradient>
          <linearGradient id={txtGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="64%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor={theme.textBottom} />
          </linearGradient>
          <pattern id={dotId} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
            <circle cx="3" cy="3" r="1.8" fill="#090D16" fillOpacity="0.34" />
          </pattern>
        </defs>

        {/* Hard manga ink offset silhouette */}
        <polygon
          points={isWordSlab ? '12,10 214,6 208,104 6,108' : '12,10 88,6 82,104 6,108'}
          transform="translate(6 7)"
          fill="#090D16"
        />

        {/* Chamfered slanted comic slab */}
        <polygon
          points={isWordSlab ? '12,10 214,6 208,104 6,108' : '12,10 88,6 82,104 6,108'}
          fill={`url(#${gradId})`}
          stroke="#090D16"
          strokeWidth="6.8"
          strokeLinejoin="miter"
        />

        {/* Ben-Day halftone shading */}
        <polygon
          points={isWordSlab ? '15,13 210,10 205,100 10,104' : '15,13 84,10 79,100 10,104'}
          fill={`url(#${dotId})`}
        />

        {/* Top bevel gleam */}
        <polygon
          points={isWordSlab ? '16,14 209,11 207,28 14,31' : '16,14 83,11 81,28 14,31'}
          fill="#FFFFFF"
          fillOpacity="0.16"
        />

        {/* Crisp inner comic rim */}
        <polygon
          points={isWordSlab ? '16,15 208,12 203,98 11,102' : '16,15 82,12 77,98 11,102'}
          fill="none"
          stroke={theme.tileRim}
          strokeWidth="3"
          strokeOpacity="0.94"
        />

        {/* Hairline manga fracture cracks on defeat verdicts */}
        {theme.showCrackLines && isWordSlab && (
          <>
            <path
              d="M 18,22 L 34,34 L 26,46 L 39,55"
              fill="none"
              stroke="#090D16"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 198,84 L 182,72 L 190,60"
              fill="none"
              stroke="#090D16"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}
        {theme.showCrackLines && !isWordSlab && tileIndex % 2 === 0 && (
          <path
            d="M 15,20 L 29,31 L 22,42 L 33,50"
            fill="none"
            stroke="#090D16"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {theme.showCrackLines && !isWordSlab && tileIndex % 2 === 1 && (
          <path
            d="M 79,82 L 66,72 L 72,62"
            fill="none"
            stroke="#090D16"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Heavy inked display word or letter */}
        <g transform={isWordSlab ? 'translate(109 59) skewX(-7)' : 'translate(47 59) skewX(-7)'}>
          <text
            x="4"
            y="5"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize={isWordSlab ? '66' : '68'}
            letterSpacing={isWordSlab ? '3' : undefined}
            fill="#090D16"
            stroke="#090D16"
            strokeWidth="13"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {text}
          </text>
          <text
            x="0"
            y="0"
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily="'Bricolage Grotesque', 'Impact', 'Arial Black', sans-serif"
            fontWeight="900"
            fontSize={isWordSlab ? '66' : '68'}
            letterSpacing={isWordSlab ? '3' : undefined}
            fill={`url(#${txtGradId})`}
            stroke="#090D16"
            strokeWidth="9.5"
            strokeLinejoin="round"
            paintOrder="stroke"
          >
            {text}
          </text>
        </g>
      </svg>
    </span>
  );
}

function AnimeVerdictStage({
  verdict,
}: {
  verdict: NonNullable<VerdictStampType>;
}) {
  const theme = getVerdictTheme(verdict.type, verdict.outcome);
  const isVictory = verdict.outcome === 'victory';
  const isNotGuilty = verdict.type === 'NOT_GUILTY';
  const tokenGroups = isNotGuilty
    ? [['NOT'], ['G', 'U', 'I', 'L', 'T', 'Y']]
    : [['G', 'U', 'I', 'L', 'T', 'Y']];
  const flatTokens = tokenGroups.flat();

  const [phase, setPhase] = useState<'gavel' | 'slash' | 'stamping' | 'finale'>('gavel');
  const [gavelImpacted, setGavelImpacted] = useState(false);
  const [localFlash, setLocalFlash] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);
  const [joltNonce, setJoltNonce] = useState(0);

  useEffect(() => {
    setPhase('gavel');
    setGavelImpacted(false);
    setLocalFlash(false);
    setRevealedCount(0);
    setJoltNonce(0);

    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    // Beat 1: Gavel strike impact at 175ms
    schedule(() => {
      setGavelImpacted(true);
      setLocalFlash(true);
      setJoltNonce((n) => n + 1);
      audioEngine.playGavel();
    }, 175);

    schedule(() => {
      setLocalFlash(false);
    }, 315);

    // Beat 2: Full-screen diagonal speedline slash opens at 350ms
    schedule(() => {
      setPhase('slash');
      audioEngine.playVerdictSlash(!isVictory);
    }, 350);

    // Beat 3: Stamp slams
    // - NOT GUILTY: Wide "NOT" slab at 490ms -> 330ms dramatic pause -> rapid 140ms "G" "U" "I" "L" "T" "Y" cascade
    // - GUILTY: 6 letters at 162ms intervals starting at 490ms
    const letterStartMs = 490;
    const notPauseMs = 330;
    const guiltyCascadeStepMs = 140;
    const soloGuiltyStepMs = 162;

    const tokenTimesMs = isNotGuilty
      ? flatTokens.map((_, idx) =>
          idx === 0 ? letterStartMs : letterStartMs + notPauseMs + (idx - 1) * guiltyCascadeStepMs
        )
      : flatTokens.map((_, idx) => letterStartMs + idx * soloGuiltyStepMs);

    for (let i = 0; i < flatTokens.length; i += 1) {
      const idx = i;
      const isHeavyWord = flatTokens[idx].length > 1;
      schedule(() => {
        setPhase('stamping');
        setRevealedCount(idx + 1);
        setJoltNonce((n) => n + 1);
        audioEngine.playVerdictLetterSlam(idx, isHeavyWord);
      }, tokenTimesMs[idx]);
    }

    // Beat 4: Finale shockwave lock-in (synced with App.tsx finaleDelayMs: 1820ms NOT GUILTY / 1610ms GUILTY)
    const lastTokenMs = tokenTimesMs[tokenTimesMs.length - 1] ?? letterStartMs;
    const finaleMs = isNotGuilty ? 1815 : lastTokenMs + 140 + 162;
    schedule(() => {
      setPhase('finale');
      setJoltNonce((n) => n + 1);
      setLocalFlash(true);
      if (!isVictory) {
        audioEngine.playVerdictDefeatChord();
      }
    }, finaleMs);

    schedule(() => {
      setLocalFlash(false);
    }, finaleMs + 220);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
    // flatTokens is strictly derived from verdict.type
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [verdict.type, verdict.outcome]);

  let runningIndex = 0;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center overflow-hidden"
      style={{ background: theme.backdropGradient }}
      role="status"
      aria-live="assertive"
      aria-label={isNotGuilty ? 'Not Guilty' : 'Guilty'}
    >
      {/* Radial manga speedlines tearing open after gavel strike */}
      {phase !== 'gavel' && (
        <div
          className={`speedlines-bg animate-speedlines pointer-events-none absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax] ${theme.speedlineOpacity}`}
          aria-hidden="true"
        />
      )}

      {/* Stage container with synced micro-jolt on gavel, each letter slam, and finale */}
      <div
        key={joltNonce}
        className={`relative flex w-full items-center justify-center ${joltNonce > 0 ? 'animate-verdict-jolt' : ''}`}
      >
        {/* Beat 1: Stylized Anime Gavel Strike */}
        {phase === 'gavel' && (
          <AnimeGavelStrike
            impacted={gavelImpacted}
            sparkPrimary={theme.sparkPrimary}
            sparkSecondary={theme.sparkSecondary}
          />
        )}

        {/* Beat 2–4: Full-Bleed Diagonal Slash Band + Skewed Manga Letter Slams */}
        {phase !== 'gavel' && (
          <div className="relative flex w-full items-center justify-center py-8 sm:py-10">
            {/* Victory Finale Radiant Multi-Ray Starburst */}
            {phase === 'finale' && isVictory && (
              <svg
                viewBox="0 0 1100 520"
                className="animate-verdict-starburst pointer-events-none absolute w-[min(115vw,1060px)] h-auto overflow-visible"
                aria-hidden="true"
              >
                <g stroke="#090D16" strokeWidth="4" strokeLinejoin="miter">
                  <polygon points="550,6 588,162 512,162" fill={theme.sparkPrimary} />
                  <polygon points="870,30 760,180 714,142" fill={theme.sparkSecondary} />
                  <polygon points="1076,178 906,238 892,192" fill={theme.sparkPrimary} />
                  <polygon points="1062,368 894,316 916,274" fill={theme.sparkSecondary} />
                  <polygon points="846,496 742,356 790,330" fill={theme.sparkPrimary} />
                  <polygon points="548,514 584,360 510,360" fill={theme.sparkSecondary} />
                  <polygon points="242,494 352,354 304,328" fill={theme.sparkPrimary} />
                  <polygon points="28,358 198,314 180,270" fill={theme.sparkSecondary} />
                  <polygon points="36,162 204,224 184,268" fill={theme.sparkPrimary} />
                  <polygon points="250,28 358,176 312,208" fill={theme.sparkSecondary} />
                </g>
              </svg>
            )}

            {/* Defeat Finale Heavy Fracture Shock Ring & Ink Crack Veins */}
            {phase === 'finale' && !isVictory && (
              <svg
                viewBox="0 0 1100 460"
                className="animate-verdict-fracture pointer-events-none absolute w-[min(108vw,1020px)] h-auto overflow-visible"
                aria-hidden="true"
              >
                <ellipse
                  cx="550"
                  cy="230"
                  rx="430"
                  ry="165"
                  fill="none"
                  stroke={theme.railColor}
                  strokeWidth="6"
                  strokeDasharray="36 18"
                  strokeOpacity="0.65"
                />
                <g fill="none" stroke="#090D16" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M 180,92 L 246,144 L 222,188 L 268,214" />
                  <path d="M 920,104 L 856,154 L 882,194 L 832,226" />
                  <path d="M 272,390 L 328,334 L 308,298" />
                  <path d="M 822,388 L 764,332 L 788,296" />
                </g>
                <g fill="none" stroke={theme.railColor} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.75">
                  <path d="M 180,92 L 246,144 L 222,188 L 268,214" />
                  <path d="M 920,104 L 856,154 L 882,194 L 832,226" />
                  <path d="M 272,390 L 328,334 L 308,298" />
                  <path d="M 822,388 L 764,332 L 788,296" />
                </g>
              </svg>
            )}

            {/* Full-Bleed Diagonal Manga Slash Band */}
            <div
              className={`animate-verdict-slash relative w-[114vw] -mx-[7vw] overflow-hidden border-y-[6px] border-[#090D16] bg-gradient-to-r ${theme.slashBgClass} py-6 sm:py-9`}
              style={{
                filter: `drop-shadow(0 18px 42px ${theme.glowRgba})`,
              }}
            >
              {/* High-contrast inner accent rails */}
              <div
                className="pointer-events-none absolute inset-x-0 top-2 h-[3px]"
                style={{ backgroundColor: theme.railColor }}
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-2 h-[3px]"
                style={{ backgroundColor: theme.railColor }}
                aria-hidden="true"
              />

              {/* Background halftone + side speed chevrons inside slash band */}
              <svg
                viewBox="0 0 1400 220"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <defs>
                  <pattern id={`v-dots-${theme.id}`} width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
                    <circle cx="4" cy="4" r="2.2" fill="#090D16" fillOpacity="0.34" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width="1400" height="220" fill={`url(#v-dots-${theme.id})`} />
                <g fill={theme.chevronColor} fillOpacity="0.45" stroke="#090D16" strokeWidth="3">
                  <polygon points="36,110 108,34 146,34 74,110 146,186 108,186" />
                  <polygon points="116,110 166,56 192,56 142,110 192,164 166,164" fillOpacity="0.32" />
                  <polygon points="1364,110 1292,34 1254,34 1326,110 1254,186 1292,186" />
                  <polygon points="1284,110 1234,56 1208,56 1258,110 1208,164 1234,164" fillOpacity="0.32" />
                </g>
              </svg>

              {/* Victory Finale Metallic Sheen Sweep */}
              {phase === 'finale' && isVictory && (
                <div
                  className="animate-verdict-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                  aria-hidden="true"
                />
              )}

              {/* Clean unboxed top rail kicker + Letter Stamp Grid */}
              <div className="relative z-10 mx-auto flex max-w-[96vw] flex-col items-center justify-center px-4">
                <p
                  className="mb-2.5 sm:mb-3.5 font-mono text-[11px] sm:text-xs font-extrabold tracking-[0.34em] drop-shadow-[2px_2px_0_#090D16]"
                  style={{ color: theme.railColor }}
                >
                  {theme.kicker}
                </p>

                <div
                  className={`flex items-center justify-center ${
                    isNotGuilty
                      ? 'flex-col gap-2 sm:flex-row sm:gap-6 md:gap-8'
                      : 'flex-row gap-1.5 sm:gap-2.5'
                  }`}
                >
                  {tokenGroups.map((group, gIdx) => (
                    <div key={gIdx} className="flex items-center justify-center gap-1 sm:gap-2">
                      {group.map((token, tIdx) => {
                        const globalIdx = runningIndex;
                        runningIndex += 1;
                        return (
                          <ComicVerdictTile
                            key={`${gIdx}-${tIdx}`}
                            text={token}
                            theme={theme}
                            visible={globalIdx < revealedCount}
                            tileIndex={globalIdx}
                            compact={isNotGuilty}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Victory Finale 4-point comic gleam stars */}
            {phase === 'finale' && isVictory && (
              <>
                <svg
                  viewBox="0 0 64 64"
                  className="animate-verdict-gleam pointer-events-none absolute left-[8%] top-2 h-11 w-11 sm:left-[14%] sm:h-14 sm:w-14"
                  aria-hidden="true"
                >
                  <polygon
                    points="32,2 39,25 62,32 39,39 32,62 25,39 2,32 25,25"
                    fill="#FFFFFF"
                    stroke="#090D16"
                    strokeWidth="3.5"
                  />
                </svg>
                <svg
                  viewBox="0 0 64 64"
                  className="animate-verdict-gleam pointer-events-none absolute bottom-2 right-[8%] h-10 w-10 sm:right-[14%] sm:h-14 sm:w-14"
                  style={{ animationDelay: '90ms' }}
                  aria-hidden="true"
                >
                  <polygon
                    points="32,2 39,25 62,32 39,39 32,62 25,39 2,32 25,25"
                    fill={theme.sparkPrimary}
                    stroke="#090D16"
                    strokeWidth="3.5"
                  />
                </svg>
              </>
            )}
          </div>
        )}
      </div>

      {/* Crisp single-frame white impact flash synced to gavel strike & finale lock-in */}
      {localFlash && (
        <div
          className="animate-flash-burst pointer-events-none absolute inset-0 bg-white"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export function CourtroomFxOverlay({
  activeShout,
  shoutNonce = 0,
  flashActive,
  speedLinesActive,
  cutInSpeaker,
  spotlightEvidenceTitle,
  verdictStamp = null,
  confettiActive = false,
}: CourtroomFxOverlayProps) {
  const isStarburstShout =
    activeShout === 'OBJECTION' || activeShout === 'HOLD_IT' || activeShout === 'TAKE_THAT';
  const isRibbonShout = activeShout === 'EVIDENCE_UPDATED' || activeShout === 'TESTIMONY_UPDATED';
  const isBumperShout = activeShout === 'WITNESS_TESTIMONY' || activeShout === 'CROSS_EXAMINATION';
  const isPrimaryShout = isStarburstShout || isBumperShout;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Radial Anime Speed-Lines */}
      {speedLinesActive && (
        <div
          className="speedlines-bg animate-speedlines absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax] opacity-65"
          aria-hidden="true"
        />
      )}

      {/* Celebratory Victory Confetti Layer */}
      {confettiActive && (
        <div className="absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
          {CONFETTI_PIECES.map((piece) => (
            <span
              key={piece.id}
              className="animate-confetti-piece absolute top-0 rounded-[2px] shadow-sm"
              style={{
                left: `${piece.leftPercent}%`,
                width: `${piece.widthPx}px`,
                height: `${piece.heightPx}px`,
                backgroundColor: piece.color,
                animationDelay: `${piece.delayMs}ms`,
                animationDuration: `${piece.durationMs}ms`,
                marginLeft: `${piece.driftPx}px`,
              }}
            />
          ))}
        </div>
      )}

      {/* Secondary banners suppressed during primary shouts */}
      {!isPrimaryShout && cutInSpeaker && (
        <div className="animate-cutin-slide absolute inset-x-0 top-1/3 flex h-28 sm:h-36 items-center justify-center border-y-[5px] border-[#090D16] bg-gradient-to-r from-blue-950 via-blue-800 to-indigo-950 shadow-[0_0_48px_rgba(37,99,235,0.9)]">
          <div className="pointer-events-none absolute inset-x-0 top-1 h-[3px] bg-amber-300" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-0 bottom-1 h-[3px] bg-amber-300" aria-hidden="true" />
          <div className="flex items-center gap-4 sm:gap-6 px-4 sm:px-8">
            <div className="h-24 w-24 sm:h-32 sm:w-32 shrink-0 overflow-hidden rounded border-2 border-amber-300/90 shadow-[4px_4px_0_#090D16]">
              <CharacterPortrait speakerId={cutInSpeaker} mood="confident" size="cutin" />
            </div>
            <div>
              <p className="font-display text-xl sm:text-3xl font-extrabold italic tracking-tight text-white drop-shadow-[3px_3px_0_#090D16]">
                {CHARACTERS[cutInSpeaker].name}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Spotlight Presented Evidence Whoosh */}
      {!isPrimaryShout && spotlightEvidenceTitle && (
        <div className="animate-evidence-pop absolute right-3 sm:right-8 top-16 sm:top-24 max-w-[260px] sm:max-w-xs rounded-md border-[3px] border-[#090D16] bg-slate-950/95 px-3.5 py-2.5 sm:px-4 sm:py-3 ring-2 ring-amber-400 shadow-[6px_6px_0_#090D16,0_0_32px_rgba(245,158,11,0.45)]">
          <p className="font-mono text-[10px] sm:text-[11px] font-bold tracking-wider text-amber-400">
            EVIDENCE UPDATED
          </p>
          <p className="mt-0.5 font-display text-xs sm:text-sm font-bold text-white">
            {spotlightEvidenceTitle}
          </p>
        </div>
      )}

      {/* Japanese-Comic Courtroom Shouts, Bumpers & Diagonal Slash Update Ribbons */}
      {isBumperShout && activeShout && (
        <ComicBumperBanner key={`${activeShout}-${shoutNonce}`} shout={activeShout} />
      )}

      {isStarburstShout && activeShout && (
        <div className="absolute inset-0 flex items-center justify-center px-3">
          <ComicShoutBubble key={`${activeShout}-${shoutNonce}`} shout={activeShout} />
        </div>
      )}

      {isRibbonShout && activeShout && (
        <div className="absolute inset-0 flex items-center justify-center px-3 pb-24 sm:pb-28">
          <ComicRibbonStamp key={`${activeShout}-${shoutNonce}`} shout={activeShout} />
        </div>
      )}

      {/* Full-Screen Anime GUILTY / NOT GUILTY Verdict Stage */}
      {verdictStamp && <AnimeVerdictStage verdict={verdictStamp} />}

      {/* Crisp Impact White Flash Frame */}
      {flashActive && (
        <div className="animate-flash-burst absolute inset-0 bg-white" aria-hidden="true" />
      )}
    </div>
  );
}
