import type { CharacterMood, DialogueLine, SpotlightTourId } from '../types/game';

export interface SpotlightStep {
  id: string;
  targetId: string;
  fallbackTargetId?: string;
  mayaMood: CharacterMood;
  topicLabel: string;
  speechText: string;
  highlightTerms?: string[];
  accent: 'amber' | 'cyan';
  preferredPlacement?: 'top' | 'bottom' | 'left' | 'right';
}

export interface SpotlightTourConfig {
  id: SpotlightTourId;
  tourTitle: string;
  finishLabel: string;
  steps: SpotlightStep[];
}

export const SPOTLIGHT_TOURS: Record<SpotlightTourId, SpotlightTourConfig> = {
  inspect3d: {
    id: 'inspect3d',
    tourTitle: '3D Evidence Inspector',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'inspect3d-stage',
        targetId: 'inspect3d-stage',
        mayaMood: 'confident',
        topicLabel: 'Rotate the Evidence',
        speechText:
          'See this 3D stage, Alex? Grab and drag the evidence to spin it around and check every seam!',
        highlightTerms: ['Grab and drag', '3D stage'],
        accent: 'amber',
        preferredPlacement: 'left',
      },
      {
        id: 'inspect3d-controls',
        targetId: 'inspect3d-controls',
        mayaMood: 'thinking',
        topicLabel: 'Flip & Zoom',
        speechText:
          'Use these controls anytime! Hit Flip to Back to check the reverse side, or Zoom In for tiny print.',
        highlightTerms: ['Flip to Back', 'Zoom In'],
        accent: 'amber',
        preferredPlacement: 'bottom',
      },
      {
        id: 'inspect3d-clue-pin',
        targetId: 'inspect3d-clue-pin',
        fallbackTargetId: 'inspect3d-stage',
        mayaMood: 'shocked',
        topicLabel: 'Tap Glowing Clue Pins',
        speechText:
          'Spot a pulsing amber Inspect pin? Tap it to log that physical clue straight into our Case File!',
        highlightTerms: ['Inspect', 'Case File'],
        accent: 'amber',
        preferredPlacement: 'top',
      },
    ],
  },

  gcms: {
    id: 'gcms',
    tourTitle: 'GC-MS Analyzer',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'gcms-controls',
        targetId: 'gcms-controls',
        mayaMood: 'confident',
        topicLabel: 'Run & Compare Trace',
        speechText:
          'Hit Run Chromatogram to sweep the sample, and toggle Ref Spec Overlay to compare against the clean baseline.',
        highlightTerms: ['Run Chromatogram', 'Ref Spec Overlay'],
        accent: 'cyan',
        preferredPlacement: 'bottom',
      },
      {
        id: 'gcms-chart',
        targetId: 'gcms-chart',
        mayaMood: 'thinking',
        topicLabel: 'Inspect Retention Peaks',
        speechText:
          'Once the trace sweeps, drag right across the chart to zoom in—or tap any peak marker below.',
        highlightTerms: ['drag right across', 'peak marker'],
        accent: 'cyan',
        preferredPlacement: 'bottom',
      },
      {
        id: 'gcms-ms-panel',
        targetId: 'gcms-flag-btn',
        fallbackTargetId: 'gcms-ms-panel',
        mayaMood: 'confident',
        topicLabel: 'Mass Spectrum & Flag Peak',
        speechText:
          'Check Spec versus Measured levels in the Mass Spectrum. Spot a spike and hit Flag Peak to save it!',
        highlightTerms: ['Mass Spectrum', 'Flag Peak'],
        accent: 'cyan',
        preferredPlacement: 'top',
      },
    ],
  },

  msds: {
    id: 'msds',
    tourTitle: 'MSDS Library',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'msds-tabs',
        targetId: 'msds-tabs',
        mayaMood: 'confident',
        topicLabel: 'Pick the Chemical Sheet',
        speechText:
          'Do not skip the safety sheets, Alex! Tap any compound in this MSDS Library to view its hazard specs.',
        highlightTerms: ['MSDS Library', 'hazard specs'],
        accent: 'cyan',
        preferredPlacement: 'right',
      },
      {
        id: 'msds-safety-card',
        targetId: 'msds-safety-clause',
        fallbackTargetId: 'msds-card',
        mayaMood: 'shocked',
        topicLabel: 'NFPA Diamond & Safety Clause',
        speechText:
          'Check the NFPA hazard diamond and red Governing Safety Clause—they prove what triggers a runaway!',
        highlightTerms: ['NFPA hazard diamond', 'Governing Safety Clause'],
        accent: 'cyan',
        preferredPlacement: 'left',
      },
      {
        id: 'msds-link-btn',
        targetId: 'msds-link-btn',
        fallbackTargetId: 'msds-card',
        mayaMood: 'confident',
        topicLabel: 'Cross-Reference to Case File',
        speechText:
          'Log the matching lab finding first, then click Cross-Reference MSDS to bind that safety sheet to our Case File!',
        highlightTerms: ['Cross-Reference MSDS'],
        accent: 'cyan',
        preferredPlacement: 'top',
      },
    ],
  },

  assays: {
    id: 'assays',
    tourTitle: 'Bench Chemical Assays',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'assays-rack',
        targetId: 'assays-rack',
        mayaMood: 'confident',
        topicLabel: 'Wet-Bench Reagent Rack',
        speechText:
          'Here we test the process sample against a clean control via titration, spot-reagent, and fluorescence.',
        highlightTerms: ['titration', 'spot-reagent', 'fluorescence'],
        accent: 'amber',
        preferredPlacement: 'right',
      },
      {
        id: 'assays-run-btn',
        targetId: 'assays-run-btn',
        fallbackTargetId: 'assays-rack',
        mayaMood: 'shocked',
        topicLabel: 'Run All Three Assays',
        speechText:
          'Hit Run Assay on each card to watch the sample react and log exact readings into our Case File!',
        highlightTerms: ['Run Assay', 'Case File'],
        accent: 'amber',
        preferredPlacement: 'top',
      },
      {
        id: 'assays-readout',
        targetId: 'assays-readout',
        mayaMood: 'confident',
        topicLabel: 'Forensic Contradiction Panel',
        speechText:
          'This readout compares our sample to the reference limit—during the hearing, you can present any completed assay!',
        highlightTerms: ['hearing', 'present'],
        accent: 'amber',
        preferredPlacement: 'left',
      },
    ],
  },

  ftir: {
    id: 'ftir',
    tourTitle: 'FTIR Spectrometer',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'ftir-controls',
        targetId: 'ftir-controls',
        mayaMood: 'confident',
        topicLabel: 'Run Scan & Baseline Overlay',
        speechText:
          'Click Run FTIR Scan to scan the sample, and toggle the Reference overlay anytime to check the baseline.',
        highlightTerms: ['Run FTIR Scan', 'Reference overlay'],
        accent: 'cyan',
        preferredPlacement: 'bottom',
      },
      {
        id: 'ftir-chart',
        targetId: 'ftir-chart',
        mayaMood: 'thinking',
        topicLabel: 'Read Downward Dips',
        speechText:
          'FTIR plots light passing through—so absorbed chemicals dip DOWNWARD! Tap any deep dip marker below the baseline.',
        highlightTerms: ['DOWNWARD', 'dip marker'],
        accent: 'cyan',
        preferredPlacement: 'bottom',
      },
      {
        id: 'ftir-band-panel',
        targetId: 'ftir-band-panel',
        fallbackTargetId: 'ftir-chart',
        mayaMood: 'confident',
        topicLabel: 'Check Chemical Signatures',
        speechText:
          'Each wavenumber matches a specific chemical bond, exposing foreign contaminants against the clean trace.',
        highlightTerms: ['chemical bond', 'foreign contaminants'],
        accent: 'cyan',
        preferredPlacement: 'top',
      },
      {
        id: 'ftir-flag-btn',
        targetId: 'ftir-flag-btn',
        fallbackTargetId: 'ftir-band-panel',
        mayaMood: 'shocked',
        topicLabel: 'Flag Foreign Bands for Court',
        speechText:
          'Spot a deep dip that does not belong? Select it and hit Flag Band for Case File to save it for the hearing!',
        highlightTerms: ['Flag Band for Case File', 'hearing'],
        accent: 'cyan',
        preferredPlacement: 'top',
      },
    ],
  },

  workbenchPhysical: {
    id: 'workbenchPhysical',
    tourTitle: 'Physical Hardware Bench',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'wb-phys-lenses',
        targetId: 'wb-lens-tabs',
        mayaMood: 'confident',
        topicLabel: 'Switch Inspection Lenses',
        speechText:
          'Switch between Visual Macro, Shear & Metallurgy, and Caliper & Spec to inspect every hardware layer.',
        highlightTerms: ['Visual Macro', 'Shear & Metallurgy', 'Caliper & Spec'],
        accent: 'amber',
        preferredPlacement: 'bottom',
      },
      {
        id: 'wb-phys-schematic',
        targetId: 'wb-schematic-stage',
        mayaMood: 'shocked',
        topicLabel: 'Rotate 3D Model & Tap Markers',
        speechText:
          'Drag to orbit the 3D hardware under each lens, then click any glowing marker pin to log that physical defect!',
        highlightTerms: ['3D hardware', 'glowing marker pin'],
        accent: 'amber',
        preferredPlacement: 'right',
      },
      {
        id: 'wb-phys-telemetry',
        targetId: 'wb-telemetry-panel',
        fallbackTargetId: 'wb-schematic-stage',
        mayaMood: 'confident',
        topicLabel: 'OEM Spec vs. Measured Log',
        speechText:
          'Here we compare OEM Spec against Measured values side by side so we can pull logged defects in court!',
        highlightTerms: ['OEM Spec', 'Measured'],
        accent: 'amber',
        preferredPlacement: 'left',
      },
    ],
  },

  workbenchChemical: {
    id: 'workbenchChemical',
    tourTitle: 'Chemical Discrepancy Bench',
    finishLabel: 'Got it, Maya!',
    steps: [
      {
        id: 'wb-chem-overlay-btn',
        targetId: 'wb-overlay-btn',
        mayaMood: 'confident',
        topicLabel: 'Run Report vs. Raw Overlay',
        speechText:
          'Hit Run Report vs. Raw Overlay to plot our raw lab readings directly over the plant’s QA certificate!',
        highlightTerms: ['Run Report vs. Raw Overlay'],
        accent: 'cyan',
        preferredPlacement: 'bottom',
      },
      {
        id: 'wb-chem-chart',
        targetId: 'wb-overlay-chart',
        mayaMood: 'thinking',
        topicLabel: 'Compare Dual-Trace Peaks',
        speechText:
          'Dashed amber shows what the report claimed; solid cyan or crimson shows raw truth. Tap any peak to focus!',
        highlightTerms: ['dashed amber', 'solid cyan or crimson'],
        accent: 'cyan',
        preferredPlacement: 'bottom',
      },
      {
        id: 'wb-chem-table',
        targetId: 'wb-discrepancy-table',
        mayaMood: 'shocked',
        topicLabel: 'Audit Safety Spec Matrix',
        speechText:
          'This matrix lines up Plant Report, Raw Measured, and Safety Spec. Click any row for the full breakdown.',
        highlightTerms: ['Plant Report', 'Raw Measured', 'Safety Spec'],
        accent: 'cyan',
        preferredPlacement: 'right',
      },
      {
        id: 'wb-chem-flag',
        targetId: 'wb-flag-violation-btn',
        fallbackTargetId: 'wb-discrepancy-panel',
        mayaMood: 'confident',
        topicLabel: 'Flag Safety Violations',
        speechText:
          'Spot a forged number or safety breach? Hit Flag Safety Violation to lock that raw proof in for court!',
        highlightTerms: ['Flag Safety Violation'],
        accent: 'cyan',
        preferredPlacement: 'left',
      },
    ],
  },

  crossExam: {
    id: 'crossExam',
    tourTitle: 'Cross-Examination',
    finishLabel: 'Let us do this!',
    steps: [
      {
        id: 'ce-statement',
        targetId: 'ce-statement',
        mayaMood: 'thinking',
        topicLabel: 'Read the Testimony',
        speechText:
          'Read each numbered claim carefully—watch for shaky times, temperatures, chemical figures, or excuses.',
        highlightTerms: ['numbered claim', 'shaky times, temperatures'],
        accent: 'amber',
        preferredPlacement: 'top',
      },
      {
        id: 'ce-nav',
        targetId: 'ce-nav',
        mayaMood: 'neutral',
        topicLabel: 'Cycle Statements',
        speechText:
          'Use Prev and Next to flip through the testimony anytime—witnesses often contradict an earlier line!',
        highlightTerms: ['Prev', 'Next'],
        accent: 'amber',
        preferredPlacement: 'top',
      },
      {
        id: 'ce-hold-it',
        targetId: 'ce-hold-it',
        mayaMood: 'confident',
        topicLabel: 'Press for Details',
        speechText:
          'Claim sounds slippery? Hit Press to shout HOLD IT!—it costs zero Credibility and can force a new statement!',
        highlightTerms: ['Press', 'HOLD IT!', 'zero Credibility'],
        accent: 'amber',
        preferredPlacement: 'top',
      },
      {
        id: 'ce-objection',
        targetId: 'ce-objection',
        mayaMood: 'confident',
        topicLabel: 'Present Contradicting Proof',
        speechText:
          'Spot a flat-out lie? Stay on that exact statement, hit Present, and slam the proof with OBJECTION!',
        highlightTerms: ['exact statement', 'Present', 'OBJECTION!'],
        accent: 'amber',
        preferredPlacement: 'top',
      },
    ],
  },
};

export const SHARED_INVESTIGATION_TUTORIAL: DialogueLine[] = [
  {
    id: 'shared-tut-inv-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Use Examine to check key equipment and documents around each plant area.',
    highlightTerms: ['Examine'],
  },
  {
    id: 'shared-tut-inv-2',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Switch to Talk to question witnesses, or use Move to travel between unlocked rooms.',
    highlightTerms: ['Talk', 'Move'],
  },
  {
    id: 'shared-tut-inv-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Open the Case File anytime to review Evidence and Profiles, or click Ask Maya for a tip!',
    highlightTerms: ['Case File', 'Ask Maya'],
  },
];

export const SHARED_FORENSIC_LAB_TUTORIAL: DialogueLine[] = [
  {
    id: 'shared-tut-lab-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Open the Forensic Lab to inspect physical Evidence in 3D and run lab instruments.',
    highlightTerms: ['Forensic Lab'],
  },
  {
    id: 'shared-tut-lab-2',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Rotate objects front and back, flag unusual lab peaks, and link matching MSDS sheets.',
    highlightTerms: ['MSDS'],
  },
  {
    id: 'shared-tut-lab-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Every clue you verify here unlocks stronger facts for the CSB Safety Hearing!',
    highlightTerms: ['CSB Safety Hearing'],
  },
];

export const SHARED_COURTROOM_TUTORIAL: DialogueLine[] = [
  {
    id: 'shared-tut-ce-1',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Now it is our turn! Flip through the witness testimony with Prev and Next.',
    highlightTerms: ['Prev', 'Next'],
  },
  {
    id: 'shared-tut-ce-2',
    speakerId: 'maya',
    mood: 'thinking',
    style: 'speech',
    text: 'Hit Press to shout HOLD IT! for extra details—it costs zero Credibility.',
    highlightTerms: ['Press', 'HOLD IT!', 'zero Credibility'],
  },
  {
    id: 'shared-tut-ce-3',
    speakerId: 'maya',
    mood: 'confident',
    style: 'speech',
    text: 'Spot a direct contradiction? Stay on that line, hit Present, and slam the Exhibit with OBJECTION!',
    highlightTerms: ['Present', 'OBJECTION!'],
  },
];


