import type { InspectionModelType } from '../../types/game';
import { buildCase01ExhibitModel, buildFallbackResidueScanModel } from './case01Models';
import { buildCase02ExhibitModel } from './case02Models';
import { buildCase03ExhibitModel } from './case03Models';
import { buildCase04ExhibitModel } from './case04Models';
import type { BuiltExhibit3D } from './exhibitPrimitives';

export type { BuiltExhibit3D, ClueAnchor3D } from './exhibitPrimitives';

export function buildExhibitModel(
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D {
  return (
    buildCase01ExhibitModel(modelId, maxAnisotropy, isSoftwareGl) ??
    buildCase02ExhibitModel(modelId, maxAnisotropy, isSoftwareGl) ??
    buildCase03ExhibitModel(modelId, maxAnisotropy, isSoftwareGl) ??
    buildCase04ExhibitModel(modelId, maxAnisotropy, isSoftwareGl) ??
    buildFallbackResidueScanModel(maxAnisotropy)
  );
}
