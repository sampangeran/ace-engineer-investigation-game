import type { PidSchematicProps } from './Case01PidSvg';

export function Case04PidSvg({
  components,
  showFlow,
  isSelectedComp,
  nodeStroke,
  onSelect,
}: PidSchematicProps) {
  return (
    <>
      {/* CASE 04 POLYMERIZATION TRAIN CSTR-9 PIPING NETWORK */}
      {/* Monomer feed line: D-901 -> CSTR-9 */}
      <path
        d="M 178 210 L 420 210"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      {/* Seal flush loop: Seal Supply -> FV-904 -> CSTR-9 Shaft Seal */}
      <path
        d="M 190 325 L 285 325 M 365 325 L 440 325 L 440 278"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3.2"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      {/* Overhead relief line: CSTR-9 -> PRV-909 -> Vent */}
      <path
        d="M 480 142 L 480 105 M 480 55 L 480 32 L 660 32"
        fill="none"
        stroke="#F43F5E"
        strokeWidth="3.5"
        strokeDasharray="6 4"
      />
      {/* Emergency Quench Line: Quench Header -> QV-912 -> CSTR-9 Lower Bay */}
      <path
        d="M 810 315 L 725 315 M 645 315 L 540 315 L 540 278"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      <text x="295" y="196" textAnchor="middle" fontSize="9.5" fill="#7DD3FC" fontFamily="monospace">
        STYRENE FEED (PRE-SPIKED @ 09:20 PM)
      </text>
      <text x="685" y="360" textAnchor="middle" fontSize="9.5" fill="#67E8F9" fontFamily="monospace">
        EMERGENCY SHORT-STOP QUENCH (11:57 PM)
      </text>

      {/* D-901 Feed Drum (components[0]) */}
      <g onClick={() => onSelect(components[0])} className="cursor-pointer">
        {isSelectedComp(components[0]) && (
          <rect x="86" y="138" width="98" height="148" rx="22" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <rect x="94" y="146" width="82" height="132" rx="18" fill="#0B192C" stroke={nodeStroke(components[0])} strokeWidth={isSelectedComp(components[0]) ? '4' : '3'} />
        <text x="135" y="206" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="monospace">D-901</text>
        <text x="135" y="226" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">Feed Drum</text>
      </g>

      {/* FV-904 Barrier Seal Flush Valve (components[1]) */}
      <g onClick={() => onSelect(components[1])} className="cursor-pointer">
        {isSelectedComp(components[1]) && (
          <rect x="278" y="294" width="94" height="62" rx="10" fill="rgba(251,191,36,0.18)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <polygon points="288,306 325,325 288,344" fill="#2A0F1A" stroke={nodeStroke(components[1])} strokeWidth="3" />
        <polygon points="362,306 325,325 362,344" fill="#2A0F1A" stroke={nodeStroke(components[1])} strokeWidth="3" />
        <text x="325" y="288" textAnchor="middle" fill="#FCD34D" fontSize="12" fontWeight="bold" fontFamily="monospace">FV-904</text>
      </g>

      {/* CSTR-9 Polymerization Reactor (components[2]) */}
      <g onClick={() => onSelect(components[2])} className="cursor-pointer">
        {isSelectedComp(components[2]) && (
          <rect x="412" y="134" width="136" height="156" rx="28" fill="rgba(251,191,36,0.14)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <rect x="422" y="142" width="116" height="140" rx="24" fill="#190E18" stroke={nodeStroke(components[2])} strokeWidth={isSelectedComp(components[2]) ? '4' : '3.5'} />
        <line x1="480" y1="154" x2="480" y2="250" stroke="#94A3B8" strokeWidth="2.5" />
        <line x1="454" y1="250" x2="506" y2="250" stroke="#94A3B8" strokeWidth="3.5" />
        <text x="480" y="206" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="bold" fontFamily="monospace">CSTR-9</text>
        <text x="480" y="224" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">Seal Limit 110 psi</text>
      </g>

      {/* PRV-909 Overhead Relief Valve (components[3]) */}
      <g onClick={() => onSelect(components[3])} className="cursor-pointer">
        {isSelectedComp(components[3]) && (
          <rect x="430" y="48" width="100" height="62" rx="10" fill="rgba(251,191,36,0.18)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <rect x="438" y="56" width="84" height="46" rx="8" fill="#2A0F1A" stroke={nodeStroke(components[3])} strokeWidth={isSelectedComp(components[3]) ? '4' : '3'} />
        <text x="480" y="77" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="monospace">PRV-909</text>
        <text x="480" y="93" textAnchor="middle" fill="#FCD34D" fontSize="8.5" fontFamily="monospace">118.4 psi SHIM</text>
      </g>

      {/* QV-912 Manual Emergency Quench Valve (components[4]) */}
      <g onClick={() => onSelect(components[4])} className="cursor-pointer">
        {isSelectedComp(components[4]) && (
          <rect x="638" y="284" width="94" height="62" rx="10" fill="rgba(251,191,36,0.18)" stroke="#FBBF24" strokeWidth="3" strokeDasharray="6 4" filter="url(#amberGlow)" />
        )}
        <polygon points="648,296 685,315 648,334" fill="#0B2239" stroke={nodeStroke(components[4])} strokeWidth="3" />
        <polygon points="722,296 685,315 722,334" fill="#0B2239" stroke={nodeStroke(components[4])} strokeWidth="3" />
        <text x="685" y="278" textAnchor="middle" fill="#67E8F9" fontSize="12" fontWeight="bold" fontFamily="monospace">QV-912</text>
      </g>
    </>
  );
}
