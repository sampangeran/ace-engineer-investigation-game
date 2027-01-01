/**
 * Shared Lab Instrument <-> MSDS Library Cross-Reference Engine.
 *
 * FORENSIC LAB CONSTITUTION (Enforced across Cases 01-04 and all future episodes via audit-hygiene Rule 16):
 *   1. Single-Purpose Non-Redundant Proof: Every active lab instrument holds a distinct evidentiary role;
 *      retired/redundant instruments are omitted from the case definition rather than left as dead tabs.
 *   2. Explicit In-Story Scientific Rationale: Whenever a new instrument debuts or a prior tool is skipped,
 *      Maya/Alex explain the real chemical-engineering reason in sample discovery or briefing dialogue.
 *   3. Mandatory Debut Briefing & Spotlight: Every newly unlocked instrument fires its forced intro briefing
 *      and interactive spotlight tour on first access.
 *   4. Lab-First Two-Way MSDS Cross-Referencing: Declaring `linkedMsdsId` (and optional `secondaryMsdsIds`)
 *      on GC-MS peaks, FTIR bands, or Bench Assays automatically enables:
 *      - "View [Formula] MSDS ↗" links from every active instrument
 *      - Zero-spoiler live lab comparison rows inside MSDS Library
 *      - Lab-first verification gating before cross-referencing an MSDS sheet to the Case File
 *   5. Unified 3D Hardware Workbench: Hardware items examined on the Physical Hardware Bench embed their
 *      interactive 3D model directly in the bench—never duplicating clues in the separate 3D Inspection tab.
 */

import type { CaseDefinition } from '../data/caseRegistry';
import type { MsdsRecord } from '../types/game';

export type LabSourceTab = 'gcms' | 'ftir' | 'assays';

export interface MsdsLabMatchItem {
  id: string;
  instrument: LabSourceTab;
  instrumentLabel: string;
  locationTag: string;
  title: string;
  measuredText: string;
  specText: string;
  isAnomalous: boolean;
  isLogged: boolean;
  isInstrumentRun: boolean;
  isSecondaryProof: boolean;
  targetTab: LabSourceTab;
}

export interface MsdsLabVerification {
  matches: MsdsLabMatchItem[];
  requiredMatches: MsdsLabMatchItem[];
  loggedRequiredCount: number;
  hasVerifiedLabMatch: boolean;
  recommendedJumpTab: LabSourceTab | null;
  lockReasonText: string | null;
}

export interface MsdsLabProgressContext {
  caseDef: CaseDefinition;
  msdsRecord: MsdsRecord;
  unlockedTools: {
    gcms: boolean;
    ftir: boolean;
    assays: boolean;
  };
  chromatogramRan: boolean;
  flaggedPeakIds: string[];
  ftirRan: boolean;
  flaggedFtirBandIds: string[];
  completedAssayIds: string[];
}

export function getLabTabDisplayName(tab: LabSourceTab): string {
  switch (tab) {
    case 'gcms':
      return 'GC-MS Analyzer';
    case 'ftir':
      return 'FTIR Spectrometer';
    case 'assays':
      return 'Bench Assays';
  }
}

export function getLabTabShortName(tab: LabSourceTab): string {
  switch (tab) {
    case 'gcms':
      return 'GC-MS';
    case 'ftir':
      return 'FTIR';
    case 'assays':
      return 'Bench Assays';
  }
}

/**
 * Resolves the primary MSDS record linked to a lab peak, FTIR band, or Bench Assay.
 */
export function getLinkedMsdsRecord(
  msdsRecords: MsdsRecord[],
  linkedMsdsId?: string
): MsdsRecord | null {
  if (!linkedMsdsId) return null;
  return msdsRecords.find((rec) => rec.id === linkedMsdsId) ?? null;
}

/**
 * Derives all active lab evidence comparisons and lab-first verification state
 * for a given MSDS safety sheet against the case's unlocked lab instruments.
 */
export function resolveMsdsLabVerification(ctx: MsdsLabProgressContext): MsdsLabVerification {
  const {
    caseDef,
    msdsRecord,
    unlockedTools,
    chromatogramRan,
    flaggedPeakIds,
    ftirRan,
    flaggedFtirBandIds,
    completedAssayIds,
  } = ctx;

  const matches: MsdsLabMatchItem[] = [];

  // 1. GC-MS Chromatogram Peaks
  if (unlockedTools.gcms && caseDef.gcmsPeaks.length > 0) {
    for (const peak of caseDef.gcmsPeaks) {
      const isPrimary = peak.linkedMsdsId === msdsRecord.id;
      const isSecondary = Boolean(peak.secondaryMsdsIds?.includes(msdsRecord.id));
      if (!isPrimary && !isSecondary) continue;

      matches.push({
        id: `gcms:${peak.id}`,
        instrument: 'gcms',
        instrumentLabel: 'GC-MS',
        locationTag: `RT ${peak.retentionTimeMin.toFixed(2)} min`,
        title: peak.compoundName,
        measuredText: `${peak.measuredConc.toFixed(peak.unit === 'ppm' ? 1 : 2)} ${peak.unit}`,
        specText: `${peak.specConc.toFixed(peak.unit === 'ppm' ? 1 : 2)} ${peak.unit} spec`,
        isAnomalous: peak.isAnomalous,
        isLogged: peak.isAnomalous ? flaggedPeakIds.includes(peak.id) : chromatogramRan,
        isInstrumentRun: chromatogramRan,
        isSecondaryProof: isSecondary && !isPrimary,
        targetTab: 'gcms',
      });
    }
  }

  // 2. FTIR Spectrometer Absorption Bands
  if (unlockedTools.ftir && caseDef.ftirBands.length > 0) {
    for (const band of caseDef.ftirBands) {
      const isPrimary = band.linkedMsdsId === msdsRecord.id;
      const isSecondary = Boolean(band.secondaryMsdsIds?.includes(msdsRecord.id));
      if (!isPrimary && !isSecondary) continue;

      matches.push({
        id: `ftir:${band.id}`,
        instrument: 'ftir',
        instrumentLabel: 'FTIR',
        locationTag: `${band.wavenumberCm1} cm⁻¹`,
        title: band.functionalGroup,
        measuredText: `${band.sampleTransmittance}% T`,
        specText: `${band.refTransmittance}% T ref`,
        isAnomalous: band.isAnomalous,
        isLogged: band.isAnomalous ? flaggedFtirBandIds.includes(band.id) : ftirRan,
        isInstrumentRun: ftirRan,
        isSecondaryProof: isSecondary && !isPrimary,
        targetTab: 'ftir',
      });
    }
  }

  // 3. Bench Chemical Assays
  if (unlockedTools.assays && caseDef.benchAssays.length > 0) {
    for (const assay of caseDef.benchAssays) {
      const isPrimary = assay.linkedMsdsId === msdsRecord.id;
      const isSecondary = Boolean(assay.secondaryMsdsIds?.includes(msdsRecord.id));
      if (!isPrimary && !isSecondary) continue;

      const isCompleted = completedAssayIds.includes(assay.id);
      const measuredWithUnit = assay.sampleMeasured.includes(assay.unit)
        ? assay.sampleMeasured
        : `${assay.sampleMeasured} ${assay.unit}`;
      const specWithUnit = assay.specLimit.includes(assay.unit)
        ? assay.specLimit
        : `${assay.specLimit} ${assay.unit}`;

      matches.push({
        id: `assays:${assay.id}`,
        instrument: 'assays',
        instrumentLabel: 'BENCH ASSAY',
        locationTag: assay.methodTag,
        title: assay.name,
        measuredText: measuredWithUnit,
        specText: `Spec ${specWithUnit}`,
        isAnomalous: true,
        isLogged: isCompleted,
        isInstrumentRun: isCompleted,
        isSecondaryProof: isSecondary && !isPrimary,
        targetTab: 'assays',
      });
    }
  }

  const requiredMatches = matches.filter((m) => m.isAnomalous);
  const loggedRequiredCount = requiredMatches.filter((m) => m.isLogged).length;
  const hasVerifiedLabMatch = requiredMatches.length === 0 || loggedRequiredCount > 0;

  const firstUnloggedRequired = requiredMatches.find((m) => !m.isLogged);
  const recommendedJumpTab =
    firstUnloggedRequired?.targetTab ?? requiredMatches[0]?.targetTab ?? matches[0]?.targetTab ?? null;

  let lockReasonText: string | null = null;
  if (!hasVerifiedLabMatch && requiredMatches.length > 0) {
    const distinctTabs = Array.from(new Set(requiredMatches.map((m) => m.targetTab)));
    if (distinctTabs.length === 1) {
      const onlyTab = distinctTabs[0];
      if (onlyTab === 'ftir') {
        lockReasonText = 'Flag matching FTIR band to cross-reference';
      } else if (onlyTab === 'assays') {
        lockReasonText = 'Run matching Bench Assay to cross-reference';
      } else {
        lockReasonText = 'Flag matching GC-MS peak to cross-reference';
      }
    } else {
      const tabNames = distinctTabs.map(getLabTabShortName).join(' or ');
      lockReasonText = `Log matching ${tabNames} finding to cross-reference`;
    }
  }

  return {
    matches,
    requiredMatches,
    loggedRequiredCount,
    hasVerifiedLabMatch,
    recommendedJumpTab,
    lockReasonText,
  };
}
