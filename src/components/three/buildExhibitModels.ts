import * as THREE from 'three';
import type { CaseId, InspectionModelType } from '../../types/game';
import type { BuiltExhibit3D } from './exhibitPrimitives';

export type { BuiltExhibit3D, ClueAnchor3D } from './exhibitPrimitives';

export type CaseExhibitModelBuilder = (
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
) => BuiltExhibit3D | null;

const registeredCaseBuilders = new Map<CaseId, CaseExhibitModelBuilder>();

/** Registers a lazily loaded case's 3D exhibit model builder (Data Saver Mode). */
export function registerCaseExhibitModelBuilder(
  caseId: CaseId,
  builder: CaseExhibitModelBuilder
): void {
  registeredCaseBuilders.set(caseId, builder);
}

/** Lightweight neutral fallback if a 3D exhibit is requested before its case chunk finishes registering. */
function buildMinimalFallbackExhibit(): BuiltExhibit3D {
  const group = new THREE.Group();
  const geo = new THREE.BoxGeometry(1.7, 2.2, 0.14);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.6,
    metalness: 0.15,
  });
  const mesh = new THREE.Mesh(geo, mat);
  group.add(mesh);

  return {
    group,
    hitTargets: [],
    clueAnchors: [],
    defaultCameraPos: new THREE.Vector3(0, 0.08, 4.1),
    backCameraPos: new THREE.Vector3(0, 0.08, -4.1),
    minDistance: 2.2,
    maxDistance: 6.5,
    dispose: () => {
      geo.dispose();
      mat.dispose();
    },
  };
}

export function buildExhibitModel(
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D {
  for (const builder of registeredCaseBuilders.values()) {
    const built = builder(modelId, maxAnisotropy, isSoftwareGl);
    if (built) return built;
  }
  return buildMinimalFallbackExhibit();
}
