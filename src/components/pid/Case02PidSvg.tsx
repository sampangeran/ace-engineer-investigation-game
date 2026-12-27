import type { PidSchematicProps } from './Case01PidSvg';

export function Case02PidSvg({
  components,
  showFlow,
  showTelemetry,
  isSelectedComp,
  nodeStroke,
  onSelect,
}: PidSchematicProps) {
  return (
    <>
      {/* CASE 02 UNIT T-410 PIPING NETWORK */}
      {/* Upstream Dry Feed from Desalter D-100 into Column T-410 */}
      <path
        d="M 48 228 L 285 228"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      <text x="58" y="216" fontSize="9.5" fill="#7DD3FC" fontFamily="monospace">
        DESALTER D-100 (&lt;15 ppm H₂O) →
      </text>

      {/* Overhead Relief Line: T-410 -> FL-410 */}
      <path
        d="M 335 76 L 335 56 L 170 56 L 170 76"
        fill="none"
        stroke="#F43F5E"
        strokeWidth="3.5"
        strokeDasharray="6 4"
      />

      {/* Overhead Vapor Line: T-410 -> E-411 -> D-410 -> Reflux Return */}
      <path
        d="M 365 76 L 365 62 L 545 62 M 635 62 L 745 62 L 745 108"
        fill="none"
        stroke="#06B6D4"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      <path
        d="M 745 204 L 745 224 L 405 224 L 405 140 L 385 140"
        fill="none"
        stroke="#0EA5E9"
        strokeWidth="2.8"
        className={showFlow ? 'animate-flow-dash' : ''}
      />

      {/* Bottoms Circulation Loop: T-410 Bottom -> E-410B -> Return via TI-410B */}
      <path
        d="M 350 356 L 350 380 L 560 380 L 560 350"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      <path
        d="M 520 296 L 455 296 L 455 280 L 385 280"
        fill="none"
        stroke="#FB7185"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />

      {/* Turnaround Sump Bypass Jumper: Turnaround Manifold -> V-412 -> E-410B Sump */}
      <path
        d="M 835 352 L 775 352 M 715 352 L 660 352 L 660 336"
        fill="none"
        stroke="#64748B"
        strokeWidth="3"
        strokeDasharray="6 4"
      />
      <text x="770" y="388" textAnchor="middle" fontSize="9.5" fill="#94A3B8" fontFamily="monospace">
        TURNAROUND TIE-IN
      </text>

      {/* 1. FL-410 Flare Header (components[6]) */}
      <g onClick={() => onSelect(components[6])} className="cursor-pointer">
        <rect x="92" y="70" width="156" height="94" fill="transparent" />
        {isSelectedComp(components[6]) && (
          <rect
            x="104"
            y="76"
            width="132"
            height="76"
            rx="12"
            fill="rgba(251,191,36,0.14)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <rect
          x="112"
          y="84"
          width="116"
          height="60"
          rx="10"
          fill="#190E18"
          stroke={nodeStroke(components[6])}
          strokeWidth={isSelectedComp(components[6]) ? '4' : '3'}
        />
        <text x="170" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="monospace">
          FL-410
        </text>
        <text x="170" y="130" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">
          PSV-410 · Flare
        </text>
        {showTelemetry && (
          <text x="170" y="162" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            Relief Flare Header
          </text>
        )}
      </g>

      {/* 2. T-410 Column (components[0]) */}
      <g onClick={() => onSelect(components[0])} className="cursor-pointer">
        <rect x="280" y="70" width="120" height="296" fill="transparent" />
        {isSelectedComp(components[0]) && (
          <rect
            x="286"
            y="74"
            width="108"
            height="288"
            rx="36"
            fill="rgba(251,191,36,0.12)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <rect
          x="296"
          y="82"
          width="88"
          height="274"
          rx="34"
          fill="#0B192C"
          stroke={nodeStroke(components[0])}
          strokeWidth={isSelectedComp(components[0]) ? '4' : '3.5'}
        />
        {[135, 170, 205, 240, 275, 310].map((ty) => (
          <line
            key={ty}
            x1={ty % 70 === 0 ? 306 : 322}
            y1={ty}
            x2={ty % 70 === 0 ? 358 : 374}
            y2={ty}
            stroke="#334155"
            strokeWidth="2"
          />
        ))}
        <text x="340" y="192" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="bold" fontFamily="monospace">
          T-410
        </text>
        <text x="340" y="210" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
          32-Tray Tower
        </text>
      </g>

      {/* 3. E-411 Overhead Condenser (components[4]) */}
      <g onClick={() => onSelect(components[4])} className="cursor-pointer">
        <circle cx="590" cy="62" r="46" fill="transparent" />
        {isSelectedComp(components[4]) && (
          <circle
            cx="590"
            cy="62"
            r="38"
            fill="rgba(251,191,36,0.14)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <circle
          cx="590"
          cy="62"
          r="30"
          fill="#0B192C"
          stroke={nodeStroke(components[4])}
          strokeWidth={isSelectedComp(components[4]) ? '4' : '3'}
        />
        <path d="M 566 62 L 580 50 L 598 74 L 614 62" fill="none" stroke="#38BDF8" strokeWidth="2.5" />
        <text x="590" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="bold" fontFamily="monospace">
          E-411
        </text>
        {showTelemetry && (
          <text x="590" y="122" textAnchor="middle" fill="#FCD34D" fontSize="9" fontFamily="monospace">
            Overhead Condenser
          </text>
        )}
      </g>

      {/* 4. D-410 Reflux Drum (components[5]) */}
      <g onClick={() => onSelect(components[5])} className="cursor-pointer">
        <rect x="690" y="102" width="110" height="114" fill="transparent" />
        {isSelectedComp(components[5]) && (
          <rect
            x="696"
            y="106"
            width="98"
            height="100"
            rx="18"
            fill="rgba(251,191,36,0.12)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <rect
          x="704"
          y="114"
          width="82"
          height="84"
          rx="16"
          fill="#0B192C"
          stroke={nodeStroke(components[5])}
          strokeWidth={isSelectedComp(components[5]) ? '4' : '3'}
        />
        <text x="745" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="monospace">
          D-410
        </text>
        <text x="745" y="170" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
          Reflux Drum
        </text>
        {showTelemetry && (
          <text x="745" y="214" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
            Overhead Accumulator
          </text>
        )}
      </g>

      {/* 5. TI-410B Thermowell (components[2]) */}
      <g onClick={() => onSelect(components[2])} className="cursor-pointer">
        <circle cx="465" cy="296" r="38" fill="transparent" />
        {isSelectedComp(components[2]) && (
          <circle
            cx="465"
            cy="296"
            r="32"
            fill="rgba(251,191,36,0.16)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <circle
          cx="465"
          cy="296"
          r="23"
          fill="#190E18"
          stroke={nodeStroke(components[2])}
          strokeWidth={isSelectedComp(components[2]) ? '4' : '3'}
        />
        <text x="465" y="294" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="bold" fontFamily="monospace">
          TI
        </text>
        <text x="465" y="306" textAnchor="middle" fill="#FDA4AF" fontSize="9" fontWeight="bold" fontFamily="monospace">
          410B
        </text>
        {showTelemetry && (
          <text x="465" y="262" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            TI-410B: 172.0 °C
          </text>
        )}
      </g>

      {/* 6. E-410B Kettle Reboiler (components[1]) */}
      <g onClick={() => onSelect(components[1])} className="cursor-pointer">
        <rect x="514" y="274" width="164" height="90" fill="transparent" />
        {isSelectedComp(components[1]) && (
          <rect
            x="518"
            y="278"
            width="156"
            height="82"
            rx="22"
            fill="rgba(251,191,36,0.14)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <rect
          x="526"
          y="286"
          width="140"
          height="66"
          rx="18"
          fill="#190E18"
          stroke={nodeStroke(components[1])}
          strokeWidth={isSelectedComp(components[1]) ? '4.2' : '3.5'}
        />
        <text x="596" y="316" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="bold" fontFamily="monospace">
          E-410B
        </text>
        <text x="596" y="334" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">
          VP-1 Kettle Reboiler
        </text>
        {showTelemetry && (
          <text x="596" y="370" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
            265°C VP-1 · 172°C Shell
          </text>
        )}
      </g>

      {/* 7. V-412 Bay 4 Bypass Valve (components[3]) */}
      <g onClick={() => onSelect(components[3])} className="cursor-pointer">
        <rect x="708" y="314" width="76" height="82" fill="transparent" />
        {isSelectedComp(components[3]) && (
          <rect
            x="712"
            y="322"
            width="68"
            height="56"
            rx="10"
            fill="rgba(251,191,36,0.16)"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeDasharray="6 4"
            filter="url(#amberGlow)"
          />
        )}
        <polygon
          points="722,338 746,352 722,366"
          fill="#190E18"
          stroke={nodeStroke(components[3])}
          strokeWidth="3"
        />
        <polygon
          points="770,338 746,352 770,366"
          fill="#190E18"
          stroke={nodeStroke(components[3])}
          strokeWidth="3"
        />
        <line x1="746" y1="352" x2="746" y2="328" stroke={nodeStroke(components[3])} strokeWidth="2.5" />
        <line x1="734" y1="328" x2="758" y2="328" stroke={nodeStroke(components[3])} strokeWidth="3" />
        <text x="746" y="318" textAnchor="middle" fill="#FFFFFF" fontSize="11.5" fontWeight="bold" fontFamily="monospace">
          V-412
        </text>
      </g>
    </>
  );
}
