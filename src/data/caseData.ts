import type {
  ChemicalAssay,
  ChromatogramPeak,
  CrossExaminationChallenge,
  DialogueLine,
  DismissalVerdictResult,
  EvidenceItem,
  InvestigationZone,
  MsdsRecord,
  PidComponent,
  SavedProgress,
} from '../types/game';
import { ASSETS } from './assets';

/** Per-case feature gates: Bench Chemical Assays & FTIR/EDX Residue Scan are preserved in code and reserved for Episode 02+ */
export const CASE_01_FEATURES = {
  enableBenchAssays: false,
  enableResidueScan: false,
} as const;

export const PROLOGUE_DIALOGUE: DialogueLine[] = [
  {
    id: 'pro-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'December 18, 2023 · 06:12 AM\nHalcyon Specialty Chemicals — Gate 4 Perimeter',
  },
  {
    id: 'pro-2',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'thought',
    text: '(Four hours ago, Batch Reactor R-204 tore its upper flange clean off its bolts.)',
  },
  {
    id: 'pro-2-b',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'thought',
    text: '(The blast wall held and nobody was killed—but the whole valley smelled the vent plume.)',
  },
  {
    id: 'pro-2-c',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'thought',
    text: '(My very first hearing as lead CSB investigator, and it starts with blown steel.)',
  },
  {
    id: 'pro-3',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Alex! Catch a whiff of that breeze off the reactor bay?',
  },
  {
    id: 'pro-3-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Sharp, stinging, like scorching vinegar—that is hydrogen chloride gas!',
  },
  {
    id: 'pro-4',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'thought',
    text: '(Pure, dry Benzyl Chloride in a cooled glass-lined kettle should never evolve HCl fumes unless moisture or a stray catalyst got inside.)',
  },
  {
    id: 'pro-4b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Hey—first lead case or not, quit gripping your clipboard like it owes you money.',
  },
  {
    id: 'pro-4b-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Once runaway heat snowballs faster than the cooling jacket can pull it out, the batch practically cooks itself.',
  },
  {
    id: 'pro-5',
    speakerId: 'maya',
    mood: 'sweating',
    style: 'speech',
    text: 'Uh-oh, boss—silver sedan, tailored charcoal coat, zero safety goggles past Gate 4. Halcyon called their heavy hitter!',
  },
  {
    id: 'pro-6',
    speakerId: 'alex',
    mood: 'thinking',
    style: 'speech',
    text: 'Wait—zero safety goggles before sunrise? Do not tell me Halcyon called in Arthur Sterling?',
  },
  {
    id: 'pro-7',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: "Bingo—Halcyon's outside defense counsel. Twelve safety hearings, twelve wins.",
  },
  {
    id: 'pro-7-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'His whole job today is to pin this rupture on a "freak accident" so Halcyon keeps its license and walks away clean.',
  },
  {
    id: 'pro-8',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: "Ah, freshly minted Lead Investigator Chen—save your boots, I have already filed Halcyon's Freak Accident brief for 9:45 AM.",
  },
  {
    id: 'pro-9',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: "For your junior analyst's notebook, an exothermic runaway feeds its own heat—and raw chemicals can arrive unstable despite flawless plant work.",
  },
  {
    id: 'pro-9-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'I win hearings on airtight records, Mr. Chen. You have three hours to confirm the inevitable.',
  },
  {
    id: 'pro-10',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Save the textbook recap for the gallery, Mr. Sterling.',
  },
  {
    id: 'pro-10-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: "Three hours is plenty of time to see if your brief survives Unit 204's actual steel and data.",
  },
  {
    id: 'pro-11',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Whew—he is finally heading back to the executive trailer. "For your junior analyst\'s notebook"?!',
  },
  {
    id: 'pro-11-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Oh, I am SO ready to watch his twelve-and-oh streak crack before lunch.',
  },
  {
    id: 'pro-12',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Let him underestimate us. Steel and numbers do not bend for tailored coats—let us head inside Unit 204 and start digging.',
  },
];

export const MAYA_INVESTIGATION_TUTORIAL: DialogueLine[] = [
  {
    id: 'tut-inv-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Whoa, hold on, Alex! You have that "pre-coffee blank stare" again.',
  },
  {
    id: 'tut-inv-1-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Did you forget how we work a disaster site when a reactor blows like this?',
  },
  {
    id: 'tut-inv-2',
    speakerId: 'alex',
    mood: 'sweating',
    style: 'thought',
    text: '(Hey, it is six in the morning! Though a quick refresher never hurts...)',
  },
  {
    id: 'tut-inv-3',
    speakerId: 'maya',
    mood: 'neutral',
    style: 'speech',
    text: 'Click the glowing targets on the scene to Examine faulty gear and logs—every clue goes straight into our Case File.',
    highlightTerms: ['Examine', 'Case File'],
  },
  {
    id: 'tut-inv-4',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Use Talk to question anyone in the room, and Move to jump between Reactor Bay, Control Room B, and the QA Lab.',
    highlightTerms: ['Talk', 'Move'],
  },
  {
    id: 'tut-inv-5',
    speakerId: 'maya',
    mood: 'neutral',
    style: 'speech',
    text: 'If you ever get stuck, just hit Ask Maya up top. Let us start right here in Reactor R-204 Bay!',
    highlightTerms: ['Ask Maya'],
  },
];

export const MAYA_FORENSIC_LAB_TUTORIAL: DialogueLine[] = [
  {
    id: 'tut-lab-1',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'chime',
    text: 'Whoa, hold everything! Are you really about to stuff raw evidence into the Case File without running forensics first?',
  },
  {
    id: 'tut-lab-1-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Did you forget our Lab Rule #1 already?',
  },
  {
    id: 'tut-lab-2',
    speakerId: 'alex',
    mood: 'sweating',
    style: 'thought',
    text: '(Give me two seconds—I was literally reaching for the analyzer...)',
  },
  {
    id: 'tut-lab-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Ha! Good thing I am here to babysit, forgetful boss.',
  },
  {
    id: 'tut-lab-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'You can open the Forensic Lab anytime up top to inspect physical exhibits, chemical traces, and blueprints—here, let me pull it up right now and show you how!',
    highlightTerms: ['Forensic Lab', 'show you how'],
  },
];

export const MAYA_GCMS_INTRO_DIALOGUE: DialogueLine[] = [
  {
    id: 'tut-gcms-1',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'chime',
    text: 'Jackpot, Alex!',
  },
  {
    id: 'tut-gcms-1-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'That is the raw GC-MS chromatogram dataset—every contaminant and stabilizer spike inside the process sample is sitting right in that trace!',
    highlightTerms: ['GC-MS chromatogram', 'process sample'],
  },
  {
    id: 'tut-gcms-2',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'I am routing the dataset straight into our Forensic Lab analyzer right now—let me walk you through the GC-MS terminal so we can isolate the real smoking gun!',
    highlightTerms: ['Forensic Lab', 'GC-MS terminal'],
  },
];

export const MAYA_COURTROOM_TUTORIAL: DialogueLine[] = [
  {
    id: 'tut-crt-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Uh-oh, I know that tense jaw!',
  },
  {
    id: 'tut-crt-1-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Between Sterling glaring daggers across the aisle and the Board watching every move, want a quick refresher on how cross-examinations work?',
  },
  {
    id: 'tut-crt-2',
    speakerId: 'alex',
    mood: 'sweating',
    style: 'thought',
    text: '(I have NOT forgotten—mostly. Alright, fine, give me the quick rundown before Chair Morales notices.)',
  },
  {
    id: 'tut-crt-3',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Keep an eye on our five Credibility shields up top—wild guesses cost a shield, and you can always tap Ask Maya for zero-penalty advice.',
    highlightTerms: ['Credibility', 'Ask Maya'],
  },
  {
    id: 'tut-crt-3-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Ready? Let us start cross-examining and let me show you how the console works!',
    highlightTerms: ['show you how'],
  },
];

const EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'ev_pid_blueprint',
    title: 'Unit 204 Equipment P&ID Blueprint',
    shortTitle: 'P&ID Blueprint',
    category: 'Equipment Blueprint',
    summary:
      'Process & Instrumentation Diagram for Batch Reactor R-204, its cooling loop, feed system, and emergency vent line.',
    upgradedSummary:
      'Unit 204 P&ID showing Reactor R-204 (185 psi max safe pressure), cooling valves V-204B & V-207, and vent assembly RD-204 to Scrubber C-301.',
    thumbnailUrl: ASSETS.propPidBlueprint,
    linkedTool: 'pid',
  },
  {
    id: 'ev_sample_vial',
    title: 'Sealed Lab Sample Vial #204-B',
    shortTitle: 'Sample Vial #204-B',
    category: 'Laboratory Sample',
    summary:
      'Amber glass grab sample drawn from the R-204 discharge nozzle. Label reads "Lot #88 — Benzyl Chloride."',
    upgradedSummary:
      'Close inspection logged a sliced tamper seal, hand-overwritten lot number ("#84" → "#88"), and dark polymer tar settled at the base.',
    thumbnailUrl: ASSETS.propSampleVial,
    linkedTool: 'samples',
    inspectionModel: 'sample_vial_360',
    inspectionClues: [
      {
        id: 'clue_vial_seal',
        face: 'front',
        label: 'Broken Tamper Seal & Overwritten Lot #',
        shortBadge: 'Lot #84→#88',
        xPercent: 52,
        yPercent: 32,
        findingText:
          'The yellow QA tamper seal is cleanly sliced along the cap crimp, and the batch code was overwritten in pen from "Lot #84" to "Lot #88".',
        contradictionNote: 'Batch label was altered after sealing.',
      },
      {
        id: 'clue_vial_tar',
        face: 'back',
        label: 'Dark Polymer Precipitate at Base',
        shortBadge: 'Polymer Tar',
        xPercent: 50,
        yPercent: 78,
        findingText:
          'Rotating to the back wall reveals thick dark-brown poly-benzyl chloride tar pooled at the base—characteristic of a runaway reaction.',
        contradictionNote: 'Confirms a severe runaway reaction inside R-204.',
      },
    ],
  },
  {
    id: 'ev_sensor_log',
    title: 'Plant Operational Logs & Sensor Data',
    shortTitle: 'DCS Sensor Log',
    category: 'Plant Logs & Sensor Data',
    summary:
      'Control Room B strip-chart printout for TIC-204 and PI-204, backed by the Unit 204 Equipment Maintenance Ledger.',
    upgradedSummary:
      'Footer logs manual override "OVR-V204B (12% OPEN)" before a 14-minute blackout; reverse ledger logs a 320 psi RD-204 disc behind a closed blind.',
    thumbnailUrl: ASSETS.propSensorLog,
    linkedTool: 'samples',
    inspectionModel: 'sensor_log_sheet',
    inspectionClues: [
      {
        id: 'clue_log_override',
        face: 'front',
        label: 'Footer Manual Override OVR-V204B',
        shortBadge: 'OVR-V204B',
        xPercent: 52,
        yPercent: 80,
        findingText:
          'Fine print in the footer reads: "01:58:12 — MANUAL OVERRIDE OVR-V204B ENGAGED · COOLING VALVE THROTTLED TO 12% · ALARM SUPPRESSED (OP: M. VANCE)".',
        contradictionNote: 'Contradicts automatic cooling testimony.',
      },
      {
        id: 'clue_log_rd320',
        face: 'back',
        label: 'Reverse Maintenance Entry: RD-204 = 320 psi',
        shortBadge: '320 psi Disc',
        xPercent: 48,
        yPercent: 56,
        findingText:
          'Work Order #4419 (Dec 12, 2023): "Out of 165 psi discs. Installed spare 320 psi disc on RD-204 w/ spectacle blind CLOSED — Approved: Dr. E. Rostova." Vessel max safe pressure is 185 psi.',
        contradictionNote: 'Relief disc was over-rated and isolated behind a closed blind.',
      },
    ],
  },
  {
    id: 'ev_safety_report',
    title: 'Chemical Spill & Batch Purity Report',
    shortTitle: 'Safety & Spill Report',
    category: 'Safety Violation Report',
    summary:
      'Halcyon QA batch purity certification and EPA spill report signed by Dr. E. Rostova.',
    upgradedSummary:
      'Front BHT figure was altered with correction fluid ("0.02%" → "0.52%"); back page holds OSHA Citation #PSM-204-9 and a 05:19 AM EPA fax header.',
    thumbnailUrl: ASSETS.propSafetyReport,
    linkedTool: 'samples',
    inspectionModel: 'safety_report_2sided',
    inspectionClues: [
      {
        id: 'clue_report_bht',
        face: 'front',
        label: 'Altered BHT Stabilizer Decimal (0.02% → 0.52%)',
        shortBadge: '0.02% Scrubbed',
        xPercent: 66,
        yPercent: 60,
        findingText:
          'Correction fluid covers the original digit in "0.02% wt BHT" so the table reads "0.52% wt"—well below the 0.20% minimum stabilization floor.',
        contradictionNote: 'Pre-batch purity sheet was altered after testing.',
      },
      {
        id: 'clue_report_epa',
        face: 'back',
        label: 'Back-Page OSHA Citation & Late EPA Fax',
        shortBadge: 'PSM + 05:19 AM',
        xPercent: 52,
        yPercent: 44,
        findingText:
          'Reverse page attaches unresolved OSHA Citation #PSM-204-9 and an electronic fax header timestamped 05:19 AM—three hours after the 02:20 AM front-page stamp.',
        contradictionNote: 'Exposes unresolved PSM violations and a backdated EPA filing.',
      },
    ],
  },
  {
    id: 'ev_residue_scan',
    title: 'FTIR / EDX Reactor Residue Scan',
    shortTitle: 'Residue Scan',
    category: 'Residue Scan',
    summary:
      'Elemental surface scan plate taken from the dark crust inside Batch Reactor R-204.',
    upgradedSummary:
      'EDX plate maps 412 ppm FeCl₃ hotspots inside chlorinated char, with a skipped-washout note on the reverse.',
    thumbnailUrl: ASSETS.propC1ResiduePlate,
    linkedTool: 'samples',
    inspectionModel: 'residue_scan_plate',
    inspectionClues: [
      {
        id: 'clue_scan_fe',
        face: 'front',
        label: 'EDX Iron-Chloride Hotspot (412 ppm Fe)',
        shortBadge: '412 ppm FeCl₃',
        xPercent: 58,
        yPercent: 48,
        findingText:
          'EDX mapping detects 412 ppm Fe³⁺ co-located with chlorine—residual anhydrous Ferric Chloride catalyst.',
        contradictionNote: 'Confirms iron catalyst carryover inside R-204.',
      },
      {
        id: 'clue_scan_wash',
        face: 'back',
        label: 'Reverse Tech Note: "Washout Skipped"',
        shortBadge: 'Wash Skipped',
        xPercent: 48,
        yPercent: 64,
        findingText:
          'Penciled note on back: "Note to E.R. — R-204 caustic washout skipped to hit Q4 quota. Trace FeCl₃ remains in bottom heel."',
        contradictionNote: 'Confirms skipped caustic washout before charging.',
      },
    ],
  },
  {
    id: 'ev_gcms_report',
    title: 'Sample #204-B GC-MS & MSDS Dossier',
    shortTitle: 'GC-MS & MSDS',
    category: 'Mass Spectrometry',
    summary:
      'Analytical QA Lab dataset for Sample #204-B paired with the unit MSDS reference sheets.',
    upgradedSummary:
      'GC-MS logged 2.88% wt Benzyl Alcohol, a 14.80% wt chlorinated polymer spike (RT 8.42 min · m/z 125/127), and depleted 0.02% wt BHT (RT 11.65 min), cross-referenced with MSDS Section 10.',
    thumbnailUrl: ASSETS.propGcmsDossier,
    linkedTool: 'gcms',
  },
  {
    id: 'ev_q4_bonus_memo',
    title: 'Q4 Executive Bonus Memo',
    shortTitle: 'Q4 Bonus Memo',
    category: 'Executive Memo',
    summary:
      'Halcyon Q4 2023 Zero-Downtime Incentive sheet spotted on Dr. Rostova\'s QA Lab desk—awarding a $180,000 bonus contingent on zero unscheduled Unit 204 shutdowns through December 31, 2023.',
    upgradedSummary:
      '3D inspection logged Dr. Rostova\'s front margin note ("13 days left — keep R-204 running at all costs. No washout delay.") and back Q4 Run Log ("Skip caustic washout → saves 11 hrs · Hold EPA filing if relief trips").',
    thumbnailUrl: ASSETS.propQ4BonusMemo,
    linkedTool: 'samples',
    inspectionModel: 'bonus_memo',
    inspectionClues: [
      {
        id: 'clue_memo_clause',
        face: 'front',
        label: 'Handwritten $180,000 No-Shutdown Margin Note',
        shortBadge: '13 Days Left Note',
        xPercent: 50,
        yPercent: 78,
        findingText:
          'Beneath the $180,000 Zero-Downtime Bonus Clause, Dr. Rostova wrote in blue ink: "13 days left — keep R-204 running at all costs. No washout delay."',
        contradictionNote: 'Shows direct financial pressure to keep R-204 running without safety halts.',
      },
      {
        id: 'clue_memo_washout',
        face: 'back',
        label: 'Reverse Q4 Run Tally: "Skip Caustic Washout"',
        shortBadge: 'Washout Skipped',
        xPercent: 50,
        yPercent: 49,
        findingText:
          'Penciled on the back Q4 Run Log under Lot #88: "Skip caustic washout → saves 11 hrs · Hold EPA filing if relief trips."',
        contradictionNote: 'Confirms Dr. Rostova deliberately skipped the caustic washout and planned to delay EPA reporting.',
      },
    ],
  },
  {
    id: 'ev_shift_radio_transcript',
    title: 'Night-Shift Radio & Alarm Dispatch Log',
    shortTitle: 'Radio & Alarm Log',
    category: 'Court Exhibit',
    summary:
      'Automated Control Room B radio and alarm dispatch transcript entered into the official record by Chair Clara Morales to verify night-shift console alarms.',
    upgradedSummary:
      'Logs a 01:56 AM supervisor page from Dr. E. Rostova ("DO NOT TRIP R-204 — FINISH LOT #88 SHIFT"), followed at 01:59:40 AM by Console B silencing the 135 °C TIC-204 pre-alarm.',
    midTrialCourtExhibit: true,
    thumbnailUrl: ASSETS.propC1RadioLog,
    linkedTool: 'samples',
  },
  {
    id: 'ev_lot88_manifest',
    title: 'Warehouse Feedstock Transfer Manifest',
    shortTitle: 'Feedstock Manifest',
    category: 'Court Exhibit',
    summary:
      'Complete Tank Farm receiving and transfer manifest subpoenaed mid-hearing by Chair Clara Morales after Counsel cited the clean Lot #88 receiving cover sheet.',
    upgradedSummary:
      'Receiving cover certifies Lot #88 dry, but the Dec 17, 2023 Transfer Footnote reads: "Lot #88 Tank EMPTY — 4,200 L pumped to Day Tank T-101 from Reserve Tank B (Expired Lot #84, stored 142 days)."',
    midTrialCourtExhibit: true,
    thumbnailUrl: ASSETS.propC1Lot88Manifest,
    linkedTool: 'samples',
  },
];

export const ACTIVE_CASE_EVIDENCE_ITEMS: EvidenceItem[] = EVIDENCE_ITEMS.filter(
  (item) => CASE_01_FEATURES.enableResidueScan || item.id !== 'ev_residue_scan'
);

export const INVESTIGATION_EVIDENCE_ITEMS: EvidenceItem[] = ACTIVE_CASE_EVIDENCE_ITEMS.filter(
  (item) => !item.midTrialCourtExhibit
);

export const CHEMICAL_ASSAYS: ChemicalAssay[] = [
  {
    id: 'karl_fischer',
    name: 'Karl Fischer Moisture Test',
    methodTag: 'ASTM E203 · Moisture Cell',
    sampleMeasured: '1,840',
    specLimit: '< 100',
    unit: 'ppm H₂O',
    idleColor: '#38BDF8',
    reactedColor: '#F59E0B',
    controlColor: '#0EA5E9',
    visualDescription:
      'Karl Fischer moisture cell spikes rapidly past endpoint—18× over the dry-feedstock limit. Water leaked through a corroded cooling coil weld or unpurged line.',
    contradictionSummary:
      'Proves Sample #204-B contained 1,840 ppm water, destroying the "bone-dry feedstock" claim.',
  },
  {
    id: 'fecl3_thiocyanate',
    name: 'Thiocyanate Iron(III) Color Test',
    methodTag: 'KSCN Color Test · 480 nm',
    sampleMeasured: '412',
    specLimit: '0.0',
    unit: 'ppm (as FeCl₃)',
    idleColor: '#E2E8F0',
    reactedColor: '#B91C1C',
    controlColor: '#CBD5E1',
    visualDescription:
      'Adding potassium thiocyanate flashes the sample tube deep blood-red, confirming heavy Ferric Chloride catalyst carryover in R-204.',
    contradictionSummary:
      'Confirms 412 ppm FeCl₃ catalyst present—a violent runaway trigger for Benzyl Chloride.',
  },
  {
    id: 'ph_hcl_strip',
    name: 'pH & Dissolved HCl Acidity Test',
    methodTag: 'pH Indicator Strip',
    sampleMeasured: '1.40',
    specLimit: '6.5 – 7.5',
    unit: 'pH',
    idleColor: '#FDE047',
    reactedColor: '#E11D48',
    controlColor: '#4ADE80',
    visualDescription:
      'Indicator strip turns vivid crimson immediately at pH 1.40, matching the pungent HCl acid vapor Maya smelled in the reactor bay.',
    contradictionSummary:
      'Proves vigorous HCl gas release from water contamination and iron-catalyzed chemical breakdown.',
  },
];

export const GCMS_PEAKS: ChromatogramPeak[] = [
  {
    id: 'peak_solvent',
    retentionTimeMin: 2.15,
    widthMin: 0.24,
    measuredConc: 4.1,
    specConc: 4.0,
    unit: '% wt',
    compoundName: 'Toluene (Carrier Diluent)',
    formula: 'C₇H₈',
    isAnomalous: false,
    forensicNote: 'Standard GC injection carrier solvent. Matches reference calibration within ±0.1%.',
    mzFragments: [
      { mz: 39, relIntensity: 18 },
      { mz: 65, relIntensity: 24 },
      { mz: 91, relIntensity: 100, label: 'Tropylium [C₇H₇]⁺' },
      { mz: 92, relIntensity: 68, label: 'M⁺ 92' },
    ],
  },
  {
    id: 'peak_benzyl_chloride',
    retentionTimeMin: 5.4,
    widthMin: 0.34,
    measuredConc: 78.2,
    specConc: 94.5,
    unit: '% wt',
    compoundName: 'Benzyl Chloride (Primary Feedstock)',
    formula: 'C₇H₇Cl',
    isAnomalous: false,
    forensicNote:
      'Primary feedstock dropped from 94.5% to 78.2% wt, indicating roughly 16% converted into heavier byproducts.',
    mzFragments: [
      { mz: 65, relIntensity: 22 },
      { mz: 91, relIntensity: 100, label: 'Base [C₇H₇]⁺' },
      { mz: 126, relIntensity: 31, label: 'M⁺ (³⁵Cl)' },
      { mz: 128, relIntensity: 10, label: 'M+2 (³⁷Cl)' },
    ],
  },
  {
    id: 'peak_benzyl_alcohol',
    retentionTimeMin: 6.75,
    widthMin: 0.25,
    measuredConc: 2.88,
    specConc: 0.15,
    unit: '% wt',
    compoundName: 'Benzyl Alcohol (Water-Breakdown Product)',
    formula: 'C₇H₈O',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'msds_water',
    secondaryMsdsIds: ['msds_hcl'],
    forensicNote:
      'Nearly 20× above spec limit. Formed when Benzyl Chloride reacts with water, releasing corrosive HCl gas.',
    mzFragments: [
      { mz: 51, relIntensity: 24 },
      { mz: 77, relIntensity: 64 },
      { mz: 79, relIntensity: 100, label: 'Base m/z 79' },
      { mz: 108, relIntensity: 82, label: 'M⁺ 108', isDiagnostic: true },
    ],
  },
  {
    id: 'peak_chlorinated_oligomer',
    retentionTimeMin: 8.42,
    widthMin: 0.32,
    measuredConc: 14.8,
    specConc: 0.0,
    unit: '% wt',
    compoundName: 'Chlorinated Benzyl Polymer',
    formula: 'C₁₄H₁₃Cl',
    isAnomalous: true,
    anomalyDirection: 'spike',
    linkedMsdsId: 'msds_benzyl_chloride',
    secondaryMsdsIds: ['msds_fecl3'],
    forensicNote:
      '14.80% wt vs. 0.00% spec. Exhibits the 3:1 chlorine twin peak (m/z 125/127) typical of a violent FeCl₃-catalyzed runaway above 145 °C.',
    mzFragments: [
      { mz: 91, relIntensity: 78, label: '[C₇H₇]⁺' },
      { mz: 125, relIntensity: 100, label: '[C₇H₆³⁵Cl]⁺', isDiagnostic: true },
      { mz: 127, relIntensity: 33, label: '[C₇H₆³⁷Cl]⁺ 3:1', isDiagnostic: true },
      { mz: 181, relIntensity: 56, label: '[C₁₄H₁₃]⁺' },
      { mz: 216, relIntensity: 44, label: 'Dimer M⁺ 216', isDiagnostic: true },
      { mz: 218, relIntensity: 15, label: 'M+2 218', isDiagnostic: true },
    ],
  },
  {
    id: 'peak_bht_stabilizer',
    retentionTimeMin: 11.65,
    widthMin: 0.24,
    measuredConc: 0.02,
    specConc: 0.5,
    unit: '% wt',
    compoundName: 'BHT Thermal Stabilizer',
    formula: 'C₁₅H₂₄O',
    isAnomalous: true,
    anomalyDirection: 'depleted',
    linkedMsdsId: 'msds_bht',
    forensicNote:
      'Measured at 0.02% wt vs. 0.50% spec (96% depleted)—well below the 0.20% minimum thermal stabilization floor.',
    mzFragments: [
      { mz: 57, relIntensity: 42, label: 't-Butyl' },
      { mz: 145, relIntensity: 28 },
      { mz: 205, relIntensity: 100, label: '[M-CH₃]⁺ 205', isDiagnostic: true },
      { mz: 220, relIntensity: 34, label: 'M⁺ 220', isDiagnostic: true },
    ],
  },
  {
    id: 'peak_internal_std',
    retentionTimeMin: 13.8,
    widthMin: 0.2,
    measuredConc: 0.85,
    specConc: 0.85,
    unit: '% wt',
    compoundName: 'Naphthalene-d8 (Internal Standard)',
    formula: 'C₁₀D₈',
    isAnomalous: false,
    forensicNote: 'Instrument internal calibration check. Exact 0.85% recovery confirms GC-MS accuracy.',
    mzFragments: [
      { mz: 68, relIntensity: 18 },
      { mz: 108, relIntensity: 24 },
      { mz: 136, relIntensity: 100, label: 'M⁺ 136 (IS)' },
    ],
  },
];

export const MSDS_RECORDS: MsdsRecord[] = [
  {
    id: 'msds_benzyl_chloride',
    chemicalName: 'Benzyl Chloride (α-Chlorotoluene)',
    formula: 'C₇H₇Cl',
    casNumber: '100-44-7',
    nfpa: { health: 3, flammability: 2, instability: 2, special: 'W' },
    flashPointC: '67.0 °C (Closed Cup)',
    thermalDecompositionC: '145.0 °C (Runaway Heat Onset w/ Catalyst)',
    incompatibilities: [
      'Iron / Ferric Chloride (FeCl₃)',
      'Water & Steam (Reacts → HCl Gas)',
      'Unstabilized Heat > 145 °C',
    ],
    criticalClause:
      'SECTION 10 — REACTIVITY HAZARD: Triggers a violent runaway reaction with explosive HCl gas buildup above 145 °C in the presence of trace iron salts (FeCl₃) or moisture when BHT stabilizer falls below 0.20% wt.',
    section10Summary:
      'Must be stored bone-dry (< 100 ppm H₂O) with ≥ 0.50% wt BHT stabilizer in iron-free vessels. Runaway heat buildup accelerates sharply once cooling fails.',
    contradictsHearingId: 'hearing-2',
  },
  {
    id: 'msds_fecl3',
    chemicalName: 'Anhydrous Ferric Chloride (Catalyst)',
    formula: 'FeCl₃',
    casNumber: '7705-08-0',
    nfpa: { health: 3, flammability: 0, instability: 1 },
    flashPointC: 'Non-flammable',
    thermalDecompositionC: '315.0 °C',
    incompatibilities: ['Benzyl Chloride & Allyl Chlorides', 'Water (Heat-Generating Reaction)'],
    criticalClause:
      'SECTION 10 — INCOMPATIBLE MATERIALS: Even 50 ppm trace FeCl₃ acts as a potent catalyst, triggering a violent runaway reaction in benzyl chloride.',
    section10Summary:
      'Mandatory full caustic vessel washout and analytical iron-free swab verification required before switching reactors from chlorinated synthesis to benzyl chloride batches.',
    contradictsHearingId: 'hearing-4',
  },
  {
    id: 'msds_bht',
    chemicalName: 'Butylated Hydroxytoluene (BHT Stabilizer)',
    formula: 'C₁₅H₂₄O',
    casNumber: '128-37-0',
    nfpa: { health: 1, flammability: 1, instability: 0 },
    flashPointC: '127.0 °C',
    thermalDecompositionC: '265.0 °C',
    incompatibilities: ['Strong Oxidizers', 'Prolonged Storage (> 90 days)'],
    criticalClause:
      'SECTION 7 — HANDLING & STABILIZATION: Minimum 0.20% wt active BHT required (0.50% target) to suppress benzyl chloride thermal runaway. Depletes rapidly in expired lots.',
    section10Summary:
      'Verify concentration via GC-MS (RT 11.65 min, m/z 205/220) prior to reactor charging; never charge feedstock below 0.20% wt.',
    contradictsHearingId: 'hearing-3',
  },
  {
    id: 'msds_water',
    chemicalName: 'Process Cooling Water (Moisture Ingress)',
    formula: 'H₂O',
    casNumber: '7732-18-5',
    nfpa: { health: 0, flammability: 0, instability: 0 },
    flashPointC: 'Non-flammable',
    thermalDecompositionC: 'N/A',
    incompatibilities: ['Dry Chlorinated Organics (Benzyl Chloride)'],
    criticalClause:
      'SECTION 10 — WATER REACTION RISK: Water ingress > 100 ppm reacts with Benzyl Chloride to form Benzyl Alcohol + corrosive HCl acid, accelerating wall corrosion and iron leaching.',
    section10Summary:
      'Pressure-test jacket coils and isolate bypass bleed lines before charging moisture-sensitive halocarbons.',
    isCaseRelevant: true,
  },
  {
    id: 'msds_hcl',
    chemicalName: 'Hydrogen Chloride (Runaway Decomposition Vapor)',
    formula: 'HCl',
    casNumber: '7647-01-0',
    nfpa: { health: 3, flammability: 0, instability: 1 },
    flashPointC: 'Non-flammable',
    thermalDecompositionC: 'N/A (Corrosive Gas)',
    incompatibilities: ['Carbon Steel Piping', 'Unvented Enclosed Vessels'],
    criticalClause:
      'SECTION 5 — EMERGENCY RELIEF: Rapid HCl vapor buildup during runaway generates > 250 psi within minutes; a working rupture disc set below the 185 psi max safe pressure routed to Quench Scrubber C-301 is mandatory.',
    section10Summary:
      'Requires immediate EPA/EPCRA release notification within 15 minutes when threshold quantity exceeds 5,000 lbs or off-site odor plume occurs.',
    contradictsHearingId: 'hearing-5',
    isCaseRelevant: true,
  },
];

export const PID_COMPONENTS: PidComponent[] = [
  {
    id: 'T-101',
    tag: 'T-101',
    name: 'Feedstock Day Tank',
    type: 'vessel',
    designSpec: 'Anhydrous Benzyl Chloride · 25 °C · N₂ Pad 15 psi',
    incidentReading: '4,200 L Transferred at 00:45 AM',
    statusLabel: 'Nominal',
    telemetryNotes: 'Day tank feeds Batch Reactor R-204 via Charge Pump P-201.',
    failureMechanism: 'Feeds reactant directly into Reactor R-204 during batch charging.',
    x: 105,
    y: 165,
  },
  {
    id: 'P-201',
    tag: 'P-201',
    name: 'Feed Charge Pump',
    type: 'pump',
    designSpec: 'Centrifugal Transfer · 140 L/min · Seal Flush Active',
    incidentReading: '142 L/min · Normal Amp Draw · Completed at 01:15 AM',
    statusLabel: 'Nominal',
    telemetryNotes: 'Transfer completed cleanly with normal discharge pressure.',
    failureMechanism: 'No pump cavitation or mechanical trip recorded during transfer.',
    x: 245,
    y: 235,
  },
  {
    id: 'V-204B',
    tag: 'V-204B',
    name: 'Cooling Jacket Control Valve',
    type: 'valve',
    designSpec: 'Fail-Open Pneumatic Valve · TIC-204 Cascade Loop (Auto 100%)',
    incidentReading: 'Jacket Flow FI-204 Dropped from 280 to 34 L/min (01:58 AM)',
    statusLabel: 'Nominal',
    telemetryNotes: 'Primary chilled-water supply valve feeding the Reactor R-204 jacket.',
    failureMechanism: 'Modulates chilled-water supply rate into the Reactor R-204 cooling jacket.',
    x: 375,
    y: 350,
  },
  {
    id: 'R-204',
    tag: 'R-204',
    name: 'Batch Reactor R-204',
    type: 'reactor',
    designSpec: 'Glass-Lined Jacketed Kettle · Max Safe Pressure 185 psi · Max Safe Temp 130 °C',
    incidentReading: 'Peak Temp 218.4 °C · Peak Pressure 295 psi · Upper Flange Ruptured',
    statusLabel: 'Critical',
    telemetryNotes: 'Primary reaction vessel; upper manway bolts sheared at 02:14 AM.',
    failureMechanism: 'Internal temperature and pressure exceeded the 185 psi vessel safe pressure limit.',
    x: 500,
    y: 215,
  },
  {
    id: 'V-207',
    tag: 'V-207',
    name: 'Cooling Loop Manual Bypass Valve',
    type: 'valve',
    designSpec: 'Normally Closed (NC) Manual Gate Valve · Safety-Sealed Shut',
    incidentReading: 'Manual Bypass Loop · Parallel to R-204 Cooling Jacket',
    statusLabel: 'Nominal',
    telemetryNotes: 'Manual bypass line routing chilled water around the Reactor R-204 jacket.',
    failureMechanism: 'Diverts chilled water around the reactor cooling jacket when opened.',
    x: 500,
    y: 355,
  },
  {
    id: 'RD-204',
    tag: 'RD-204',
    name: 'Emergency Rupture Disc Assembly',
    type: 'relief',
    designSpec: 'Graphite Rupture Disc · Set Burst 165 psi (< 185 psi Max Pressure) · Open Path',
    incidentReading: 'No Relief Venting Recorded Despite 295 psi Reactor Peak',
    statusLabel: 'Nominal',
    telemetryNotes: 'Primary overpressure relief device between Reactor R-204 and Scrubber C-301.',
    failureMechanism: 'Ruptures above set burst pressure to vent vessel overpressure to Scrubber C-301.',
    x: 640,
    y: 112,
  },
  {
    id: 'C-301',
    tag: 'C-301',
    name: 'Caustic Quench Scrubber Tower',
    type: 'scrubber',
    designSpec: 'Emergency HCl Neutralization Tower · 15% NaOH Recirculation',
    incidentReading: '0.0 psi Relief Flow Received · Standby Ready',
    statusLabel: 'Nominal',
    telemetryNotes: 'Caustic circulation pumps were running in standby throughout the night shift.',
    failureMechanism: 'Received zero relief flow from the R-204 emergency vent header.',
    x: 785,
    y: 195,
  },
];

export const INVESTIGATION_ZONES: InvestigationZone[] = [
  {
    id: 'reactor_bay',
    name: 'Reactor R-204 Rupture Bay',
    shortName: 'Reactor Bay',
    subtitle: 'Unit 204 Process Deck · Scorched Kettle & Valve Manifold',
    backdropImage: ASSETS.reactorBg,
    objectPosition: 'center center',
    presentNpcId: 'maya',
    entryDialogue: [
      {
        id: 'rb-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'Unit 204 — Batch Reactor R-204 Rupture Bay',
      },
      {
        id: 'rb-ent-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'thought',
        text: '(Look at that steel deck...)',
      },
      {
        id: 'rb-ent-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'thought',
        text: '(The upper manway bolts sheared clean off, and dark brownish residue is crusted around the valve manifold.)',
      },
    ],
    hotspots: [
      {
        id: 'hs_reactor_kettle',
        label: 'Batch Reactor R-204 & P&ID Plaque',
        sublabel: 'Scorched Cooling Jacket',
        xPercent: 61,
        yPercent: 34,
        kind: 'equipment',
        grantsEvidenceId: 'ev_pid_blueprint',
        dialogue: [
          {
            id: 'hs-rk-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Look at the exterior cooling coils wrapping R-204—the paint is blistered blue-black from extreme heat.',
          },
          {
            id: 'hs-rk-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'And the laminated Unit 204 P&ID Blueprint is still bolted to the stairwell!',
          },
          {
            id: 'hs-rk-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: 'Snagging that blueprint! Look at the vessel nameplate too: Maximum Allowable Working Pressure is only 185 psi.',
          },
          {
            id: 'hs-rk-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Keep that number burned into your brain, Alex.',
          },
        ],
      },
      {
        id: 'hs_leaking_valve',
        label: 'Manual Bypass Valve V-207',
        sublabel: 'Amber Sample & Dark Tar',
        xPercent: 23,
        yPercent: 74,
        kind: 'valve',
        grantsEvidenceId: 'ev_sample_vial',
        dialogue: [
          {
            id: 'hs-lv-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Wait—manual bypass wheel V-207 is cracked nearly half open, and its safety seal is snapped off!',
          },
          {
            id: 'hs-lv-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Plus there is a QA grab-sample crate sitting right beneath the drip tray.',
          },
          {
            id: 'hs-lv-2',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            sfx: 'chime',
            text: 'Ooh! Sealed Lab Sample Vial #204-B!',
          },
          {
            id: 'hs-lv-2-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Something looks weird about that label though—we should definitely rotate and inspect this vial up close in the Forensic Lab!',
          },
        ],
      },
      {
        id: 'hs_rupture_disc',
        label: 'Rupture Disc Flange RD-204',
        sublabel: 'Relief Header & Residue Crust',
        xPercent: 58,
        yPercent: 55,
        kind: 'equipment',
        dialogue: [
          {
            id: 'hs-rd-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Hold on... Why is the relief flange leading to the quench scrubber completely intact while the reactor shell itself blew open?!',
          },
          {
            id: 'hs-rd-2',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Whoa!',
          },
          {
            id: 'hs-rd-2-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: "That rupture disc is supposed to be the tank's emergency fuse—a thin metal membrane calibrated to burst below 185 psi so pressure vents safely instead of ripping the kettle apart!",
          },
          {
            id: 'hs-rd-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'For the shell to blow before the disc did, either the disc rating was way too high or someone left a spectacle blind—a solid steel shutoff plate—bolted right across the pipe!',
          },
          {
            id: 'hs-rd-3-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Let us check the Control Room maintenance logs!',
          },
        ],
      },
      {
        id: 'hs_blast_wall_plaque',
        label: 'ASME Vessel Stamp & Blast Wall',
        sublabel: 'Pressure Rating & Runaway Heat',
        xPercent: 42,
        yPercent: 60,
        kind: 'equipment',
        dialogue: [
          {
            id: 'hs-asme-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Stamped right on the vessel plate: max safe pressure 185 psi at 200 °C.',
          },
          {
            id: 'hs-asme-1-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Once a chemical runaway gets going, heat generation doubles every ten degrees—way faster than the cooling jacket can pull it out.',
          },
          {
            id: 'hs-asme-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Yep—classic thermal point-of-no-return!',
          },
          {
            id: 'hs-asme-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Once reaction heat outruns the cooling jacket, steel walls only buy you seconds unless your relief header vents cleanly.',
          },
        ],
      },
      {
        id: 'hs_scrubber_tower',
        label: 'Caustic Quench Scrubber C-301',
        sublabel: 'Emergency Vent Neutralizer',
        xPercent: 92,
        yPercent: 55,
        kind: 'equipment',
        dialogue: [
          {
            id: 'hs-sc-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Emergency HCl vapor is supposed to route straight into Scrubber C-301—15% sodium hydroxide turns choking acid gas cleanly into harmless salt water: HCl + NaOH → NaCl + H₂O.',
          },
          {
            id: 'hs-sc-2',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'And look at the scrubber inlet gauge—bone dry, zero temperature rise.',
          },
          {
            id: 'hs-sc-2-b',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'A million-dollar neutralization tower standing right here, and the vent header never even sent it a single puff of gas.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'talk_maya_smell',
        label: 'Why does the bay smell like acid?',
        npcId: 'maya',
        subtleClueSummary: 'HCl gas hints at water contamination or stray FeCl₃ catalyst.',
        dialogue: [
          {
            id: 'tm-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Pure Benzyl Chloride is relatively calm when it is bone-dry and stabilized with BHT.',
          },
          {
            id: 'tm-1-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'That sharp acid burn in the air means HCl gas was tearing loose inside the kettle.',
          },
          {
            id: 'tm-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Two culprits release HCl like that: cooling water leaking into the batch, or stray iron catalyst triggering a runaway reaction.)',
          },
          {
            id: 'tm-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Better check the QA Lab GC-MS data!)',
          },
        ],
      },
      {
        id: 'talk_maya_strategy',
        label: 'Where should we look next?',
        npcId: 'maya',
        subtleClueSummary: 'Check Reactor Bay, Control Room B, and the QA Lab.',
        dialogue: [
          {
            id: 'tm-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Sterling boasted about three things: cooling, feedstock, and relief hardware.',
          },
          {
            id: 'tm-3-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Let us check the floor here, head to Control Room B to meet the night-shift operator, and swing by the QA Lab.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c1_pres_maya_floor',
        acceptedEvidenceIds: ['ev_pid_blueprint', 'ev_sample_vial'],
        dialogue: [
          {
            id: 'c1-pr-maya-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Good thinking, Alex—we should turn that over closely and compare it against the lab numbers.',
          },
          {
            id: 'c1-pr-maya-2',
            speakerId: 'maya',
            mood: 'neutral',
            style: 'speech',
            text: 'Once we inspect it closely, head over to Control Room B or the QA Lab to press the staff.',
          },
        ],
      },
      {
        id: 'c1_pres_maya_memo',
        acceptedEvidenceIds: ['ev_q4_bonus_memo', 'ev_safety_report'],
        dialogue: [
          {
            id: 'c1-pr-maya-3',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Whoa—hold onto that paperwork! Sterling is going to hate seeing that entered on the record.',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c1-pr-maya-fb-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Let us keep that handy in our folder. One of the plant staff might react if you show it to them.',
      },
    ],
  },
  {
    id: 'control_room',
    name: 'Control Room B',
    shortName: 'Control Room B',
    subtitle: 'DCS Consoles · Strip-Chart Historian & Shift Desk',
    backdropImage: ASSETS.controlRoomBg,
    objectPosition: 'center center',
    presentNpcId: 'vance',
    entryDialogue: [
      {
        id: 'cr-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'Unit 204 — Process Control Room B',
      },
      {
        id: 'cr-ent-1b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Whoa, look at all those flashing amber lights—and three half-empty coffee mugs on the desk. Somebody has been awake all night.',
      },
      {
        id: 'cr-ent-1c',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Night-shift board operator should still be in here waiting for our clearance review. Excuse me—',
      },
      {
        id: 'cr-ent-2',
        speakerId: 'vance',
        speakerNameOverride: '???',
        mood: 'sweating',
        style: 'speech',
        shake: 'light',
        text: 'Whoa—CSB badges! Hang on, let me set this coffee down before I spill it on the console...',
      },
      {
        id: 'cr-ent-2-b',
        speakerId: 'vance',
        speakerNameOverride: '???',
        mood: 'sweating',
        style: 'speech',
        text: 'You must be the safety investigators.',
      },
      {
        id: 'cr-ent-3',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'Alex Chen, Chemical Safety Board, and this is Maya Patel. You were on duty when Reactor R-204 blew?',
      },
      {
        id: 'cr-ent-4',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        introducesCharacterId: 'vance',
        text: 'Yeah... Marcus.',
      },
      {
        id: 'cr-ent-4-b',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'Marcus Vance. Twelve years running this Unit 204 board on the night shift, never had a single incident until 2:14 AM.',
      },
      {
        id: 'cr-ent-5',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'What were you doing right before the blast, Mr. Vance?',
      },
      {
        id: 'cr-ent-6',
        speakerId: 'vance',
        mood: 'neutral',
        style: 'speech',
        text: 'Sitting right in this chair watching the monitors!',
      },
      {
        id: 'cr-ent-6-b',
        speakerId: 'vance',
        mood: 'neutral',
        style: 'speech',
        text: 'Cooling stayed green, the batch was steady, and then—boom—pressure spiked out of nowhere before anyone could blink.',
      },
      {
        id: 'cr-ent-7',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'thought',
        text: '(He looks awfully jumpy for someone whose monitors stayed green all night. Let us check the logs on his desk.)',
      },
    ],
    hotspots: [
      {
        id: 'hs_dcs_terminal',
        label: 'DCS Sensor & Strip-Chart Printer',
        sublabel: 'TIC-204 / PI-204 Logs',
        xPercent: 10,
        yPercent: 57,
        kind: 'log',
        grantsEvidenceId: 'ev_sensor_log',
        dialogue: [
          {
            id: 'hs-dcs-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'The strip-chart roll for TIC-204 and PI-204 is still in the output tray—with the Unit 204 Equipment Maintenance Ledger clipped right underneath.',
          },
          {
            id: 'hs-dcs-2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Careful with that roll—the thermal ribbon smudged near 02:00 AM, so half the bottom printout is barely legible.',
          },
          {
            id: 'hs-dcs-3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'thought',
            sfx: 'chime',
            text: '(Smudged right near 02:00 AM... we should inspect this strip-chart and ledger closely in the Forensic Lab.)',
          },
        ],
      },
      {
        id: 'hs_spill_binder',
        label: 'Safety & Spill Binder',
        sublabel: 'QA & Regulatory Folder',
        xPercent: 51,
        yPercent: 74,
        kind: 'log',
        grantsEvidenceId: 'ev_safety_report',
        dialogue: [
          {
            id: 'hs-sp-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: 'Here is Halcyon\'s Chemical Spill & Batch Purity Report—signed by a "Dr. E. Rostova."',
          },
          {
            id: 'hs-sp-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Dr. E. Rostova... that signature is on the batch purity certification too. Let us examine this report closely in the Lab.)',
          },
        ],
      },
      {
        id: 'hs_alarm_annunciator',
        label: 'DCS Alarm Annunciator Panel',
        sublabel: 'ISA-18.2 & Safety Interlocks',
        xPercent: 27,
        yPercent: 40,
        kind: 'instrument',
        dialogue: [
          {
            id: 'hs-alm-1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Look at this annunciator rack—the high-temperature trip is wired straight through the basic DCS console instead of an independent SIL-2 Safety Instrumented System under IEC 61511.',
          },
          {
            id: 'hs-alm-2',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'Wait—ISA-18.2 alarm standards exist specifically to stop "nuisance shelving"!',
          },
          {
            id: 'hs-alm-2-b',
            speakerId: 'maya',
            mood: 'shocked',
            style: 'speech',
            text: 'If a single manual override can silence a runaway high-temp alarm, the safety layer is practically decorative.',
          },
        ],
      },
      {
        id: 'hs_moc_board',
        label: 'Management of Change (MOC) Board',
        sublabel: 'OSHA 1910.119 Compliance',
        xPercent: 86,
        yPercent: 51,
        kind: 'log',
        dialogue: [
          {
            id: 'hs-moc-1',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Huh—zero Management of Change forms posted here for December.',
          },
          {
            id: 'hs-moc-1-b',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Under OSHA 29 CFR 1910.119 Process Safety Management, you cannot swap a relief disc rating or skip a vessel washout without formal engineering sign-off.',
          },
          {
            id: 'hs-moc-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Exactly.',
          },
          {
            id: 'hs-moc-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: '"Not replacement-in-kind" changes demand a fresh hazard review—any off-spec part installed without an MOC packet is an instant red flag for the Board.',
          },
        ],
      },
    ],
    talkTopics: [
      {
        id: 'talk_vance_shift',
        label: 'Midnight Shift Timeline',
        npcId: 'vance',
        subtleClueSummary: 'Vance mentions rattling cooling pipes around 01:55 AM.',
        dialogue: [
          {
            id: 'tv-1',
            speakerId: 'vance',
            mood: 'neutral',
            style: 'speech',
            text: 'We finished charging R-204 at 01:15 AM.',
          },
          {
            id: 'tv-1-b',
            speakerId: 'vance',
            mood: 'neutral',
            style: 'speech',
            text: 'Around 01:55 AM, the cooling jacket pipes started banging—classic water hammer, where trapped pockets make chilled water slam against the elbows like a sledgehammer.',
          },
          {
            id: 'tv-2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'I did not touch the automatic controls, though! Everything stayed on Auto right up until 02:14 AM.',
          },
          {
            id: 'tv-2-b',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Look—I have twelve years and a mortgage riding on this badge. Do not let upstairs hang this whole blowout on the night-shift guy.',
          },
          {
            id: 'tv-2b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(He sounds genuinely terrified of being made Halcyon\'s scapegoat... yet his hand jumped the second we asked about the automatic controls.)',
          },
        ],
      },
      {
        id: 'talk_vance_bypass',
        label: 'Cooling Loop Controls',
        npcId: 'vance',
        subtleClueSummary: 'Vance blames maintenance for V-207 and points toward QA.',
        dialogue: [
          {
            id: 'tv-4',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Manual bypass valve V-207 downstairs is missing its safety seal. Any idea why?',
          },
          {
            id: 'tv-5',
            speakerId: 'vance',
            mood: 'shocked',
            style: 'speech',
            text: 'Wh-what?! Maintenance must have left it loose last week!',
          },
          {
            id: 'tv-5-b',
            speakerId: 'vance',
            mood: 'shocked',
            style: 'speech',
            text: 'My board showed cooling was fine—if something blew up, go talk to QA about what they put in the tank!',
          },
          {
            id: 'tv-5-c',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'Nine years on night shift, and management still sends you out to take the heat first, huh?',
          },
          {
            id: 'tv-5-d',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'You have no idea. Whenever Unit 204 rattles at two in the morning, nobody upstairs answers the phone—until something breaks.',
          },
        ],
      },
      {
        id: 'talk_vance_printer',
        label: 'DCS Strip-Chart Printer',
        npcId: 'vance',
        subtleClueSummary: 'Vance brushes off the strip-chart printout gap.',
        dialogue: [
          {
            id: 'tv-6',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'That strip-chart printout sitting in your printer tray goes completely blank between 01:58 AM and 02:12 AM, Mr. Vance.',
          },
          {
            id: 'tv-7',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Old thermal printers hiccup all the time! Nothing weird happened—just paper feed jitter.',
          },
          {
            id: 'tv-7-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Fourteen straight minutes of jitter right before a pressure rupture is a mighty unlucky coincidence, Mr. Vance.',
          },
          {
            id: 'tv-7-c',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'I am telling you, I kept my eyes on the board! Just let me get through this hearing with my job intact.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c1_pres_vance_proof',
        acceptedEvidenceIds: ['ev_sample_vial', 'ev_sensor_log'],
        dialogue: [
          {
            id: 'c1-pr-vance-1',
            speakerId: 'vance',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'W-wait—where did you pull that?! My console never showed a normal cooling recovery after 01:55 AM!',
          },
          {
            id: 'c1-pr-vance-2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Look, I did what I could to quiet the pipes! Check the lab files if you want the real mess!',
          },
          {
            id: 'c1-pr-vance-3',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(He flinched the instant he saw physical proof from Unit 204. I logged that slip in his profile.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c1-pr-vance-fb-1',
        speakerId: 'vance',
        mood: 'neutral',
        style: 'speech',
        text: 'That is outside my console desk, Investigator. Ask QA or check the reactor deck instead.',
      },
    ],
  },
  {
    id: 'qa_lab',
    name: 'Analytical QA Lab',
    shortName: 'QA Lab',
    subtitle: 'GC-MS Bench · Chromatogram Terminal & MSDS Library',
    backdropImage: ASSETS.qaLabBg,
    objectPosition: 'center center',
    presentNpcId: 'rostova',
    entryDialogue: [
      {
        id: 'qa-ent-1',
        speakerId: 'narrator',
        style: 'timestamp',
        text: 'Unit 204 — Analytical Quality Assurance Lab',
      },
      {
        id: 'qa-ent-1b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Whoa, this lab is spotless! Hey Alex, look—there is a document folder sitting right out on the bench, let me grab a quick look—',
      },
      {
        id: 'qa-ent-2',
        speakerId: 'rostova',
        speakerNameOverride: '???',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Stop! Don\'t touch that!',
      },
      {
        id: 'qa-ent-2b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'light',
        text: 'Eek—! S-sorry!',
      },
      {
        id: 'qa-ent-2b-b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'speech',
        text: 'I did not touch it, I swear!',
      },
      {
        id: 'qa-ent-3',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: "Easy there. Alex Chen, Chemical Safety Board—we have clearance to review Unit 204's lab records.",
      },
      {
        id: 'qa-ent-3-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'And who are you?',
      },
      {
        id: 'qa-ent-4',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        introducesCharacterId: 'rostova',
        text: 'Dr. Elena Rostova.',
      },
      {
        id: 'qa-ent-4-b',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: 'Director of Process Engineering and Quality Assurance at Halcyon—and I do not appreciate visitors reaching for controlled lab documents unannounced.',
      },
      {
        id: 'qa-ent-5',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'thought',
        text: '(Whoa... "Dr. E. Rostova"!)',
      },
      {
        id: 'qa-ent-5-b',
        speakerId: 'maya',
        mood: 'shocked',
        style: 'thought',
        text: "(She is the one whose signature is on Unit 204's QA records!)",
      },
      {
        id: 'qa-ent-6',
        speakerId: 'rostova',
        mood: 'neutral',
        style: 'speech',
        text: 'Mr. Sterling has already briefed legal. Collect the lab files your warrant covers—and keep questions brief.',
      },
      {
        id: 'qa-ent-6-b',
        speakerId: 'rostova',
        mood: 'neutral',
        style: 'speech',
        text: 'I have a plant to stabilize.',
      },
    ],
    hotspots: [
      {
        id: 'hs_gcms_bench',
        label: 'GC-MS Instrument & MSDS Terminal',
        sublabel: 'Sample #204-B Queued',
        xPercent: 16,
        yPercent: 61,
        kind: 'instrument',
        grantsEvidenceId: 'ev_gcms_report',
        dialogue: [
          {
            id: 'hs-gc-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            text: 'Sample #204-B is already loaded in the GC-MS autosampler, and the unit MSDS binder is right next to the terminal.',
          },
          {
            id: 'hs-gc-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'thought',
            text: '(Sample #204-B is already queued—we can run the chromatogram and cross-check the MSDS in the Forensic Lab.)',
          },
        ],
      },
      {
        id: 'hs_reagent_cabinet',
        label: 'BHT Stabilizer & NFPA 704 Cabinet',
        sublabel: 'Inhibitor Chemistry & Hazards',
        xPercent: 26,
        yPercent: 39,
        kind: 'equipment',
        dialogue: [
          {
            id: 'hs-bht-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Fresh drum of BHT stabilizer—butylated hydroxytoluene!',
          },
          {
            id: 'hs-bht-1-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'It stops chain reactions before they can spiral out of control inside reactive chlorinated chemicals.',
          },
          {
            id: 'hs-bht-2',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'And look at the NFPA 704 hazard diamond on the door: water-reactive symbol right in the white quadrant.',
          },
          {
            id: 'hs-bht-2-b',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            text: 'Let moisture or stray iron salts sneak past depleted stabilizer, and Benzyl Chloride turns violent.',
          },
        ],
      },
      {
        id: 'hs_fume_hood',
        label: 'Fume Hood & ASTM Method Logbook',
        sublabel: 'GC-MS Isotopes & Moisture Limits',
        xPercent: 45,
        yPercent: 47,
        kind: 'instrument',
        dialogue: [
          {
            id: 'hs-fh-1',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Ooh, Halcyon follows the ASTM E203 Karl Fischer moisture test here—water in dry benzyl feedstocks has to stay under 100 ppm or it starts churning out corrosive HCl gas on contact.',
          },
          {
            id: 'hs-fh-2',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'And on the GC-MS spectrum, chlorinated compounds practically sign their own name: natural ³⁵Cl and ³⁷Cl isotopes create a telltale 3:1 twin-peak doublet spaced two mass units apart.',
          },
        ],
      },
      ...(CASE_01_FEATURES.enableResidueScan
        ? [
            {
              id: 'hs_residue_console',
              label: 'FTIR / EDX Residue Scan Console',
              sublabel: 'Elemental Surface Plate',
              xPercent: 87,
              yPercent: 56,
              kind: 'instrument' as const,
              grantsEvidenceId: 'ev_residue_scan',
              dialogue: [
                {
                  id: 'hs-rs-1',
                  speakerId: 'alex' as const,
                  mood: 'thinking' as const,
                  style: 'speech' as const,
                  sfx: 'chime' as const,
                  text: 'An FTIR / EDX surface scan plate of the crust scraped from Reactor R-204.',
                },
                {
                  id: 'hs-rs-2',
                  speakerId: 'rostova' as const,
                  mood: 'neutral' as const,
                  style: 'speech' as const,
                  text: 'Routine post-incident residue check. Take it if your warrant requires.',
                },
              ],
            },
          ]
        : []),
    ],
    talkTopics: [
      {
        id: 'talk_rostova_bonus',
        label: 'What Are You Doing?',
        npcId: 'rostova',
        grantsEvidenceId: 'ev_q4_bonus_memo',
        subtleClueSummary: 'Dr. Rostova tried to conceal a Q4 bonus memo on her desk until Alex cited the CSB warrant.',
        dialogue: [
          {
            id: 'tr-b1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'You snapped that folder shut pretty fast when we walked in, Dr. Rostova. Another batch report?',
          },
          {
            id: 'tr-b2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Hardly. Private executive HR correspondence—nothing to do with your reactor inspection, Investigator.',
          },
          {
            id: 'tr-b3',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'The header still visible on your bench reads "Unit 204 Zero-Downtime Incentive."',
          },
          {
            id: 'tr-b3-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Our CSB administrative warrant covers all operational and uptime incentive records tied to Unit 204. We will need a copy.',
          },
          {
            id: 'tr-b4',
            speakerId: 'rostova',
            mood: 'neutral',
            style: 'speech',
            sfx: 'chime',
            text: 'Tch... standard corporate policy—a $180,000 Q4 payout contingent on zero unscheduled shutdowns through December 31.',
          },
          {
            id: 'tr-b4-b',
            speakerId: 'rostova',
            mood: 'neutral',
            style: 'speech',
            text: 'Take your copy, Investigator, and refrain from baseless insinuations.',
          },
          {
            id: 'tr-b5',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(A $180,000 bonus riding on zero unplanned shutdowns through December 31—and she tried to hide it the second we walked in.)',
          },
        ],
      },
      {
        id: 'talk_rostova_purity',
        label: 'Batch #204-B Sign-Off',
        npcId: 'rostova',
        subtleClueSummary: 'Dr. Rostova declines to discuss details outside the hearing.',
        dialogue: [
          {
            id: 'tr-1',
            speakerId: 'alex',
            mood: 'neutral',
            style: 'speech',
            text: 'Dr. Rostova, you signed off on Batch #204-B before startup. Any issues with the feedstock or kettle prep?',
          },
          {
            id: 'tr-2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'My signature is on the certification, Investigator.',
          },
          {
            id: 'tr-2-b',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Twelve years of pristine batch yields do not vanish because a night operator panicked.',
          },
          {
            id: 'tr-2-c',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'I do not debate reaction kinetics in hallways—if the Board has questions, put them on the record.',
          },
          {
            id: 'tr-2b',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'thought',
            text: '(Brrr... she dismissed Marcus Vance in half a breath without even blinking.)',
          },
        ],
      },
      {
        id: 'talk_rostova_relief',
        label: 'Unit 204 Oversight',
        npcId: 'rostova',
        subtleClueSummary: 'Dr. Rostova keeps her answers clipped and guarded.',
        dialogue: [
          {
            id: 'tr-3',
            speakerId: 'maya',
            mood: 'thinking',
            style: 'speech',
            text: 'As Engineering Director, you also sign off on Unit 204 maintenance and regulatory filings, right?',
          },
          {
            id: 'tr-4',
            speakerId: 'rostova',
            mood: 'neutral',
            style: 'speech',
            text: 'Everything under my division follows written protocol. Anything further goes through Mr. Sterling.',
          },
          {
            id: 'tr-4-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Written protocol is easy to recite in a clean lab, Doctor. Tonight we check whether the reactor steel agrees.',
          },
          {
            id: 'tr-4-c',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'How quaint. Field inspectors always mistake dramatic phrasing for actual chemical engineering.',
          },
        ],
      },
    ],
    presentReactions: [
      {
        id: 'c1_pres_rostova_lab',
        acceptedEvidenceIds: ['ev_gcms_report', 'ev_sample_vial', 'ev_q4_bonus_memo'],
        dialogue: [
          {
            id: 'c1-pr-rost-1',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Waving lab paperwork in my doorway will not rattle me, Investigator.',
          },
          {
            id: 'c1-pr-rost-2',
            speakerId: 'rostova',
            mood: 'neutral',
            style: 'speech',
            text: 'Save your arguments for Chair Morales and Mr. Sterling.',
          },
          {
            id: 'c1-pr-rost-3',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'thought',
            text: '(She did not even blink... We are going to need airtight lab numbers to crack that composure.)',
          },
        ],
      },
    ],
    defaultPresentFallback: [
      {
        id: 'c1-pr-rost-fb-1',
        speakerId: 'rostova',
        mood: 'neutral',
        style: 'speech',
        text: 'I do not comment on floor records outside a formal hearing. Take it up with Mr. Sterling.',
      },
    ],
  },
];

export const HEARING_LOBBY_DIALOGUE: DialogueLine[] = [
  {
    id: 'lob-0a',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'December 18, 2023 · 09:40 AM\nChemical Safety Board — Courthouse Lobby',
  },
  {
    id: 'lob-0b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Deep breath, Alex!',
  },
  {
    id: 'lob-0b-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'First hearing as lead investigator, twelve-and-oh rival waiting inside... and every single sensor strip, chromatogram peak, and valve tag is ready in our binder.',
  },
  {
    id: 'lob-0c',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'My pulse is loud enough to wake the bailiff, Maya—but the chemistry does not lie.',
  },
  {
    id: 'lob-0c-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: "Let us step inside the Hearing Room and put Halcyon's story under oath.",
  },
  {
    id: 'lob-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'December 18, 2023 · 09:45 AM\nCSB Safety Hearing Room',
  },
  {
    id: 'lob-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'Order! This CSB Safety Hearing regarding the Halcyon Unit 204 thermal runaway is now in session.',
  },
  {
    id: 'lob-3',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Madam Chair, Halcyon Specialty Chemicals waives delay.',
  },
  {
    id: 'lob-3-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Our operators and management followed every procedure—this rupture was an unpredictable raw-material anomaly.',
  },
  {
    id: 'lob-3-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'I trust our rookie lead investigator will keep this brief.',
  },
  {
    id: 'lob-4',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Then prepare for a long morning, Mr. Sterling!',
  },
  {
    id: 'lob-4-b',
    speakerId: 'alex',
    mood: 'shocked',
    style: 'speech',
    text: 'The Safety Board investigative team strongly disagrees, Madam Chair—the sensors, the chemistry, and the piping tell a very different story!',
  },
  {
    id: 'lob-4-c',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Bold words from a freshly minted P.E. badge. Let us see if your math survives cross-examination.',
  },
  {
    id: 'lob-4-d',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Do not worry, Mr. Sterling—we brought enough lab data to keep you busy all afternoon!',
  },
  {
    id: 'lob-5',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Counsel will keep personal remarks off the record. Call the first witness—Shift Operator Marcus Vance—to the stand to testify.',
  },
];

export const CROSS_EXAMINATIONS: CrossExaminationChallenge[] = [
  // =========================================================================
  // PART I — MARCUS VANCE (2 Testimonies · 3 Interactive "Take That!" Proofs)
  // =========================================================================
  {
    id: 'hearing-1',
    hearingIndex: 0,
    title: 'Testimony 1 — "Cooling & Sensors Stayed Nominal"',
    transitionTag: 'TESTIMONY I · COOLING & SENSORS',
    transitionTitle: 'Witness: Marcus Vance',
    witnessId: 'vance',
    witnessRole: 'Plant Shift Operator · Unit 204',
    introDialogue: [
      {
        id: 'h1-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Witness, please state your full name and occupation for the Chemical Safety Board record.',
      },
      {
        id: 'h1-in-1',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'Y-yes, Madam Chair! Marcus Vance—Senior Night-Shift Control Room Operator for Unit 204 at Halcyon Specialty Chemicals.',
      },
      {
        id: 'h1-in-1-b',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'Twelve years on the board, never had a single write-up before last night...',
      },
      {
        id: 'h1-in-2',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Relax, Mr. Vance. Simply testify to the Board about the cooling jacket loop and DCS instrumentation during your shift.',
      },
      {
        id: 'h1-in-3',
        speakerId: 'vance',
        mood: 'neutral',
        style: 'speech',
        text: 'Right! I monitored Batch Reactor R-204 from Control Room B all night.',
      },
      {
        id: 'h1-in-3-b',
        speakerId: 'vance',
        mood: 'neutral',
        style: 'speech',
        text: 'Here is exactly what happened on my watch.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'h1-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'He recited that whole shift timeline pretty smoothly... almost like Sterling rehearsed it with him on the ride over.',
      },
      {
        id: 'h1-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Smooth stories crack the moment you lean on the seams.',
      },
      {
        id: 'h1-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'His hands did not stop fidgeting once up there—something about how fast he brushed through that shift feels off.',
      },
    ],
    statements: [
      {
        id: 'h1-s1',
        text: 'We finished transferring Benzyl Chloride into Batch Reactor R-204 at 01:15 AM without a single pump hitch.',
        pressDialogue: [
          {
            id: 'h1-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Charge pump P-201 ran smoothly—I will give you that. What about after the batch started heating up?',
          },
          {
            id: 'h1-s1-p2',
            speakerId: 'vance',
            mood: 'confident',
            style: 'speech',
            text: 'The batch warmed steadily toward 110 °C, totally normal for reaction initiation. Nothing weird until near two in the morning.',
          },
        ],
      },
      {
        id: 'h1-s2',
        text: 'Around 01:55 AM, the cooling jacket pipes rattled a little, so I kept an eye on the DCS screens.',
        pressDialogue: [
          {
            id: 'h1-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Just "kept an eye on the screens," Mr. Vance?',
          },
          {
            id: 'h1-s2-p1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'You did not leave the desk or touch any manual controls when the pipes started hammering?',
          },
          {
            id: 'h1-s2-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'N-no way! Look, I stayed right at my monitors—why would I mess with manual overrides when the automatic loop was already running?',
          },
        ],
      },
      {
        id: 'h1-s3',
        text: 'As far as I could tell from my station, the batch ran smoothly right up until the sudden pressure burst at 02:14 AM.',
        pressDialogue: [
          {
            id: 'h1-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Ran smoothly? What about the fourteen-minute blank gap on your strip-chart printer right before the explosion?',
          },
          {
            id: 'h1-s3-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Well—the strip-chart printer had a tiny smudge around 02:00 AM, sure, but I am telling you, I kept my hands off the valve controls!',
          },
        ],
      },
      {
        id: 'h1-s4',
        text: 'I never entered any manual override on the DCS, and cooling jacket valve V-204B stayed fully open on Auto all night!',
        pressDialogue: [
          {
            id: 'h1-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are swearing under oath that you never entered a single manual valve command all shift, Mr. Vance?',
          },
          {
            id: 'h1-s4-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Gulp... y-yes! Stop trying to rattle me and show real proof if you have any!',
          },
        ],
      },
    ],
    targetStatementId: 'h1-s4',
    acceptedEvidenceIds: ['ev_sensor_log'],
    objectionSuccessDialogue: [
      {
        id: 'h1-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Your own Control Room DCS Sensor Log says you are lying, Mr. Vance! Zoom in on the fine-print footer at 01:58:12 AM!',
      },
      {
        id: 'h1-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: '"MANUAL OVERRIDE OVR-V204B ENGAGED — COOLING VALVE THROTTLED TO 12%"!',
      },
      {
        id: 'h1-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And right after that, TIC-204 went dark for 14 minutes while the reactor surged to 218.4 °C!',
      },
      {
        id: 'h1-ok-3',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'GAH!! You actually read the micro-footer?!',
      },
      {
        id: 'h1-ok-3-b',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        text: 'Okay—okay, I throttled the coolant because the pipes were hammering so loud, AND I cracked the manual bypass to relieve the rattle!',
      },
      {
        id: 'h1-ok-3-c',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Objection, Madam Chair! Momentarily easing water-hammer vibration is textbook field judgment—not reckless sabotage!',
      },
      {
        id: 'h1-ok-3-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Choking a runaway reactor down to 12% coolant while leaving the bypass cracked open is not "easing vibration," Mr. Sterling!',
      },
      {
        id: 'h1-ok-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—for the official Board record, identify the exact valve on Unit 204 that starved Reactor R-204 of cooling.',
      },
    ],
    followUpSteps: [
      {
        tool: 'pid',
        promptTitle: 'Pinpoint the Cooling Failure on the P&ID Blueprint',
        promptInstruction:
          'Select the responsible cooling valve on the Unit 204 P&ID Blueprint and present it to the Board.',
        acceptedIds: ['V-204B', 'V-207'],
        successMood: 'shocked',
        tauntLineId: 'h1-fu1-sterling',
        successDialogue: [
          {
            id: 'h1-fu1-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'Right here on the Unit 204 P&ID!',
          },
          {
            id: 'h1-fu1-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Throttling V-204B to 12% while leaving manual bypass V-207 cracked open dropped cooling jacket flow from 280 L/min down to 34 L/min!',
          },
          {
            id: 'h1-fu1-2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Ghhk—I only meant to quiet the pipe bang for five minutes!!',
          },
          {
            id: 'h1-fu1-sterling',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'Hold everything, Mr. Chen!',
          },
          {
            id: 'h1-fu1-sterling-b',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: 'Because your precious strip-chart went blank at 02:00 AM, you are merely guessing that throttled cooling caused the 02:14 AM blast!',
          },
          {
            id: 'h1-fu1-4',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Far more plausible is a sudden hydraulic line surge from the main feed charge pump slamming pressure into the kettle at 02:00 AM!',
          },
          {
            id: 'h1-fu1-5',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            text: 'Investigator Chen—can you disprove Counsel\'s 02:00 AM feed-pump surge claim for the official record?',
          },
        ],
        wrongFeedback:
          'Overruled! That component does not explain how Reactor R-204 lost cooling flow. Penalty to the investigative team.',
      },
      {
        tool: 'pid',
        promptTitle: 'Disprove Sterling\'s 02:00 AM Feed-Pump Surge Theory',
        promptInstruction:
          'Select the feed equipment on the Unit 204 P&ID Blueprint whose telemetry proves it was NOT surging at 02:00 AM.',
        acceptedIds: ['P-201'],
        successMood: 'sweating',
        successDialogue: [
          {
            id: 'h1-fu2-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'LOOK AT FEED CHARGE PUMP P-201 ON THE P&ID!',
          },
          {
            id: 'h1-fu2-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Steady 142 L/min, normal amp draw, zero cavitation—and the entire transfer COMPLETED AT 01:15 AM, nearly an hour before the rupture!',
          },
          {
            id: 'h1-fu2-2',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Tch...! Very well—the feed pump was offline by 01:15 AM.',
          },
          {
            id: 'h1-fu2-2-b',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            text: 'Even so, you have only proven Mr. Vance damped a violent pipe hammer on his own initiative!',
          },
          {
            id: 'h1-fu2-3',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            sfx: 'gavel',
            text: 'That ends the speculation.',
          },
          {
            id: 'h1-fu2-3-b',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            grantsEvidenceId: 'ev_shift_radio_transcript',
            text: "Bailiff, pull Halcyon's automated Night-Shift Radio & Alarm Dispatch Log from the Board docket and enter it into evidence immediately so we can verify every alarm and shift call after 01:55 AM!",
          },
        ],
        wrongFeedback:
          'Overruled! That component does not refute Counsel\'s claim about Feed Charge Pump P-201 surging at 02:00 AM. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'int-1-2-a',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Nice—Chair Morales just pulled the automated dispatch transcript straight onto the record!',
      },
      {
        id: 'int-1-2-a-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Did you see Mr. Vance go pale the second she mentioned night-shift radio calls?',
      },
      {
        id: 'int-1-2-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Feed Pump P-201 is ruled out.',
      },
      {
        id: 'int-1-2-b-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'With the dispatch transcript now in the docket, Mr. Vance, testify directly regarding your console alarms and why you refused to trip Reactor R-204.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'h1-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. I see no contradiction between that statement and your exhibit.',
      },
      {
        id: 'h1-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Check Vance\'s claim about keeping the cooling controls untouched and automatic all night—our Control Room records tell a different story.',
      'Hint 2: On Statement 4 ("never entered any manual override"), Present the DCS Sensor Log to expose the 01:58 AM override footer.',
      'Hint 3: On the P&ID Blueprint follow-ups, pinpoint Cooling Valve V-204B or V-207 first, then select Feed Charge Pump P-201 to disprove Sterling\'s 02:00 AM surge theory!',
    ],
  },
  {
    id: 'hearing-2',
    hearingIndex: 1,
    title: 'Testimony 2 — "I Acted Alone — Nobody Pressured Me"',
    transitionTag: 'TESTIMONY II',
    transitionTitle: 'Witness: Marcus Vance',
    witnessId: 'vance',
    witnessRole: 'Plant Shift Operator · Unit 204',
    introDialogue: [
      {
        id: 'h2v-in-1',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'L-look, I admit I panicked earlier about the override code!',
      },
      {
        id: 'h2v-in-1-b',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'I throttled V-204B to quiet the pipe hammering and I tapped Silence on the 135 °C buzzer on my own because I did not want a trip write-up—leave management out of it!',
      },
      {
        id: 'h2v-in-2',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Whoa—he just confessed to silencing the 135 °C alarm the second Chair Morales entered the dispatch log, yet he is practically begging us to keep management out of it.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'h2v-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Did you hear how fast his voice jumped when he begged us to leave management out of it?',
      },
      {
        id: 'h2v-chat-1-b',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'That did not sound like guilt, Alex—that sounded like pure fear.',
      },
      {
        id: 'h2v-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Twelve clean years on that console, and suddenly he wants to take the entire fall alone?',
      },
      {
        id: 'h2v-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Someone has him cornered—let us see where his story bends.',
      },
    ],
    statements: [
      {
        id: 'h2v-s1',
        text: 'At 01:58 AM I eased off V-204B to quiet pipe hammer, then silenced the 135 °C buzzer to avoid a late-night trip on my record.',
        pressDialogue: [
          {
            id: 'h2v-s1-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Twelve years without a single write-up, and suddenly you risk blowing up a 4,200-liter chemical reactor over a minor trip memo?',
          },
          {
            id: 'h2v-s1-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Look, everyone gets rattled on the graveyard shift! I froze up—end of story!',
          },
        ],
      },
      {
        id: 'h2v-s2',
        text: 'Around 02:04 AM, when the kettle started groaning, I tried calling upstairs for advice and got nothing but dead air.',
        pressDialogue: [
          {
            id: 'h2v-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait—you tried calling upstairs at 02:04 AM, yet you expect us to believe nobody from management contacted YOU before 01:58 AM?!',
          },
          {
            id: 'h2v-s2-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'N-never! Dr. Rostova was asleep at home—nobody from management paged me or ordered me to keep R-204 running!',
          },
          {
            id: 'h2v-s2-p3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'Bingo! He just swore under oath that nobody from management ever paged or ordered him!',
          },
        ],
        unlocksStatementId: 'h2v-s4',
      },
      {
        id: 'h2v-s3',
        text: 'Even when things got warm, I figured the emergency rupture disc and scrubber tower would vent the kettle automatically if needed.',
        pressDialogue: [
          {
            id: 'h2v-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You really believed Rupture Disc RD-204 was set to pop at 165 psi and vent safely to Scrubber C-301?',
          },
          {
            id: 'h2v-s3-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Of course! That is what the ASME plate on the vessel says—I never touched the relief flange in my life!',
          },
        ],
      },
      {
        id: 'h2v-s4',
        unlockedByPressStatementId: 'h2v-s2',
        text: 'Dr. Rostova was asleep at home—nobody from management paged me or ordered me to keep R-204 running without a shutdown!',
        pressDialogue: [
          {
            id: 'h2v-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are swearing under oath that you acted completely on your own—zero contact from upstairs all shift?',
          },
          {
            id: 'h2v-s4-p2',
            speakerId: 'vance',
            mood: 'sweating',
            style: 'speech',
            text: 'Gulp... n-no! Stop bluffing and show me proof!',
          },
        ],
      },
    ],
    targetStatementId: 'h2v-s4',
    acceptedEvidenceIds: ['ev_shift_radio_transcript'],
    objectionSuccessDialogue: [
      {
        id: 'h2v-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Read line one of the Board\'s Night-Shift Radio & Alarm Dispatch Log—timestamped 01:56 AM, TWO MINUTES BEFORE YOUR OVERRIDE!',
      },
      {
        id: 'h2v-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Direct supervisor page from Dr. E. Rostova\'s QA extension: "DO NOT TRIP R-204 — FINISH LOT #88 SHIFT OR ANSWER TO EXEC BOARD — E.R."—followed at 01:59:40 AM by Console B silencing the 135 °C pre-alarm!',
      },
      {
        id: 'h2v-ok-3',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'AARGH!! Okay—OKAY!!',
      },
      {
        id: 'h2v-ok-3-b',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        text: 'She paged me at 01:56 AM and threatened my job if I tripped the batch!',
      },
      {
        id: 'h2v-ok-3-c',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        text: 'She swore the feedstock was rock-solid and told me not to let a routine 135 °C buzzer stop Lot #88!',
      },
      {
        id: 'h2v-ok-4',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'sterling',
        shake: 'heavy',
        flash: true,
        text: 'A routine production reminder is not reckless endangerment, Madam Chair!',
      },
      {
        id: 'h2v-ok-4-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: '135 °C is barely twenty-five degrees above normal initiation heat—hardly proof Dr. Rostova pushed the reactor to an explosive cliff!',
      },
      {
        id: 'h2v-ok-5',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—present the governing chemical safety standard proving how close 135 °C already stood to catastrophic runaway!',
      },
    ],
    followUpSteps: [
      {
        tool: 'msds',
        promptTitle: 'Prove the 135 °C Pre-Alarm Was Seconds From Runaway',
        promptInstruction:
          'Select the Material Safety Data Sheet in the MSDS Library that defines the feedstock\'s runaway-heat threshold and present it.',
        buttonLabel: 'Open MSDS Library',
        acceptedIds: ['msds_benzyl_chloride'],
        successMood: 'breakdown',
        successDialogue: [
          {
            id: 'h2v-fu1-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'READ BENZYL CHLORIDE MSDS SECTION 10, STERLING! Thermal breakdown and a violent runaway reaction begin at 145.0 °C!',
          },
          {
            id: 'h2v-fu1-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'With cooling choked to 12%, ordering Mr. Vance to hold off a trip and silence a 135 °C pre-alarm left Reactor R-204 barely TEN DEGREES away from a self-accelerating thermal cliff!',
          },
          {
            id: 'h2v-fu1-3',
            speakerId: 'vance',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            flash: true,
            text: 'TEN DEGREES FROM RUNAWAY?! She told me the batch was bone-dry and bulletproof!!',
          },
          {
            id: 'h2v-fu1-3-b',
            speakerId: 'vance',
            mood: 'breakdown',
            style: 'speech',
            text: 'Take my license if you have to, Madam Chair—just put Dr. Rostova on this stand!!',
          },
          {
            id: 'h2v-fu1-4',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Ghhk...!',
          },
          {
            id: 'h2v-fu1-4-b',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            text: 'Even if Mr. Vance blundered the cooling loop after a firm shift reminder, pure stabilized Benzyl Chloride does not violently detonate in sixteen minutes on its own!',
          },
          {
            id: 'h2v-fu1-4-c',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            text: 'Bring me hard analytical chemistry—or you have no case against Halcyon management!',
          },
        ],
        wrongFeedback:
          'Overruled! That MSDS record does not establish the primary feedstock\'s runaway-heat threshold. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'int1-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Shift Operator Marcus Vance is cited for unauthorized override of cooling control V-204B and silencing the 135 °C pre-alarm.',
      },
      {
        id: 'int1-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'However, the 01:56 AM dispatch page directly implicates senior leadership.',
      },
      {
        id: 'int1-1b',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'I... I own my mistake on that valve, Madam Chair.',
      },
      {
        id: 'int1-1b-b',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'I should have hit the trip anyway. Just—Investigator Chen... watch yourself with Dr. Rostova.',
      },
      {
        id: 'int1-1b-c',
        speakerId: 'vance',
        mood: 'sweating',
        style: 'speech',
        text: 'She signed off on every drop in that tank, and she does not blink when people get burned.',
      },
      {
        id: 'int1-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'We hear you, Mr. Vance.',
      },
      {
        id: 'int1-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: "Madam Chair—the investigative team formally requests to call Halcyon's Engineering & QA Director, Dr. Elena Rostova, to the witness stand!",
      },
      {
        id: 'int1-3',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'Hmph. Be careful what you ask for, Mr. Chen.',
      },
      {
        id: 'int1-3-b',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        text: 'I have no objection—let Dr. Rostova bury your amateur theory under hard analytical chemistry.',
      },
      {
        id: 'int1-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'Request granted. Bailiff, escort Mr. Vance out and summon Dr. Elena Rostova to the witness stand immediately!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'h2v-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That statement is not contradicted by your exhibit.',
      },
      {
        id: 'h2v-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Vance is dodging whether anyone from management contacted him—try pressing his testimony about trying to call upstairs.',
      'Hint 2: Press Statement 2 ("tried calling upstairs") to add Statement 4, then Present the Night-Shift Radio & Alarm Dispatch Log on Statement 4.',
      'Hint 3: For the MSDS follow-up, select Benzyl Chloride (C₇H₇Cl) in the MSDS Library to prove the runaway-heat threshold!',
    ],
  },
  // =========================================================================
  // PART II — DR. ELENA ROSTOVA (4 Testimonies · 6 Interactive "Take That!" Proofs)
  // =========================================================================
  {
    id: 'hearing-3',
    hearingIndex: 2,
    title: 'Testimony 3 — "Pure, Dry, Stabilized Feedstock"',
    transitionTag: '10:15 AM · RECESS CONCLUDED',
    transitionTitle: 'Testimony III — Witness: Dr. Elena Rostova',
    witnessId: 'rostova',
    witnessRole: 'Director of Process Engineering & QA · Halcyon Chemicals',
    introDialogue: [
      {
        id: 'h4r-in-0',
        speakerId: 'judge',
        mood: 'neutral',
        style: 'speech',
        sfx: 'gavel',
        text: 'Witness, please step forward and state your full name, credentials, and title for the Chemical Safety Board record.',
      },
      {
        id: 'h4r-in-1',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: 'Dr. Elena Rostova, Ph.D. in Chemical Engineering.',
      },
      {
        id: 'h4r-in-1-b',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: 'Director of Process Engineering and Quality Assurance at Halcyon Specialty Chemicals—and certifying officer for Unit 204.',
      },
      {
        id: 'h4r-in-2',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: 'An operator choked his own cooling loop and now tries to hide behind my routine production reminder?',
      },
      {
        id: 'h4r-in-2-b',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: "Very well—take down my testimony on Batch #204-B's feedstock chemistry.",
      },
    ],
    postTestimonyChat: [
      {
        id: 'h4r-chat-1',
        speakerId: 'maya',
        mood: 'sweating',
        style: 'speech',
        text: 'Yikes... she talks like she is grading our thesis with a red pen. Not a single nervous blink up there.',
      },
      {
        id: 'h4r-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'She is betting her credentials intimidate the Board.',
      },
      {
        id: 'h4r-chat-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Good thing chemistry does not care about titles—let us tear into her testimony.',
      },
    ],
    statements: [
      {
        id: 'h4r-s1',
        text: 'Reactor R-204 was prepared strictly according to Halcyon QA batch protocol prior to the midnight charge.',
        pressDialogue: [
          {
            id: 'h4r-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Prepared strictly to protocol? Did your QA team verify both reactor cleanliness and feedstock purity before charging?',
          },
          {
            id: 'h4r-s1-p2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Naturally. Every single chemical parameter was certified in-spec before Charge Pump P-201 even switched on.',
          },
        ],
      },
      {
        id: 'h4r-s2',
        text: 'We charged fresh Lot #88 Benzyl Chloride—bone-dry below 100 ppm water and protected with 0.50% BHT stabilizer.',
        pressDialogue: [
          {
            id: 'h4r-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You swear under oath that Sample #204-B shows dry, catalyst-free, fully stabilized Lot #88 feedstock?',
          },
          {
            id: 'h4r-s2-p2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Emphatically. No chromatogram, mass spectrum, or sample vial on Earth contradicts my batch purity certification!',
          },
          {
            id: 'h4r-s2-p3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Dr. Rostova holds a doctorate in organic synthesis, Mr. Chen. Unless you have analytical proof in hand, stop questioning her lab!',
          },
          {
            id: 'h4r-s2-p4',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'thought',
            text: '(Sterling is practically daring me to put Sample #204-B under the microscope. Good—let us answer with hard numbers.)',
          },
        ],
      },
      {
        id: 'h4r-s3',
        text: 'Therefore, any thermal excursion was triggered solely by operator incompetence—not our chemical preparation.',
        pressDialogue: [
          {
            id: 'h4r-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'And if we prove your feedstock was wet, turned to polymer sludge, and stripped of stabilizer?',
          },
          {
            id: 'h4r-s3-p2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Then please, Investigator—enlighten the Board with hard analytical data instead of guesswork.',
          },
        ],
      },
    ],
    targetStatementId: 'h4r-s2',
    acceptedEvidenceIds: [
      'ev_gcms_report',
      'ev_sample_vial',
      ...(CASE_01_FEATURES.enableResidueScan ? ['ev_residue_scan'] : []),
    ],
    acceptedPeakIds: ['peak_chlorinated_oligomer', 'peak_bht_stabilizer'],
    objectionSuccessDialogue: [
      {
        id: 'h4r-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'Your "bone-dry, fully stabilized Lot #88" is a complete chemical fiction, Dr. Rostova!',
      },
      {
        id: 'h4r-ok-1-b',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        text: 'Look at Sample Vial #204-B—pulled straight from the ruined reactor!',
      },
      {
        id: 'h4r-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Thick poly-benzyl polymer tar settled right at the bottom of Vial #204-B—fresh, stabilized feedstock never turns into solid sludge like that!',
      },
      {
        id: 'h4r-ok-2-c',
        speakerId: 'sterling',
        mood: 'confident',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Visual residue in a post-accident vial proves nothing, Mr. Chen—and paper safety sheets cannot tell us what reacted inside that liquid!',
      },
      {
        id: 'h4r-ok-3',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'N-nonsense!!',
      },
      {
        id: 'h4r-ok-3-b',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        text: 'Visual residue proves nothing—show me hard chemical proof of runaway polymer or stabilizer collapse inside Sample #204-B!',
      },
      {
        id: 'h4r-ok-4',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Both of them just challenged your lab findings in front of the whole Board, Alex—put your proof on the big screen!',
      },
      {
        id: 'h4r-ok-5',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen, the Board requires direct analytical corroboration.',
      },
      {
        id: 'h4r-ok-5-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Present the decisive chemical finding proving a runaway reaction or stabilizer collapse in Sample #204-B!',
      },
    ],
    followUpSteps: [
      {
        tool: 'gcms',
        promptTitle: 'Present the Decisive Runaway Peak on the GC-MS',
        promptInstruction:
          'Select the peak on the Sample #204-B chromatogram that proves a violent runaway reaction or stabilizer collapse and present it.',
        acceptedIds: ['peak_chlorinated_oligomer', 'peak_bht_stabilizer'],
        successMood: 'sweating',
        tauntLineId: 'h4r-fu1-sterling',
        successDialogue: [
          {
            id: 'h4r-fu1-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'LOOK AT THAT MASS SPECTRUM!',
          },
          {
            id: 'h4r-fu1-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'At 8.42 minutes sits a massive 14.80% wt Chlorinated Benzyl Polymer spike with the unmistakable m/z 125/127 chlorine twin peak—while your BHT stabilizer at 11.65 minutes collapsed to 0.02% wt!',
          },
          {
            id: 'h4r-fu1-2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Ghh... impressive instrumentation for a field inspector, I will grant you that. However—',
          },
          {
            id: 'h4r-fu1-sterling',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'You have cause and effect completely backward, Investigator Chen!',
          },
          {
            id: 'h4r-fu1-sterling-b',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: 'Cooking ANY batch of Benzyl Chloride at 218.4 °C after Vance killed cooling will naturally burn through BHT and turn it to tar!',
          },
          {
            id: 'h4r-fu1-4',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: "That proves NOTHING about the feedstock beforehand—Halcyon's Lot #88 certificate passed dry inspection at 68 ppm water and 0.50% BHT!",
          },
          {
            id: 'h4r-fu1-5',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            sfx: 'gavel',
            text: 'A receiving cover sheet is not a complete chain of custody, Mr. Sterling.',
          },
          {
            id: 'h4r-fu1-5-b',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            grantsEvidenceId: 'ev_lot88_manifest',
            text: 'The Board is subpoenaing the FULL Warehouse Feedstock Transfer Manifest—including all internal tank transfer footnotes—into the official record right now.',
          },
          {
            id: 'h4r-fu1-5-c',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            text: 'Dr. Rostova, testify to the exact feedstock transfer and kettle turnaround.',
          },
        ],
        wrongFeedback:
          'Overruled! That chromatogram signal does not prove a runaway reaction or BHT stabilizer failure. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'int-4-5-a',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Hah!',
      },
      {
        id: 'int-4-5-a-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Chair Morales just forced the entire transfer manifest onto the record—and did you catch Dr. Rostova\'s jaw tighten for half a second when she heard "internal tank transfer footnotes"?',
      },
      {
        id: 'int-4-5-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'She counted on the cover sheet hiding what happened inside the warehouse.',
      },
      {
        id: 'int-4-5-b-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Let us hear how she explains the real chain of custody under oath.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'h4r-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That exhibit does not contradict the statement you objected to.',
      },
      {
        id: 'h4r-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team.',
      },
    ],
    mayaHints: [
      'Hint 1: Focus on Statement 2 ("fresh Lot #88... bone-dry below 100 ppm water and 0.50% BHT").',
      'Hint 2: Present Sample #204-B GC-MS & MSDS Dossier (or Sample Vial #204-B) on Statement 2.',
      'Hint 3: For the Take That! proof, select the RT 8.42 min Chlorinated Benzyl Polymer or RT 11.65 min BHT peak in the GC-MS tool!',
    ],
  },
  {
    id: 'hearing-4',
    hearingIndex: 3,
    title: 'Testimony 4 — "Fresh Lot #88 & Spotless Kettle — Zero Catalyst"',
    transitionTag: 'TESTIMONY IV',
    transitionTitle: 'Witness: Dr. Elena Rostova',
    witnessId: 'rostova',
    witnessRole: 'Director of Process Engineering & QA · Halcyon Chemicals',
    introDialogue: [
      {
        id: 'h5r-in-1',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: 'Thermal exposure at 218.4 °C explains your polymer tar completely, Mr. Chen.',
      },
      {
        id: 'h5r-in-1-b',
        speakerId: 'rostova',
        mood: 'confident',
        style: 'speech',
        text: "Let me clarify both the feedstock chain of custody and the kettle preparation so we can stop wasting the Board's morning.",
      },
    ],
    postTestimonyChat: [
      {
        id: 'h5r-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Look how smoothly she is trying to glide past both the receiving paperwork and that earlier synthesis run—not even flinching.',
      },
      {
        id: 'h5r-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Too smooth.',
      },
      {
        id: 'h5r-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Whenever someone tries that hard to rush the Board past chain of custody, there is usually something ugly sitting right underneath.',
      },
    ],
    statements: [
      {
        id: 'h5r-s1',
        text: 'Once Vance starved the cooling loop, heat above 200 °C degraded our stabilizer and cooked polymer tar into the sample.',
        pressDialogue: [
          {
            id: 'h5r-s1-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Heat degrades BHT, Dr. Rostova—it does not conjure water out of thin air inside a sealed dry reactor!',
          },
          {
            id: 'h5r-s1-p2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'And there was no water in our reactor, Investigator. Look at the receiving certificate we just cited.',
          },
        ],
      },
      {
        id: 'h5r-s2',
        text: 'Receiving records confirm Lot #88 passed dry-feedstock inspection and was pumped into Unit 204 under nitrogen blanket.',
        pressDialogue: [
          {
            id: 'h5r-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Wait a minute—passing receiving inspection only matters if Lot #88 was actually what you pumped into Day Tank T-101!',
          },
          {
            id: 'h5r-s2-p1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Did you touch Reserve Tank B?',
          },
          {
            id: 'h5r-s2-p2',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            shake: 'light',
            text: 'Preposterous!',
          },
          {
            id: 'h5r-s2-p2-b',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Reserve Lot #84 was never touched—Sample Vial #204-B was sealed straight from fresh Lot #88, with zero water reaction inside R-204!',
          },
          {
            id: 'h5r-s2-p3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'Got her! She just swore on the record that Reserve Lot #84 was never touched and Sample Vial #204-B was pure Lot #88!',
          },
        ],
        unlocksStatementId: 'h5r-s4',
      },
      {
        id: 'h5r-s3',
        text: 'Unit 204 ran anhydrous Ferric Chloride earlier that week, but glass-lined R-204 posed zero catalytic risk to Batch #204-B.',
        pressDialogue: [
          {
            id: 'h5r-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Running Benzyl Chloride right after an anhydrous FeCl₃ synthesis requires a full eleven-hour caustic washout and iron-free swab test—are you swearing your crew ran that washout?',
          },
          {
            id: 'h5r-s3-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Of course I know our own turnaround procedure, Investigator!',
          },
          {
            id: 'h5r-s3-p2-b',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Do not lecture a Ph.D. on batch changeover—focus on your imaginary feedstock claim!',
          },
        ],
      },
      {
        id: 'h5r-s4',
        unlockedByPressStatementId: 'h5r-s2',
        text: 'Reserve Lot #84 was never touched—Sample Vial #204-B came straight from fresh Lot #88 with zero water reaction in R-204!',
        pressDialogue: [
          {
            id: 'h5r-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'You are swearing under oath that Reserve Tank B was never touched—not a single liter?',
          },
          {
            id: 'h5r-s4-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Hmph... stop lecturing and show the Board your exhibit!',
          },
        ],
      },
    ],
    targetStatementId: 'h5r-s4',
    acceptedEvidenceIds: ['ev_sample_vial', 'ev_lot88_manifest'],
    objectionSuccessDialogue: [
      {
        id: 'h5r-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'You charged 142-day-old EXPIRED LOT #84 into Reactor R-204—and tried to cover it up with a ballpoint pen!',
      },
      {
        id: 'h5r-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Read the Dec 17 Transfer Footnote on the subpoenaed Manifest: "Lot #88 Tank EMPTY — 4,200 L pumped from Reserve Tank B (Expired Lot #84)"!',
      },
      {
        id: 'h5r-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And Sample Vial #204-B\'s yellow tamper seal was sliced and overwritten from "#84" to "#88"!',
      },
      {
        id: 'h5r-ok-2-c',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Hold it, Madam Chair!',
      },
      {
        id: 'h5r-ok-2-c2',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Drawing from an auxiliary tank during a holiday shortage is an inventory workaround—not proof of bad chemistry!',
      },
      {
        id: 'h5r-ok-2-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'You do not slice a tamper seal with a razor blade for an innocent inventory workaround, Mr. Sterling!',
      },
      {
        id: 'h5r-ok-3',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'Tch—!! Fine!',
      },
      {
        id: 'h5r-ok-3-b',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        text: 'Lot #88 ran dry on the 17th so we drew from Reserve Tank B!',
      },
      {
        id: 'h5r-ok-3-c',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        text: 'A paper manifest and a sliced seal still cannot prove trace water actually reacted inside Reactor R-204!',
      },
      {
        id: 'h5r-ok-4',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—identify the exact water-breakdown byproduct detected in Sample #204-B when moisture reacted with Benzyl Chloride!',
      },
    ],
    followUpSteps: [
      {
        tool: 'gcms',
        promptTitle: 'Pinpoint the Water-Breakdown Byproduct on the GC-MS',
        promptInstruction:
          'Select the chromatogram peak produced when Benzyl Chloride reacts with water (releasing corrosive HCl gas) and present it.',
        acceptedIds: ['peak_benzyl_alcohol'],
        successMood: 'shocked',
        tauntLineId: 'h5r-fu1-sterling',
        successDialogue: [
          {
            id: 'h5r-fu1-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'RETENTION TIME 6.75 MINUTES — BENZYL ALCOHOL AT 2.88% WT!',
          },
          {
            id: 'h5r-fu1-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Nearly TWENTY TIMES the 0.15% specification ceiling, with diagnostic molecular ion m/z 108!',
          },
          {
            id: 'h5r-fu1-2',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Benzyl Chloride plus H₂O yields Benzyl Alcohol plus corrosive Hydrogen Chloride gas!',
          },
          {
            id: 'h5r-fu1-2-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: "That is why the whole reactor bay smelled like sharp HCl vapor—and why Lot #84's BHT stabilizer was already dead before midnight!",
          },
          {
            id: 'h5r-fu1-3',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'light',
            text: 'Ghhk...! Very well—Reserve Lot #84 had absorbed moisture and depleted stabilizer!',
          },
          {
            id: 'h5r-fu1-3-b',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Even so, Investigator Chen—water contamination alone is a slow secondary reaction!',
          },
          {
            id: 'h5r-fu1-3-c',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Without an active iron catalyst, Batch #204-B could NEVER have violently surged to 295 psi in sixteen minutes!',
          },
          {
            id: 'h5r-fu1-sterling',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'Precisely!',
          },
          {
            id: 'h5r-fu1-sterling-b',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: "Even if Unit 204's changeover after that earlier Ferric Chloride run was rushed, an emptied glass-lined kettle leaves at most microscopic trace dust—a few dozen parts per million of iron!",
          },
          {
            id: 'h5r-fu1-sterling-c',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: 'You cannot claim microscopic trace dust detonates a 4,200-liter industrial reactor!',
          },
          {
            id: 'h5r-fu1-5',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            sfx: 'gavel',
            text: 'Investigator Chen—present the safety documentation establishing the exact trace-iron catalyst threshold and turnaround washout requirement!',
          },
        ],
        wrongFeedback:
          'Overruled! That chromatogram peak is not the water-breakdown byproduct of Benzyl Chloride. Penalty to the investigative team.',
      },
      {
        tool: 'msds',
        promptTitle: 'Prove Trace Catalyst Carryover Triggers Runaway',
        promptInstruction:
          'Select the Material Safety Data Sheet in the MSDS Library specifying the parts-per-million catalyst threshold and mandatory caustic washout rule.',
        buttonLabel: 'Open MSDS Library',
        acceptedIds: ['msds_fecl3'],
        successMood: 'shocked',
        successDialogue: [
          {
            id: 'h5r-fu2-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'ANHYDROUS FERRIC CHLORIDE MSDS SECTION 10!',
          },
          {
            id: 'h5r-fu2-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Even FIFTY PARTS PER MILLION of trace FeCl₃ triggers a violent catalytic runaway in Benzyl Chloride—mandating an 11-hour caustic washout and iron-free swab!',
          },
          {
            id: 'h5r-fu2-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'Moisture-laden Lot #84 hit unwashed FeCl₃ heel inside R-204—turning a standard batch into a catalytic bomb!',
          },
          {
            id: 'h5r-fu2-3',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'Ngh...! Fine!',
          },
          {
            id: 'h5r-fu2-3-b',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'So we substituted Reserve Lot #84 and rushed the turnaround for December quotas!',
          },
          {
            id: 'h5r-fu2-3-c',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Even if the batch chemistry went sideways, my office handled the aftermath strictly by the book—transparent purity data and prompt federal reporting!',
          },
        ],
        wrongFeedback:
          'Overruled! That MSDS record does not specify the trace-catalyst threshold and mandatory caustic washout rule. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'int-5-6-a',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        sfx: 'gavel',
        text: 'Lot substitution, water contamination, and trace Ferric Chloride catalytic runaway are now conclusively on the record.',
      },
      {
        id: 'int-5-6-a-b',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        text: 'Dr. Rostova, you will now answer for your Batch #204-B purity certification and federal EPA incident report.',
      },
      {
        id: 'int-5-6-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Tch... Dr. Rostova, kindly tell me your post-incident filings are cleaner than your feedstock log.',
      },
      {
        id: 'int-5-6-c',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Even Sterling is starting to sweat, Alex! Now let us see how she tries to spin her post-incident paperwork.',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'h5r-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That statement does not conflict with your exhibit.',
      },
      {
        id: 'h5r-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Dr. Rostova is leaning heavily on clean receiving paperwork—press her claim about what actually went into the kettle.',
      'Hint 2: Press Statement 2 ("receiving records confirm") to unlock Statement 4, then Present Sample Vial #204-B or the Warehouse Feedstock Transfer Manifest.',
      'Hint 3: For the follow-ups, flag the RT 6.75 min Benzyl Alcohol peak on the GC-MS, then select Anhydrous Ferric Chloride (FeCl₃) in the MSDS Library!',
    ],
  },
  {
    id: 'hearing-5',
    hearingIndex: 4,
    title: 'Testimony 5 — "Post-Incident Reporting & Purity Filings Were Honest"',
    transitionTag: 'TESTIMONY V',
    transitionTitle: 'Witness: Dr. Elena Rostova',
    witnessId: 'rostova',
    witnessRole: 'Director of Process Engineering & QA · Halcyon Chemicals',
    introDialogue: [
      {
        id: 'h7r-in-1',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Madam Chair, aggressive production scheduling is an internal management matter—not criminal concealment!',
      },
      {
        id: 'h7r-in-1-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: "Dr. Rostova will now verify that Halcyon's official safety reports and EPA filings were completely transparent.",
      },
      {
        id: 'h7r-in-2',
        speakerId: 'rostova',
        mood: 'sweating',
        style: 'speech',
        text: 'Exactly. Once R-204 ruptured at 02:14 AM, my office hid nothing from federal regulators.',
      },
    ],
    postTestimonyChat: [
      {
        id: 'h7r-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Her polished lecture voice is gone, Alex—every answer just turned clipped and rushed, and Sterling looks like he is walking on eggshells beside her.',
      },
      {
        id: 'h7r-chat-2',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'She wants the Board to close the book on what happened after 02:14 AM as fast as possible.',
      },
      {
        id: 'h7r-chat-2-b',
        speakerId: 'alex',
        mood: 'thinking',
        style: 'speech',
        text: 'Something in how neatly she wrapped that up does not sit right.',
      },
    ],
    statements: [
      {
        id: 'h7r-s1',
        text: 'The moment Batch Reactor R-204 ruptured at 02:14 AM, my priority was protecting staff and complying with federal reporting law.',
        pressDialogue: [
          {
            id: 'h7r-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Protecting staff? While corrosive HCl gas poured off the rupture bay into the plant perimeter?',
          },
          {
            id: 'h7r-s1-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'We followed our emergency reporting sheet immediately—check the front stamp yourself!',
          },
        ],
      },
      {
        id: 'h7r-s2',
        text: 'My office transmitted the certified Batch #204-B purity table and EPA spill notice right at 02:20 AM—six minutes after the blast.',
        pressDialogue: [
          {
            id: 'h7r-s2-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Transmitted six minutes after the blast—with a clean purity table already signed and stamped?',
          },
          {
            id: 'h7r-s2-p1-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'That sounds awfully fast for an overnight rupture, Dr. Rostova.',
          },
          {
            id: 'h7r-s2-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'S-stop insinuating misconduct, Investigator!',
          },
          {
            id: 'h7r-s2-p2-b',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'My office follows strict emergency compliance—every figure and timestamp on that filing speaks for itself!',
          },
        ],
      },
      {
        id: 'h7r-s3',
        text: 'Any HCl odor detected near Gate 4 dissipated rapidly without violating federal emergency notice rules.',
        pressDialogue: [
          {
            id: 'h7r-s3-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'Maya and I smelled sharp HCl acid vapor outside Gate 4 four hours later at 06:12 AM!',
          },
          {
            id: 'h7r-s3-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Residual fumes in an open bay are not a reporting breach when notice was filed at 02:20 AM!',
          },
          {
            id: 'h7r-s3-p3',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Exactly! Anecdotal odors at dawn are not admissible evidence—stick to the stamped federal filing!',
          },
        ],
      },
      {
        id: 'h7r-s4',
        text: 'The 0.52% BHT purity figure and the 02:20 AM EPA filing timestamp on our Batch #204-B report are 100% genuine and unaltered!',
        pressDialogue: [
          {
            id: 'h7r-s4-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'That is your sworn testimony before the Chemical Safety Board?',
          },
          {
            id: 'h7r-s4-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Y-yes! Prove a single digit on that report was tampered with!',
          },
        ],
      },
    ],
    targetStatementId: 'h7r-s4',
    acceptedEvidenceIds: ['ev_safety_report'],
    objectionSuccessDialogue: [
      {
        id: 'h7r-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'BOTH SIDES OF YOUR OWN SAFETY & SPILL REPORT PROVE DELIBERATE FORGERY, DR. ROSTOVA!',
      },
      {
        id: 'h7r-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'On the front page, white correction fluid was painted over the original "0.02% wt BHT" to fake "0.52% wt"!',
      },
      {
        id: 'h7r-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'And on the reverse sits the real electronic fax transmission header: 05:19 AM—THREE HOURS LATE!',
      },
      {
        id: 'h7r-ok-3',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'NO!! How did you catch the reverse fax header?!',
      },
      {
        id: 'h7r-ok-4',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        cutInSpeaker: 'sterling',
        shake: 'heavy',
        flash: true,
        text: 'Hold on, Madam Chair!!',
      },
      {
        id: 'h7r-ok-4-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Even if the fax went out at 05:19 AM during an overnight crisis, a three-hour administrative filing delay is a minor paperwork fine—NOT an urgent federal safety violation!',
      },
      {
        id: 'h7r-ok-5',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Investigator Chen—present the governing emergency safety standard for the toxic decomposition vapor released by Reactor R-204!',
      },
    ],
    followUpSteps: [
      {
        tool: 'msds',
        promptTitle: 'Cite the Federal Emergency Reporting Rule for Runaway Vapor',
        promptInstruction:
          'Select the Material Safety Data Sheet for the corrosive decomposition gas released during the runaway to prove the mandatory federal reporting window.',
        buttonLabel: 'Open MSDS Library',
        acceptedIds: ['msds_hcl'],
        successMood: 'shocked',
        successDialogue: [
          {
            id: 'h7r-fu1-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'HYDROGEN CHLORIDE (HCl) MSDS SECTION 5!',
          },
          {
            id: 'h7r-fu1-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Off-site corrosive HCl gas release mandates IMMEDIATE EPA/EPCRA notification within FIFTEEN MINUTES—not three hours later after scrubbing your purity sheet!',
          },
          {
            id: 'h7r-fu1-2',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Ghhk...! Fifteen minutes under EPCRA...',
          },
          {
            id: 'h7r-fu1-3',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'Stop twisting paperwork into sabotage!!',
          },
          {
            id: 'h7r-fu1-3-b',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Even if the batch ran away and the fax went late, Reactor R-204 still had an emergency rupture disc!',
          },
          {
            id: 'h7r-fu1-3-c',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'If that graphite disc failed to burst and vent the HCl safely to Quench Scrubber C-301, blame the disc manufacturer—not me!',
          },
        ],
        wrongFeedback:
          'Overruled! That MSDS record does not cover the corrosive decomposition vapor and its mandatory federal emergency reporting window. Penalty to the investigative team.',
      },
    ],
    intermissionAfter: [
      {
        id: 'int-7-8-a',
        speakerId: 'judge',
        mood: 'shocked',
        style: 'speech',
        sfx: 'gavel',
        text: 'Falsified purity data and willful violation of the 15-minute HCl emergency notice mandate are entered on the record.',
      },
      {
        id: 'int-7-8-a-b',
        speakerId: 'sterling',
        mood: 'sweating',
        style: 'speech',
        text: 'Madam Chair, Halcyon still maintains the primary mechanical failure occurred in a third-party rupture disc—not management conduct!',
      },
      {
        id: 'int-7-8-b',
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: 'Every calm mask she walked in with is shattered, Alex—she is grabbing at anything left to blame. Stay sharp!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'h7r-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That exhibit does not contradict the statement you objected to.',
      },
      {
        id: 'h7r-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Look closely at Dr. Rostova\'s sworn claim that both the stabilizer figure and the EPA filing timestamp are completely unaltered.',
      'Hint 2: On Statement 4, Present the Chemical Spill & Batch Purity Report to expose the correction fluid on the front and the real fax header on the back.',
      'Hint 3: For the MSDS follow-up, select Hydrogen Chloride (HCl) in the MSDS Library to cite the mandatory federal emergency notice rule!',
    ],
  },
  {
    id: 'hearing-6',
    hearingIndex: 5,
    title: 'Testimony 6 — "Relief Hardware & My Intentions Were Clean"',
    transitionTag: '10:55 AM · TESTIMONY VI',
    transitionTitle: 'Witness: Dr. Elena Rostova',
    witnessId: 'rostova',
    witnessRole: 'Director of Process Engineering & QA · Halcyon Chemicals',
    introDialogue: [
      {
        id: 'h8r-in-0',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Dr. Rostova, you remain under oath.',
      },
      {
        id: 'h8r-in-0-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: "Give your testimony regarding Unit 204's emergency relief hardware and why Reactor R-204 failed to vent.",
      },
      {
        id: 'h8r-in-1',
        speakerId: 'rostova',
        mood: 'sweating',
        style: 'speech',
        text: 'Very well! Hear the truth about our relief assembly—and stop pretending a hardware defect was deliberate!',
      },
    ],
    postTestimonyChat: [
      {
        id: 'h8r-chat-1',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Her voice is finally cracking, Alex... she is snapping at everyone in the chamber like she has nowhere left to run.',
      },
      {
        id: 'h8r-chat-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'No more hiding behind credentials or counsel. Let us put her relief-hardware claims under oath and expose the truth.',
      },
    ],
    statements: [
      {
        id: 'h8r-s1',
        text: 'Reactor R-204 was protected by a properly rated 165 psi emergency rupture disc vented straight to Quench Scrubber C-301.',
        pressDialogue: [
          {
            id: 'h8r-s1-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'If RD-204 was properly rated below the 185 psi max safe pressure, why did standby Scrubber C-301 register 0.0 psi of relief flow while the steel kettle blew open at 295 psi?!',
          },
          {
            id: 'h8r-s1-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            shake: 'light',
            text: 'M-manufacturing defect in the graphite disc, obviously!',
          },
          {
            id: 'h8r-s1-p2-b',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'My office NEVER installed an over-rated disc or closed an isolation blind—and our OSHA Process Safety compliance is clean!',
          },
          {
            id: 'h8r-s1-p3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            sfx: 'chime',
            shout: 'TESTIMONY_UPDATED',
            text: 'Got her! She just swore on the record that RD-204 was never isolated or over-rated and her OSHA record is clean!',
          },
        ],
        unlocksStatementId: 'h8r-s3',
      },
      {
        id: 'h8r-s2',
        text: 'Quench Scrubber C-301 stood on standby all night, ready to neutralize any vapor vented through the relief header.',
        pressDialogue: [
          {
            id: 'h8r-s2-p1',
            speakerId: 'alex',
            mood: 'thinking',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'And yet Scrubber C-301 never saw a single psi of relief gas—which means nothing ever made it down that header from Reactor R-204!',
          },
          {
            id: 'h8r-s2-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Which only proves the graphite disc failed to burst on its own—ask the vendor, not me!',
          },
        ],
      },
      {
        id: 'h8r-s2b',
        text: 'Any failure of the vent line to relieve overpressure was a freak supplier defect completely outside my control.',
        pressDialogue: [
          {
            id: 'h8r-s2b-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'A freak supplier defect? You are claiming your office had zero hand in how Unit 204\'s relief assembly was configured?',
          },
          {
            id: 'h8r-s2b-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Hmph! Stop repeating speculation—prove that relief hardware was compromised!',
          },
          {
            id: 'h8r-s2b-p3',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Counsel is right to object, Madam Chair!',
          },
          {
            id: 'h8r-s2b-p3b',
            speakerId: 'sterling',
            mood: 'sweating',
            style: 'speech',
            text: 'Without a work order showing Halcyon touched that disc, this line of questioning is pure theater!',
          },
        ],
      },
      {
        id: 'h8r-s3',
        unlockedByPressStatementId: 'h8r-s1',
        text: 'Our OSHA Process Safety compliance is clean, and RD-204 was NEVER fitted with an over-rated disc or closed isolation blind!',
        pressDialogue: [
          {
            id: 'h8r-s3-p1',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            shout: 'HOLD_IT',
            sfx: 'shout_holdit',
            text: 'That is your final answer under oath, Dr. Rostova?',
          },
          {
            id: 'h8r-s3-p2',
            speakerId: 'rostova',
            mood: 'sweating',
            style: 'speech',
            text: 'Y-yes! Put up hard proof of a violation or step down!',
          },
        ],
      },
    ],
    targetStatementId: 'h8r-s3',
    acceptedEvidenceIds: ['ev_sensor_log', 'ev_safety_report'],
    objectionSuccessDialogue: [
      {
        id: 'h8r-ok-1',
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        shout: 'OBJECTION',
        sfx: 'shout_objection',
        shake: 'heavy',
        flash: true,
        text: 'IT IS OVER, DR. ROSTOVA! Flip the DCS Sensor Log Binder AND your own Safety Report over right now!',
      },
      {
        id: 'h8r-ok-2',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Unresolved OSHA Citation #PSM-204-9 sits buried behind your purity filing—alongside your signed approval on Work Order #4419!',
      },
      {
        id: 'h8r-ok-2-b',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Your December 12 order reads: "Out of 165 psi discs—installed spare 320 psi disc with spectacle blind CLOSED" on a 185 psi reactor!',
      },
      {
        id: 'h8r-ok-3',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        sfx: 'shock',
        shake: 'heavy',
        text: 'NO!! Impossible!!',
      },
      {
        id: 'h8r-ok-3-b',
        speakerId: 'rostova',
        mood: 'shocked',
        style: 'speech',
        text: 'Nobody ever checks the back pages of the maintenance binder!!',
      },
      {
        id: 'h8r-ok-3-c',
        speakerId: 'sterling',
        mood: 'shocked',
        style: 'speech',
        sfx: 'slam',
        shake: 'light',
        text: 'Wait—a 320 psi spare behind a CLOSED spectacle blind?! Dr. Rostova, you never disclosed Work Order #4419 to counsel!',
      },
      {
        id: 'h8r-ok-3-d',
        speakerId: 'alex',
        mood: 'confident',
        style: 'speech',
        text: 'Because she knew no lawyer on Earth could defend bolting a reactor shut with a steel blind, Mr. Sterling!',
      },
      {
        id: 'h8r-ok-4',
        speakerId: 'judge',
        mood: 'confident',
        style: 'speech',
        sfx: 'gavel',
        text: 'For the official Disciplinary Order, Investigator Chen: identify the compromised emergency relief component on Unit 204.',
      },
    ],
    followUpSteps: [
      {
        tool: 'pid',
        promptTitle: 'Pinpoint the Compromised Relief Component on the P&ID',
        promptInstruction:
          'Select the disabled emergency relief assembly on the Unit 204 P&ID Blueprint and present it to the Board.',
        acceptedIds: ['RD-204'],
        successMood: 'confident',
        tauntLineId: 'h8r-fu1-sterling',
        successDialogue: [
          {
            id: 'h8r-fu1-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: 'RUPTURE DISC ASSEMBLY RD-204!',
          },
          {
            id: 'h8r-fu1-1-b',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Caustic Quench Scrubber C-301 was running in standby all night—it registered 0.0 psi of relief flow because your closed spectacle blind and 320 psi spare turned Reactor R-204 into a sealed bomb!',
          },
          {
            id: 'h8r-fu1-2',
            speakerId: 'rostova',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'Ghk—!! Hold on—do not twist maintenance paperwork into—',
          },
          {
            id: 'h8r-fu1-sterling',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            shout: 'OBJECTION',
            sfx: 'shout_objection',
            cutInSpeaker: 'sterling',
            shake: 'heavy',
            flash: true,
            text: 'Not so fast, Investigator Chen—even with a blinded vent flange, you have only shown reckless corner-cutting, NOT willful misconduct!',
          },
          {
            id: 'h8r-fu1-4',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'You have zero written proof she intentionally skipped the 11-hour washout or held that EPA filing—and ZERO personal motive!',
          },
          {
            id: 'h8r-fu1-4-c',
            speakerId: 'sterling',
            mood: 'confident',
            style: 'speech',
            text: 'Why on earth would a decorated Ph.D. Engineering Director gamble with her own reactor?!',
          },
          {
            id: 'h8r-fu1-5',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Mr. Sterling is right. Reckless scheduling is not willful sabotage, Mr. Chen.',
          },
          {
            id: 'h8r-fu1-5-b',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'I had a spotless career and no personal stake in keeping Unit 204 running.',
          },
          {
            id: 'h8r-fu1-5-c',
            speakerId: 'rostova',
            mood: 'confident',
            style: 'speech',
            text: 'Go ahead—show this Board what I stood to gain, or sit down!',
          },
          {
            id: 'h8r-fu1-6',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'speech',
            text: 'Ugh, they are trying to wave away an entire plant rupture as "reckless scheduling" right before the gavel drops!',
          },
          {
            id: 'h8r-fu1-6-b',
            speakerId: 'maya',
            mood: 'sweating',
            style: 'speech',
            text: 'Alex—show this Board the paper trail exposing BOTH her orders and her personal motive!',
          },
          {
            id: 'h8r-fu1-7',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            sfx: 'gavel',
            shake: 'light',
            text: 'Corporate Counsel raises a decisive challenge.',
          },
          {
            id: 'h8r-fu1-7-b',
            speakerId: 'judge',
            mood: 'thinking',
            style: 'speech',
            text: "Investigator Chen, if you allege willful misconduct, present the exhibit that proves Dr. Rostova's intent and personal motive—right now!",
          },
        ],
        wrongFeedback:
          'Overruled! That component is not the compromised emergency relief assembly. Penalty to the investigative team.',
      },
      {
        tool: 'case_file',
        promptTitle: 'Prove Dr. Elena Rostova\'s Intent & Personal Motive',
        promptInstruction:
          'Sterling and Dr. Rostova claim she had zero personal stake and no willful intent to skip the washout or hold the EPA filing. Present the Case File exhibit that proves why she risked everything.',
        buttonLabel: 'Present Motive',
        acceptedIds: ['ev_q4_bonus_memo'],
        successMood: 'breakdown',
        isFinalShowdown: true,
        successDialogue: [
          {
            id: 'mot-1',
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            shout: 'TAKE_THAT',
            sfx: 'shout_takethat',
            shake: 'heavy',
            flash: true,
            text: "YOU WANT MOTIVE, STERLING?! READ BOTH SIDES OF DR. ROSTOVA'S Q4 EXECUTIVE BONUS MEMO!",
          },
          {
            id: 'mot-2',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Front page: ONE HUNDRED AND EIGHTY THOUSAND DOLLARS—payable ONLY if Unit 204 logged zero unscheduled shutdowns through December 31!',
          },
          {
            id: 'mot-2-b',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            text: 'With her own blue-ink margin note: "13 days left — keep R-204 running at all costs"!',
          },
          {
            id: 'mot-3',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'And flip it over to her penciled Q4 Run Tally on the back: "Skip caustic washout → saves 11 hrs · Hold EPA filing if relief trips"!',
          },
          {
            id: 'mot-3-b',
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: 'Stopping Unit 204 for a real washout and a 165 psi disc would have wiped out her payout on the spot!',
          },
          {
            id: 'mot-4',
            speakerId: 'rostova',
            mood: 'shocked',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            flash: true,
            text: 'N-no!! You went through my private desk notes?!',
          },
          {
            id: 'mot-4-b',
            speakerId: 'rostova',
            mood: 'shocked',
            style: 'speech',
            text: 'Stop talking!!',
          },
          {
            id: 'mot-4-c',
            speakerId: 'rostova',
            mood: 'shocked',
            style: 'speech',
            text: 'You have no idea what boardroom Q4 pressure feels like—every metric, every shipment, my entire division hanging on thirteen days of uptime!',
          },
          {
            id: 'mot-5',
            speakerId: 'alex',
            mood: 'confident',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'So you skipped the 11-hour caustic washout, charged expired Lot #84 onto iron catalyst heel, ordered Marcus Vance not to trip R-204, bolted the relief vent behind a solid steel blind, and faked a federal purity report—trading your night shift\'s lives for a $180,000 payout!',
          },
          {
            id: 'mot-6',
            speakerId: 'rostova',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            flash: true,
            text: 'THE NUMBERS WERE SUPPOSED TO HOLD!! ONE MORE SHIFT!',
          },
          {
            id: 'mot-6-b',
            speakerId: 'rostova',
            mood: 'breakdown',
            style: 'speech',
            text: 'JUST ONE MORE SHIPMENT AND NOBODY WOULD HAVE EVER KNOWN—I BUILT THAT DIVISION FROM NOTHING!!',
          },
          {
            id: 'mot-7',
            speakerId: 'rostova',
            mood: 'breakdown',
            style: 'speech',
            sfx: 'shock',
            shake: 'heavy',
            text: 'My doctorate... my spotless yield charts... my Q4 bonus... AAAAAAGH!!',
          },
          {
            id: 'mot-8',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            sfx: 'slam',
            shake: 'light',
            text: 'Ghh... A forged decimal and a bolted shutoff plate behind a relief disc?',
          },
          {
            id: 'mot-8-b',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            text: 'Madam Chair... I will not stake my name on a sealed bomb.',
          },
          {
            id: 'mot-8-c',
            speakerId: 'sterling',
            mood: 'shocked',
            style: 'speech',
            text: 'Halcyon Specialty Chemicals withdraws its defense of Dr. Rostova. I have... no further questions.',
          },
          {
            id: 'mot-9',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            sfx: 'gavel',
            text: 'Order! Order in this chamber!',
          },
          {
            id: 'mot-9-b',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            text: 'Means, falsification, willful intent, and personal motive all stand proven on the record.',
          },
          {
            id: 'mot-9-c',
            speakerId: 'judge',
            mood: 'confident',
            style: 'speech',
            text: 'This Board will now enter its formal ruling.',
          },
        ],
        wrongFeedback:
          'Overruled, Investigator Chen. That exhibit does not establish Dr. Rostova\'s willful intent and personal motive. Penalty to the investigative team!',
      },
    ],
    wrongStatementFeedback: [
      {
        id: 'h8r-ws-1',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        sfx: 'gavel',
        text: 'Overruled, Investigator Chen. That exhibit does not contradict the statement you selected.',
      },
      {
        id: 'h8r-ws-1-b',
        speakerId: 'judge',
        mood: 'thinking',
        style: 'speech',
        text: 'Penalty to the investigative team!',
      },
    ],
    mayaHints: [
      'Hint 1: Dr. Rostova is blaming a "supplier defect" for the blocked vent—press her claim about the 165 psi rupture disc rating.',
      'Hint 2: Press Statement 1 ("properly rated 165 psi emergency rupture disc") to unlock Statement 4, then Present the DCS Sensor Log or Chemical Spill & Batch Purity Report.',
      'Hint 3: On the follow-ups, pinpoint Rupture Disc RD-204 on the P&ID Blueprint, then Present the Q4 Executive Bonus Memo to prove her motive!',
    ],
  },
];

export const VERDICT_RULING_DIALOGUE: DialogueLine[] = [
  {
    id: 'vrd-1',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'December 18, 2023 · 11:10 AM\nChemical Safety Board — Final Verdict',
  },
  {
    id: 'vrd-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'This Board has reached its unanimous determination in the matter of Halcyon Unit 204.',
  },
  {
    id: 'vrd-3',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'heavy',
    text: 'On counts of willful Process Safety Management violations, falsified QA and EPA records, and disabling Reactor R-204\'s emergency relief system, this Board finds Director Dr. Elena Rostova...',
  },
];

const DISMISSAL_VERDICT_DIALOGUE: DialogueLine[] = [
  {
    id: 'dsm-1',
    speakerId: 'judge',
    mood: 'thinking',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported accusations.',
  },
  {
    id: 'dsm-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'heavy',
    text: 'Without substantiated forensic contradictions on the record, this Board has no choice but to rule Dr. Elena Rostova and Halcyon Specialty Chemicals...',
  },
];

const DISMISSAL_HEARING_1_DIALOGUE: DialogueLine[] = [
  {
    id: 'dsm1-1',
    speakerId: 'judge',
    mood: 'thinking',
    style: 'speech',
    sfx: 'gavel',
    shake: 'light',
    text: 'Enough, Investigator Chen! Your investigative team has exhausted the Board\'s credibility with unsupported accusations.',
  },
  {
    id: 'dsm1-2',
    speakerId: 'judge',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    shake: 'heavy',
    text: 'Without substantiated proof contradicting Unit 204\'s shift logs, this Board has no choice but to rule Marcus Vance and Halcyon Specialty Chemicals...',
  },
];

export function getCase01DismissalVerdict(hearingIndex: number): DismissalVerdictResult {
  const witnessId = CROSS_EXAMINATIONS[hearingIndex]?.witnessId;
  return {
    dialogue: witnessId === 'vance' ? DISMISSAL_HEARING_1_DIALOGUE : DISMISSAL_VERDICT_DIALOGUE,
    verdictStamp: 'NOT_GUILTY',
  };
}

export const EPILOGUE_DIALOGUE: DialogueLine[] = [
  {
    id: 'epi-2',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    sfx: 'gavel',
    text: 'Unit 204 is hereby ordered shut down pending full ASME relief recertification, automated safety interlock upgrades, and independent QA auditing.',
  },
  {
    id: 'epi-2-b',
    speakerId: 'judge',
    mood: 'neutral',
    style: 'speech',
    text: 'Hearing adjourned!',
  },
  {
    id: 'epi-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'chime',
    text: 'WE DID IT, ALEX!!',
  },
  {
    id: 'epi-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: "You actually survived six brutal cross-examinations and Sterling's nonstop ambushes before noon without spilling coffee on your CSB badge!",
  },
  {
    id: 'epi-4',
    speakerId: 'alex',
    mood: 'sweating',
    style: 'speech',
    text: 'Hey—that coffee incident happened ONE time during training!',
  },
  {
    id: 'epi-4-b',
    speakerId: 'alex',
    mood: 'sweating',
    style: 'speech',
    text: 'And I only stayed standing because my co-counsel kept me from missing the obvious.',
  },
  {
    id: 'epi-5',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Honestly... can I confess something?',
  },
  {
    id: 'epi-5-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'When Sterling walked into Gate 4 acting like the verdict was already sealed, my hands were shaking the whole ride over here.',
  },
  {
    id: 'epi-6',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'You could have fooled me, Maya.',
  },
  {
    id: 'epi-6-b',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'You caught the HCl vapor off the reactor bay, spotted the chromatogram doublet, and kept your cool when Rostova tried to bury us in jargon.',
  },
  {
    id: 'epi-6-c',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'I would not want anyone else at that bench.',
  },
  {
    id: 'epi-7',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'W-whoa—wait, did Alex Chen just hand out a genuine compliment without a single technical caveat?!',
  },
  {
    id: 'epi-7-b',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Quick, someone put that on the record!',
  },
  {
    id: 'epi-8',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Laugh all you want—double espresso and pancakes at the diner down the street are on me.',
  },
  {
    id: 'epi-8-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Come on, let us get out of this hearing room.',
  },
  {
    id: 'epi-9',
    speakerId: 'narrator',
    style: 'timestamp',
    text: 'December 18, 2023 · 11:24 AM\nChemical Safety Board — Courthouse Corridor',
  },
  {
    id: 'epi-10',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    sfx: 'slam',
    shake: 'light',
    text: 'Enjoy your pancakes while they are warm, Investigator Chen. Do not mistake today\'s verdict for a permanent defeat.',
  },
  {
    id: 'epi-11',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    text: 'Sterling?! Wait—how are you still standing here looking smug after Dr. Rostova practically melted down on the witness stand?!',
  },
  {
    id: 'epi-12',
    speakerId: 'sterling',
    mood: 'sweating',
    style: 'speech',
    text: 'Tch... Twelve wins in a row, ended because a client lied to her own counsel.',
  },
  {
    id: 'epi-12-b',
    speakerId: 'sterling',
    mood: 'sweating',
    style: 'speech',
    text: "Halcyon's board severed ties with Dr. Rostova ten minutes ago—forging a decimal with correction fluid insulted both engineering and my courtroom.",
  },
  {
    id: 'epi-13',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'But you read the micro-footer and matched the isotopic doublet under fire, Mr. Chen—consider my interest officially piqued.',
  },
  {
    id: 'epi-13-c',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'You still walked away the moment you saw that closed spectacle blind, Mr. Sterling.',
  },
  {
    id: 'epi-13-c2',
    speakerId: 'alex',
    mood: 'neutral',
    style: 'speech',
    text: 'Even a twelve-win streak has a line you will not cross.',
  },
  {
    id: 'epi-13-d',
    speakerId: 'sterling',
    mood: 'neutral',
    style: 'speech',
    text: 'Do not confuse professional standards with sentimentality, Investigator. I defend engineers—not fools who bolt relief lines shut.',
  },
  {
    id: 'epi-14',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'The next time we stand across that counsel rail, my thermodynamic model will not have a single smudge on the back page.',
  },
  {
    id: 'epi-14-b',
    speakerId: 'sterling',
    mood: 'confident',
    style: 'speech',
    text: 'Keep your badge polished, "Ace."',
  },
  {
    id: 'epi-15',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Brrr... okay, did he just smirk and walk off like a courtroom supervillain?',
  },
  {
    id: 'epi-15-b',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Sounds like we officially earned a lifelong rival, Alex.',
  },
  {
    id: 'epi-16',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Good. Let him bring his cleanest brief next time—truth always obeys the laws of thermodynamics.',
  },
  {
    id: 'epi-16-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Ready to review our official Root Cause Summary, partner?',
  },
];

export interface InvestigationReadiness {
  collectedCount: number;
  totalExhibits: number;
  vialChecked: boolean;
  sensorLogChecked: boolean;
  safetyReportChecked: boolean;
  bonusMemoChecked: boolean;
  gcmsChecked: boolean;
  msdsChecked: boolean;
  allCluesFound: boolean;
  isReadyForHearing: boolean;
}

const REQUIRED_CASE_01_CLUE_IDS = [
  'clue_vial_seal',
  'clue_vial_tar',
  'clue_log_override',
  'clue_log_rd320',
  'clue_report_bht',
  'clue_report_epa',
  'clue_memo_clause',
  'clue_memo_washout',
];

export function getInvestigationReadiness(progress: SavedProgress): InvestigationReadiness {
  const activeIds = INVESTIGATION_EVIDENCE_ITEMS.map((e) => e.id);
  const collectedCount = activeIds.filter((id) =>
    progress.discoveredEvidenceIds.includes(id)
  ).length;
  const totalExhibits = activeIds.length;

  const vialChecked =
    progress.foundInspectionClueIds.includes('clue_vial_seal') &&
    progress.foundInspectionClueIds.includes('clue_vial_tar');
  const sensorLogChecked =
    progress.foundInspectionClueIds.includes('clue_log_override') &&
    progress.foundInspectionClueIds.includes('clue_log_rd320');
  const safetyReportChecked =
    progress.foundInspectionClueIds.includes('clue_report_bht') &&
    progress.foundInspectionClueIds.includes('clue_report_epa');
  const bonusMemoChecked =
    progress.foundInspectionClueIds.includes('clue_memo_clause') &&
    progress.foundInspectionClueIds.includes('clue_memo_washout');
  const allCluesFound = REQUIRED_CASE_01_CLUE_IDS.every((clueId) =>
    progress.foundInspectionClueIds.includes(clueId)
  );
  const anomalousPeakIds = new Set(GCMS_PEAKS.filter((p) => p.isAnomalous).map((p) => p.id));
  const gcmsChecked =
    progress.chromatogramRan &&
    progress.flaggedPeakIds.some((id) => anomalousPeakIds.has(id));
  const msdsChecked = progress.crossReferencedMsdsIds.length > 0;

  return {
    collectedCount,
    totalExhibits,
    vialChecked,
    sensorLogChecked,
    safetyReportChecked,
    bonusMemoChecked,
    gcmsChecked,
    msdsChecked,
    allCluesFound,
    isReadyForHearing:
      collectedCount >= totalExhibits && allCluesFound && gcmsChecked && msdsChecked,
  };
}

function getVagueZoneReminder(progress: SavedProgress): string {
  const readiness = getInvestigationReadiness(progress);
  if (readiness.isReadyForHearing) {
    return 'Hold on—that pulls the whole picture together! Let us wrap up and head to the hearing!';
  }

  const missingReactor =
    !progress.discoveredEvidenceIds.includes('ev_pid_blueprint') ||
    !progress.discoveredEvidenceIds.includes('ev_sample_vial');
  const missingControl =
    !progress.discoveredEvidenceIds.includes('ev_sensor_log') ||
    !progress.discoveredEvidenceIds.includes('ev_safety_report');
  const missingQa =
    !progress.discoveredEvidenceIds.includes('ev_gcms_report') ||
    !progress.discoveredEvidenceIds.includes('ev_q4_bonus_memo');

  if (missingReactor) {
    return 'Let us keep digging around Reactor R-204 Bay—and double-check the evidence we already bagged.';
  }
  if (missingControl) {
    return 'We should check Control Room B too—there is more to piece together on the plant floor.';
  }
  if (missingQa) {
    return 'We still have not finished checking in at the Analytical QA Lab yet.';
  }
  if (!readiness.allCluesFound) {
    return 'Take another careful look at all the physical exhibits we collected in the lab—some details are easy to miss on a first glance.';
  }
  if (!readiness.gcmsChecked || !readiness.msdsChecked) {
    return 'We should make sure our chemical analysis and safety reference sheets in the lab are completely wrapped up too.';
  }

  return 'Let us review our notes and exhibits to be sure nothing was overlooked.';
}

export function getDynamicNextStepHint(
  progress: SavedProgress,
  currentEvidenceId?: string
): string {
  const readiness = getInvestigationReadiness(progress);
  if (readiness.isReadyForHearing) {
    return 'Hold on—that was the final breakthrough we needed! Let us wrap up our lab notes and head straight to the CSB Safety Hearing!';
  }

  // 1. Check if the currently viewed 3D exhibit still has a hidden clue on its other side
  if (currentEvidenceId === 'ev_sample_vial') {
    const hasSeal = progress.foundInspectionClueIds.includes('clue_vial_seal');
    const hasTar = progress.foundInspectionClueIds.includes('clue_vial_tar');
    if (hasSeal && !hasTar) {
      return 'Try rotating or flipping Sample Vial #204-B around—something dark looks settled at the bottom of the rear glass wall!';
    }
    if (hasTar && !hasSeal) {
      return 'Rotate back to the front of Sample Vial #204-B and inspect the yellow tamper seal and lot code label too!';
    }
  }
  if (currentEvidenceId === 'ev_sensor_log') {
    const hasOverride = progress.foundInspectionClueIds.includes('clue_log_override');
    const hasRd = progress.foundInspectionClueIds.includes('clue_log_rd320');
    if (hasOverride && !hasRd) {
      return 'Wait—flip the DCS Sensor Log to the back side! There is an equipment maintenance ledger printed on the reverse!';
    }
    if (hasRd && !hasOverride) {
      return 'Flip back to the front of the DCS Sensor Log and zoom into the smudged printer footer beneath the strip chart!';
    }
  }
  if (currentEvidenceId === 'ev_safety_report') {
    const hasBht = progress.foundInspectionClueIds.includes('clue_report_bht');
    const hasEpa = progress.foundInspectionClueIds.includes('clue_report_epa');
    if (hasBht && !hasEpa) {
      return 'Do not stop at the front table—flip the Safety & Spill Report to the back page to check the fax header and OSHA attachment!';
    }
    if (hasEpa && !hasBht) {
      return 'Flip back to the front page of the Safety & Spill Report and look closely at Dr. Rostova\'s BHT stabilizer column!';
    }
  }
  if (currentEvidenceId === 'ev_q4_bonus_memo') {
    const hasClause = progress.foundInspectionClueIds.includes('clue_memo_clause');
    const hasWashout = progress.foundInspectionClueIds.includes('clue_memo_washout');
    if (hasClause && !hasWashout) {
      return 'Wait—flip the Q4 Executive Bonus Memo to the back side! There is a penciled Q4 Run Tally clipped to the reverse!';
    }
    if (hasWashout && !hasClause) {
      return 'Flip back to the front of the Q4 Executive Bonus Memo and inspect Dr. Rostova\'s handwritten margin note beneath the payout clause!';
    }
  }

  // 2. Check other already-collected 3D exhibits that still have unlogged clues
  if (progress.discoveredEvidenceIds.includes('ev_sample_vial') && !readiness.vialChecked) {
    return 'Inspect both the front tamper seal and rear glass base of Sample Vial #204-B.';
  }
  if (progress.discoveredEvidenceIds.includes('ev_sensor_log') && !readiness.sensorLogChecked) {
    return 'Inspect both the front strip-chart footer and the back ledger of the DCS Sensor Log.';
  }
  if (progress.discoveredEvidenceIds.includes('ev_safety_report') && !readiness.safetyReportChecked) {
    return 'Inspect both the front BHT column and the reverse fax/OSHA attachment on the Safety & Spill Report.';
  }
  if (progress.discoveredEvidenceIds.includes('ev_q4_bonus_memo') && !readiness.bonusMemoChecked) {
    return 'Inspect both the front margin note and reverse Q4 Run Tally on the Q4 Executive Bonus Memo.';
  }

  // 3. Check GC-MS & MSDS if dossier is collected
  if (progress.discoveredEvidenceIds.includes('ev_gcms_report') && (!readiness.gcmsChecked || !readiness.msdsChecked)) {
    if (!progress.chromatogramRan) {
      return 'Open the GC-MS Analyzer tab and click "Run Chromatogram" to sweep Sample #204-B against Spec Lot #88.';
    }
    if (!readiness.gcmsChecked) {
      return 'Select an out-of-spec peak on the GC-MS chromatogram (like the polymer spike or depleted BHT) and flag it for the hearing.';
    }
    return 'Open the MSDS Library tab and cross-reference a chemical hazard sheet to complete the dossier.';
  }

  // 4. Direct player to whichever plant zone still holds uncollected exhibits
  const missingReactor =
    !progress.discoveredEvidenceIds.includes('ev_pid_blueprint') ||
    !progress.discoveredEvidenceIds.includes('ev_sample_vial');
  const missingControl =
    !progress.discoveredEvidenceIds.includes('ev_sensor_log') ||
    !progress.discoveredEvidenceIds.includes('ev_safety_report');
  const missingGcms = !progress.discoveredEvidenceIds.includes('ev_gcms_report');
  const missingBonusMemo = !progress.discoveredEvidenceIds.includes('ev_q4_bonus_memo');

  if (missingReactor) {
    return 'Check Reactor R-204 Bay—there is still physical evidence on the floor to collect.';
  }
  if (missingControl) {
    return 'Move to Control Room B—there are still logs and reports to pull from the console.';
  }
  if (missingGcms) {
    return 'Move to the Analytical QA Lab—the GC-MS workstation still holds the chemical dossier.';
  }
  if (missingBonusMemo) {
    return 'Head to the Analytical QA Lab and use Talk to ask Dr. Elena Rostova what she is working on at her desk.';
  }

  return 'Keep inspecting the remaining evidence in the Forensic Lab so every detail is logged.';
}

export type EvidenceUpdateEvent =
  | { kind: 'clue'; clueId: string; evidenceId: string }
  | { kind: 'gcms_sweep' }
  | { kind: 'gcms_peak_flag'; peakId: string; compoundName: string; rtMin: number; isAnomalous: boolean }
  | { kind: 'msds_link'; msdsId: string; chemicalName: string };

export function buildEvidenceUpdateDialogue(
  event: EvidenceUpdateEvent,
  nextProgress: SavedProgress
): DialogueLine[] {
  const uid = `${event.kind}-${Date.now()}`;
  const vagueReminder = getVagueZoneReminder(nextProgress);

  if (event.kind === 'clue') {
    switch (event.clueId) {
      case 'clue_vial_seal':
        return [
          {
            id: `${uid}-1`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Look at that cap crimp—the yellow QA tamper seal was cleanly sliced, and someone overwrote expired "Lot #84" into "Lot #88" by hand!',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `Wait—they literally forged a fresh lot number right over an expired batch?! ${vagueReminder}`,
          },
        ];
      case 'clue_vial_tar':
        return [
          {
            id: `${uid}-1a`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Whoa—thick, dark-brown poly-benzyl chloride polymer tar settled right at the bottom of the vial!',
          },
          {
            id: `${uid}-1b`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Pure, stabilized feedstock never polymerizes like that!',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `That dark polymer sludge is a dead giveaway that Batch #204-B was already breaking down! ${vagueReminder}`,
          },
        ];
      case 'clue_log_override':
        return [
          {
            id: `${uid}-1a`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Aha! Look at the smudged printer footer right here!',
          },
          {
            id: `${uid}-1b`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'At 01:58 AM, Marcus Vance engaged manual override OVR-V204B, throttling cooling to 12% before the 14-minute blackout!',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `That blows a hole right through Vance's "automatic cooling" claim! ${vagueReminder}`,
          },
        ];
      case 'clue_log_rd320':
        return [
          {
            id: `${uid}-1a`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Unbelievable!',
          },
          {
            id: `${uid}-1b`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Work Order #4419 on the back ledger says Dr. Rostova approved a 320 psi rupture disc behind a CLOSED spectacle blind on a 185 psi reactor!',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `That is a textbook safety violation—and her own signature is right on it! ${vagueReminder}`,
          },
        ];
      case 'clue_report_bht':
        return [
          {
            id: `${uid}-1`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Zooming in on the BHT row shows correction fluid over the first digit—someone scrubbed "0.02% wt" into "0.52% wt" to fake passing spec!',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `Forging a stabilizer number on an official purity sheet is huge! ${vagueReminder}`,
          },
        ];
      case 'clue_memo_clause':
        return [
          {
            id: `${uid}-1a`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Look at Dr. Rostova\'s blue-ink margin note beneath the $180,000 bonus clause!',
          },
          {
            id: `${uid}-1b`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: '"13 days left — keep R-204 running at all costs. No washout delay."',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `That handwritten note explains why she refused to pause Unit 204! ${vagueReminder}`,
          },
        ];
      case 'clue_memo_washout':
        return [
          {
            id: `${uid}-1a`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'There is a personal Q4 Run Tally clipped to the back of her bonus folder!',
          },
          {
            id: `${uid}-1b`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Under Lot #88 she wrote: "Skip caustic washout → saves 11 hrs · Hold EPA filing if relief trips."',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `She literally put skipping the catalyst washout in writing! ${vagueReminder}`,
          },
        ];
      case 'clue_report_epa':
      default:
        return [
          {
            id: `${uid}-1a`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'Look at that back page—an unresolved OSHA PSM citation (#PSM-204-9)!',
          },
          {
            id: `${uid}-1b`,
            speakerId: 'alex',
            mood: 'shocked',
            style: 'speech',
            text: 'And an electronic fax header proving Halcyon waited until 05:19 AM—three hours late—to notify the EPA!',
          },
          {
            id: `${uid}-2`,
            speakerId: 'maya',
            mood: 'confident',
            style: 'speech',
            text: `That front-page "02:20 AM" stamp is toast! ${vagueReminder}`,
          },
        ];
    }
  }

  if (event.kind === 'gcms_sweep') {
    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: 'shocked',
        style: 'speech',
        text: 'Compare that Sample #204-B trace against the dashed Spec Lot #88 baseline! Those peaks are nowhere near specification!',
      },
      {
        id: `${uid}-2`,
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: `Whoa, look at those huge spikes compared to the clean baseline! ${vagueReminder}`,
      },
    ];
  }

  if (event.kind === 'gcms_peak_flag') {
    const reaction =
      event.peakId === 'peak_chlorinated_oligomer'
        ? 'Flagged! That 14.80% wt Chlorinated Benzyl Polymer spike at 8.42 min with the m/z 125/127 chlorine twin peak points straight to a catalyzed runaway reaction!'
        : event.peakId === 'peak_bht_stabilizer'
          ? 'Flagged! BHT stabilizer at 11.65 min collapsed to 0.02% wt—far below the 0.20% safety floor!'
          : event.peakId === 'peak_benzyl_alcohol'
            ? 'Flagged! A 2.88% wt Benzyl Alcohol spike at 6.75 min proves water reacted with the Benzyl Chloride inside the kettle, releasing corrosive HCl gas!'
            : `Interesting—let us keep an eye on ${event.compoundName} at ${event.rtMin.toFixed(2)} min.`;

    return [
      {
        id: `${uid}-1`,
        speakerId: 'alex',
        mood: event.isAnomalous ? 'confident' : 'thinking',
        style: 'speech',
        text: reaction,
      },
      {
        id: `${uid}-2`,
        speakerId: 'maya',
        mood: 'confident',
        style: 'speech',
        text: `Nice catch, Alex—that peak is going to sting in the hearing! ${vagueReminder}`,
      },
    ];
  }

  // msds_link
  const msdsComment =
    event.msdsId === 'msds_benzyl_chloride'
      ? 'Cross-referenced Benzyl Chloride MSDS Section 10! Above 145 °C without stabilizer, it triggers a violent runaway reaction and HCl gas buildup.'
      : event.msdsId === 'msds_fecl3'
        ? 'Cross-referenced Ferric Chloride MSDS! Even trace iron salts violently catalyze a Benzyl Chloride runaway inside an unwashed vessel.'
        : event.msdsId === 'msds_bht'
          ? 'Cross-referenced BHT Stabilizer MSDS! Depletion below 0.20% wt strips away all thermal runaway protection.'
          : event.msdsId === 'msds_water'
            ? 'Cross-referenced Process Cooling Water MSDS! Moisture above 100 ppm reacts with Benzyl Chloride to form Benzyl Alcohol and corrosive HCl acid.'
            : 'Cross-referenced HCl Gas MSDS Section 5! Rapid vapor buildup demands a working rupture disc below the 185 psi max safe pressure and immediate EPA reporting.';

  return [
    {
      id: `${uid}-1`,
      speakerId: 'alex',
      mood: 'confident',
      style: 'speech',
      text: msdsComment,
    },
    {
      id: `${uid}-2`,
      speakerId: 'maya',
      mood: 'confident',
      style: 'speech',
      text: `Nothing shuts down corporate excuses faster than their own safety sheet! ${vagueReminder}`,
    },
  ];
}

/**
 * Resolves zone entry dialogue dynamically so Maya and Alex never reference
 * signatures or records before the player has actually discovered them.
 */
export function resolveZoneEntryDialogue(
  zone: InvestigationZone,
  progress: SavedProgress
): DialogueLine[] {
  if (zone.id !== 'qa_lab') return zone.entryDialogue;

  const hasSeenRostovaSignature =
    progress.discoveredEvidenceIds.includes('ev_safety_report') ||
    progress.discoveredEvidenceIds.includes('ev_sensor_log');

  if (hasSeenRostovaSignature) return zone.entryDialogue;

  return zone.entryDialogue.map((line) =>
    line.id === 'qa-ent-5'
      ? {
          ...line,
          text: '(Whoa—she directs both Process Engineering AND Quality Assurance for Unit 204! Better see what her lab records look like.)',
        }
      : line
  );
}

/**
 * Resolves investigation Talk dialogue dynamically so Alex and Maya adapt their
 * questions to what the player has actually inspected so far.
 */
export function resolveTalkTopicDialogue(
  topic: { id: string; dialogue: DialogueLine[] },
  progress: SavedProgress
): DialogueLine[] {
  if (topic.id === 'talk_vance_bypass') {
    const inspectedV207 = progress.inspectedHotspotIds.includes('hs_leaking_valve');
    if (inspectedV207) return topic.dialogue;
    return [
      {
        id: 'tv-4-unseen',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'How about the cooling loop controls—did anyone touch the manual bypass line downstairs during your shift?',
      },
      {
        id: 'tv-5-unseen',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        text: 'M-manual bypass V-207?! If that wheel is out of place, maintenance must have left it loose last week!',
      },
      {
        id: 'tv-5-unseen-b',
        speakerId: 'vance',
        mood: 'shocked',
        style: 'speech',
        text: 'My board showed cooling was fine—go talk to QA about what they put in the tank!',
      },
    ];
  }

  if (topic.id === 'talk_vance_printer') {
    const inspectedDcs =
      progress.inspectedHotspotIds.includes('hs_dcs_terminal') ||
      progress.discoveredEvidenceIds.includes('ev_sensor_log');
    if (inspectedDcs) return topic.dialogue;
    return [
      {
        id: 'tv-6-unseen',
        speakerId: 'maya',
        mood: 'thinking',
        style: 'speech',
        text: 'Hey—the strip-chart roll sticking out of your printer tray looks completely blank right near the 02:00 AM mark, Mr. Vance.',
      },
      topic.dialogue[1],
    ];
  }

  if (topic.id === 'talk_rostova_purity') {
    const seenCert =
      progress.discoveredEvidenceIds.includes('ev_safety_report') ||
      progress.discoveredEvidenceIds.includes('ev_sensor_log');
    if (seenCert) return topic.dialogue;
    return [
      {
        id: 'tr-1-unseen',
        speakerId: 'alex',
        mood: 'neutral',
        style: 'speech',
        text: 'As Director of QA, you certified Batch #204-B before startup, right? Any issues with the feedstock or kettle prep?',
      },
      topic.dialogue[1],
    ];
  }

  return topic.dialogue;
}

export const MAYA_READY_FOR_HEARING_DIALOGUE: DialogueLine[] = [
  {
    id: 'ready-1',
    speakerId: 'maya',
    mood: 'shocked',
    style: 'speech',
    sfx: 'chime',
    text: 'Wait a second, Alex—look at everything we have gathered! Every single exhibit and contradiction is locked in!',
  },
  {
    id: 'ready-2',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: "Manual override OVR-V204B, the tampered Lot #84 vial, the GC-MS polymer and depleted BHT peaks, the blocked 320 psi rupture disc, the backdated EPA report, and Dr. Rostova's Q4 bonus memo...",
  },
  {
    id: 'ready-2-b',
    speakerId: 'alex',
    mood: 'confident',
    style: 'speech',
    text: 'Sterling\'s "freak accident" story will not survive five minutes.',
  },
  {
    id: 'ready-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    sfx: 'gavel',
    text: 'My radio just buzzed—Chair Clara Morales is convening the 9:45 AM CSB Safety Hearing shortly!',
  },
  {
    id: 'ready-3-b',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Come on, boss, let us head over to the courthouse!',
  },
];


