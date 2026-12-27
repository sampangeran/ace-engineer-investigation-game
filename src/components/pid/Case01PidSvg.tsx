import type { PidComponent } from '../../types/game';

export interface PidSchematicProps {
  components: PidComponent[];
  showFlow: boolean;
  showTelemetry: boolean;
  isSelectedComp: (comp: PidComponent) => boolean;
  nodeStroke: (comp: PidComponent) => string;
  onSelect: (comp: PidComponent) => void;
}

export function Case01PidSvg({
  components,
  showFlow,
  showTelemetry,
  isSelectedComp,
  nodeStroke,
  onSelect,
}: PidSchematicProps) {
  return (
    <>
      {/* PIPING NETWORK */}
      {/* Feed Line: T-101 -> P-201 -> R-204 */}
      <path
        d="M 105 225 L 105 235 L 220 235 M 270 235 L 340 235 L 340 140 L 455 140"
        fill="none"
        stroke="#38BDF8"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      {/* Emergency Relief Header: R-204 -> RD-204 -> C-301 */}
      <path
        d="M 500 135 L 500 112 L 605 112 M 675 112 L 785 112 L 785 135"
        fill="none"
        stroke="#F43F5E"
        strokeWidth="3.5"
        strokeDasharray="6 4"
      />
      {/* Cooling Water Supply Loop: CW In -> V-204B -> R-204 Jacket */}
      <path
        d="M 275 350 L 345 350 M 405 350 L 448 350 L 448 262"
        fill="none"
        stroke="#06B6D4"
        strokeWidth="3.5"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      {/* Manual Bypass Piping around Cooling Jacket via V-207 */}
      <path
        d="M 422 350 L 422 388 L 580 388 L 580 355 L 535 355 M 465 355 L 448 355"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="2.8"
        className={showFlow ? 'animate-flow-dash' : ''}
      />
      {/* Cooling Return from R-204 */}
      <path
        d="M 552 262 L 552 355 L 665 355"
        fill="none"
        stroke="#0EA5E9"
        strokeWidth="3"
      />
      <text x="275" y="338" fontSize="10" fill="#67E8F9" fontFamily="monospace">
        CW SUPPLY 12 °C
      </text>
      <text x="670" y="359" fontSize="10" fill="#67E8F9" fontFamily="monospace">
        CW RETURN →
      </text>

      {/* EQUIPMENT SYMBOLS WITH ENLARGED HIT ZONES & GLOWING SELECTION HALOS */}

      {/* 1. Feed Tank T-101 */}
      <g onClick={() => onSelect(components[0])} className="cursor-pointer">
        <rect x="50" y="88" width="110" height="148" fill="transparent" />
        {isSelectedComp(components[0]) && (
          <>
            <rect
              x="57"
              y="102"
              width="96"
              height="128"
              rx="18"
              fill="rgba(251,191,36,0.12)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="69" y="74" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="105" y="86" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <rect
          x="65"
          y="110"
          width="80"
          height="112"
          rx="14"
          fill="#0B192C"
          stroke={nodeStroke(components[0])}
          strokeWidth={isSelectedComp(components[0]) ? '4' : '3'}
        />
        <text x="105" y="160" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="monospace">
          T-101
        </text>
        <text x="105" y="178" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
          Feed Tank
        </text>
        {showTelemetry && (
          <text x="105" y="100" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            Benzyl Chloride
          </text>
        )}
      </g>

      {/* 2. Charge Pump P-201 */}
      <g onClick={() => onSelect(components[1])} className="cursor-pointer">
        <circle cx="245" cy="235" r="42" fill="transparent" />
        {isSelectedComp(components[1]) && (
          <>
            <circle
              cx="245"
              cy="235"
              r="34"
              fill="rgba(251,191,36,0.14)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="209" y="182" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="245" y="194" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <circle
          cx="245"
          cy="235"
          r="24"
          fill="#0B192C"
          stroke={nodeStroke(components[1])}
          strokeWidth={isSelectedComp(components[1]) ? '4' : '3'}
        />
        <polygon points="237,223 261,235 237,247" fill="#38BDF8" opacity="0.85" />
        <text x="245" y="276" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold" fontFamily="monospace">
          P-201
        </text>
        {showTelemetry && (
          <text x="245" y="290" textAnchor="middle" fill="#34D399" fontSize="9" fontFamily="monospace">
            142 L/min
          </text>
        )}
      </g>

      {/* 3. Cooling Control Valve V-204B */}
      <g onClick={() => onSelect(components[2])} className="cursor-pointer">
        <rect x="334" y="296" width="82" height="106" fill="transparent" />
        {isSelectedComp(components[2]) && (
          <>
            <rect
              x="338"
              y="302"
              width="74"
              height="68"
              rx="10"
              fill="rgba(251,191,36,0.15)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="339" y="279" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="375" y="291" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <polygon
          points="350,336 375,350 350,364"
          fill="#0B192C"
          stroke={nodeStroke(components[2])}
          strokeWidth={isSelectedComp(components[2]) ? '3.6' : '2.8'}
        />
        <polygon
          points="400,336 375,350 400,364"
          fill="#0B192C"
          stroke={nodeStroke(components[2])}
          strokeWidth={isSelectedComp(components[2]) ? '3.6' : '2.8'}
        />
        <line x1="375" y1="350" x2="375" y2="320" stroke={nodeStroke(components[2])} strokeWidth="2.5" />
        <path d="M 358 320 A 17 12 0 0 1 392 320 Z" fill="#0B192C" stroke={nodeStroke(components[2])} strokeWidth="2.5" />
        <text x="375" y="384" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="bold" fontFamily="monospace">
          V-204B
        </text>
        {showTelemetry && (
          <text x="375" y="398" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            CW Control Valve
          </text>
        )}
      </g>

      {/* 4. Batch Reactor R-204 */}
      <g onClick={() => onSelect(components[3])} className="cursor-pointer">
        <rect x="434" y="122" width="132" height="196" fill="transparent" />
        {isSelectedComp(components[3]) && (
          <>
            <rect
              x="437"
              y="127"
              width="126"
              height="156"
              rx="28"
              fill="rgba(251,191,36,0.12)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="464" y="104" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="500" y="116" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <rect
          x="444"
          y="168"
          width="112"
          height="112"
          rx="18"
          fill="none"
          stroke="#06B6D4"
          strokeWidth="2"
          strokeDasharray="4 3"
        />
        <rect
          x="455"
          y="135"
          width="90"
          height="140"
          rx="24"
          fill="#190E18"
          stroke={nodeStroke(components[3])}
          strokeWidth={isSelectedComp(components[3]) ? '4.2' : '3.5'}
        />
        <line x1="500" y1="145" x2="500" y2="245" stroke="#94A3B8" strokeWidth="2.5" />
        <line x1="482" y1="245" x2="518" y2="245" stroke="#94A3B8" strokeWidth="3.5" />
        <text x="500" y="198" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="bold" fontFamily="monospace">
          R-204
        </text>
        <text x="500" y="216" textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="monospace">
          Max 185 psi
        </text>
        {showTelemetry && (
          <g>
            <rect x="444" y="286" width="112" height="32" rx="4" fill="#450A0A" stroke="#F43F5E" />
            <text x="500" y="300" textAnchor="middle" fill="#FECDD3" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              TIC-204: 218.4 °C
            </text>
            <text x="500" y="313" textAnchor="middle" fill="#FCA5A5" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              PI-204: 295 psi
            </text>
          </g>
        )}
      </g>

      {/* 5. Manual Bypass Valve V-207 */}
      <g onClick={() => onSelect(components[4])} className="cursor-pointer">
        <rect x="458" y="324" width="84" height="102" fill="transparent" />
        {isSelectedComp(components[4]) && (
          <>
            <rect
              x="464"
              y="326"
              width="72"
              height="52"
              rx="10"
              fill="rgba(251,191,36,0.16)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="542" y="346" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="578" y="358" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <polygon
          points="476,343 500,355 476,367"
          fill="#0B192C"
          stroke={nodeStroke(components[4])}
          strokeWidth={isSelectedComp(components[4]) ? '3.6' : '2.8'}
        />
        <polygon
          points="524,343 500,355 524,367"
          fill="#0B192C"
          stroke={nodeStroke(components[4])}
          strokeWidth={isSelectedComp(components[4]) ? '3.6' : '2.8'}
        />
        <line x1="500" y1="355" x2="500" y2="335" stroke={nodeStroke(components[4])} strokeWidth="2.5" />
        <line x1="488" y1="335" x2="512" y2="335" stroke={nodeStroke(components[4])} strokeWidth="3" />
        <text x="500" y="408" textAnchor="middle" fill="#F8FAFC" fontSize="11.5" fontWeight="bold" fontFamily="monospace">
          V-207
        </text>
        {showTelemetry && (
          <text x="500" y="422" textAnchor="middle" fill="#94A3B8" fontSize="9" fontFamily="monospace">
            Manual Bypass
          </text>
        )}
      </g>

      {/* 6. Emergency Rupture Disc RD-204 */}
      <g onClick={() => onSelect(components[5])} className="cursor-pointer">
        <rect x="588" y="64" width="104" height="94" fill="transparent" />
        {isSelectedComp(components[5]) && (
          <>
            <rect
              x="596"
              y="82"
              width="88"
              height="60"
              rx="10"
              fill="rgba(251,191,36,0.16)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="604" y="48" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="640" y="60" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <rect
          x="605"
          y="90"
          width="70"
          height="44"
          rx="6"
          fill="#0B192C"
          stroke={nodeStroke(components[5])}
          strokeWidth={isSelectedComp(components[5]) ? '4' : '3'}
        />
        <line x1="636" y1="92" x2="636" y2="132" stroke="#38BDF8" strokeWidth="3" />
        <line x1="644" y1="92" x2="644" y2="132" stroke="#94A3B8" strokeWidth="2" strokeDasharray="3 2" />
        <text x="640" y="80" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="bold" fontFamily="monospace">
          RD-204
        </text>
        {showTelemetry && (
          <text x="640" y="150" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
            Relief Assembly
          </text>
        )}
      </g>

      {/* 7. Caustic Quench Scrubber C-301 */}
      <g onClick={() => onSelect(components[6])} className="cursor-pointer">
        <rect x="730" y="118" width="110" height="196" fill="transparent" />
        {isSelectedComp(components[6]) && (
          <>
            <rect
              x="737"
              y="127"
              width="96"
              height="171"
              rx="22"
              fill="rgba(251,191,36,0.12)"
              stroke="#FBBF24"
              strokeWidth="3"
              strokeDasharray="6 4"
              filter="url(#amberGlow)"
              className="animate-pulse"
            />
            <rect x="749" y="102" width="72" height="18" rx="4" fill="#F59E0B" />
            <text x="785" y="114" textAnchor="middle" fill="#0B1220" fontSize="9.5" fontWeight="bold" fontFamily="monospace">
              SELECTED
            </text>
          </>
        )}
        <rect
          x="745"
          y="135"
          width="80"
          height="155"
          rx="18"
          fill="#0B192C"
          stroke={nodeStroke(components[6])}
          strokeWidth={isSelectedComp(components[6]) ? '4' : '3'}
        />
        <line x1="755" y1="185" x2="815" y2="215" stroke="#334155" strokeWidth="1.5" />
        <line x1="815" y1="185" x2="755" y2="215" stroke="#334155" strokeWidth="1.5" />
        <text x="785" y="170" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="bold" fontFamily="monospace">
          C-301
        </text>
        <text x="785" y="246" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="monospace">
          NaOH Scrubber
        </text>
        {showTelemetry && (
          <text x="785" y="308" textAnchor="middle" fill="#34D399" fontSize="9.5" fontFamily="monospace">
            0.0 psi Vent Flow
          </text>
        )}
      </g>
    </>
  );
}
