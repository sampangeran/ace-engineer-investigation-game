import * as THREE from 'three';
import type { InspectionModelType } from '../../types/game';
import {
  type BuiltExhibit3D,
  addRibbedScrewCap,
  buildTwoSidedDocumentModel,
  createInvisibleHitZone,
  makeCanvasTexture,
} from './exhibitPrimitives';

function buildThermowellProbeModel(maxAnisotropy: number): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.34,
    metalness: 0.86,
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.48,
    metalness: 0.78,
  });
  materials.push(steelMat, darkSteelMat);

  // 1. Round Silver ANSI Mounting Flange with 6 punched bolt holes (matches Case File thumbnail!)
  const flangeShape = new THREE.Shape();
  flangeShape.absarc(0, 0, 0.96, 0, Math.PI * 2, false);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const hole = new THREE.Path();
    hole.absarc(Math.cos(ang) * 0.72, Math.sin(ang) * 0.72, 0.105, 0, Math.PI * 2, true);
    flangeShape.holes.push(hole);
  }
  const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  flangeGeo.center();
  const brightSteelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.24,
    metalness: 0.9,
  });
  geometries.push(flangeGeo);
  materials.push(brightSteelMat);
  const flange = new THREE.Mesh(flangeGeo, brightSteelMat);
  flange.position.set(0, 0, -0.05);
  group.add(flange);

  // 2. Bent / Sheared Stainless Immersion Sheath extending toward +Z (front)
  const stemBaseGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.95, 28);
  stemBaseGeo.rotateX(Math.PI / 2);
  geometries.push(stemBaseGeo);
  const stemBase = new THREE.Mesh(stemBaseGeo, steelMat);
  stemBase.position.set(0, 0, 0.52);
  group.add(stemBase);

  const bentTipGeo = new THREE.CylinderGeometry(0.12, 0.17, 1.15, 28);
  bentTipGeo.rotateX(Math.PI / 2);
  geometries.push(bentTipGeo);
  const bentTip = new THREE.Mesh(bentTipGeo, darkSteelMat);
  bentTip.position.set(0.12, -0.08, 1.44);
  bentTip.rotation.y = 0.21;
  bentTip.rotation.x = 0.14;
  bentTip.userData.clueId = 'c2_clue_tw_coke';
  group.add(bentTip);
  hitTargets.push(bentTip);

  // 3. Blistered Black Oxidized Diphenyl-Oxide Coke Crust encrusting immersion tip (FRONT CLUE)
  const cokeTex = makeCanvasTexture(512, 512, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const rx = (i * 67) % w;
      const ry = (i * 89) % h;
      const r = 12 + (i % 26);
      ctx.fillStyle = i % 3 === 0 ? '#09090b' : i % 3 === 1 ? '#292524' : '#451a03';
      ctx.beginPath();
      ctx.arc(rx, ry, r, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  textures.push(cokeTex);

  const cokeMat = new THREE.MeshStandardMaterial({
    map: cokeTex,
    color: 0x1c1917,
    roughness: 0.72,
    metalness: 0.18,
  });
  materials.push(cokeMat);

  const cokeOffsets: [number, number, number, number][] = [
    [0.08, -0.05, 1.15, 0.28],
    [0.16, -0.11, 1.52, 0.31],
    [0.02, 0.06, 1.38, 0.23],
    [0.24, -0.15, 1.78, 0.24],
    [0.12, -0.18, 1.28, 0.22],
  ];
  const noduleGeo = new THREE.DodecahedronGeometry(1, 1);
  geometries.push(noduleGeo);
  cokeOffsets.forEach(([x, y, z, s]) => {
    const nodule = new THREE.Mesh(noduleGeo, cokeMat);
    nodule.position.set(x, y, z);
    nodule.scale.set(s * 1.1, s * 0.85, s * 1.35);
    nodule.userData.clueId = 'c2_clue_tw_coke';
    group.add(nodule);
    hitTargets.push(nodule);
  });

  // 4. Rear Transmitter Head & Hex Nut on -Z side
  const neckGeo = new THREE.CylinderGeometry(0.24, 0.26, 0.45, 24);
  neckGeo.rotateX(Math.PI / 2);
  geometries.push(neckGeo);
  const neck = new THREE.Mesh(neckGeo, steelMat);
  neck.position.set(0, 0, -0.38);
  group.add(neck);

  const headGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.60, 36);
  headGeo.rotateX(Math.PI / 2);
  geometries.push(headGeo);
  const headMat = new THREE.MeshStandardMaterial({
    color: 0x243b5c,
    roughness: 0.36,
    metalness: 0.56,
  });
  materials.push(headMat);
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.set(0, 0, -0.98);
  group.add(head);

  // Rear stamped calibration plate
  const plateTex = makeCanvasTexture(512, 512, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 14;
    ctx.strokeRect(26, 26, w - 52, h - 52);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 54px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TI-410B', w / 2, 160);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.fillText('E-410B SHELL', w / 2, 232);
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 36px "JetBrains Mono", monospace';
    ctx.fillText('-18°C BIAS SHIM', w / 2, 332);
    ctx.fillStyle = '#fca5a5';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('MASK 190°→172°C', w / 2, 392);
  });
  textures.push(plateTex);
  const plateGeo = new THREE.CircleGeometry(0.41, 32);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.45, metalness: 0.3 });
  geometries.push(plateGeo);
  materials.push(plateMat);
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.set(0, 0, -1.27);
  plate.rotation.y = Math.PI;
  plate.userData.clueId = 'c2_clue_tw_collar';
  group.add(plate);
  hitTargets.push(plate);

  // 5. Unauthorized Brass "-18°C OFFSET" Tamper Collar wedged under rear hex nut (BACK CLUE)
  const brassTex = makeCanvasTexture(512, 128, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, w, 20);
    ctx.fillRect(0, h - 20, w, 20);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('-18°C BIAS COLLAR · UNAUTH', w / 2, 76);
  });
  textures.push(brassTex);
  const collarGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.24, 6);
  collarGeo.rotateX(Math.PI / 2);
  const collarMat = new THREE.MeshStandardMaterial({
    map: brassTex,
    color: 0xeab308,
    roughness: 0.28,
    metalness: 0.85,
  });
  geometries.push(collarGeo);
  materials.push(collarMat);
  const collar = new THREE.Mesh(collarGeo, collarMat);
  collar.position.set(0, 0, -0.58);
  collar.userData.clueId = 'c2_clue_tw_collar';
  group.add(collar);
  hitTargets.push(collar);

  // Slight dramatic presentation angle
  group.rotation.y = -0.35;

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'c2_clue_tw_coke',
        position: new THREE.Vector3(0.18, -0.06, 1.54),
        normal: new THREE.Vector3(0.3, 0.2, 0.93).normalize(),
        visibilityDotThreshold: 0.1,
      },
      {
        clueId: 'c2_clue_tw_collar',
        position: new THREE.Vector3(0, -0.11, -1.30),
        normal: new THREE.Vector3(0, 0, -1),
        visibilityDotThreshold: 0.15,
      },
    ],
    defaultCameraPos: new THREE.Vector3(1.85, 0.65, 4.35),
    backCameraPos: new THREE.Vector3(-1.55, 0.45, -4.35),
    minDistance: 2.6,
    maxDistance: 7.2,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function buildC2SumpVialModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // Clear borosilicate glass vial so separated 2-phase liquids are unmistakably visible
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.32),
    new THREE.Vector2(0.76, -1.32),
    new THREE.Vector2(0.86, -1.24),
    new THREE.Vector2(0.87, 0.56),
    new THREE.Vector2(0.76, 0.82),
    new THREE.Vector2(0.46, 1.04),
    new THREE.Vector2(0.46, 1.28),
    new THREE.Vector2(0.39, 1.28),
  ];
  const glassGeo = new THREE.LatheGeometry(profile, 48);
  const glassMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        roughness: 0.1,
        metalness: 0.12,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xf1f5f9,
        roughness: 0.06,
        metalness: 0.05,
        clearcoat: 1,
        transparent: true,
        opacity: 0.26,
        depthWrite: false,
      });
  geometries.push(glassGeo);
  materials.push(glassMat);
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.renderOrder = 6;
  group.add(glass);

  // Upper Layer: Dark amber Heavy Naphtha
  const upperGeo = new THREE.CylinderGeometry(0.78, 0.78, 0.78, 44);
  const upperMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.16,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  geometries.push(upperGeo);
  materials.push(upperMat);
  const upper = new THREE.Mesh(upperGeo, upperMat);
  upper.position.y = -0.04;
  upper.renderOrder = 2;
  group.add(upper);

  // Lower Layer: Cloudy Amber-Gray Aqueous Ethylene Glycol Slop Phase (FRONT CLUE)
  const lowerGeo = new THREE.CylinderGeometry(0.77, 0.76, 0.74, 44);
  const lowerMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    emissive: 0x334155,
    emissiveIntensity: 0.35,
    roughness: 0.42,
    transparent: true,
    opacity: 0.88,
  });
  geometries.push(lowerGeo);
  materials.push(lowerMat);
  const lower = new THREE.Mesh(lowerGeo, lowerMat);
  lower.position.y = -0.82;
  lower.userData.clueId = 'c2_clue_sump_phase';
  lower.renderOrder = 1;
  group.add(lower);
  hitTargets.push(lower);

  // Emerald-Cyan UV-Fluorescent Diphenyl Oxide Meniscus Ring (BACK CLUE)
  const uvRingGeo = new THREE.TorusGeometry(0.75, 0.065, 16, 48);
  uvRingGeo.rotateX(Math.PI / 2);
  const uvRingMat = new THREE.MeshStandardMaterial({
    color: 0x10b981,
    emissive: 0x10b981,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });
  geometries.push(uvRingGeo);
  materials.push(uvRingMat);
  const uvRing = new THREE.Mesh(uvRingGeo, uvRingMat);
  uvRing.position.y = -0.44;
  uvRing.userData.clueId = 'c2_clue_sump_uv';
  uvRing.renderOrder = 3;
  group.add(uvRing);
  hitTargets.push(uvRing);

  // Matte black ribbed screw cap (matches Case File thumbnail!)
  addRibbedScrewCap(group, geometries, materials, {
    y: 1.46,
    radius: 0.52,
    height: 0.42,
    capColor: 0x111827,
    ribColor: 0x273244,
    ribCount: 28,
  });

  // Compact rear/side sample collar tag so the front glass stays unobstructed showing 2-phase liquid (matches thumbnail!)
  const labelTex = makeCanvasTexture(512, 180, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, 52);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('MERIDIAN CSB · SUMP VIAL #E410-S', 22, 36);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('BOTTOM DRAIN · 2-PHASE SEPARATION', 22, 108);
    ctx.fillStyle = '#475569';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('DRAWN POST-LOCKOUT · T-410 REBOILER', 22, 152);
  });
  textures.push(labelTex);
  const labelArc = Math.PI * 0.62;
  const labelGeo = new THREE.CylinderGeometry(0.885, 0.885, 0.34, 36, 1, true, Math.PI - labelArc / 2, labelArc);
  const labelMat = new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.72, side: THREE.DoubleSide });
  geometries.push(labelGeo);
  materials.push(labelMat);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = 0.38;
  labelMesh.renderOrder = 7;
  group.add(labelMesh);

  const frontHit = createInvisibleHitZone('c2_clue_sump_phase', 1.45, 0.78, 0.4, [0, -0.82, 0.72], geometries, materials);
  const backHit = createInvisibleHitZone('c2_clue_sump_uv', 1.45, 0.45, 0.4, [0, -0.44, -0.75], geometries, materials);
  group.add(frontHit, backHit);
  hitTargets.push(frontHit, backHit);

  group.position.y = -0.12;

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'c2_clue_sump_phase',
        position: new THREE.Vector3(0, -0.82, 0.88),
        normal: new THREE.Vector3(0, 0, 1),
        visibilityDotThreshold: 0.15,
      },
      {
        clueId: 'c2_clue_sump_uv',
        position: new THREE.Vector3(0, -0.44, -0.88),
        normal: new THREE.Vector3(0, 0, -1),
        visibilityDotThreshold: 0.15,
      },
    ],
    defaultCameraPos: new THREE.Vector3(0.45, 0.42, 4.9),
    backCameraPos: new THREE.Vector3(-0.35, -0.1, -4.9),
    minDistance: 2.8,
    maxDistance: 7.4,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function buildCase02ExhibitModel(
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D | null {
  switch (modelId) {
    case 'thermowell_probe_3d':
      return buildThermowellProbeModel(maxAnisotropy);
    case 'c2_sump_vial_360':
      return buildC2SumpVialModel(maxAnisotropy, isSoftwareGl);
    case 'c2_flare_log':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'clipboard_cyan',
          boardColor: 0x1e293b,
          accentHex: '#38bdf8',
          showOrangeChart: true,
          frontHeader: 'MERIDIAN T-410 · FLARE RECORDER FL-410',
          frontTitle: 'Overhead Flare & Pressure Log',
          frontSubtitle: 'March 14, 2024 · 03:00 AM – 03:50 AM Strip Trace',
          frontRows: [
            '03:30:00  FL-410:   42 kg/h  · PT-410:  58 psi',
            '03:38:00  FL-410:   44 kg/h  · PT-410:  60 psi',
            '03:40:15  FL-410: 1890 kg/h  · PT-410: 112 psi',
            '03:43:30  FL-410: 2140 kg/h  · PT-410: 118 psi',
            '03:46:04  REBOILER E-410B VAPOR LINE RUPTURE',
          ],
          frontCalloutTitle: 'CRITICAL 6-MINUTE LEAD ANOMALY:',
          frontCalloutLines: [
            'FL-410 surged 45× at 03:40:15 AM —',
            'SIX FULL MINUTES before TI-410B moved!',
            'Column was already flashing overhead.',
          ],
          frontClueId: 'c2_clue_flare_spike',
          backHeader: 'OVERHEAD RELIEF VALVE AUDIT · PSV-410',
          backTitle: 'Reverse Chatter & Lift Counter',
          backRows: [
            'PSV-410 SET PRESSURE: 108 psi (3 LIFTS)',
            'Lift #1: 03:40:18 AM — Violent vapor slug',
            'Lift #2: 03:42:05 AM — Heavy steam surge',
            'Lift #3: 03:44:12 AM — Sustained chatter',
            'Note: TI-410B DCS still read 172.0 °C flat.',
          ],
          backStamp: 'PSV-410 LIFTED 3× PRE-BLAST',
          backClueId: 'c2_clue_flare_relief',
        },
        maxAnisotropy
      );
    case 'c2_dcs_sheet':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'folder_landscape_navy',
          boardColor: 0x132238,
          accentHex: '#f59e0b',
          frontHeader: 'MERIDIAN T-410 · DCS HISTORIAN',
          frontTitle: 'Reboiler TI-410B Trend Sheet',
          frontSubtitle: 'Control Room Console · Op: N. Kovács',
          frontRows: [
            '02:00 AM  TI-410B: 172.0 °C  · FV-401: 100%',
            '02:30 AM  TI-410B: 172.0 °C  · FV-401: 100%',
            '03:15 AM  TI-410B: 172.0 °C  · FV-401: 100%',
            '03:40 AM  TI-410B: 172.0 °C  (FLARE SURGING!)',
            '03:45 AM  TI-410B: 172.0 °C  (0.0° DRIFT)',
          ],
          frontCalloutTitle: 'ABNORMAL SENSOR FLATLINE:',
          frontCalloutLines: [
            'TI-410B locked rigidly at 172.0 °C for',
            '105 minutes with zero thermal ripple—',
            'even as Flare FL-410 spiked 45×!',
          ],
          frontClueId: 'c2_clue_dcs_flatline',
          backHeader: 'REVERSE SUMP LEVEL LEDGER · LI-410B',
          backTitle: 'Unlogged Bottom Volume Jumps',
          backRows: [
            '02:05 AM — Intercom: Hale orders ignore LI-410B',
            '02:10 AM — LI-410B JUMPS +14,000 LITERS',
            '02:22 AM — Sump stays +14,000 L (Feed steady!)',
            '03:15 AM — Secondary density churn spike',
            '03:41 AM — Reflux Drum D-410 foams to 84%',
          ],
          backStamp: '+14,000 L UNLOGGED AT 02:10 AM',
          backClueId: 'c2_clue_dcs_sump',
        },
        maxAnisotropy
      );
    case 'c2_desalter_cert':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'folder_side_tab',
          boardColor: 0x2b507a,
          accentHex: '#34d399',
          showPassSeal: true,
          frontHeader: 'UPSTREAM DESALTER D-100 · CUSTODY CERT',
          frontTitle: 'Feedstock Moisture Certificate',
          frontSubtitle: 'Heavy Petroleum Naphtha Feed to Column T-410',
          frontRows: [
            'FEED STREAM: Heavy Naphtha (C7–C10)',
            'MOISTURE SPEC LIMIT:  < 15.0 ppm H₂O',
            'MEASURED ONLINE KF:   11.4 ppm H₂O (PASS)',
            'SALT CONTENT:          0.4 ptb (PASS)',
            'TRANSFER STATUS:      CERTIFIED BONE-DRY',
          ],
          frontCalloutTitle: 'UPSTREAM MOISTURE RULED OUT:',
          frontCalloutLines: [
            'Online Karl Fischer certified 11.4 ppm H₂O.',
            'Upstream crude from Desalter D-100 was',
            'bone-dry all shift (< 15 ppm spec).',
          ],
          frontClueId: 'c2_clue_desalter_dry',
          backHeader: 'CUSTODY TRANSFER AUDIT · D-100',
          backTitle: 'Brine Interface & Alarm Log',
          backRows: [
            'SHIFT WINDOW: MAR 13–14, 2024 · 23:30–04:00',
            'Brine Interface Level: Steady 42.0% ± 0.3%',
            'High-Moisture Trips:   ZERO (0)',
            'Carryover Events:      NONE RECORDED',
            'Water in E-410B entered DOWNSTREAM of D-100.',
          ],
          backStamp: 'ZERO DESALTER UPSETS',
          backClueId: 'c2_clue_desalter_seal',
        },
        maxAnisotropy
      );
    case 'c2_tube_report':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'hardcover_book',
          boardColor: 0x581c4c,
          spineColor: 0x3b0d36,
          spineBandColor: 0xd97706,
          accentHex: '#fbbf24',
          showTubeDiagram: true,
          frontHeader: 'MERIDIAN QA INTEGRITY · TUBE-WALL LOG',
          frontTitle: 'E-410B Tube-Bundle Report',
          frontSubtitle: 'Inspected March 3, 2024 (11 Days Pre-Eruption)',
          frontRows: [
            'UNIT: Reboiler E-410B (Therminol VP-1 Tubes)',
            'TUBES 18–24 WALL LOSS: 14.0% (CRITICAL)',
            'LEAK TEST: Diphenyl-Oxide Micro-Weeping',
            'QA VERDICT: MANDATORY IMMEDIATE SHUTDOWN',
            'EST. TURNAROUND COST: $2.4M Q1 PENALTY',
          ],
          frontCalloutTitle: 'CRITICAL INTEGRITY FAILURE:',
          frontCalloutLines: [
            '14% tube-wall thinning & diphenyl-oxide',
            'micro-weeping confirmed on March 3, 2024!',
            'QA ordered immediate unit shutdown.',
          ],
          frontClueId: 'c2_clue_tube_wall',
          backHeader: 'EXECUTIVE OVERRIDE · BLOCK T-410',
          backTitle: 'Superintendent Deferral Directive',
          backRows: [
            'OVERRIDE: DEFER TO Q2 — PRODUCTION HOLD',
            'Signed: Victor Hale (V.H.) — March 4, 2024',
            'Note: March shutdown triggers $2.4M Q1',
            'supply penalty & cancels division bonus.',
            'Action: Hold tubes until April turnaround.',
          ],
          backStamp: 'DEFER TO Q2 · SIGNED V.H.',
          backClueId: 'c2_clue_tube_defer',
        },
        maxAnisotropy
      );
    case 'c2_weighbridge_slip':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'tractor_ticket_wide',
          boardColor: 0xcbd5e1,
          accentHex: '#f97316',
          frontHeader: 'MERIDIAN SOUTH GATE · AXLE SCALE #WG-210',
          frontTitle: 'Automated Weighbridge Slip',
          frontSubtitle: 'March 14, 2024 Night Shift · Contractor Rig TRK-99X',
          frontRows: [
            'GATE ENTRY: 01:58 AM · GROSS: 36.4 t (LOADED)',
            'GATE EXIT:  02:24 AM · TARE:  22.1 t (EMPTY)',
            'NET CARGO DELTA: -14.3 METRIC TONS',
            'EST. VOLUME UNLOADED: ~14,000 LITERS',
            'DIRECTION: DELIVERED INTO MERIDIAN PLANT',
          ],
          frontCalloutTitle: 'AXLE-SCALE PROOF OF DELIVERY:',
          frontCalloutLines: [
            'Tanker arrived LOADED (36.4 t) at 01:58 AM',
            'and exited EMPTY (22.1 t) at 02:24 AM!',
            '14.3 tons unloaded inside Meridian!',
          ],
          frontClueId: 'c2_clue_wb_weights',
          backHeader: 'SOUTH GATE NIGHT DISPATCH STUB',
          backTitle: 'Bay 4 Escort Authorization',
          backRows: [
            'VEHICLE: Unmarked Vacuum Rig TRK-99X',
            'DESTINATION: Bay 4 · Reboiler E-410B Alley',
            'DRIVER NAME: [ OMITTED — NIGHT ESCORT ]',
            'AUTH CODE: SUP-VH-04 (Night Bypass)',
            'Window matches 02:10 AM sump-level jump.',
          ],
          backStamp: 'BAY 4 · DRIVER ID OMITTED',
          backClueId: 'c2_clue_wb_bay',
        },
        maxAnisotropy
      );
    case 'c2_slop_ticket':
      return buildTwoSidedDocumentModel(
        {
          formFactor: 'voucher_stub_wide',
          boardColor: 0xd8c39e,
          accentHex: '#ef4444',
          frontHeader: 'CONTRACTOR TRANSFER VOUCHER · #M-904',
          frontTitle: 'Bay 4 Basin Rinse Ticket',
          frontSubtitle: 'Recovered Behind Bypass Valve V-412 Guard',
          frontRows: [
            'VOUCHER: #M-904 · MAR 14, 2024 NIGHT SHIFT',
            'COVER DESC: Routine Catch-Basin Rinse',
            'PROCESS TIE-IN: NONE [SCRATCHED OUT]',
            'BAY: Reboiler Alley Bay 4',
            'STATUS: OIL-STAINED · FLIP TO REVERSE',
          ],
          frontCalloutTitle: 'DECOY COVER PAPERWORK:',
          frontCalloutLines: [
            'Billed on front as a harmless catch-basin',
            'rinse—but found hidden behind Bypass',
            'Valve V-412\'s sheet-metal guard!',
          ],
          frontClueId: 'c2_clue_slop_order',
          backHeader: 'HANDWRITTEN DUMP INSTRUCTIONS (REVERSE)',
          backTitle: 'Off-Book Glycol Slop Order',
          backRows: [
            'OPEN V-412 · 02:10 AM · BAY 4 TIE-IN',
            'CARGO: 14,000 L RECLAIMED GLYCOL SLOP',
            'ORDER: HOLD TI-410B AT 172C ON BOARD',
            'SUPERVISOR AUTH CODE: SUP-VH-04',
            'KICKBACK: $12,000 CASH TO SUP-VH-04 ON EXIT',
          ],
          backStamp: 'SUP-VH-04 · $12,000 KICKBACK',
          backClueId: 'c2_clue_slop_back',
        },
        maxAnisotropy
      );
    default:
      return null;
  }
}
