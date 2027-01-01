import type {
  ChemicalAssay,
  ChemicalDiscrepancyItem,
  ChromatogramPeak,
  CrossExaminationChallenge,
  DialogueLine,
  DismissalVerdictResult,
  EvidenceItem,
  FtirBand,
  HardwareSpecimen,
  InvestigationZone,
  MsdsRecord,
  PhysicalEvidenceMatch,
  PidComponent,
  SavedProgress,
} from '../types/game';
import { ASSETS } from './assets';
import type { Case02EvidenceUpdateEvent } from './case02Data';

export type Case04EvidenceUpdateEvent =
  | Case02EvidenceUpdateEvent
  | { kind: 'workbench_hardware'; specimenName: string; defectLabel: string }
  | { kind: 'workbench_overlay' }
  | { kind: 'workbench_discrepancy'; parameter: string };

// ─────────────────────────────────────────────────────────────────────────────
// PROLOGUE (SPOILER-FREE)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_PROLOGUE: DialogueLine[] = [
  {
    id: 'c4-pro-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 06:40 AM\nApex Elastomers — Polymerization Wing, Reactor CSTR-9',
  },
  {
    id: 'c4-pro-2',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Right on schedule, "Ace."',
  },
  {
    id: 'c4-pro-2-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Though you might as well leave your sampling kit in the trunk—Apex Elastomers’ midnight seal excursion is already an open-and-shut file.',
  },
  {
    id: 'c4-pro-3',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    text: 'Arthur Sterling?! Three hearings across three plants, and you are already behind the hazard tape before sunrise?',
  },
  {
    id: 'c4-pro-3-b',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    text: 'Apex retained you fast.',
  },
  {
    id: 'c4-pro-4',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Open-and-shut?!',
  },
  {
    id: 'c4-pro-4-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'At 11:58 PM last night, Reactor CSTR-9’s shaft seal blew styrene monomer mist across the whole upper deck and sent two operators to the clinic for fume inhalation!',
  },
  {
    id: 'c4-pro-5',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Spare the melodrama, Ms. Patel.',
  },
  {
    id: 'c4-pro-5-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'For the gallery’s benefit: a CSTR—Continuous Stirred-Tank Reactor—simply blends raw monomer in a pressurized kettle, and its mechanical shaft seal uses a pressurized barrier flush to hold vapor inside around the spinning agitator.',
  },
  {
    id: 'c4-pro-5-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Flush valves fatigue under midnight load. Both operators were treated and released, and the vessel held.',
  },
  {
    id: 'c4-pro-6',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Save the textbook lecture, Sterling—I can still smell sweet, sharp unpolymerized styrene in the stairwell.',
  },
  {
    id: 'c4-pro-6-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'If someone had not pulled the emergency quench seconds before rupture, this entire Polymerization Wing would be steel confetti.',
  },
  {
    id: 'c4-pro-7',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Dumping short-stop inhibitor straight into a runaway kettle to kill the reaction in seconds—nobody hits an emergency quench over "routine wear"!',
  },
  {
    id: 'c4-pro-7-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Let us see what the steel and strip-charts actually say.',
  },
  {
    id: 'c4-pro-8',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'By all means, "Ace."',
  },
  {
    id: 'c4-pro-8-b',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'Because of the midnight quarantine, the Board only cleared the upper Polymer Deck and the Seal Shop before the nine o’clock session.',
  },
  {
    id: 'c4-pro-8-c',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'Bring what you can find—though I doubt two items will trouble my case.',
  },
  {
    id: 'c4-pro-10',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(Only the Polymer Deck and Seal Shop are open before this morning’s hearing.)',
  },
  {
    id: 'c4-pro-10-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(Let us inspect every detail carefully and talk to the engineers on duty.)',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// STAGED LAB WORKBENCH TUTORIAL INTRODUCTION DIALOGUES (MAYA BRIEFINGS)
// ─────────────────────────────────────────────────────────────────────────────

export const MAYA_WORKBENCH_PHYSICAL_INTRO_DIALOGUE: DialogueLine[] = [
  {
    id: 'c4-wb-phys-tut-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'chime',
    highlightTerms: ['mechanical sabotage'],
    text: 'Hold on, Alex—our standard chemical lab tools cannot prove mechanical sabotage on solid steel hardware!',
  },
  {
    id: 'c4-wb-phys-tut-1-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['GC-MS', 'FTIR', 'Bench Assays', 'Physical Hardware Bench'],
    text: 'GC-MS, FTIR, and Bench Assays only read fluid or vapor chemistry—so for damaged valves, springs, and gaskets, we use the Physical Hardware Bench!',
  },
  {
    id: 'c4-wb-phys-tut-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    highlightTerms: ['Visual Macro', 'Shear & Metallurgy', 'Caliper & Spec'],
    text: 'Rotate each 3D specimen directly on the bench and switch between three diagnostic lenses: Visual Macro, Shear & Metallurgy, and Caliper & Spec.',
  },
  {
    id: 'c4-wb-phys-tut-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Bingo!',
  },
  {
    id: 'c4-wb-phys-tut-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['Diagnostic Lens', 'glowing markers'],
    text: 'Orbit the 3D part under every Diagnostic Lens, tap any glowing markers to log physical defects, and we can project those exact measurements in court.',
  },
  {
    id: 'c4-wb-phys-tut-3-c',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Opening the Lab Workbench now!',
  },
];

export const MAYA_WORKBENCH_CHEMICAL_INTRO_DIALOGUE: DialogueLine[] = [
  {
    id: 'c4-wb-chem-tut-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'chime',
    highlightTerms: ['Chemical Discrepancy Bench'],
    text: 'Now that we have both the signed QA certificate and the styrene grab sample, we just unlocked the Chemical Discrepancy Bench!',
  },
  {
    id: 'c4-wb-chem-tut-1-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['GC-MS', 'forged QA certificate'],
    text: 'A standalone GC-MS run only shows raw numbers—to expose a forged QA certificate, we must overlay reported values directly against raw traces!',
  },
  {
    id: 'c4-wb-chem-tut-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'So the dashed amber curve plots what the plant’s paperwork claimed, while the solid cyan or crimson curve reveals what the lab actually measured.',
  },
  {
    id: 'c4-wb-chem-tut-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Exactly!',
  },
  {
    id: 'c4-wb-chem-tut-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['Run Report vs. Raw Overlay', 'Safety Spec', 'Flag Safety Violation'],
    text: 'Hit Run Report vs. Raw Overlay, compare every row to its Safety Spec, and tap Flag Safety Violation on each mismatch for cross-examination.',
  },
  {
    id: 'c4-wb-chem-tut-3-c',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Let me open it up!',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// STANDALONE LAB WORKBENCH DATA — PHYSICAL HARDWARE SPECIMENS
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_HARDWARE_SPECIMENS: HardwareSpecimen[] = [
  {
    id: 'c4_hw_fv904',
    evidenceId: 'c4_ev_flush_valve',
    tag: 'FV-904',
    title: 'Seal Flush Control Valve FV-904',
    subtitle: '316L Stainless Steel · Bronze Bonnet · Removed from CSTR-9 Barrier Loop',
    investigationPhase: 1,
    modelId: 'c4_flush_valve_3d',
    schematicKind: 'flush_valve_fv904',
    telemetrySpecs: [
      { label: 'Drive Stem Alignment', oem: '0.0° ± 1.0°', measured: '24.2° CW Twist', status: 'Anomaly' },
      { label: 'Seal Seat Clearance', oem: '4.20 mm', measured: '2.80 mm (-1.40 mm)', status: 'Anomaly' },
      { label: 'Wrench Torque Mark', oem: 'Handwheel Only', measured: '24-in Cheater Jaw', status: 'Anomaly' },
      { label: 'Bonnet Thread Integrity', oem: 'Clean Pitch', measured: 'Intact (No Fatigue)', status: 'Nominal' },
    ],
    defects: [
      {
        id: 'c4_def_fv_wrench',
        lens: 'macro',
        tagCode: 'FV-904 · JAW',
        xPercent: 50,
        yPercent: 21,
        label: '24-Inch Cheater Wrench Jaw Gouges',
        findingSummary:
          'Deep paired steel teeth marks bite directly across the bonnet hex flats—tool damage from a heavy bar wrench, never ordinary handwheel fatigue.',
        measuredValue: '2.6 mm jaw bite depth',
        oemSpec: 'Handwheel operation only',
        contradictionHook:
          'Proves Valve FV-904 was cranked shut with a heavy wrench rather than wearing down naturally.',
      },
      {
        id: 'c4_def_fv_twist',
        lens: 'metallurgy',
        tagCode: 'FV-904 · STEM',
        xPercent: 50,
        yPercent: 39,
        label: '24.2° Clockwise Torsional Stem Shear',
        findingSummary:
          'Metallurgical grain lines spiral sharply clockwise (closing direction) across the square stem neck—classic high-torque forced closure, with zero cyclic fatigue striations.',
        measuredValue: '24.2° CW plastic yield',
        oemSpec: '0.0° ± 1.0° straight',
        contradictionHook:
          'Refutes routine fatigue wear and proves deliberate mechanical throttling of CSTR-9’s barrier flush.',
      },
      {
        id: 'c4_def_fv_seal',
        lens: 'caliper',
        tagCode: 'FV-904 · SEAT',
        xPercent: 50,
        yPercent: 68,
        label: 'Crushed Lower Seal Collar (-1.40 mm)',
        findingSummary:
          'Caliper scan shows the lower flush collar was hammered 1.40 mm past its stop seat, choking flush flow down to 41 psi fourteen minutes before the 11:58 PM excursion.',
        measuredValue: '2.80 mm seat gap',
        oemSpec: '4.20 mm nominal seat',
        contradictionHook:
          'Links the jammed valve seat directly to the 11:44 PM barrier pressure drop on the strip-chart.',
      },
    ],
  },
  {
    id: 'c4_hw_prv909',
    evidenceId: 'c4_ev_prv_spring',
    tag: 'PRV-909',
    title: 'Relief Valve Spring Assembly PRV-909',
    subtitle: '17-7 PH Alloy Spring · Non-OEM Brass Insert · Overhead Manifold',
    investigationPhase: 2,
    modelId: 'c4_prv_spring_3d',
    schematicKind: 'relief_spring_prv909',
    telemetrySpecs: [
      { label: 'Nominal Relief Lift', oem: '90.0 psi ± 2 psi', measured: '118.4 psi', status: 'Anomaly' },
      { label: 'Lower Seat Stack Height', oem: '12.0 mm OEM', measured: '18.5 mm (+6.5 mm)', status: 'Anomaly' },
      { label: 'Spring Coil Wire Gauge', oem: '8.40 mm', measured: '8.39 mm', status: 'Nominal' },
      { label: 'Spacer Alloy', oem: 'None Permitted', measured: 'Non-OEM C360 Brass', status: 'Anomaly' },
    ],
    defects: [
      {
        id: 'c4_def_prv_shim',
        lens: 'metallurgy',
        tagCode: 'PRV-909 · SHIM',
        xPercent: 50,
        yPercent: 75,
        label: 'Unauthorized +6.5 mm Brass Preload Shim',
        findingSummary:
          'A hand-machined C360 brass ring sits compressed beneath the stainless spring seat. Fresh lathe burrs prove it was inserted recently to stiffen the relief valve.',
        measuredValue: '+6.5 mm non-OEM brass',
        oemSpec: 'Zero spacer permitted',
        contradictionHook:
          'Proves someone deliberately jammed PRV-909 so CSTR-9 would not vent safely at 90 psi.',
      },
      {
        id: 'c4_def_prv_setpoint',
        lens: 'caliper',
        tagCode: 'PRV-909 · LIFT',
        xPercent: 50,
        yPercent: 50,
        label: 'Over-Compressed Spring Lift (118.4 psi)',
        findingSummary:
          'Digital load-cell caliper verifies the added 6.5 mm stack raised cracking pressure from 90 psi to 118.4 psi—exceeding the mechanical shaft seal’s 110 psi blowout rating.',
        measuredValue: '118.4 psi lift threshold',
        oemSpec: '90.0 psi ± 2 psi',
        contradictionHook:
          'Explains why the shaft seal blew at 11:58 PM before the overhead relief valve ever opened.',
      },
    ],
  },
  {
    id: 'c4_hw_qv912',
    evidenceId: 'c4_ev_quench_gasket',
    tag: 'QV-912',
    title: 'Emergency Quench Gasket QV-912',
    subtitle: 'Spiral-Wound 304SS · Virgin PTFE · Lower Quench Bay',
    investigationPhase: 3,
    modelId: 'c4_quench_gasket_3d',
    schematicKind: 'quench_gasket_qv912',
    telemetrySpecs: [
      { label: 'Radial Shear Vector', oem: 'Static Compression', measured: 'Counter-Clockwise Open', status: 'Anomaly' },
      { label: 'Flange Stroke Travel', oem: '0° (Closed Standby)', measured: 'Full 90° Open Stop', status: 'Anomaly' },
      { label: 'Thermal Char Depth', oem: '0.0 mm', measured: '0.3 mm Flash Quench', status: 'Nominal' },
    ],
    defects: [
      {
        id: 'c4_def_qv_ccw',
        lens: 'metallurgy',
        tagCode: 'QV-912 · CCW',
        xPercent: 50,
        yPercent: 25,
        label: 'Fresh Counter-Clockwise Emergency Open Tear',
        findingSummary:
          'Micro-striations across the PTFE inner sealing ring sweep cleanly counter-clockwise—meaning the operator wrenched Emergency Quench Valve QV-912 wide OPEN at 11:57 PM.',
        measuredValue: 'CCW radial tear arc',
        oemSpec: 'Closed standby',
        contradictionHook:
          'Proves Leo Alvarez ran into the vapor plume to dump emergency short-stop inhibitor and save CSTR-9 from exploding.',
      },
      {
        id: 'c4_def_qv_stroke',
        lens: 'caliper',
        tagCode: 'QV-912 · 90°',
        xPercent: 50,
        yPercent: 50,
        label: 'Full 90° Emergency Quench Stroke Stop',
        findingSummary:
          'Seat compression imprints match a full 90-degree manual emergency throw, releasing cold quench brine sixty seconds before vessel rupture.',
        measuredValue: '90.0° full-open stop',
        oemSpec: '0.0° closed standby',
        contradictionHook:
          'Refutes any claim that Leo wanted the reactor to fail—he risked his life to stop it.',
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// STANDALONE LAB WORKBENCH DATA — CHEMICAL DISCREPANCY AUDIT
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_CHEMICAL_DISCREPANCIES: ChemicalDiscrepancyItem[] = [
  {
    id: 'c4_chem_tbc',
    parameter: 'TBC Polymerization Inhibitor',
    methodTag: 'GC-MS · RT 6.42 min',
    investigationPhase: 2,
    reportedValue: '15.0',
    measuredValue: '1.8',
    safetyLimit: '≥ 12.0 ppm',
    unit: 'ppm',
    retentionMin: 6.42,
    reportedPeakHeight: 74,
    measuredPeakHeight: 11,
    isViolation: true,
    violationTitle: 'Forged Inhibitor Certification (-88% Depleted)',
    forensicExplanation:
      'Official QA Certificate #P9-22 claims 15.0 ppm 4-tert-butylcatechol (TBC), yet the raw GC-MS peak is nearly vanished at 1.8 ppm—leaving styrene completely uninhibited against thermal runaway.',
    regulationRef: 'ASTM D2827 / 29 CFR 1910.119',
  },
  {
    id: 'c4_chem_peroxide',
    parameter: 'Cumene Hydroperoxide Initiator',
    methodTag: 'GC-MS · RT 9.85 min',
    investigationPhase: 2,
    reportedValue: '0',
    measuredValue: '640',
    safetyLimit: '0 ppm in Feed Drum',
    unit: 'ppm',
    retentionMin: 9.85,
    reportedPeakHeight: 2,
    measuredPeakHeight: 92,
    isViolation: true,
    violationTitle: 'Prohibited Radical Initiator Spike in Feed',
    forensicExplanation:
      'Free-radical peroxide initiator is strictly prohibited in monomer feed drum D-901. The raw chromatogram reveals a massive 640 ppm spike scrubbed completely from Dr. Lindqvist’s reprinted sheet.',
    regulationRef: 'Apex SOP-POLY-09 §4.2',
  },
  {
    id: 'c4_chem_dimer',
    parameter: 'Styrene Thermal Dimer Fraction',
    methodTag: 'HPLC · RT 12.10 min',
    investigationPhase: 2,
    reportedValue: '0.1',
    measuredValue: '4.6',
    safetyLimit: '< 0.5% wt',
    unit: '% wt',
    retentionMin: 12.1,
    reportedPeakHeight: 8,
    measuredPeakHeight: 58,
    isViolation: true,
    violationTitle: 'Active Pre-Curing Inside Feed Monomer',
    forensicExplanation:
      'Elevated dimer concentration confirms runaway polymerization had already begun inside the feed sample before CSTR-9 reached peak midnight temperature.',
    regulationRef: 'Apex QA Spec #P9-MON',
  },
  {
    id: 'c4_chem_feed_precharge',
    parameter: 'Feed-Drum D-901 Pre-Shift Peroxide Trace',
    methodTag: 'Archive · 09:20 PM',
    investigationPhase: 3,
    reportedValue: 'Omitted',
    measuredValue: '610',
    safetyLimit: '0 ppm Baseline',
    unit: 'ppm',
    retentionMin: 13.7,
    reportedPeakHeight: 2,
    measuredPeakHeight: 86,
    isViolation: true,
    violationTitle: 'Spiked Nearly Two Hours Before Leo’s Shift',
    forensicExplanation:
      'The archived pre-charge sample drawn from Drum D-901 at 09:20 PM—nearly two hours BEFORE Leo Alvarez clocked onto plant grounds—already contained 610 ppm cumene hydroperoxide. Leo could not have spiked the reactor chemistry.',
    regulationRef: 'Batch Custody Log #D901-0920',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LAB INSTRUMENT DATA PARITY (GC-MS, FTIR, BENCH ASSAYS, MSDS, P&ID)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_GCMS_PEAKS: ChromatogramPeak[] = [
  {
    id: 'c4_pk_styrene',
    retentionTimeMin: 4.15,
    widthMin: 0.45,
    measuredConc: 86.2,
    specConc: 98.5,
    unit: '% wt',
    compoundName: 'Styrene Monomer',
    formula: 'C₈H₈',
    isAnomalous: false,
    linkedMsdsId: 'c4_msds_styrene',
    forensicNote:
      'Unreacted monomer dropped from 98.5% to 86.2% wt—converted into 4.6% soluble thermal dimer and ~9.1% non-volatile polystyrene gel retained in the liner.',
    mzFragments: [
      { mz: 104, relIntensity: 100, label: 'M⁺', isDiagnostic: true },
      { mz: 78, relIntensity: 48, label: 'C₆H₆⁺' },
      { mz: 51, relIntensity: 26 },
    ],
  },
  {
    id: 'c4_pk_tbc',
    retentionTimeMin: 6.42,
    widthMin: 0.4,
    measuredConc: 1.8,
    specConc: 15.0,
    unit: 'ppm',
    compoundName: 'TBC Polymerization Inhibitor',
    formula: 'C₁₀H₁₄O₂',
    isAnomalous: true,
    anomalyDirection: 'depleted',
    linkedMsdsId: 'c4_msds_tbc',
    forensicNote: '4-tert-Butylcatechol dropped to 1.8 ppm despite QA Certificate #P9-22 claiming 15.0 ppm.',
    mzFragments: [
      { mz: 166, relIntensity: 62, label: 'M⁺', isDiagnostic: true },
      { mz: 151, relIntensity: 100, label: '[M-CH₃]⁺', isDiagnostic: true },
      { mz: 123, relIntensity: 41 },
    ],
  },
  {
    id: 'c4_pk_peroxide',
    retentionTimeMin: 9.85,
    widthMin: 0.48,
    measuredConc: 640.0,
    specConc: 0.0,
    unit: 'ppm',
    compoundName: 'Cumene Hydroperoxide Initiator',
    formula: 'C₉H₁₂O₂',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'c4_msds_peroxide',
    forensicNote: 'Prohibited radical initiator (640 ppm) completely scrubbed from Dr. Lindqvist’s reprinted QA report.',
    mzFragments: [
      { mz: 152, relIntensity: 36, label: 'M⁺' },
      { mz: 134, relIntensity: 84, label: '[M-H₂O]⁺', isDiagnostic: true },
      { mz: 119, relIntensity: 100, label: 'C₉H₁₁⁺', isDiagnostic: true },
    ],
  },
  {
    id: 'c4_pk_dimer',
    retentionTimeMin: 12.1,
    widthMin: 0.55,
    measuredConc: 4.6,
    specConc: 0.1,
    unit: '% wt',
    compoundName: 'Styrene Thermal Dimer',
    formula: 'C₁₆H₁₆',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'c4_msds_styrene',
    forensicNote: 'Soluble oligomeric dimer (4.6% wt) accompanying non-volatile polystyrene gel—proving polymerization began in the feed drum.',
    mzFragments: [
      { mz: 208, relIntensity: 54, label: 'Dimer M⁺', isDiagnostic: true },
      { mz: 104, relIntensity: 100, label: 'Monomer⁺' },
      { mz: 91, relIntensity: 64 },
    ],
  },
];

export const CASE_04_FTIR_BANDS: FtirBand[] = [
  {
    id: 'c4_ftir_vinyl',
    wavenumberCm1: 1630,
    widthCm1: 42,
    sampleTransmittance: 38,
    refTransmittance: 36,
    functionalGroup: 'C=C Vinyl Stretch',
    assignment: 'Styrene Monomer Backbone',
    isAnomalous: false,
    forensicNote: 'Normal unpolymerized styrene monomer backbone band.',
  },
  {
    id: 'c4_ftir_oo',
    wavenumberCm1: 882,
    widthCm1: 38,
    sampleTransmittance: 22,
    refTransmittance: 94,
    functionalGroup: 'O–O Peroxide Stretch',
    assignment: 'Cumene Hydroperoxide Initiator',
    isAnomalous: true,
    forensicNote: 'Deep abnormal peroxide band completely absent from clean styrene monomer.',
  },
  {
    id: 'c4_ftir_oh',
    wavenumberCm1: 3420,
    widthCm1: 110,
    sampleTransmittance: 28,
    refTransmittance: 92,
    functionalGroup: 'Broad –OOH Hydroxyl Band',
    assignment: 'Active Organic Hydroperoxide',
    isAnomalous: true,
    forensicNote: 'Confirms active free-radical hydroperoxide contamination inside Batch #P9-2209.',
  },
];

export const CASE_04_BENCH_ASSAYS: ChemicalAssay[] = [
  {
    id: 'c4_assay_tbc',
    name: 'Colorimetric TBC Inhibitor Spot Test',
    methodTag: 'ASTM D4590 · NaOH/MeOH',
    sampleMeasured: '1.8',
    specLimit: '≥ 12.0',
    unit: 'ppm TBC',
    idleColor: '#fef3c7',
    reactedColor: '#fde68a',
    controlColor: '#059669',
    visualDescription: 'Clean stabilized monomer turns emerald-amber; Batch #P9-2209 barely tints pale straw.',
    contradictionSummary: 'Inhibitor is nearly exhausted—monomer was completely unprotected.',
  },
  {
    id: 'c4_assay_peroxide',
    name: 'Potassium Iodide Peroxide Titration',
    methodTag: 'ASTM E298 · KI/Starch',
    sampleMeasured: '640',
    specLimit: '0',
    unit: 'ppm Peroxide',
    idleColor: '#f8fafc',
    reactedColor: '#4c1d95',
    controlColor: '#f1f5f9',
    visualDescription: 'Instant dark violet-black flash upon adding acidified KI—massive active peroxide spike.',
    contradictionSummary: 'Proves unauthorized organic peroxide injection into the styrene monomer.',
  },
  {
    id: 'c4_assay_gel',
    name: 'Cold Methanol Polymer Precipitation',
    methodTag: 'ASTM D2121 · 5:1 MeOH',
    sampleMeasured: '9.1',
    specLimit: '< 0.5',
    unit: '% wt Polymer',
    idleColor: '#fef9c3',
    reactedColor: '#e2e8f0',
    controlColor: '#f8fafc',
    visualDescription: 'Thick white rubbery polystyrene curds (9.1% wt high-MW polymer) precipitate immediately in cold methanol.',
    contradictionSummary: 'Matches the missing non-volatile polymer balance on GC-MS—monomer was already curing inside Feed Drum D-901.',
  },
];

export const CASE_04_MSDS_RECORDS: MsdsRecord[] = [
  {
    id: 'c4_msds_styrene',
    chemicalName: 'Styrene Monomer (Stabilized)',
    formula: 'C₈H₈',
    casNumber: '100-42-5',
    nfpa: { health: 2, flammability: 3, instability: 2 },
    flashPointC: '31 °C',
    thermalDecompositionC: '> 65 °C uninhibited',
    incompatibilities: ['Organic Peroxides (Cumene Hydroperoxide)', 'Strong Acids', 'Metal Salts'],
    criticalClause: 'Minimum 12 ppm TBC · Zero Peroxide in Feed Storage',
    section10Summary:
      'Requires ≥ 12 ppm 4-tert-butylcatechol (TBC) inhibitor at all times. Depletion below 5 ppm triggers violent exothermic self-polymerization.',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
  {
    id: 'c4_msds_peroxide',
    chemicalName: 'Cumene Hydroperoxide (80%)',
    formula: 'C₉H₁₂O₂',
    casNumber: '80-15-9',
    nfpa: { health: 3, flammability: 2, instability: 4, special: 'OX' },
    flashPointC: '79 °C',
    thermalDecompositionC: 'SADT 75 °C',
    incompatibilities: ['Uninhibited Styrene', 'Reducing Agents', 'Brass / Copper Dust'],
    criticalClause: '0 ppm Permitted in Monomer Feed Drum D-901',
    section10Summary:
      'Potent free-radical polymerization initiator. Never meter into bulk monomer storage drums; only inject via closed loop downstream of seal flush checks.',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
  {
    id: 'c4_msds_tbc',
    chemicalName: '4-tert-Butylcatechol (TBC)',
    formula: 'C₁₀H₁₄O₂',
    casNumber: '98-29-3',
    nfpa: { health: 3, flammability: 1, instability: 0 },
    flashPointC: '151 °C',
    thermalDecompositionC: '> 285 °C',
    incompatibilities: ['Strong Oxidizers', 'Organic Peroxides'],
    criticalClause: 'Target 15 ppm · Mandatory Hold Below 12 ppm',
    section10Summary:
      'Scavenges free radicals to keep styrene liquid during storage and transfer. Consumed rapidly whenever organic peroxides contaminate the feed drum.',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
];

export const CASE_04_PID_COMPONENTS: PidComponent[] = [
  {
    id: 'D-901',
    tag: 'D-901',
    name: 'Styrene Monomer Feed Drum',
    type: 'vessel',
    designSpec: '15 ppm TBC · 0 ppm Peroxide · 22 °C',
    incidentReading: '1.8 ppm TBC · 640 ppm Peroxide',
    statusLabel: 'Critical',
    telemetryNotes: 'Archived 09:20 PM pre-shift sample already measured 610 ppm Cumene Hydroperoxide.',
    failureMechanism: 'Pre-shift peroxide contamination depleted TBC stabilizer and initiated feed polymerization.',
    x: 14,
    y: 45,
  },
  {
    id: 'FV-904',
    tag: 'FV-904',
    name: 'Barrier Seal Flush Control Valve',
    type: 'valve',
    designSpec: 'Open · 88 psi Clean Flush Flow',
    incidentReading: 'Forced Shut w/ Cheater Bar · 41 psi @ 11:44 PM',
    statusLabel: 'Tampered',
    telemetryNotes: 'Drive stem twisted 24.2° CW; lower seat collar crushed -1.40 mm.',
    failureMechanism: 'Forced mechanical closure starved CSTR-9’s shaft seal barrier fluid 14 min before the 11:58 PM excursion.',
    x: 36,
    y: 68,
  },
  {
    id: 'CSTR-9',
    tag: 'CSTR-9',
    name: 'Continuous Stirred-Tank Reactor',
    type: 'reactor',
    designSpec: '68 °C · 75 psi · Shaft Seal ≤ 110 psi',
    incidentReading: '146 °C · 114 psi · Seal Excursion @ 11:58 PM',
    statusLabel: 'Critical',
    telemetryNotes: 'Exothermic polymerization surged pressure past shaft seal limit while PRV-909 remained jammed.',
    failureMechanism: 'Mechanical shaft seal failed at 114 psi, venting styrene mist until QV-912 halted the runaway.',
    x: 54,
    y: 46,
  },
  {
    id: 'PRV-909',
    tag: 'PRV-909',
    name: 'Overhead Pressure Relief Valve',
    type: 'relief',
    designSpec: 'Lift Setpoint 90.0 psi ± 2 psi',
    incidentReading: 'Shimmed w/ +6.5 mm Brass Ring · 118.4 psi Lift',
    statusLabel: 'Tampered',
    telemetryNotes: 'Unauthorized non-OEM brass spacer raised cracking pressure above shaft seal failure rating.',
    failureMechanism: 'Blocked safe 90 psi overhead relief, forcing pressure into the mechanical shaft seal.',
    x: 54,
    y: 18,
  },
  {
    id: 'QV-912',
    tag: 'QV-912',
    name: 'Manual Emergency Quench Valve',
    type: 'valve',
    designSpec: 'Closed Standby (0°)',
    incidentReading: 'Wrenched Full 90° CCW Open @ 11:57 PM',
    statusLabel: 'Faulted',
    telemetryNotes: 'Fresh counter-clockwise PTFE radial shear marks prove full emergency throw at 11:57 PM.',
    failureMechanism: 'Manual emergency short-stop dump saved CSTR-9 from catastrophic vessel detonation.',
    x: 78,
    y: 66,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// EVIDENCE ITEMS (PHASE 1 HAS EXACTLY 2 EXHIBITS! ALL 12 THUMBNAILS UNIQUE!)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_EVIDENCE_ITEMS: EvidenceItem[] = [
  // ── PHASE 1 (EXACTLY 2 EXHIBITS BEFORE HEARING 1!) ─────────────────────────
  {
    id: 'c4_ev_flush_valve',
    shortTitle: 'Flush Valve FV-904',
    title: 'Damaged Seal Flush Valve FV-904',
    category: 'Broken Plant Equipment',
    summary:
      'Removed from CSTR-9’s shaft seal barrier loop after the midnight excursion. Apex claims routine valve wear caused the seal starvation.',
    upgradedSummary:
      'Drive stem is twisted 24.2° clockwise from a 24-inch cheater bar, and the lower seal collar is crushed -1.40 mm—proving FV-904 was forced shut deliberately, not worn down by routine use.',
    linkedTool: 'workbench',
    thumbnailUrl: ASSETS.propC4FlushValve,
    investigationPhase: 1,
  },
  {
    id: 'c4_ev_shift_strip',
    shortTitle: 'Flush Strip-Chart',
    title: 'CSTR-9 Barrier Seal Flush Strip-Chart',
    category: 'Plant Logs & Sensor Data',
    summary:
      'Continuous paper chart recording CSTR-9 mechanical seal barrier pressure from 11:00 PM to 12:10 AM on September 22, 2024.',
    upgradedSummary:
      'Front chart shows barrier flush pressure plunging from 88 to 41 psi at 11:44 PM—fourteen minutes before the 11:58 PM excursion. Reverse backup tape confirms manual stem stop at 11:44 PM and Emergency Quench QV-912 opening at 11:57 PM.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC4ShiftStrip,
    inspectionModel: 'c4_shift_strip',
    inspectionClues: [
      {
        id: 'c4_clue_strip_drop',
        face: 'front',
        label: '11:44 PM Flush Pressure Collapse',
        shortBadge: '11:44 PM Drop',
        xPercent: 52,
        yPercent: 56,
        findingText:
          'Barrier flush pressure collapsed sharply from 88.2 psi to 41.0 psi at 11:44 PM—fourteen full minutes before the 11:58 PM seal excursion.',
        contradictionNote:
          'Refutes claims that barrier seal pressure held steady until 11:58 PM.',
      },
      {
        id: 'c4_clue_strip_back',
        face: 'back',
        label: 'Auxiliary Backup Alarm Relay Log',
        shortBadge: 'Backup Relay',
        xPercent: 50,
        yPercent: 48,
        findingText:
          'The reverse backup relay tape logged FV-904 Flow Low silenced at 11:44:08 PM, followed by manual Quench Valve QV-912 opening at 11:57:04 PM.',
        contradictionNote:
          'Confirms someone silenced the low-flush warning at 11:44 PM and threw the emergency quench at 11:57 PM.',
      },
    ],
    investigationPhase: 1,
  },

  // ── PHASE 2 (INVESTIGATION BEFORE HEARING 2) ───────────────────────────────
  {
    id: 'c4_ev_pid',
    shortTitle: 'CSTR-9 P&ID',
    title: 'Reactor CSTR-9 Polymerization Train P&ID',
    category: 'Equipment Blueprint',
    summary:
      'Process piping drawing showing Styrene Feed Drum D-901, Flush Valve FV-904, Reactor CSTR-9, Relief Valve PRV-909, and Emergency Quench QV-912.',
    upgradedSummary:
      'Full CSTR-9 layout confirming PRV-909 is rated to lift at 90 psi—well below the shaft seal’s 110 psi limit—while Quench Valve QV-912 sits downstream on the lower bay.',
    linkedTool: 'pid',
    thumbnailUrl: ASSETS.propC4PidBlueprint,
    investigationPhase: 2,
  },
  {
    id: 'c4_ev_styrene_vial',
    shortTitle: 'Styrene Sample Vial',
    title: 'Batch #P9-2209 Styrene Monomer Sample Vial',
    category: 'Laboratory Sample',
    summary:
      'Grab sample drawn from CSTR-9’s monomer feed line on September 22, 2024. Clean styrene monomer should be clear and water-white.',
    upgradedSummary:
      'Amber-tinted monomer with a thick pre-cured polystyrene gel plug settled along the rear glass wall. Lab overlay reveals 1.8 ppm TBC inhibitor and a massive 640 ppm cumene hydroperoxide spike.',
    linkedTool: 'workbench',
    thumbnailUrl: ASSETS.propC4StyreneVial,
    inspectionModel: 'c4_styrene_vial_360',
    inspectionClues: [
      {
        id: 'c4_clue_vial_gel',
        face: 'back',
        label: 'Pre-Cured Rubbery Polymer Gel Plug',
        shortBadge: 'Polymer Gel',
        xPercent: 50,
        yPercent: 68,
        findingText:
          'A dense yellowish-white rubbery polymer plug clings to the back glass wall—proof this monomer was already curing from radical contamination.',
        contradictionNote:
          'Disproves Dr. Lindqvist’s claim that Batch #P9-2209 was crystal-clear, properly stabilized styrene.',
      },
    ],
    investigationPhase: 2,
  },
  {
    id: 'c4_ev_qa_report',
    shortTitle: 'QA Certificate #P9-22',
    title: 'Official Monomer QA Certificate #P9-22',
    category: 'Safety Violation Report',
    summary:
      'Signed pre-charge quality report filed by Dr. Soren Lindqvist certifying Batch #P9-2209 safe for Reactor CSTR-9.',
    upgradedSummary:
      'Front lists 15.0 ppm TBC and 0 ppm peroxide—yet the reverse printer audit footer shows it was manually overwritten and reprinted at 10:34 PM, fifty-four minutes after the original lab run.',
    linkedTool: 'workbench',
    thumbnailUrl: ASSETS.propC4QaReport,
    inspectionModel: 'c4_qa_report',
    inspectionClues: [
      {
        id: 'c4_clue_qa_tbc',
        face: 'front',
        label: 'Claimed 15.0 ppm TBC & 0 ppm Peroxide',
        shortBadge: '15.0 ppm Claim',
        xPercent: 52,
        yPercent: 54,
        findingText:
          'Front table certifies 15.0 ppm TBC inhibitor and zero peroxide—numbers that clash violently with the raw chromatogram in the Chemical Audit Bench.',
        contradictionNote:
          'Establishes the forged baseline values Dr. Lindqvist signed onto the official record.',
      },
      {
        id: 'c4_clue_qa_reprint',
        face: 'back',
        label: '10:34 PM Manual Override Reprint Smudge',
        shortBadge: '10:34 PM Reprint',
        xPercent: 50,
        yPercent: 52,
        findingText:
          'Reverse printer spool footer reads "REPRINT SPOOL: 10:34 PM · MANUAL VALUE ENTRY" with a fresh toner smear along the margin.',
        contradictionNote:
          'Proves Certificate #P9-22 was altered and reprinted after the original 09:40 PM lab printout was deleted.',
      },
    ],
    investigationPhase: 2,
  },
  {
    id: 'c4_ev_keycard_log',
    shortTitle: 'Night Badge Log',
    title: 'Polymerization Wing Badge & Tool Sign-Out Log',
    category: 'Gate & Transfer Log',
    summary:
      'Electronic door swipe ledger and attached tool locker sheet maintained by Security Lead Martin Gallagher.',
    upgradedSummary:
      'Front records Badge LA-409 (Leo Alvarez) entering Valve Deck at 11:12 PM, Seal Shop at 11:16 PM, and Quench Bay at 11:56 PM. Reverse clipboard logs Leo signing out the 24-inch valve wrench bar at 11:14 PM.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC4KeycardLog,
    inspectionModel: 'c4_keycard_log',
    inspectionClues: [
      {
        id: 'c4_clue_key_swipe',
        face: 'front',
        label: '11:12 PM Badge LA-409 Deck Swipe',
        shortBadge: '11:12 PM LA-409',
        xPercent: 52,
        yPercent: 56,
        findingText:
          'Badge LA-409 (Leo Alvarez) unlocked the Valve Deck at 11:12 PM, Seal Shop at 11:16 PM, and Quench Bay at 11:56 PM.',
        contradictionNote:
          'Disproves Martin Gallagher’s claim that nobody entered the valve deck after 10:30 PM.',
      },
      {
        id: 'c4_clue_key_signout',
        face: 'back',
        label: '11:14 PM 24-Inch Wrench Bar Sign-Out',
        shortBadge: 'Wrench Sign-Out',
        xPercent: 50,
        yPercent: 52,
        findingText:
          'Reverse tool locker sheet records L. Alvarez signing out the 24-inch valve cheater bar at 11:14 PM and returning it unwiped at 11:49 PM.',
        contradictionNote:
          'Links Badge LA-409 directly to the exact tool that twisted Flush Valve FV-904.',
      },
    ],
    investigationPhase: 2,
  },
  {
    id: 'c4_ev_prv_spring',
    shortTitle: 'Relief Spring PRV-909',
    title: 'Shimmed Relief Valve Spring PRV-909',
    category: 'Broken Plant Equipment',
    summary:
      'Overhead safety relief valve spring removed from Reactor CSTR-9 and locked inside Security’s hold cage.',
    upgradedSummary:
      'An unauthorized +6.5 mm machined C360 brass preload shim was wedged beneath the spring seat, raising relief cracking pressure from 90 psi to 118.4 psi—above the shaft seal’s 110 psi blowout limit.',
    linkedTool: 'workbench',
    thumbnailUrl: ASSETS.propC4PrvSpring,
    investigationPhase: 2,
  },

  // ── PHASE 3 (ADJOURNMENT INVESTIGATION BEFORE HEARING 3) ───────────────────
  {
    id: 'c4_ev_quench_gasket',
    shortTitle: 'Quench Gasket QV-912',
    title: 'Emergency Quench Valve Gasket QV-912',
    category: 'Broken Plant Equipment',
    summary:
      'Spiral-wound PTFE gasket recovered from the manual Emergency Quench Valve on CSTR-9’s lower bay.',
    upgradedSummary:
      'Fresh counter-clockwise radial tear marks and full 90° seat imprints prove Leo Alvarez wrenched Emergency Quench Valve QV-912 wide OPEN at 11:57 PM—saving the wing sixty seconds before rupture.',
    linkedTool: 'workbench',
    thumbnailUrl: ASSETS.propC4QuenchGasket,
    investigationPhase: 3,
  },
  {
    id: 'c4_ev_caliper_note',
    shortTitle: 'Hana’s Torque Note',
    title: 'Hana Takahashi’s Caliper & Torque Field Card',
    category: 'Field Note',
    summary:
      'Handwritten measurement card from Hana Takahashi: "Leo’s badge swiped Quench Bay at 11:56 PM while styrene mist was already blinding the deck. Nobody who wants a reactor to blow runs BACK into the cloud to crank QV-912 open."',
    upgradedSummary:
      'Handwritten measurement card from Hana Takahashi: "Leo’s badge swiped Quench Bay at 11:56 PM while styrene mist was already blinding the deck. Nobody who wants a reactor to blow runs BACK into the cloud to crank QV-912 open."',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC4CaliperCard,
    isNoteOnly: true,
    investigationPhase: 3,
  },
  {
    id: 'c4_ev_lockout_tag',
    shortTitle: 'Lockout Tag LOTO-912',
    title: 'Torn Safety Lockout Tag #LOTO-912',
    category: 'Broken Plant Equipment',
    summary:
      'Yellow danger lockout tag recovered inside the locker corridor bin, signed "L. Alvarez · 11:17 PM" for Valve FV-904.',
    upgradedSummary:
      'Leo’s signature shows violent trembling double-strokes written under severe distress, and the jagged torn bottom corner matches the unsigned coercion slip stuffed in the same bin.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC4LockoutTag,
    inspectionModel: 'c4_lockout_tag',
    inspectionClues: [
      {
        id: 'c4_clue_tag_pen',
        face: 'front',
        label: 'Trembling Double-Stroke Signature',
        shortBadge: 'Shaking Pen',
        xPercent: 50,
        yPercent: 52,
        findingText:
          'The blue ballpoint signature "L. Alvarez" double-stutters heavily—hand tremor completely unlike Leo’s steady shift logs.',
        contradictionNote:
          'Shows Leo Alvarez signed the 11:17 PM tag under acute panic rather than calm calculation.',
      },
      {
        id: 'c4_clue_tag_tear',
        face: 'back',
        label: 'Jagged Torn Bottom Stub Edge',
        shortBadge: 'Torn Corner',
        xPercent: 50,
        yPercent: 78,
        findingText:
          'The lower warning corner was ripped away unevenly—its jagged fiber tear fits directly against the threat note found in the bin.',
        contradictionNote:
          'Physically ties Leo’s 11:17 PM lockout tag to the anonymous coercion demand.',
      },
    ],
    investigationPhase: 3,
  },
  {
    id: 'c4_ev_coercion_note',
    shortTitle: 'Unsigned Threat Slip',
    title: 'Creased Unsigned Coercion Note',
    category: 'Court Exhibit',
    summary:
      'Crumpled thermal slip retrieved from the locker corridor trash chute, torn along one edge and printed in masked block letters.',
    upgradedSummary:
      'Reads: "Throttle FV-904, sign the sheet, and take the fall — or your sister loses her clinic coverage tomorrow. Say nothing." Reverse stamp logs an untraceable 11:05 PM masked trunk relay (#MASK-00-UNTRACED) with zero sender ID.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC4CoercionNote,
    inspectionModel: 'c4_coercion_fragment',
    inspectionClues: [
      {
        id: 'c4_clue_note_text',
        face: 'front',
        label: 'Sister’s Clinic Coverage Threat',
        shortBadge: 'Coercion Threat',
        xPercent: 50,
        yPercent: 58,
        findingText:
          'Block-printed text orders Leo to throttle FV-904, sign the tag, and take full blame—or his sister’s hospital clinic coverage gets terminated at dawn.',
        contradictionNote:
          'Proves Leo Alvarez was coerced into lying and taking the fall against his will.',
      },
      {
        id: 'c4_clue_note_relay',
        face: 'back',
        label: '11:05 PM Untraceable Masked Relay Stamp',
        shortBadge: 'Masked Relay',
        xPercent: 50,
        yPercent: 52,
        findingText:
          'Reverse margin carries an automated routing stamp: "11:05 PM · #MASK-00-UNTRACED · EXTERNAL ENCRYPTED TRUNK · SENDER SCRUBBED."',
        contradictionNote:
          'Confirms an unseen, still-unidentified party orchestrated the threat remotely.',
      },
    ],
    investigationPhase: 3,
  },

  // ── MID-TRIAL EXHIBIT (ENTERED BY HANA TAKAHASHI IN HEARING 3) ─────────────
  {
    id: 'c4_ev_corridor_card',
    shortTitle: '11:05 PM Voicemail Card',
    title: 'Hana’s Corridor Call Log & Voicemail Transcript',
    category: 'Court Exhibit',
    summary:
      'Entered mid-session by Hana Takahashi: timestamped corridor security relay proving Leo received a 48-second masked threat call at 11:05 PM, plus Leo’s panicked 11:55 PM unsent voice memo: "I cannot let CSTR-9 blow—if I open the quench I break their order, tell everyone I tried to keep the crew alive."',
    upgradedSummary:
      'Entered mid-session by Hana Takahashi: timestamped corridor security relay proving Leo received a 48-second masked threat call at 11:05 PM, plus Leo’s panicked 11:55 PM unsent voice memo: "I cannot let CSTR-9 blow—if I open the quench I break their order, tell everyone I tried to keep the crew alive."',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC4CorridorCard,
    isNoteOnly: true,
    midTrialCourtExhibit: true,
    investigationPhase: 3,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// INVESTIGATION ZONES (6 ZONES ACROSS 3 PHASES — 2 PER PHASE)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_ZONES: InvestigationZone[] = [
  // ── PHASE 1, ZONE 1: POLYMER DECK (INTRODUCE LEO ALVAREZ + COLLECT STRIP CHART)
  {
    id: 'c4_polymer_deck',
    name: 'Polymerization Deck (CSTR-9)',
    shortName: 'Polymer Deck',
    subtitle: 'Upper reactor catwalk, barrier seal gauge console, and night tech station',
    backdropImage: ASSETS.c4PolymerDeckBg,
    objectPosition: 'center center',
    presentNpcId: 'alvarez',
    investigationPhase: 1,
    entryDialogue: [
      {
        id: 'c4-z1-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'September 23, 2024 · 06:50 AM\nApex Elastomers — Polymerization Deck (CSTR-9)',
      },
      {
        id: 'c4-z1-ent-2',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Look at that overhead gantry—CSTR-9 rises two full stories through the grating.',
      },
      {
        id: 'c4-z1-ent-2-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'And someone is already wiping down the gauge console over by the railing.',
      },
      {
        id: 'c4-z1-ent-3',
        speakerId: 'alvarez',
        speakerNameOverride: '???',
        mood: 'sweating',
        style: 'speech',
        text: 'Oh—sorry! Are you the Chemical Safety Board investigators?',
      },
      {
        id: 'c4-z1-ent-3-b',
        speakerId: 'alvarez',
        speakerNameOverride: '???',
        introducesCharacterId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'I am Leo Alvarez, Senior Polymerization Tech on the midnight rotation.',
      },
      {
        id: 'c4-z1-ent-4',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Alex Chen, and this is Maya Patel. You look exhausted, Mr. Alvarez—were you on deck when the shaft seal blew at 11:58 PM?',
      },
      {
        id: 'c4-z1-ent-5',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'I... I was down by the locker wing most of the late hour.',
      },
      {
        id: 'c4-z1-ent-5-b',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Look, Supervisor Castellanos handles the official deck statement.',
      },
      {
        id: 'c4-z1-ent-5-c',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Please—check the recorder tray if you need readings, I have to finish cleanup.',
      },
      {
        id: 'c4-z1-ent-6',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'thought',
        text: '(He flinched the second Alex mentioned 11:58 PM...)',
      },
      {
        id: 'c4-z1-ent-6-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'thought',
        text: '(Let us inspect the strip-chart recorder tray and talk with him before heading to the Seal Shop.)',
      },
    ],
    hotspots: [
      {
        id: 'c4_hs_strip_chart',
        label: 'Barrier Seal Strip-Chart Tray',
        sublabel: 'Continuous pressure printout',
        kind: 'log',
        xPercent: 64,
        yPercent: 58,
        grantsEvidenceId: 'c4_ev_shift_strip',
        dialogue: [
          {
            id: 'c4-hs-strip-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Here is the mechanical seal flush recorder tray. The continuous strip-chart from 11:00 PM to 12:10 AM is still clipped inside.',
          },
          {
            id: 'c4-hs-strip-2',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Hold on—look at that jagged ink cliff before midnight! Let us bag this strip-chart and check both sides closely in our folder.',
          },
        ],
      },
      {
        id: 'c4_hs_reactor_seal',
        label: 'CSTR-9 Shaft Seal Housing',
        sublabel: 'Polymerized mist residue',
        kind: 'equipment',
        xPercent: 32,
        yPercent: 44,
        dialogue: [
          {
            id: 'c4-hs-seal-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'White powdery styrene residue coats the upper housing flange.',
          },
          {
            id: 'c4-hs-seal-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'The seal flush control valve—FV-904—has already been unbolted and moved to the Seal Shop bench.',
          },
          {
            id: 'c4-hs-seal-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Good to know! Once we grab the chart here and talk to Leo, let us head straight into the Seal Shop to examine FV-904.',
          },
        ],
      },
      {
        id: 'c4_hs_flush_manifold',
        label: 'Brass Barrier Flush Manifold',
        sublabel: 'Multi-port seal coolant valves',
        kind: 'equipment',
        xPercent: 46,
        yPercent: 79,
        dialogue: [
          {
            id: 'c4-hs-man-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'These brass ports feed cool barrier fluid right across the spinning reactor shaft seal.',
          },
          {
            id: 'c4-hs-man-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Like a liquid curtain keeping hot styrene vapor from escaping up the shaft?',
          },
          {
            id: 'c4-hs-man-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Exactly—if that flush flow drops off, the seal faces overheat and seize in minutes.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c4_talk_leo_midnight',
        label: 'Ask Leo about the 11:58 PM seal excursion',
        npcId: 'alvarez',
        subtleClueSummary: 'Leo claims he stayed away from the upper manifold after 10:00 PM and directs you to Hana Takahashi.',
        dialogue: [
          {
            id: 'c4-tlk-leo-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Mr. Alvarez, management says Flush Valve FV-904 simply wore out at midnight. Did you notice anything odd during your rounds?',
          },
          {
            id: 'c4-tlk-leo-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'No! Nothing unusual at all.',
          },
          {
            id: 'c4-tlk-leo-2-b',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'Flush pressure was fine when I did my ten o’clock check. After that...',
          },
          {
            id: 'c4-tlk-leo-2-c',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'I stayed away from the upper manifold.',
          },
          {
            id: 'c4-tlk-leo-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'You are gripping your clipboard so hard your knuckles are white, Leo. Are you sure you are okay?',
          },
          {
            id: 'c4-tlk-leo-4',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'I am fine! Just tired.',
          },
          {
            id: 'c4-tlk-leo-4-b',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'If you want hardware measurements, talk to Hana Takahashi in the Seal Shop—she is my best friend on this wing and the sharpest seal engineer at Apex.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c4_pres_leo_flats',
        acceptedEvidenceIds: ['c4_ev_flush_valve', 'c4_ev_shift_strip'],
        dialogue: [
          {
            id: 'c4-pr-leo-1',
            speakerId: 'alvarez',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            text: 'Wait—let me see those wrench flats on FV-904! Those jaw gouges are way wider than our standard shift wrenches!',
          },
          {
            id: 'c4-pr-leo-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'I swear I did not touch that stem until things went sideways... Check with Hana in the Seal Shop.',
          },
          {
            id: 'c4-pr-leo-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Leo spotted the mismatched tool scars immediately. I added that observation to his profile.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c4-pr-leo-fb-1',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'I am sorry, Investigator—my head is spinning after last night. I do not know what to add about that.',
      },
    ],
  },

  // ── PHASE 1, ZONE 2: SEAL SHOP (INTRODUCE HANA TAKAHASHI WELL BEFORE H2 + COLLECT FV-904)
  {
    id: 'c4_seal_shop',
    name: 'Seal Diagnostics Shop',
    shortName: 'Seal Shop',
    subtitle: 'Bench teardown room holding removed Flush Valve FV-904 and torque gauges',
    backdropImage: ASSETS.c4SealShopBg,
    objectPosition: 'center center',
    presentNpcId: 'takahashi',
    investigationPhase: 1,
    unlockRequiresEvidenceIds: ['c4_ev_shift_strip'],
    unlockDialogue: [
      {
        id: 'c4-unl-ss-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Whoa—this strip chart shows barrier pressure tanking right before midnight!',
      },
      {
        id: 'c4-unl-ss-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us head to the Seal Shop and inspect removed Flush Valve FV-904 with Hana Takahashi.',
      },
    ],
    entryDialogue: [
      {
        id: 'c4-z2-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'September 23, 2024 · 07:15 AM\nApex Elastomers — Seal Diagnostics Shop',
      },
      {
        id: 'c4-z2-ent-2',
        speakerId: 'takahashi',
        speakerNameOverride: '???',
        introducesCharacterId: 'takahashi',
        mood: 'thinking',
        style: 'speech',
        text: 'Step carefully around the caliper tray—I just finished degreasing Flush Valve FV-904.',
      },
      {
        id: 'c4-z2-ent-2-b',
        speakerId: 'takahashi',
        speakerNameOverride: '???',
        mood: 'thinking',
        style: 'speech',
        text: 'You must be Alex Chen and Maya Patel from the Safety Board.',
      },
      {
        id: 'c4-z2-ent-3',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'And you are Hana Takahashi? Leo Alvarez told us you are the lead seal engineer here.',
      },
      {
        id: 'c4-z2-ent-4',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'That is right.',
      },
      {
        id: 'c4-z2-ent-4-b',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'Leo and I came up through apprentice training together six years ago—when my rig slipped on a live line, he took the scalding condensate spray so I would not.',
      },
      {
        id: 'c4-z2-ent-4-c',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'I trust him with my life, and Sterling’s "routine wear" story is garbage.',
      },
      {
        id: 'c4-z2-ent-5',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'Really? Because FV-904 is sitting right there on your inspection mat!',
      },
      {
        id: 'c4-z2-ent-6',
        speakerId: 'takahashi',
        mood: 'thinking',
        style: 'speech',
        text: 'Take a close look at FV-904—and use my portable Lab Workbench while you are at it.',
      },
      {
        id: 'c4-z2-ent-6-b',
        speakerId: 'takahashi',
        mood: 'thinking',
        style: 'speech',
        text: 'Under magnification and shear gauges, steel never lies.',
      },
    ],
    hotspots: [
      {
        id: 'c4_hs_flush_valve',
        label: 'Removed Flush Valve FV-904',
        sublabel: 'Twisted stainless drive stem',
        kind: 'valve',
        xPercent: 48,
        yPercent: 66,
        grantsEvidenceId: 'c4_ev_flush_valve',
        dialogue: [
          {
            id: 'c4-hs-fv-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Whoa—look at the top square drive stem on Flush Valve FV-904! That stainless bar is visibly twisted off-axis!',
          },
          {
            id: 'c4-hs-fv-2',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'Not a single fatigue crack on the bonnet threads—just brutal clockwise torque.',
          },
          {
            id: 'c4-hs-fv-2-b',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'I wired our portable diagnostic bench right into your kit so you can run metallurgical and dimensional scans.',
          },
        ],
      },
      {
        id: 'c4_hs_caliper_wrench',
        label: 'Digital Caliper & Torque Wrench',
        sublabel: 'Precision seal inspection tools',
        kind: 'instrument',
        xPercent: 25,
        yPercent: 73,
        dialogue: [
          {
            id: 'c4-hs-cal-1',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Whoa, Hana—you keep digital calipers and a torque wrench lined up like surgical tools!',
          },
          {
            id: 'c4-hs-cal-2',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'A shaft collar wears down by hundredths of a millimeter.',
          },
          {
            id: 'c4-hs-cal-3',
            speakerId: 'takahashi',
            mood: 'thinking',
            style: 'speech',
            text: 'Eyeballing mechanical seals is how plants blow gaskets before sunrise.',
          },
        ],
      },
      {
        id: 'c4_hs_pressure_rig',
        label: 'Hydraulic Seal Test Stand',
        sublabel: 'Bench pressure-check manifold',
        kind: 'equipment',
        xPercent: 92,
        yPercent: 50,
        dialogue: [
          {
            id: 'c4-hs-rig-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'A benchtop hydraulic test stand—every rebuilt valve gets pressure-tested here before going upstairs.',
          },
          {
            id: 'c4-hs-rig-2',
            speakerId: 'takahashi',
            mood: 'neutral',
            style: 'speech',
            text: 'Nothing leaves my bench for Reactor Wing Nine without holding rated pressure steady for thirty minutes.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c4_talk_hana_leo',
        label: 'Ask Hana about Leo Alvarez and seal shop custody',
        npcId: 'takahashi',
        subtleClueSummary: 'Hana explains Leo works double shifts for his sister’s clinic plan and notes Castellanos signed custody.',
        dialogue: [
          {
            id: 'c4-tlk-hana-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Hana, Leo seemed super jittery up on the Polymer Deck. Has anything been weighing on him lately?',
          },
          {
            id: 'c4-tlk-hana-2',
            speakerId: 'takahashi',
            mood: 'sweating',
            style: 'speech',
            text: 'His younger sister needs weekly infusion therapy at an outpatient clinic covered under Apex’s special family plan.',
          },
          {
            id: 'c4-tlk-hana-2-b',
            speakerId: 'takahashi',
            mood: 'sweating',
            style: 'speech',
            text: 'Leo pulls double shifts without a single complaint just to keep her coverage unbroken—he would never endanger this wing.',
          },
          {
            id: 'c4-tlk-hana-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'And who had access to the Seal Shop and valve deck last night?',
          },
          {
            id: 'c4-tlk-hana-4',
            speakerId: 'takahashi',
            mood: 'neutral',
            style: 'speech',
            text: 'Normally the night crew locks the tool rack after ten-thirty.',
          },
          {
            id: 'c4-tlk-hana-4-b',
            speakerId: 'takahashi',
            mood: 'neutral',
            style: 'speech',
            text: 'Supervisor Nora Castellanos signed the morning custody sheet, and she is testifying first at nine.',
          },
          {
            id: 'c4-tlk-hana-4-c',
            speakerId: 'takahashi',
            mood: 'neutral',
            style: 'speech',
            text: 'Let us see how she explains a twisted stainless stem.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c4_pres_hana_seal',
        acceptedEvidenceIds: ['c4_ev_shift_strip', 'c4_ev_flush_valve'],
        dialogue: [
          {
            id: 'c4-pr-hana1-1',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'Sharp eye—the pressure cliff on that strip matches a starved barrier flush to the second.',
          },
          {
            id: 'c4-pr-hana1-2',
            speakerId: 'takahashi',
            mood: 'thinking',
            style: 'speech',
            text: 'Put FV-904 under my bench lenses and log the torque twist before Sterling calls Castellanos.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c4-pr-hana1-fb-1',
        speakerId: 'takahashi',
        mood: 'neutral',
        style: 'speech',
        text: 'Keep that filed for later, Alex—right now let us focus on FV-904 and the seal strip.',
      },
    ],
  },

  // ── PHASE 2, ZONE 3: POLYMER QA LAB (INTRODUCE LINDQVIST + VIAL + QA REPORT + P&ID)
  {
    id: 'c4_polymer_lab',
    name: 'Polymer QA Analytical Lab',
    shortName: 'Polymer Lab',
    subtitle: 'Monomer batch sample cooler, GC-MS terminal, and Reactor CSTR-9 wall blueprint',
    backdropImage: ASSETS.c4PolymerLabBg,
    objectPosition: 'center center',
    presentNpcId: 'lindqvist',
    investigationPhase: 2,
    entryDialogue: [
      {
        id: 'c4-z3-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'September 23, 2024 · 12:15 PM\nApex Elastomers — Polymer QA Analytical Lab',
      },
      {
        id: 'c4-z3-ent-2',
        speakerId: 'lindqvist',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'Ah. The Board’s investigators.',
      },
      {
        id: 'c4-z3-ent-2-b',
        speakerId: 'lindqvist',
        speakerNameOverride: '???',
        introducesCharacterId: 'lindqvist',
        mood: 'neutral',
        style: 'speech',
        text: 'I am Dr. Soren Lindqvist, Senior Polymer QA Chemist. Please do not touch the calibrated pipettes without nitrile gloves.',
      },
      {
        id: 'c4-z3-ent-3',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Chair Clara Morales granted us full access to Batch #P9-2209’s chemical samples and raw chromatograms, Dr. Lindqvist.',
      },
      {
        id: 'c4-z3-ent-4',
        speakerId: 'lindqvist',
        mood: 'confident',
        style: 'speech',
        text: 'You will find everything immaculate.',
      },
      {
        id: 'c4-z3-ent-4-b',
        speakerId: 'lindqvist',
        mood: 'confident',
        style: 'speech',
        text: 'Certificate #P9-22 cleared our styrene feed at 15.0 ppm TBC stabilizer—the chemical inhibitor that keeps liquid styrene from linking into solid plastic chains prematurely—and zero peroxide initiator to kick off a runaway.',
      },
      {
        id: 'c4-z3-ent-4-c',
        speakerId: 'lindqvist',
        mood: 'confident',
        style: 'speech',
        text: 'Whatever went wrong on CSTR-9 was mechanical, not chemical.',
      },
      {
        id: 'c4-z3-ent-5',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'thought',
        text: '(Then he will not mind us grabbing the sample vial, the signed QA sheet, and the CSTR-9 blueprint on the wall—and comparing his certificate straight against the raw chromatogram!)',
      },
    ],
    hotspots: [
      {
        id: 'c4_hs_pid',
        label: 'Reactor CSTR-9 Wall P&ID',
        sublabel: 'Polymerization train schematic',
        kind: 'log',
        xPercent: 20,
        yPercent: 34,
        grantsEvidenceId: 'c4_ev_pid',
        dialogue: [
          {
            id: 'c4-hs-pid-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Here is the full CSTR-9 Polymerization Train diagram.',
          },
          {
            id: 'c4-hs-pid-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Feed Drum D-901 feeds the vessel, Flush Valve FV-904 cools the shaft seal, Relief Valve PRV-909 sits overhead at 90 psi, and Quench Valve QV-912 guards the lower bay.',
          },
        ],
      },
      {
        id: 'c4_hs_styrene_vial',
        label: 'Batch #P9-2209 Styrene Sample Vial',
        sublabel: 'Amber monomer grab bottle',
        kind: 'instrument',
        xPercent: 52,
        yPercent: 60,
        grantsEvidenceId: 'c4_ev_styrene_vial',
        dialogue: [
          {
            id: 'c4-hs-vial-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Wait a minute—clean styrene is supposed to be clear as water!',
          },
          {
            id: 'c4-hs-vial-1-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Why does Batch #P9-2209 look pale amber with something thick stuck to the bottom?',
          },
          {
            id: 'c4-hs-vial-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us examine this vial closely and compare the batch chemistry against Dr. Lindqvist’s certificate.',
          },
        ],
      },
      {
        id: 'c4_hs_qa_report',
        label: 'Signed QA Certificate #P9-22',
        sublabel: 'Pre-charge purity sheet',
        kind: 'log',
        xPercent: 78,
        yPercent: 54,
        grantsEvidenceId: 'c4_ev_qa_report',
        dialogue: [
          {
            id: 'c4-hs-qa-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Dr. Lindqvist’s signed QA Certificate #P9-22. Lists 15.0 ppm TBC and 0 ppm cumene hydroperoxide...',
          },
          {
            id: 'c4-hs-qa-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Wait—the paper still smells faintly of warm laser toner on the reverse side.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c4_talk_soren_cert',
        label: 'Ask Dr. Lindqvist about the 09:40 PM certification',
        npcId: 'lindqvist',
        subtleClueSummary: 'Dr. Lindqvist insists he finished at 09:40 PM and left before ten.',
        dialogue: [
          {
            id: 'c4-tlk-sor-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Dr. Lindqvist, did you personally pull and sign off on Batch #P9-2209 at 09:40 PM?',
          },
          {
            id: 'c4-tlk-sor-2',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            text: 'Of course! Twenty years of spotless QA audits and not one batch recall under my signature.',
          },
          {
            id: 'c4-tlk-sor-2-b',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            text: 'I ran the routine pre-charge sweep at 09:40 PM, signed the certificate, and left for the night.',
          },
          {
            id: 'c4-tlk-sor-2-c',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            text: 'Why would anyone stay in this annex past ten?',
          },
          {
            id: 'c4-tlk-sor-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'thought',
            text: '(He got defensive awful fast about leaving before ten...)',
          },
          {
            id: 'c4-tlk-sor-3-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'thought',
            text: '(Let us inspect the back of his certificate and compare it with the raw chromatogram!)',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c4_pres_soren_qa',
        acceptedEvidenceIds: ['c4_ev_qa_report', 'c4_ev_styrene_vial'],
        dialogue: [
          {
            id: 'c4-pr-sor-1',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            text: 'My signature is right there on Certificate #P9-22. The monomer met every Apex specification!',
          },
          {
            id: 'c4-pr-sor-2',
            speakerId: 'lindqvist',
            mood: 'neutral',
            style: 'speech',
            text: 'Do not waste my time waving sample vials—run your own trace if you doubt my bench.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c4-pr-sor-fb-1',
        speakerId: 'lindqvist',
        mood: 'neutral',
        style: 'speech',
        text: 'I am an analytical chemist, not a floor guard. Please take that elsewhere.',
      },
    ],
  },

  // ── PHASE 2, ZONE 4: SECURITY DESK (INTRODUCE GALLAGHER + KEYCARD LOG + PRV-909)
  {
    id: 'c4_security_desk',
    name: 'Wing Security Desk & Hold Cage',
    shortName: 'Security Desk',
    subtitle: 'Badge access terminal, tool sign-out ledger, and quarantined relief valve cage',
    backdropImage: ASSETS.c4SecurityDeskBg,
    objectPosition: 'center center',
    presentNpcId: 'gallagher',
    investigationPhase: 2,
    unlockRequiresEvidenceIds: ['c4_ev_qa_report', 'c4_ev_styrene_vial'],
    unlockDialogue: [
      {
        id: 'c4-unl-sd-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Something feels off about Soren\'s QA certificate and this styrene vial...',
      },
      {
        id: 'c4-unl-sd-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let us check the Wing Security Desk next to see who swiped into Wing Nine last night.',
      },
    ],
    entryDialogue: [
      {
        id: 'c4-z4-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'September 23, 2024 · 12:45 PM\nApex Elastomers — Wing Security Desk',
      },
      {
        id: 'c4-z4-ent-2',
        speakerId: 'gallagher',
        speakerNameOverride: '???',
        introducesCharacterId: 'gallagher',
        mood: 'neutral',
        style: 'speech',
        text: 'Hold up at the yellow line. Martin Gallagher, Plant Security Lead.',
      },
      {
        id: 'c4-z4-ent-2-b',
        speakerId: 'gallagher',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'I got the Board’s release slip—look at the badge log and the hold tray, sign my receipt, and keep moving.',
      },
      {
        id: 'c4-z4-ent-3',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Thanks, Mr. Gallagher. We were told CSTR-9’s overhead relief valve spring PRV-909 was locked in your cage this morning.',
      },
      {
        id: 'c4-z4-ent-4',
        speakerId: 'gallagher',
        mood: 'confident',
        style: 'speech',
        text: 'Sitting right in Tray B. And save your breath—wing doors stayed quiet after 10:30 PM. Nobody sneaked past my monitor.',
      },
    ],
    hotspots: [
      {
        id: 'c4_hs_keycard_log',
        label: 'Night Badge & Tool Sign-Out Ledger',
        sublabel: 'Electronic swipes & tool sheet',
        kind: 'log',
        xPercent: 21,
        yPercent: 57,
        grantsEvidenceId: 'c4_ev_keycard_log',
        dialogue: [
          {
            id: 'c4-hs-key-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Quiet after 10:30 PM?! Alex—there are three badge swipes in the eleven o’clock hour right here on the printout!',
          },
          {
            id: 'c4-hs-key-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Badge LA-409... That is Leo Alvarez.',
          },
          {
            id: 'c4-hs-key-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'And there is a tool locker sheet clipped to the back. Let us examine both sides carefully.',
          },
        ],
      },
      {
        id: 'c4_hs_prv_spring',
        label: 'Quarantined Relief Spring PRV-909',
        sublabel: 'Overhead relief coil & collar',
        kind: 'equipment',
        xPercent: 70,
        yPercent: 56,
        grantsEvidenceId: 'c4_ev_prv_spring',
        dialogue: [
          {
            id: 'c4-hs-prv-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Wait—why is there a bright brass collar wedged at the base of this stainless relief spring?',
          },
          {
            id: 'c4-hs-prv-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'OEM relief springs never use brass spacers!',
          },
          {
            id: 'c4-hs-prv-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'A preload shim?!',
          },
          {
            id: 'c4-hs-prv-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Wedging a thick brass collar under a relief valve’s spring squeezes the coil tight so it refuses to pop open at its 90 psi safety rating!',
          },
          {
            id: 'c4-hs-prv-2-c',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Bring that spring over to our diagnostic bench—let us measure what that spacer did.',
          },
        ],
      },
      {
        id: 'c4_hs_entry_turnstile',
        label: 'Wing Entry Turnstile & Reader',
        sublabel: 'Badge-controlled floor access',
        kind: 'equipment',
        xPercent: 49,
        yPercent: 51,
        dialogue: [
          {
            id: 'c4-hs-turn-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Heavy stainless turnstile—every badge tap logs an exact entry timestamp straight to the guard desk.',
          },
          {
            id: 'c4-hs-turn-2',
            speakerId: 'gallagher',
            mood: 'confident',
            style: 'speech',
            text: 'Tight as a bank vault through the main corridor.',
          },
          {
            id: 'c4-hs-turn-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'thought',
            text: '(Through the main corridor, sure—though service halls never look half this tightly watched.)',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c4_talk_gallagher_doors',
        label: 'Ask Gallagher about the midnight wing lockdown',
        npcId: 'gallagher',
        subtleClueSummary: 'Gallagher admits regular night badges auto-clear and dodges questions about the 11:14 PM wrench checkout.',
        dialogue: [
          {
            id: 'c4-tlk-gal-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Mr. Gallagher, you said nobody passed your doors after 10:30 PM. What about maintenance technicians on regular rotation?',
          },
          {
            id: 'c4-tlk-gal-2',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'Hmph. Regular rotation badges auto-clear—I meant no unauthorized outsiders!',
          },
          {
            id: 'c4-tlk-gal-2-b',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'I watch forty doors on twelve-hour shifts and log what the reader spits out.',
          },
          {
            id: 'c4-tlk-gal-2-c',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'If a tech signed out a wrench at eleven-fourteen, that is between him and the Safety Board.',
          },
          {
            id: 'c4-tlk-gal-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Wait—you sounded irritated a second ago, Mr. Gallagher, yet you just flinched when you mentioned that eleven-fourteen checkout.',
          },
          {
            id: 'c4-tlk-gal-4',
            speakerId: 'gallagher',
            mood: 'thinking',
            style: 'speech',
            text: 'Look, I have worked graveyard shifts beside these techs for twelve years—I know who cuts corners and who carries the whole wing on his back.',
          },
          {
            id: 'c4-tlk-gal-4-b',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'I am not handing a good kid to corporate lawyers on a half-baked hunch.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c4_pres_gallagher_cage',
        acceptedEvidenceIds: ['c4_ev_prv_spring', 'c4_ev_keycard_log'],
        dialogue: [
          {
            id: 'c4-pr-gal-1',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'Hey—I only locked PRV-909 in Tray B after morning maintenance handed it over!',
          },
          {
            id: 'c4-pr-gal-2',
            speakerId: 'gallagher',
            mood: 'neutral',
            style: 'speech',
            text: 'My desk logs the main badge doors. What happens back by the technician lockers is outside my camera arc.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c4-pr-gal-fb-1',
        speakerId: 'gallagher',
        mood: 'neutral',
        style: 'speech',
        text: 'Does not match anything in my security cage. Sign the ledger and keep moving.',
      },
    ],
  },

  // ── PHASE 3, ZONE 5: QUENCH BAY (ADJOURNMENT — MEET HANA + QV-912 GASKET + CALIPER NOTE)
  {
    id: 'c4_quench_bay',
    name: 'Lower Quench Bay (QV-912)',
    shortName: 'Quench Bay',
    subtitle: 'Emergency short-stop inhibitor manifold beneath Reactor CSTR-9',
    backdropImage: ASSETS.c4QuenchBayBg,
    objectPosition: 'center center',
    presentNpcId: 'takahashi',
    investigationPhase: 3,
    entryDialogue: [
      {
        id: 'c4-z5-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'September 23, 2024 · 03:20 PM\nApex Elastomers — Lower Quench Bay (Emergency Adjournment)',
      },
      {
        id: 'c4-z5-ent-2',
        speakerId: 'takahashi',
        mood: 'shocked',
        style: 'speech',
        text: 'Alex! Maya!',
      },
      {
        id: 'c4-z5-ent-2-b',
        speakerId: 'takahashi',
        mood: 'shocked',
        style: 'speech',
        text: 'I heard the Safety Board just subpoenaed Leo Alvarez for Session 3!',
      },
      {
        id: 'c4-z5-ent-2-c',
        speakerId: 'takahashi',
        mood: 'shocked',
        style: 'speech',
        text: 'He is sitting in that witness lounge staring at his boots like he already lost everything—please, listen to me before you paint him as a saboteur!',
      },
      {
        id: 'c4-z5-ent-3',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Slow down, Hana. Badge LA-409 unlocked the Valve Deck at 11:12 PM and signed out the 24-inch cheater bar two minutes later.',
      },
      {
        id: 'c4-z5-ent-3-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'We need hard facts, not guesses.',
      },
      {
        id: 'c4-z5-ent-4',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'Then look at Emergency Quench Valve QV-912 right behind me!',
      },
      {
        id: 'c4-z5-ent-4-b',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'I just pulled its gasket—and wait until you see which way it was cranked at 11:57 PM.',
      },
    ],
    hotspots: [
      {
        id: 'c4_hs_quench_gasket',
        label: 'Removed Quench Valve Gasket QV-912',
        sublabel: 'PTFE spiral seal ring',
        kind: 'valve',
        xPercent: 54,
        yPercent: 60,
        grantsEvidenceId: 'c4_ev_quench_gasket',
        dialogue: [
          {
            id: 'c4-hs-qv-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'This spiral-wound PTFE gasket has fresh radial tears sweeping counter-clockwise—full open!',
          },
          {
            id: 'c4-hs-qv-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Whoever reached QV-912 at 11:57 PM dumped the emergency inhibitor into CSTR-9!',
          },
          {
            id: 'c4-hs-qv-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Wait... Badge LA-409 swiped into this Quench Bay at 11:56 PM!',
          },
          {
            id: 'c4-hs-qv-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Why would the same man who throttled the flush valve risk his life to save the reactor?',
          },
        ],
      },
      {
        id: 'c4_hs_loto_station',
        label: 'Wall LOTO Tagout Station',
        sublabel: 'Padlocks & yellow lockout tags',
        kind: 'equipment',
        xPercent: 84,
        yPercent: 34,
        dialogue: [
          {
            id: 'c4-hs-lotost-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Rows of red safety padlocks and heavy yellow cardstock tags hanging neatly on the board.',
          },
          {
            id: 'c4-hs-lotost-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Every tag has a perforated warning stub at the bottom—that cardstock feels thick as luggage tags.',
          },
          {
            id: 'c4-hs-lotost-3',
            speakerId: 'takahashi',
            mood: 'neutral',
            style: 'speech',
            text: 'Safety rules require technicians to sign and tie one on before wrenching any critical line.',
          },
        ],
      },
      {
        id: 'c4_hs_bay_lockers',
        label: 'Lower Bay Gear Lockers',
        sublabel: 'Emergency PPE & valve keys',
        kind: 'equipment',
        xPercent: 15,
        yPercent: 52,
        dialogue: [
          {
            id: 'c4-hs-gear-1',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Chemical splash aprons, face shields, and long iron valve keys stacked inside these lockers.',
          },
          {
            id: 'c4-hs-gear-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Manual emergency quench valves take real shoulder weight to crack open when a reactor runs hot.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c4_talk_hana_quench',
        label: 'Ask Hana what she found in the Quench Bay',
        npcId: 'takahashi',
        subtleClueSummary: 'Hana hands over her torque card, mentions Leo panicked after an 11:05 PM call, and uploads the 09:20 PM archive.',
        grantsEvidenceId: 'c4_ev_caliper_note',
        dialogue: [
          {
            id: 'c4-tlk-hq-1',
            speakerId: 'takahashi',
            mood: 'sweating',
            style: 'speech',
            text: 'Take my caliper card, Alex.',
          },
          {
            id: 'c4-tlk-hq-1-b',
            speakerId: 'takahashi',
            mood: 'sweating',
            style: 'speech',
            text: 'And check the Locker Corridor next door—Leo came out of there at 11:10 PM white as a ghost after his phone rang.',
          },
          {
            id: 'c4-tlk-hq-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'A phone call right before he swiped onto the Valve Deck?',
          },
          {
            id: 'c4-tlk-hq-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'And wait—Hana, did you pull the pre-shift archive sample from Feed Drum D-901 too?',
          },
          {
            id: 'c4-tlk-hq-3',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'I just uploaded the pre-shift archive trace to your analytical bench!',
          },
          {
            id: 'c4-tlk-hq-3-b',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'Check it—and search the Locker Corridor before we return to the hearing room!',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c4_pres_hana_cardstock',
        acceptedEvidenceIds: ['c4_ev_lockout_tag', 'c4_ev_coercion_note'],
        dialogue: [
          {
            id: 'c4-pr-hana3-1',
            speakerId: 'takahashi',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            text: 'Wait a second—I know that matte yellow cardstock! That is Apex maintenance crib tag stock!',
          },
          {
            id: 'c4-pr-hana3-2',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'Look at the jagged tear edge, Alex! Check if it lines up straight against the locker-corridor slip!',
          },
          {
            id: 'c4-pr-hana3-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'thought',
            text: '(She is right—if those two torn edges interlock physically, we can prove they came from the exact same tag.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c4-pr-hana3-fb-1',
        speakerId: 'takahashi',
        mood: 'thinking',
        style: 'speech',
        text: 'Keep hunting, Alex—every minute counts before the Safety Board puts Leo on the stand.',
      },
    ],
  },

  // ── PHASE 3, ZONE 6: LOCKER CORRIDOR (COLLECT LOTO TAG + COERCION NOTE)
  {
    id: 'c4_locker_corridor',
    name: 'Night-Shift Locker Corridor',
    shortName: 'Locker Corridor',
    subtitle: 'Technician lockers, discarded lockout bin, and external corridor phone trunk',
    backdropImage: ASSETS.c4LockerCorridorBg,
    objectPosition: 'center center',
    presentNpcId: 'maya',
    investigationPhase: 3,
    unlockRequiresEvidenceIds: ['c4_ev_quench_gasket'],
    unlockRequiresTalkTopicIds: ['c4_talk_hana_quench'],
    unlockDialogue: [
      {
        id: 'c4-unl-lc-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'We have the quench gasket and Hana\'s lead about that 11:10 PM phone call!',
      },
      {
        id: 'c4-unl-lc-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let us head into the Night-Shift Locker Corridor right now and check around Locker #409.',
      },
    ],
    entryDialogue: [
      {
        id: 'c4-z6-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'September 23, 2024 · 03:45 PM\nApex Elastomers — Night-Shift Locker Corridor',
      },
      {
        id: 'c4-z6-ent-2',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'The corridor is completely quiet...',
      },
      {
        id: 'c4-z6-ent-2-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Locker #409 has Leo’s nameplate on it, and the metal waste bin beside the bench still has yesterday’s shift trash.',
      },
    ],
    hotspots: [
      {
        id: 'c4_hs_lockout_tag',
        label: 'Torn Yellow Lockout Tag #LOTO-912',
        sublabel: 'Discarded in waste chute',
        kind: 'equipment',
        xPercent: 29,
        yPercent: 59,
        grantsEvidenceId: 'c4_ev_lockout_tag',
        dialogue: [
          {
            id: 'c4-hs-loto-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Look inside the waste chute—a yellow danger lockout tag signed "L. Alvarez · 11:17 PM" for FV-904!',
          },
          {
            id: 'c4-hs-loto-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'His handwriting is shaking so hard the pen double-stuttered.',
          },
          {
            id: 'c4-hs-loto-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'A Lockout-Tagout tag is a technician’s personal safety seal—nobody is supposed to touch a locked valve without their sign-off, and you never dump one in a chute with the warning corner torn jaggedly off!',
          },
          {
            id: 'c4-hs-loto-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us examine both sides closely.',
          },
        ],
      },
      {
        id: 'c4_hs_coercion_note',
        label: 'Crumpled Thermal Slip in Waste Bin',
        sublabel: 'Block-printed anonymous note',
        kind: 'log',
        xPercent: 78,
        yPercent: 79,
        grantsEvidenceId: 'c4_ev_coercion_note',
        dialogue: [
          {
            id: 'c4-hs-note-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Alex! Beneath the lockout tag—there is a crumpled thermal slip printed in block letters!',
          },
          {
            id: 'c4-hs-note-1-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Wait... "Throttle FV-904, sign the sheet, and take the fall — or your sister loses her clinic coverage tomorrow"?!',
          },
          {
            id: 'c4-hs-note-2',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Somebody threatened Leo’s sister to force him onto that deck!',
          },
          {
            id: 'c4-hs-note-2-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'And look at the reverse side—there is an encrypted relay code with zero sender ID.',
          },
          {
            id: 'c4-hs-note-2-c',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Examine it closely before we head back to court!',
          },
        ],
      },
      {
        id: 'c4_hs_wall_phone',
        label: 'Corridor Wall Intercom Phone',
        sublabel: 'Internal plant line handset',
        kind: 'instrument',
        xPercent: 88,
        yPercent: 42,
        dialogue: [
          {
            id: 'c4-hs-phone-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'An old corded plant intercom bolted right by the locker bend—and not a single security camera in sight.',
          },
          {
            id: 'c4-hs-phone-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Internal handsets ring straight from any desk extension in the facility without showing a caller number.',
          },
          {
            id: 'c4-hs-phone-3',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'speech',
            text: 'If someone wanted to corner a tired night-shift tech in private, this quiet hallway would be the spot.',
          },
        ],
      },
    ],
    talkTopics: [],
    presentReactions: [
      {
        id: 'c4_pres_maya_torn',
        acceptedEvidenceIds: ['c4_ev_lockout_tag', 'c4_ev_coercion_note'],
        dialogue: [
          {
            id: 'c4-pr-maya4-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Look closely at the torn cardstock edge, Alex—the grain looks strikingly familiar.',
          },
          {
            id: 'c4-pr-maya4-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Once we have both torn pieces in hand, let us line up the edges side by side!',
          },
        ],
      },
      {
        id: 'c4_pres_maya_gasket',
        acceptedEvidenceIds: ['c4_ev_quench_gasket', 'c4_ev_caliper_note'],
        dialogue: [
          {
            id: 'c4-pr-maya4-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'That quench evidence backs up Hana’s timeline. Let us finish checking Leo’s locker before court.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c4-pr-maya4-fb-1',
        speakerId: 'maya',
        mood: 'neutral',
        style: 'speech',
        text: 'Good to double-check our folder, Alex. Let us inspect every detail in this corridor before we head back.',
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// READY-FOR-HEARING & LOBBY DIALOGUES (3 HEARINGS)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_READY_H1_DIALOGUE: DialogueLine[] = [
  {
    id: 'c4-rdy1-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'We only have two exhibits from the quarantined deck—Flush Valve FV-904 and the Barrier Strip-Chart—but both already blow Sterling’s "routine wear" story apart!',
  },
  {
    id: 'c4-rdy1-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'And we logged every torque and caliper finding on FV-904 on the hardware bench. Let us head to the Board Hearing Room.',
  },
];

export const CASE_04_READY_H2_DIALOGUE: DialogueLine[] = [
  {
    id: 'c4-rdy2-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Forged QA Certificate, spiked styrene monomer, a brass shim jamming PRV-909, and Badge LA-409 swiping onto the deck at 11:12 PM...',
  },
  {
    id: 'c4-rdy2-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Every thread points straight toward someone on the midnight roster.',
  },
  {
    id: 'c4-rdy2-2-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Let us walk into the reconvened session and force the truth onto the record.',
  },
];

export const CASE_04_READY_H3_DIALOGUE: DialogueLine[] = [
  {
    id: 'c4-rdy3-1',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Alex... we found the lockout tag, the emergency quench gasket, the pre-shift drum archive, AND that chilling threat slip.',
  },
  {
    id: 'c4-rdy3-1-b',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Leo Alvarez is going to be waiting on that witness stand.',
  },
  {
    id: 'c4-rdy3-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'We owe it to the crew—and to Leo—to uncover every single fact without flinching. Let us finish this.',
  },
];

export const CASE_04_HEARING1_LOBBY: DialogueLine[] = [
  {
    id: 'c4-lob1-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 09:00 AM\nCSB Safety Hearing Room — Opening Session',
  },
  {
    id: 'c4-lob1-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'This CSB Safety Hearing into the Apex Elastomers Reactor CSTR-9 seal excursion is now in session.',
  },
  {
    id: 'c4-lob1-2-b',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    text: 'Counsel Sterling, call your first witness.',
  },
  {
    id: 'c4-lob1-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'With pleasure, Chair Morales.',
  },
  {
    id: 'c4-lob1-3-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Apex Elastomers calls Night Shift Supervisor Nora Castellanos to explain why a worn seal valve tripped at 11:58 PM.',
  },
  {
    id: 'c4-lob1-3-c',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    text: 'A "worn seal valve," Counsel? Funny how every safety failure looks like ordinary fatigue until we put the metal under a lens.',
  },
  {
    id: 'c4-lob1-3-d',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'I read every page of this retainer myself, Mr. Chen—feel free to test my steel.',
  },
  {
    id: 'c4-lob1-4',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(We have the deck evidence and our hardware scans ready. Let us hear Ms. Castellanos out and see where her story cracks.)',
  },
];

export const CASE_04_HEARING2_LOBBY: DialogueLine[] = [
  {
    id: 'c4-lob2-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 01:30 PM\nCSB Safety Hearing Room — Reconvened Session',
  },
  {
    id: 'c4-lob2-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'The Board reconvenes.',
  },
  {
    id: 'c4-lob2-2-b',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    text: 'Following this morning’s proof that Valve FV-904 was mechanically forced shut, we now examine the monomer chemistry and midnight deck access.',
  },
  {
    id: 'c4-lob2-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Let us clear the air swiftly.',
  },
  {
    id: 'c4-lob2-3-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'First, Senior Chemist Dr. Soren Lindqvist will confirm Batch #P9-2209 met every safety specification—and then Security Lead Gallagher will account for every door in the wing.',
  },
  {
    id: 'c4-lob2-4',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    text: 'We already pulled the raw chromatograms from Dr. Lindqvist’s own bench, Counsel—let us see if his certificate still holds up.',
  },
  {
    id: 'c4-lob2-5',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Psst, Alex—look at Gallagher waiting by the back rail; he keeps rubbing his wrist like he is dreading his turn.',
  },
];

export const CASE_04_HEARING3_LOBBY: DialogueLine[] = [
  {
    id: 'c4-lob3-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 04:30 PM\nCSB Safety Hearing Room — Session 3',
  },
  {
    id: 'c4-lob3-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'Session 3 is called to order.',
  },
  {
    id: 'c4-lob3-2-b',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    text: 'Pursuant to the Board’s emergency subpoena, Senior Polymerization Technician Leo Alvarez will now take the stand.',
  },
  {
    id: 'c4-lob3-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Thank you, Chair Morales. Badge LA-409 entered the Valve Deck at 11:12 PM and signed out the exact wrench that crushed FV-904.',
  },
  {
    id: 'c4-lob3-3-b',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Let us hear the truth from Mr. Alvarez himself.',
  },
  {
    id: 'c4-lob3-3-c',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'A badge swipe at 11:12 PM and an emergency quench at 11:57 PM do not tell the same story, Counsel.',
  },
  {
    id: 'c4-lob3-3-d',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Which is precisely why I want Mr. Alvarez answering under oath rather than letting rumors decide his fate.',
  },
  {
    id: 'c4-lob3-4',
    speakerId: 'alvarez',
    mood: 'sweating',
    style: 'speech',
    text: 'I... I swear to tell the truth, Chair Morales.',
  },
  {
    id: 'c4-lob3-5',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'thought',
    text: '(Look at Leo’s hands trembling on the railing... Alex, something terrible is forcing him to hide the truth!)',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// MID-CASE RECESS DIALOGUES (1 -> 2 AND 2 -> 3 ADJOURNMENT)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_MID_DIALOGUE_1_TO_2: DialogueLine[] = [
  {
    id: 'c4-mid12-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 11:45 AM\nApex Elastomers — Hearing Recess Corridor',
  },
  {
    id: 'c4-mid12-2',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Two items from the deck—and we completely demolished Sterling’s "routine wear" story!',
  },
  {
    id: 'c4-mid12-2-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Chair Morales opened up the Polymer Analytical Lab AND the Security Desk!',
  },
  {
    id: 'c4-mid12-3',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Do not celebrate yet.',
  },
  {
    id: 'c4-mid12-3-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Somebody forced Flush Valve FV-904 shut at 11:44 PM—and we still do not know why CSTR-9 pressurized so violently or why the overhead relief valve stayed quiet.',
  },
  {
    id: 'c4-mid12-4',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Then let us hit the Polymer Analytical Lab first and compare Dr. Lindqvist’s QA certificate straight against the raw monomer samples!',
  },
  {
    id: 'c4-mid12-5',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Well played on FV-904, Mr. Chen—though do not expect Dr. Lindqvist’s analytical chemistry to fold as easily as a shift supervisor.',
  },
  {
    id: 'c4-mid12-6',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'We never rely on witnesses folding, Counsel—only on whether their numbers match the bottle.',
  },
];

export const CASE_04_MID_DIALOGUE_2_TO_3: DialogueLine[] = [
  {
    id: 'c4-mid23-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 03:05 PM\nApex Elastomers — Emergency Adjournment',
  },
  {
    id: 'c4-mid23-2',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Chair Morales actually granted our subpoena to summon Leo Alvarez... Alex, do you really think Leo sabotaged CSTR-9?',
  },
  {
    id: 'c4-mid23-3',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Badge LA-409 swiped onto the deck at 11:12 PM and signed out the 24-inch cheater bar at 11:14 PM.',
  },
  {
    id: 'c4-mid23-3-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Those are hard facts—yet Hana swore he would never endanger the crew, and he also swiped into the Quench Bay at 11:56 PM.',
  },
  {
    id: 'c4-mid23-3-c',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'I hate the thought of putting a terrified technician under the spotlight if someone else is pulling strings behind him.',
  },
  {
    id: 'c4-mid23-4',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Then we use this adjournment to search the Lower Quench Bay and the Locker Corridor before Leo takes the stand!',
  },
  {
    id: 'c4-mid23-4-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Something does not add up.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 11 CROSS-EXAMINATIONS: HEARING 1 (3) + HEARING 2 (3) + HEARING 3 (5)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_CROSS_EXAMINATIONS: CrossExaminationChallenge[] = [
  // ═══════════════════════════════════════════════════════════════════════════
  // HEARING 1 — 3 CROSS-EXAMINATIONS (PLAYER HAS ONLY 2 EXHIBITS!)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── CE 1 (INDEX 0): NORA CASTELLANOS (ROUTINE WEAR LIE -> FV-904 + PHYSICAL WORKBENCH)
  {
    id: 'c4_ce1_castellanos_wear',
    hearingIndex: 0,
    hearingNumber: 1,
    witnessId: 'castellanos',
    witnessRole: 'Night Shift Supervisor · Wing Nine',
    title: 'Midnight Seal Failure',
    transitionTag: 'Witness Nora Castellanos',
    introDialogue: [
      {
        id: 'c4-ce1-int-1',
        speakerId: 'castellanos',
        speakerNameOverride: '???',
        introducesCharacterId: 'castellanos',
        mood: 'confident',
        style: 'speech',
        text: 'Nora Castellanos, Night Shift Supervisor for Polymerization Wing Nine. I oversaw the midnight crew on September 22.',
      },
      {
        id: 'c4-ce1-int-2',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Ms. Castellanos, please inform the Board what caused Flush Valve FV-904 to fail just before midnight.',
      },
    ],
    statements: [
      {
        id: 'c4_ce1_s1',
        text: 'Reactor CSTR-9 ran smoothly throughout my evening shift with every safety gauge in the green.',
        pressDialogue: [
          {
            id: 'c4-ce1-p1-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you personally inspect the barrier seal flush loop during your shift walk?',
          },
          {
            id: 'c4-ce1-p1-2',
            speakerId: 'castellanos',
            mood: 'neutral',
            style: 'speech',
            text: 'At 10:30 PM, yes. The deck console read 88 psi steady and the handwheel on FV-904 looked completely normal.',
          },
        ],
      },
      {
        id: 'c4_ce1_s2',
        text: 'Flush Valve FV-904 simply wore out from ordinary handwheel fatigue and vibration—nobody used heavy tools on it.',
        pressDialogue: [
          {
            id: 'c4-ce1-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are certain zero heavy wrenches or cheater bars ever touched FV-904?',
          },
          {
            id: 'c4-ce1-p2-2',
            speakerId: 'castellanos',
            mood: 'confident',
            style: 'speech',
            text: 'Positive. That stainless stem fatigued naturally over months of handwheel turns.',
          },
          {
            id: 'c4-ce1-p2-2-b',
            speakerId: 'castellanos',
            mood: 'confident',
            style: 'speech',
            text: 'No wrench marks, no forced closure.',
          },
          {
            id: 'c4-ce1-p2-3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Continuous pump vibration stresses stainless stems every day in polymer plants, Mr. Chen—not every broken valve is a crime scene!',
          },
          {
            id: 'c4-ce1-p2-4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Stainless steel knows the difference between six months of vibration and a 24-inch cheater bar, Counsel.',
          },
        ],
      },
      {
        id: 'c4_ce1_s3',
        text: 'When the mist alarm tripped at 11:58 PM, I ordered immediate evacuation and sealed the upper deck.',
        pressDialogue: [
          {
            id: 'c4-ce1-p3-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Who pulled Flush Valve FV-904 off the pipe for inspection this morning?',
          },
          {
            id: 'c4-ce1-p3-2',
            speakerId: 'castellanos',
            mood: 'neutral',
            style: 'speech',
            text: 'Seal engineer Hana Takahashi unbolted it at dawn and tagged it cleanly on her bench.',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce1-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Did you hear how smoothly she brushed that off? Almost like she rehearsed that exact speech before walking in.',
      },
      {
        id: 'c4-ce1-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Smooth answers rarely survive contact with physical evidence. Let us test every line of her story.',
      },
    ],
    targetStatementId: 'c4_ce1_s2',
    acceptedEvidenceIds: ['c4_ev_flush_valve'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce1-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce1-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Listen closely to how Ms. Castellanos explains what wore out on the upper deck—does that match what we saw up close?',
      'Check her claim blaming ordinary handwheel fatigue, and compare it against the removed hardware from the Seal Shop.',
      'Present Flush Valve FV-904 on her second statement, then inspect the stem under the Metallurgy or Visual Macro lens.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce1-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Ordinary handwheel wear?! Take one look at Flush Valve FV-904 itself, Ms. Castellanos!',
      },
      {
        id: 'c4-ce1-ok-2',
        speakerId: 'castellanos',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Wh-what?! Those deep scars across the valve housing—',
      },
      {
        id: 'c4-ce1-ok-3',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Now hold on—surface scarring happens during emergency disassembly or thermal stress!',
      },
      {
        id: 'c4-ce1-ok-3-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Prove to this Board that a mechanical wrench actually forced that valve closed!',
      },
      // 3-beat follow-up lead-in rule
      {
        id: 'c4-ce1-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Mr. Sterling raises a fair engineering question.',
      },
      {
        id: 'c4-ce1-ok-4-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Mr. Chen, show this Board structural proof that Flush Valve FV-904 was forced shut.',
      },
      {
        id: 'c4-ce1-ok-5',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'The steel surface tells the whole story once you inspect it closely, Alex!',
      },
      {
        id: 'c4-ce1-ok-6',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Look closely at the valve steel itself, Chair Morales—metal never lies!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_physical',
        promptTitle: 'Pinpoint Forced Closure Defect on FV-904',
        promptInstruction:
          'Inspect Flush Valve FV-904 on the Physical Hardware Bench and submit the structural defect proving deliberate forced closure.',
        buttonLabel: 'Open Hardware Bench',
        acceptedIds: ['c4_def_fv_twist', 'c4_def_fv_wrench'],
        wrongFeedback:
          'Overruled! That finding does not prove deliberate forced closure on Flush Valve FV-904. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce1-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: 'Zero fatigue striations!',
          },
          {
            id: 'c4-ce1-fu-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'The steel grain spirals 24.2 degrees clockwise under deep 24-inch cheater bar teeth marks—someone wrenched FV-904 shut by brute force!',
          },
          {
            id: 'c4-ce1-fu-2',
            speakerId: 'castellanos',
            mood: 'sweating',
            style: 'speech',
            text: 'Ghh—! Even if someone cranked that valve hard, it could not have happened until the midnight surge itself!',
          },
          {
            id: 'c4-ce1-fu-3',
            speakerId: 'judge',
            mood: 'neutral',
            style: 'speech',
            text: 'Then explain your midnight pressure timeline on the record, Ms. Castellanos.',
          },
        ],
      },
    ],
  },

  // ── CE 2 (INDEX 1): NORA CASTELLANOS (TIMELINE LIE -> STRIP-CHART + CALIPER COLLAR DEFECT)
  {
    id: 'c4_ce2_castellanos_timeline',
    hearingIndex: 1,
    hearingNumber: 1,
    witnessId: 'castellanos',
    witnessRole: 'Night Shift Supervisor · Wing Nine',
    title: 'Barrier Seal Pressure Timeline',
    transitionTag: 'Continued: Nora Castellanos',
    introDialogue: [
      {
        id: 'c4-ce2-int-1',
        speakerId: 'castellanos',
        mood: 'sweating',
        style: 'speech',
        text: 'Fine—maybe someone over-torqued FV-904 during panic! Either way, the barrier seal loop never lost pressure until 11:58 PM!',
      },
    ],
    statements: [
      {
        id: 'c4_ce2_s1',
        text: 'After my 10:30 PM deck walk, I monitored the CSTR-9 barrier seal display from the shift booth.',
        pressDialogue: [
          {
            id: 'c4-ce2-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you hear any low-flow chime from the seal console between 11:30 PM and midnight?',
          },
          {
            id: 'c4-ce2-p1-2',
            speakerId: 'castellanos',
            mood: 'sweating',
            style: 'speech',
            text: 'Not a single beep! If pressure had dipped early, an alarm would have echoed through the booth.',
          },
        ],
      },
      {
        id: 'c4_ce2_s2a',
        text: 'Neither the deck console nor the auxiliary relay logged any pressure trouble during the eleven o’clock hour.',
        pressDialogue: [
          {
            id: 'c4-ce2-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait a second—you are swearing that barrier seal pressure never dropped at all during the eleven o’clock hour?',
          },
          {
            id: 'c4-ce2-p2a-2',
            speakerId: 'castellanos',
            mood: 'confident',
            style: 'speech',
            text: 'Not a single pound!',
          },
          {
            id: 'c4-ce2-p2a-2-b',
            speakerId: 'castellanos',
            mood: 'confident',
            style: 'speech',
            text: 'Barrier seal flush pressure held rock-steady at 88 psi right up until the 11:58 PM excursion—put that down in ink!',
          },
          {
            id: 'c4-ce2-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            shout: 'TESTIMONY_UPDATED',
            sfx: 'chime',
            text: 'She just swore to an exact 88 psi flatline all the way to 11:58 PM! Let us test that new claim against our records!',
          },
        ],
        unlocksStatementId: 'c4_ce2_s2',
      },
      {
        id: 'c4_ce2_s3',
        text: 'Whoever opened the emergency quench afterwards must have panicked and bent the flush valve by mistake.',
        pressDialogue: [
          {
            id: 'c4-ce2-p3-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You think someone bent FV-904 AFTER the 11:58 PM seal failure?',
          },
          {
            id: 'c4-ce2-p3-2',
            speakerId: 'castellanos',
            mood: 'sweating',
            style: 'speech',
            text: 'Yes! Because nothing was wrong with the flush loop before 11:58 PM!',
          },
        ],
      },
      {
        id: 'c4_ce2_s2',
        unlockedByPressStatementId: 'c4_ce2_s2a',
        text: 'Barrier seal flush pressure held rock-steady at 88 psi right up until the 11:58 PM excursion!',
        pressDialogue: [
          {
            id: 'c4-ce2-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Rock-steady at 88 psi for the entire eleven o’clock hour—not even a brief dip before midnight?',
          },
          {
            id: 'c4-ce2-p2-2',
            speakerId: 'castellanos',
            mood: 'confident',
            style: 'speech',
            text: 'Not a single pound dropped until 11:58 PM! That proves nobody touched FV-904 earlier in the shift!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce2-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'She shifted gears fast the second the stem damage came out. Now she is staking everything on midnight itself.',
      },
      {
        id: 'c4-ce2-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'When a witness retreats to a strict timeline, the timeline is usually the next thing to crack.',
      },
    ],
    targetStatementId: 'c4_ce2_s2',
    acceptedEvidenceIds: ['c4_ev_shift_strip'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce2-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce2-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'She is keeping her timeline claim broad about the eleven o’clock hour. Try pressing her on whether any pressure trouble happened before midnight!',
      'Press her second statement to pin her down on an exact 88 psi timeline, then compare that new claim against our Polymerization Deck record.',
      'Press Statement 2 to add her 88 psi claim, then present the Barrier Seal Flush Strip-Chart on Statement 4 and check FV-904’s lower seal clearance under the Caliper & Spec lens.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce2-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Rock-steady until 11:58 PM?! Read your own Barrier Seal Flush Strip-Chart!',
      },
      {
        id: 'c4-ce2-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'At 11:44 PM—fourteen full minutes BEFORE the 11:58 PM excursion—flush pressure plunged from 88.2 psi to 41.0 psi, and the backup relay tape shows the low-flow alarm was silenced eight seconds later!',
      },
      {
        id: 'c4-ce2-ok-3',
        speakerId: 'castellanos',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'W-what?! Eleven-forty-four?!',
      },
      {
        id: 'c4-ce2-ok-3-b',
        speakerId: 'castellanos',
        mood: 'shocked',
        style: 'speech',
        text: 'Nobody told me the auxiliary relay logged a drop—maybe a momentary pump hiccup choked the line!',
      },
      {
        id: 'c4-ce2-ok-3-c',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'A fair engineering point, Chair Morales—a transient pump dip drops line pressure just as quickly as a closed valve!',
      },
      {
        id: 'c4-ce2-ok-3-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'A transient pump dip does not leave permanent internal deformation inside a stainless valve body, Counsel!',
      },
      // 3-beat follow-up lead-in rule
      {
        id: 'c4-ce2-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Could a momentary pump hiccup cause that 11:44 PM collapse, Mr. Chen—or does the valve hardware itself prove the line was mechanically pinched shut?',
      },
      {
        id: 'c4-ce2-ok-5',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'A pump hiccup would never leave a permanent mechanical clearance mark inside the valve body, Alex!',
      },
      {
        id: 'c4-ce2-ok-6',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Not a pump hiccup, Chair Morales—let the valve’s own tolerances answer Ms. Castellanos!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_physical',
        promptTitle: 'Verify Pinched Seat Clearance on FV-904',
        promptInstruction:
          'Inspect Flush Valve FV-904 on the Physical Hardware Bench and submit the dimensional finding proving the flow path was mechanically pinched shut.',
        buttonLabel: 'Open Hardware Bench',
        acceptedIds: ['c4_def_fv_seal'],
        wrongFeedback:
          'Overruled! That reading does not establish mechanical pinching of the flow path on FV-904. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce2-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: 'The lower seal collar was crushed 1.40 millimeters past its OEM stop—choking flush flow to 41 psi at 11:44 PM and cooking the shaft seal over fourteen agonizing minutes!',
          },
          {
            id: 'c4-ce2-fu-2',
            speakerId: 'castellanos',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'N-no! I swear I did not silence any alarm!',
          },
          {
            id: 'c4-ce2-fu-2-b',
            speakerId: 'castellanos',
            mood: 'breakdown',
            style: 'speech',
            text: 'Someone else must have crept onto that deck between 10:30 and 11:44 PM!',
          },
          {
            id: 'c4-ce2-fu-3',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            sfx: 'gavel',
            text: 'Ms. Castellanos is excused for now.',
          },
          {
            id: 'c4-ce2-fu-3-b',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            text: 'Counsel Sterling, if someone mechanically jammed FV-904 before 11:44 PM, let us hear from the engineer who pulled that valve—Hana Takahashi.',
          },
        ],
      },
    ],
  },

  // ── CE 3 (INDEX 2): HANA TAKAHASHI (CUSTODY & EMERGENCY QUENCH WINDOW -> ADJOURNS HEARING 1)
  {
    id: 'c4_ce3_hana_custody',
    hearingIndex: 2,
    hearingNumber: 1,
    witnessId: 'takahashi',
    witnessRole: 'Seal Diagnostics Engineer · Wing Nine',
    title: 'Seal Shop Custody & 11:57 PM Quench',
    transitionTag: 'Witness Hana Takahashi',
    introDialogue: [
      {
        id: 'c4-ce3-int-1',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'Hana Takahashi, Seal Diagnostics Engineer. I pulled Valve FV-904 at dawn and measured the twisted stem myself.',
      },
      {
        id: 'c4-ce3-int-2',
        speakerId: 'sterling',
        mood: 'neutral',
        style: 'speech',
        text: 'Ms. Takahashi, you claim the valve was tampered with before midnight.',
      },
      {
        id: 'c4-ce3-int-2-b',
        speakerId: 'sterling',
        mood: 'neutral',
        style: 'speech',
        text: 'Tell the Board whether anyone on the deck actually tried to intervene before the seal blew.',
      },
    ],
    statements: [
      {
        id: 'c4_ce3_s1',
        text: 'I locked the Seal Shop tool rack at 10:00 PM sharp—only night technicians with Wing Nine clearance can draw a 24-inch cheater bar.',
        pressDialogue: [
          {
            id: 'c4-ce3-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Does Security keep a written sheet whenever a Wing Nine technician signs out a heavy bar wrench after 10:00 PM?',
          },
          {
            id: 'c4-ce3-p1-2',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'Every single time! Security Lead Martin Gallagher guards both the electronic badge swipes and the tool sign-out clipboard.',
          },
        ],
      },
      {
        id: 'c4_ce3_s2',
        text: 'Flush Valve FV-904 was definitely forced closed deliberately—no fatigue, no accident.',
        pressDialogue: [
          {
            id: 'c4-ce3-p2-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Could a choked seal flush alone have over-pressurized CSTR-9 past 110 psi in fourteen minutes?',
          },
          {
            id: 'c4-ce3-p2-2',
            speakerId: 'takahashi',
            mood: 'thinking',
            style: 'speech',
            text: 'That is what bothers me, Alex!',
          },
          {
            id: 'c4-ce3-p2-2-b',
            speakerId: 'takahashi',
            mood: 'thinking',
            style: 'speech',
            text: 'Normally, a hot seal trips smoothly while Overhead Relief Valve PRV-909 lifts at 90 psi—unless the monomer chemistry itself went nuclear!',
          },
        ],
      },
      {
        id: 'c4_ce3_s3',
        text: 'And as far as the deck alarms show, nobody intervened on CSTR-9 until AFTER the 11:58 PM seal blowout.',
        pressDialogue: [
          {
            id: 'c4-ce3-p3-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you only check the main deck alarm console, Hana, or did you review any auxiliary records too?',
          },
          {
            id: 'c4-ce3-p3-2',
            speakerId: 'takahashi',
            mood: 'shocked',
            style: 'speech',
            text: 'Wait... I only saw the main deck log!',
          },
          {
            id: 'c4-ce3-p3-2-b',
            speakerId: 'takahashi',
            mood: 'shocked',
            style: 'speech',
            text: 'Why—did someone actually trigger an emergency system BEFORE 11:58 PM?!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce3-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Hana is clearly trying to help us piece this together, yet something in her account feels incomplete.',
      },
      {
        id: 'c4-ce3-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'She can only testify to what she saw on the main console. Let us check our records closely for anything she missed.',
      },
    ],
    targetStatementId: 'c4_ce3_s3',
    acceptedEvidenceIds: ['c4_ev_shift_strip'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce3-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce3-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hana seems sure nobody intervened until after midnight, because she only checked the main alarm console.',
      'Have we checked both sides of every record we collected on the Polymerization Deck?',
      'Present the Barrier Seal Flush Strip-Chart on Hana’s third statement to reveal the 11:57 PM auxiliary relay entry.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce3-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Someone DID intervene before 11:58 PM, Hana! Read the reverse auxiliary relay tape on the Barrier Strip-Chart!',
      },
      {
        id: 'c4-ce3-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'At 11:57:04 PM—fifty-four seconds before the shaft seal blew—somebody threw Manual Emergency Quench Valve QV-912 wide open!',
      },
      {
        id: 'c4-ce3-ok-3',
        speakerId: 'takahashi',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: '11:57 PM?! That explains why CSTR-9 did not detonate!',
      },
      {
        id: 'c4-ce3-ok-3-b',
        speakerId: 'takahashi',
        mood: 'shocked',
        style: 'speech',
        text: 'Somebody fought to save the reactor—while something else pushed it past 90 psi without Relief Valve PRV-909 ever lifting!',
      },
      {
        id: 'c4-ce3-ok-4',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'A-absurd! One stray relay timestamp proves nothing about monomer chemistry or relief hardware!',
      },
      {
        id: 'c4-ce3-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'It proves someone risked their life to dump emergency quench at 11:57 PM while CSTR-9 surged past 90 psi—and we need the lab and security logs to find out why!',
      },
    ],
    nextInvestigationPhaseAfter: 2,
    dismissHearingAfter: [
      {
        id: 'c4-ce3-dis-1',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        shake: 'light',
        text: 'On the contrary, Mr. Sterling.',
      },
      {
        id: 'c4-ce3-dis-1-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'With only two exhibits, Mr. Chen has disproved "routine wear," exposed an 11:44 PM forced closure, and uncovered an 11:57 PM emergency quench.',
      },
      {
        id: 'c4-ce3-dis-2',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'I am ordering an immediate recess and granting the investigators full warrants for the Polymer Analytical Lab and the Wing Security Desk.',
      },
      {
        id: 'c4-ce3-dis-2-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'We reconvene at 01:30 PM!',
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // HEARING 2 — 3 CROSS-EXAMINATIONS (ENDS WITH PRESENTING LEO'S PROFILE!)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── CE 4 (INDEX 3): DR. SOREN LINDQVIST (QA FORGERY -> QA REPORT/VIAL + CHEMICAL WORKBENCH)
  {
    id: 'c4_ce4_lindqvist_qa',
    hearingIndex: 3,
    hearingNumber: 2,
    witnessId: 'lindqvist',
    witnessRole: 'Senior Polymer QA Chemist',
    title: 'Batch #P9-2209 Monomer Certification',
    transitionTag: 'Witness Dr. Soren Lindqvist',
    introDialogue: [
      {
        id: 'c4-ce4-int-1',
        speakerId: 'lindqvist',
        mood: 'confident',
        style: 'speech',
        text: 'Dr. Soren Lindqvist, Senior Polymer QA Chemist. Let us dispense with wild chemical theories promptly.',
      },
      {
        id: 'c4-ce4-int-2',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Dr. Lindqvist, please assure the Board that the styrene monomer charged into CSTR-9 was fully stabilized and uncontaminated.',
      },
    ],
    statements: [
      {
        id: 'c4_ce4_s1',
        text: 'I personally tested Batch #P9-2209 at 09:40 PM and printed Certificate #P9-22 once—zero edits, zero reprints.',
        pressDialogue: [
          {
            id: 'c4-ce4-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You never went back to the QA workstation later that evening to revise or reprint that sheet?',
          },
          {
            id: 'c4-ce4-p1-2',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            text: 'N-no! Why would I reprint a clean passing certificate?!',
          },
          {
            id: 'c4-ce4-p1-2-b',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            text: 'The 09:40 PM sheet is the sole original!',
          },
          {
            id: 'c4-ce4-p1-3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Insinuating a twenty-year QA chemist altered his own certificate without hard lab data is reckless, Mr. Chen!',
          },
          {
            id: 'c4-ce4-p1-4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Good thing we checked the back of his certificate and the sample vial itself, Counsel.',
          },
        ],
      },
      {
        id: 'c4_ce4_s2a',
        text: 'Every parameter on Certificate #P9-22 passed Apex’s safety threshold before we cleared the feed transfer.',
        pressDialogue: [
          {
            id: 'c4-ce4-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Every parameter passed? Put the exact stabilizer and peroxide figures you certified for Batch #P9-2209 on the record, Doctor.',
          },
          {
            id: 'c4-ce4-p2a-2',
            speakerId: 'lindqvist',
            mood: 'confident',
            style: 'speech',
            text: 'Gladly! Batch #P9-2209 held a textbook 15.0 ppm TBC stabilizer with zero peroxide—completely immune to runaway polymerization!',
          },
          {
            id: 'c4-ce4-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            shout: 'TESTIMONY_UPDATED',
            sfx: 'chime',
            text: 'He just locked himself into 15.0 ppm TBC and zero peroxide under oath! Check his new statement, Alex!',
          },
        ],
        unlocksStatementId: 'c4_ce4_s2',
      },
      {
        id: 'c4_ce4_s3',
        text: 'Therefore, chemistry played zero role in CSTR-9’s midnight pressure climb.',
        pressDialogue: [
          {
            id: 'c4-ce4-p3-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait—did anyone else handle the monomer feed drum between your 09:40 PM test and midnight?',
          },
          {
            id: 'c4-ce4-p3-2',
            speakerId: 'lindqvist',
            mood: 'sweating',
            style: 'speech',
            text: 'That is Security’s concern, not mine! My numbers on Certificate #P9-22 speak for themselves!',
          },
        ],
      },
      {
        id: 'c4_ce4_s2',
        unlockedByPressStatementId: 'c4_ce4_s2a',
        text: 'Batch #P9-2209 held a textbook 15.0 ppm TBC stabilizer with zero peroxide—completely immune to runaway polymerization.',
        pressDialogue: [
          {
            id: 'c4-ce4-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'If TBC was truly 15.0 ppm and peroxide was zero, then the grab sample vial should be crystal clear—correct?',
          },
          {
            id: 'c4-ce4-p2-2',
            speakerId: 'lindqvist',
            mood: 'confident',
            style: 'speech',
            text: 'Obviously! Clear water-white monomer with a clean chromatogram matching every figure on Certificate #P9-22!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce4-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'He sounds awfully pleased with himself—almost like he assumes nobody bothered checking behind his signature.',
      },
      {
        id: 'c4-ce4-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Confidence is easy until the chemistry gets called into the room. Let us test his claims.',
      },
    ],
    targetStatementId: 'c4_ce4_s2',
    acceptedEvidenceIds: ['c4_ev_styrene_vial', 'c4_ev_qa_report'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce4-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce4-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Dr. Lindqvist is hiding behind a vague claim that "every parameter passed." Press him to put exact chemical numbers on the record!',
      'Press his second statement to force his stabilizer and peroxide claim into the testimony, then challenge that new line with lab proof.',
      'Press Statement 2 to add his 15.0 ppm TBC claim, then present the Styrene Sample Vial or QA Certificate #P9-22 on Statement 4 and flag the TBC discrepancy in the Chemical Audit.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce4-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Clear water-white monomer?!',
      },
      {
        id: 'c4-ce4-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Look at the rubbery polymer gel plug clinging inside Sample Vial #P9-2209—and the 10:34 PM manual override reprint stamped on the back of your own certificate!',
      },
      {
        id: 'c4-ce4-ok-2',
        speakerId: 'lindqvist',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'Gah—! Th-that gel could have formed in storage after midnight!',
      },
      {
        id: 'c4-ce4-ok-2-b',
        speakerId: 'lindqvist',
        mood: 'shocked',
        style: 'speech',
        text: 'You have zero laboratory proof that my 15.0 ppm TBC figure was falsified!',
      },
      {
        id: 'c4-ce4-ok-2-c',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Warm monomer can polymerize in a glass vial overnight, Chair Morales—unless Mr. Chen has raw analytical figures proving TBC was below spec, Dr. Lindqvist’s sheet stands!',
      },
      {
        id: 'c4-ce4-ok-2-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'We pulled the raw server records straight from Apex’s lab, Counsel—and Dr. Lindqvist’s printed sheet collapses on contact!',
      },
      // 3-beat follow-up lead-in rule
      {
        id: 'c4-ce4-ok-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'A serious accusation of falsified laboratory data, Mr. Chen.',
      },
      {
        id: 'c4-ce4-ok-3-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Show this Board proof that Dr. Lindqvist’s signed certificate contradicts the true measurements of Batch #P9-2209.',
      },
      {
        id: 'c4-ce4-ok-4',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'When you stack the signed report against the real measurements, one stabilizer figure collapses right off the page!',
      },
      {
        id: 'c4-ce4-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let the raw chemistry speak for itself, Dr. Lindqvist!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_chemical',
        promptTitle: 'Expose Forged Stabilizer Level',
        promptInstruction:
          'Compare Certificate #P9-22 against the raw chromatogram in the Chemical Discrepancy Audit and flag the falsified stabilizer measurement.',
        buttonLabel: 'Open Chemical Audit',
        acceptedIds: ['c4_chem_tbc'],
        wrongFeedback:
          'Overruled! That entry does not establish a falsified stabilizer reading on Certificate #P9-22. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce4-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: '1.8 ppm TBC—nearly nine times below ASTM safety limits!',
          },
          {
            id: 'c4-ce4-fu-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'You manually typed "15.0 ppm" at 10:34 PM to hide an unstabilized, peroxide-spiked batch!',
          },
          {
            id: 'c4-ce4-fu-2',
            speakerId: 'lindqvist',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'No—stop! If I had flagged a midnight hold on CSTR-9, corporate would have pinned the shutdown straight on my lab!',
          },
          {
            id: 'c4-ce4-fu-2-c',
            speakerId: 'lindqvist',
            mood: 'breakdown',
            style: 'speech',
            text: 'I only reprinted the sheet because my original 09:40 PM printout failed spec and I panicked!',
          },
          {
            id: 'c4-ce4-fu-2-d',
            speakerId: 'lindqvist',
            mood: 'breakdown',
            style: 'speech',
            text: 'I did NOT spike Drum D-901—someone else contaminated it before my run!',
          },
          {
            id: 'c4-ce4-fu-3',
            speakerId: 'judge',
            mood: 'neutral',
            style: 'speech',
            sfx: 'gavel',
            text: 'Your falsification of Certificate #P9-22 is entered into the record, Dr. Lindqvist. Step down.',
          },
          {
            id: 'c4-ce4-fu-3-b',
            speakerId: 'judge',
            mood: 'neutral',
            style: 'speech',
            text: 'Security Lead Martin Gallagher—take the stand immediately!',
          },
        ],
      },
    ],
  },

  // ── CE 5 (INDEX 4): MARTIN GALLAGHER (EMPTY DECK LIE -> BADGE LOG + PRV-909 PHYSICAL WORKBENCH)
  {
    id: 'c4_ce5_gallagher_access',
    hearingIndex: 4,
    hearingNumber: 2,
    witnessId: 'gallagher',
    witnessRole: 'Plant Security Lead · Wing Nine',
    title: 'Midnight Wing Access & Relief Hardware',
    transitionTag: 'Witness Martin Gallagher',
    introDialogue: [
      {
        id: 'c4-ce5-int-1',
        speakerId: 'gallagher',
        mood: 'confident',
        style: 'speech',
        text: 'Martin Gallagher, Plant Security Lead. I watched the Wing Nine access board all night on September 22.',
      },
      {
        id: 'c4-ce5-int-2',
        speakerId: 'sterling',
        mood: 'neutral',
        style: 'speech',
        text: 'Mr. Gallagher, tell the Board whether anyone had access to the Valve Deck or overhead relief manifold after 10:30 PM.',
      },
    ],
    statements: [
      {
        id: 'c4_ce5_s1',
        text: 'After Castellanos finished her 10:31 PM walk, the Valve Deck and Seal Shop stayed locked with zero badge swipes until midnight.',
        pressDialogue: [
          {
            id: 'c4-ce5-p1-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Not a single badge swipe between 10:31 PM and midnight—are you certain your access doors stayed completely quiet?',
          },
          {
            id: 'c4-ce5-p1-2',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'I... I already told you, nobody unauthorized crossed my doors!',
          },
          {
            id: 'c4-ce5-p1-2-b',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'Nobody entered that deck after 10:31 PM!',
          },
        ],
      },
      {
        id: 'c4_ce5_s2',
        text: 'Overhead Relief Valve PRV-909 stayed sealed and untouched—any pressure failure was purely Dr. Lindqvist’s bad chemistry.',
        pressDialogue: [
          {
            id: 'c4-ce5-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait—did you inspect PRV-909 before locking it inside your security hold cage this morning?',
          },
          {
            id: 'c4-ce5-p2-2',
            speakerId: 'gallagher',
            mood: 'neutral',
            style: 'speech',
            text: 'Looked like an ordinary heavy spring to me. Untouched 90-psi OEM hardware.',
          },
          {
            id: 'c4-ce5-p2-3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'And with Dr. Lindqvist already admitting a bad monomer batch, Mr. Chen, why are we still chasing phantom sabotage on an intact relief valve?',
          },
          {
            id: 'c4-ce5-p2-4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Because an intact 90-psi valve lifts before a 110-psi seal blows, Counsel—unless someone rigged it not to.',
          },
        ],
      },
      {
        id: 'c4_ce5_s3',
        text: 'So there is no mystery intruder on the midnight floor—just an accidental chemical boil-over.',
        pressDialogue: [
          {
            id: 'c4-ce5-p3-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are certain nobody signed out tools from your locker sheet during the eleven o’clock hour?',
          },
          {
            id: 'c4-ce5-p3-2',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'Not a soul! Move along, counselor!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce5-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Gallagher is talking like a brick wall, Alex—short sentences, clipped answers, hoping we move right past him.',
      },
      {
        id: 'c4-ce5-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'People who want a hearing over fast usually have something sitting right in front of them they hope we miss.',
      },
    ],
    targetStatementId: 'c4_ce5_s1',
    acceptedEvidenceIds: ['c4_ev_keycard_log'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce5-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce5-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Gallagher insists the entire wing stayed quiet and sealed after Supervisor Castellanos left. Did our visit to the Security Desk say otherwise?',
      'Check his opening statement against the access records we recovered at the Security Desk.',
      'Present the Night Badge & Tool Sign-Out Log on his first statement, then inspect PRV-909 on the Physical Hardware Bench.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce5-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Zero badge swipes after 10:31 PM?!',
      },
      {
        id: 'c4-ce5-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Your own Security Ledger logs Badge LA-409 unlocking the Valve Deck at 11:12 PM and the Seal Shop at 11:16 PM!',
      },
      {
        id: 'c4-ce5-ok-2',
        speakerId: 'gallagher',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'Urk—! Fine!',
      },
      {
        id: 'c4-ce5-ok-2-b',
        speakerId: 'gallagher',
        mood: 'shocked',
        style: 'speech',
        text: 'I left that line off my verbal summary because I did not want to jump to conclusions—but that still does not prove anyone tampered with the overhead relief valve!',
      },
      {
        id: 'c4-ce5-ok-2-c',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Precisely! A night-shift technician swiping into his own work area proves presence—NOT physical tampering with PRV-909!',
      },
      {
        id: 'c4-ce5-ok-2-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Then let us measure the relief spring Mr. Gallagher locked inside his own security cage, Counsel!',
      },
      // 3-beat follow-up lead-in rule
      {
        id: 'c4-ce5-ok-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Mr. Chen, you retrieved Relief Valve Spring PRV-909 from Mr. Gallagher’s hold cage.',
      },
      {
        id: 'c4-ce5-ok-3-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Show this Board physical proof of what disabled Relief Valve Spring PRV-909.',
      },
      {
        id: 'c4-ce5-ok-4',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'An untouched OEM relief spring would never measure like what we pulled from that cage, Alex!',
      },
      {
        id: 'c4-ce5-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Take a hard look at what was hidden inside your hold cage, Mr. Gallagher!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_physical',
        promptTitle: 'Expose Relief Valve PRV-909 Tampering',
        promptInstruction:
          'Inspect Relief Valve Spring PRV-909 on the Physical Hardware Bench and submit the defect proving it was disabled.',
        buttonLabel: 'Open Hardware Bench',
        acceptedIds: ['c4_def_prv_shim', 'c4_def_prv_setpoint'],
        wrongFeedback:
          'Overruled! That finding does not prove unauthorized tampering with Relief Valve Spring PRV-909. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce5-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: 'A hand-machined +6.5 millimeter brass preload shim wedged beneath PRV-909’s spring—raising relief lift from 90 psi to 118.4 psi, past the shaft seal’s 110 psi blowout limit!',
          },
          {
            id: 'c4-ce5-fu-2',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            text: 'A brass shim inside PRV-909?! Then this excursion was NOT negligence—somebody on the midnight floor deliberately sabotaged CSTR-9!',
          },
          {
            id: 'c4-ce5-fu-3',
            speakerId: 'judge',
            mood: 'neutral',
            style: 'speech',
            text: 'Mr. Gallagher, stop hedging!',
          },
          {
            id: 'c4-ce5-fu-3-b',
            speakerId: 'judge',
            mood: 'neutral',
            style: 'speech',
            text: 'Tell this Board clearly whose badge and signature unlocked the Valve Deck and drew that 24-inch wrench!',
          },
        ],
      },
    ],
  },

  // ── CE 6 (INDEX 5): MARTIN GALLAGHER (SUMMON WITNESS -> FINAL TAKE THAT PRESENTS LEO'S CHARACTER PROFILE!)
  {
    id: 'c4_ce6_gallagher_summon',
    hearingIndex: 5,
    hearingNumber: 2,
    witnessId: 'gallagher',
    witnessRole: 'Plant Security Lead · Wing Nine',
    title: 'Identity of Badge LA-409',
    transitionTag: 'Continued: Martin Gallagher',
    introDialogue: [
      {
        id: 'c4-ce6-int-1',
        speakerId: 'gallagher',
        mood: 'sweating',
        style: 'speech',
        text: 'Alright, alright! You want the straight truth?',
      },
      {
        id: 'c4-ce6-int-1-b',
        speakerId: 'gallagher',
        mood: 'sweating',
        style: 'speech',
        text: 'Somebody DID swipe onto the Valve Deck at 11:12 PM—I just cannot swear which technician used that wrench!',
      },
    ],
    statements: [
      {
        id: 'c4_ce6_s1',
        text: 'Security badges on Wing Nine get passed around all the time—an electronic swipe alone does not prove who held the card.',
        pressDialogue: [
          {
            id: 'c4-ce6-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Even if a badge were borrowed, does a borrower forge a handwritten signature right in front of your desk?',
          },
          {
            id: 'c4-ce6-p1-2',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'Well—no, I watch the tool clipboard myself! Only the technician standing at my window signs out a wrench.',
          },
        ],
      },
      {
        id: 'c4_ce6_s2a',
        text: 'Nobody stood at my security window during the eleven o’clock hour to draw heavy maintenance tools.',
        pressDialogue: [
          {
            id: 'c4-ce6-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Nobody? What about your handwritten tool locker clipboard—did you check every line from the eleven o’clock hour?',
          },
          {
            id: 'c4-ce6-p2a-2',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'Of course I did!',
          },
          {
            id: 'c4-ce6-p2a-2-b',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'The tool locker clipboard is completely blank for the eleven o’clock hour—so we have zero clue whom to subpoena next!',
          },
          {
            id: 'c4-ce6-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            shout: 'TESTIMONY_UPDATED',
            sfx: 'chime',
            text: 'He just swore the eleven o’clock tool clipboard is completely blank! Look closely at his new statement, Alex!',
          },
        ],
        unlocksStatementId: 'c4_ce6_s2',
      },
      {
        id: 'c4_ce6_s3',
        text: 'Until you name a concrete witness tied to that wrench, there is nobody left to summon for a third session.',
        pressDialogue: [
          {
            id: 'c4-ce6-p3-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'If we tie a specific name to that late-hour checkout, you will not be able to hide behind borrowed badges anymore.',
          },
          {
            id: 'c4-ce6-p3-2',
            speakerId: 'gallagher',
            mood: 'shocked',
            style: 'speech',
            text: 'Ghh—!',
          },
        ],
      },
      {
        id: 'c4_ce6_s2',
        unlockedByPressStatementId: 'c4_ce6_s2a',
        text: 'And the tool locker clipboard is blank for the eleven o’clock hour—so we have zero clue whom to subpoena next!',
        pressDialogue: [
          {
            id: 'c4-ce6-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Completely blank during the eleven o’clock hour? You are sure no wrench was signed out at your window?',
          },
          {
            id: 'c4-ce6-p2-2',
            speakerId: 'gallagher',
            mood: 'sweating',
            style: 'speech',
            text: 'I already told you—I do not recall witnessing any eleven o’clock checkout! If you say otherwise, prove it!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce6-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Wait... Gallagher stopped sounding arrogant and started sounding nervous.',
      },
      {
        id: 'c4-ce6-chat-1-b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Who is he trying so hard to shield?',
      },
      {
        id: 'c4-ce6-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Whoever he is protecting, we cannot leave a shadow hanging over this hearing. Let us examine his claims carefully.',
      },
    ],
    targetStatementId: 'c4_ce6_s2',
    acceptedEvidenceIds: ['c4_ev_keycard_log'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce6-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce6-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Gallagher is dodging the handwritten tool sheet by insisting nobody came to his window. Press him on the tool locker clipboard!',
      'Press his second statement to get his blank-clipboard claim on the record, then test it against the Security Desk ledger.',
      'Press Statement 2 to add his blank-clipboard claim, present the Night Badge & Tool Sign-Out Log on Statement 4, and summon the holder of Badge LA-409 from the Characters roster.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce6-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Blank?!',
      },
      {
        id: 'c4-ce6-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Look at the reverse tool sign-out sheet of your own Security Ledger—11:14 PM, 24-inch valve wrench bar checked out under Badge LA-409, witnessed with your own initials "M.G."!',
      },
      {
        id: 'c4-ce6-ok-2',
        speakerId: 'gallagher',
        mood: 'breakdown',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'Argh—! Alright!',
      },
      {
        id: 'c4-ce6-ok-2-b',
        speakerId: 'gallagher',
        mood: 'breakdown',
        style: 'speech',
        text: 'He came to my window at 11:14 PM pale as chalk and signed out the 24-inch bar!',
      },
      {
        id: 'c4-ce6-ok-2-c',
        speakerId: 'gallagher',
        mood: 'breakdown',
        style: 'speech',
        text: 'I did not want to drag a good kid’s name into a sabotage charge!',
      },
      {
        id: 'c4-ce6-ok-2-d',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Enough protecting "a good kid," Mr. Gallagher!',
      },
      {
        id: 'c4-ce6-ok-2-e',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'If Badge LA-409 drew the wrench that crippled CSTR-9, put his name on the subpoena list right now, Mr. Chen!',
      },
      // 3-beat follow-up lead-in rule for CHARACTER PROFILE SUMMON!
      {
        id: 'c4-ce6-ok-3',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Enough concealment!',
      },
      {
        id: 'c4-ce6-ok-3-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'Mr. Chen, formally identify the holder of Badge LA-409 so this Board may issue an emergency subpoena for Session 3!',
      },
      {
        id: 'c4-ce6-ok-4',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'We have to do this, Alex... Let us bring the technician behind Badge LA-409 in so we can finally hear his side of the story.',
      },
      {
        id: 'c4-ce6-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Chair Morales—here is the witness we must summon to testify in Session 3!',
      },
    ],
    followUpSteps: [
      {
        tool: 'case_file_profile',
        promptTitle: 'Summon the Holder of Badge LA-409',
        promptInstruction:
          'Select the witness tied to Badge LA-409 from the Case File Characters tab to issue an emergency subpoena.',
        buttonLabel: 'Summon Witness (Characters)',
        acceptedIds: ['alvarez'],
        wrongFeedback:
          'Overruled! That individual does not match Badge LA-409 on the Wing Nine security records. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce6-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: 'Senior Polymerization Technician Leo Alvarez—Badge LA-409!',
          },
          {
            id: 'c4-ce6-fu-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'He entered the Valve Deck at 11:12 PM, checked out the 24-inch wrench at 11:14 PM, and entered the Quench Bay at 11:56 PM!',
          },
          {
            id: 'c4-ce6-fu-2',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Bravo, Mr. Chen! You just handed this Board its prime suspect on a silver platter—a rogue night technician acting alone!',
          },
          {
            id: 'c4-ce6-fu-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Hold on, Sterling—we have NOT proven why Leo entered the Quench Bay at 11:56 PM!)',
          },
          {
            id: 'c4-ce6-fu-3-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(We need an adjournment to investigate before Leo takes the stand.)',
          },
        ],
      },
    ],
    nextInvestigationPhaseAfter: 3,
    dismissHearingAfter: [
      {
        id: 'c4-ce6-dis-1',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        shake: 'heavy',
        text: 'The Board hereby issues an emergency subpoena summoning Leo Alvarez to testify in Session 3.',
      },
      {
        id: 'c4-ce6-dis-1-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'To serve the summons and allow investigators to examine the Lower Quench Bay and Locker Corridor, this hearing is ADJOURNED until 04:30 PM!',
      },
    ],
  },

  // ═══════════════════════════════════════════════════════════════════════════
  // HEARING 3 — 5 CROSS-EXAMINATIONS (CLIMAX -> HANA OBJECTION! -> ANTI-CLIMAX NOT GUILTY!)
  // ═══════════════════════════════════════════════════════════════════════════

  // ── CE 7 (INDEX 6): LEO ALVAREZ (DENIES BEING ON DECK AFTER 10:30 PM -> LOTO TAG / BADGE LOG)
  {
    id: 'c4_ce7_alvarez_alibi',
    hearingIndex: 6,
    hearingNumber: 3,
    witnessId: 'alvarez',
    witnessRole: 'Senior Polymerization Technician',
    title: 'Leo Alvarez’s Midnight Whereabouts',
    transitionTag: 'Witness Leo Alvarez',
    introDialogue: [
      {
        id: 'c4-ce7-int-1',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Mr. Alvarez, let us keep this simple. Did you go anywhere near Reactor CSTR-9 after 10:30 PM on September 22?',
      },
      {
        id: 'c4-ce7-int-2',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'I... I already told the investigators this morning.',
      },
      {
        id: 'c4-ce7-int-2-b',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Listen to me carefully.',
      },
    ],
    statements: [
      {
        id: 'c4_ce7_s1',
        text: 'I finished my regular ten o’clock deck round and went straight down to the locker room to rest.',
        pressDialogue: [
          {
            id: 'c4-ce7-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did something happen inside the Locker Corridor around 11:05 PM, Leo?',
          },
          {
            id: 'c4-ce7-p1-2',
            speakerId: 'alvarez',
            mood: 'shocked',
            style: 'speech',
            text: 'N-no! Nothing happened down there!',
          },
          {
            id: 'c4-ce7-p1-2-b',
            speakerId: 'alvarez',
            mood: 'shocked',
            style: 'speech',
            text: 'Please—leave my locker and my family out of this!',
          },
        ],
      },
      {
        id: 'c4_ce7_s2a',
        text: 'I stayed downstairs in the Locker Corridor through the entire eleven o’clock hour without going back up to the Valve Deck.',
        pressDialogue: [
          {
            id: 'c4-ce7-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait a minute, Leo—are you swearing you did not sign a single valve lockout tag or touch Flush Valve FV-904 during the eleven o’clock hour?',
          },
          {
            id: 'c4-ce7-p2a-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'That’s right! I never signed any valve lockout tag or touched Flush Valve FV-904 during the eleven o’clock hour!',
          },
          {
            id: 'c4-ce7-p2a-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            shout: 'TESTIMONY_UPDATED',
            sfx: 'chime',
            text: 'He just went on the record denying any lockout tag or contact with FV-904! We have to confront that new statement, Alex.',
          },
        ],
        unlocksStatementId: 'c4_ce7_s2',
      },
      {
        id: 'c4_ce7_s3',
        text: 'Maybe somebody borrowed my keycard—I had nothing to do with the midnight excursion.',
        pressDialogue: [
          {
            id: 'c4-ce7-p3-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Leo... why are you lying so hard? Talk to us—we are trying to understand what happened to you.',
          },
          {
            id: 'c4-ce7-p3-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'Just drop it, Alex! You cannot help me—let me say my piece and go!',
          },
        ],
      },
      {
        id: 'c4_ce7_s2',
        unlockedByPressStatementId: 'c4_ce7_s2a',
        text: 'I never signed any valve lockout tag or touched Flush Valve FV-904 during the eleven o’clock hour.',
        pressDialogue: [
          {
            id: 'c4-ce7-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Not once during the entire eleven o’clock hour—you are certain your handwriting never went on any deck safety tag?',
          },
          {
            id: 'c4-ce7-p2-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'I swear I never signed a lockout tag that hour! I stayed away from FV-904!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce7-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'He is terrified, Alex—you can hear it in every word. He is practically begging us not to look closer.',
      },
      {
        id: 'c4-ce7-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'I know, Maya. Still, we cannot help him by letting a false alibi stand.',
      },
      {
        id: 'c4-ce7-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us examine what he just claimed.',
      },
    ],
    targetStatementId: 'c4_ce7_s2',
    acceptedEvidenceIds: ['c4_ev_lockout_tag', 'c4_ev_keycard_log'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce7-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce7-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Leo is keeping his alibi general—claiming he stayed downstairs all hour. Press him on whether he signed any deck paperwork!',
      'Press his second statement to get his denial about lockout tags on the record, then compare it to what we pulled from the Locker Corridor.',
      'Press Statement 2 to add his lockout tag denial, then present Torn Safety Lockout Tag #LOTO-912 (or the Night Badge Log) on Statement 4.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce7-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'You never signed a lockout tag at 11:17 PM?!',
      },
      {
        id: 'c4-ce7-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Then explain Lockout Tag #LOTO-912—pulled straight from the Locker Corridor bin with your trembling blue-ink signature right across FV-904!',
      },
      {
        id: 'c4-ce7-ok-2',
        speakerId: 'alvarez',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'N-no! You searched the locker waste bin?!',
      },
      {
        id: 'c4-ce7-ok-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Caught lying under oath! Badge LA-409, the 24-inch wrench, AND your own signed FV-904 lockout tag!',
      },
      {
        id: 'c4-ce7-ok-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Drop the act, Alvarez—confess what you did on that deck!',
      },
      {
        id: 'c4-ce7-ok-4',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Fine!! Stop digging—stop asking about anyone else!',
      },
      {
        id: 'c4-ce7-ok-4-b',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'I will tell you what happened... I messed up alone!',
      },
    ],
  },

  // ── CE 8 (INDEX 7): LEO ALVAREZ (CLAIMS SOLO ACCIDENTAL MISTAKE -> VIAL/QA + CHEMICAL WORKBENCH PEROXIDE)
  {
    id: 'c4_ce8_alvarez_mistake',
    hearingIndex: 7,
    hearingNumber: 3,
    witnessId: 'alvarez',
    witnessRole: 'Senior Polymerization Technician',
    title: 'Leo’s "Solo Mistake" Story',
    transitionTag: 'Continued: Leo Alvarez',
    introDialogue: [
      {
        id: 'c4-ce8-int-1',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Yes—I went up at 11:12 PM! I was exhausted from double shifts and made a terrible mechanical mistake all by myself.',
      },
      {
        id: 'c4-ce8-int-1-b',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'End the inquiry here!',
      },
    ],
    statements: [
      {
        id: 'c4_ce8_s1',
        text: 'I grabbed the 24-inch cheater bar because FV-904 felt stiff, and accidentally cranked it shut instead of open.',
        pressDialogue: [
          {
            id: 'c4-ce8-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are a six-year Senior Polymerization Tech, Leo!',
          },
          {
            id: 'c4-ce8-p1-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'You know clockwise closes a globe valve in your sleep—why did you force it 24 degrees past its stop?',
          },
          {
            id: 'c4-ce8-p1-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'I was dead tired! I panicked, silenced the 11:44 PM low-flow chime, and hid the tag in the bin!',
          },
        ],
      },
      {
        id: 'c4_ce8_s2',
        text: 'There was zero chemical foul play—nothing unauthorized was ever spiked into the monomer, it was just my botched valve turn!',
        pressDialogue: [
          {
            id: 'c4-ce8-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Zero chemical foul play? Are you sure a botched valve turn alone explains how violently Reactor CSTR-9 surged?',
          },
          {
            id: 'c4-ce8-p2-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'I am not covering for anyone! It was just a hot mechanical seal from my mistake—zero chemical initiator!',
          },
          {
            id: 'c4-ce8-p2-3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: 'If you are rejecting a veteran technician’s own admission of error, Mr. Chen, prove the monomer itself was compromised!',
          },
          {
            id: 'c4-ce8-p2-4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Gladly, Counsel—because the chemistry inside Batch #P9-2209 refuses to match a solo valve mistake.',
          },
        ],
      },
      {
        id: 'c4_ce8_s3',
        text: 'Blame me, suspend my license, and close this hearing right now!',
        pressDialogue: [
          {
            id: 'c4-ce8-p3-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait a second—why are you practically begging the Board to find you guilty?!',
          },
          {
            id: 'c4-ce8-p3-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'Just finish it, Alex! Please!',
          },
          {
            id: 'c4-ce8-p3-3',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: '...A veteran technician practically pleading to have his own license revoked. Unusual—yet instinct is not evidence, Mr. Chen.',
          },
          {
            id: 'c4-ce8-p3-3-b',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: 'Proceed on the record.',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce8-chat-1',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'Hold on... Leo is trying to shoulder the entire incident by himself—and Sterling did not even gloat about it!',
      },
      {
        id: 'c4-ce8-chat-1-b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'Something feels deeply off.',
      },
      {
        id: 'c4-ce8-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Nobody begs to be blamed unless they are hiding something bigger. Let us look closely at what his solo-mistake story leaves out.',
      },
    ],
    targetStatementId: 'c4_ce8_s2',
    acceptedEvidenceIds: ['c4_ev_styrene_vial', 'c4_ev_qa_report'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce8-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce8-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Leo claims the excursion was purely a mechanical valve error on his part. Does that match what we uncovered in the Polymer Lab?',
      'Challenge his second statement insisting nothing unauthorized entered the monomer batch.',
      'Present the Styrene Sample Vial or QA Certificate #P9-22 on his second statement, then flag the unauthorized peroxide spike in the Chemical Audit.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce8-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'A solo valve mistake?!',
      },
      {
        id: 'c4-ce8-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Batch #P9-2209 was already gelling into solid rubber inside the sample vial—because someone spiked the monomer with an illicit radical initiator!',
      },
      {
        id: 'c4-ce8-ok-2',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'An unauthorized initiator...',
      },
      {
        id: 'c4-ce8-ok-2-b',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'If you are asserting this excursion goes beyond a mechanical error, Mr. Chen, then identify the exact chemical agent on the record.',
      },
      {
        id: 'c4-ce8-ok-2-c',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'Do not leave this Board guessing.',
      },
      // 3-beat follow-up lead-in rule
      {
        id: 'c4-ce8-ok-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'For the official technical record, Mr. Chen—identify the unauthorized chemical agent detected inside Batch #P9-2209.',
      },
      {
        id: 'c4-ce8-ok-4',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'One prohibited spike jumps right out compared to Dr. Lindqvist’s clean sheet, Alex!',
      },
      {
        id: 'c4-ce8-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Here is the prohibited initiator hidden inside Batch #P9-2209, Chair Morales!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_chemical',
        promptTitle: 'Identify Prohibited Radical Initiator',
        promptInstruction:
          'Open the Chemical Discrepancy Audit Bench and flag the unauthorized radical initiator spiked into Batch #P9-2209.',
        buttonLabel: 'Open Chemical Audit',
        acceptedIds: ['c4_chem_peroxide'],
        wrongFeedback:
          'Overruled! That measurement does not identify the prohibited radical initiator spiked into Batch #P9-2209. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce8-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: '640 ppm Cumene Hydroperoxide—strictly banned in monomer storage!',
          },
          {
            id: 'c4-ce8-fu-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Whoever planned this excursion combined peroxide spiking, a brass PRV shim, and a shut flush valve!',
          },
          {
            id: 'c4-ce8-fu-2',
            speakerId: 'alvarez',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'FINE!! Then I did ALL of it!!',
          },
          {
            id: 'c4-ce8-fu-2-b',
            speakerId: 'alvarez',
            mood: 'breakdown',
            style: 'speech',
            text: 'I spiked the drum, I shimmed the spring, I crushed the valve!! Are you satisfied?!',
          },
          {
            id: 'c4-ce8-fu-3',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: '...Mr. Alvarez has just entered a full admission under oath.',
          },
          {
            id: 'c4-ce8-fu-3-b',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: 'Whatever is driving him, my duty as counsel is bound to the record—Chair Morales, hear his statement formally so this Board may weigh it properly.',
          },
        ],
      },
    ],
  },

  // ── CE 9 (INDEX 8): LEO ALVAREZ — THE CLIMAX! (FALSE CONFESSION -> CHAIR CLARA PREPARES GUILTY -> HANA "OBJECTION!" REVERSAL!)
  {
    id: 'c4_ce9_alvarez_climax',
    hearingIndex: 8,
    hearingNumber: 3,
    witnessId: 'alvarez',
    witnessRole: 'Senior Polymerization Technician',
    penaltyStance: 'solemn',
    title: 'Leo Alvarez’s "Confession"',
    transitionTag: 'Statement: Leo Alvarez',
    introDialogue: [
      {
        id: 'c4-ce9-int-1',
        speakerId: 'alvarez',
        mood: 'breakdown',
        style: 'speech',
        text: 'Stop looking any further, Alex! Put my confession on the record right now so this ends today!',
      },
      {
        id: 'c4-ce9-int-2',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'thought',
        text: '(Every person in the gallery thinks Leo is the culprit now—yet Sterling is not even smiling... he looks uneasy, Alex.)',
      },
      {
        id: 'c4-ce9-int-2-b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'thought',
        text: '(Listen closely to Leo’s confession!)',
      },
    ],
    statements: [
      {
        id: 'c4_ce9_s1',
        text: 'I planned to wreck Reactor CSTR-9 from start to finish because I resented working midnight double shifts.',
        pressDialogue: [
          {
            id: 'c4-ce9-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You resented double shifts—the very shifts paying for your sister’s clinic plan?! That makes zero sense, Leo!',
          },
          {
            id: 'c4-ce9-p1-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'Don’t mention my sister!! Just write down that I acted alone!',
          },
        ],
      },
      {
        id: 'c4_ce9_s2a',
        text: 'Once I forced Flush Valve FV-904 closed, I simply finished the paperwork and left the deck behind.',
        pressDialogue: [
          {
            id: 'c4-ce9-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait—how were you feeling when you signed that lockout tag and left Reactor CSTR-9? Were you really calm and hoping it would blow?',
          },
          {
            id: 'c4-ce9-p2a-2',
            speakerId: 'alvarez',
            mood: 'breakdown',
            style: 'speech',
            text: 'Yes! I calmly signed Lockout Tag #LOTO-912 with steady hands, threw it in the bin, and walked away hoping the reactor would blow!',
          },
          {
            id: 'c4-ce9-p2a-3',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            shout: 'TESTIMONY_UPDATED',
            sfx: 'chime',
            text: 'Calmly signed it with steady hands—and walked away hoping CSTR-9 would blow?!',
          },
          {
            id: 'c4-ce9-p2a-3-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'That new statement does not match the physical evidence at all!',
          },
        ],
        unlocksStatementId: 'c4_ce9_s2',
      },
      {
        id: 'c4_ce9_s3',
        text: 'Nobody threatened me, nobody forced me, and nobody else was involved.',
        pressDialogue: [
          {
            id: 'c4-ce9-p3-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Why is the bottom corner of your lockout tag ripped jaggedly off, Leo?!',
          },
          {
            id: 'c4-ce9-p3-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'It... it caught on my pocket! Close the case!',
          },
        ],
      },
      {
        id: 'c4_ce9_s2',
        unlockedByPressStatementId: 'c4_ce9_s2a',
        text: 'I calmly signed Lockout Tag #LOTO-912 with steady hands, threw it in the bin, and walked away hoping the reactor would blow.',
        pressDialogue: [
          {
            id: 'c4-ce9-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Calm and deliberate—you really expect this Board to believe you simply walked away waiting for Reactor CSTR-9 to fail?',
          },
          {
            id: 'c4-ce9-p2-2',
            speakerId: 'alvarez',
            mood: 'breakdown',
            style: 'speech',
            text: 'Yes!! Cold-blooded, calm, deliberate!',
          },
          {
            id: 'c4-ce9-p2-2-b',
            speakerId: 'alvarez',
            mood: 'breakdown',
            style: 'speech',
            text: 'Chair Morales—please just pronounce me guilty!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce9-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Every word sounds rehearsed, Alex... He is reciting a confession like he memorized a script.',
      },
      {
        id: 'c4-ce9-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Even a rehearsed confession leaves cracks where it collides with reality. Let us check every claim he just made.',
      },
    ],
    targetStatementId: 'c4_ce9_s2',
    acceptedEvidenceIds: ['c4_ev_lockout_tag'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce9-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce9-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Leo glossed over how he signed off and left the reactor deck. Press him on his state of mind when he signed that paperwork!',
      'Press his second statement to force his "calm and steady" claim into the testimony, then challenge it with what we found in the Locker Corridor.',
      'Press Statement 2 to add his steady-hands claim, then present Torn Safety Lockout Tag #LOTO-912 on Statement 4.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce9-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Calmly signed?!',
      },
      {
        id: 'c4-ce9-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Look at the violent double-stutter tremor on Lockout Tag #LOTO-912—and you did NOT walk away hoping CSTR-9 would blow!',
      },
      {
        id: 'c4-ce9-ok-1-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'You were shaking in terror!',
      },
      {
        id: 'c4-ce9-ok-2',
        speakerId: 'alvarez',
        mood: 'breakdown',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'Agh—! Fine, my hands were shaking because I was scared of getting caught!',
      },
      {
        id: 'c4-ce9-ok-2-b',
        speakerId: 'alvarez',
        mood: 'breakdown',
        style: 'speech',
        text: 'I STILL crushed FV-904, I STILL signed the tag, and I STILL confess!',
      },
      {
        id: 'c4-ce9-ok-3',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Trembling hands do not legally nullify a sworn confession, Mr. Chen.',
      },
      {
        id: 'c4-ce9-ok-3-b',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'Badge LA-409, the wrench sign-out, the twisted stem, and his own admission all stand on the record.',
      },
      {
        id: 'c4-ce9-ok-3-c',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'Unless you have concrete proof to the contrary... Chair Morales, the Board must rule on the evidence before it.',
      },
    ],
    // CLIMAX -> CHAIR CLARA PREPARES GUILTY -> HANA TAKAHASHI BURSTS IN WITH OBJECTION!
    intermissionAfter: [
      {
        id: 'c4-ce9-climax-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'thought',
        text: '(Even Sterling sounds reluctant—yet the legal record leaves Chair Clara no choice!)',
      },
      {
        id: 'c4-ce9-climax-1-b',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'thought',
        text: '(If she rules right now, Leo goes down for a crime he was forced into—!)',
      },
      {
        id: 'c4-ce9-climax-2',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        shake: 'light',
        text: 'Order in the hearing room!',
      },
      {
        id: 'c4-ce9-climax-2-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'Given Mr. Alvarez’s badge swipes, wrench sign-out, lockout signature, and sworn admission, this Board sees no alternative.',
      },
      {
        id: 'c4-ce9-climax-2-c',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'I hereby prepare to find Senior Technician Leo Alvarez—',
      },
      {
        id: 'c4-ce9-climax-4',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'takahashi',
        flash: true,
        shake: 'heavy',
        text: 'HOLD EVERYTHING, CHAIR MORALES!! DO NOT DROP THAT GAVEL!!',
      },
      {
        id: 'c4-ce9-climax-5',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        text: '!',
      },
      {
        id: 'c4-ce9-climax-6',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: '!',
      },
      {
        id: 'c4-ce9-climax-7',
        speakerId: 'sterling',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: '!',
      },
      {
        id: 'c4-ce9-climax-8',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        text: '!',
      },
      {
        id: 'c4-ce9-climax-9',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Leo Alvarez is LYING to protect his sister!',
      },
      {
        id: 'c4-ce9-climax-9-b',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'He is NOT the culprit—someone FORCED him onto that deck with a masked threat call at 11:05 PM, and I brought the corridor call log and Leo’s own unsent 11:55 PM voice memo to prove it!',
      },
      {
        id: 'c4-ce9-climax-10',
        speakerId: 'alvarez',
        mood: 'shocked',
        style: 'speech',
        text: 'Hana—no!! Stop!!',
      },
      {
        id: 'c4-ce9-climax-10-b',
        speakerId: 'alvarez',
        mood: 'shocked',
        style: 'speech',
        text: 'You don’t know what they’ll do if—!',
      },
      {
        id: 'c4-ce9-climax-11',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'I am not letting my best friend take the fall for a shadow!',
      },
      {
        id: 'c4-ce9-climax-11-b',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        grantsEvidenceId: 'c4_ev_corridor_card',
        text: 'Chair Morales—put me back under oath RIGHT NOW and enter this corridor transcript into the record!',
      },
      {
        id: 'c4-ce9-climax-13',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Extraordinary! The gavel is stayed!',
      },
      {
        id: 'c4-ce9-climax-13-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Ms. Takahashi, take the witness stand immediately—the Board will hear how Mr. Alvarez was coerced!',
      },
    ],
  },

  // ── CE 10 (INDEX 9): HANA TAKAHASHI (REVEALS COERCION -> QUENCH GASKET + PHYSICAL WORKBENCH QV-912)
  {
    id: 'c4_ce10_hana_coercion',
    hearingIndex: 9,
    hearingNumber: 3,
    witnessId: 'takahashi',
    witnessRole: 'Seal Diagnostics Engineer · Emergency Witness',
    penaltyStance: 'tense',
    title: 'The 11:05 PM Coercion & 11:57 PM Quench',
    transitionTag: 'Emergency Witness: Hana Takahashi',
    introDialogue: [
      {
        id: 'c4-ce10-int-1',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'I pulled the corridor relay printout and recovered the unsent voice memo Leo recorded to my phone at 11:55 PM.',
      },
      {
        id: 'c4-ce10-int-1-b',
        speakerId: 'takahashi',
        mood: 'confident',
        style: 'speech',
        text: 'Listen to every word!',
      },
      {
        id: 'c4-ce10-int-2',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'A sudden intervention from a close colleague is not proof on its own, Ms. Takahashi.',
      },
      {
        id: 'c4-ce10-int-2-b',
        speakerId: 'sterling',
        mood: 'thinking',
        style: 'speech',
        text: 'If you expect this Board to set aside a sworn confession, substantiate every claim on the record.',
      },
    ],
    statements: [
      {
        id: 'c4_ce10_s1',
        text: 'At 11:05 PM, an untraceable 48-second call hit Leo’s phone in the Locker Corridor, leaving him shaking in panic.',
        pressDialogue: [
          {
            id: 'c4-ce10-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did the corridor relay trace who placed that 11:05 PM call?',
          },
          {
            id: 'c4-ce10-p1-2',
            speakerId: 'takahashi',
            mood: 'sweating',
            style: 'speech',
            text: 'No—it routed through an encrypted external relay with every sender ID scrubbed clean.',
          },
          {
            id: 'c4-ce10-p1-2-b',
            speakerId: 'takahashi',
            mood: 'sweating',
            style: 'speech',
            text: 'Whoever threatened Leo stayed completely in the shadows.',
          },
        ],
      },
      {
        id: 'c4_ce10_s2',
        text: 'They threatened his sister’s hospital coverage to force him to throttle FV-904, sign the tag, and lie to this Board.',
        pressDialogue: [
          {
            id: 'c4-ce10-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'And what happened at 11:55 PM when Leo realized CSTR-9 was actually heading toward a catastrophic vessel rupture?',
          },
          {
            id: 'c4-ce10-p2-2',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'He recorded that desperate unsent voice memo swearing he would disobey their order and keep the night crew alive!',
          },
        ],
      },
      {
        id: 'c4_ce10_s3',
        text: 'He ran down to the Quench Bay at 11:56 PM—though Sterling claims we have zero physical hardware proof Leo actually opened QV-912.',
        pressDialogue: [
          {
            id: 'c4-ce10-p3-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Zero physical proof? Wait—did Sterling’s team even inspect the lower quench manifold before dismissing your account?',
          },
          {
            id: 'c4-ce10-p3-2',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'Not once! The lower bay hardware speaks for itself—if someone puts it on the record!',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce10-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Hana just blew the doors off Sterling’s case—look at the shock on his face!',
      },
      {
        id: 'c4-ce10-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'She gave us an opening, Maya. Now it is on us to back her testimony with hard evidence.',
      },
    ],
    targetStatementId: 'c4_ce10_s3',
    acceptedEvidenceIds: ['c4_ev_quench_gasket'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce10-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce10-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Look at the one challenge Sterling is still hanging onto in Hana’s testimony—he claims there is no physical proof Leo actually intervened.',
      'Respond to Hana’s third statement using the physical exhibit we collected in the Lower Quench Bay.',
      'Present Emergency Quench Valve Gasket QV-912 on Hana’s third statement, then inspect QV-912 on the Physical Hardware Bench.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce10-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Zero physical hardware proof?! Here is Emergency Quench Valve Gasket QV-912—pulled directly from the lower bay!',
      },
      {
        id: 'c4-ce10-ok-2',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Hmph! A scuffed gasket could just be old seating wear!',
      },
      {
        id: 'c4-ce10-ok-2-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Loyalty does not overturn a sworn confession, Mr. Chen—prove on the metal itself that QV-912 was slammed open at 11:57 PM!',
      },
      {
        id: 'c4-ce10-ok-2-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'You asked for hard metal proof, Counsel—then watch what Leo’s hands left across this gasket face!',
      },
      // 3-beat follow-up lead-in rule
      {
        id: 'c4-ce10-ok-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Show this Board physical proof on Quench Gasket QV-912 proving which direction that emergency valve was thrown.',
      },
      {
        id: 'c4-ce10-ok-4',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'One look at the wear direction and stroke travel tells you everything Leo did in that vapor cloud, Alex!',
      },
      {
        id: 'c4-ce10-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Look closely at Quench Gasket QV-912, Chair Morales—this proves Leo saved every life in Polymerization Wing Nine!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_physical',
        promptTitle: 'Prove Emergency Quench Activation on QV-912',
        promptInstruction:
          'Inspect Emergency Quench Gasket QV-912 on the Physical Hardware Bench and submit the defect proving it was thrown full-open in an emergency.',
        buttonLabel: 'Open Hardware Bench',
        acceptedIds: ['c4_def_qv_ccw', 'c4_def_qv_stroke'],
        wrongFeedback:
          'Overruled! That finding does not prove emergency open activation on Quench Valve QV-912. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce10-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: 'Fresh counter-clockwise radial tear marks across a full 90-degree emergency throw!',
          },
          {
            id: 'c4-ce10-fu-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'At 11:57 PM, Leo Alvarez ran INTO a blinding styrene cloud and dumped cold quench inhibitor into CSTR-9—preventing a catastrophic explosion!',
          },
          {
            id: 'c4-ce10-fu-2',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'Ghh—! He defied the saboteur’s order to save the reactor?!',
          },
          {
            id: 'c4-ce10-fu-3',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            sfx: 'gavel',
            text: 'Recall Leo Alvarez to the stand at once! Mr. Alvarez—it is time to lay down the lie you were forced to carry!',
          },
        ],
      },
    ],
  },

  // ── CE 11 (INDEX 10): LEO ALVAREZ RECALLED — ANTI-CLIMAX EXONERATION (COERCION NOTE -> CHEMICAL PRE-CHARGE -> FINAL SHOWDOWN -> NOT GUILTY!)
  {
    id: 'c4_ce11_alvarez_exoneration',
    hearingIndex: 10,
    hearingNumber: 3,
    witnessId: 'alvarez',
    witnessRole: 'Senior Polymerization Technician · Recalled',
    penaltyStance: 'tense',
    title: 'Clearing Leo Alvarez’s Name',
    transitionTag: 'Recalled Witness: Leo Alvarez',
    introDialogue: [
      {
        id: 'c4-ce11-int-1',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Hana... Alex...',
      },
      {
        id: 'c4-ce11-int-1-b',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'I couldn’t tell you!',
      },
      {
        id: 'c4-ce11-int-1-c',
        speakerId: 'alvarez',
        mood: 'sweating',
        style: 'speech',
        text: 'Look—even if I pulled the quench, nobody can prove I was coerced or that I didn’t spike the monomer drum myself!',
      },
      {
        id: 'c4-ce11-int-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Take a deep breath, Leo. Tell the Board what you think still binds you—and watch us break every single chain around you.',
      },
    ],
    statements: [
      {
        id: 'c4_ce11_s1',
        text: 'At 11:05 PM a distorted voice called me on an untraceable trunk and told me to read the slip left inside my locker.',
        pressDialogue: [
          {
            id: 'c4-ce11-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you recognize the voice or see who dropped that slip inside Locker #409?',
          },
          {
            id: 'c4-ce11-p1-2',
            speakerId: 'alvarez',
            mood: 'sweating',
            style: 'speech',
            text: 'No... the voice was completely scrambled, and the slip had no name or signature. I have no idea who is really behind this.',
          },
        ],
      },
      {
        id: 'c4_ce11_s2',
        text: 'I tore the warning corner off my lockout tag in panic—and there is no written proof left of the threat against my sister!',
        pressDialogue: [
          {
            id: 'c4-ce11-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'What did you do with the message from your locker after that phone call ended, Leo?',
          },
          {
            id: 'c4-ce11-p2-2',
            speakerId: 'alvarez',
            mood: 'shocked',
            style: 'speech',
            text: 'I crumpled it up and shoved it straight into the waste bin in panic—I figured janitorial cleared it hours ago!',
          },
        ],
      },
      {
        id: 'c4_ce11_s3',
        text: 'And even if I didn’t mean to blow CSTR-9, Sterling will still pin the 640 ppm peroxide spike on my shift!',
        pressDialogue: [
          {
            id: 'c4-ce11-p3-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Hold on, Leo—what time did you actually clock onto Apex grounds for your shift last night?',
          },
          {
            id: 'c4-ce11-p3-2',
            speakerId: 'alvarez',
            mood: 'shocked',
            style: 'speech',
            text: 'Right before my ten o’clock deck round! Why—what difference does my clock-in time make?',
          },
        ],
      },
    ],
    postTestimonyChat: [
      {
        id: 'c4-ce11-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'He is still braced for the worst, Alex—he genuinely believes there is no way out for him.',
      },
      {
        id: 'c4-ce11-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Then let us show him he was never as trapped as that caller wanted him to believe.',
      },
    ],
    targetStatementId: 'c4_ce11_s2',
    acceptedEvidenceIds: ['c4_ev_coercion_note'],
    wrongStatementFeedback: [
      {
        id: 'c4-ce11-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c4-ce11-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Leo thinks the threat against his sister left no trace behind once he threw it away. Did our search of the Locker Corridor prove otherwise?',
      'Challenge Leo’s second statement with the crumpled item we recovered in the Locker Corridor.',
      'Present the Unsigned Coercion Note on his second statement, then check the pre-shift archive trace in the Chemical Audit Bench.',
    ],
    objectionSuccessDialogue: [
      {
        id: 'c4-ce11-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        flash: true,
        shake: 'heavy',
        text: 'Written proof DID survive, Leo—this Unsigned Threat Slip from the Locker Corridor bin matches Lockout Tag #LOTO-912 fiber for fiber!',
      },
      {
        id: 'c4-ce11-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: '"Throttle FV-904, sign the sheet, and take the fall — or your sister loses her clinic coverage tomorrow. Say nothing."',
      },
      {
        id: 'c4-ce11-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And on the reverse: the exact 11:05 PM untraceable masked relay stamp!',
      },
      {
        id: 'c4-ce11-ok-3',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Wait—wait just a minute!',
      },
      {
        id: 'c4-ce11-ok-3-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Even if an unknown third party threatened him at 11:05 PM, what proves Leo Alvarez did not spike the monomer chemistry with peroxide earlier?!',
      },
      // 3-beat follow-up lead-in rule (Step 1: Chemical Audit Pre-Charge Trace)
      {
        id: 'c4-ce11-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Answer that final objection conclusively, Mr. Chen. Show this Board when the contamination actually entered Feed Drum D-901.',
      },
      {
        id: 'c4-ce11-ok-5',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'The archive sample Hana uploaded completely shatters Sterling’s timeline, Alex!',
      },
      {
        id: 'c4-ce11-ok-6',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Here is the analytical proof that Leo Alvarez never touched that peroxide, Chair Morales!',
      },
    ],
    followUpSteps: [
      {
        tool: 'workbench_chemical',
        promptTitle: 'Prove Monomer Was Pre-Spiked Before Leo’s Shift',
        promptInstruction:
          'Open the Chemical Discrepancy Audit Bench and submit the pre-shift analytical entry proving the monomer was spiked before Leo Alvarez arrived.',
        buttonLabel: 'Open Chemical Audit',
        acceptedIds: ['c4_chem_feed_precharge'],
        wrongFeedback:
          'Overruled! That entry does not establish that Feed Drum D-901 was contaminated prior to Mr. Alvarez’s shift. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce11-fu1-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: '610 ppm Cumene Hydroperoxide logged inside Feed Drum D-901 at 09:20 PM—long before Leo Alvarez even arrived on site!',
          },
          {
            id: 'c4-ce11-fu1-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'He was a pawn forced into a trap set by an unseen hand!',
          },
          {
            id: 'c4-ce11-fu1-2',
            speakerId: 'sterling',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'Im-impossible! Pre-spiked at 09:20 PM?!',
          },
          {
            id: 'c4-ce11-fu1-2-b',
            speakerId: 'sterling',
            mood: 'breakdown',
            style: 'speech',
            text: 'Then Leo Alvarez was NOT the mastermind—someone else orchestrated the entire CSTR-9 excursion from the shadows!',
          },
          {
            id: 'c4-ce11-fu1-2-c',
            speakerId: 'sterling',
            mood: 'thinking',
            style: 'speech',
            text: 'I will not prosecute a framed technician, Chair Morales. I step aside—put the final record before this Board, Mr. Chen.',
          },
          // 3-beat follow-up lead-in rule (Step 2: Final Showdown — Enter Exonerating Proof)
          {
            id: 'c4-ce11-fu1-3',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            sfx: 'gavel',
            text: 'Mr. Chen, the Board is prepared to clear Senior Technician Leo Alvarez completely.',
          },
          {
            id: 'c4-ce11-fu1-3-b',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            text: 'Offer the final piece of proof sealing his coercion and his last-second choice to save the wing!',
          },
          {
            id: 'c4-ce11-fu1-4',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Put the final record of what Leo endured—and how he chose to save his crew—straight before the Board, Alex!',
          },
          {
            id: 'c4-ce11-fu1-5',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'For the record—and for Leo Alvarez’s freedom—here is the final proof!',
          },
        ],
      },
      {
        tool: 'case_file',
        isFinalShowdown: true,
        penaltyStance: 'ally',
        promptTitle: 'Seal Leo Alvarez’s Exoneration',
        promptInstruction:
          'Present Hana’s Corridor Call Log & Voicemail Transcript from your Case File to seal Leo Alvarez’s coercion and his last-second choice to save Wing Nine.',
        buttonLabel: 'Open Case File',
        acceptedIds: ['c4_ev_corridor_card'],
        wrongFeedback:
          'Overruled! That exhibit does not close the record on Mr. Alvarez’s coercion and last-second rescue. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c4-ce11-fu2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            flash: true,
            shake: 'heavy',
            text: 'Coerced by an untraceable threat against his sister—yet when the pressure climbed toward catastrophe, Leo Alvarez broke their order and threw Emergency Quench Valve QV-912 wide open!',
          },
          {
            id: 'c4-ce11-fu2-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'He is NOT a saboteur—he saved Polymerization Wing Nine!',
          },
          {
            id: 'c4-ce11-fu2-2',
            speakerId: 'alvarez',
            mood: 'confident',
            style: 'speech',
            text: 'Alex... Maya...',
          },
          {
            id: 'c4-ce11-fu2-2-b',
            speakerId: 'alvarez',
            mood: 'confident',
            style: 'speech',
            text: 'Hana... thank you. I thought nobody would ever believe me.',
          },
          {
            id: 'c4-ce11-fu2-3',
            speakerId: 'takahashi',
            mood: 'confident',
            style: 'speech',
            text: 'You never have to carry a threat like that alone again, Leo!',
          },
        ],
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// ZERO-CREDIBILITY DISMISSAL / WRONGFUL CONVICTION VERDICTS (EPISODE 04)
// ─────────────────────────────────────────────────────────────────────────────

export function getCase04DismissalVerdict(hearingIndex: number): DismissalVerdictResult {
  const exam = CASE_04_CROSS_EXAMINATIONS[hearingIndex];
  const witnessId = exam?.witnessId;

  // Hearing 3 Solo-Mistake Admission (CE 8, hearingIndex === 7): Leo has already sworn on the stand
  // that he forced Flush Valve FV-904 shut and asked the Board to blame him -> wrongful GUILTY ruling
  // (strictly spoiler-free: cites only his sworn mechanical admission, never peroxide or coercion).
  if (hearingIndex === 7) {
    return {
      verdictStamp: 'GUILTY',
      dialogue: [
        {
          id: 'c4-dsm-leo-mistake-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported challenges.',
        },
        {
          id: 'c4-dsm-leo-mistake-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'With Senior Technician Leo Alvarez’s sworn admission of forcing Flush Valve FV-904 shut and concealing Lockout Tag #LOTO-912 standing unrefuted on the record, this Board has no choice but to rule Leo Alvarez...',
        },
      ],
    };
  }

  // Hearing 3 Climax & Exoneration Phase (CE 9–11): Leo has entered a full confession on the stand;
  // running out of credibility leaves his coerced confession unchallenged -> wrongful GUILTY ruling.
  if (hearingIndex >= 8) {
    return {
      verdictStamp: 'GUILTY',
      dialogue: [
        {
          id: 'c4-dsm-leo-guilty-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported objections.',
        },
        {
          id: 'c4-dsm-leo-guilty-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'With Senior Technician Leo Alvarez’s sworn confession standing unrefuted on the record, this Board has no choice but to rule Leo Alvarez...',
        },
      ],
    };
  }

  if (witnessId === 'castellanos') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c4-dsm-castellanos-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported challenges.',
        },
        {
          id: 'c4-dsm-castellanos-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting the Reactor CSTR-9 maintenance record, this Board has no choice but to rule Nora Castellanos and Apex Elastomers...',
        },
      ],
    };
  }

  if (witnessId === 'takahashi') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c4-dsm-takahashi-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported challenges.',
        },
        {
          id: 'c4-dsm-takahashi-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting the sample-cage custody record, this Board has no choice but to rule Hana Takahashi and Apex Elastomers...',
        },
      ],
    };
  }

  if (witnessId === 'lindqvist') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c4-dsm-lindqvist-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported accusations.',
        },
        {
          id: 'c4-dsm-lindqvist-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting the polymer QA certification record, this Board has no choice but to rule Dr. Soren Lindqvist and Apex Elastomers...',
        },
      ],
    };
  }

  if (witnessId === 'gallagher') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c4-dsm-gallagher-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported challenges.',
        },
        {
          id: 'c4-dsm-gallagher-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting Polymerization Wing Nine’s security records, this Board has no choice but to rule Martin Gallagher and Apex Elastomers...',
        },
      ],
    };
  }

  // Hearing 3 Early Alibi (CE 7, hearingIndex === 6, before Leo's admission): keep twist spoiler-free.
  return {
    verdictStamp: 'NOT_GUILTY',
    dialogue: [
      {
        id: 'c4-dsm-alvarez-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        shake: 'light',
        text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board’s credibility with unsupported accusations.',
      },
      {
        id: 'c4-dsm-alvarez-2',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        shake: 'heavy',
        text: 'Without substantiated forensic contradictions on the record, this Board has no choice but to rule Leo Alvarez and Apex Elastomers...',
      },
    ],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// VERDICT RULING (NOT GUILTY WINNING VERDICT!) & SPOILER-FREE EPILOGUE
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_04_VERDICT_RULING: DialogueLine[] = [
  {
    id: 'c4-ver-1',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'heavy',
    text: 'This Board has heard every witness, weighed every metallurgical scan, and audited every raw chromatogram—the record is unmistakable.',
  },
  {
    id: 'c4-ver-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    text: 'Senior Polymerization Technician Leo Alvarez was coerced under duress by an unknown, untraceable party—and defied that coercion at 11:57 PM to quench Reactor CSTR-9 and protect his colleagues.',
  },
  {
    id: 'c4-ver-3',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    flash: true,
    shake: 'heavy',
    text: 'On all charges of willful sabotage and safety negligence, this Board finds Leo Alvarez: NOT GUILTY!',
  },
];

export const CASE_04_EPILOGUE: DialogueLine[] = [
  {
    id: 'c4-epi-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'September 23, 2024 · 06:10 PM\nCSB Hearing Lobby — Outside Polymerization Wing Nine',
  },
  {
    id: 'c4-epi-2',
    speakerId: 'takahashi',
    mood: 'confident',
    style: 'speech',
    text: 'The Board already placed Leo’s sister under protective medical coverage guarantees—nobody can ever dangle her clinic care over his head again!',
  },
  {
    id: 'c4-epi-3',
    speakerId: 'alvarez',
    mood: 'confident',
    style: 'speech',
    text: 'When that caller came on the line, I thought throwing away my own alibi was the only way to keep her safe...',
  },
  {
    id: 'c4-epi-3-b',
    speakerId: 'alvarez',
    mood: 'confident',
    style: 'speech',
    text: 'Hearing that gavel come down "Not Guilty"—I still cannot catch my breath. Thank you, Alex, Maya, and Hana.',
  },
  {
    id: 'c4-epi-3-d',
    speakerId: 'alvarez',
    mood: 'thinking',
    style: 'speech',
    text: 'When I stood up there begging Chair Morales to lock me away, you refused to accept the easy answer—I will never forget that, Alex.',
  },
  {
    id: 'c4-epi-4',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Dr. Lindqvist is facing sanctions for reprinting Certificate #P9-22, and Apex’s relief manifold is shut down for a full audit.',
  },
  {
    id: 'c4-epi-4-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Still... one massive shadow hangs over all of us.',
  },
  {
    id: 'c4-epi-5',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Yes. Who spiked Feed Drum D-901 at 09:20 PM?',
  },
  {
    id: 'c4-epi-5-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Who machined that +6.5 mm brass shim for PRV-909? And who placed that encrypted 11:05 PM threat call from an untraceable trunk?',
  },
  {
    id: 'c4-epi-6',
    speakerId: 'takahashi',
    mood: 'sweating',
    style: 'speech',
    text: 'Not a single fingerprint, not a single sender ID—just that cold relay stamp, #MASK-00-UNTRACED.',
  },
  {
    id: 'c4-epi-7',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'For once, Investigator Chen, I am not here to contest your closing remarks.',
  },
  {
    id: 'c4-epi-8',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Arthur Sterling?! Wait—you mean you are not going to spin a "Not Guilty" verdict into a technicality?',
  },
  {
    id: 'c4-epi-8-b',
    speakerId: 'takahashi',
    mood: 'confident',
    style: 'speech',
    text: 'Honestly, Counsel, by the end of Session 3 it almost sounded like you were pushing Alex to clear Leo yourself.',
  },
  {
    id: 'c4-epi-9',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'I told you once before, Ms. Patel: I will gladly take a loss on my record before I watch an innocent plant technician railroaded in my hearing room—least of all by a faceless extortionist.',
  },
  {
    id: 'c4-epi-10',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Even my retainer brief from Apex arrived strangely sanitized from above—all pressure, no names.',
  },
  {
    id: 'c4-epi-10-b',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Whoever orchestrated this wanted a clean scapegoat buried by sunset.',
  },
  {
    id: 'c4-epi-11',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'They did not count on Hana checking the quench bay—or on the lab traces outlasting their cover story.',
  },
  {
    id: 'c4-epi-11-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'When their trail turns up again, we will be waiting.',
  },
  {
    id: 'c4-epi-12',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'See that you are. Whoever used my courtroom as a guillotine made a grave mistake.',
  },
  {
    id: 'c4-epi-12-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Do not lose to them before I get my proper rematch, "Ace."',
  },
  {
    id: 'c4-epi-13',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(Leo Alvarez walks out free tonight—and his sister is safe. That is a real victory.)',
  },
  {
    id: 'c4-epi-13-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(Whoever pulled the strings from the dark is still out there, waiting beyond the edge of this case.)',
  },
  {
    id: 'c4-epi-13-c',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(When their trail surfaces again, Maya and I will be ready.)',
  },
];

export const CASE_04_ROOT_CAUSE_CHAIN: { step: string; detail: string }[] = [
  {
    step: '01. Pre-Shift Peroxide Spiking & QA Forgery (Batch #P9-2209 & Chemical Audit)',
    detail:
      'Feed Drum D-901 was contaminated with 610–640 ppm Cumene Hydroperoxide before 09:20 PM—nearly two hours before Leo Alvarez clocked in—depleting TBC inhibitor to 1.8 ppm. Dr. Soren Lindqvist panicked and manually reprinted QA Certificate #P9-22 at 10:34 PM claiming 15.0 ppm TBC.',
  },
  {
    step: '02. Disabled Relief Valve & Coerced Flush Closure (PRV-909 & FV-904 Hardware Bench)',
    detail:
      'An unauthorized +6.5 mm brass preload shim jammed Overhead Relief Valve PRV-909 to 118.4 psi (above the shaft seal’s 110 psi limit). At 11:05 PM, an untraceable masked caller threatened Leo Alvarez’s sister’s clinic coverage, coercing him to force Flush Valve FV-904 shut and sign Lockout Tag #LOTO-912.',
  },
  {
    step: '03. Heroic 11:57 PM Quench & Exoneration (QV-912 Gasket & Voicemail Card)',
    detail:
      'Defying the coercer’s order, Leo Alvarez ran into the styrene mist at 11:57 PM and wrenched Emergency Quench Valve QV-912 full-open 90° counter-clockwise—saving Wing Nine from rupture. Cleared NOT GUILTY, while the true coercer behind #MASK-00-UNTRACED remains at large.',
  },
];

export const CASE_04_PHYSICAL_EVIDENCE_MATCHES: PhysicalEvidenceMatch[] = [
  {
    id: 'c4_match_loto_coercion',
    title: 'Forensic Tear-Edge Reconstruction',
    subtitle: 'Compare jagged fiber edges on the backlit forensic mat',
    topEvidenceId: 'c4_ev_lockout_tag',
    bottomEvidenceId: 'c4_ev_coercion_note',
    templateKind: 'c4_loto_tear_match',
    findingLabel: 'Verified Tear-Edge Match · #LOTO-912',
    findingDetail:
      'Every paper tooth along the top of the Unsigned Threat Slip interlocks 1:1 with the torn bottom edge of Lockout Tag #LOTO-912.',
    wrongPairFeedback:
      'Those two exhibits do not share a matching jagged tear edge. Compare another physical fragment from your Case File.',
    successDialogue: [
      {
        id: 'c4-match-ok-1',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        sfx: 'chime',
        text: 'A 100% fiber-for-fiber match! Every single jagged tooth locks straight onto Lockout Tag #LOTO-912!',
      },
      {
        id: 'c4-match-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'That proves the unsigned threat slip was torn directly off the bottom of #LOTO-912.',
      },
      {
        id: 'c4-match-ok-3',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'thought',
        text: '(Now we have hard physical proof tying the locker-corridor threat directly to the quench valve lockout.)',
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// ZONE UNLOCK, READINESS, HINTS & EVIDENCE UPDATE BUILDER
// ─────────────────────────────────────────────────────────────────────────────

export function isCase04ZoneUnlocked(
  zone: InvestigationZone,
  progress: SavedProgress
): boolean {
  const phase = progress.investigationPhase ?? 1;
  if ((zone.investigationPhase ?? 1) > phase) return false;
  if ((progress.visitedZones ?? []).includes(zone.id)) return true;
  const evOk =
    !zone.unlockRequiresEvidenceIds ||
    zone.unlockRequiresEvidenceIds.every((id) =>
      progress.discoveredEvidenceIds.includes(id)
    );
  const talkOk =
    !zone.unlockRequiresTalkTopicIds ||
    zone.unlockRequiresTalkTopicIds.every((id) =>
      progress.readTalkTopicIds.includes(id)
    );
  return evOk && talkOk;
}

export function getCase04InvestigationReadiness(progress: SavedProgress) {
  const phase = progress.investigationPhase ?? 1;
  const phaseItems = CASE_04_EVIDENCE_ITEMS.filter(
    (e) => !e.midTrialCourtExhibit && (e.investigationPhase ?? 1) <= phase
  );

  const collectedCount = phaseItems.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  ).length;
  const totalExhibits = phaseItems.length;

  const allCluesFound = phaseItems.every((item) => {
    if (!progress.discoveredEvidenceIds.includes(item.id)) return false;
    return (item.inspectionClues ?? []).every((c) =>
      progress.foundInspectionClueIds.includes(c.id)
    );
  });

  const phaseHardware = CASE_04_HARDWARE_SPECIMENS.filter(
    (s) => s.investigationPhase <= phase
  );
  const flaggedHw = progress.flaggedHardwareIds ?? [];
  const hardwareChecked = phaseHardware.every((spec) =>
    spec.defects.some((d) => flaggedHw.includes(d.id))
  );

  const phaseDiscrepancies = CASE_04_CHEMICAL_DISCREPANCIES.filter(
    (d) => d.investigationPhase <= phase
  );
  const flaggedChem = progress.flaggedDiscrepancyIds ?? [];
  const chemWorkbenchChecked =
    phase < 2 ||
    (Boolean(progress.workbenchOverlayRan) &&
      phaseDiscrepancies.some((d) => flaggedChem.includes(d.id)));

  const tearEdgeMatched =
    phase < 3 ||
    (progress.matchedEvidencePairIds ?? []).includes('c4_match_loto_coercion');

  const gcmsChecked = chemWorkbenchChecked;
  const msdsChecked = true;
  const assaysChecked = hardwareChecked;
  const ftirChecked = true;

  const isReadyForHearing =
    collectedCount === totalExhibits &&
    allCluesFound &&
    hardwareChecked &&
    chemWorkbenchChecked &&
    tearEdgeMatched;

  return {
    collectedCount,
    totalExhibits,
    allCluesFound,
    gcmsChecked,
    msdsChecked,
    assaysChecked,
    ftirChecked,
    isReadyForHearing,
  };
}

export function getCase04DynamicNextStepHint(
  progress: SavedProgress,
  currentEvidenceId?: string
): string {
  const phase = progress.investigationPhase ?? 1;
  const r = getCase04InvestigationReadiness(progress);

  if (currentEvidenceId) {
    const item = CASE_04_EVIDENCE_ITEMS.find((e) => e.id === currentEvidenceId);
    if (item && item.inspectionClues) {
      const missing = item.inspectionClues.find(
        (c) => !progress.foundInspectionClueIds.includes(c.id)
      );
      if (missing)
        return `Rotate or flip ${item.shortTitle} to its ${missing.face} side—there is still a detail to check.`;
    }
  }

  if (phase === 1) {
    if (!progress.discoveredEvidenceIds.includes('c4_ev_shift_strip'))
      return 'Check the Barrier Seal Strip-Chart Tray on the Polymer Deck.';
    if (!progress.discoveredEvidenceIds.includes('c4_ev_flush_valve'))
      return 'Move to the Seal Shop and inspect Removed Flush Valve FV-904.';
    if (!r.allCluesFound)
      return 'Open the Case File and inspect the Flush Strip-Chart closely.';
    if (!r.assaysChecked)
      return 'Open the Lab Workbench and scan Flush Valve FV-904 in 3D under its diagnostic lenses.';
    return 'All morning leads checked—head into the first hearing!';
  }

  if (phase === 2) {
    if (!progress.discoveredEvidenceIds.includes('c4_ev_pid'))
      return 'Check the Reactor CSTR-9 P&ID wall drawing in the Polymer Lab.';
    if (!progress.discoveredEvidenceIds.includes('c4_ev_styrene_vial'))
      return 'Collect the Batch #P9-2209 Styrene Sample Vial in the Polymer Lab.';
    if (!progress.discoveredEvidenceIds.includes('c4_ev_qa_report'))
      return 'Pick up Signed QA Certificate #P9-22 in the Polymer Lab.';
    if (!progress.discoveredEvidenceIds.includes('c4_ev_keycard_log'))
      return 'Move to the Security Desk and inspect the Night Badge Ledger.';
    if (!progress.discoveredEvidenceIds.includes('c4_ev_prv_spring'))
      return 'Inspect the quarantined Relief Spring PRV-909 at the Security Desk.';
    if (!r.allCluesFound)
      return 'Inspect your new exhibits closely from the Case File.';
    if (!r.assaysChecked)
      return 'Scan Relief Spring PRV-909 in 3D on the Physical Hardware Bench.';
    if (!r.gcmsChecked)
      return 'Run the Report vs. Raw Overlay in the Chemical Discrepancy Audit Bench and flag the anomaly.';
    return 'All lab and security checks complete—reconvene the hearing!';
  }

  if (!progress.discoveredEvidenceIds.includes('c4_ev_quench_gasket'))
    return 'Inspect Removed Quench Valve Gasket QV-912 in the Lower Quench Bay.';
  if (!progress.discoveredEvidenceIds.includes('c4_ev_caliper_note'))
    return 'Talk to Hana Takahashi in the Lower Quench Bay.';
  if (!progress.discoveredEvidenceIds.includes('c4_ev_lockout_tag'))
    return 'Move to the Locker Corridor and check the torn yellow lockout tag.';
  if (!progress.discoveredEvidenceIds.includes('c4_ev_coercion_note'))
    return 'Inspect the crumpled thermal slip in the Locker Corridor bin.';
  if (!(progress.matchedEvidencePairIds ?? []).includes('c4_match_loto_coercion'))
    return 'Use Match Torn Evidence to align Lockout Tag #LOTO-912 with the Unsigned Threat Slip.';
  if (!r.allCluesFound)
    return 'Inspect Lockout Tag #LOTO-912 and the Unsigned Threat Slip closely from the Case File.';
  if (!r.assaysChecked)
    return 'Scan Quench Gasket QV-912 in 3D on the Physical Hardware Bench.';
  return 'Everything is ready—enter Hearing 3!';
}

export function buildCase04EvidenceUpdateDialogue(
  event: Case04EvidenceUpdateEvent,
  nextProgress: SavedProgress
): DialogueLine[] {
  switch (event.kind) {
    case 'clue': {
      const ev = CASE_04_EVIDENCE_ITEMS.find((e) => e.id === event.evidenceId);
      const clue = ev?.inspectionClues?.find((c) => c.id === event.clueId);
      if (!ev || !clue) return [];
      const allFound = (ev.inspectionClues ?? []).every((c) =>
        nextProgress.foundInspectionClueIds.includes(c.id)
      );
      return [
        {
          id: `c4-upd-clue-${Date.now()}-${clue.id}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `${clue.label} — ${clue.findingText}`,
        },
        ...(allFound
          ? [
              {
                id: `c4-upd-last-${Date.now()}-${ev.id}`,
                speakerId: 'maya' as const,
                mood: 'confident' as const,
                style: 'speech' as const,
                text: `Got it! We logged every key detail on ${ev.title}.`,
              },
            ]
          : []),
      ];
    }
    case 'workbench_hardware':
      return [
        {
          id: `c4-upd-hw-${Date.now()}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `Logged "${event.defectLabel}" on ${event.specimenName} in the Physical Hardware Bench.`,
        },
      ];
    case 'workbench_overlay':
      return [
        {
          id: `c4-upd-ov-${Date.now()}`,
          speakerId: 'maya',
          mood: 'shocked',
          style: 'speech',
          text: 'Whoa—look at the red raw trace jumping straight off the official QA line! Flag the mismatched chemical rows below.',
        },
      ];
    case 'workbench_discrepancy':
      return [
        {
          id: `c4-upd-chem-${Date.now()}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `Flagged the ${event.parameter} discrepancy in the Chemical Audit Bench. That exposes the safety violation cleanly.`,
        },
      ];
    case 'gcms_sweep':
      return [
        {
          id: `c4-upd-gcms-${Date.now()}`,
          speakerId: 'maya',
          mood: 'shocked',
          style: 'speech',
          text: 'Huge peroxide peak on the monomer chromatogram! Tap the abnormal peaks to log them.',
        },
      ];
    case 'gcms_peak_flag':
      return [
        {
          id: `c4-upd-pk-${Date.now()}-${event.peakId}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `Logged ${event.compoundName} (${event.rtMin.toFixed(2)} min) from the CSTR-9 monomer sample.`,
        },
      ];
    case 'msds_link':
      return [
        {
          id: `c4-upd-msds-${Date.now()}-${event.msdsId}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `Cross-referenced ${event.chemicalName} against safety sheet tolerances.`,
        },
      ];
    case 'assay':
      return [
        {
          id: `c4-upd-assay-${Date.now()}-${event.assayId}`,
          speakerId: 'maya',
          mood: 'confident',
          style: 'speech',
          text: `Completed ${event.assayName} on the monomer sample.`,
        },
      ];
    case 'ftir_sweep':
      return [
        {
          id: `c4-upd-ftir-${Date.now()}`,
          speakerId: 'alex',
          mood: 'thinking',
          style: 'speech',
          text: 'Sharp peroxide stretch dips on the infrared trace—flag the abnormal bands.',
        },
      ];
    case 'ftir_band_flag':
      return [
        {
          id: `c4-upd-fb-${Date.now()}-${event.bandId}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `Logged ${event.functionalGroup} (${event.wavenumberCm1} cm⁻¹) on the monomer sample.`,
        },
      ];
  }
}
