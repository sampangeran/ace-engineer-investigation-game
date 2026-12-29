import * as THREE from 'three';
import type { InspectionModelType } from '../../types/game';
import {
  type BuiltExhibit3D,
  addRibbedScrewCap,
  buildTwoSidedDocumentModel,
  createInvisibleHitZone,
  createRoundedRectShape,
  makeCanvasTexture,
} from './exhibitPrimitives';

export function buildCase03ExhibitModel(
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D | null {
  switch (modelId) {
    case 'c3_strip_chart':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'landscape_cassette',
          boardColor: 0x142136,
          accentHex: '#38bdf8',
          showGreenTrace: true,
          frontHeader: 'CALEDON G-300 · MONITOR GS-305',
          frontTitle: 'Stack Gas Strip Chart',
          frontSubtitle: 'June 08, 2024 · Midnight – 02:00 AM Front Trace',
          frontRows: [
            '00:30 AM  GS-305:  0.4 ppm  ·  Normal ripple',
            '00:55 AM  GS-305:  0.3 ppm  ·  Normal ripple',
            '01:08 AM  GS-305:  0.0 ppm  ·  DEAD FLAT',
            '01:18 AM  GS-305:  0.0 ppm  ·  DEAD FLAT',
            '01:30 AM  GS-305:  0.0 ppm  ·  22-MIN GAP',
          ],
          frontCalloutTitle: '22-MINUTE FLATLINE GAP:',
          frontCalloutLines: [
            'Trace locked rigidly at 0.0 ppm from',
            '01:08 AM to 01:30 AM with zero normal',
            'baseline ripple before the call!',
          ],
          frontClueId: 'c3_clue_strip_gap',
          backHeader: 'INDEPENDENT BACKUP · STACK PRESSURE',
          backTitle: 'Reverse-Side Stack Trace',
          backRows: [
            '01:00 AM  FL-300: 1.2 inH2O (Steady)',
            '01:08 AM  FL-300: 1.3 inH2O (Steady)',
            '01:12 AM  FL-300: 9.8 inH2O (SPIKE!)',
            '01:20 AM  FL-300: 11.4 inH2O (High)',
            '01:30 AM  Main alarm finally rung.',
          ],
          backStamp: 'SPIKE 18 MIN PRE-ALARM',
          backClueId: 'c3_clue_strip_spike',
        },
        maxAnisotropy
      );
    case 'c3_sensor_cartridge': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // 1. Squat, wide brushed-silver metallic canister (wider than tall — matches Case File thumbnail!)
      const silverMat = new THREE.MeshStandardMaterial({
        color: 0xb8c4d4,
        roughness: 0.28,
        metalness: 0.86,
      });
      const darkBaseMat = new THREE.MeshStandardMaterial({
        color: 0x263142,
        roughness: 0.45,
        metalness: 0.55,
      });
      const collarBlueMat = new THREE.MeshStandardMaterial({
        color: 0x1e2c44,
        roughness: 0.4,
        metalness: 0.46,
      });
      materials.push(silverMat, darkBaseMat, collarBlueMat);

      const canisterProfile: THREE.Vector2[] = [
        new THREE.Vector2(0.0, -0.64),
        new THREE.Vector2(1.14, -0.64),
        new THREE.Vector2(1.22, -0.56),
        new THREE.Vector2(1.24, -0.46),
        new THREE.Vector2(1.24, 0.44),
        new THREE.Vector2(1.20, 0.54),
        new THREE.Vector2(1.08, 0.59),
        new THREE.Vector2(0.68, 0.62),
        new THREE.Vector2(0.0, 0.62),
      ];
      const bodyGeo = new THREE.LatheGeometry(canisterProfile, 52);
      const baseRingGeo = new THREE.CylinderGeometry(1.21, 1.15, 0.14, 52);
      const seamRingGeo = new THREE.TorusGeometry(1.245, 0.018, 10, 52);
      seamRingGeo.rotateX(Math.PI / 2);
      geometries.push(bodyGeo, baseRingGeo, seamRingGeo);

      group.add(new THREE.Mesh(bodyGeo, silverMat));
      const baseRing = new THREE.Mesh(baseRingGeo, darkBaseMat);
      baseRing.position.y = -0.58;
      const seamRing = new THREE.Mesh(seamRingGeo, darkBaseMat);
      seamRing.position.y = 0.44;
      group.add(baseRing, seamRing);

      // 2. Stepped dark slate-blue cylindrical top inlet ring framing the recessed mesh grille
      const inletWallGeo = new THREE.CylinderGeometry(0.72, 0.75, 0.44, 48, 1, true);
      const inletLipGeo = new THREE.TorusGeometry(0.64, 0.095, 16, 48);
      inletLipGeo.rotateX(Math.PI / 2);
      const inletFootGeo = new THREE.CylinderGeometry(0.80, 0.80, 0.07, 48);
      geometries.push(inletWallGeo, inletLipGeo, inletFootGeo);

      const inletWall = new THREE.Mesh(inletWallGeo, collarBlueMat);
      inletWall.position.y = 0.82;
      const inletLip = new THREE.Mesh(inletLipGeo, collarBlueMat);
      inletLip.position.y = 1.02;
      const inletFoot = new THREE.Mesh(inletFootGeo, darkBaseMat);
      inletFoot.position.y = 0.62;
      group.add(inletWall, inletLip, inletFoot);

      // 3. Curved white front label with twin amber/gold horizontal stripes (matches thumbnail!)
      const plateTex = makeCanvasTexture(512, 256, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, w - 10, h - 10);
        // Twin amber/gold horizontal stripes matching prop_c3_sensor_cartridge.jpg
        ctx.fillStyle = '#c87f16';
        ctx.fillRect(16, 18, w - 32, 34);
        ctx.fillRect(16, h - 52, w - 32, 34);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('STACK SENSOR GS-305', w / 2, 114);
        ctx.fillStyle = '#334155';
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText('H₂S PROBE · DRY / NO FROST', w / 2, 168);
      });
      textures.push(plateTex);
      const plateGeo = new THREE.CylinderGeometry(1.254, 1.254, 0.56, 40, 1, true, -0.56, 1.12);
      const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.62, side: THREE.DoubleSide });
      geometries.push(plateGeo);
      materials.push(plateMat);
      const plate = new THREE.Mesh(plateGeo, plateMat);
      plate.position.y = -0.04;
      group.add(plate);

      // 4. Recessed perforated metal mesh grille with clear packing tape seal across inlet (CLUE)
      const tapeTex = makeCanvasTexture(512, 512, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, 0, w, h);
        // Crisp circular metal perforation grille dots
        ctx.fillStyle = '#1e293b';
        for (let y = 32; y < h; y += 30) {
          for (let x = 32; x < w; x += 30) {
            ctx.beginPath();
            ctx.arc(x, y, 9, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        // Translucent packing tape strip pressed across the inlet grille
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.rotate(-0.22);
        ctx.fillStyle = 'rgba(254, 243, 199, 0.72)';
        ctx.fillRect(-230, -82, 460, 164);
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.85)';
        ctx.lineWidth = 6;
        ctx.strokeRect(-230, -82, 460, 164);
        ctx.fillStyle = '#991b1b';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('CLEAR TAPE SEAL', 0, 12);
        ctx.restore();
      });
      textures.push(tapeTex);
      const topGeo = new THREE.CylinderGeometry(0.60, 0.60, 0.06, 40);
      const topMat = new THREE.MeshStandardMaterial({
        map: tapeTex,
        roughness: 0.22,
        metalness: 0.12,
      });
      geometries.push(topGeo);
      materials.push(topMat);
      const topMesh = new THREE.Mesh(topGeo, topMat);
      topMesh.position.y = 0.96;
      topMesh.userData.clueId = 'c3_clue_sensor_plug';
      group.add(topMesh);
      hitTargets.push(topMesh);

      const hit = createInvisibleHitZone(
        'c3_clue_sensor_plug',
        1.55,
        0.55,
        1.55,
        [0, 0.98, 0],
        geometries,
        materials
      );
      group.add(hit);
      hitTargets.push(hit);

      group.position.y = -0.15;

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c3_clue_sensor_plug',
            position: new THREE.Vector3(0, 1.02, 0.0),
            normal: new THREE.Vector3(0, 1, 0),
            visibilityDotThreshold: 0.15,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.45, 2.25, 3.85),
        backCameraPos: new THREE.Vector3(-0.35, 1.85, -3.85),
        minDistance: 2.5,
        maxDistance: 6.8,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c3_valve_tag': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // 1. Bright yellow rounded-rectangle safety tag with brass eyelet hole (matches Case File thumbnail!)
      const tagW = 1.62;
      const tagH = 2.38;
      const tagShape = createRoundedRectShape(tagW, tagH, 0.16);
      const hole = new THREE.Path();
      hole.absarc(0, tagH / 2 - 0.24, 0.11, 0, Math.PI * 2, true);
      tagShape.holes.push(hole);

      const cardGeo = new THREE.ExtrudeGeometry(tagShape, {
        depth: 0.065,
        bevelEnabled: true,
        bevelThickness: 0.014,
        bevelSize: 0.014,
        bevelSegments: 2,
      });
      cardGeo.center();
      const yellowEdgeMat = new THREE.MeshStandardMaterial({
        color: 0xeab308,
        roughness: 0.55,
        metalness: 0.05,
      });
      geometries.push(cardGeo);
      materials.push(yellowEdgeMat);

      const card = new THREE.Mesh(cardGeo, yellowEdgeMat);
      card.position.y = -0.18;
      group.add(card);

      // Front & back tag text panels leaving top grommet eyelet clear
      const tagTex = makeCanvasTexture(512, 768, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(0, 0, w, h);
        // Bold black header band below grommet hole
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(24, 128, w - 48, 114);
        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 44px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('LOCKOUT TAG', w / 2, 200);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 56px "Bricolage Grotesque", sans-serif';
        ctx.fillText('VALVE V-312', w / 2, 324);
        ctx.font = 'bold 32px "JetBrains Mono", monospace';
        ctx.fillText('KEEP LOCKED CLOSED', w / 2, 396);
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(46, 456, w - 92, 116);
        ctx.fillStyle = '#fef2f2';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.fillText('WIRE CUT OPEN', w / 2, 526);
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText('CHECKED: FRI JUN 07 16:00', w / 2, 646);
        ctx.fillText('FOUND: JUN 08, 2024 05:00', w / 2, 694);
      });
      textures.push(tagTex);

      const faceGeo = new THREE.PlaneGeometry(tagW - 0.08, tagH - 0.12);
      const faceMat = new THREE.MeshStandardMaterial({ map: tagTex, roughness: 0.56 });
      geometries.push(faceGeo);
      materials.push(faceMat);

      const frontFace = new THREE.Mesh(faceGeo, faceMat);
      frontFace.position.set(0, -0.18, 0.052);
      const backFace = new THREE.Mesh(faceGeo, faceMat);
      backFace.position.set(0, -0.18, -0.052);
      backFace.rotation.y = Math.PI;
      group.add(frontFace, backFace);

      // 2. Brass grommet eyelet ring at top center
      const grommetGeo = new THREE.TorusGeometry(0.135, 0.042, 14, 32);
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd99b26,
        roughness: 0.28,
        metalness: 0.88,
      });
      geometries.push(grommetGeo);
      materials.push(brassMat);
      const grommet = new THREE.Mesh(grommetGeo, brassMat);
      grommet.position.set(0, 0.77, 0);
      group.add(grommet);

      // 3. Open curved snipped silver wire hook threaded through brass grommet (CLUE: c3_clue_valve_wire)
      const wireCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.34, 1.38, 0.06),
        new THREE.Vector3(-0.22, 1.66, 0.04),
        new THREE.Vector3(0.06, 1.72, 0.0),
        new THREE.Vector3(0.28, 1.48, -0.02),
        new THREE.Vector3(0.16, 1.06, -0.04),
        new THREE.Vector3(0.0, 0.77, 0.0),
        new THREE.Vector3(-0.08, 0.88, 0.08),
        new THREE.Vector3(-0.24, 1.12, 0.10),
      ]);
      const wireGeo = new THREE.TubeGeometry(wireCurve, 44, 0.042, 12, false);
      const wireMat = new THREE.MeshStandardMaterial({
        color: 0xdbe3ee,
        metalness: 0.9,
        roughness: 0.22,
      });
      geometries.push(wireGeo);
      materials.push(wireMat);
      const wire = new THREE.Mesh(wireGeo, wireMat);
      wire.userData.clueId = 'c3_clue_valve_wire';
      group.add(wire);
      hitTargets.push(wire);

      const hit = createInvisibleHitZone(
        'c3_clue_valve_wire',
        1.15,
        1.15,
        0.4,
        [0, 1.28, 0],
        geometries,
        materials
      );
      group.add(hit);
      hitTargets.push(hit);

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c3_clue_valve_wire',
            position: new THREE.Vector3(-0.29, 1.25, 0.11),
            normal: new THREE.Vector3(-0.25, 0.1, 0.96).normalize(),
            visibilityDotThreshold: 0.12,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.28, 0.35, 4.55),
        backCameraPos: new THREE.Vector3(-0.28, 0.3, -4.55),
        minDistance: 2.5,
        maxDistance: 7.0,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c3_caustic_vial': {
      const group = new THREE.Group();
      const geometries: THREE.BufferGeometry[] = [];
      const materials: THREE.Material[] = [];
      const textures: THREE.Texture[] = [];
      const hitTargets: THREE.Object3D[] = [];

      // 1. Rounded-shoulder clear borosilicate reagent bottle via LatheGeometry (matches Case File thumbnail!)
      const bottleProfile: THREE.Vector2[] = [
        new THREE.Vector2(0.0, -1.24),
        new THREE.Vector2(0.72, -1.24),
        new THREE.Vector2(0.84, -1.14),
        new THREE.Vector2(0.85, 0.44),
        new THREE.Vector2(0.82, 0.62),
        new THREE.Vector2(0.70, 0.78),
        new THREE.Vector2(0.52, 0.90),
        new THREE.Vector2(0.49, 1.12),
        new THREE.Vector2(0.42, 1.12),
      ];
      const bottleGeo = new THREE.LatheGeometry(bottleProfile, 48);
      const bottleMat = isSoftwareGl
        ? new THREE.MeshStandardMaterial({
            color: 0xdbeafe,
            roughness: 0.12,
            transparent: true,
            opacity: 0.32,
            depthWrite: false,
          })
        : new THREE.MeshPhysicalMaterial({
            color: 0xe0f2fe,
            roughness: 0.08,
            clearcoat: 1.0,
            transparent: true,
            opacity: 0.28,
            depthWrite: false,
          });
      geometries.push(bottleGeo);
      materials.push(bottleMat);
      const bottle = new THREE.Mesh(bottleGeo, bottleMat);
      bottle.renderOrder = 4;
      group.add(bottle);

      // 2. Murky warm tan-brown spent caustic liquid + concave meniscus
      const liquidGeo = new THREE.CylinderGeometry(0.76, 0.76, 1.32, 44);
      const liquidMat = new THREE.MeshStandardMaterial({
        color: 0xa47148,
        roughness: 0.3,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
      });
      geometries.push(liquidGeo);
      materials.push(liquidMat);
      const liquid = new THREE.Mesh(liquidGeo, liquidMat);
      liquid.position.y = -0.34;
      liquid.renderOrder = 2;
      group.add(liquid);

      // 3. Uneven dark brown sludge layer settled at bottom (CLUE: c3_clue_vial_brown)
      const sludgeGeo = new THREE.CylinderGeometry(0.75, 0.72, 0.40, 40);
      const sludgeMoundGeo = new THREE.SphereGeometry(0.48, 24, 18);
      sludgeMoundGeo.scale(1.15, 0.55, 0.65);
      const sludgeMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.68 });
      geometries.push(sludgeGeo, sludgeMoundGeo);
      materials.push(sludgeMat);
      const sludge = new THREE.Mesh(sludgeGeo, sludgeMat);
      sludge.position.y = -0.96;
      sludge.userData.clueId = 'c3_clue_vial_brown';
      sludge.renderOrder = 1;
      const sludgeMound = new THREE.Mesh(sludgeMoundGeo, sludgeMat);
      sludgeMound.position.set(0.04, -0.78, -0.28);
      sludgeMound.userData.clueId = 'c3_clue_vial_brown';
      sludgeMound.renderOrder = 1;
      group.add(sludge, sludgeMound);
      hitTargets.push(sludge, sludgeMound);

      // 4. Matte black vertical-ribbed screw cap (matches Case File thumbnail!)
      addRibbedScrewCap(group, geometries, materials, {
        y: 1.32,
        radius: 0.54,
        height: 0.42,
        capColor: 0x111827,
        ribColor: 0x263142,
        ribCount: 28,
      });

      // 5. White curved front wrap label with bright sky-blue top and bottom accent bars (matches thumbnail!)
      const labelTex = makeCanvasTexture(512, 320, maxAnisotropy, (ctx, w, h) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 8;
        ctx.strokeRect(4, 4, w - 8, h - 8);
        // Sky-blue top thick bar & bottom thin bar matching prop_c3_caustic_vial.jpg
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(14, 14, w - 28, 66);
        ctx.fillRect(14, h - 38, w - 28, 22);

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 28px "JetBrains Mono", monospace';
        ctx.fillText('SUMP SAMPLE #G3-02', 26, 56);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 38px "Bricolage Grotesque", sans-serif';
        ctx.fillText('Tower T-305 Wash', 26, 152);
        ctx.fillStyle = '#92400e';
        ctx.font = 'bold 26px "JetBrains Mono", monospace';
        ctx.fillText('ROTATE REAR TO INSPECT', 26, 224);
      });
      textures.push(labelTex);
      const labelGeo = new THREE.CylinderGeometry(0.862, 0.862, 0.84, 36, 1, true, -0.95, 1.9);
      const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.72, side: THREE.DoubleSide });
      geometries.push(labelGeo);
      materials.push(labelMat);
      const label = new THREE.Mesh(labelGeo, labelMat);
      label.position.y = -0.14;
      label.renderOrder = 5;
      group.add(label);

      const hit = createInvisibleHitZone(
        'c3_clue_vial_brown',
        1.55,
        0.65,
        0.95,
        [0, -0.88, -0.35],
        geometries,
        materials
      );
      group.add(hit);
      hitTargets.push(hit);

      group.position.y = -0.10;

      return {
        group,
        hitTargets,
        clueAnchors: [
          {
            clueId: 'c3_clue_vial_brown',
            position: new THREE.Vector3(0, -0.92, -0.84),
            normal: new THREE.Vector3(0, 0, -1),
            visibilityDotThreshold: 0.2,
          },
        ],
        defaultCameraPos: new THREE.Vector3(0.35, 0.30, 4.55),
        backCameraPos: new THREE.Vector3(-0.32, -0.1, -4.55),
        minDistance: 2.6,
        maxDistance: 7.0,
        dispose: () => {
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          textures.forEach((t) => t.dispose());
        },
      };
    }
    case 'c3_liner_report':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'hardcover_book',
          boardColor: 0x2b2940,
          spineColor: 0xd99b38,
          accentHex: '#f59e0b',
          sideTabs: [
            { yRatio: 0.44, color: 0xdc2626 },
            { yRatio: 0.12, color: 0xef4444 },
          ],
          frontHeader: 'CALEDON INTEGRITY · TOWER T-305',
          frontTitle: 'Internal Liner Inspection',
          frontSubtitle: 'Dated May 29, 2024 (10 Days Before Release)',
          frontRows: [
            'VESSEL: Caustic Scrubber Tower T-305',
            'CONDITION: Severe erosion on tray wall',
            'RISK: Bypass or leak under acid load',
            'ACTION: MANDATORY 4-DAY SHUTDOWN',
            'FILING: Routed to Director Annex',
          ],
          frontCalloutTitle: 'URGENT SHUTDOWN WARNING:',
          frontCalloutLines: [
            'Inspectors ordered a four-day shutdown',
            'on May 29, 2024 to patch eroded walls',
            'before June gas loads arrived.',
          ],
          frontClueId: 'c3_clue_liner_hole',
          backHeader: 'ANNEX APPROVAL BOX · REVERSE',
          backTitle: 'Repair Deferral Stamp',
          backRows: [
            'DATE: May 30, 2024',
            'STAMP: HOLD REPAIR UNTIL AUGUST 2024',
            'ORDER: KEEP TOWER T-305 RUNNING',
            'INITIALS: G.M. (Grant Mercer)',
            'REASON: Avoid June outage days.',
          ],
          backStamp: 'DEFERRED · INITIALED G.M.',
          backClueId: 'c3_clue_liner_sign',
        },
        maxAnisotropy
      );
    case 'c3_pump_sheet':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'clipboard_crimson',
          boardColor: 0x263140,
          accentHex: '#ef4444',
          frontHeader: 'CALEDON G-300 · BREAKER SHEET',
          frontTitle: 'Pump P-305 Run Log',
          frontSubtitle: 'Caustic Circulation Spray · June 08, 2024',
          frontRows: [
            '00:00 AM   STATUS: ON    ·  FAULT: NONE',
            '00:35 AM   STATUS: OFF   ·  MANUAL SWITCH',
            '01:12 AM   STATUS: OFF   ·  STACK SPIKE',
            '01:30 AM   STATUS: OFF   ·  GAS RELEASE',
            '02:05 AM   STATUS: ON    ·  MANUAL SWITCH',
          ],
          frontCalloutTitle: 'MANUAL SHUTOFF AT 12:35 AM:',
          frontCalloutLines: [
            'Zero electrical trip codes recorded!',
            'Someone flipped Pump P-305 OFF by hand',
            'right after midnight until 02:05 AM.',
          ],
          frontClueId: 'c3_clue_pump_off',
          backHeader: 'BLANK REVERSE · PUMP SHEET',
          backTitle: 'Maintenance Notes',
          backRows: [
            'No motor overheat logged.',
            'No breaker fault logged.',
            'No power flicker on G-300 bus.',
            'Inspect front toggle column.',
          ],
          backStamp: 'NO FAULT TRIP CODE',
          backClueId: 'c3_clue_pump_off',
        },
        maxAnisotropy
      );
    case 'c3_incentive_memo':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'envelope_folder_duo',
          boardColor: 0x2b303a,
          accentHex: '#ef4444',
          frontHeader: 'CONFIDENTIAL · CALEDON EXECUTIVE',
          frontTitle: 'Q2 2024 Clean-Air Bonus Directive',
          frontSubtitle: 'Block G-300 Zero-Shutdown Target',
          frontRows: [
            'WINDOW: April 01 – June 30, 2024',
            'REQUIREMENT: ZERO unscheduled outages',
            'BONUS PAYOUT: $210,000 (Division Lead)',
            'RECIPIENT: Grant Mercer (Annex Office)',
            'STATUS: Pending June 30, 2024 audit',
          ],
          frontCalloutTitle: '$210,000 BONUS ON THE LINE:',
          frontCalloutLines: [
            'Any unscheduled shutdown before June 30,',
            '2024 cancels the entire $210,000 payout',
            'for Block G-300\'s manager!',
          ],
          frontClueId: 'c3_clue_memo_bonus',
          backHeader: 'HANDWRITTEN RED-INK NOTE (REVERSE)',
          backTitle: 'June Penalty Warning',
          backRows: [
            'A four-day T-305 liner outage in June',
            'triggers a $1.8M delivery penalty',
            'and zeroes the Q2 bonus immediately.',
            'HOLD IT TOGETHER PAST JUNE 30.',
            '— Keep the plant online at all costs.',
          ],
          backStamp: '$1.8M PENALTY IF SHUT DOWN',
          backClueId: 'c3_clue_memo_date',
        },
        maxAnisotropy
      );
    default:
      return null;
  }
}
