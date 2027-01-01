import type {
  ChemicalAssay,
  ChromatogramPeak,
  CrossExaminationChallenge,
  DialogueLine,
  DismissalVerdictResult,
  EvidenceItem,
  FtirBand,
  InvestigationZone,
  MsdsRecord,
  PidComponent,
  SavedProgress,
} from '../types/game';
import { ASSETS } from './assets';
import type { Case02EvidenceUpdateEvent } from './case02Data';

// ─────────────────────────────────────────────────────────────────────────────
// PROLOGUE (SPOILER-FREE)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_03_PROLOGUE: DialogueLine[] = [
  {
    id: 'c3-pro-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 06:25 AM\nCaledon Gas Recovery — Scrubber Block G-300',
  },
  {
    id: 'c3-pro-2',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'shock',
    shake: 'light',
    text: 'Whoa—cover your nose, Alex! Even down here by the perimeter fence, that rotten-egg stink off Stack FL-300 is unmistakable.',
  },
  {
    id: 'c3-pro-2-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'That has to be hydrogen sulfide!',
  },
  {
    id: 'c3-pro-3',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'It is.',
  },
  {
    id: 'c3-pro-3-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'A cloud of untreated sour gas drifted out of Stack FL-300 five hours ago—two night-shift contractors walked into the clinic coughing and dizzy.',
  },
  {
    id: 'c3-pro-3-c',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Fortunately, both are recovering.',
  },
  {
    id: 'c3-pro-4',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Thank goodness they are okay.',
  },
  {
    id: 'c3-pro-4-b',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Wait—raw gas loaded with hydrogen sulfide is supposed to pass up through Scrubber Block G-300, right?',
  },
  {
    id: 'c3-pro-4-c',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'The caustic scrubber rains alkaline wash straight down the tower to trap and neutralize the sulfur before anything ever reaches the stack!',
  },
  {
    id: 'c3-pro-5',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'Exactly. Yet Caledon’s morning notice already blames a frozen stack sensor and night-shift carelessness.',
  },
  {
    id: 'c3-pro-6',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Third round already, "Ace"? Miss Patel.',
  },
  {
    id: 'c3-pro-6-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Surely even you two are getting tired of beating the sun to industrial gates.',
  },
  {
    id: 'c3-pro-7',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    text: 'Arthur Sterling! You are representing Caledon too?',
  },
  {
    id: 'c3-pro-8',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'A straightforward matter this time—and yes, I read the back pages before taking the retainer.',
  },
  {
    id: 'c3-pro-8-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: "A coastal cold snap fogged Stack Sensor GS-305's electrochemical head—classic sensor drift where condensation flatlines the gas readout—the operator missed it, and we are done before lunch.",
  },
  {
    id: 'c3-pro-9',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Cold snap in June? With harbor air this mild?',
  },
  {
    id: 'c3-pro-9-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Come on, Alex—let us walk the deck, talk to the crew, and check the actual readings before Counsel writes our closing statement for us.',
  },
  {
    id: 'c3-pro-10',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'Be my guest. The Safety Board convenes at nine.',
  },
  {
    id: 'c3-pro-10-b',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'Bring solid facts—or stay home.',
  },
  {
    id: 'c3-pro-11',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(First stop: talk to the night gate attendant here on the deck and check the plant diagram.)',
  },
  {
    id: 'c3-pro-11-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'thought',
    text: '(Somewhere in Block G-300, the equipment will tell us what happened.)',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// EVIDENCE ITEMS (MIX OF 3D 1-CLUE, 3D 2-CLUE, NOTE-ONLY TALK NOTES, LAB DOSSIERS)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_03_EVIDENCE_ITEMS: EvidenceItem[] = [
  // Phase 1
  {
    id: 'c3_ev_pid',
    shortTitle: 'G-300 P&ID',
    title: 'Scrubber Block G-300 Piping Diagram',
    category: 'Equipment Blueprint',
    summary:
      'Layout drawing for Amine Absorber A-301, Knock-Out Drum D-302, Caustic Scrubber T-305, Bypass Valve V-312, Stack Sensor GS-305, and Vent Stack FL-300.',
    upgradedSummary:
      'Layout drawing for Scrubber Block G-300. Includes Bypass Valve V-312, which routes gas around Caustic Scrubber T-305 straight toward Stack FL-300.',
    linkedTool: 'pid',
    thumbnailUrl: ASSETS.propC3PidScrubber,
    investigationPhase: 1,
  },
  {
    id: 'c3_ev_gate_note',
    shortTitle: 'Rosa Gate Note',
    title: 'Handwritten Night Gate Note',
    category: 'Field Note',
    summary:
      'Jotted down by Rosa Delgado from her pocket pad: "12:18 AM — Small utility cart rolled past the gate toward Valve V-312 carrying a bolt cutter. No work ticket on the clipboard. Driver kept his hood up."',
    upgradedSummary:
      'Jotted down by Rosa Delgado from her pocket pad: "12:18 AM — Small utility cart rolled past the gate toward Valve V-312 carrying a bolt cutter. No work ticket on the clipboard. Driver kept his hood up."',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3GateNote,
    isNoteOnly: true,
    investigationPhase: 1,
  },
  {
    id: 'c3_ev_tessa_note',
    shortTitle: 'Tessa Handoff Note',
    title: 'Brief Shift-Handoff Note',
    category: 'Field Note',
    summary:
      'A folded sticky note from Tessa Lindholm: "Desk printer in the control room jammed around 12:30 AM. Someone pulled a long receipt strip out of the back tray and walked toward the annex before Devon came back from coffee."',
    upgradedSummary:
      'A folded sticky note from Tessa Lindholm: "Desk printer in the control room jammed around 12:30 AM. Someone pulled a long receipt strip out of the back tray and walked toward the annex before Devon came back from coffee."',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3TessaNote,
    isNoteOnly: true,
    investigationPhase: 1,
  },
  {
    id: 'c3_ev_strip_chart',
    shortTitle: 'Stack Strip Chart',
    title: 'Gas Monitor Strip Chart (June 08)',
    category: 'Plant Logs & Sensor Data',
    summary:
      'Paper trend sheet pulled from the G-300 Control Room printer covering midnight to 02:00 AM. Worth inspecting both sides.',
    upgradedSummary:
      'Front shows a flat green line with a 22-minute blank gap from 01:08 AM to 01:30 AM. Back printout records the independent stack pressure jumping sharply at 01:12 AM—18 minutes before the main alarm sounded.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3StripChart,
    inspectionModel: 'c3_strip_chart',
    inspectionClues: [
      {
        id: 'c3_clue_strip_gap',
        face: 'front',
        label: '22-Minute Flatline Gap',
        shortBadge: '0.0 ppm Gap',
        xPercent: 54,
        yPercent: 50,
        findingText:
          'Between 01:08 AM and 01:30 AM, Stack Sensor GS-305 drew a completely flat 0.0 ppm line—no normal drift at all.',
        contradictionNote:
          'A live gas detector never sits completely frozen at zero with zero sensor ripple.',
      },
      {
        id: 'c3_clue_strip_spike',
        face: 'back',
        label: '01:12 AM Stack Pressure Jump',
        shortBadge: '01:12 Spike',
        xPercent: 52,
        yPercent: 48,
        findingText:
          'The reverse-side stack pressure trace spiked upward at 01:12 AM, eighteen minutes before Devon claims anything changed.',
        contradictionNote:
          'Disproves Devon Brooks saying stack pressure stayed flat until 01:30 AM.',
      },
    ],
    investigationPhase: 1,
  },
  {
    id: 'c3_ev_sensor_cartridge',
    shortTitle: 'Sensor Cartridge',
    title: 'Stack Sensor GS-305 Cartridge',
    category: 'Broken Plant Equipment',
    summary:
      'Removed sensing head from Stack Monitor GS-305. Caledon claims morning fog froze it up.',
    upgradedSummary:
      'Dry and frost-free—instead, a strip of clear packing tape was pressed tightly across the inlet grille, blocking gas from reaching the detector.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3SensorCartridge,
    inspectionModel: 'c3_sensor_cartridge',
    inspectionClues: [
      {
        id: 'c3_clue_sensor_plug',
        face: 'front',
        label: 'Taped Inlet Grille',
        shortBadge: 'Clear Tape',
        xPercent: 50,
        yPercent: 28,
        findingText:
          'No ice or fog residue at all. Clear packing tape was stuck cleanly over the gas inlet, blinding the sensor.',
        contradictionNote:
          'Proves Stack Sensor GS-305 was taped over deliberately rather than frozen by morning fog.',
      },
    ],
    investigationPhase: 1,
  },

  // Phase 2
  {
    id: 'c3_ev_valve_tag',
    shortTitle: 'Bypass Valve Tag',
    title: 'Lockout Tag from Bypass Valve V-312',
    category: 'Broken Plant Equipment',
    summary:
      'Yellow safety lockout tag pulled off the floor below Bypass Valve V-312 near the caustic sump.',
    upgradedSummary:
      'The heavy wire seal shows fresh diagonal cutter marks—snipped open deliberately—and the tag records V-312 must remain locked closed whenever the scrubber runs.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3ValveTag,
    inspectionModel: 'c3_valve_tag',
    inspectionClues: [
      {
        id: 'c3_clue_valve_wire',
        face: 'front',
        label: 'Freshly Snipped Lock Wire',
        shortBadge: 'Cut Wire',
        xPercent: 50,
        yPercent: 22,
        findingText:
          'Clean diagonal cutter marks prove the lockout wire was clipped open by hand, not shaken loose by vibration.',
        contradictionNote:
          'Disproves any claim that Bypass Valve V-312 opened from ordinary pipe shaking.',
      },
    ],
    investigationPhase: 2,
  },
  {
    id: 'c3_ev_caustic_vial',
    shortTitle: 'Caustic Sump Vial',
    title: 'Sump Liquid Sample Vial #G3-02',
    category: 'Laboratory Sample',
    summary:
      'Glass sample bottle dipped from the bottom of Caustic Scrubber T-305 right after dawn. Inspect closely in 3D and test via Bench Assays.',
    upgradedSummary:
      'Dark cloudy liquid smelling sharply of rotten eggs. Bench Assays confirm spent caustic at pH 7.4 (far below the pH 11.0 minimum), heavy sulfide strip response, and degraded amine residue.',
    linkedTool: 'assays',
    thumbnailUrl: ASSETS.propC3CausticVial,
    inspectionModel: 'c3_caustic_vial',
    inspectionClues: [
      {
        id: 'c3_clue_vial_brown',
        face: 'back',
        label: 'Spent Brownish Sediment',
        shortBadge: 'Sludge',
        xPercent: 50,
        yPercent: 72,
        findingText:
          'Thick brownish sludge settled at the bottom—fresh caustic solution should be crystal clear.',
        contradictionNote:
          'Shows the scrubbing liquid inside Tower T-305 was completely worn out before June 08.',
      },
    ],
    investigationPhase: 2,
  },
  {
    id: 'c3_ev_kenji_note',
    shortTitle: 'Kenji Batch Note',
    title: 'Caustic Refill Batch Note',
    category: 'Field Note',
    summary:
      'Handwritten note from Kenji Sato: "Tank T-305 was supposed to get a fresh caustic soda charge on June 06. That delivery was postponed on orders from the Annex office, leaving the scrubber weak."',
    upgradedSummary:
      'Handwritten note from Kenji Sato: "Tank T-305 was supposed to get a fresh caustic soda charge on June 06. That delivery was postponed on orders from the Annex office, leaving the scrubber weak."',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3KenjiNote,
    isNoteOnly: true,
    investigationPhase: 2,
  },
  {
    id: 'c3_ev_lab_dossier',
    shortTitle: 'Gas Lab Dossier',
    title: 'GC-MS & MSDS Reference File (G-300)',
    category: 'Mass Spectrometry',
    summary:
      'Analytical file comparing the morning air sample pulled by Stack FL-300 against clean scrubbed discharge, plus plant chemical safety sheets.',
    upgradedSummary:
      'GC-MS shows heavy untreated hydrogen sulfide (H₂S) and carbonyl sulfide escaping past the scrubber—far above safe limits—violating the H₂S and Caustic Soda safety sheets.',
    linkedTool: 'gcms',
    thumbnailUrl: ASSETS.propC3LabDossier,
    investigationPhase: 2,
  },

  // Phase 3
  {
    id: 'c3_ev_liner_report',
    shortTitle: 'Liner Repair Report',
    title: 'Tower T-305 Internal Liner Inspection',
    category: 'Integrity Report',
    summary:
      'Inspection binder found inside the Director Annex file cabinet, dated ten days before the release.',
    upgradedSummary:
      'Front documents serious liner erosion inside Scrubber T-305 requiring a four-day shutdown. Back carries a red stamp deferring the repair to August, initialed "G.M."',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3LinerReport,
    inspectionModel: 'c3_liner_report',
    inspectionClues: [
      {
        id: 'c3_clue_liner_hole',
        face: 'front',
        label: 'Severe Liner Thinning Notice',
        shortBadge: '4-Day Fix',
        xPercent: 50,
        yPercent: 48,
        findingText:
          'Dated May 29: severe erosion along the caustic tray wall forced a recommendation to shut down T-305 for four days.',
        contradictionNote:
          'Contradicts Grant Mercer claiming no inspection recommended shutting down Tower T-305.',
      },
      {
        id: 'c3_clue_liner_sign',
        face: 'back',
        label: 'Deferral Stamp Initialed G.M.',
        shortBadge: 'Stamp G.M.',
        xPercent: 52,
        yPercent: 56,
        findingText:
          'Stamped "HOLD REPAIR UNTIL AUGUST — KEEP RUNNING" and initialed "G.M." on May 30.',
        contradictionNote:
          'Directly links Grant Mercer to postponing the urgent liner repair.',
      },
    ],
    investigationPhase: 3,
  },
  {
    id: 'c3_ev_pump_sheet',
    shortTitle: 'Pump Power Sheet',
    title: 'Circulation Pump P-305 Breaker Sheet',
    category: 'Plant Logs & Sensor Data',
    summary:
      'Electrical sheet tracking run status for Caustic Recirculation Pump P-305 on the night of June 08.',
    upgradedSummary:
      'Shows Pump P-305 was manually switched to OFF at 12:35 AM—cutting off the spray inside Scrubber T-305—and was not turned back on until 02:05 AM.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3PumpSheet,
    inspectionModel: 'c3_pump_sheet',
    inspectionClues: [
      {
        id: 'c3_clue_pump_off',
        face: 'front',
        label: 'Manual OFF Entry at 12:35 AM',
        shortBadge: 'Manual OFF',
        xPercent: 50,
        yPercent: 52,
        findingText:
          'Manual OFF logged at 12:35 AM with zero fault trip codes—someone shut the scrubber spray off deliberately.',
        contradictionNote:
          'Disproves Mercer claiming Pump P-305 tripped off automatically.',
      },
    ],
    investigationPhase: 3,
  },
  {
    id: 'c3_ev_incentive_memo',
    shortTitle: 'EPA Liner Dossier',
    title: 'EPA Liner Certification Dossier',
    category: 'Integrity Report',
    summary:
      'Confidential envelope retrieved near the stack perimeter office drop-box. Inspect both sides carefully.',
    upgradedSummary:
      'Front holds a March 18, 2024 EPA Title V liner certification signed by Grant Mercer under federal criminal penalty swearing Tower T-305 passed inspection. Back shows a handwritten red-ink note warning that an unscheduled June teardown triggers an EPA vessel audit that would expose the falsified filing.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3IncentiveMemo,
    inspectionModel: 'c3_incentive_memo',
    inspectionClues: [
      {
        id: 'c3_clue_memo_bonus',
        face: 'front',
        label: 'Falsified EPA Liner Filing',
        shortBadge: 'EPA Forgery',
        xPercent: 50,
        yPercent: 46,
        findingText:
          'Signed by Grant Mercer, P.E. on March 18, 2024 under federal criminal penalty, falsely certifying Tower T-305\'s corroded liner passed ultrasonic thickness inspection.',
        contradictionNote:
          'Proves Mercer submitted a criminally falsified federal liner certification two months before May 29\'s corrosion warning.',
      },
      {
        id: 'c3_clue_memo_date',
        face: 'back',
        label: 'EPA Audit Cover-Up Note',
        shortBadge: 'Audit Risk',
        xPercent: 50,
        yPercent: 54,
        findingText:
          'Handwritten note: "An unscheduled four-day T-305 teardown triggers a mandatory EPA vessel audit before June 30 and exposes my March filing. Hold until August."',
        contradictionNote:
          'Proves the motive behind hiding the repair warning and bypassing Scrubber T-305.',
      },
    ],
    investigationPhase: 3,
  },

  // Court-Entered Climax Exhibit (handed over by Tessa Lindholm in Hearing 3!)
  {
    id: 'c3_ev_tessa_override_log',
    shortTitle: 'Override Printout',
    title: 'Signed Backup Override Printout',
    category: 'Field Note',
    summary:
      'Recovered from the jammed back tray of the control-room printer at 12:30 AM and handed to the Board by Tessa Lindholm: authorizes opening Bypass Valve V-312, stopping Pump P-305, and taping GS-305 until morning. Bears Grant Mercer\'s personal keycard ID (GM-104) and signature.',
    upgradedSummary:
      'Recovered from the jammed back tray of the control-room printer at 12:30 AM and handed to the Board by Tessa Lindholm: authorizes opening Bypass Valve V-312, stopping Pump P-305, and taping GS-305 until morning. Bears Grant Mercer\'s personal keycard ID (GM-104) and signature.',
    linkedTool: 'samples',
    thumbnailUrl: ASSETS.propC3OverridePrintout,
    isNoteOnly: true,
    midTrialCourtExhibit: true,
    investigationPhase: 3,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// LAB DATA (GC-MS, BENCH ASSAYS, FTIR, MSDS, P&ID)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_03_GCMS_PEAKS: ChromatogramPeak[] = [
  {
    id: 'c3_pk_methane',
    retentionTimeMin: 2.15,
    widthMin: 0.24,
    measuredConc: 98.3,
    specConc: 98.4,
    unit: '% wt',
    compoundName: 'Clean Methane / Light Gas',
    formula: 'CH₄',
    isAnomalous: false,
    forensicNote: 'Normal fuel gas balance expected in the scrubbed stream.',
    mzFragments: [
      { mz: 16, relIntensity: 100, label: 'M+', isDiagnostic: true },
      { mz: 15, relIntensity: 85 },
      { mz: 14, relIntensity: 16 },
    ],
  },
  {
    id: 'c3_pk_co2',
    retentionTimeMin: 3.4,
    widthMin: 0.22,
    measuredConc: 1.4,
    specConc: 1.5,
    unit: '% wt',
    compoundName: 'Carbon Dioxide (Trace)',
    formula: 'CO₂',
    isAnomalous: false,
    forensicNote: 'Within expected normal residual levels after amine washing.',
    mzFragments: [
      { mz: 44, relIntensity: 100, label: 'M+', isDiagnostic: true },
      { mz: 28, relIntensity: 12 },
    ],
  },
  {
    id: 'c3_pk_h2s',
    retentionTimeMin: 5.85,
    widthMin: 0.28,
    measuredConc: 485.0,
    specConc: 4.0,
    unit: 'ppm',
    compoundName: 'Hydrogen Sulfide (Sour Gas)',
    formula: 'H₂S',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'c3_msds_h2s',
    forensicNote:
      'Over 120× above the safe stack limit. Raw sour gas reached Stack FL-300 without being washed.',
    mzFragments: [
      { mz: 34, relIntensity: 100, label: 'H₂S M+', isDiagnostic: true },
      { mz: 33, relIntensity: 42, label: 'HS+', isDiagnostic: true },
      { mz: 32, relIntensity: 44 },
    ],
  },
  {
    id: 'c3_pk_cos',
    retentionTimeMin: 7.2,
    widthMin: 0.26,
    measuredConc: 62.5,
    specConc: 2.0,
    unit: 'ppm',
    compoundName: 'Carbonyl Sulfide',
    formula: 'COS',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'c3_msds_cos',
    forensicNote:
      'Sharp spike showing gas passed around the caustic polishing stage instead of through fresh solution.',
    mzFragments: [
      { mz: 60, relIntensity: 100, label: 'COS M+', isDiagnostic: true },
      { mz: 32, relIntensity: 55 },
      { mz: 28, relIntensity: 24 },
    ],
  },
];

export const CASE_03_BENCH_ASSAYS: ChemicalAssay[] = [
  {
    id: 'c3_assay_ph',
    name: 'Caustic Strength Check (pH)',
    methodTag: 'pH Color Indicator',
    sampleMeasured: '7.4',
    specLimit: '12.5 – 13.8',
    unit: 'pH',
    idleColor: '#38bdf8',
    reactedColor: '#f59e0b',
    controlColor: '#8b5cf6',
    visualDescription:
      'Indicator turns dull amber-green instead of the deep violet expected from strong caustic soda.',
    contradictionSummary:
      'The scrubber liquid is practically neutral water—nowhere near strong enough to stop hydrogen sulfide.',
    linkedMsdsId: 'c3_msds_naoh',
  },
  {
    id: 'c3_assay_strip',
    name: 'Sulfide Test Strip',
    methodTag: 'Lead Acetate Paper',
    sampleMeasured: 'Black (3 s)',
    specLimit: 'White (< 5 ppm)',
    unit: 'color',
    idleColor: '#e2e8f0',
    reactedColor: '#1f2937',
    controlColor: '#f8fafc',
    visualDescription:
      'White paper strip turns deep charcoal black within seconds above the opened sump bottle.',
    contradictionSummary:
      'Instant black stain proves the sump liquid was completely saturated with sour gas.',
    linkedMsdsId: 'c3_msds_h2s',
  },
  {
    id: 'c3_assay_color',
    name: 'Sediment Clarity Check',
    methodTag: 'Optical Settling Tube',
    sampleMeasured: '218',
    specLimit: '< 15',
    unit: 'NTU',
    idleColor: '#cbd5e1',
    reactedColor: '#92400e',
    controlColor: '#e0f2fe',
    visualDescription:
      'Cloudy brownish sludge settles quickly at the base of the clear tube while the clean control stays crystal clear.',
    contradictionSummary:
      'Heavy brownish sludge confirms the solution was long overdue for replacement before June 08.',
    linkedMsdsId: 'c3_msds_naoh',
  },
];

export const CASE_03_FTIR_BANDS: FtirBand[] = [
  {
    id: 'c3_ftir_oh',
    wavenumberCm1: 3390,
    widthCm1: 180,
    sampleTransmittance: 54,
    refTransmittance: 52,
    functionalGroup: 'Water / Hydroxide Base',
    assignment: 'Normal aqueous carrier peak',
    isAnomalous: false,
    forensicNote: 'Matches ordinary water-based scrubber solution.',
  },
  {
    id: 'c3_ftir_sh',
    wavenumberCm1: 2565,
    widthCm1: 75,
    sampleTransmittance: 18,
    refTransmittance: 92,
    functionalGroup: 'S–H (Free Hydrogen Sulfide)',
    assignment: 'Strong dissolved sour gas stretch',
    isAnomalous: true,
    forensicNote:
      'Huge drop showing free hydrogen sulfide saturating the spent caustic liquid.',
  },
  {
    id: 'c3_ftir_cs',
    wavenumberCm1: 2060,
    widthCm1: 70,
    sampleTransmittance: 26,
    refTransmittance: 94,
    functionalGroup: 'O=C=S (Carbonyl Sulfide)',
    assignment: 'Asymmetric stretch of unscrubbed carbonyl sulfide',
    isAnomalous: true,
    forensicNote:
      'Confirms sulfur gases slipped straight through without chemical capture.',
  },
  {
    id: 'c3_ftir_ch',
    wavenumberCm1: 2925,
    widthCm1: 90,
    sampleTransmittance: 71,
    refTransmittance: 74,
    functionalGroup: 'C–H (Trace Amine)',
    assignment: 'Minor carryover from Tower A-301',
    isAnomalous: false,
    forensicNote: 'Normal small trace of washing solvent.',
  },
];

export const CASE_03_MSDS_RECORDS: MsdsRecord[] = [
  {
    id: 'c3_msds_h2s',
    chemicalName: 'Hydrogen Sulfide (Sour Gas)',
    formula: 'H₂S',
    casNumber: '7783-06-4',
    nfpa: { health: 4, flammability: 4, instability: 0 },
    flashPointC: 'Gas (flammable)',
    thermalDecompositionC: 'Breaks down above 500 °C',
    incompatibilities: ['Unlined carbon steel', 'Spent caustic baths', 'Strong oxidizers'],
    criticalClause:
      'Section 8: Release above 10 ppm causes eye and lung injury. Stack limit is 4 ppm; never vent untreated gas past a scrubber.',
    section10Summary:
      'The 485 ppm stack spike proves untreated toxic gas escaped—far above safe limits.',
    contradictsHearingId: 'c3_ce_5',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
  {
    id: 'c3_msds_naoh',
    chemicalName: 'Caustic Soda Solution (NaOH)',
    formula: 'NaOH (aq)',
    casNumber: '1310-73-2',
    nfpa: { health: 3, flammability: 0, instability: 1 },
    flashPointC: 'Non-flammable',
    thermalDecompositionC: 'Boils 105–138 °C (aq.)',
    incompatibilities: ['Heavy unbuffered acid gas', 'Reactive metals'],
    criticalClause:
      'Section 7: Replace batch immediately if pH drops below 11.0. Spent solution loses its ability to capture sulfur gas.',
    section10Summary:
      'Sample #G3-02 measured pH 7.4—completely spent—disproving claims that the scrubber was ready to protect the plant.',
    contradictsHearingId: 'c3_ce_6',
    investigationPhase: 2,
    isCaseRelevant: true,
  },
  {
    id: 'c3_msds_mdea',
    chemicalName: 'MDEA Washing Solution',
    formula: 'C₅H₁₃NO₂',
    casNumber: '105-59-9',
    nfpa: { health: 1, flammability: 1, instability: 0 },
    flashPointC: '126 °C',
    thermalDecompositionC: '247 °C',
    incompatibilities: ['Strong oxidizers'],
    criticalClause:
      'Section 5: Mildly irritating if splashed; handles bulk sulfur removal upstream of caustic polishing.',
    section10Summary: 'No unusual contamination tied to the MDEA solvent itself.',
    investigationPhase: 2,
    isCaseRelevant: false,
  },
  {
    id: 'c3_msds_cos',
    chemicalName: 'Carbonyl Sulfide (COS)',
    formula: 'COS',
    casNumber: '463-58-1',
    nfpa: { health: 3, flammability: 4, instability: 1 },
    flashPointC: 'Gas (flammable)',
    thermalDecompositionC: 'Slowly breaks down in warm water',
    incompatibilities: ['Sparks', 'Weak aqueous washes'],
    criticalClause:
      'Section 10: Passes through weak washes and breaks down slowly into toxic sulfur fumes. Stack limit: < 2 ppm.',
    section10Summary: 'Background sulfur gas normally removed before the final stack.',
    investigationPhase: 2,
    isCaseRelevant: false,
  },
];

export const CASE_03_PID_COMPONENTS: PidComponent[] = [
  {
    id: 'A-301',
    tag: 'A-301',
    name: 'Amine Absorber Tower',
    type: 'scrubber',
    designSpec: 'Primary gas wash · Removes bulk sour gas',
    incidentReading: 'Running normally · 62 psi',
    statusLabel: 'Nominal',
    telemetryNotes: 'Primary wash handled incoming gas flow without a pressure trip.',
    failureMechanism: 'Upstream gas wash showed normal levels throughout the night shift.',
    x: 155,
    y: 200,
  },
  {
    id: 'D-302',
    tag: 'D-302',
    name: 'Knock-Out Drum',
    type: 'vessel',
    designSpec: 'Catches liquid droplets before final scrubber',
    incidentReading: 'Steady level · 38%',
    statusLabel: 'Nominal',
    telemetryNotes: 'No sudden liquid slug or foaming recorded.',
    failureMechanism: 'Droplet separation remained within normal range.',
    x: 330,
    y: 220,
  },
  {
    id: 'T-305',
    tag: 'T-305',
    name: 'Caustic Polishing Scrubber',
    type: 'scrubber',
    designSpec: 'Final sulfur wash · Requires pH 12.5 – 13.8 & Pump P-305 ON',
    incidentReading: 'Liner thinning logged · Pump OFF 12:35–02:05 AM',
    statusLabel: 'Critical',
    telemetryNotes: 'Final safety wash had overdue caustic liquid and zero spray during the release.',
    failureMechanism: 'With spray shut off and weak caustic inside, sulfur gas could not be trapped.',
    x: 495,
    y: 185,
  },
  {
    id: 'V-312',
    tag: 'V-312',
    name: 'Scrubber Bypass Valve',
    type: 'valve',
    designSpec: 'Must stay LOCKED CLOSED while gas runs',
    incidentReading: 'Lockout wire snipped · Open during night shift',
    statusLabel: 'Tampered',
    telemetryNotes: 'Creates a direct shortcut around Scrubber T-305 straight to Stack FL-300.',
    failureMechanism: 'Opened manually around 12:30 AM, sending unwashed sour gas straight out the stack.',
    x: 535,
    y: 335,
  },
  {
    id: 'P-305',
    tag: 'P-305',
    name: 'Caustic Circulation Pump',
    type: 'pump',
    designSpec: 'Sprays caustic wash inside T-305',
    incidentReading: 'Switched OFF manually at 12:35 AM',
    statusLabel: 'Faulted',
    telemetryNotes: 'Breaker sheet shows no trip error—just a manual shutoff until 02:05 AM.',
    failureMechanism: 'Turning the pump off stopped all scrubbing inside Tower T-305.',
    x: 430,
    y: 292,
  },
  {
    id: 'GS-305',
    tag: 'GS-305',
    name: 'Stack Gas Sensor',
    type: 'piping',
    designSpec: 'Trips main alarm at 10 ppm H₂S',
    incidentReading: 'Flat 0.0 ppm · 01:08–01:30 AM',
    statusLabel: 'Tampered',
    telemetryNotes: 'Clear packing tape covered the inlet grille, blocking gas from the probe.',
    failureMechanism: 'Blinded intentionally so the alarm stayed silent during the release.',
    x: 660,
    y: 103,
  },
  {
    id: 'FL-300',
    tag: 'FL-300',
    name: 'Main Vent Stack',
    type: 'relief',
    designSpec: 'Final exit · < 4 ppm H₂S limit',
    incidentReading: 'Pressure spike at 01:12 AM · 485 ppm H₂S',
    statusLabel: 'Critical',
    telemetryNotes: 'Independent backup gauge jumped 18 minutes before the main alarm.',
    failureMechanism: 'Vented unwashed sour gas into the coastal wind at 01:30 AM.',
    x: 768,
    y: 186,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// BENCH CHEMICAL ASSAYS TUTORIAL INTRO DIALOGUE (CASE 03 DEBUT)
// ─────────────────────────────────────────────────────────────────────────────

export const MAYA_ASSAYS_INTRO_DIALOGUE: DialogueLine[] = [
  {
    id: 'c3-assays-tut-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'chime',
    highlightTerms: ['Bench Assays'],
    text: 'Quick briefing before we test Sump Bottle #G3-02, Alex—we just unlocked Bench Assays!',
  },
  {
    id: 'c3-assays-tut-1-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['GC-MS', 'Stack FL-300'],
    text: 'Corrosive liquid caustic would wreck our GC-MS column, which we reserve strictly for gaseous Stack FL-300 discharge.',
  },
  {
    id: 'c3-assays-tut-1-c',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['FTIR', 'pH'],
    text: 'And FTIR is off the table here too—heavy water swamps infrared absorption and cannot read exact pH or suspended iron sulfide sludge.',
  },
  {
    id: 'c3-assays-tut-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    highlightTerms: ['GC-MS', 'Bench Assays'],
    text: 'So GC-MS proves what vented from the stack, while Bench Assays are the only valid way to measure whether the caustic bath itself was spent.',
  },
  {
    id: 'c3-assays-tut-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    highlightTerms: ['Run Assay', 'MSDS Library'],
    text: 'Pick each reagent test, hit Run Assay to log every failure, then cross-reference your lab proof directly inside the MSDS Library!',
  },
  {
    id: 'c3-assays-tut-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Opening the wet-chemistry bench now!',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// INVESTIGATION ZONES (3 PHASES · CONDITIONAL UNLOCKS + DISTINCT TINTS)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_03_ZONES: InvestigationZone[] = [
  // PHASE 1
  {
    id: 'c3_scrubber_deck',
    name: 'Scrubber Deck & Gatehouse',
    shortName: 'Scrubber Deck',
    subtitle: 'Outdoor walkway at the base of Block G-300 where Rosa Delgado keeps the gate log and Tessa Lindholm waited for the morning briefing.',
    backdropImage: ASSETS.caledonScrubberDeckBg,
    objectPosition: 'center center',
    presentNpcId: 'delgado',
    investigationPhase: 1,
    entryDialogue: [
      {
        id: 'c3-z1-entry-0',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'June 08, 2024 · 06:35 AM\nCaledon Gas Recovery · Scrubber Deck & Gatehouse',
      },
      {
        id: 'c3-z1-entry-0b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Brr—okay, there is a cool sea breeze off the harbor, Alex, but it barely feels chilly enough to freeze a heavy steel gas monitor.',
      },
      {
        id: 'c3-z1-entry-0c',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'My thought exactly. Blaming a June coastal morning for a dead H₂S alarm feels paper-thin.',
      },
      {
        id: 'c3-z1-entry-1a',
        speakerId: 'delgado',
        speakerNameOverride: '???',
        mood: 'confident',
        style: 'speech',
        text: 'Hah! Glad somebody from outside finally said it!',
      },
      {
        id: 'c3-z1-entry-1a-b',
        speakerId: 'delgado',
        speakerNameOverride: '???',
        mood: 'confident',
        style: 'speech',
        text: "Management's really trying to sell a freak June frost out here.",
      },
      {
        id: 'c3-z1-entry-1b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Oh, morning! Were you working the gatehouse last night?',
      },
      {
        id: 'c3-z1-entry-1',
        speakerId: 'delgado',
        mood: 'neutral',
        style: 'speech',
        introducesCharacterId: 'delgado',
        text: 'Sure was—half a thermos of bad coffee and a clear view of the deck. Rosa Delgado, night gate attendant.',
      },
      {
        id: 'c3-z1-entry-1-b',
        speakerId: 'delgado',
        mood: 'neutral',
        style: 'speech',
        text: 'Take a look around whenever you are ready.',
      },
      {
        id: 'c3-z1-entry-2a',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Thanks, Rosa! Come on, Alex, let us head over toward the—',
      },
      {
        id: 'c3-z1-entry-2b',
        speakerId: 'lindholm',
        speakerNameOverride: '???',
        mood: 'shocked',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'O-oh! Watch out—!',
      },
      {
        id: 'c3-z1-entry-2c',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: 'Whoa—! Easy there, I have got your arm!',
      },
      {
        id: 'c3-z1-entry-2c-b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'Hang on, let me catch those folders before the wind takes them!',
      },
      {
        id: 'c3-z1-entry-2d',
        speakerId: 'lindholm',
        speakerNameOverride: '???',
        mood: 'sweating',
        style: 'speech',
        text: 'I am so, so sorry! I was hurrying across the deck with these shift clipboards and completely walked right into you...',
      },
      {
        id: 'c3-z1-entry-2e',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Hey, no harm done at all—not even one page hit the grate! I am Maya, and this is Alex from the Safety Board.',
      },
      {
        id: 'c3-z1-entry-2',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        introducesCharacterId: 'lindholm',
        text: 'Thank you for catching them... I am Tessa—Tessa Lindholm.',
      },
      {
        id: 'c3-z1-entry-2-b',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'I help keep the office paperwork sorted for Block G-300. Sorry I am so jumpy... last night shook everyone up.',
      },
      {
        id: 'c3-z1-entry-3',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'No rush at all, Tessa. We are just here to check the deck and get the facts straight.',
      },
    ],
    hotspots: [
      {
        id: 'c3_hs_pid_board',
        label: 'Block G-300 Wall Diagram',
        sublabel: 'Piping layout around Tower T-305',
        kind: 'log',
        xPercent: 23,
        yPercent: 54,
        grantsEvidenceId: 'c3_ev_pid',
        dialogue: [
          {
            id: 'c3-hs-pid-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Good—a clean piping diagram for Scrubber Block G-300. Shows the bypass loop around Tower T-305 clearly.',
          },
          {
            id: 'c3-hs-pid-2',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'I grabbed a copy so we can pull it up anytime we need to trace the pipes.',
          },
        ],
      },
      {
        id: 'c3_hs_wind_sock',
        label: 'Deck Wind Sock',
        sublabel: 'Check coastal breeze & thermometer',
        kind: 'instrument',
        xPercent: 78,
        yPercent: 21,
        dialogue: [
          {
            id: 'c3-hs-wind-1',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Steady coastal breeze blowing west—straight toward where the two contractors were working.',
          },
          {
            id: 'c3-hs-wind-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'And notice the thermometer by the railing: 16 °C at dawn. Hardly freezing weather for a June sensor.',
          },
        ],
      },
      {
        id: 'c3_hs_sensor_box',
        label: 'Returned Sensor Tray',
        sublabel: 'Removed Stack Sensor GS-305 head',
        kind: 'equipment',
        xPercent: 55,
        yPercent: 84,
        grantsEvidenceId: 'c3_ev_sensor_cartridge',
        dialogue: [
          {
            id: 'c3-hs-sens-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Hold on—maintenance already pulled Stack Sensor GS-305 and left the cartridge in this plastic tray.',
          },
          {
            id: 'c3-hs-sens-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Let us take a closer look at that inlet grille later. If ice really froze it, we should see moisture or frost marks.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c3_talk_rosa_shift',
        label: 'Did anyone pass the gate last night?',
        npcId: 'delgado',
        subtleClueSummary: 'Rosa saw a hooded driver take a utility cart with a bolt cutter toward V-312 at 12:18 AM.',
        grantsEvidenceId: 'c3_ev_gate_note',
        dialogue: [
          {
            id: 'c3-t-rosa-1',
            speakerId: 'delgado',
            mood: 'thinking',
            style: 'speech',
            text: 'At 12:18 AM, a utility cart rolled past my window toward Valve V-312—no work ticket on the clipboard, driver hood pulled low.',
          },
          {
            id: 'c3-t-rosa-2',
            speakerId: 'delgado',
            mood: 'neutral',
            style: 'speech',
            text: 'A heavy bolt cutter rattled in the back basket—and two young guys ended up in the clinic gagging because somebody cut corners out here.',
          },
          {
            id: 'c3-t-rosa-2-c',
            speakerId: 'delgado',
            mood: 'neutral',
            style: 'speech',
            text: 'Take the note from my pocket pad, and ask Devon in the Control Room why nobody logged it.',
          },
          {
            id: 'c3-t-rosa-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Thank you, Rosa. That gives us a strong reason to go check the Control Room logs next.',
          },
        ],
      },
      {
        id: 'c3_talk_tessa_intro',
        label: 'Ask Tessa about the night handoff',
        npcId: 'lindholm',
        subtleClueSummary: 'The control-room printer jammed around 12:30 AM before someone walked off with a strip.',
        grantsEvidenceId: 'c3_ev_tessa_note',
        dialogue: [
          {
            id: 'c3-t-tessa-1',
            speakerId: 'lindholm',
            mood: 'sweating',
            style: 'speech',
            text: 'I was still up late catching up on filing when the control-room printer jammed around 12:30 AM with an awful clicking sound.',
          },
          {
            id: 'c3-t-tessa-2',
            speakerId: 'lindholm',
            mood: 'thinking',
            style: 'speech',
            text: 'Before I could check, someone pulled a long strip from the back tray and walked briskly toward the office annex.',
          },
          {
            id: 'c3-t-tessa-2-b',
            speakerId: 'lindholm',
            mood: 'thinking',
            style: 'speech',
            text: 'Here, I wrote down the time for you—please, I only started eight months ago and cannot afford to lose this job over guessing.',
          },
          {
            id: 'c3-t-tessa-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Hmm... she is scared out of her boots, Alex, and she definitely saw more than she is comfortable saying right now.',
          },
          {
            id: 'c3-t-tessa-3-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us not push her until we have hard proof.',
          },
        ],
      },
      {
        id: 'c3_talk_rosa_weather',
        label: 'Was there a cold snap last night?',
        npcId: 'delgado',
        subtleClueSummary: 'Weather was mild and dry at 14 °C—no chance of frost.',
        dialogue: [
          {
            id: 'c3-t-rosa-w1',
            speakerId: 'delgado',
            mood: 'confident',
            style: 'speech',
            text: 'Ha! Whoever wrote that memo has not stepped outside since February—mild breeze, dry sky, maybe 14 °C at midnight.',
          },
          {
            id: 'c3-t-rosa-w1-c',
            speakerId: 'delgado',
            mood: 'neutral',
            style: 'speech',
            text: 'I brought my heavy coat out of habit and ended up rolling my sleeves up by twelve-thirty.',
          },
          {
            id: 'c3-t-rosa-w1-d',
            speakerId: 'delgado',
            mood: 'thinking',
            style: 'speech',
            text: 'Funny how upstairs always blames the bay fog whenever they do not want anyone climbing up to check the hardware.',
          },
          {
            id: 'c3-t-rosa-w2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(So much for a frozen sensor caused by a cold snap.)',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c3_pres_rosa_sensor',
        acceptedEvidenceIds: ['c3_ev_sensor_cartridge', 'c3_ev_pid'],
        dialogue: [
          {
            id: 'c3-pr-rosa-1',
            speakerId: 'delgado',
            mood: 'thinking',
            style: 'speech',
            text: 'Look closely at that cartridge, kid. Nobody climbs up to Tower T-305 at midnight just for fresh air.',
          },
          {
            id: 'c3-pr-rosa-2',
            speakerId: 'delgado',
            mood: 'confident',
            style: 'speech',
            text: 'Show it to Devon up in the Control Room—see if he still blames the weather.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c3-pr-rosa-fb-1',
        speakerId: 'delgado',
        mood: 'neutral',
        style: 'speech',
        text: 'I just watch the gate, Investigator. You will get better answers from the folks inside the unit.',
      },
    ],
  },
  {
    id: 'c3_control_room',
    name: 'G-300 Control Room',
    shortName: 'Control Room',
    subtitle: 'Strip-chart console where Devon Brooks watched the overnight scrubber alarms.',
    backdropImage: ASSETS.caledonControlRoomBg,
    objectPosition: 'center center',
    presentNpcId: 'brooks',
    investigationPhase: 1,
    unlockRequiresEvidenceIds: ['c3_ev_pid'],
    unlockRequiresTalkTopicIds: ['c3_talk_rosa_shift'],
    unlockDialogue: [
      {
        id: 'c3-unlock-cr-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: "We have the piping diagram and Rosa's note about that midnight cart!",
      },
      {
        id: 'c3-unlock-cr-1-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: "We should head up to the Control Room and compare it with Devon's chart.",
      },
      {
        id: 'c3-unlock-cr-2',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Agreed. Let us see what the gas monitor actually printed between midnight and 01:30 AM.',
      },
    ],
    entryDialogue: [
      {
        id: 'c3-z2-entry-0',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'June 08, 2024 · 07:10 AM\nCaledon Gas Recovery · G-300 Control Room',
      },
      {
        id: 'c3-z2-entry-0b',
        speakerId: 'brooks',
        speakerNameOverride: '???',
        mood: 'sweating',
        style: 'speech',
        text: 'Zero... still flat zero all the way across... how on earth did it not chirp until one-thirty...?',
      },
      {
        id: 'c3-z2-entry-0c',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Psst, Alex—he has not even noticed we walked in.',
      },
      {
        id: 'c3-z2-entry-0d',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Ahem. Excuse us—got a minute?',
      },
      {
        id: 'c3-z2-entry-0e',
        speakerId: 'brooks',
        speakerNameOverride: '???',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Whoa—! Look, I already told the morning supervisor, my screen stayed green right up until 01:30 AM!',
      },
      {
        id: 'c3-z2-entry-0e-b',
        speakerId: 'brooks',
        speakerNameOverride: '???',
        mood: 'shocked',
        style: 'speech',
        text: 'I did not miss a warning!',
      },
      {
        id: 'c3-z2-entry-1a',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Take a breath—we are Alex Chen and Maya Patel with the Safety Board, not management.',
      },
      {
        id: 'c3-z2-entry-1a-b',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'We are just here to check the strip chart and sensor.',
      },
      {
        id: 'c3-z2-entry-1',
        speakerId: 'brooks',
        mood: 'sweating',
        style: 'speech',
        introducesCharacterId: 'brooks',
        text: 'Oh... sorry for snapping like that. Devon Brooks—I ran the night console here in G-300.',
      },
      {
        id: 'c3-z2-entry-1-b',
        speakerId: 'brooks',
        mood: 'sweating',
        style: 'speech',
        text: 'Feel free to pull the printer strip, I have nothing to hide.',
      },
    ],
    hotspots: [
      {
        id: 'c3_hs_strip_chart',
        label: 'Printer Strip Chart',
        sublabel: 'June 08 overnight trend sheet',
        kind: 'log',
        xPercent: 34,
        yPercent: 63,
        grantsEvidenceId: 'c3_ev_strip_chart',
        dialogue: [
          {
            id: 'c3-hs-strip-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Here is the June 08 paper trace from midnight to 02:00 AM. Notice the line looks oddly flat right before the alarm.',
          },
          {
            id: 'c3-hs-strip-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Let us inspect both sides closely—there is backup pressure printing on the back too!',
          },
        ],
      },
      {
        id: 'c3_hs_coffee_mug',
        label: 'Warm Coffee Mug & Logbook',
        sublabel: 'Night-shift desk check',
        kind: 'instrument',
        xPercent: 80,
        yPercent: 81,
        dialogue: [
          {
            id: 'c3-hs-mug-1',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'A half-empty thermos and a neat handwriting log. Looks like Devon really did sit here most of the night.',
          },
        ],
      },
      {
        id: 'c3_hs_dcs_screens',
        label: 'DCS Scrubber Telemetry Displays',
        sublabel: 'Live G-300 trend & alarm monitors',
        kind: 'instrument',
        xPercent: 56,
        yPercent: 48,
        dialogue: [
          {
            id: 'c3-hs-dcs-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'All green curves across the screens right now. No wonder Devon felt calm watching from this chair.',
          },
          {
            id: 'c3-hs-dcs-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'A control display only repeats what its field sensors send back. If a sensor reads flat, the board stays quiet.',
          },
          {
            id: 'c3-hs-dcs-3',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'That is what I keep telling everyone! I would never sit through a live gas alarm!',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c3_talk_brooks_alarm',
        label: 'When did the gas alarm sound?',
        npcId: 'brooks',
        subtleClueSummary: 'Devon says GS-305 stayed flat at zero until 01:30 AM.',
        dialogue: [
          {
            id: 'c3-t-brooks-1',
            speakerId: 'brooks',
            mood: 'neutral',
            style: 'speech',
            text: 'First chirp hit at 01:30 AM sharp, right after someone outside shouted on the radio. Before that, GS-305 read zero flat.',
          },
          {
            id: 'c3-t-brooks-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'Sterling told me the cold air probably fogged the monitor. That is why I stood by the green line.',
          },
          {
            id: 'c3-t-brooks-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'You really bought a June frost story just because a corporate lawyer pitched it to you?',
          },
          {
            id: 'c3-t-brooks-4',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'Look, I have a kid with asthma bills and one board license—when management hands you a lifeline at six in the morning, you grab it.',
          },
        ],
      },
      {
        id: 'c3_talk_brooks_rounds',
        label: 'Did you step away after midnight?',
        npcId: 'brooks',
        subtleClueSummary: 'Devon walked out for coffee from 12:15 to 12:35 AM.',
        dialogue: [
          {
            id: 'c3-t-brooks-r1',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'Okay, maybe I walked down the hall for fresh coffee around 12:15 AM for twenty minutes. Everything looked quiet when I left!',
          },
          {
            id: 'c3-t-brooks-r1-b',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Grabbing coffee on a twelve-hour graveyard shift is not a crime, Devon—did anything look out of place when you came back?',
          },
          {
            id: 'c3-t-brooks-r1-c',
            speakerId: 'brooks',
            mood: 'thinking',
            style: 'speech',
            text: 'Come to think of it, the printer tray was blinking a paper-jam light right at 12:35 AM—I just cleared the top sheet and sat back down.',
          },
          {
            id: 'c3-t-brooks-r2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(12:15 to 12:35 AM—right when Rosa saw the utility cart and right when the control-room printer jammed.)',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c3_pres_brooks_tamper',
        acceptedEvidenceIds: ['c3_ev_sensor_cartridge', 'c3_ev_strip_chart'],
        dialogue: [
          {
            id: 'c3-pr-brooks-1',
            speakerId: 'brooks',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Hold on—is that GS-305?! Wait... the sensor was not fogged by cold air at all!',
          },
          {
            id: 'c3-pr-brooks-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'Someone tampered with it while my chair was empty during that coffee break... I swear it was not me!',
          },
          {
            id: 'c3-pr-brooks-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(That broke his denial right open. I added Devon\'s admission to his profile notes.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c3-pr-brooks-fb-1',
        speakerId: 'brooks',
        mood: 'sweating',
        style: 'speech',
        text: 'I do not know what to tell you about that—all I watched was the strip chart on my desk.',
      },
    ],
  },

  // PHASE 2 (Between Hearing 1 & Hearing 2)
  {
    id: 'c3_caustic_sump',
    name: 'Caustic Sump & Bypass Area',
    shortName: 'Caustic Sump',
    subtitle: 'Lower deck beneath Scrubber Tower T-305 where Bypass Valve V-312 and the caustic drain sit.',
    backdropImage: ASSETS.caledonCausticSumpBg,
    objectPosition: 'center center',
    presentNpcId: 'nair',
    investigationPhase: 2,
    entryDialogue: [
      {
        id: 'c3-z3-entry-0',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'June 08, 2024 · 11:45 AM\nCaledon Gas Recovery · Caustic Sump & Bypass Area',
      },
      {
        id: 'c3-z3-entry-0b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Ugh, that sour smell is way sharper down here beneath Tower T-305—and look at that dark puddle near the sump piping!',
      },
      {
        id: 'c3-z3-entry-0c',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'That piping ties straight into Bypass Valve V-312. Let us check the lockout hardware—',
      },
      {
        id: 'c3-z3-entry-1a',
        speakerId: 'nair',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'Step wide around that puddle unless you want caustic eating your sneakers—drain pan still stinks from last night.',
      },
      {
        id: 'c3-z3-entry-1b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Good save! Thanks—you work maintenance down on this deck?',
      },
      {
        id: 'c3-z3-entry-1',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        introducesCharacterId: 'nair',
        text: 'Yep. Priya Nair—area mechanic for Block G-300.',
      },
      {
        id: 'c3-z3-entry-1-b',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        text: 'Chair Morales gave me a heads-up you two would be coming down to look over the bypass loop.',
      },
      {
        id: 'c3-z3-entry-2',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: "Glad you are here, Priya. Devon's testimony proved the stack sensor was taped—not frozen.",
      },
      {
        id: 'c3-z3-entry-2-b',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Now we need to know how raw sour gas actually bypassed Scrubber T-305.',
      },
    ],
    hotspots: [
      {
        id: 'c3_hs_valve_tag',
        label: 'Bypass Valve Tag (V-312)',
        sublabel: 'Loose yellow tag & snipped wire',
        kind: 'valve',
        xPercent: 32,
        yPercent: 66,
        grantsEvidenceId: 'c3_ev_valve_tag',
        dialogue: [
          {
            id: 'c3-hs-tag-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Right at Bypass Valve V-312—the yellow lockout tag is hanging loose off the wheel, and the snipped wire loop is lying on the grating right below it.',
          },
          {
            id: 'c3-hs-tag-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: "Remember Rosa's gate note? A utility cart with a bolt cutter!",
          },
          {
            id: 'c3-hs-tag-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Take a close look at that wire loop.',
          },
        ],
      },
      {
        id: 'c3_hs_caustic_vial',
        label: 'Sump Sample Bottle #G3-02',
        sublabel: 'Cloudy liquid from Tower T-305',
        kind: 'instrument',
        xPercent: 80,
        yPercent: 69,
        grantsEvidenceId: 'c3_ev_caustic_vial',
        dialogue: [
          {
            id: 'c3-hs-vial-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Eww, look how murky and brownish this sump sample is! Fresh caustic wash is supposed to be clear.',
          },
          {
            id: 'c3-hs-vial-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Water-heavy caustic destroys a GC-MS column and swamps an FTIR spectrum—so only wet Bench Assays can measure its pH and sulfide load.',
          },
          {
            id: 'c3-hs-vial-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Let us inspect #G3-02 closely, then run Bench Assays back in the lab!',
          },
        ],
      },
      {
        id: 'c3_hs_tower_manway',
        label: 'Tower T-305 Inspection Manway',
        sublabel: 'Bolted lower vessel access hatch',
        kind: 'equipment',
        xPercent: 64,
        yPercent: 58,
        dialogue: [
          {
            id: 'c3-hs-man-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'That round bolted hatch on the side of Tower T-305 looks like it has not been opened in months.',
          },
          {
            id: 'c3-hs-man-2',
            speakerId: 'nair',
            mood: 'neutral',
            style: 'speech',
            text: 'We only pull that manway during a full turnaround so inspectors can crawl inside and check the rubber liner.',
          },
          {
            id: 'c3-hs-man-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Sour gas eats straight through bare carbon steel if that inner liner fails. Good thing to keep in mind.)',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c3_talk_nair_valve',
        label: 'Was Valve V-312 locked before June 08?',
        npcId: 'nair',
        subtleClueSummary: 'Priya checked the padlock wire Friday; found it open Saturday morning.',
        dialogue: [
          {
            id: 'c3-t-nair-1',
            speakerId: 'nair',
            mood: 'neutral',
            style: 'speech',
            text: 'I checked that steel padlock wire Friday afternoon—tight and sealed, because V-312 routes raw sour gas straight around Tower T-305.',
          },
          {
            id: 'c3-t-nair-2',
            speakerId: 'nair',
            mood: 'sweating',
            style: 'speech',
            text: 'When I walked down at 05:00 AM, the handle was cracked half-open and my tag was tossed near the drain.',
          },
          {
            id: 'c3-t-nair-2-b',
            speakerId: 'nair',
            mood: 'sweating',
            style: 'speech',
            text: 'Somebody wanted that gas past the tower—and did not care who was standing downwind.',
          },
        ],
      },
      {
        id: 'c3_talk_nair_flush',
        label: 'How did the sump smell at dawn?',
        npcId: 'nair',
        subtleClueSummary: 'Strong sulfur odor—Priya points to Kenji Sato in the Scrubbing Lab.',
        dialogue: [
          {
            id: 'c3-t-nair-2b',
            speakerId: 'nair',
            mood: 'thinking',
            style: 'speech',
            text: 'Strong rotten eggs—far worse than a normal washdown. You should take that sample straight to Kenji Sato in the Scrubbing Lab.',
          },
          {
            id: 'c3-t-nair-2c',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Did you report that smell up to the Annex office when you clocked in at five?',
          },
          {
            id: 'c3-t-nair-2d',
            speakerId: 'nair',
            mood: 'confident',
            style: 'speech',
            text: 'First thing I did—and Mercer\'s desk brushed it off as "harmless morning stack drift," which is exactly why I left that sump bottle intact for you.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c3_pres_nair_valve',
        acceptedEvidenceIds: ['c3_ev_valve_tag', 'c3_ev_caustic_vial'],
        dialogue: [
          {
            id: 'c3-pr-nair-1',
            speakerId: 'nair',
            mood: 'confident',
            style: 'speech',
            text: 'Clean wire-cutter nip on that tag, and sour sump liquid right below V-312.',
          },
          {
            id: 'c3-pr-nair-2',
            speakerId: 'nair',
            mood: 'neutral',
            style: 'speech',
            text: 'Get that bottle over to Kenji\'s bench so the Board sees the real pH.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c3-pr-nair-fb-1',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        text: 'Not my department, Investigator. I stick to valves, lockouts, and repair tickets down here.',
      },
    ],
  },
  {
    id: 'c3_scrubbing_lab',
    name: 'Scrubbing QA Lab',
    shortName: 'Scrubbing Lab',
    subtitle: 'Plant lab benches where Kenji Sato tests scrubber wash strength and stack gas samples.',
    backdropImage: ASSETS.caledonScrubbingLabBg,
    objectPosition: 'center center',
    presentNpcId: 'sato',
    investigationPhase: 2,
    unlockRequiresEvidenceIds: ['c3_ev_caustic_vial', 'c3_ev_valve_tag'],
    unlockDialogue: [
      {
        id: 'c3-unlock-lab-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'We have the snipped valve tag and the cloudy sump vial!',
      },
      {
        id: 'c3-unlock-lab-1-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Let us bring these to the Scrubbing Lab—Kenji can help confirm what is inside and share the stack gas readings.',
      },
      {
        id: 'c3-unlock-lab-2',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Good call. Hard chemistry will settle whether the scrubber was even capable of working.',
      },
    ],
    entryDialogue: [
      {
        id: 'c3-z4-entry-0',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'June 08, 2024 · 12:20 PM\nCaledon Gas Recovery · Scrubbing QA Lab',
      },
      {
        id: 'c3-z4-entry-0b',
        speakerId: 'sato',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'Leave the sample bottle on the stainless tray, please. Do not set wet glass on my bench logs.',
      },
      {
        id: 'c3-z4-entry-0c',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Heh—good afternoon! Actually, we are Alex Chen and Maya Patel from the Safety Board, not the sample runner.',
      },
      {
        id: 'c3-z4-entry-1',
        speakerId: 'sato',
        speakerNameOverride: '???',
        mood: 'neutral',
        style: 'speech',
        text: 'Ah. Forgive me—I did not look up from the hood.',
      },
      {
        id: 'c3-z4-entry-1-b',
        speakerId: 'sato',
        mood: 'neutral',
        style: 'speech',
        introducesCharacterId: 'sato',
        text: 'Kenji Sato, QA chemist here. Your morning stack gas printout is already pulled and waiting on the counter.',
      },
    ],
    hotspots: [
      {
        id: 'c3_hs_lab_dossier',
        label: 'GC-MS Stack Gas Dossier',
        sublabel: 'Morning air reading from Stack FL-300',
        kind: 'log',
        xPercent: 22,
        yPercent: 80,
        grantsEvidenceId: 'c3_ev_lab_dossier',
        dialogue: [
          {
            id: 'c3-hs-dos-1',
            speakerId: 'sato',
            mood: 'neutral',
            style: 'speech',
            text: 'That folder holds the morning gas reading from Stack FL-300 alongside the chemical safety sheets.',
          },
          {
            id: 'c3-hs-dos-1-b',
            speakerId: 'sato',
            mood: 'neutral',
            style: 'speech',
            text: 'Check the hydrogen sulfide peak carefully.',
          },
          {
            id: 'c3-hs-dos-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Got it. We will open the GC-MS Analyzer and check the MSDS sheets before the next hearing.',
          },
        ],
      },
      {
        id: 'c3_hs_test_rack',
        label: 'Unused Caustic Reagent Pallet',
        sublabel: 'Shrink-wrapped soda ash jugs',
        kind: 'equipment',
        xPercent: 87,
        yPercent: 67,
        dialogue: [
          {
            id: 'c3-hs-rack-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Half the fresh soda ash jugs are still shrink-wrapped on the pallet—unused.',
          },
        ],
      },
      {
        id: 'c3_hs_fume_hood',
        label: 'Stainless Fume Hood & Sample Rack',
        sublabel: 'Negative-pressure sour-gas bench',
        kind: 'instrument',
        xPercent: 65,
        yPercent: 52,
        dialogue: [
          {
            id: 'c3-hs-hood-1',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'The exhaust fan inside that glass hood is humming like a jet engine.',
          },
          {
            id: 'c3-hs-hood-2',
            speakerId: 'sato',
            mood: 'neutral',
            style: 'speech',
            text: 'Standard precaution for hydrogen sulfide. At high levels it deadens your sense of smell before you realize the danger.',
          },
          {
            id: 'c3-hs-hood-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Which is why field crews rely on calibrated stack monitors instead of their noses.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c3_talk_kenji_caustic',
        label: 'When was the caustic tank last refreshed?',
        npcId: 'sato',
        subtleClueSummary: 'June 06 refill was held back by the Annex office.',
        grantsEvidenceId: 'c3_ev_kenji_note',
        dialogue: [
          {
            id: 'c3-t-kenji-1',
            speakerId: 'sato',
            mood: 'thinking',
            style: 'speech',
            text: 'It was due for fresh caustic soda on June 06—strong pH 13 alkali that strips acidic hydrogen sulfide out of the gas as harmless salt.',
          },
          {
            id: 'c3-t-kenji-1-c',
            speakerId: 'sato',
            mood: 'thinking',
            style: 'speech',
            text: 'Once exhausted near neutral pH 7, raw sour gas sails straight through untouched—yet the Annex office held the refill to avoid pausing flow.',
          },
          {
            id: 'c3-t-kenji-2',
            speakerId: 'sato',
            mood: 'neutral',
            style: 'speech',
            text: 'Take my refill batch note—and run Bench Assays on that sump bottle yourself in the lab.',
          },
        ],
      },
      {
        id: 'c3_talk_kenji_hearing',
        label: 'Are you testifying at the hearing?',
        npcId: 'sato',
        subtleClueSummary: 'Kenji provided his lab files without taking the stand.',
        dialogue: [
          {
            id: 'c3-t-kenji-h1',
            speakerId: 'sato',
            mood: 'neutral',
            style: 'speech',
            text: 'Not unless the Board calls me. My lab notes speak clearly enough on their own.',
          },
          {
            id: 'c3-t-kenji-h2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'No offense, Kenji, you seem way calmer about all this than anyone else on the plant floor.',
          },
          {
            id: 'c3-t-kenji-h3',
            speakerId: 'sato',
            mood: 'confident',
            style: 'speech',
            text: 'Lawyers can twist a nervous witness in five minutes—they cannot talk a pH 7.4 readout or a 485 ppm sulfur peak out of existence.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c3_pres_sato_lab',
        acceptedEvidenceIds: ['c3_ev_caustic_vial', 'c3_ev_lab_dossier'],
        dialogue: [
          {
            id: 'c3-pr-sato-1',
            speakerId: 'sato',
            mood: 'thinking',
            style: 'speech',
            text: 'Cloudy sump liquid and a morning stack sample—run Bench Assays on the caustic and GC-MS on the stack gas yourself.',
          },
          {
            id: 'c3-pr-sato-2',
            speakerId: 'sato',
            mood: 'confident',
            style: 'speech',
            text: 'Once the sulfur trace is on screen, nobody can call this a harmless mist.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c3-pr-sato-fb-1',
        speakerId: 'sato',
        mood: 'neutral',
        style: 'speech',
        text: 'Paperwork outside the lab is not my specialty. Bring me fluids or spectra and I can help.',
      },
    ],
  },

  // PHASE 3 (Between Hearing 2 & Hearing 3)
  {
    id: 'c3_director_annex',
    name: 'Director Annex Office',
    shortName: 'Director Annex',
    subtitle: 'Clean glass-walled office overlooking Block G-300 where Grant Mercer keeps inspection folders and power sheets.',
    backdropImage: ASSETS.caledonDirectorAnnexBg,
    objectPosition: 'center center',
    presentNpcId: 'mercer',
    investigationPhase: 3,
    entryDialogue: [
      {
        id: 'c3-z5-entry-0',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'June 08, 2024 · 04:30 PM\nCaledon Gas Recovery · Director Annex Office',
      },
      {
        id: 'c3-z5-entry-1',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        text: 'Well, Mr. Chen. You impressed the Board with that sensor tape and snipped valve wire.',
      },
      {
        id: 'c3-z5-entry-1-b',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        text: 'Still, none of it points to my desk.',
      },
      {
        id: 'c3-z5-entry-2',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'We have a court order to check the May repair binders and night-shift pump logs inside this office.',
      },
      {
        id: 'c3-z5-entry-3',
        speakerId: 'mercer',
        mood: 'neutral',
        style: 'speech',
        text: 'Help yourself. Every decision I signed was about keeping safe, steady production.',
      },
    ],
    hotspots: [
      {
        id: 'c3_hs_liner_report',
        label: 'May Liner Inspection Binder',
        sublabel: 'Tower T-305 corrosion check',
        kind: 'log',
        xPercent: 39,
        yPercent: 84,
        grantsEvidenceId: 'c3_ev_liner_report',
        dialogue: [
          {
            id: 'c3-hs-lin-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Dated May 29—ten days before the release. An internal check of Scrubber Tower T-305\'s protective liner.',
          },
          {
            id: 'c3-hs-lin-2',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Look at the red stamp on the back! Let us examine both pages closely.',
          },
        ],
      },
      {
        id: 'c3_hs_pump_sheet',
        label: 'Pump P-305 Power Log',
        sublabel: 'Breaker status sheet for June 08',
        kind: 'log',
        xPercent: 91,
        yPercent: 48,
        grantsEvidenceId: 'c3_ev_pump_sheet',
        dialogue: [
          {
            id: 'c3-hs-pmp-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Electrical sheet for Caustic Circulation Pump P-305. Let us inspect that midnight toggle entry.',
          },
        ],
      },
      {
        id: 'c3_hs_annex_desk',
        label: 'Director Desk & Plant Window',
        sublabel: 'Direct overlook of Scrubber Block G-300',
        kind: 'equipment',
        xPercent: 35,
        yPercent: 56,
        dialogue: [
          {
            id: 'c3-hs-desk-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Whoa—from this window you can see the whole scrubber tower and flare stack clearly.',
          },
          {
            id: 'c3-hs-desk-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'A director should always keep an eye on operations, Ms. Patel. That is how Caledon stays on schedule.',
          },
          {
            id: 'c3-hs-desk-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Not a single stray sticky note on his desk—either he is remarkably neat or he already cleared it.)',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c3_talk_mercer_policy',
        label: 'Did you authorize any bypass on June 08?',
        npcId: 'mercer',
        subtleClueSummary: 'Mercer calmly insists no written bypass order exists in his files.',
        dialogue: [
          {
            id: 'c3-t-mercer-1',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Absolutely not.',
          },
          {
            id: 'c3-t-mercer-1-b',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'You can search every cabinet in this building and you will never find a written order from me authorizing a bypass.',
          },
          {
            id: 'c3-t-mercer-1-c',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Awfully specific phrasing—"no written order" in your cabinets.',
          },
          {
            id: 'c3-t-mercer-1-d',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Precision is a virtue in plant leadership, Ms. Patel—hallway gossip does not carry weight before Chair Morales.',
          },
          {
            id: 'c3-t-mercer-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(He sounds eerily relaxed saying that—like he is certain no paper trail survived.)',
          },
        ],
      },
      {
        id: 'c3_talk_mercer_schedule',
        label: 'Is there a clean-air review coming up?',
        npcId: 'mercer',
        subtleClueSummary: 'EPA Title V permit renewal closes on June 30.',
        dialogue: [
          {
            id: 'c3-t-mercer-s1',
            speakerId: 'mercer',
            mood: 'neutral',
            style: 'speech',
            text: 'Our EPA Title V clean-air permit wraps on June 30. Keeping compliance paperwork tidy is hardly a crime.',
          },
          {
            id: 'c3-t-mercer-s2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Would an unscheduled scrubber teardown in June complicate that permit renewal?',
          },
          {
            id: 'c3-t-mercer-s3',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'Unscheduled teardowns invite federal vessel audits nobody has time for—which is why my March certification already closed the book on T-305.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c3_pres_mercer_docs',
        acceptedEvidenceIds: ['c3_ev_liner_report', 'c3_ev_pump_sheet', 'c3_ev_incentive_memo'],
        dialogue: [
          {
            id: 'c3-pr-mercer-1',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Compliance paperwork is routine management work, Investigator. Nothing on that page violates a single rule.',
          },
          {
            id: 'c3-pr-mercer-2',
            speakerId: 'mercer',
            mood: 'neutral',
            style: 'speech',
            text: 'Unless you have a signed override order with my name on it, we are done talking.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c3-pr-mercer-fb-1',
        speakerId: 'mercer',
        mood: 'neutral',
        style: 'speech',
        text: 'I see no reason to discuss that outside the hearing room, Investigator.',
      },
    ],
  },
  {
    id: 'c3_stack_perimeter',
    name: 'Stack Perimeter Walkway',
    shortName: 'Stack Perimeter',
    subtitle: 'Quiet fenced path behind Stack FL-300 where the office drop-box sits—and where Tessa Lindholm stepped out for air.',
    backdropImage: ASSETS.caledonStackPerimeterBg,
    objectPosition: 'center center',
    presentNpcId: 'lindholm',
    investigationPhase: 3,
    unlockRequiresEvidenceIds: ['c3_ev_liner_report', 'c3_ev_pump_sheet'],
    unlockDialogue: [
      {
        id: 'c3-unlock-perim-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'We just proved Mercer postponed the liner repair AND Pump P-305 was switched off manually.',
      },
      {
        id: 'c3-unlock-perim-1-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Wait—why would someone risk a gas release just to avoid four days of downtime?',
      },
      {
        id: 'c3-unlock-perim-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let us check the Stack Perimeter drop-box out back—and talk to Tessa again while she is away from Mercer\'s office.',
      },
    ],
    entryDialogue: [
      {
        id: 'c3-z6-entry-0',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'June 08, 2024 · 05:10 PM\nCaledon Gas Recovery · Stack Perimeter Walkway',
      },
      {
        id: 'c3-z6-entry-1',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'Oh—Alex, Maya. I just stepped out for some quiet air.',
      },
      {
        id: 'c3-z6-entry-1-b',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'I saw what happened at the second hearing... Grant Mercer is furious.',
      },
    ],
    hotspots: [
      {
        id: 'c3_hs_bonus_memo',
        label: 'Sealed Envelope in Drop-Box',
        sublabel: 'EPA Liner Certification Dossier',
        kind: 'log',
        xPercent: 71,
        yPercent: 44,
        grantsEvidenceId: 'c3_ev_incentive_memo',
        dialogue: [
          {
            id: 'c3-hs-mem-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Whoa—a sealed envelope tucked right behind the drop-box latch! Marked "EPA Liner Certification Dossier."',
          },
          {
            id: 'c3-hs-mem-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Keep this close and inspect both sides. It might explain the entire motive behind June 08.',
          },
        ],
      },
      {
        id: 'c3_hs_stack_base',
        label: 'Vent Stack Base Flange',
        sublabel: 'Intact stack piping check',
        kind: 'equipment',
        xPercent: 34,
        yPercent: 55,
        dialogue: [
          {
            id: 'c3-hs-stk-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'The bolts on Stack FL-300 are intact—nothing exploded. This gas drifted straight out the top untreated.',
          },
        ],
      },
      {
        id: 'c3_hs_stack_ladder',
        label: 'Stack Maintenance Ladder',
        sublabel: 'Vertical climb to upper sensor port',
        kind: 'equipment',
        xPercent: 44,
        yPercent: 22,
        dialogue: [
          {
            id: 'c3-hs-lad-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'That ladder goes straight up toward the stack sampling platform. Climbing it in coastal wind at night sounds terrifying.',
          },
          {
            id: 'c3-hs-lad-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Nobody climbs forty feet up a live vent stack after midnight by accident. Whoever went up there knew what they wanted.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'c3_talk_tessa_perimeter',
        label: 'Did you see what came out of the jammed printer?',
        npcId: 'lindholm',
        subtleClueSummary: 'Tessa is afraid to speak right now, though she promises to think it over.',
        dialogue: [
          {
            id: 'c3-t-tessa-p1',
            speakerId: 'lindholm',
            mood: 'sweating',
            style: 'speech',
            text: 'I... I cannot talk about that right now.',
          },
          {
            id: 'c3-t-tessa-p1-b',
            speakerId: 'lindholm',
            mood: 'sweating',
            style: 'speech',
            text: 'If I speak up without proof I could lose my job—maybe worse.',
          },
          {
            id: 'c3-t-tessa-p2',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'We will not force you, Tessa. Just remember—two workers ended up in the clinic last night.',
          },
          {
            id: 'c3-t-tessa-p2-b',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'If you decide you want to tell the truth, the hearing is still open.',
          },
          {
            id: 'c3-t-tessa-p3',
            speakerId: 'lindholm',
            mood: 'thinking',
            style: 'speech',
            text: '...Thank you, Alex. I will think about it.',
          },
          {
            id: 'c3-t-tessa-p3-b',
            speakerId: 'lindholm',
            mood: 'thinking',
            style: 'speech',
            text: 'I promise.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c3_pres_tessa_resolve',
        acceptedEvidenceIds: ['c3_ev_liner_report', 'c3_ev_pump_sheet', 'c3_ev_incentive_memo'],
        dialogue: [
          {
            id: 'c3-pr-tessa-1',
            speakerId: 'lindholm',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Wait... he really postponed the liner repair AND shut down Pump P-305 on purpose?!',
          },
          {
            id: 'c3-pr-tessa-2',
            speakerId: 'lindholm',
            mood: 'sweating',
            style: 'speech',
            text: 'I kept telling myself it was just a glitch. Two people went to the clinic because nobody spoke up.',
          },
          {
            id: 'c3-pr-tessa-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'You do not have to face the Board alone, Tessa. We have the plant records to back up the truth.',
          },
          {
            id: 'c3-pr-tessa-4',
            speakerId: 'lindholm',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: '...Thank you for showing me this, Alex. I know what I have to do.',
          },
          {
            id: 'c3-pr-tessa-5',
            speakerId: 'maya',
            mood: 'confident',
            style: 'thought',
            text: '(Look at her eyes—she is not scared anymore! Showing her hard proof changed everything.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c3-pr-tessa-fb-1',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'I cannot risk my job over that alone. Do you have hard proof from Mercer\'s office?',
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// TRANSITION / LOBBY / MID-TRIAL DIALOGUES
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_03_READY_H1_DIALOGUE: DialogueLine[] = [
  {
    id: 'c3-r1-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'We checked the deck, grabbed the strip chart, and inspected the gas sensor! Ready to head into the first hearing?',
  },
  {
    id: 'c3-r1-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Ready. Let us put Devon\'s sensor story to the test.',
  },
];

export const CASE_03_HEARING1_LOBBY: DialogueLine[] = [
  {
    id: 'c3-h1-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 09:05 AM\nCSB Safety Hearing · Session 1',
  },
  {
    id: 'c3-h1-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Order! This Safety Board hearing on the June 08 toxic gas release at Caledon Gas Recovery is now in session.',
  },
  {
    id: 'c3-h1-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'We will keep this brief, Madam Chair.',
  },
  {
    id: 'c3-h1-3-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Our control-room operator will explain how a chilly coastal morning fogged Stack Sensor GS-305—an unfortunate, blameless accident.',
  },
  {
    id: 'c3-h1-4',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    text: 'Two contractors did not end up in the clinic because of morning dew, Counsel. We are ready to test Caledon\'s story under oath.',
  },
  {
    id: 'c3-h1-4-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Bold opening, Mr. Chen—just make sure your indignation is backed by real telemetry and not gatehouse rumors.',
  },
  {
    id: 'c3-h1-4-c',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Look over at Devon Brooks, Alex—he is gripping his chair like he expects Sterling to drop the roof on him.',
  },
  {
    id: 'c3-h1-5',
    speakerId: 'judge',
    mood: 'thinking',
    style: 'speech',
    sfx: 'gavel',
    text: 'Both sides will stick to the facts. Call Control-Room Operator Devon Brooks to the witness stand first.',
  },
];

export const CASE_03_MID_DIALOGUE_1_TO_2: DialogueLine[] = [
  {
    id: 'c3-m1-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 11:20 AM\nCourthouse Corridor — After Session 1',
  },
  {
    id: 'c3-m1-2',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Whew... Sterling jumped right on that opening the second Chair Morales asked who taped the sensor.',
  },
  {
    id: 'c3-m1-2-b',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'He is clearly trying to buy himself time.',
  },
  {
    id: 'c3-m1-3',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'He was not wrong, though.',
  },
  {
    id: 'c3-m1-3-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Proving GS-305 was taped over only tells us someone hid the release—not who did it, or how raw sour gas got past Scrubber T-305 in the first place.',
  },
  {
    id: 'c3-m1-4',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Then let us use his recess against him!',
  },
  {
    id: 'c3-m1-4-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: "Remember Rosa's note—that hooded cart rolled straight toward Bypass Valve V-312 right while Devon stepped out for coffee.",
  },
  {
    id: 'c3-m1-5',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Exactly.',
  },
  {
    id: 'c3-m1-5-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Now that Chair Morales forced the lower deck open, let us head straight to the Caustic Sump beneath Tower T-305 and check the Scrubbing Lab too.',
  },
  {
    id: 'c3-m1-5-c',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Whatever happened to that gas left a trail down there.',
  },
  {
    id: 'c3-m1-6',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Enjoy your recess tour of the lower deck, Mr. Chen—a strip of packing tape without a name attached will not survive Session 2.',
  },
  {
    id: 'c3-m1-7',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Then stick around until 01:45 PM, Counsel—because we are bringing the scrubber chemistry with us.',
  },
];

export const CASE_03_READY_H2_DIALOGUE: DialogueLine[] = [
  {
    id: 'c3-r2-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'The valve tag, sump bottle, and lab readings are all in hand. Ready for Session 2?',
  },
  {
    id: 'c3-r2-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Let us go. Time to bring the bypass loop and weak caustic into the light.',
  },
];

export const CASE_03_HEARING2_LOBBY: DialogueLine[] = [
  {
    id: 'c3-h2-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 01:45 PM\nCSB Safety Hearing · Session 2',
  },
  {
    id: 'c3-h2-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Session 2 is called to order.',
  },
  {
    id: 'c3-h2-2-b',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    text: 'Now that tampering on Stack Sensor GS-305 is on the record, the Board will hear how untreated gas bypassed Scrubber Tower T-305.',
  },
  {
    id: 'c3-h2-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Gladly, Madam Chair. Caledon calls Area Mechanic Priya Nair to put these wild bypass rumors to rest once and for all.',
  },
  {
    id: 'c3-h2-3-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    text: 'You picked a mechanic who trusts steel hardware over corporate spin, Counsel—this should be illuminating.',
  },
  {
    id: 'c3-h2-3-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Then let her hardware speak for itself, Mr. Chen.',
  },
  {
    id: 'c3-h2-4',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Very well. Admit Area Mechanic Priya Nair to the witness stand.',
  },
];

export const CASE_03_MID_DIALOGUE_2_TO_3: DialogueLine[] = [
  {
    id: 'c3-m2-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 04:10 PM\nCourthouse Corridor — After Session 2',
  },
  {
    id: 'c3-m2-2',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: "Yes!! Chair Morales saw right through Sterling's objection!",
  },
  {
    id: 'c3-m2-2-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'We have a search warrant for the Director Annex and the Stack Perimeter before Session 3!',
  },
  {
    id: 'c3-m2-3',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'We proved V-312 was cut open, the caustic wash was dead, and 485 ppm of hydrogen sulfide poured out Stack FL-300.',
  },
  {
    id: 'c3-m2-3-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Now we need the paper trail showing why Grant Mercer let Tower T-305 run like that.',
  },
  {
    id: 'c3-m2-4',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: "And remember Tessa Lindholm's note from this morning?",
  },
  {
    id: 'c3-m2-4-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'That control-room printer jammed right at 12:30 AM—maybe she is finally ready to talk if we run into her again.',
  },
  {
    id: 'c3-m2-4-c',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'And did you see Mercer\'s poker face finally twitch the second Chair Morales signed the Annex search warrant?',
  },
  {
    id: 'c3-m2-5',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Good catch, Maya. Let us check the Director Annex and the Stack Perimeter right away—we only have until 06:15 PM.',
  },
];

export const CASE_03_READY_H3_DIALOGUE: DialogueLine[] = [
  {
    id: 'c3-r3-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'We have the liner repair report, the pump power sheet, and that sealed EPA dossier! Ready for Hearing 3?',
  },
  {
    id: 'c3-r3-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Ready. Grant Mercer is taking the stand—one way or another, we finish this today.',
  },
];

export const CASE_03_HEARING3_LOBBY: DialogueLine[] = [
  {
    id: 'c3-h3-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 06:15 PM\nCSB Safety Hearing · Session 3',
  },
  {
    id: 'c3-h3-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Order! Following the investigative team\'s warranted search of the Director Annex, Session 3 is called to order.',
  },
  {
    id: 'c3-h3-3',
    speakerId: 'mercer',
    mood: 'confident',
    style: 'speech',
    text: 'Gladly, Madam Chair.',
  },
  {
    id: 'c3-h3-3-b',
    speakerId: 'mercer',
    mood: 'confident',
    style: 'speech',
    text: 'Rummaging through routine management binders will not change the facts—I intend to end these accusations right now.',
  },
  {
    id: 'c3-h3-4',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    text: 'Then let us put those "routine binders" under oath, Mr. Mercer!',
  },
  {
    id: 'c3-h3-4-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'You combed every cabinet in the Annex and still walked in without a single signed override order—this ends tonight, Mr. Chen.',
  },
  {
    id: 'c3-h3-4-c',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Careful, Alex—Mercer and Sterling both look awfully sure no midnight signature survived.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// CROSS-EXAMINATIONS (HEARING 1: 2 · HEARING 2: 3 · HEARING 3: 4 = 9 TOTAL)
// ─────────────────────────────────────────────────────────────────────────────

export const CASE_03_CROSS_EXAMINATIONS: CrossExaminationChallenge[] = [
  // ── HEARING 1 · CE 1 (Devon Brooks) ────────────────────────────────────────
  {
    id: 'c3_ce_1',
    hearingIndex: 0,
    hearingNumber: 1,
    transitionTag: 'TESTIMONY I',
    transitionTitle: 'Witness: Devon Brooks',
    title: 'Brooks: "The Night Shift Looked Calm"',
    witnessId: 'brooks',
    witnessRole: 'Control-Room Operator · Block G-300',
    introDialogue: [
      {
        id: 'c3-ce1-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Witness, please state your full name and role at Caledon Gas Recovery for the Board.',
      },
      {
        id: 'c3-ce1-in-1',
        speakerId: 'brooks',
        mood: 'neutral',
        style: 'speech',
        text: 'Devon Brooks, night-shift control-room operator for Block G-300.',
      },
      {
        id: 'c3-ce1-in-1-b',
        speakerId: 'brooks',
        mood: 'neutral',
        style: 'speech',
        text: 'I watched the board all night—here is exactly what happened before the 01:30 AM call.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce1-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Poor Devon looks wired on caffeine and nerves—like he is trying to convince himself the night stayed quiet.',
      },
      {
        id: 'c3-ce1-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'He is not lying out of malice, Maya, but something in his timeline before 01:30 AM does not add up.',
      },
      {
        id: 'c3-ce1-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us test his memory carefully.',
      },
    ],
    mayaHints: [
      'Hint 1: Check Devon\'s claim that stack pressure stayed flat until 01:30 AM against our overnight control-room printout.',
      'Hint 2: Look closely at Statement 2 claiming stack pressure never moved before 01:30 AM.',
      'Hint 3: Present the Gas Monitor Strip Chart (June 08) on Statement 2!',
    ],
    statements: [
      {
        id: 'c3_ce1_s1',
        text: 'Amine Absorber A-301 ran smooth and steady at 62 psi all evening.',
        pressDialogue: [
          {
            id: 'c3-ce1-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'No alarms or pressure swings upstream?',
          },
          {
            id: 'c3-ce1-p1-2',
            speakerId: 'brooks',
            mood: 'neutral',
            style: 'speech',
            text: 'None at all. Upstream gas wash did its job fine.',
          },
        ],
      },
      {
        id: 'c3_ce1_s2',
        text: 'Stack pressure never moved an inch until the main alarm rang at 01:30 AM!',
        pressDialogue: [
          {
            id: 'c3-ce1-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Are you certain the backup pressure gauge stayed quiet before 01:30 AM?',
          },
          {
            id: 'c3-ce1-p2-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'I watched the live green trace on my board all shift—nothing moved until the main alarm hit at 01:30 AM!',
          },
        ],
      },
      {
        id: 'c3_ce1_s3',
        text: 'I stepped away for coffee once, for twenty minutes around 12:15 AM.',
        pressDialogue: [
          {
            id: 'c3-ce1-p3-0',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You left the control room completely unattended from 12:15 to 12:35 AM?',
          },
          {
            id: 'c3-ce1-p3-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Did you see anyone near the printer when you got back?',
          },
          {
            id: 'c3-ce1-p3-2',
            speakerId: 'brooks',
            mood: 'neutral',
            style: 'speech',
            text: 'No, the room was empty. Everything still glowed green.',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce1_s2',
    acceptedEvidenceIds: ['c3_ev_strip_chart'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce1-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'Stack pressure DID move—eighteen minutes before 01:30 AM!',
      },
      {
        id: 'c3-ce1-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Flip the Strip Chart over! The independent backup trace jumped sharply at 01:12 AM while the gas sensor read a dead-flat zero!',
      },
      {
        id: 'c3-ce1-ok-3',
        speakerId: 'brooks',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: 'W-what?! At 01:12?!',
      },
      {
        id: 'c3-ce1-ok-3-b',
        speakerId: 'brooks',
        mood: 'shocked',
        style: 'speech',
        text: 'I never saw that on the front screen!',
      },
      {
        id: 'c3-ce1-ok-4',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'A backup pressure blip only proves the front sensor lagged, Madam Chair—hardly evidence of misconduct!',
      },
      {
        id: 'c3-ce1-ok-5',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'A live stack monitor does not freeze at dead-flat 0.0 ppm for eighteen straight minutes during a gas surge by accident, Counsel!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce1-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'c3-ce1-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    intermissionAfter: [
      {
        id: 'c3-ce1-int-1',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'A minor instrument discrepancy, Madam Chair. Clearly the chilly June breeze fogged Stack Sensor GS-305 shut!',
      },
      {
        id: 'c3-ce1-int-2',
        speakerId: 'brooks',
        mood: 'sweating',
        style: 'speech',
        text: 'Y-yeah! That is what management told me this morning—cold coastal air froze the monitor right at zero!',
      },
      {
        id: 'c3-ce1-int-3',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Whoa—did you see how fast Devon grabbed onto Sterling\'s frost story? Even he sounds half-convinced!',
      },
      {
        id: 'c3-ce1-int-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'The 01:12 AM pressure spike is entered on the record. Let us hear your account of the stack sensor directly, Mr. Brooks.',
      },
    ],
  },

  // ── HEARING 1 · CE 2 (Devon Brooks) ────────────────────────────────────────
  {
    id: 'c3_ce_2',
    hearingIndex: 1,
    hearingNumber: 1,
    transitionTag: 'TESTIMONY II',
    transitionTitle: 'Witness: Devon Brooks',
    title: 'Brooks: "Frost Blinded the Stack Sensor"',
    witnessId: 'brooks',
    witnessRole: 'Control-Room Operator · Block G-300',
    introDialogue: [
      {
        id: 'c3-ce2-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'You remain under oath, Mr. Brooks. Explain why Stack Sensor GS-305 stayed silent during the pressure surge.',
      },
      {
        id: 'c3-ce2-in-1',
        speakerId: 'brooks',
        mood: 'sweating',
        style: 'speech',
        text: 'Look, Mr. Sterling said it was a cold snap—that is the only reason GS-305 went flat!',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce2-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'A sudden frost freeze in mild June weather? He is practically repeating Sterling\'s briefing word for word!',
      },
      {
        id: 'c3-ce2-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'He never even left his desk to look at what stopped the alarm. Let us show the Board what really blinded GS-305.',
      },
    ],
    mayaHints: [
      'Hint 1: Devon is just repeating the supervisor\'s June cold-snap excuse—press him on why he thinks GS-305 froze.',
      'Hint 2: Press Statement 2 ("coastal cold snap froze GS-305") to make him lock in Statement 4 about nothing physically blocking the sensor.',
      'Hint 3: On Statement 4, Present the Stack Sensor GS-305 Cartridge!',
    ],
    statements: [
      {
        id: 'c3_ce2_s1',
        text: 'At 01:08 AM, the monitor suddenly locked at 0.0 ppm.',
        pressDialogue: [
          {
            id: 'c3-ce2-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did it throw any frost or low-voltage error code?',
          },
          {
            id: 'c3-ce2-p1-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'Not that I noticed—just sat flat at zero.',
          },
        ],
      },
      {
        id: 'c3_ce2_s2a',
        text: 'The morning supervisor briefed me that a coastal cold snap froze GS-305 right at 01:08 AM.',
        pressDialogue: [
          {
            id: 'c3-ce2-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'A coastal cold snap in June when the deck thermometer read 16 °C?',
          },
          {
            id: 'c3-ce2-p2a-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Are you swearing under oath that nothing physically blocked that sensor?',
          },
          {
            id: 'c3-ce2-p2a-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'Y-yes! That is what they told me—nothing physically blocked the sensor head, only ice from the morning air could mute it!',
          },
          {
            id: 'c3-ce2-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'There it is! He just swore nothing physically blocked Stack Sensor GS-305—let us put that right on the record!',
          },
        ],
        unlocksStatementId: 'c3_ce2_s2',
      },
      {
        id: 'c3_ce2_s3',
        text: 'Nobody from management came up to touch my console all night.',
        pressDialogue: [
          {
            id: 'c3-ce2-p3-0',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'How can you be sure nobody entered the room?',
          },
          {
            id: 'c3-ce2-p3-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Not even while you stepped out for coffee at 12:15 AM?',
          },
          {
            id: 'c3-ce2-p3-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'Well... I cannot speak for the twenty minutes I was down the hall, I guess.',
          },
        ],
      },
      {
        id: 'c3_ce2_s2',
        unlockedByPressStatementId: 'c3_ce2_s2a',
        text: 'Nothing physically blocked the sensor head—only ice from the morning air could mute it!',
        pressDialogue: [
          {
            id: 'c3-ce2-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you actually inspect the cartridge after maintenance pulled it?',
          },
          {
            id: 'c3-ce2-p2-2',
            speakerId: 'brooks',
            mood: 'sweating',
            style: 'speech',
            text: 'No, I stayed at my desk. I took the supervisor\'s word for it.',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce2_s2',
    acceptedEvidenceIds: ['c3_ev_sensor_cartridge'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce2-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'There is not a drop of ice on Stack Sensor GS-305!',
      },
      {
        id: 'c3-ce2-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Clear packing tape was pressed tightly across the inlet grille!',
      },
      {
        id: 'c3-ce2-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Someone deliberately blinded that alarm so the release would go unnoticed!',
      },
      {
        id: 'c3-ce2-ok-3',
        speakerId: 'sterling',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: 'Packing tape—?! Madam Chair, I was not informed of this!',
      },
      {
        id: 'c3-ce2-ok-3-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Still—a careless technician could have left protective shipping tape on a replacement cartridge during maintenance!',
      },
      {
        id: 'c3-ce2-ok-3-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Not when GS-305 read normally right up until 01:08 AM and then flatlined the exact hour sour gas surged, Counsel!',
      },
      {
        id: 'c3-ce2-ok-4',
        speakerId: 'brooks',
        mood: 'shocked',
        style: 'speech',
        text: 'I swear I never put tape on anything! I was just reading the board!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce2-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That statement is not contradicted by your exhibit.',
      },
      {
        id: 'c3-ce2-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    dismissHearingAfter: [
      {
        id: 'c3-ce2-dis-1',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        sfx: 'slam',
        text: 'Wait a moment! Clear packing tape across a safety monitor is no accident.',
      },
      {
        id: 'c3-ce2-dis-1-b',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        text: 'Investigator Chen—if Mr. Brooks stayed at his board, who actually taped Stack Sensor GS-305?',
      },
      {
        id: 'c3-ce2-dis-2',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'thought',
        sfx: 'shock',
        shake: 'light',
        text: '(...Who taped it?)',
      },
      {
        id: 'c3-ce2-dis-2-b',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'thought',
        text: '(Wait—I proved the monitor was blinded, and Rosa saw a hooded cart near Valve V-312, but I still do not have a name...)',
      },
      {
        id: 'c3-ce2-dis-3',
        speakerId: 'alex',
        mood: 'sweating',
        style: 'speech',
        text: 'Honestly, Madam Chair... I do not know who taped it yet.',
      },
      {
        id: 'c3-ce2-dis-3-b',
        speakerId: 'alex',
        mood: 'sweating',
        style: 'speech',
        text: 'All we can prove right now is that someone deliberately covered GS-305 during the night shift.',
      },
      {
        id: 'c3-ce2-dis-4',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Aha. Listen to that, Madam Chair.',
      },
      {
        id: 'c3-ce2-dis-4-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Mr. Brooks denies touching the monitor, and Investigator Chen himself admits he has no idea who placed that tape.',
      },
      {
        id: 'c3-ce2-dis-5',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: "Speculating in the dark wastes this Board's time.",
      },
      {
        id: 'c3-ce2-dis-5-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Clearly, further investigation is needed before anyone points fingers—so I formally ask for a recess.',
      },
      {
        id: 'c3-ce2-dis-6',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Mr. Sterling has a point.',
      },
      {
        id: 'c3-ce2-dis-6-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Without knowing who tampered with the monitor—or how untreated gas reached the stack—this Board cannot go further right now.',
      },
      {
        id: 'c3-ce2-dis-7',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'I agree to the recess. Caledon will open access to the Caustic Sump and Scrubbing Lab immediately.',
      },
      {
        id: 'c3-ce2-dis-7-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'Session 1 is recessed until Session 2 at 01:45 PM!',
      },
    ],
    nextInvestigationPhaseAfter: 2,
  },

  // ── HEARING 2 · CE 1 (Priya Nair — Bypass Tag) ─────────────────────────────
  {
    id: 'c3_ce_3',
    hearingIndex: 2,
    hearingNumber: 2,
    transitionTag: 'TESTIMONY III · SESSION 2',
    transitionTitle: 'Witness: Priya Nair',
    title: 'Nair: "No Valve Was Opened"',
    witnessId: 'nair',
    witnessRole: 'Area Mechanic · Block G-300',
    introDialogue: [
      {
        id: 'c3-ce3-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Witness, please state your full name and role at Caledon Gas Recovery for the Board.',
      },
      {
        id: 'c3-ce3-in-1',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        text: 'Priya Nair, area mechanic for Scrubber Block G-300.',
      },
      {
        id: 'c3-ce3-in-1-b',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        text: 'I am only here to give the facts about the pipework I checked on Friday and this morning.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce3-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Priya sounds straight-up about her own maintenance work—except she hesitated when echoing Sterling\'s excuse about the pipework.',
      },
      {
        id: 'c3-ce3-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'She is a mechanic who trusts hard hardware, not courtroom spin.',
      },
      {
        id: 'c3-ce3-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us test that part of her testimony against the physical evidence.',
      },
    ],
    mayaHints: [
      'Hint 1: Priya spotted V-312\'s lockout tag lying loose at 05:00 AM—press her on how steel wire could come off on its own.',
      'Hint 2: Press Statement 2 ("yellow lockout tag was already lying loose") to unlock Statement 4 blaming ordinary pipe shaking.',
      'Hint 3: On Statement 4, Present the Bypass Valve Tag, then select V-312 on the P&ID Blueprint!',
    ],
    statements: [
      {
        id: 'c3_ce3_s1',
        text: 'Knock-Out Drum D-302 looked completely normal with steady liquid levels.',
        pressDialogue: [
          {
            id: 'c3-ce3-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'No surging or overflow there?',
          },
          {
            id: 'c3-ce3-p1-2',
            speakerId: 'nair',
            mood: 'neutral',
            style: 'speech',
            text: 'Nope. Dry as a bone upstairs.',
          },
        ],
      },
      {
        id: 'c3_ce3_s2a',
        text: 'When I walked the lower deck at 05:00 AM, Bypass Valve V-312\'s yellow lockout tag was already lying loose on the grating.',
        pressDialogue: [
          {
            id: 'c3-ce3-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Hold on, Miss Nair—you checked that braided steel wire yourself on Friday afternoon.',
          },
          {
            id: 'c3-ce3-p2a-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'How did it suddenly end up loose on the grating?',
          },
          {
            id: 'c3-ce3-p2a-2',
            speakerId: 'nair',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'Well...',
          },
          {
            id: 'c3-ce3-p2a-2-b',
            speakerId: 'nair',
            mood: 'sweating',
            style: 'speech',
            text: 'Mr. Sterling said old pipe vibration snaps worn wire sometimes, so I figured the padlock wire on V-312 must have snapped from ordinary pipe shaking!',
          },
          {
            id: 'c3-ce3-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'Aha—she just repeated Sterling\'s "pipe shaking" excuse on the record! Let us challenge that claim!',
          },
        ],
        unlocksStatementId: 'c3_ce3_s2',
      },
      {
        id: 'c3_ce3_s3',
        text: 'No scheduled maintenance ticket asked anyone to open the bypass after midnight.',
        pressDialogue: [
          {
            id: 'c3-ce3-p3-0',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'And nobody called maintenance in for an emergency bypass either?',
          },
          {
            id: 'c3-ce3-p3-1',
            speakerId: 'nair',
            mood: 'neutral',
            style: 'speech',
            text: 'Not a single call or work ticket—my clipboard was blank until 05:00 AM.',
          },
          {
            id: 'c3-ce3-p3-2',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Good to know—that matches Rosa\'s gate note completely.',
          },
          {
            id: 'c3-ce3-p3-3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'And notice that blank maintenance clipboard cuts against you, Mr. Chen—Caledon issued ZERO midnight bypass work orders!',
          },
          {
            id: 'c3-ce3-p3-4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Nobody writes a formal work ticket when they are sneaking out to snip a safety lock, Counsel.',
          },
        ],
      },
      {
        id: 'c3_ce3_s2',
        unlockedByPressStatementId: 'c3_ce3_s2a',
        text: 'The padlock wire on Bypass Valve V-312 must have snapped from ordinary pipe shaking.',
        pressDialogue: [
          {
            id: 'c3-ce3-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Ordinary shaking? Have you ever seen steel lockout wire snap with clean flat ends?',
          },
          {
            id: 'c3-ce3-p2-2',
            speakerId: 'nair',
            mood: 'sweating',
            style: 'speech',
            text: 'Honestly... I did not look closely at the cut ends in the dark.',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce3_s2',
    acceptedEvidenceIds: ['c3_ev_valve_tag'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce3-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'Steel lockout wire does not snap cleanly from shaking—it was snipped with a bolt cutter!',
      },
      {
        id: 'c3-ce3-ok-2',
        speakerId: 'nair',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Yeah... you are right. Those edges are shiny and diagonal.',
      },
      {
        id: 'c3-ce3-ok-2-b',
        speakerId: 'nair',
        mood: 'shocked',
        style: 'speech',
        text: 'Someone cut it open on purpose.',
      },
      {
        id: 'c3-ce3-ok-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Hold on, Madam Chair!',
      },
      {
        id: 'c3-ce3-ok-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'There are dozens of valves across Block G-300—one snipped tag proves nothing unless Mr. Chen shows how it actually let raw gas bypass the scrubber!',
      },
      {
        id: 'c3-ce3-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Fair point, Counsel.',
      },
      {
        id: 'c3-ce3-ok-4-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Investigator Chen—identify the exact valve on Block G-300 that creates a shortcut around Scrubber Tower T-305!',
      },
    ],
    followUpSteps: [
      {
        tool: 'pid',
        promptTitle: 'Point out the bypassed valve',
        promptInstruction: 'On the G-300 diagram, select the valve that creates a direct shortcut around Scrubber T-305.',
        buttonLabel: 'Open P&ID Blueprint',
        acceptedIds: ['V-312'],
        wrongFeedback:
          'Overruled! That component does not explain how untreated gas bypassed Scrubber Tower T-305. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c3-ce3-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            cutInSpeaker: 'alex',
            flash: true,
            shake: 'heavy',
            text: 'Bypass Valve V-312 routes raw gas straight past Caustic Scrubber T-305 and right out Vent Stack FL-300!',
          },
          {
            id: 'c3-ce3-fu-2',
            speakerId: 'judge',
            mood: 'neutral',
            style: 'speech',
            sfx: 'gavel',
            text: 'The Board notes on the record that Bypass Valve V-312 was cut open deliberately.',
          },
        ],
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce3-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. No contradiction exists on that statement.',
      },
      {
        id: 'c3-ce3-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    intermissionAfter: [
      {
        id: 'c3-ce3-int-1',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Even if someone cracked a bypass valve briefly, Scrubber Tower T-305\'s caustic bath was fresh and healthy—it would have absorbed any stray sour gas, right Miss Nair?',
      },
      {
        id: 'c3-ce3-int-2',
        speakerId: 'nair',
        mood: 'sweating',
        style: 'speech',
        text: 'Uh... well, the schedule sheet on the wall said the bath was fresh, so I figured it was...',
      },
      {
        id: 'c3-ce3-int-3',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Ooh—she does not even look sure about that schedule sheet, Alex! Sterling is pushing her onto thin ice.',
      },
    ],
  },

  // ── HEARING 2 · CE 2 (Priya Nair — Sump Liquid / Bench Chemical Assays) ───
  {
    id: 'c3_ce_4',
    hearingIndex: 3,
    hearingNumber: 2,
    transitionTag: 'TESTIMONY IV',
    transitionTitle: 'Witness: Priya Nair',
    title: 'Nair: "The Scrubber Liquid Was Fine"',
    witnessId: 'nair',
    witnessRole: 'Area Mechanic · Block G-300',
    introDialogue: [
      {
        id: 'c3-ce4-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'Miss Nair, you remain under oath. Address the condition of the scrubber bath inside Tower T-305.',
      },
      {
        id: 'c3-ce4-in-1',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        text: 'Management posted a memo saying our caustic bath was fresh enough to trap every drop of sulfur.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce4-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'She keeps quoting management\'s wall memo instead of what she actually checked with her own eyes.',
      },
      {
        id: 'c3-ce4-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'A wall schedule cannot override real chemistry. Let us compare her claim against what we found inside Tower T-305.',
      },
    ],
    mayaHints: [
      'Hint 1: Compare Priya\'s statement about clear, fresh caustic inside T-305 against what we pulled from the sump and learned in Kenji\'s lab.',
      'Hint 2: On Statement 2 ("clear, fresh caustic"), Present Sump Sample Bottle #G3-02 or Kenji\'s Refill Batch Note.',
      'Hint 3: On the Bench Assays follow-up, present the Sump Bath pH Assay proving the caustic dropped to pH 7.4!',
    ],
    statements: [
      {
        id: 'c3_ce4_s1',
        text: 'The drain pipe at the bottom of T-305 was intact with no cracked weld.',
        pressDialogue: [
          {
            id: 'c3-ce4-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'So you are certain nothing leaked out through a cracked tank weld?',
          },
          {
            id: 'c3-ce4-p1-2',
            speakerId: 'nair',
            mood: 'neutral',
            style: 'speech',
            text: 'Certain. The lower steel shell was dry—the gas left from the top stack.',
          },
        ],
      },
      {
        id: 'c3_ce4_s2',
        text: 'The scrubbing solution inside T-305 was clear, fresh caustic—well inside safe strength!',
        pressDialogue: [
          {
            id: 'c3-ce4-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you check the liquid color or its pH strength yourself?',
          },
          {
            id: 'c3-ce4-p2-2',
            speakerId: 'nair',
            mood: 'sweating',
            style: 'speech',
            text: 'No, I only went by the schedule sheet on the wall.',
          },
        ],
      },
      {
        id: 'c3_ce4_s3',
        text: 'The main stack height clears the walkway by forty feet.',
        pressDialogue: [
          {
            id: 'c3-ce4-p3-0',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Does forty feet of height stop dense sour gas from settling back down on a coastal breeze?',
          },
          {
            id: 'c3-ce4-p3-1',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Not a chance—heavy hydrogen sulfide drifted straight down onto the walkway where the two contractors were working!',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce4_s2',
    acceptedEvidenceIds: ['c3_ev_caustic_vial', 'c3_ev_kenji_note'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce4-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'That caustic bath was dark, murky sludge—and overdue for replacement since June 06!',
      },
      {
        id: 'c3-ce4-ok-2',
        speakerId: 'nair',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'M-murky sludge?! Wait—management\'s wall schedule swore the June 06 refill went through!',
      },
      {
        id: 'c3-ce4-ok-3',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        text: 'Hold it! Brown sediment could be harmless pipe rust—it does NOT prove the caustic lost its alkalinity!',
      },
      {
        id: 'c3-ce4-ok-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'You cannot inject corrosive caustic liquid into a gas chromatograph—so prove its actual pH strength on the record!',
      },
      {
        id: 'c3-ce4-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—settle this dispute for the official record.',
      },
      {
        id: 'c3-ce4-ok-4-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Present proof demonstrating that Tower T-305\'s caustic bath was chemically spent!',
      },
    ],
    followUpSteps: [
      {
        tool: 'assays',
        promptTitle: 'Prove the Caustic Bath Was Chemically Spent',
        promptInstruction:
          'In Bench Assays, present the quantitative assay proving Tower T-305\'s caustic wash dropped far below its safe pH 11.0 alkalinity limit.',
        buttonLabel: 'Open Bench Assays',
        acceptedIds: ['c3_assay_ph'],
        wrongFeedback:
          'Overruled! That bench assay does not directly prove the caustic bath lost its pH 11.0 alkalinity. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c3-ce4-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            cutInSpeaker: 'alex',
            flash: true,
            shake: 'heavy',
            text: 'Sump Bath pH Assay: 7.4—practically plain tap water against an 11.0 minimum spec!',
          },
          {
            id: 'c3-ce4-fu-1-b',
            speakerId: 'nair',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'pH 7.4?! It could not neutralize sour gas if it tried!',
          },
          {
            id: 'c3-ce4-fu-2',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            sfx: 'slam',
            text: 'Enough!',
          },
          {
            id: 'c3-ce4-fu-2-b',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            text: 'Miss Nair is a floor mechanic, not an environmental officer—Madam Chair, let Plant Operations Director Grant Mercer answer directly!',
          },
        ],
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce4-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That exhibit does not contradict the statement you objected to.',
      },
      {
        id: 'c3-ce4-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    intermissionAfter: [
      {
        id: 'c3-ce4-int-1',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        text: 'I will step up myself, Madam Chair. There is no need to drag mechanics into guesses about air quality.',
      },
      {
        id: 'c3-ce4-int-2',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Very well. Miss Nair, you are excused from the stand.',
      },
      {
        id: 'c3-ce4-int-2-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'Mr. Grant Mercer—step forward and take your oath!',
      },
      {
        id: 'c3-ce4-int-3',
        speakerId: 'nair',
        mood: 'neutral',
        style: 'speech',
        text: 'Gladly, Madam Chair. Good luck, Investigator Chen—make him answer for that pH 7.4 mess.',
      },
      {
        id: 'c3-ce4-int-4',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Whoa—here comes the Plant Operations Director himself! Stay sharp, Alex, he looks way too calm up there.',
      },
    ],
  },

  // ── HEARING 2 · CE 3 (Grant Mercer — Stack Gas / GC-MS) ────────────────────
  {
    id: 'c3_ce_5',
    hearingIndex: 4,
    hearingNumber: 2,
    transitionTag: 'TESTIMONY V',
    transitionTitle: 'Witness: Grant Mercer',
    title: 'Mercer: "Only Trace Fumes Left the Stack"',
    witnessId: 'mercer',
    witnessRole: 'Plant Operations Director · Caledon Gas Recovery',
    introDialogue: [
      {
        id: 'c3-ce5-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Witness, please state your full name and role at Caledon Gas Recovery for the Board.',
      },
      {
        id: 'c3-ce5-in-1',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        introducesCharacterId: 'mercer',
        text: 'Grant Mercer, Plant Operations Director for Caledon Gas Recovery.',
      },
      {
        id: 'c3-ce5-in-1-b',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        text: 'Let us keep perspective—even with a sluggish bath, nothing dangerous escaped Stack FL-300.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce5-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Did you hear how smoothly he brushed off two hospitalized workers as "overly cautious doctors"? My blood is boiling!',
      },
      {
        id: 'c3-ce5-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Stay cool, Maya. He is betting corporate polish outweighs real measurements—let us put his air-quality claim under the microscope.',
      },
    ],
    mayaHints: [
      'Hint 1: Mercer is keeping his claim vague—press him on "nothing hazardous" to force him onto a hard stack-gas number.',
      'Hint 2: Press Statement 2 ("nothing hazardous ever escaped") to unlock Statement 4 claiming H₂S stayed below 4 ppm.',
      'Hint 3: On Statement 4, Present the GC-MS Stack Gas Dossier, then flag the Hydrogen Sulfide peak on the GC-MS Analyzer!',
    ],
    statements: [
      {
        id: 'c3_ce5_s1',
        text: 'Methane levels in the gas stream stayed right around normal range.',
        pressDialogue: [
          {
            id: 'c3-ce5-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Methane is not what sent two contractors to the clinic, Mr. Mercer!',
          },
          {
            id: 'c3-ce5-p1-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Then stop dancing around the issue and show me a real hazard.',
          },
        ],
      },
      {
        id: 'c3_ce5_s2a',
        text: 'Even with a sluggish caustic bath, nothing hazardous ever escaped Stack FL-300 during the night shift.',
        pressDialogue: [
          {
            id: 'c3-ce5-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Nothing hazardous?',
          },
          {
            id: 'c3-ce5-p2a-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Put an exact figure on that under oath, Mr. Mercer—are you swearing hydrogen sulfide stayed within the federal stack limit?',
          },
          {
            id: 'c3-ce5-p2a-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            shake: 'light',
            text: 'Gladly! Hydrogen sulfide stayed well below the safe 4 ppm stack limit all morning!',
          },
          {
            id: 'c3-ce5-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'He just swore under oath that hydrogen sulfide stayed below 4 ppm! That is going straight into his testimony!',
          },
        ],
        unlocksStatementId: 'c3_ce5_s2',
      },
      {
        id: 'c3_ce5_s3',
        text: 'Our clinic doctors are overly cautious whenever a worker smells odor.',
        pressDialogue: [
          {
            id: 'c3-ce5-p3-0',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are calling emergency clinic treatment for toxic gas exposure "overly cautious"?',
          },
          {
            id: 'c3-ce5-p3-1',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Both contractors came in with burning eyes and severe dizziness!',
          },
          {
            id: 'c3-ce5-p3-2',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Precautionary clinic evaluations are not proof of a stack violation, Mr. Chen—bring hard gas measurements or move on!',
          },
          {
            id: 'c3-ce5-p3-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Do not worry, Counsel—your own QA lab measured every single part per million for us.',
          },
        ],
      },
      {
        id: 'c3_ce5_s2',
        unlockedByPressStatementId: 'c3_ce5_s2a',
        text: 'Hydrogen sulfide stayed below the safe 4 ppm stack limit all morning!',
        pressDialogue: [
          {
            id: 'c3-ce5-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Are you standing by that 4 ppm claim under oath, Mr. Mercer?',
          },
          {
            id: 'c3-ce5-p2-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Completely. Show me otherwise if you can.',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce5_s2',
    acceptedEvidenceIds: ['c3_ev_lab_dossier'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce5-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'Your own Scrubbing QA Lab caught a massive toxic surge right inside Stack FL-300!',
      },
      {
        id: 'c3-ce5-ok-2',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'A massive surge?! Spare me the courtroom theatrics, Investigator—anyone can wave a folder!',
      },
      {
        id: 'c3-ce5-ok-2-b',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        text: 'Show me a real reading on the stack sample!',
      },
      {
        id: 'c3-ce5-ok-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Precisely, Madam Chair!',
      },
      {
        id: 'c3-ce5-ok-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Wet-bench sump tests cannot measure airborne stack ppm, Madam Chair—let Mr. Chen prove what actually went up that stack!',
      },
      {
        id: 'c3-ce5-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—present the finding proving untreated sour gas escaped Stack FL-300!',
      },
    ],
    followUpSteps: [
      {
        tool: 'gcms',
        promptTitle: 'Flag the toxic gas spike',
        promptInstruction: 'In the GC-MS Analyzer, select the peak proving untreated sour gas escaped Stack FL-300.',
        buttonLabel: 'Open GC-MS Analyzer',
        acceptedIds: ['c3_pk_h2s'],
        wrongFeedback:
          'Overruled! That chromatogram signal does not prove hazardous untreated stack emissions. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c3-ce5-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            cutInSpeaker: 'alex',
            flash: true,
            shake: 'heavy',
            text: '485 ppm of hydrogen sulfide—more than 120 times the 4 ppm stack limit! That is why two people went to the clinic!',
          },
          {
            id: 'c3-ce5-fu-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Tch... alright, the gas slipped through! Still, you cannot pin a night-shift screw-up on my office!',
          },
        ],
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce5-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That statement does not conflict with your exhibit.',
      },
      {
        id: 'c3-ce5-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    dismissHearingAfter: [
      {
        id: 'c3-ce5-dis-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Not a night-shift screw-up, Mr. Mercer—Kenji Sato\'s lab log shows the June 06 caustic refill was placed on hold directly from the Director Annex!',
      },
      {
        id: 'c3-ce5-dis-2',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Hold on—routine budget holds are confidential executive records! You have no right to rummage through my office!',
      },
      {
        id: 'c3-ce5-dis-3',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Madam Chair, Caledon objects to an open-ended fishing expedition into senior management files!',
      },
      {
        id: 'c3-ce5-dis-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Objection overruled, Mr. Sterling!',
      },
      {
        id: 'c3-ce5-dis-4-b',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        text: 'With 485 ppm of toxic hydrogen sulfide, a snipped lockout wire, and a caustic refill held by management, this Board has ample cause.',
      },
      {
        id: 'c3-ce5-dis-5',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'I am authorizing an immediate search warrant for the Director Annex and Stack Perimeter.',
      },
      {
        id: 'c3-ce5-dis-5-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'Session 2 is recessed—this Board reconvenes for Session 3 at 06:15 PM!',
      },
    ],
    nextInvestigationPhaseAfter: 3,
  },

  // ── HEARING 3 · CE 1 (Grant Mercer — Liner Repair Deferral) ────────────────
  {
    id: 'c3_ce_6',
    hearingIndex: 5,
    hearingNumber: 3,
    transitionTag: 'TESTIMONY VI · SESSION 3',
    transitionTitle: 'Witness: Grant Mercer',
    title: 'Mercer: "Scrubber T-305 Was Healthy"',
    witnessId: 'mercer',
    witnessRole: 'Plant Operations Director · Caledon Gas Recovery',
    introDialogue: [
      {
        id: 'c3-ce6-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Mr. Mercer, you remain under oath for Session 3. Address the condition of Scrubber Tower T-305 prior to June 08.',
      },
      {
        id: 'c3-ce6-in-1',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        text: 'Look, I have nothing to hide. Scrubber Tower T-305 had zero urgent repair warnings.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce6-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Look how casually he calls everything "routine upkeep"—as if a failing scrubber can just wait until August!',
      },
      {
        id: 'c3-ce6-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'He does not know how much of his Annex paperwork we just went through. Let us put his maintenance story to the test.',
      },
    ],
    mayaHints: [
      'Hint 1: Check Mercer\'s claim about Tower T-305\'s May inspection against the binder we pulled from the Director Annex.',
      'Hint 2: On Statement 2 ("No inspection recommended shutting down Tower T-305"), Present the May Liner Inspection Report.',
      'Hint 3: On the MSDS follow-up, select the Caustic Soda (NaOH) safety sheet!',
    ],
    statements: [
      {
        id: 'c3_ce6_s1',
        text: 'Our maintenance crew inspects every scrubber vessel twice a year.',
        pressDialogue: [
          {
            id: 'c3-ce6-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'And when did the last check happen?',
          },
          {
            id: 'c3-ce6-p1-2',
            speakerId: 'mercer',
            mood: 'neutral',
            style: 'speech',
            text: 'Late May, I believe. Routine paperwork.',
          },
        ],
      },
      {
        id: 'c3_ce6_s2',
        text: 'No inspection recommended shutting down Tower T-305 before June!',
        pressDialogue: [
          {
            id: 'c3-ce6-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you personally stamp anything in the May 29 binder?',
          },
          {
            id: 'c3-ce6-p2-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'Just standard deferral stamps—nothing urgent!',
          },
        ],
      },
      {
        id: 'c3_ce6_s3',
        text: 'Routine upkeep gets scheduled for August when demand cools off.',
        pressDialogue: [
          {
            id: 'c3-ce6-p3-0',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Even when an engineer flags liner corrosion right before peak summer runs?',
          },
          {
            id: 'c3-ce6-p3-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Scheduling upkeep for August only works if the equipment can actually make it to August safely.',
          },
          {
            id: 'c3-ce6-p3-2',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Aligning non-critical upkeep with seasonal demand is standard refinery practice, Madam Chair—not negligence!',
          },
          {
            id: 'c3-ce6-p3-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Only when the vessel is actually rated "non-critical," Counsel—and Tower T-305 was not.',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce6_s2',
    acceptedEvidenceIds: ['c3_ev_liner_report'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce6-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'Your own May 29 report ordered an immediate four-day shutdown!',
      },
      {
        id: 'c3-ce6-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And on the back page, you personally stamped "HOLD REPAIR UNTIL AUGUST — KEEP RUNNING" with your initials, G.M.—which is why you held back fresh caustic soda that would eat right through a worn liner!',
      },
      {
        id: 'c3-ce6-ok-3',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Ghh—! I delayed a liner patch and stretched a caustic batch!',
      },
      {
        id: 'c3-ce6-ok-3-b',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        text: 'That is a budget call, not criminal endangerment!',
      },
      {
        id: 'c3-ce6-ok-4',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Exactly!',
      },
      {
        id: 'c3-ce6-ok-4-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Running a slightly tired wash bath while waiting on a summer turnaround is standard cost control—not proof the tower lost all safety protection!',
      },
      {
        id: 'c3-ce6-ok-5',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—present the governing chemical safety rule proving whether spent caustic at pH 7.4 can safely scrub sour gas!',
      },
    ],
    followUpSteps: [
      {
        tool: 'msds',
        promptTitle: 'Cite the scrubber safety rule',
        promptInstruction: 'In the MSDS Library, select the chemical sheet proving spent caustic cannot safely scrub sulfur gas.',
        buttonLabel: 'Open MSDS Library',
        acceptedIds: ['c3_msds_naoh'],
        wrongFeedback:
          'Overruled! That safety sheet does not govern the scrubber neutralization hazard at issue. Penalty to the investigative team.',
        successDialogue: [
          {
            id: 'c3-ce6-fu-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            cutInSpeaker: 'alex',
            flash: true,
            shake: 'heavy',
            text: 'The Caustic Soda safety sheet warns that once pH drops below 11.0, the wash loses its ability to trap sour gas.',
          },
          {
            id: 'c3-ce6-fu-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'At pH 7.4, you were running practically unprotected!',
          },
          {
            id: 'c3-ce6-fu-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Ghk... fine! The liner was worn and the bath was overdue!',
          },
          {
            id: 'c3-ce6-fu-2-b',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'That still does not mean I caused a midnight gas release!',
          },
        ],
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce6-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That statement is not directly contradicted by your exhibit.',
      },
      {
        id: 'c3-ce6-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    intermissionAfter: [
      {
        id: 'c3-ce6-int-1',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Delaying routine repairs is not proof of an intentional midnight shutoff, Madam Chair!',
      },
      {
        id: 'c3-ce6-int-1-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: "If the tower's spray circulation stopped overnight, an older pump can trip on its own!",
      },
      {
        id: 'c3-ce6-int-2',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Haha, he is already scrambling for a new excuse! Now watch how he tries to explain away the circulation pump.',
      },
      {
        id: 'c3-ce6-int-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'The deferred liner shutdown and spent-caustic hazard are entered on the record.',
      },
      {
        id: 'c3-ce6-int-3-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us hear your account of Circulation Pump P-305 next, Mr. Mercer.',
      },
    ],
  },

  // ── HEARING 3 · CE 2 (Grant Mercer — Pump P-305 Shutoff) ───────────────────
  {
    id: 'c3_ce_7',
    hearingIndex: 6,
    hearingNumber: 3,
    transitionTag: 'TESTIMONY VII',
    transitionTitle: 'Witness: Grant Mercer',
    title: 'Mercer: "The Spray Pump Tripped on Its Own"',
    witnessId: 'mercer',
    witnessRole: 'Plant Operations Director · Caledon Gas Recovery',
    introDialogue: [
      {
        id: 'c3-ce7-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'You remain under oath, Mr. Mercer. Explain why Circulation Pump P-305 stopped after midnight on June 08.',
      },
      {
        id: 'c3-ce7-in-1',
        speakerId: 'mercer',
        mood: 'sweating',
        style: 'speech',
        text: 'Fine—the liner was worn. Still, Pump P-305 must have tripped automatically after midnight.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce7-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'That calm corporate smile is finally cracking—he is blaming random electrical gremlins now!',
      },
      {
        id: 'c3-ce7-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Pumps do not leave room for guesswork when the breaker logs are on the table. Let us pin him down.',
      },
    ],
    mayaHints: [
      'Hint 1: Mercer is blaming a routine breaker trip at 12:35 AM—press him on whether Pump P-305 really tripped on its own.',
      'Hint 2: Press Statement 2 ("routine breaker trip") to unlock Statement 4 denying anyone switched Pump P-305 off by hand.',
      'Hint 3: On Statement 4, Present the Pump P-305 Power Log!',
    ],
    statements: [
      {
        id: 'c3_ce7_s1',
        text: 'Pump P-305 is older equipment that trips off whenever power flickers.',
        pressDialogue: [
          {
            id: 'c3-ce7-p1-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did the rest of Block G-300 see a power flicker at 12:35 AM?',
          },
          {
            id: 'c3-ce7-p1-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'Not necessarily—pumps can trip all by themselves!',
          },
        ],
      },
      {
        id: 'c3_ce7_s2a',
        text: 'Our night-shift log shows circulation dropped out around 12:35 AM because of a routine breaker trip.',
        pressDialogue: [
          {
            id: 'c3-ce7-p2a-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'A routine breaker trip at 12:35 AM—minutes after Bypass Valve V-312 was cut open?',
          },
          {
            id: 'c3-ce7-p2a-1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'You are swearing nobody flipped that breaker manually?',
          },
          {
            id: 'c3-ce7-p2a-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'Of course I am! Nobody switched Pump P-305 off by hand during the night shift—it tripped automatically!',
          },
          {
            id: 'c3-ce7-p2a-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'Locked in! He just swore under oath that nobody shut Pump P-305 off by hand!',
          },
        ],
        unlocksStatementId: 'c3_ce7_s2',
      },
      {
        id: 'c3_ce7_s3',
        text: 'When the day crew reset the panel at 02:05 AM, the pump came right back online without a single part replaced.',
        pressDialogue: [
          {
            id: 'c3-ce7-p3-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Came right back online at 02:05 AM—after the sour gas cloud had already cleared Stack FL-300!',
          },
          {
            id: 'c3-ce7-p3-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'Coincidence, Mr. Chen! Older motors reset cleanly once they cool down!',
          },
        ],
      },
      {
        id: 'c3_ce7_s2',
        unlockedByPressStatementId: 'c3_ce7_s2a',
        text: 'Nobody switched Pump P-305 off by hand during the night shift!',
        pressDialogue: [
          {
            id: 'c3-ce7-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'So the electrical sheet should show a fault trip code at 12:35 AM?',
          },
          {
            id: 'c3-ce7-p2-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'Yes—that is obviously what happened!',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce7_s2',
    acceptedEvidenceIds: ['c3_ev_pump_sheet'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce7-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: 'There is no fault trip anywhere on the sheet—Pump P-305 was switched OFF manually at 12:35 AM!',
      },
      {
        id: 'c3-ce7-ok-2',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: 'So what?! Someone on the night crew flipped a switch!',
      },
      {
        id: 'c3-ce7-ok-2-b',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        text: 'You still have ZERO proof tying me to that night!',
      },
      {
        id: 'c3-ce7-ok-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'He is right, Madam Chair! A manual breaker toggle proves human hands touched Panel P-305—not that Grant Mercer gave the order!',
      },
      {
        id: 'c3-ce7-ok-4',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Flipped manually at 12:35 AM—ten minutes after V-312 was cut and right while Brooks stepped away—who else benefits from silencing T-305?!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce7-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction on that line.',
      },
      {
        id: 'c3-ce7-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    intermissionAfter: [
      {
        id: 'c3-ce7-int-1',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Hold on, Madam Chair!',
      },
      {
        id: 'c3-ce7-int-1-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: "Mr. Chen has pointed fingers all day—yet NOT ONE document ties Mr. Mercer's keycard or signature to what happened on June 08!",
      },
      {
        id: 'c3-ce7-int-2',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Urgh... Alex, he is right—everything we have shows WHAT happened, not who gave the overnight order!',
      },
      {
        id: 'c3-ce7-int-3',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Counsel raises a serious gap.',
      },
      {
        id: 'c3-ce7-int-3-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Investigator Chen, I will grant you one more cross-examination—if you cannot tie Mr. Mercer to that night, the Board must clear him.',
      },
    ],
  },

  // ── HEARING 3 · CE 3 (Grant Mercer — PRESS-ALL DEAD END + EXACT CLIMAX) ────
  {
    id: 'c3_ce_8',
    hearingIndex: 7,
    hearingNumber: 3,
    transitionTag: 'TESTIMONY VIII',
    transitionTitle: 'Witness: Grant Mercer',
    requiresPressAllToAdvance: true,
    pressAllPresentHint: [
      {
        id: 'c3-ce8-hint-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Hold on, Alex—nothing in our folder directly contradicts these lines yet.',
      },
      {
        id: 'c3-ce8-hint-1-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Use Press on every statement and see if any crack shows up.',
      },
    ],
    title: 'Mercer: "Nothing Links Me to That Night"',
    witnessId: 'mercer',
    witnessRole: 'Plant Operations Director · Caledon Gas Recovery',
    introDialogue: [
      {
        id: 'c3-ce8-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'You remain under oath, Mr. Mercer. Give your full account of your whereabouts and orders on the night of June 07 to June 08.',
      },
      {
        id: 'c3-ce8-in-1',
        speakerId: 'mercer',
        mood: 'confident',
        style: 'speech',
        text: 'I will say this plainly, once, for the record. Listen carefully.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce8-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Oh no, Alex... every single word sounded airtight and rehearsed—and Sterling is grinning from ear to ear.',
      },
      {
        id: 'c3-ce8-chat-2',
        speakerId: 'alex',
        mood: 'sweating',
        style: 'speech',
        text: 'I hear it too, Maya. Do not jump the gun—let us probe every angle of his alibi and see if anything shakes loose.',
      },
    ],
    mayaHints: [
      'Press his first statement about leaving the Annex at 06:00 PM.',
      'Press his second statement about his email inbox.',
      'Press his third statement demanding a signed document from that night.',
    ],
    statements: [
      {
        id: 'c3_ce8_s1',
        text: 'I locked the Annex office at 06:00 PM on June 07 and went home for dinner.',
        pressDialogue: [
          {
            id: 'c3-ce8-p1-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Did you come back onto plant grounds later that night?',
          },
          {
            id: 'c3-ce8-p1-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Check the gate sheet—my sedan never crossed after six. You cannot place me at that gate.',
          },
        ],
      },
      {
        id: 'c3_ce8_s2',
        text: 'My email inbox shows zero instructions sent to Devon Brooks or Priya Nair on June 08.',
        pressDialogue: [
          {
            id: 'c3-ce8-p2-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'What about paper printouts? Anything left behind in the control room?',
          },
          {
            id: 'c3-ce8-p2-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Check every tray and inbox you like. There is nothing waiting in either one.',
          },
        ],
      },
      {
        id: 'c3_ce8_s3',
        text: 'Without a single document carrying my keycard or signature from that night, you cannot blame me!',
        pressDialogue: [
          {
            id: 'c3-ce8-p3-1',
            speakerId: 'alex',
            mood: 'sweating',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'So if no signed override order exists from 12:30 AM...',
          },
          {
            id: 'c3-ce8-p3-2',
            speakerId: 'mercer',
            mood: 'confident',
            style: 'speech',
            text: 'Then this hearing is over. Admit it, Chen—you have nothing!',
          },
          {
            id: 'c3-ce8-p3-3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Three sessions, a court-ordered Annex sweep, and NOT ONE signature tying my client to June 08—concede the point, Mr. Chen!',
          },
        ],
      },
    ],
    // Unmatched sentinel so no direct Present succeeds before pressing every statement
    targetStatementId: '__press_all_only__',
    acceptedEvidenceIds: [],
    objectionSuccessDialogue: [],
    wrongStatementFeedback: [],
    // EXACT REQUESTED CLIMAX BEAT ORDER:
    // 1. Alex & Maya lost-hope lines
    // 2. Arthur Sterling laughs and taunts
    // 3. Chair Clara almost gives the verdict
    // 4. Tessa Lindholm shouts "OBJECTION!"
    // 5. Alex, Maya, Sterling, and Chair Clara EACH give "!" with shocked/frightened mood
    // 6. Tessa speaks and grants c3_ev_tessa_override_log
    afterPressAllDialogue: [
      {
        id: 'c3-climax-1',
        speakerId: 'alex',
        mood: 'sweating',
        style: 'thought',
        text: '(Nothing... not a single gap in what he said. Every word is true on paper.)',
      },
      {
        id: 'c3-climax-2',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Alex... we pressed every last line he gave. We do not have a single record tying him to that night.',
      },
      {
        id: 'c3-climax-2-b',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'It is over...',
      },
      {
        id: 'c3-climax-3',
        speakerId: 'alex',
        mood: 'sweating',
        style: 'speech',
        text: 'I... I cannot prove it.',
      },
      {
        id: 'c3-climax-3-b',
        speakerId: 'alex',
        mood: 'sweating',
        style: 'speech',
        text: 'We hit a dead end.',
      },
      {
        id: 'c3-climax-4',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        text: 'Heh... heh heh... HAHAHAHAHA!',
      },
      {
        id: 'c3-climax-4-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'What a breathtaking collapse, Mr. Chen!',
      },
      {
        id: 'c3-climax-5',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'All that drama, all those little vials and diagrams—and in the end, you stand empty-handed!',
      },
      {
        id: 'c3-climax-5-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Not a shred of proof against Mr. Mercer!',
      },
      {
        id: 'c3-climax-6',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'Silence in the chamber. Without evidence connecting Grant Mercer to the overnight override, the Board has no choice.',
      },
      {
        id: 'c3-climax-6-b',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        text: 'I am prepared to clear Mr. Mercer of—',
      },
      {
        id: 'c3-climax-7',
        speakerId: 'lindholm',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'lindholm',
        flash: true,
        shake: 'heavy',
        text: 'WAIT! Please do not close the hearing yet!',
      },
      {
        id: 'c3-climax-8',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: '!',
      },
      {
        id: 'c3-climax-9',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: '!',
      },
      {
        id: 'c3-climax-10',
        speakerId: 'sterling',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: '!',
      },
      {
        id: 'c3-climax-11',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        shake: 'light',
        text: '!',
      },
      {
        id: 'c3-climax-12',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'I... I am sorry for interrupting, Madam Chair.',
      },
      {
        id: 'c3-climax-12-b',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'My name is Tessa Lindholm.',
      },
      {
        id: 'c3-climax-12-c',
        speakerId: 'lindholm',
        mood: 'sweating',
        style: 'speech',
        text: 'All morning I kept telling myself I was just a junior clerk—too scared to speak up—until I realized staying silent while two workers lay in the clinic was the same as helping him!',
      },
      {
        id: 'c3-climax-13',
        speakerId: 'lindholm',
        mood: 'confident',
        style: 'speech',
        text: 'When the control-room printer jammed at 12:30 AM, a second copy got stuck deep behind the back roller.',
      },
      {
        id: 'c3-climax-13-b',
        speakerId: 'lindholm',
        mood: 'confident',
        style: 'speech',
        text: 'My hands were shaking, but I pulled it out this morning after everyone left!',
      },
      {
        id: 'c3-climax-14',
        speakerId: 'lindholm',
        mood: 'confident',
        style: 'speech',
        text: 'It is a Signed Backup Override Printout—ordering V-312 open, Pump P-305 off, and GS-305 taped over.',
      },
      {
        id: 'c3-climax-14-b',
        speakerId: 'lindholm',
        mood: 'confident',
        style: 'speech',
        grantsEvidenceId: 'c3_ev_tessa_override_log',
        text: "And it carries keycard GM-104 and Grant Mercer's signature! Please take it, Alex!",
      },
      {
        id: 'c3-climax-15',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        shake: 'heavy',
        text: 'T-Tessa?! You quiet little office clerk—how did you pull a back-roller copy?!',
      },
      {
        id: 'c3-climax-16',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'slam',
        text: 'This printout is entered into the record immediately. Mr. Mercer—return to the stand immediately!',
      },
    ],
  },

  // ── HEARING 3 · CE 4 (Grant Mercer — Contradiction + Motive Proof) ─────────
  {
    id: 'c3_ce_9',
    hearingIndex: 8,
    hearingNumber: 3,
    transitionTag: 'TESTIMONY IX · RECALLED',
    transitionTitle: 'Witness: Grant Mercer',
    title: 'Mercer: "I Never Signed an Override"',
    witnessId: 'mercer',
    witnessRole: 'Plant Operations Director · Caledon Gas Recovery',
    introDialogue: [
      {
        id: 'c3-ce9-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Mr. Mercer, you are recalled under oath in light of the backup printout just entered into the record. Speak clearly.',
      },
      {
        id: 'c3-ce9-in-1',
        speakerId: 'mercer',
        mood: 'sweating',
        style: 'speech',
        text: 'This—this is absurd! A scared clerk walks in holding scrap paper and suddenly everyone panics!',
      },
    ],
    postTestimonyChat: [
      {
        id: 'c3-ce9-chat-1',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Tessa just flipped the whole chamber upside down! Look at Mercer sweating bullets up on that stand!',
      },
      {
        id: 'c3-ce9-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'She risked everything to hand us the truth—we are not wasting a second of it. Let us finish this!',
      },
    ],
    mayaHints: [
      'Target the line saying no paper record links his keycard or signature.',
      'Present Tessa\'s Signed Backup Override Printout.',
      'When Sterling demands motive, present the EPA Liner Certification Dossier!',
    ],
    statements: [
      {
        id: 'c3_ce9_s1',
        text: 'Anyone could have slipped through that jammed printer after midnight!',
        pressDialogue: [
          {
            id: 'c3-ce9-p1-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Not with a personal keycard code and signature tied directly to your name!',
          },
          {
            id: 'c3-ce9-p1-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'Ghk—anyone can forge a printed slip on an unguarded office desk!',
          },
        ],
      },
      {
        id: 'c3_ce9_s2',
        text: 'No paper record anywhere links my keycard or signature to opening Bypass Valve V-312!',
        pressDialogue: [
          {
            id: 'c3-ce9-p2-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You really want to stick with that sentence after Tessa walked in?',
          },
          {
            id: 'c3-ce9-p2-2',
            speakerId: 'mercer',
            mood: 'sweating',
            style: 'speech',
            text: 'I—I stand by it! Prove it wrong!',
          },
        ],
      },
      {
        id: 'c3_ce9_s3',
        text: 'Even if someone did bypass T-305, why on earth would I risk injuring two people?',
        pressDialogue: [
          {
            id: 'c3-ce9-p3-0',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'We will get to your motive in a moment, Mr. Mercer!',
          },
          {
            id: 'c3-ce9-p3-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'thought',
            text: '(First let us break his denial with Tessa\'s printout—then I will answer his "why.")',
          },
        ],
      },
    ],
    targetStatementId: 'c3_ce9_s2',
    acceptedEvidenceIds: ['c3_ev_tessa_override_log'],
    objectionSuccessDialogue: [
      {
        id: 'c3-ce9-ok-1',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'alex',
        flash: true,
        shake: 'heavy',
        text: "Right here—Tessa's backup printout!",
      },
      {
        id: 'c3-ce9-ok-1-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: "Keycard GM-104, Grant Mercer's signature, authorizing the bypass, the pump shutoff, and the taped sensor!",
      },
      {
        id: 'c3-ce9-ok-2',
        speakerId: 'mercer',
        mood: 'shocked',
        style: 'speech',
        shake: 'heavy',
        text: 'NO—! That copy was supposed to be shredded!',
      },
      {
        id: 'c3-ce9-ok-3',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        text: 'WAIT A SECOND! Even with a printout, why would Grant Mercer knowingly shut off the scrubber and risk a toxic release?!',
      },
      {
        id: 'c3-ce9-ok-3-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Show the Board his MOTIVE, Mr. Chen!',
      },
      {
        id: 'c3-ce9-ok-3-c',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Because opening Tower T-305 in June would have dragged federal EPA inspectors straight into a crime Mr. Mercer already committed in March!',
      },
      {
        id: 'c3-ce9-ok-3-d',
        speakerId: 'sterling',
        mood: 'shocked',
        style: 'speech',
        text: 'A federal filing crime?! Prove that accusation with hard paper right now!',
      },
      {
        id: 'c3-ce9-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Corporate Counsel raises a decisive challenge.',
      },
      {
        id: 'c3-ce9-ok-4-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: "Investigator Chen—present the proof establishing Grant Mercer's motive right now!",
      },
    ],
    followUpSteps: [
      {
        tool: 'case_file',
        isFinalShowdown: true,
        penaltyStance: 'tense',
        promptTitle: 'Present Grant Mercer\'s Motive',
        promptInstruction: 'Arthur Sterling demanded proof of why Mercer refused to shut down Scrubber T-305. Present the decisive exhibit!',
        buttonLabel: 'Present Motive',
        acceptedIds: ['c3_ev_incentive_memo'],
        wrongFeedback:
          'Overruled, Investigator Chen. That exhibit does not establish Mr. Mercer\'s motive for hiding the repair. Penalty to the investigative team!',
        successDialogue: [
          {
            id: 'c3-ce9-mot-1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            cutInSpeaker: 'alex',
            flash: true,
            shake: 'heavy',
            text: 'Here is your motive, Sterling—Grant Mercer\'s falsified EPA Liner Certification!',
          },
          {
            id: 'c3-ce9-mot-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'You swore under federal penalty in March that Tower T-305\'s liner passed inspection—without ever opening it!',
          },
          {
            id: 'c3-ce9-mot-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'An unscheduled four-day teardown in June triggers a mandatory EPA vessel audit—exposing your forgery!',
          },
          {
            id: 'c3-ce9-mot-3',
            speakerId: 'mercer',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'NOOOOOO!! WE WERE TWENTY-TWO DAYS FROM CLOSING THE EPA PERMIT WINDOW!!',
          },
          {
            id: 'c3-ce9-mot-4',
            speakerId: 'mercer',
            mood: 'breakdown',
            style: 'speech',
            shake: 'light',
            text: 'One unscheduled teardown would have brought federal inspectors straight inside Tower T-305—and put me in prison!',
          },
          {
            id: 'c3-ce9-mot-4-b',
            speakerId: 'mercer',
            mood: 'breakdown',
            style: 'speech',
            text: 'I thought the coastal wind would carry it out to sea—I never dreamed a jammed printer and a junior clerk would bring me down...!',
          },
          {
            id: 'c3-ce9-mot-5',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            text: '...',
          },
          {
            id: 'c3-ce9-mot-6',
            speakerId: 'sterling',
            mood: 'neutral',
            style: 'speech',
            text: 'You taped a gas alarm shut and gambled on the wind while night contractors breathed it in. Madam Chair...',
          },
          {
            id: 'c3-ce9-mot-6-b',
            speakerId: 'sterling',
            mood: 'neutral',
            style: 'speech',
            text: 'Caledon withdraws its defense of Mr. Mercer immediately.',
          },
        ],
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'c3-ce9-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That exhibit does not contradict the statement you selected.',
      },
      {
        id: 'c3-ce9-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// VERDICT, DISMISSAL, EPILOGUE & ROOT CAUSE SUMMARY
// ─────────────────────────────────────────────────────────────────────────────

export function getCase03DismissalVerdict(hearingIndex: number): DismissalVerdictResult {
  const witnessId = CASE_03_CROSS_EXAMINATIONS[hearingIndex]?.witnessId;
  if (witnessId === 'brooks') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c3-dsm-brooks-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported challenges.',
        },
        {
          id: 'c3-dsm-brooks-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting Scrubber Block G-300\'s shift records, this Board has no choice but to rule Devon Brooks and Caledon Gas Recovery...',
        },
      ],
    };
  }
  if (witnessId === 'nair') {
    return {
      verdictStamp: 'NOT_GUILTY',
      dialogue: [
        {
          id: 'c3-dsm-nair-1',
          speakerId: 'judge',
          mood: 'thinking',
          style: 'speech',
          sfx: 'gavel',
          shake: 'light',
          text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported challenges.',
        },
        {
          id: 'c3-dsm-nair-2',
          speakerId: 'judge',
          mood: 'confident',
          style: 'speech',
          sfx: 'gavel',
          shake: 'heavy',
          text: 'Without substantiated proof contradicting the mechanical maintenance record for Tower T-305, this Board has no choice but to rule Priya Nair and Caledon Gas Recovery...',
        },
      ],
    };
  }
  return {
    verdictStamp: 'NOT_GUILTY',
    dialogue: [
      {
        id: 'c3-dsm-mercer-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        shake: 'light',
        text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported accusations.',
      },
      {
        id: 'c3-dsm-mercer-2',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        shake: 'heavy',
        text: 'Without substantiated forensic contradictions on the record, this Board has no choice but to rule Grant Mercer and Caledon Gas Recovery...',
      },
    ],
  };
}

export const CASE_03_VERDICT_RULING: DialogueLine[] = [
  {
    id: 'c3-ver-1',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'slam',
    text: 'The Safety Board finds Grant Mercer responsible for the June 08 toxic gas release at Caledon Gas Recovery.',
  },
  {
    id: 'c3-ver-1-b',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    text: 'Devon Brooks and Priya Nair are fully cleared.',
  },
  {
    id: 'c3-ver-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    text: 'Scrubber Block G-300 will remain shut down until the liner is replaced, fresh caustic is loaded, and safety locks are restored.',
  },
];

export const CASE_03_EPILOGUE: DialogueLine[] = [
  {
    id: 'c3-epi-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'June 08, 2024 · 08:10 PM\nCourthouse Steps — After the Verdict',
  },
  {
    id: 'c3-epi-2',
    speakerId: 'lindholm',
    mood: 'confident',
    style: 'speech',
    text: 'Thank you for believing me, Alex.',
  },
  {
    id: 'c3-epi-2-b',
    speakerId: 'lindholm',
    mood: 'confident',
    style: 'speech',
    text: 'My knees are still shaking, honestly... but knowing those two workers are safe and Devon and Priya are cleared makes it worth every second.',
  },
  {
    id: 'c3-epi-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'You saved the whole case, Tessa! That shout shook the entire chamber—even Arthur Sterling jumped clean out of his dress shoes!',
  },
  {
    id: 'c3-epi-4',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Most people stay quiet when the boss holds their paycheck, Tessa. You walked right into a federal hearing and stood your ground.',
  },
  {
    id: 'c3-epi-4-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Both Rosa and Kenji would be proud.',
  },
  {
    id: 'c3-epi-4-c',
    speakerId: 'lindholm',
    mood: 'thinking',
    style: 'speech',
    text: 'Do you think anyone in chemical compliance will still hire a clerk who blew the whistle on her own director?',
  },
  {
    id: 'c3-epi-4-d',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Any safety division worth working for will fight to hire the one person who actually checked behind the printer roller, Tessa.',
  },
  {
    id: 'c3-epi-5',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'A jammed printer roller, Mr. Chen. Truly, corporate executives are getting sloppier by the month.',
  },
  {
    id: 'c3-epi-6',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Well, look who waited on the steps for us!',
  },
  {
    id: 'c3-epi-6-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Admit it, Mr. Sterling—when Tessa shouted from the gallery, you almost dropped your briefcase.',
  },
  {
    id: 'c3-epi-7',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'Do not flatter yourself, Ms. Patel.',
  },
  {
    id: 'c3-epi-7-b',
    speakerId: 'sterling',
    mood: 'thinking',
    style: 'speech',
    text: 'What offended me was learning a client forged a federal safety filing and poisoned two contractors to hide his own fraud.',
  },
  {
    id: 'c3-epi-7-c',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'And for what it is worth, Ms. Lindholm—walking through those doors took more spine than most executives show in a lifetime.',
  },
  {
    id: 'c3-epi-8',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'Then maybe next time you will ask your client what is stamped on the back of their inspection report before the nine o’clock gavel.',
  },
  {
    id: 'c3-epi-9',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Hmph. Three straight victories have given you sharp teeth, "Ace."',
  },
  {
    id: 'c3-epi-9-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Enjoy the streak while it lasts—the next boardroom will not hand you an easy villain. Until our next hearing.',
  },
  {
    id: 'c3-epi-10',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'thought',
    text: '(Three cases down, and one lesson holds every time: when people bury the truth to protect themselves, the plant always leaves it behind.)',
  },
];

export const CASE_03_ROOT_CAUSE_CHAIN: { step: string; detail: string }[] = [
  {
    step: '01. Blinded Stack Alarm (GS-305 & Strip Chart)',
    detail:
      'Clear packing tape was pressed across Stack Sensor GS-305 so the alarm stayed silent at 0.0 ppm while the reverse-side stack pressure spiked at 01:12 AM—18 minutes before the release call.',
  },
  {
    step: '02. Bypassed & Depleted Scrubber (V-312, Sump Vial & Lab)',
    detail:
      'Bypass Valve V-312\'s lockout wire was snipped open, Caustic Pump P-305 was manually turned off at 12:35 AM, and the overdue caustic wash had dropped to pH 7.4—letting 485 ppm hydrogen sulfide escape straight out Stack FL-300.',
  },
  {
    step: '03. Hidden Override & EPA Forgery Cover-Up (Tessa\'s Printout & Dossier)',
    detail:
      'Tessa Lindholm recovered a jammed backup override printout bearing Grant Mercer\'s keycard ID (GM-104) and signature. To hide his falsified March 18 EPA Title V liner certification from a mandatory unscheduled-teardown audit before June 30, Mercer buried the repair warning and forced the plant to keep running.',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// HELPER FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────

export function isCase03ZoneUnlocked(
  zone: InvestigationZone,
  progress: SavedProgress
): boolean {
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

export function getCase03InvestigationReadiness(progress: SavedProgress) {
  const phase = progress.investigationPhase ?? 1;
  const phaseItems = CASE_03_EVIDENCE_ITEMS.filter(
    (e) => (e.investigationPhase ?? 1) <= phase && !e.midTrialCourtExhibit
  );
  const collectedCount = phaseItems.filter((e) =>
    progress.discoveredEvidenceIds.includes(e.id)
  ).length;
  const totalExhibits = phaseItems.length;

  const inspectableInPhase = phaseItems.filter(
    (e) => Boolean(e.inspectionClues?.length)
  );
  const allCluesFound = inspectableInPhase.every((item) => {
    if (!progress.discoveredEvidenceIds.includes(item.id)) return false;
    return (item.inspectionClues ?? []).every((c) =>
      progress.foundInspectionClueIds.includes(c.id)
    );
  });

  const gcmsChecked =
    phase < 2 ||
    (progress.chromatogramRan &&
      CASE_03_GCMS_PEAKS.filter((p) => p.isAnomalous).every((p) =>
        progress.flaggedPeakIds.includes(p.id)
      ));
  const msdsChecked =
    phase < 2 ||
    CASE_03_MSDS_RECORDS.filter((m) => m.isCaseRelevant !== false).some((m) =>
      progress.crossReferencedMsdsIds.includes(m.id)
    );
  const assaysChecked =
    phase < 2 ||
    CASE_03_BENCH_ASSAYS.every((a) =>
      progress.completedAssayIds.includes(a.id)
    );
  const ftirChecked = true;

  const tessaShownProof =
    phase < 3 ||
    (progress.presentedWitnessReactionIds ?? []).includes('c3_pres_tessa_resolve');

  const isReadyForHearing =
    collectedCount === totalExhibits &&
    allCluesFound &&
    gcmsChecked &&
    msdsChecked &&
    assaysChecked &&
    tessaShownProof;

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

export function getCase03DynamicNextStepHint(
  progress: SavedProgress,
  currentEvidenceId?: string
): string {
  const phase = progress.investigationPhase ?? 1;
  const r = getCase03InvestigationReadiness(progress);

  if (currentEvidenceId) {
    const item = CASE_03_EVIDENCE_ITEMS.find((e) => e.id === currentEvidenceId);
    if (item && item.inspectionClues) {
      const missing = item.inspectionClues.find(
        (c) => !progress.foundInspectionClueIds.includes(c.id)
      );
      if (missing) return `Rotate or flip ${item.shortTitle} to its ${missing.face} side—there is still a detail to check.`;
    }
  }

  if (phase === 1) {
    if (!progress.discoveredEvidenceIds.includes('c3_ev_pid'))
      return 'Check the wall piping diagram on the Scrubber Deck.';
    if (!progress.readTalkTopicIds.includes('c3_talk_rosa_shift'))
      return 'Talk to Rosa Delgado about the night gate.';
    if (!progress.readTalkTopicIds.includes('c3_talk_tessa_intro'))
      return 'Talk to Tessa Lindholm before leaving the Scrubber Deck.';
    if (!progress.discoveredEvidenceIds.includes('c3_ev_sensor_cartridge'))
      return 'Pick up the removed sensor cartridge on the Scrubber Deck.';
    if (!progress.discoveredEvidenceIds.includes('c3_ev_strip_chart'))
      return 'Move to the Control Room and collect the June 08 strip chart.';
    if (!r.allCluesFound)
      return 'Open your evidence folder and inspect the strip chart and sensor cartridge closely.';
    return 'All Phase 1 leads checked—head to the first hearing!';
  }

  if (phase === 2) {
    if (!progress.discoveredEvidenceIds.includes('c3_ev_valve_tag'))
      return 'Inspect the fallen yellow tag below Bypass Valve V-312.';
    if (!progress.discoveredEvidenceIds.includes('c3_ev_caustic_vial'))
      return 'Collect Sump Sample Bottle #G3-02 from the Caustic Sump.';
    if (!progress.discoveredEvidenceIds.includes('c3_ev_lab_dossier'))
      return 'Move to the Scrubbing Lab to pick up the GC-MS Stack Gas Dossier.';
    if (!progress.readTalkTopicIds.includes('c3_talk_kenji_caustic'))
      return 'Talk to Kenji Sato about the caustic refill schedule.';
    if (!r.allCluesFound)
      return 'Inspect the valve tag and caustic sump bottle closely.';
    if (!r.assaysChecked) return 'Run the Bench Assays on the sump sample.';
    if (!r.gcmsChecked) return 'Run the GC-MS scan and flag the hydrogen sulfide spike.';
    if (!r.msdsChecked) return 'Check the MSDS Library for H₂S or Caustic Soda.';
    return 'All Phase 2 lab checks complete—head to Session 2!';
  }

  if (!progress.discoveredEvidenceIds.includes('c3_ev_liner_report'))
    return 'Check the May Liner Inspection Binder in the Director Annex.';
  if (!progress.discoveredEvidenceIds.includes('c3_ev_pump_sheet'))
    return 'Pick up the Pump P-305 Power Log in the Director Annex.';
  if (!progress.discoveredEvidenceIds.includes('c3_ev_incentive_memo'))
    return 'Move to the Stack Perimeter and check the sealed drop-box.';
  if (!(progress.presentedWitnessReactionIds ?? []).includes('c3_pres_tessa_resolve'))
    return 'Use Present at the Stack Perimeter to show Tessa proof from the Director Annex.';
  if (!r.allCluesFound)
    return 'Inspect the liner report, pump sheet, and EPA dossier closely.';
  return 'Everything is ready—enter Hearing 3!';
}

export function buildCase03EvidenceUpdateDialogue(
  event: Case02EvidenceUpdateEvent,
  nextProgress: SavedProgress
): DialogueLine[] {
  switch (event.kind) {
    case 'clue': {
      const ev = CASE_03_EVIDENCE_ITEMS.find((e) => e.id === event.evidenceId);
      const clue = ev?.inspectionClues?.find((c) => c.id === event.clueId);
      if (!ev || !clue) return [];
      const allFound = (ev.inspectionClues ?? []).every((c) =>
        nextProgress.foundInspectionClueIds.includes(c.id)
      );
      return [
        {
          id: `c3-upd-clue-${Date.now()}-${clue.id}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `${clue.label} — ${clue.findingText}`,
        },
        ...(allFound
          ? [
              {
                id: `c3-upd-last-${Date.now()}-${ev.id}`,
                speakerId: 'maya' as const,
                mood: 'confident' as const,
                style: 'speech' as const,
                text: `Nice catch! We noted everything we need on ${ev.title}.`,
              },
            ]
          : []),
      ];
    }
    case 'gcms_sweep':
      return [
        {
          id: `c3-upd-gcms-${Date.now()}`,
          speakerId: 'maya',
          mood: 'shocked',
          style: 'speech',
          text: 'Whoa—look at that towering red spike on the graph! Tap it to log the reading.',
        },
      ];
    case 'gcms_peak_flag': {
      const allFound = CASE_03_GCMS_PEAKS.filter((p) => p.isAnomalous).every((p) =>
        nextProgress.flaggedPeakIds.includes(p.id)
      );
      return [
        {
          id: `c3-upd-pk-${Date.now()}-${event.peakId}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: allFound
            ? `Logged ${event.compoundName} (${event.rtMin.toFixed(2)} min). That nails down the toxic sulfur spike from Stack FL-300.`
            : `Logged ${event.compoundName} (${event.rtMin.toFixed(2)} min). Check if any other abnormal peaks stand out.`,
        },
      ];
    }
    case 'msds_link':
      return [
        {
          id: `c3-upd-msds-${Date.now()}-${event.msdsId}`,
          speakerId: 'alex',
          mood: 'confident',
          style: 'speech',
          text: `Cross-referenced ${event.chemicalName} against the safety sheet limits.`,
        },
      ];
    case 'assay': {
      const allDone = CASE_03_BENCH_ASSAYS.every((a) =>
        nextProgress.completedAssayIds.includes(a.id)
      );
      return [
        {
          id: `c3-upd-assay-${Date.now()}-${event.assayId}`,
          speakerId: 'maya',
          mood: allDone ? 'confident' : 'thinking',
          style: 'speech',
          text: allDone
            ? `Finished ${event.assayName}. All three bench checks point to a completely spent caustic bath!`
            : `Logged ${event.assayName}. Let us run the remaining checks too.`,
        },
      ];
    }
    default:
      return [];
  }
}
