import type { LabEquipmentId } from '../types/game';

export interface LabEquipmentInfo {
  id: LabEquipmentId;
  name: string;
  category: string;
  description: string;
  accent: 'cyan' | 'emerald' | 'violet';
}

/**
 * Spoiler-free capability descriptions for analytical lab instruments.
 * Strictly describes what each instrument can measure and do — never reveals
 * case names, unit tags, suspect compounds, or investigation outcomes.
 */
export const LAB_EQUIPMENT_CATALOG: Record<LabEquipmentId, LabEquipmentInfo> = {
  gcms: {
    id: 'gcms',
    name: 'GC-MS Analyzer',
    category: 'Chromatography & Mass Spectrometry',
    description:
      'Separates chemical mixtures by boiling point and identifies each compound by its molecular mass signature. Lets you run chromatogram sweeps, inspect peaks, and cross-check compounds against safety data sheets.',
    accent: 'cyan',
  },
  assays: {
    id: 'assays',
    name: 'Bench Chemical Assays',
    category: 'Wet-Chemistry & Physical Testing',
    description:
      'Runs quick lab-bench chemical tests—such as moisture checks, color-change spot tests, and UV glow checks—to see whether a liquid sample meets standard operating limits.',
    accent: 'emerald',
  },
  ftir: {
    id: 'ftir',
    name: 'FTIR Spectrometer',
    category: 'Infrared Spectroscopy',
    description:
      'Shines infrared light through a sample to measure which frequencies each chemical absorbs. Compares the sample curve against a clean reference baseline to spot foreign compounds.',
    accent: 'violet',
  },
  workbench: {
    id: 'workbench',
    name: 'Physical & Chemical Lab Workbench',
    category: 'Hardware Failure & Report Discrepancy Audit',
    description:
      'Inspects damaged plant valves, seals, and gaskets under macro, metallurgy, and caliper lenses, and overlays submitted QA reports against raw laboratory chromatograms to flag safety violations.',
    accent: 'cyan',
  },
};
