import * as THREE from 'three';
import type { InspectionModelType } from '../../types/game';
import {
  type BuiltExhibit3D,
  addAluminumCrimpCap,
  buildTwoSidedDocumentModel,
  canvasRectToPlaneLocal,
  createChamferedTagShape,
  createInvisibleHitZone,
  createRoundedRectShape,
  makeCanvasTexture,
} from './exhibitPrimitives';

class HelicalSpringCurve extends THREE.Curve<THREE.Vector3> {
  private radius: number;
  private height: number;
  private turns: number;

  constructor(radius: number, height: number, turns: number) {
    super();
    this.radius = radius;
    this.height = height;
    this.turns = turns;
  }

  getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const angle = t * Math.PI * 2 * this.turns;
    const x = Math.cos(angle) * this.radius;
    const z = Math.sin(angle) * this.radius;
    const y = -this.height / 2 + t * this.height;
    return optionalTarget.set(x, y, z);
  }
}

export function buildCase04ExhibitModel(
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D | null {
  switch (modelId) {
    case 'c4_flush_valve_3d': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // Warm brass/bronze cross-tee valve body + brushed silver top bonnet & left seal collar (matches thumbnail!)
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xc2934b,
        roughness: 0.34,
        metalness: 0.82,
      });
      const darkBrassMat = new THREE.MeshStandardMaterial({
        color: 0x8f6528,
        roughness: 0.44,
        metalness: 0.78,
      });
      const silverMat = new THREE.MeshStandardMaterial({
        color: 0xcbd5e1,
        roughness: 0.24,
        metalness: 0.88,
      });
      const oRingMat = new THREE.MeshStandardMaterial({
        color: 0x111827,
        roughness: 0.65,
        metalness: 0.08,
      });
      const scoreMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0x78350f,
        emissiveIntensity: 0.3,
        roughness: 0.24,
        metalness: 0.88,
      });
      materials.push(brassMat, darkBrassMat, silverMat, oRingMat, scoreMat);

      // 1. 4-way Brass Cross-Tee Body
      const horizBodyGeo = new THREE.CylinderGeometry(0.46, 0.46, 1.85, 36);
      horizBodyGeo.rotateZ(Math.PI / 2);
      const vertBodyGeo = new THREE.CylinderGeometry(0.46, 0.46, 1.80, 36);
      const coreHubGeo = new THREE.SphereGeometry(0.56, 32, 24);
      const hexUnionGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.32, 6);
      const pipeEndGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.36, 32);
      const boreHoleGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.38, 24);
      geometries.push(horizBodyGeo, vertBodyGeo, coreHubGeo, hexUnionGeo, pipeEndGeo, boreHoleGeo);

      group.add(new THREE.Mesh(horizBodyGeo, brassMat));
      group.add(new THREE.Mesh(vertBodyGeo, brassMat));
      group.add(new THREE.Mesh(coreHubGeo, brassMat));

      // Right brass hex union nut + open port bore
      const rightHex = new THREE.Mesh(hexUnionGeo, darkBrassMat);
      rightHex.rotation.z = Math.PI / 2;
      rightHex.position.x = 0.96;
      const rightPipe = new THREE.Mesh(pipeEndGeo, brassMat);
      rightPipe.rotation.z = Math.PI / 2;
      rightPipe.position.x = 1.24;
      const rightBore = new THREE.Mesh(boreHoleGeo, oRingMat);
      rightBore.rotation.z = Math.PI / 2;
      rightBore.position.x = 1.26;
      group.add(rightHex, rightPipe, rightBore);

      // Bottom brass hex union nut + open port bore
      const botHex = new THREE.Mesh(hexUnionGeo, darkBrassMat);
      botHex.position.y = -0.92;
      const botPipe = new THREE.Mesh(pipeEndGeo, brassMat);
      botPipe.position.y = -1.20;
      const botBore = new THREE.Mesh(boreHoleGeo, oRingMat);
      botBore.position.y = -1.22;
      group.add(botHex, botPipe, botBore);

      // 2. Top Brushed-Silver Hex Nut + Hollow Cylindrical Bonnet + Twisted Drive Stem (Workbench Defects: c4_def_fv_wrench + c4_def_fv_twist)
      const topHex = new THREE.Mesh(hexUnionGeo, silverMat);
      topHex.position.y = 0.84;
      topHex.userData.clueId = 'c4_def_fv_wrench';
      const bonnetWallGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.68, 36, 1, true);
      const bonnetRimGeo = new THREE.TorusGeometry(0.43, 0.045, 14, 36);
      bonnetRimGeo.rotateX(Math.PI / 2);
      const stemGeo = new THREE.BoxGeometry(0.28, 0.72, 0.28);
      const wrenchRingGeo = new THREE.TorusGeometry(0.26, 0.048, 12, 32);
      wrenchRingGeo.rotateX(Math.PI / 2);
      geometries.push(bonnetWallGeo, bonnetRimGeo, stemGeo, wrenchRingGeo);

      const bonnetWall = new THREE.Mesh(bonnetWallGeo, silverMat);
      bonnetWall.position.y = 1.32;
      const bonnetRim = new THREE.Mesh(bonnetRimGeo, silverMat);
      bonnetRim.position.y = 1.66;
      group.add(topHex, bonnetWall, bonnetRim);

      const stem = new THREE.Mesh(stemGeo, scoreMat);
      stem.position.y = 1.56;
      stem.rotation.y = 0.42; // 24-degree torsional twist from cheater bar
      stem.rotation.z = 0.08;
      stem.userData.clueId = 'c4_def_fv_twist';
      const wrenchRing = new THREE.Mesh(wrenchRingGeo, scoreMat);
      wrenchRing.position.y = 1.36;
      wrenchRing.userData.clueId = 'c4_def_fv_wrench';
      group.add(stem, wrenchRing);
      hitTargets.push(topHex, stem, wrenchRing);

      // 3. Left Port Brushed-Silver Machined Seal Collar with Twin Black O-Ring Grooves (Workbench Defect: c4_def_fv_seal)
      const collarTex = makeCanvasTexture(512, 256, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, w, 54);
        ctx.fillStyle = '#f59e0b';
        ctx.font = 'bold 28px "JetBrains Mono", monospace';
        ctx.fillText('FV-904 · SEAL FLUSH COLLAR', 20, 38);
        // Deep wrench gouges
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 10;
        for (let i = 0; i < 4; i++) {
          ctx.beginPath();
          ctx.moveTo(40 + i * 95, 92);
          ctx.lineTo(145 + i * 95, 214);
          ctx.stroke();
        }
        ctx.fillStyle = '#991b1b';
        ctx.font = 'bold 28px "JetBrains Mono", monospace';
        ctx.fillText('COLLAR CRUSHED · -1.4 MM', 22, 238);
      });
      textures.push(collarTex);

      const sealCollarGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.72, 36);
      sealCollarGeo.rotateZ(Math.PI / 2);
      const sealCollarMat = new THREE.MeshStandardMaterial({
        map: collarTex,
        roughness: 0.34,
        metalness: 0.65,
      });
      const oRingGeo = new THREE.TorusGeometry(0.465, 0.045, 14, 36);
      oRingGeo.rotateY(Math.PI / 2);
      geometries.push(sealCollarGeo, oRingGeo);
      materials.push(sealCollarMat);

      const sealCollar = new THREE.Mesh(sealCollarGeo, sealCollarMat);
      sealCollar.position.set(-1.16, 0, 0);
      sealCollar.userData.clueId = 'c4_def_fv_seal';
      group.add(sealCollar);
      hitTargets.push(sealCollar);

      [-1.02, -1.30].forEach((ox) => {
        const ring = new THREE.Mesh(oRingGeo, oRingMat);
        ring.position.set(ox, 0, 0);
        ring.userData.clueId = 'c4_def_fv_seal';
        group.add(ring);
        hitTargets.push(ring);
      });

      const wrenchHit = createInvisibleHitZone(
        'c4_def_fv_wrench',
        1.15,
        0.75,
        1.15,
        [0, 1.05, 0],
        geometries,
        materials
      );
      const stemHit = createInvisibleHitZone(
        'c4_def_fv_twist',
        1.05,
        0.95,
        1.05,
        [0, 1.56, 0],
        geometries,
        materials
      );
      const collarHit = createInvisibleHitZone(
        'c4_def_fv_seal',
        1.1,
        1.15,
        1.15,
        [-1.16, 0, 0],
        geometries,
        materials
      );
      group.add(wrenchHit, stemHit, collarHit);
      hitTargets.push(wrenchHit, stemHit, collarHit);
      group.position.y = -0.18;

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c4_def_fv_wrench',
            position: new THREE.Vector3(0.0, 0.94, 0.62),
            normal: new THREE.Vector3(0, 0.25, 0.97).normalize(),
            visibilityDotThreshold: 0.05,
          },
          {
            clueId: 'c4_def_fv_twist',
            position: new THREE.Vector3(0.0, 1.66, 0.34),
            normal: new THREE.Vector3(0, 0.3, 0.95).normalize(),
            visibilityDotThreshold: 0.05,
          },
          {
            clueId: 'c4_def_fv_seal',
            position: new THREE.Vector3(-1.16, 0.0, 0.49),
            normal: new THREE.Vector3(-0.35, 0, 0.94).normalize(),
            visibilityDotThreshold: -0.1,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.75, 0.65, 4.75),
        backCameraPos: new THREE.Vector3(-1.25, -0.2, -4.55),
        minDistance: 2.6,
        maxDistance: 7.4,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c4_shift_strip':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'strip_roll_unrolled',
          boardColor: 0xe2e8f0,
          accentHex: '#ef4444',
          showRedTrace: true,
          frontHeader: 'APEX ELASTOMERS · CSTR-9 BARRIER SEAL',
          frontTitle: 'Flush Pressure Strip-Chart',
          frontSubtitle: 'September 22, 2024 · 11:00 PM – 12:10 AM',
          frontRows: [
            '11:00 PM   SEAL FLUSH: 88.2 psi · NORMAL',
            '11:30 PM   SEAL FLUSH: 87.9 psi · NORMAL',
            '11:44 PM   SEAL FLUSH: 41.0 psi · SHARP DROP',
            '11:51 PM   SEAL FLUSH: 18.4 psi · STARVED',
            '11:58 PM   SEAL EXCURSION · ALARM TRIP',
          ],
          frontCalloutTitle: '14-MINUTE EARLY FLUSH COLLAPSE:',
          frontCalloutLines: [
            'Flush pressure plunged from 88 to 41 psi',
            'at 11:44 PM — fourteen minutes BEFORE',
            'the midnight seal excursion alarm!',
          ],
          frontClueId: 'c4_clue_strip_drop',
          backHeader: 'DCS BACKUP TAPE · REVERSE MARGIN',
          backTitle: 'Auxiliary Alarm Relay Log',
          backRows: [
            '11:44:08 PM  FV-904 FLOW LOW (SILENCED)',
            '11:44:19 PM  MANUAL STEM STOP ENGAGED',
            '11:57:04 PM  QV-912 QUENCH OPENED',
            '11:58:11 PM  MAIN SEAL HIGH-TEMP TRIP',
            'NOTE: Backup tape bypasses deck console.',
          ],
          backStamp: '11:44 PM · PRE-MIDNIGHT DROP',
          backClueId: 'c4_clue_strip_back',
        },
        maxAnisotropy
      );
    case 'c4_prv_spring_3d': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      const darkSteelMat = new THREE.MeshStandardMaterial({
        color: 0x4b5563,
        roughness: 0.34,
        metalness: 0.86,
      });
      const brassCapMat = new THREE.MeshStandardMaterial({
        color: 0xd4a030,
        roughness: 0.26,
        metalness: 0.88,
      });
      const brassShimMat = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0x78350f,
        emissiveIntensity: 0.32,
        roughness: 0.22,
        metalness: 0.92,
      });
      materials.push(darkSteelMat, brassCapMat, brassShimMat);

      // 1. Continuous helical dark-steel coil spring via TubeGeometry (matches Case File thumbnail!)
      const helix = new HelicalSpringCurve(0.58, 1.84, 5.75);
      const springGeo = new THREE.TubeGeometry(helix, 160, 0.105, 16, false);
      geometries.push(springGeo);
      const springMesh = new THREE.Mesh(springGeo, darkSteelMat);
      springMesh.position.y = -0.04;
      springMesh.userData.clueId = 'c4_def_prv_setpoint';
      group.add(springMesh);
      hitTargets.push(springMesh);

      // 2. Wide flat gold/brass circular top washer cap + hexagonal brass bolt head (matches thumbnail!)
      const washerGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.16, 44);
      const hexBoltGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 6);
      geometries.push(washerGeo, hexBoltGeo);

      const topWasher = new THREE.Mesh(washerGeo, brassCapMat);
      topWasher.position.y = 0.96;
      const topHexBolt = new THREE.Mesh(hexBoltGeo, brassCapMat);
      topHexBolt.position.y = 1.15;
      group.add(topWasher, topHexBolt);

      // 3. Unauthorized +6.5 mm solid brass preload shim wedged under the lower coil seat (Workbench Defect: c4_def_prv_shim)
      const shimTex = makeCanvasTexture(512, 160, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#d97706';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#451a03';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.fillText('NON-OEM BRASS SHIM +6.5mm', 20, 68);
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 28px "JetBrains Mono", monospace';
        ctx.fillText('LIFT RAISED: 90 -> 118 PSI', 20, 122);
      });
      textures.push(shimTex);
      const shimGeo = new THREE.CylinderGeometry(0.76, 0.76, 0.26, 40);
      const shimFaceMat = new THREE.MeshStandardMaterial({
        map: shimTex,
        roughness: 0.25,
        metalness: 0.85,
      });
      geometries.push(shimGeo);
      materials.push(shimFaceMat);
      const shimMesh = new THREE.Mesh(shimGeo, [shimFaceMat, brassShimMat, brassShimMat]);
      shimMesh.position.y = -1.06;
      shimMesh.userData.clueId = 'c4_def_prv_shim';
      group.add(shimMesh);
      hitTargets.push(shimMesh);

      const shimHit = createInvisibleHitZone(
        'c4_def_prv_shim',
        1.75,
        0.58,
        1.75,
        [0, -1.06, 0],
        geometries,
        materials
      );
      const springHit = createInvisibleHitZone(
        'c4_def_prv_setpoint',
        1.45,
        1.55,
        1.45,
        [0, 0.0, 0],
        geometries,
        materials
      );
      group.add(shimHit, springHit);
      hitTargets.push(shimHit, springHit);

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c4_def_prv_shim',
            position: new THREE.Vector3(0.0, -1.06, 0.80),
            normal: new THREE.Vector3(0, 0, 1),
            visibilityDotThreshold: 0.05,
          },
          {
            clueId: 'c4_def_prv_setpoint',
            position: new THREE.Vector3(0.55, 0.06, 0.58),
            normal: new THREE.Vector3(0.45, 0, 0.89).normalize(),
            visibilityDotThreshold: 0.05,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.65, 0.45, 4.55),
        backCameraPos: new THREE.Vector3(-0.65, -0.15, -4.55),
        minDistance: 2.6,
        maxDistance: 7.0,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c4_styrene_vial_360': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // 1. Slender tall clear borosilicate crimp-top vial via LatheGeometry (matches Case File thumbnail!)
      const profile: THREE.Vector2[] = [
        new THREE.Vector2(0.0, -1.32),
        new THREE.Vector2(0.56, -1.32),
        new THREE.Vector2(0.65, -1.22),
        new THREE.Vector2(0.66, 0.66),
        new THREE.Vector2(0.62, 0.82),
        new THREE.Vector2(0.52, 0.94),
        new THREE.Vector2(0.45, 1.06),
        new THREE.Vector2(0.45, 1.22),
        new THREE.Vector2(0.39, 1.22),
      ];
      const bottleGeo = new THREE.LatheGeometry(profile, 48);
      const bottleMat = isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.12,
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xf1f5f9,
            roughness: 0.06,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.26,
            depthWrite: false,
          });
      geometries.push(bottleGeo);
      materials.push(bottleMat);
      const bottle = new THREE.Mesh(bottleGeo, bottleMat);
      bottle.renderOrder = 6;
      group.add(bottle);

      // 2. Clear pale golden-amber styrene monomer liquid (matches thumbnail warm gold column)
      const liquidGeo = new THREE.CylinderGeometry(0.59, 0.59, 1.24, 44);
      const liquidMat = new THREE.MeshStandardMaterial({
        color: 0xefc282,
        emissive: 0x5c360a,
        emissiveIntensity: 0.14,
        roughness: 0.18,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
      });
      geometries.push(liquidGeo);
      materials.push(liquidMat);
      const liquid = new THREE.Mesh(liquidGeo, liquidMat);
      liquid.position.y = -0.24;
      liquid.renderOrder = 2;
      group.add(liquid);

      // 3. Dark-slate/amber bottom pre-cured polymer gel plug layer (CLUE: c4_clue_vial_gel)
      const gelBaseGeo = new THREE.CylinderGeometry(0.58, 0.56, 0.42, 44);
      const gelMoundGeo = new THREE.SphereGeometry(0.42, 24, 18);
      gelMoundGeo.scale(1.05, 0.56, 0.62);
      const gelMat = new THREE.MeshStandardMaterial({
        color: 0x3b3d4a,
        emissive: 0x262118,
        emissiveIntensity: 0.22,
        roughness: 0.36,
      });
      geometries.push(gelBaseGeo, gelMoundGeo);
      materials.push(gelMat);
      const gelBase = new THREE.Mesh(gelBaseGeo, gelMat);
      gelBase.position.y = -1.04;
      gelBase.userData.clueId = 'c4_clue_vial_gel';
      gelBase.renderOrder = 1;
      const gelMound = new THREE.Mesh(gelMoundGeo, gelMat);
      gelMound.position.set(0, -0.82, -0.22);
      gelMound.userData.clueId = 'c4_clue_vial_gel';
      gelMound.renderOrder = 1;
      group.add(gelBase, gelMound);
      hitTargets.push(gelBase, gelMound);

      // 4. Brushed silver aluminum crimp seal cap with recessed septum ring (matches thumbnail!)
      addAluminumCrimpCap(group, geometries, materials, {
        y: 1.38,
        radius: 0.56,
        height: 0.36,
      });

      // 5. Compact rear upper batch tag on -Z so front borosilicate glass matches the clean thumbnail!
      const labelTex = makeCanvasTexture(512, 220, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(8, 8, w - 16, 56);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText('STYRENE FEED · CSTR-9', 22, 46);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 34px "Bricolage Grotesque", sans-serif';
        ctx.fillText('Batch #P9-2209', 22, 118);
        ctx.fillStyle = '#b45309';
        ctx.font = 'bold 24px "JetBrains Mono", monospace';
        ctx.fillText('SPEC: CLEAR WATER-WHITE', 22, 176);
      });
      textures.push(labelTex);
      const labelArc = Math.PI * 0.65;
      const labelGeo = new THREE.CylinderGeometry(0.672, 0.672, 0.42, 32, 1, true, Math.PI - labelArc / 2, labelArc);
      const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.72, side: THREE.DoubleSide });
      geometries.push(labelGeo);
      materials.push(labelMat);
      const label = new THREE.Mesh(labelGeo, labelMat);
      label.position.y = 0.40;
      label.renderOrder = 7;
      group.add(label);

      const hit = createInvisibleHitZone(
        'c4_clue_vial_gel',
        1.35,
        0.72,
        0.95,
        [0, -0.94, -0.25],
        geometries,
        materials
      );
      group.add(hit);
      hitTargets.push(hit);

      group.position.y = -0.08;

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c4_clue_vial_gel',
            position: new THREE.Vector3(0, -0.96, -0.68),
            normal: new THREE.Vector3(0, 0, -1),
            visibilityDotThreshold: 0.16,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.32, 0.25, 4.45),
        backCameraPos: new THREE.Vector3(-0.32, -0.1, -4.45),
        minDistance: 2.5,
        maxDistance: 7.0,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c4_qa_report':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'clipboard_butterfly',
          boardColor: 0x262f3b,
          accentHex: '#38bdf8',
          frontHeader: 'APEX ELASTOMERS QA · CERTIFICATE #P9-22',
          frontTitle: 'Batch #P9-2209 Monomer QA',
          frontSubtitle: 'Certified by Dr. Soren Lindqvist · 09:40 PM',
          frontRows: [
            'MONOMER: Styrene Feed Drum D-901',
            'TBC INHIBITOR: 15.0 ppm  (SPEC >= 12 ppm)',
            'CUMENE HYDROPEROXIDE: 0 ppm (ND)',
            'STYRENE DIMER: 0.1% wt  (SPEC < 0.5%)',
            'STATUS: CLEARED FOR CSTR-9 CHARGE',
          ],
          frontCalloutTitle: 'CLAIMED 15.0 PPM TBC STABILIZATION:',
          frontCalloutLines: [
            'Front certificate claims safe 15.0 ppm TBC',
            'and zero peroxide — flatly contradicting',
            'raw chromatogram traces from the lab!',
          ],
          frontClueId: 'c4_clue_qa_tbc',
          backHeader: 'PRINTER AUDIT FOOTER · REVERSE SHEET',
          backTitle: 'Late Reprint Smudge & Spooled Time',
          backRows: [
            'ORIGINAL PRINT: 09:40 PM (DELETED)',
            'REPRINT SPOOL:  10:34 PM · QA ANNEX PC-2',
            'OVERRIDE FLAG:  MANUAL VALUE ENTRY',
            'TONER SMEAR:    Fresh wet streak at margin',
            'NOTE: Certificate was altered 54 min later.',
          ],
          backStamp: 'REPRINTED 10:34 PM · ALTERED',
          backClueId: 'c4_clue_qa_reprint',
        },
        maxAnisotropy
      );
    case 'c4_keycard_log':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'spiral_logbook_badge',
          boardColor: 0x2b323c,
          accentHex: '#f59e0b',
          frontHeader: 'PLANT LOGBOOK · SECURITY ACCESS LEDGER',
          frontTitle: 'Night-Shift Badge Swipe Log',
          frontSubtitle: 'Polymerization Wing · Sep 22, 2024 (10:00 PM – 12:00 AM)',
          frontRows: [
            '10:15 PM  DOOR: LAB ANNEX   · BADGE: SL-104',
            '10:31 PM  DOOR: DECK NORTH  · BADGE: NC-218',
            '11:12 PM  DOOR: VALVE DECK  · BADGE: LA-409',
            '11:16 PM  DOOR: SEAL SHOP   · BADGE: LA-409',
            '11:56 PM  DOOR: QUENCH BAY  · BADGE: LA-409',
          ],
          frontCalloutTitle: '11:12 PM BADGE LA-409 ENTRY:',
          frontCalloutLines: [
            'Security badge LA-409 (Leo Alvarez)',
            'swiped onto the Valve Deck at 11:12 PM',
            'during the claimed empty-wing window!',
          ],
          frontClueId: 'c4_clue_key_swipe',
          backHeader: 'TOOL LOCKER CLIPBOARD · REVERSE SHEET',
          backTitle: 'Cheater Bar & Caliper Sign-Out',
          backRows: [
            '11:14 PM  ITEM: 24-in Valve Wrench Bar',
            'BORROWER: L. Alvarez (Badge LA-409)',
            'SIGNATURE: Heavy pressed pen stroke',
            'RETURNED: 11:49 PM (Not wiped clean)',
            'WITNESS INITIAL: M. Gallagher (Desk)',
          ],
          backStamp: 'TOOL SIGN-OUT · LA-409',
          backClueId: 'c4_clue_key_signout',
        },
        maxAnisotropy
      );
    case 'c4_quench_gasket_3d': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // 1. Flat red-orange circular flange gasket ring with 8 cleanly punched bolt holes (matches thumbnail!)
      const gasketShape = new THREE.Shape();
      gasketShape.absarc(0, 0, 1.42, 0, Math.PI * 2, false);

      // Large center bore hole
      const centerHole = new THREE.Path();
      centerHole.absarc(0, 0, 0.96, 0, Math.PI * 2, true);
      gasketShape.holes.push(centerHole);

      // 8 circular perimeter bolt holes evenly spaced around the red-orange flange ring
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
        const boltHole = new THREE.Path();
        boltHole.absarc(Math.cos(ang) * 1.19, Math.sin(ang) * 1.19, 0.115, 0, Math.PI * 2, true);
        gasketShape.holes.push(boltHole);
      }

      const outerFlangeGeo = new THREE.ExtrudeGeometry(gasketShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.018,
        bevelSegments: 2,
      });
      outerFlangeGeo.center();

      const redOrangeMat = new THREE.MeshStandardMaterial({
        color: 0xd94b2b,
        roughness: 0.56,
        metalness: 0.1,
      });
      geometries.push(outerFlangeGeo);
      materials.push(redOrangeMat);
      const outerFlangeMesh = new THREE.Mesh(outerFlangeGeo, redOrangeMat);
      outerFlangeMesh.userData.clueId = 'c4_def_qv_stroke';
      group.add(outerFlangeMesh);
      hitTargets.push(outerFlangeMesh);

      // 2. Dark charcoal-black inner PTFE/graphite seal ring nested cleanly inside the bore
      const innerShape = new THREE.Shape();
      innerShape.absarc(0, 0, 0.96, 0, Math.PI * 2, false);
      const innerHole = new THREE.Path();
      innerHole.absarc(0, 0, 0.72, 0, Math.PI * 2, true);
      innerShape.holes.push(innerHole);

      const innerRingGeo = new THREE.ExtrudeGeometry(innerShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.016,
        bevelSize: 0.016,
        bevelSegments: 2,
      });
      innerRingGeo.center();

      const darkSealMat = new THREE.MeshStandardMaterial({
        color: 0x222831,
        roughness: 0.42,
        metalness: 0.24,
      });
      geometries.push(innerRingGeo);
      materials.push(darkSealMat);
      const innerRing = new THREE.Mesh(innerRingGeo, darkSealMat);
      innerRing.userData.clueId = 'c4_def_qv_ccw';
      group.add(innerRing);
      hitTargets.push(innerRing);

      // 3. Curved CCW emergency quench shear scuff & graphite tear band directly on upper seal face (Workbench Defect: c4_def_qv_ccw)
      const scuffTex = makeCanvasTexture(768, 768, maxAnisotropy, (ctx, w, h) => {
        ctx.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        // Bright CCW shear streaks along the upper arc of the dark inner sealing ring
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.arc(cx, cy, 315, Math.PI * 1.18, Math.PI * 1.82);
        ctx.stroke();

        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(cx, cy, 294, Math.PI * 1.24, Math.PI * 1.76);
        ctx.stroke();

        ctx.save();
        ctx.fillStyle = '#fef3c7';
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('QV-912 · CCW OPEN TEAR (11:57 PM)', cx, 118);
        ctx.restore();
      });
      textures.push(scuffTex);

      const scuffRingGeo = new THREE.RingGeometry(0.72, 0.96, 56);
      const scuffRingMat = new THREE.MeshStandardMaterial({
        map: scuffTex,
        transparent: true,
        roughness: 0.35,
        metalness: 0.2,
        side: THREE.DoubleSide,
      });
      geometries.push(scuffRingGeo);
      materials.push(scuffRingMat);
      const scuffFace = new THREE.Mesh(scuffRingGeo, scuffRingMat);
      scuffFace.position.z = 0.132;
      scuffFace.userData.clueId = 'c4_def_qv_ccw';
      group.add(scuffFace);
      hitTargets.push(scuffFace);

      const ccwHit = createInvisibleHitZone(
        'c4_def_qv_ccw',
        1.55,
        0.78,
        0.55,
        [0, 0.84, 0.08],
        geometries,
        materials
      );
      const strokeHit = createInvisibleHitZone(
        'c4_def_qv_stroke',
        1.1,
        1.1,
        0.55,
        [0.82, -0.74, 0.08],
        geometries,
        materials
      );
      group.add(ccwHit, strokeHit);
      hitTargets.push(ccwHit, strokeHit);

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c4_def_qv_ccw',
            position: new THREE.Vector3(0, 0.84, 0.18),
            normal: new THREE.Vector3(0, 0.12, 0.99).normalize(),
            visibilityDotThreshold: 0.05,
          },
          {
            clueId: 'c4_def_qv_stroke',
            position: new THREE.Vector3(0.86, -0.76, 0.16),
            normal: new THREE.Vector3(0.18, -0.15, 0.97).normalize(),
            visibilityDotThreshold: 0.05,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.45, 0.35, 4.35),
        backCameraPos: new THREE.Vector3(-0.45, 0.25, -4.35),
        minDistance: 2.5,
        maxDistance: 6.8,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c4_lockout_tag': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // 1. Chamfered-top red-and-white diagonal hazard-striped lockout tag (matches Case File thumbnail!)
      const tagW = 1.56;
      const tagH = 2.40;
      const tagShape = createChamferedTagShape(tagW, tagH, 0.36, 0.10);
      const eyeletHole = new THREE.Path();
      eyeletHole.absarc(0, tagH / 2 - 0.28, 0.105, 0, Math.PI * 2, true);
      tagShape.holes.push(eyeletHole);

      const cardGeo = new THREE.ExtrudeGeometry(tagShape, {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
      });
      cardGeo.center();
      const tagEdgeMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.55 });
      geometries.push(cardGeo);
      materials.push(tagEdgeMat);

      const cardGroup = new THREE.Group();
      cardGroup.position.set(-0.34, -0.22, 0);
      cardGroup.add(new THREE.Mesh(cardGeo, tagEdgeMat));

      // Front texture: red & white diagonal hazard stripes + bold red LOCKOUT pill + trembling signature
      const frontTex = makeCanvasTexture(512, 768, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);

        // Diagonal crimson-and-white hazard stripe border
        ctx.save();
        ctx.fillStyle = '#c82828';
        for (let sx = -h; sx < w + h; sx += 72) {
          ctx.beginPath();
          ctx.moveTo(sx, 0);
          ctx.lineTo(sx + 34, 0);
          ctx.lineTo(sx + 34 - h * 0.55, h);
          ctx.lineTo(sx - h * 0.55, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Inner white content panel with clean border
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(36, 152, w - 72, h - 196);
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = 6;
        ctx.strokeRect(36, 152, w - 72, h - 196);

        // Bold red LOCKOUT header badge
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(62, 174, w - 124, 96);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 48px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOCKOUT', w / 2, 238);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 42px "Bricolage Grotesque", sans-serif';
        ctx.fillText('TAG #LOTO-912', w / 2, 326);
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText('VALVE: FV-904 / CSTR-9', w / 2, 376);

        // Trembling double-stroke signature box (CLUE: c4_clue_tag_pen)
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 6;
        ctx.strokeRect(58, 412, w - 116, 158);
        ctx.fillStyle = '#1d4ed8';
        ctx.font = 'italic bold 40px "Bricolage Grotesque", sans-serif';
        ctx.fillText('L. Alvarez', w / 2 - 4, 482);
        ctx.fillStyle = 'rgba(29, 78, 216, 0.45)';
        ctx.fillText('L. Alvarez', w / 2 + 6, 488);
        ctx.fillStyle = '#991b1b';
        ctx.font = 'bold 22px "JetBrains Mono", monospace';
        ctx.fillText('TREMBLING DOUBLE STROKE', w / 2, 544);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 24px "JetBrains Mono", monospace';
        ctx.fillText('11:17 PM · SEP 22, 2024', w / 2, 624);
        ctx.fillStyle = '#dc2626';
        ctx.fillText('BOTTOM CORNER TORN OFF', w / 2, 682);
      });

      const backTex = makeCanvasTexture(512, 768, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#b91c1c';
        ctx.lineWidth = 14;
        ctx.strokeRect(18, 18, w - 36, h - 36);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('REVERSE INSPECTION', w / 2, 168);
        ctx.font = 'bold 26px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Bottom warning stub was', w / 2, 272);
        ctx.fillText('ripped away in a hurry.', w / 2, 322);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(46, 510, w - 92, 166);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 28px "JetBrains Mono", monospace';
        ctx.fillText('JAGGED TEAR EDGE', w / 2, 586);
        ctx.fillText('MATCHES LOCKER NOTE', w / 2, 636);
      });
      textures.push(frontTex, backTex);

      const faceGeo = new THREE.ShapeGeometry(tagShape);
      const pos = faceGeo.attributes.position;
      const uv = faceGeo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        uv.setXY(i, (pos.getX(i) + tagW / 2) / tagW, (pos.getY(i) + tagH / 2) / tagH);
      }
      uv.needsUpdate = true;

      const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.55 });
      const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.55 });
      geometries.push(faceGeo);
      materials.push(frontMat, backMat);

      const frontFace = new THREE.Mesh(faceGeo, frontMat);
      frontFace.position.z = 0.048;
      const backFace = new THREE.Mesh(faceGeo, backMat);
      backFace.position.z = -0.048;
      backFace.rotation.y = Math.PI;
      cardGroup.add(frontFace, backFace);

      // 2. Brass eyelet grommet + steel key ring
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd4a030,
        roughness: 0.26,
        metalness: 0.88,
      });
      const silverMat = new THREE.MeshStandardMaterial({
        color: 0xdbe3ee,
        roughness: 0.22,
        metalness: 0.92,
      });
      const redBumperMat = new THREE.MeshStandardMaterial({
        color: 0xc82828,
        roughness: 0.48,
        metalness: 0.08,
      });
      materials.push(brassMat, silverMat, redBumperMat);

      const grommetGeo = new THREE.TorusGeometry(0.13, 0.038, 12, 28);
      const ringGeo = new THREE.TorusGeometry(0.28, 0.036, 12, 32);
      geometries.push(grommetGeo, ringGeo);

      const grommet = new THREE.Mesh(grommetGeo, brassMat);
      grommet.position.set(0, tagH / 2 - 0.28, 0);
      cardGroup.add(grommet);
      group.add(cardGroup);

      const keyRing = new THREE.Mesh(ringGeo, silverMat);
      keyRing.position.set(0.06, 0.88, 0.02);
      keyRing.rotation.y = 0.35;
      group.add(keyRing);

      // 3. Attached Gold-Brass Padlock with Red Bumper Base & Silver Shackle (matches Case File thumbnail!)
      const lockGroup = new THREE.Group();
      const lockShape = createRoundedRectShape(0.86, 0.82, 0.08);
      const lockBodyGeo = new THREE.ExtrudeGeometry(lockShape, {
        depth: 0.34,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      });
      lockBodyGeo.center();
      const bumperGeo = new THREE.BoxGeometry(0.90, 0.16, 0.40);
      const shackleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.24, 0.36, 0),
        new THREE.Vector3(-0.24, 0.72, 0),
        new THREE.Vector3(0, 0.94, 0),
        new THREE.Vector3(0.24, 0.72, 0),
        new THREE.Vector3(0.24, 0.36, 0),
      ]);
      const shackleGeo = new THREE.TubeGeometry(shackleCurve, 32, 0.068, 14, false);
      geometries.push(lockBodyGeo, bumperGeo, shackleGeo);

      lockGroup.add(new THREE.Mesh(lockBodyGeo, brassMat));
      const bumper = new THREE.Mesh(bumperGeo, redBumperMat);
      bumper.position.y = -0.36;
      const shackle = new THREE.Mesh(shackleGeo, silverMat);
      lockGroup.add(bumper, shackle);
      lockGroup.position.set(0.68, 0.12, 0.08);
      lockGroup.rotation.z = -0.22;
      group.add(lockGroup);

      const penMapped = canvasRectToPlaneLocal(
        { x: 58, y: 412, w: 396, h: 158 },
        {
          canvasW: 512,
          canvasH: 768,
          planeW: tagW,
          planeH: tagH,
          surfaceZ: 0.048,
          zOffset: 0.05,
          groupOffset: [-0.34, -0.22, 0],
        }
      );
      const tearMapped = canvasRectToPlaneLocal(
        { x: 46, y: 510, w: 420, h: 166 },
        {
          canvasW: 512,
          canvasH: 768,
          planeW: tagW,
          planeH: tagH,
          surfaceZ: -0.048,
          zOffset: 0.05,
          isBackFace: true,
          groupOffset: [-0.34, -0.22, 0],
        }
      );

      const penHit = createInvisibleHitZone(
        'c4_clue_tag_pen',
        penMapped.size.width + 0.14,
        penMapped.size.height + 0.16,
        0.24,
        [penMapped.position.x, penMapped.position.y, 0.08],
        geometries,
        materials
      );
      const tearHit = createInvisibleHitZone(
        'c4_clue_tag_tear',
        tearMapped.size.width + 0.14,
        tearMapped.size.height + 0.16,
        0.24,
        [tearMapped.position.x, tearMapped.position.y, -0.08],
        geometries,
        materials
      );
      group.add(penHit, tearHit);
      hitTargets.push(penHit, tearHit);

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c4_clue_tag_pen',
            position: penMapped.position,
            normal: penMapped.normal,
            visibilityDotThreshold: 0.2,
          },
          {
            clueId: 'c4_clue_tag_tear',
            position: tearMapped.position,
            normal: tearMapped.normal,
            visibilityDotThreshold: 0.2,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.32, 0.22, 4.55),
        backCameraPos: new THREE.Vector3(-0.32, 0.12, -4.55),
        minDistance: 2.5,
        maxDistance: 7.0,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c4_coercion_fragment':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'torn_note_split',
          boardColor: 0x525d6b,
          accentHex: '#ef4444',
          frontHeader: 'RECOVERED LOCKER NOTE · CREASED SLIP',
          frontTitle: 'Unsigned Threat Slip',
          frontSubtitle: 'Found in Locker Corridor Bin · Torn Corner Matches LOTO-912',
          frontRows: [
            'HANDWRITING: Block-printed (masked)',
            'PAPER STOCK: Standard plant thermal slip',
            'TEAR EDGE: Matches Leo Alvarez tag stub',
            'DROP TIME: Placed inside locker before 11 PM',
            'SIGNATURE: NONE (Anonymous)',
          ],
          frontCalloutTitle: 'COERCION DEMAND:',
          frontCalloutLines: [
            '"Throttle FV-904, sign the sheet, and take',
            'the fall — or your sister loses her clinic',
            'coverage tomorrow. Say nothing to anyone."',
          ],
          frontClueId: 'c4_clue_note_text',
          backHeader: 'REVERSE MARGIN · MASKED RELAY',
          backTitle: 'Burner Dispatch Stamp',
          backRows: [
            'CALL RELAY:  #MASK-00-UNTRACED',
            'CALL TIME:   11:05 PM · DURATION 00:48',
            'ORIGIN:      External encrypted trunk',
            'SENDER ID:   SCRUBBED / UNKNOWN',
            'STATUS:      True sender remains unidentified.',
          ],
          backStamp: 'UNTRACEABLE MASKED RELAY',
          backClueId: 'c4_clue_note_relay',
        },
        maxAnisotropy
      );
    default:
      return null;
  }
}
