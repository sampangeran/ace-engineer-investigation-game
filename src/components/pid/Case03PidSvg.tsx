import type { PidSchematicProps } from './Case01PidSvg';

export function Case03PidSvg({
  components,
  showFlow,
  isSelectedComp,
  nodeStroke,
  onSelect,
}: PidSchematicProps) {
  return (
    <>
      {/* CASE 03 SCRUBBER BLOCK G-300 PIPING NETWORK */}
      {/* Raw gas inlet -> A-301 -> D-302 -> T-305 -> FL-300 */}
      <path
        d="M 30 220 L 110 220 M 200 180 L 260 180 L 260 220 L 290 220 M 370 220 L 445 220 M 545 140 L 660 140 L 660 180 L 725 180"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      {/* Bypass Shortcut Line around T-305 via V-312 */}
      <path
        d="M 405 220 L 405 335 L 495 335 M 575 335 L 690 335 L 690 215 L 725 215"
        fill="none"
        stroke="#F43F5E"
        strokeWidth="3.2"
        strokeDasharray="6 4"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      <text x="535" y="378" textAnchor="middle" fontSize="9.5" fill="#FDA4AF" fontFamily="monospace">
        BYPASS SHORTCUT AROUND T-305
      </text>
      {/* Spray Pump loop on T-305 */}
      <path
        d="M 495 305 L 495 270 M 445 260 L 420 260 L 420 140 L 445 140"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2.8"
      />

      {/* A-301 Amine Absorber (components[0]) */}
      <g onClick={() => onSelect(components[0])} className="cursor-pointer">
        <rect x="106" y="100" width="98" height="205" fill="transparent" />
        {isSelectedComp(components[0]) && (
          <rect x="106" y="100" width="98" height="205" rx="30" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <rect x="112" y="108" width="86" height="190" rx="28" fill="#0B192C" stroke={nodeStroke(components[0])} strokeWidth={isSelectedComp(components[0]) ? '4' : '3'} />
        <text x="155" y="198" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="monospace">A-301</text>
        <text x="155" y="218" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">Amine Tower</text>
      </g>

      {/* D-302 Knock-Out Drum (components[1]) */}
      <g onClick={() => onSelect(components[1])} className="cursor-pointer">
        <circle cx="330" cy="220" r="46" fill="transparent" />
        {isSelectedComp(components[1]) && (
          <circle cx="330" cy="220" r="44" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <circle cx="330" cy="220" r="36" fill="#0B192C" stroke={nodeStroke(components[1])} strokeWidth={isSelectedComp(components[1]) ? '4' : '3'} />
        <text x="330" y="218" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="monospace">D-302</text>
        <text x="330" y="234" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">KO Drum</text>
      </g>

      {/* T-305 Caustic Polishing Scrubber (components[2]) */}
      <g onClick={() => onSelect(components[2])} className="cursor-pointer">
        <rect x="440" y="88" width="110" height="190" fill="transparent" />
        {isSelectedComp(components[2]) && (
          <rect x="440" y="88" width="110" height="190" rx="28" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <rect x="448" y="96" width="94" height="174" rx="24" fill="#171225" stroke={nodeStroke(components[2])} strokeWidth={isSelectedComp(components[2]) ? '4' : '3.5'} />
        <text x="495" y="176" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="monospace">T-305</text>
        <text x="495" y="196" textAnchor="middle" fill="#FDE68A" fontSize="9.5" fontFamily="monospace">Caustic Wash</text>
      </g>

      {/* V-312 Bypass Valve (components[3]) */}
      <g onClick={() => onSelect(components[3])} className="cursor-pointer">
        <rect x="488" y="302" width="94" height="62" fill="transparent" />
        {isSelectedComp(components[3]) && (
          <rect x="488" y="302" width="94" height="62" rx="10" fill="rgba(251,191,36,0.18)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <polygon points="498,314 535,335 498,356" fill="#2A0F1A" stroke={nodeStroke(components[3])} strokeWidth="3" />
        <polygon points="572,314 535,335 572,356" fill="#2A0F1A" stroke={nodeStroke(components[3])} strokeWidth="3" />
        <text x="535" y="300" textAnchor="middle" fill="#FDA4AF" fontSize="12" fontWeight="bold" fontFamily="monospace">V-312</text>
      </g>

      {/* P-305 Circulation Pump (components[4]) */}
      <g onClick={() => onSelect(components[4])} className="cursor-pointer">
        <circle cx="495" cy="292" r="24" fill="transparent" />
        <rect x="400" y="274" width="60" height="36" rx="8" fill="#1E1B12" stroke={nodeStroke(components[4])} strokeWidth={isSelectedComp(components[4]) ? '4' : '2.5'} />
        <text x="430" y="297" textAnchor="middle" fill="#FCD34D" fontSize="10.5" fontWeight="bold" fontFamily="monospace">P-305</text>
      </g>

      {/* GS-305 Stack Gas Sensor (components[5]) */}
      <g onClick={() => onSelect(components[5])} className="cursor-pointer">
        <rect x="615" y="80" width="90" height="46" rx="8" fill="#1A0F1F" stroke={nodeStroke(components[5])} strokeWidth={isSelectedComp(components[5]) ? '4' : '3'} />
        <text x="660" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="monospace">GS-305</text>
        <text x="660" y="118" textAnchor="middle" fill="#FDA4AF" fontSize="8.5" fontFamily="monospace">Gas Sensor</text>
      </g>

      {/* FL-300 Vent Stack (components[6]) */}
      <g onClick={() => onSelect(components[6])} className="cursor-pointer">
        {isSelectedComp(components[6]) && (
          <rect x="720" y="68" width="96" height="236" rx="14" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <rect x="728" y="76" width="80" height="220" rx="10" fill="#190E18" stroke={nodeStroke(components[6])} strokeWidth={isSelectedComp(components[6]) ? '4' : '3.5'} />
        <text x="768" y="176" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="monospace">FL-300</text>
        <text x="768" y="196" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">Vent Stack</text>
      </g>
    </>
  );
}
