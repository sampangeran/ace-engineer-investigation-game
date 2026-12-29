import * as THREE from 'three';
import type { InspectionModelType } from '../../types/game';
import {
  type BuiltExhibit3D,
  addClipboardClip,
  addRibbedScrewCap,
  canvasRectToCylinderLocal,
  canvasRectToPlaneLocal,
  createInvisibleHitZone,
  createRoundedRectShape,
  makeCanvasTexture,
} from './exhibitPrimitives';

function buildSampleVialModel(
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // 1. Outer borosilicate amber glass bottle via LatheGeometry
  const bottleProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.32),
    new THREE.Vector2(0.76, -1.32),
    new THREE.Vector2(0.85, -1.25),
    new THREE.Vector2(0.87, -1.14),
    new THREE.Vector2(0.87, 0.52),
    new THREE.Vector2(0.85, 0.66),
    new THREE.Vector2(0.76, 0.80),
    new THREE.Vector2(0.56, 0.94),
    new THREE.Vector2(0.45, 1.03),
    new THREE.Vector2(0.45, 1.24),
    new THREE.Vector2(0.49, 1.27),
    new THREE.Vector2(0.49, 1.32),
    new THREE.Vector2(0.39, 1.32),
  ];
  const bottleGeo = new THREE.LatheGeometry(bottleProfile, 56);
  const bottleMat = isSoftwareGl
    ? new THREE.MeshStandardMaterial({
        color: 0xc26a19,
        roughness: 0.12,
        metalness: 0.14,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
      })
    : new THREE.MeshPhysicalMaterial({
        color: 0xc9701c,
        roughness: 0.08,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        reflectivity: 0.92,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
  geometries.push(bottleGeo);
  materials.push(bottleMat);
  const bottleMesh = new THREE.Mesh(bottleGeo, bottleMat);
  bottleMesh.renderOrder = 6;
  group.add(bottleMesh);

  // 2. Thick glass base disc (adds visual glass bottom refraction depth)
  const baseGlassGeo = new THREE.CylinderGeometry(0.81, 0.77, 0.11, 48);
  const baseGlassMat = new THREE.MeshStandardMaterial({
    color: 0x7c360b,
    roughness: 0.16,
    metalness: 0.12,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  geometries.push(baseGlassGeo);
  materials.push(baseGlassMat);
  const baseGlass = new THREE.Mesh(baseGlassGeo, baseGlassMat);
  baseGlass.position.y = -1.24;
  baseGlass.renderOrder = 4;
  group.add(baseGlass);

  // 3. Inner Benzyl Chloride amber liquid column + concave meniscus
  const liquidGeo = new THREE.CylinderGeometry(0.785, 0.785, 1.36, 48);
  const liquidMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    emissive: 0x451a03,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  geometries.push(liquidGeo);
  materials.push(liquidMat);
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.position.y = -0.44;
  liquidMesh.renderOrder = 2;
  group.add(liquidMesh);

  const meniscusProfile = [
    new THREE.Vector2(0.0, -0.025),
    new THREE.Vector2(0.45, -0.015),
    new THREE.Vector2(0.72, 0.008),
    new THREE.Vector2(0.785, 0.042),
  ];
  const meniscusGeo = new THREE.LatheGeometry(meniscusProfile, 48);
  const meniscusMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  geometries.push(meniscusGeo);
  materials.push(meniscusMat);
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusMesh.position.y = 0.24;
  meniscusMesh.renderOrder = 3;
  group.add(meniscusMesh);

  // 4. Settled dark polymer tar precipitate pool at base & rear interior wall (CLUE TARGET: clue_vial_tar)
  const tarTex = makeCanvasTexture(512, 256, maxAnisotropy, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#3a1c0d');
    grad.addColorStop(0.45, '#1d0d07');
    grad.addColorStop(1, '#0d0604');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    // Viscous polymer streaks & darker nodules
    for (let i = 0; i < 48; i++) {
      const rx = (i * 73) % w;
      const ry = ((i * 41) % (h - 30)) + 15;
      const rad = 10 + (i % 18);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(12, 5, 3, 0.55)' : 'rgba(92, 42, 16, 0.35)';
      ctx.beginPath();
      ctx.ellipse(rx, ry, rad * 1.4, rad * 0.75, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  textures.push(tarTex);

  const tarBaseGeo = new THREE.CylinderGeometry(0.765, 0.75, 0.38, 44);
  const tarMat = new THREE.MeshStandardMaterial({
    map: tarTex,
    color: 0x2a140c,
    emissive: 0x000000,
    roughness: 0.22,
    metalness: 0.08,
  });
  geometries.push(tarBaseGeo);
  materials.push(tarMat);
  const tarBaseMesh = new THREE.Mesh(tarBaseGeo, tarMat);
  tarBaseMesh.position.y = -0.99;
  tarBaseMesh.userData.clueId = 'clue_vial_tar';
  tarBaseMesh.renderOrder = 1;
  group.add(tarBaseMesh);
  hitTargets.push(tarBaseMesh);

  // Thick climbed viscous tar mound clinging to the rear-bottom wall (-Z) so inspecting behind is dramatic
  const tarMoundGeo = new THREE.SphereGeometry(0.56, 28, 20);
  tarMoundGeo.scale(1.12, 0.62, 0.58);
  geometries.push(tarMoundGeo);
  const tarMoundMesh = new THREE.Mesh(tarMoundGeo, tarMat);
  tarMoundMesh.position.set(0.02, -0.82, -0.44);
  tarMoundMesh.userData.clueId = 'clue_vial_tar';
  tarMoundMesh.renderOrder = 1;
  group.add(tarMoundMesh);
  hitTargets.push(tarMoundMesh);

  // 5. Bright safety-yellow ribbed polymer screw cap (matches Case File thumbnail)
  addRibbedScrewCap(group, geometries, materials, {
    y: 1.46,
    radius: 0.52,
    height: 0.42,
    capColor: 0xfacc15,
    ribColor: 0xeab308,
    ribCount: 28,
  });

  // 6. Yellow QA tamper-evident crimp band with visible sliced cut (CLUE TARGET: clue_vial_seal)
  const sealTex = makeCanvasTexture(1024, 256, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, h);

    // Subtle hazard chevrons along top/bottom rim
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(0, 0, w, 24);
    ctx.fillRect(0, h - 24, w, 24);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 46px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('QA TAMPER SEAL · DO NOT BREAK', w * 0.25, h * 0.5);
    ctx.fillText('QA TAMPER SEAL · UNIT 204', w * 0.75, h * 0.5);

    // Razor-sliced diagonal cut across front center (u ~ 0.5 -> +Z on default cylinder after rotateY)
    const cutX = w * 0.5;
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(cutX - 42, 0);
    ctx.lineTo(cutX + 18, h * 0.52);
    ctx.lineTo(cutX - 12, h);
    ctx.stroke();

    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cutX - 42, 0);
    ctx.lineTo(cutX + 18, h * 0.52);
    ctx.lineTo(cutX - 12, h);
    ctx.stroke();

    // Small peeled yellow edge highlight
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(cutX + 18, h * 0.52);
    ctx.lineTo(cutX + 54, h * 0.36);
    ctx.lineTo(cutX + 34, h * 0.68);
    ctx.closePath();
    ctx.fill();
  });
  textures.push(sealTex);

  const sealGeo = new THREE.CylinderGeometry(0.542, 0.495, 0.28, 48, 1, true);
  const sealMat = new THREE.MeshStandardMaterial({
    map: sealTex,
    roughness: 0.35,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  geometries.push(sealGeo);
  materials.push(sealMat);
  const sealMesh = new THREE.Mesh(sealGeo, sealMat);
  sealMesh.position.y = 1.18;
  // Cylinder UV u=0.5 faces +Z when rotated by Math.PI
  sealMesh.rotation.y = Math.PI;
  sealMesh.userData.clueId = 'clue_vial_seal';
  group.add(sealMesh);
  hitTargets.push(sealMesh);

  // 7. Curved wrapped lab paper label on front (+Z) half only so back wall (-Z) stays see-through!
  const labelTex = makeCanvasTexture(1024, 640, maxAnisotropy, (ctx, w, h) => {
    // Matte lab sticker parchment
    ctx.fillStyle = '#f8f5ec';
    ctx.fillRect(0, 0, w, h);

    // Subtle paper grain & border
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Navy top header bar
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(18, 18, w - 36, 98);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 34px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('HALCYON QA LAB', 52, 78);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('GRAB SAMPLE', w - 52, 78);

    // Sample ID & Chemical Name
    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 64px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ID: #204-B', 52, 198);

    ctx.fillStyle = '#334155';
    ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Benzyl Chloride · R-204 Discharge', 52, 254);

    // Divider line
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(52, 286);
    ctx.lineTo(w - 52, 286);
    ctx.stroke();

    // Lot Number box with crossed-out #84 overwritten in blue ballpoint pen to #88
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(52, 314, w - 104, 138);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 314, w - 104, 138);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('BATCH LOT:', 78, 366);

    // Printed original Lot #84
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 58px "JetBrains Mono", monospace';
    ctx.fillText('Lot #84', 78, 428);

    // Heavy ink strikethrough across #84
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(212, 418);
    ctx.lineTo(352, 396);
    ctx.moveTo(210, 404);
    ctx.lineTo(354, 424);
    ctx.stroke();

    // Handwritten blue ballpoint arrow + #88
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'italic bold 68px "Bricolage Grotesque", sans-serif';
    ctx.fillText('→ #88', 385, 426);

    // Red tamper annotation circle
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.85)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(505, 406, 136, 46, -0.05, 0, Math.PI * 2);
    ctx.stroke();

    // Footer metadata + barcode
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('COLLECTED: 02:45 AM  ·  UNIT 204', 52, 504);

    // Barcode stripes
    ctx.fillStyle = '#0f172a';
    let bx = 52;
    const bars = [4, 2, 6, 2, 3, 5, 2, 8, 2, 3, 4, 2, 6, 3, 2, 5, 3, 7, 2, 4, 6, 2, 3, 5, 2, 6, 4, 2, 5, 3, 8, 2, 4, 3, 6, 2, 4];
    for (let i = 0; i < bars.length && bx < w - 70; i++) {
      const bw = bars[i] * 3.5;
      if (i % 2 === 0) {
        ctx.fillRect(bx, 526, bw, 68);
      }
      bx += bw + 4;
    }
  });
  textures.push(labelTex);

  // Arc spanning centered on +Z (theta=0 in Three.js CylinderGeometry is +Z, so thetaStart = -arc/2)
  const labelArc = Math.PI * 0.92;
  const labelGeo = new THREE.CylinderGeometry(
    0.884,
    0.884,
    1.18,
    48,
    1,
    true,
    -labelArc / 2,
    labelArc
  );
  const labelMat = new THREE.MeshStandardMaterial({
    map: labelTex,
    roughness: 0.78,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  geometries.push(labelGeo);
  materials.push(labelMat);
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = -0.22;
  labelMesh.userData.clueId = 'clue_vial_seal';
  labelMesh.renderOrder = 7;
  group.add(labelMesh);
  hitTargets.push(labelMesh);

  // Subtle calibration graduation lines along rear glass wall (-Z) for scientific realism
  const gradTex = makeCanvasTexture(256, 512, maxAnisotropy, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.lineWidth = 4;
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    const marks = [
      { y: 110, label: '40 mL' },
      { y: 205, label: '30 mL' },
      { y: 300, label: '20 mL' },
      { y: 395, label: '10 mL' },
    ];
    marks.forEach((m) => {
      ctx.beginPath();
      ctx.moveTo(45, m.y);
      ctx.lineTo(118, m.y);
      ctx.stroke();
      ctx.fillText(m.label, 128, m.y + 9);
    });
  });
  textures.push(gradTex);
  const gradGeo = new THREE.CylinderGeometry(0.882, 0.882, 1.32, 24, 1, true, Math.PI - 0.35, 0.7);
  const gradMat = new THREE.MeshBasicMaterial({
    map: gradTex,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });
  geometries.push(gradGeo);
  materials.push(gradMat);
  const gradMesh = new THREE.Mesh(gradGeo, gradMat);
  gradMesh.position.y = -0.25;
  gradMesh.renderOrder = 7;
  group.add(gradMesh);

  // Center bottle vertically nicely
  group.position.y = -0.15;

  // Map the front clue pin directly onto the printed "Lot #84" text on the curved label
  // (both labelMesh and the sliced yellow cap sealMesh remain tappable for clue_vial_seal)
  const lot84Anchor = canvasRectToCylinderLocal(
    { x: 78, y: 382, w: 266, h: 52 },
    {
      canvasW: 1024,
      canvasH: 640,
      radius: 0.884,
      height: 1.18,
      meshY: -0.22,
      thetaStart: -labelArc / 2,
      thetaLength: labelArc,
      radialOffset: 0.03,
    }
  );

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'clue_vial_seal',
        position: lot84Anchor.position,
        normal: lot84Anchor.normal,
        visibilityDotThreshold: 0.15,
      },
      {
        clueId: 'clue_vial_tar',
        position: new THREE.Vector3(0.0, -0.96, -0.89),
        normal: new THREE.Vector3(0, -0.12, -0.99).normalize(),
        visibilityDotThreshold: 0.12,
      },
    ],
    defaultCameraPos: new THREE.Vector3(-0.18, 0.28, 4.95),
    backCameraPos: new THREE.Vector3(-0.35, -0.15, -4.95),
    minDistance: 2.8,
    maxDistance: 7.4,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function buildSensorLogModel(maxAnisotropy: number): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // 1. Thick Industrial Dark Teal-Slate Clipboard Body (matches Case File thumbnail)
  const boardShape = createRoundedRectShape(2.58, 3.42, 0.14);
  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  boardGeo.center();
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x1b3344,
    roughness: 0.58,
    metalness: 0.22,
  });
  geometries.push(boardGeo);
  materials.push(boardMat);
  const boardMesh = new THREE.Mesh(boardGeo, boardMat);
  group.add(boardMesh);

  // 2. Matte Black Binder Clip with Twin Silver Wire Fold-Back Handles (matches thumbnail)
  addClipboardClip(group, geometries, materials, 'binder_wire', 1.66, 0.06);

  // 3. Layered Cream Paper Stack (visible thick edge stack)
  const paperEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xf1ead8,
    roughness: 0.85,
    metalness: 0.0,
  });
  materials.push(paperEdgeMat);

  const lowerSheetGeo = new THREE.BoxGeometry(2.26, 2.94, 0.026);
  geometries.push(lowerSheetGeo);
  const sheet2 = new THREE.Mesh(lowerSheetGeo, paperEdgeMat);
  sheet2.position.set(0.022, -0.07, 0.072);
  sheet2.rotation.z = -0.012;
  group.add(sheet2);

  // 4. Front DCS Strip-Chart Printout Texture (cream grid paper + cyan chart lines)
  const frontTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#faf6ea';
    ctx.fillRect(0, 0, w, h);

    // Top margin space for metal clip
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('HALCYON UNIT 204 · CONTROL ROOM B', 56, 150);
    ctx.fillStyle = '#475569';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText('DEC 18, 2023 · SHIFT 01:00–03:00', 56, 188);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 46px "Bricolage Grotesque", sans-serif';
    ctx.fillText('DCS Strip-Chart: TIC-204 & PI-204', 56, 250);

    // Chart Box
    const cx = 56;
    const cy = 290;
    const cw = w - 112;
    const ch = 480;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx, cy, cw, ch);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.strokeRect(cx, cy, cw, ch);

    // Grid lines
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    for (let i = 1; i < 8; i++) {
      const gx = cx + (cw / 8) * i;
      ctx.beginPath();
      ctx.moveTo(gx, cy);
      ctx.lineTo(gx, cy + ch);
      ctx.stroke();
    }
    for (let j = 1; j < 6; j++) {
      const gy = cy + (ch / 6) * j;
      ctx.beginPath();
      ctx.moveTo(cx, gy);
      ctx.lineTo(cx + cw, gy);
      ctx.stroke();
    }

    // 14-minute blackout band (01:58 to 02:12)
    const bx = cx + cw * 0.44;
    const bw = cw * 0.24;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
    ctx.fillRect(bx, cy, bw, ch);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(bx, cy, bw, ch);
    ctx.setLineDash([]);

    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('14-MIN BLACKOUT', bx + bw / 2, cy + 54);
    ctx.fillText('01:58 – 02:12', bx + bw / 2, cy + 88);
    ctx.textAlign = 'left';

    // TIC-204 Temp Curve (Blue -> Red spike)
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy + ch - 86);
    ctx.lineTo(cx + cw * 0.22, cy + ch - 94);
    ctx.lineTo(cx + cw * 0.44, cy + ch - 135);
    ctx.stroke();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + cw * 0.68, cy + ch - 295);
    ctx.lineTo(cx + cw * 0.82, cy + 72);
    ctx.lineTo(cx + cw - 18, cy + 44);
    ctx.stroke();

    // PI-204 Pressure Curve (Amber)
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy + ch - 52);
    ctx.lineTo(cx + cw * 0.44, cy + ch - 78);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + cw * 0.68, cy + ch - 220);
    ctx.lineTo(cx + cw * 0.86, cy + 120);
    ctx.lineTo(cx + cw - 18, cy + 92);
    ctx.stroke();

    // Legend
    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('■ TIC-204 TEMP (MAX 218.4°C)', cx, cy + ch + 46);
    ctx.fillStyle = '#d97706';
    ctx.fillText('■ PI-204 PRESS (PEAK 295 psi)', cx + 480, cy + ch + 46);

    // Operator log summary table
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(cx, cy + ch + 82, cw, 165);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.strokeRect(cx, cy + ch + 82, cw, 165);

    ctx.fillStyle = '#1e293b';
    ctx.font = '600 25px "JetBrains Mono", monospace';
    ctx.fillText('01:15:00  BATCH R-204 CHARGED · AUTO COOLING ON', cx + 24, cy + ch + 130);
    ctx.fillText('01:55:40  TIC-204 HIGH-TEMP PRE-ALARM (135°C)', cx + 24, cy + ch + 174);
    ctx.fillText('02:14:02  VESSEL RUPTURE · EMERGENCY VENT FAIL', cx + 24, cy + ch + 218);

    // Smudged fine-print override footer (CLUE ZONE)
    const fy = h - 255;
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(cx, fy, cw, 195);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.strokeRect(cx, fy, cw, 195);

    // Coffee/ink smudge
    ctx.fillStyle = 'rgba(120, 53, 15, 0.14)';
    ctx.beginPath();
    ctx.ellipse(cx + 165, fy + 92, 130, 58, -0.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('SYSTEM AUDIT FOOTER (SMUDGED):', cx + 24, fy + 48);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('01:58:12 — MANUAL OVERRIDE OVR-V204B ENGAGED', cx + 24, fy + 98);
    ctx.fillText('COOLING VALVE THROTTLED TO 12% OPEN', cx + 24, fy + 138);
    ctx.fillStyle = '#b91c1c';
    ctx.fillText('ALARM SUPPRESSED · OP: M. VANCE', cx + 24, fy + 176);
  });
  textures.push(frontTex);

  const frontSheetGeo = new THREE.BoxGeometry(2.26, 2.94, 0.018);
  const frontSheetMat = new THREE.MeshStandardMaterial({
    map: frontTex,
    roughness: 0.78,
    metalness: 0.02,
  });
  geometries.push(frontSheetGeo);
  materials.push(frontSheetMat);
  const frontSheet = new THREE.Mesh(frontSheetGeo, frontSheetMat);
  frontSheet.position.set(0, -0.06, 0.088);
  group.add(frontSheet);

  // 5. Reverse Equipment Maintenance Ledger taped/clipped on the back of the clipboard
  const backTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#f5f0e1';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#a8a29e';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    ctx.fillStyle = '#1c1917';
    ctx.fillRect(24, 24, w - 48, 124);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText('UNIT 204 EQUIPMENT MAINTENANCE LEDGER', 58, 80);
    ctx.fillStyle = '#e7e5e4';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText('REVERSE ARCHIVE SHEET · FORM M-204-R', 58, 120);

    // Ledger ruled rows
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 2;
    for (let y = 210; y < h - 90; y += 64) {
      ctx.beginPath();
      ctx.moveTo(52, y);
      ctx.lineTo(w - 52, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#44403c';
    ctx.font = '600 26px "JetBrains Mono", monospace';
    ctx.fillText('WO #4412 · DEC 04, 2023 · P-201 Seal — PASS', 64, 255);
    ctx.fillText('WO #4415 · DEC 08, 2023 · TIC-204 Zero — PASS', 64, 319);
    ctx.fillText('WO #4417 · DEC 10, 2023 · C-301 Caustic — DONE', 64, 383);

    // Highlighted Work Order #4419 Box (CLUE TARGET: clue_log_rd320)
    const wy = 470;
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(52, wy, w - 104, 420);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 7;
    ctx.strokeRect(52, wy, w - 104, 420);

    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 36px "JetBrains Mono", monospace';
    ctx.fillText('WORK ORDER #4419 · DEC 12, 2023', 82, wy + 68);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Out of standard 165 psi rupture discs.', 82, wy + 132);
    ctx.fillText('Installed spare 320 psi disc on RD-204', 82, wy + 186);
    ctx.fillText('with spectacle blind CLOSED.', 82, wy + 240);

    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText('VESSEL R-204 MAX PRESSURE: 185 psi!', 82, wy + 312);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'italic bold 32px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Approved: Dr. E. Rostova', 82, wy + 378);

    // Footer stamp
    ctx.strokeStyle = 'rgba(185, 28, 28, 0.72)';
    ctx.lineWidth = 6;
    ctx.strokeRect(w - 390, h - 220, 310, 108);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText('DO NOT DISCARD', w - 364, h - 156);
  });
  textures.push(backTex);

  const backSheetGeo = new THREE.PlaneGeometry(2.22, 2.90);
  const backSheetMat = new THREE.MeshStandardMaterial({
    map: backTex,
    roughness: 0.82,
    metalness: 0.02,
  });
  geometries.push(backSheetGeo);
  materials.push(backSheetMat);
  const backSheet = new THREE.Mesh(backSheetGeo, backSheetMat);
  backSheet.position.set(0, -0.04, -0.068);
  backSheet.rotation.y = Math.PI;
  group.add(backSheet);

  // Interactive 3D Clue Hit Zones & Anchors derived directly from painted texture rectangles
  const frontOverrideMapped = canvasRectToPlaneLocal(
    { x: 52, y: 1085, w: 920, h: 195 },
    {
      canvasW: 1024,
      canvasH: 1340,
      planeW: 2.24,
      planeH: 2.94,
      centerX: 0,
      centerY: -0.06,
      surfaceZ: 0.086,
      zOffset: 0.04,
    }
  );
  const backWoMapped = canvasRectToPlaneLocal(
    { x: 64, y: 470, w: 896, h: 420 },
    {
      canvasW: 1024,
      canvasH: 1340,
      planeW: 2.22,
      planeH: 2.90,
      centerX: 0,
      centerY: -0.04,
      surfaceZ: -0.068,
      zOffset: 0.04,
      isBackFace: true,
    }
  );

  const frontClueHit = createInvisibleHitZone(
    'clue_log_override',
    frontOverrideMapped.size.width,
    frontOverrideMapped.size.height,
    0.06,
    [frontOverrideMapped.position.x, frontOverrideMapped.position.y, frontOverrideMapped.position.z - 0.01],
    geometries,
    materials
  );
  group.add(frontClueHit);
  hitTargets.push(frontClueHit);

  const backClueHit = createInvisibleHitZone(
    'clue_log_rd320',
    backWoMapped.size.width,
    backWoMapped.size.height,
    0.06,
    [backWoMapped.position.x, backWoMapped.position.y, backWoMapped.position.z + 0.01],
    geometries,
    materials
  );
  group.add(backClueHit);
  hitTargets.push(backClueHit);

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'clue_log_override',
        position: frontOverrideMapped.position,
        normal: frontOverrideMapped.normal,
        visibilityDotThreshold: 0.25,
      },
      {
        clueId: 'clue_log_rd320',
        position: backWoMapped.position,
        normal: backWoMapped.normal,
        visibilityDotThreshold: 0.25,
      },
    ],
    defaultCameraPos: new THREE.Vector3(0.28, 0.12, 4.95),
    backCameraPos: new THREE.Vector3(-0.22, 0.08, -4.95),
    minDistance: 2.9,
    maxDistance: 7.5,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function buildSafetyReportModel(maxAnisotropy: number): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // 1. Dark Gunmetal Metallic Clipboard with 4 Corner Rivets & Wide Stamped Silver Spring Clip (matches thumbnail)
  const boardShape = createRoundedRectShape(2.62, 3.44, 0.12);
  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  boardGeo.center();
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x2b3440,
    roughness: 0.42,
    metalness: 0.62,
  });
  const rivetMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.22,
    metalness: 0.9,
  });
  geometries.push(boardGeo);
  materials.push(boardMat, rivetMat);
  group.add(new THREE.Mesh(boardGeo, boardMat));

  // 4 Corner Rivets matching the gunmetal clipboard thumbnail
  const rivetGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.125, 16);
  rivetGeo.rotateX(Math.PI / 2);
  geometries.push(rivetGeo);
  [
    [-1.12, 1.52],
    [1.12, 1.52],
    [-1.12, -1.52],
    [1.12, -1.52],
  ].forEach(([rx, ry]) => {
    const rivet = new THREE.Mesh(rivetGeo, rivetMat);
    rivet.position.set(rx, ry, 0.0);
    group.add(rivet);
  });

  // Wide stamped silver steel spring clip at top center
  addClipboardClip(group, geometries, materials, 'riveted_silver', 1.66, 0.06);

  // Layered white report pages clipped to board
  const sidePaperMat = new THREE.MeshStandardMaterial({
    color: 0xe7e0cf,
    roughness: 0.88,
    metalness: 0.0,
  });
  materials.push(sidePaperMat);

  const midSheetGeo = new THREE.BoxGeometry(2.24, 2.94, 0.018);
  geometries.push(midSheetGeo);
  const midSheet = new THREE.Mesh(midSheetGeo, sidePaperMat);
  midSheet.position.set(0.025, -0.08, 0.066);
  midSheet.rotation.z = -0.014;
  group.add(midSheet);

  // Front Page: EPA-204 Batch Purity Certification with yellow/black hazard header & red circular stamp
  const frontTex = makeCanvasTexture(1024, 1360, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#faf8f2';
    ctx.fillRect(0, 0, w, h);

    // Yellow & black diagonal hazard header bar (matches Case File thumbnail)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 74, w, 46);
    ctx.clip();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 74, w, 46);
    ctx.fillStyle = '#111827';
    for (let sx = -60; sx < w + 60; sx += 56) {
      ctx.beginPath();
      ctx.moveTo(sx, 74);
      ctx.lineTo(sx + 28, 74);
      ctx.lineTo(sx + 4, 120);
      ctx.lineTo(sx - 24, 120);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('HALCYON QA · FORM EPA-204', 64, 166);

    // Red circular QA stamp ("FILED 02:20 AM") matching thumbnail seal
    ctx.save();
    ctx.translate(w - 175, 195);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('FILED', 0, -8);
    ctx.fillText('02:20 AM', 0, 22);
    ctx.restore();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 48px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Batch Purity & Spill Report', 64, 198);
    ctx.fillStyle = '#475569';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Unit 204 · Lot #88 Pre-Charge Certification', 64, 246);

    // Purity Table
    const tx = 64;
    const ty = 300;
    const tw = w - 128;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(tx, ty, tw, 72);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText('COMPONENT', tx + 24, ty + 46);
    ctx.fillText('SPEC', tx + 430, ty + 46);
    ctx.fillText('MEASURED', tx + 650, ty + 46);

    const rows = [
      { name: 'Benzyl Chloride', spec: '≥ 94.0%', val: '94.5% wt', altered: false },
      { name: 'Moisture (H₂O)', spec: '< 100 ppm', val: '85 ppm', altered: false },
      { name: 'BHT Stabilizer', spec: '≥ 0.20% wt', val: '0.52% wt*', altered: true },
      { name: 'Residual Fe³⁺', spec: '< 5 ppm', val: 'ND', altered: false },
    ];

    rows.forEach((r, idx) => {
      const ry = ty + 72 + idx * 124;
      ctx.fillStyle = r.altered ? '#fffbeb' : idx % 2 === 0 ? '#ffffff' : '#f1f5f9';
      ctx.fillRect(tx, ry, tw, 124);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.strokeRect(tx, ry, tw, 124);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 30px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(r.name, tx + 24, ry + 72);
      ctx.fillStyle = '#475569';
      ctx.font = '600 26px "JetBrains Mono", monospace';
      ctx.fillText(r.spec, tx + 430, ry + 72);

      if (r.altered) {
        // Thick chalky whiteout patch smeared over original "0.02%"
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(tx + 634, ry + 20, 238, 84);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.strokeRect(tx + 634, ry + 20, 238, 84);

        // Faint bleed-through "0.02" ghost underneath
        ctx.fillStyle = 'rgba(100, 116, 139, 0.24)';
        ctx.font = 'bold 34px "JetBrains Mono", monospace';
        ctx.fillText('0.02%', tx + 654, ry + 66);

        // Overwritten bold ink "0.52% wt*"
        ctx.fillStyle = '#b91c1c';
        ctx.font = 'bold 36px "JetBrains Mono", monospace';
        ctx.fillText('0.52% wt*', tx + 648, ry + 74);
      } else {
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 30px "JetBrains Mono", monospace';
        ctx.fillText(r.val, tx + 650, ry + 72);
      }
    });

    // Certification block
    ctx.fillStyle = '#334155';
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('QA Certification: Batch meets all stabilization standards for', 64, 910);
    ctx.fillText('batch thermal processing in Reactor R-204.', 64, 952);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, 1120);
    ctx.lineTo(540, 1120);
    ctx.stroke();

    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'italic bold 48px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Dr. Elena Rostova', 82, 1102);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText('DIRECTOR OF PROCESS ENG. & QA · HALCYON', 64, 1164);
  });
  textures.push(frontTex);

  // Back Page: 05:19 AM Fax Header + Unresolved OSHA Citation #PSM-204-9
  const backTex = makeCanvasTexture(1024, 1360, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#f8f4e8';
    ctx.fillRect(0, 0, w, h);

    // Thermal Fax Header Strip
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(42, 42, w - 84, 116);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText('FAX TX · 12/18/2023 05:19 AM · PG 02/02', 70, 92);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText('FROM: HALCYON-QA-204   TO: EPA REGION 6', 70, 132);

    // OSHA Citation Box
    const oy = 216;
    ctx.fillStyle = '#fef2f2';
    ctx.fillRect(58, oy, w - 116, 510);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 8;
    ctx.strokeRect(58, oy, w - 116, 510);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(58, oy, w - 116, 92);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px "JetBrains Mono", monospace';
    ctx.fillText('OSHA CITATION #PSM-204-9', 90, oy + 58);

    ctx.fillStyle = '#991b1b';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText('STATUS: UNRESOLVED · WILLFUL', 90, oy + 152);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('29 CFR 1910.119 — Process Safety Mgmt:', 90, oy + 224);
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('• Over-rated relief hardware on Unit 204', 90, oy + 286);
    ctx.fillText('• Unverified catalyst washout logbook', 90, oy + 340);
    ctx.fillText('• Late EPA incident notification (+3 hrs)', 90, oy + 394);

    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('DISCREPANCY: FRONT STAMP 02:20 AM', 90, oy + 468);

    // Handwritten margin note
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'italic bold 40px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Keep attached copy out of Board packet!', 86, 860);
    ctx.fillText('— E.R.', 86, 916);

    // Footer barcode line
    ctx.fillStyle = '#64748b';
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText('ARCHIVE REF: HAL-PSM-204-09B · REVERSE COPY', 64, h - 84);
  });
  textures.push(backTex);

  const mainSheetGeo = new THREE.BoxGeometry(2.24, 2.94, 0.02);
  const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78, metalness: 0.02 });
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.78, metalness: 0.02 });
  geometries.push(mainSheetGeo);
  materials.push(frontMat, backMat);

  const frontPage = new THREE.Mesh(mainSheetGeo, [
    sidePaperMat,
    sidePaperMat,
    sidePaperMat,
    sidePaperMat,
    frontMat,
    sidePaperMat,
  ]);
  frontPage.position.set(0, -0.07, 0.084);
  group.add(frontPage);

  const backFacePlaneGeo = new THREE.PlaneGeometry(2.24, 2.94);
  geometries.push(backFacePlaneGeo);
  const backFace = new THREE.Mesh(backFacePlaneGeo, backMat);
  backFace.position.set(0, -0.04, -0.064);
  backFace.rotation.y = Math.PI;
  group.add(backFace);

  // Interactive 3D Clue Hit Zones & Anchors derived directly from painted texture rectangles
  const bhtMapped = canvasRectToPlaneLocal(
    { x: 698, y: 640, w: 238, h: 84 },
    {
      canvasW: 1024,
      canvasH: 1360,
      planeW: 2.24,
      planeH: 2.94,
      centerX: 0,
      centerY: -0.07,
      surfaceZ: 0.094,
      zOffset: 0.04,
    }
  );
  const oshaMapped = canvasRectToPlaneLocal(
    { x: 58, y: 216, w: 908, h: 510 },
    {
      canvasW: 1024,
      canvasH: 1360,
      planeW: 2.24,
      planeH: 2.94,
      centerX: 0,
      centerY: -0.04,
      surfaceZ: -0.064,
      zOffset: 0.04,
      isBackFace: true,
    }
  );

  const frontHit = createInvisibleHitZone(
    'clue_report_bht',
    Math.max(0.75, bhtMapped.size.width + 0.2),
    Math.max(0.36, bhtMapped.size.height + 0.16),
    0.06,
    [bhtMapped.position.x, bhtMapped.position.y, bhtMapped.position.z - 0.01],
    geometries,
    materials
  );
  group.add(frontHit);
  hitTargets.push(frontHit);

  const backHit = createInvisibleHitZone(
    'clue_report_epa',
    oshaMapped.size.width,
    oshaMapped.size.height,
    0.06,
    [oshaMapped.position.x, oshaMapped.position.y, oshaMapped.position.z + 0.01],
    geometries,
    materials
  );
  group.add(backHit);
  hitTargets.push(backHit);

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'clue_report_bht',
        position: bhtMapped.position,
        normal: bhtMapped.normal,
        visibilityDotThreshold: 0.25,
      },
      {
        clueId: 'clue_report_epa',
        position: oshaMapped.position,
        normal: oshaMapped.normal,
        visibilityDotThreshold: 0.25,
      },
    ],
    defaultCameraPos: new THREE.Vector3(0.28, 0.14, 4.9),
    backCameraPos: new THREE.Vector3(-0.22, 0.1, -4.9),
    minDistance: 2.85,
    maxDistance: 7.4,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function buildBonusMemoModel(maxAnisotropy: number): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // 1. Cream Executive Letterhead Cardstock (no navy folder — matches Case File thumbnail!)
  const paperEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xe9dfc8,
    roughness: 0.84,
    metalness: 0.0,
  });
  materials.push(paperEdgeMat);

  // Second subtle backing sheet for authentic executive paper stack feel
  const subSheetGeo = new THREE.BoxGeometry(2.38, 3.06, 0.018);
  geometries.push(subSheetGeo);
  const subSheet = new THREE.Mesh(subSheetGeo, paperEdgeMat);
  subSheet.position.set(0.03, -0.02, -0.025);
  subSheet.rotation.z = -0.016;
  group.add(subSheet);

  // 2. Silver Pocket Calculator peeking out along the left edge (matches thumbnail!)
  const calcBodyShape = createRoundedRectShape(0.84, 1.48, 0.08);
  const calcBodyGeo = new THREE.ExtrudeGeometry(calcBodyShape, {
    depth: 0.10,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  calcBodyGeo.center();
  const calcSilverMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.28,
    metalness: 0.78,
  });
  const calcScreenMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.18,
    metalness: 0.3,
  });
  const calcKeyMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.52,
    metalness: 0.15,
  });
  const calcRedKeyMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.45,
    metalness: 0.1,
  });
  geometries.push(calcBodyGeo);
  materials.push(calcSilverMat, calcScreenMat, calcKeyMat, calcRedKeyMat);

  const calcGroup = new THREE.Group();
  calcGroup.add(new THREE.Mesh(calcBodyGeo, calcSilverMat));
  const screenGeo = new THREE.BoxGeometry(0.68, 0.28, 0.02);
  const keyGeo = new THREE.BoxGeometry(0.14, 0.11, 0.035);
  geometries.push(screenGeo, keyGeo);
  const screenMesh = new THREE.Mesh(screenGeo, calcScreenMat);
  screenMesh.position.set(0, 0.46, 0.06);
  calcGroup.add(screenMesh);
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const key = new THREE.Mesh(keyGeo, row === 0 && col === 3 ? calcRedKeyMat : calcKeyMat);
      key.position.set(-0.24 + col * 0.16, 0.14 - row * 0.18, 0.06);
      calcGroup.add(key);
    }
  }
  calcGroup.position.set(-1.32, -0.34, -0.06);
  calcGroup.rotation.z = 0.08;
  group.add(calcGroup);

  // 3. Crimson-Red Executive Ballpoint Pen resting along the right edge (matches thumbnail!)
  const penRedMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.26,
    metalness: 0.28,
  });
  const penSilverMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.2,
    metalness: 0.92,
  });
  materials.push(penRedMat, penSilverMat);

  const barrelGeo = new THREE.CylinderGeometry(0.068, 0.062, 2.24, 24);
  const tipGeo = new THREE.ConeGeometry(0.062, 0.28, 24);
  const capRingGeo = new THREE.CylinderGeometry(0.072, 0.072, 0.06, 24);
  const penClipGeo = new THREE.BoxGeometry(0.024, 0.68, 0.045);
  geometries.push(barrelGeo, tipGeo, capRingGeo, penClipGeo);

  const penGroup = new THREE.Group();
  penGroup.add(new THREE.Mesh(barrelGeo, penRedMat));
  const penTip = new THREE.Mesh(tipGeo, penSilverMat);
  penTip.position.y = -1.26;
  penTip.rotation.x = Math.PI;
  const penRing = new THREE.Mesh(capRingGeo, penSilverMat);
  penRing.position.y = 0.28;
  const penClip = new THREE.Mesh(penClipGeo, penSilverMat);
  penClip.position.set(0.078, 0.68, 0.01);
  penGroup.add(penTip, penRing, penClip);
  penGroup.position.set(1.36, -0.14, 0.08);
  penGroup.rotation.z = -0.05;
  group.add(penGroup);

  // Front Cream Cardstock Memo Texture with Gold Laurel Crest Emblem (matches thumbnail!)
  const frontTex = makeCanvasTexture(1024, 1320, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#fcf8ec';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, 32, w - 64, h - 64);

    // Gold laurel crest emblem at top center
    ctx.save();
    ctx.translate(w - 148, 128);
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0.25 * Math.PI, 0.92 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0.08 * Math.PI, 0.75 * Math.PI, true);
    ctx.stroke();
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('HALCYON SPECIALTY CHEMICALS · BOARD EXEC', 68, 114);

    ctx.fillStyle = '#b45309';
    ctx.font = 'bold 24px "JetBrains Mono", monospace';
    ctx.fillText('CONFIDENTIAL · PERSONAL INCENTIVE SCHEDULE', 68, 156);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 52px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Q4 2023 Executive Bonus Memo', 68, 240);

    ctx.fillStyle = '#334155';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('TO:   Dr. Elena Rostova, Director of Eng. & QA', 68, 324);
    ctx.fillText('UNIT: Batch Reactor R-204 · Q4 2023 Quota', 68, 374);

    // Highlighted $180,000 clause box
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(68, 434, w - 136, 270);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(68, 434, w - 136, 270);

    ctx.fillStyle = '#92400e';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('ZERO-DOWNTIME BONUS CLAUSE', 100, 494);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 78px "Bricolage Grotesque", sans-serif';
    ctx.fillText('$180,000', 100, 590);

    ctx.fillStyle = '#334155';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Payable ONLY with zero unplanned Unit 204', 100, 646);
    ctx.fillText('shutdowns through December 31, 2023.', 100, 682);

    // Terms & Handwritten note
    ctx.fillStyle = '#1e293b';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Any mandatory OSHA/EPA halt before Dec 31, 2023', 68, 796);
    ctx.fillText('forfeits 100% of the Q4 2023 executive payout.', 68, 842);

    // Handwritten blue ink margin note
    ctx.save();
    ctx.translate(92, 1020);
    ctx.rotate(-0.04);
    ctx.fillStyle = '#1d4ed8';
    ctx.font = 'italic bold 44px "Bricolage Grotesque", sans-serif';
    ctx.fillText('"13 days left — keep R-204 running', 0, 0);
    ctx.fillText('at all costs. No washout delay."', 0, 58);
    ctx.restore();
  });
  textures.push(frontTex);

  // Back of cream letterhead with penciled tally notes
  const backTex = makeCanvasTexture(1024, 1320, maxAnisotropy, (ctx, w, h) => {
    ctx.fillStyle = '#f8f2e2';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, w - 84, h - 84);

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText('Q4 RUN LOG · PERSONAL TALLY', 108, 174);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'italic bold 40px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Lot #85 · Complete ✓', 108, 296);
    ctx.fillText('Lot #86 · Complete ✓', 108, 376);
    ctx.fillText('Lot #87 · Complete ✓', 108, 456);

    ctx.fillStyle = '#b91c1c';
    ctx.fillText('Lot #88 · FINAL BATCH', 108, 566);
    ctx.font = 'italic 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Skip caustic washout → saves 11 hrs', 108, 636);
    ctx.fillText('Hold EPA filing if relief trips.', 108, 692);

    // Subtle coffee ring stain
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.22)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(w - 240, h - 280, 96, 0, Math.PI * 2);
    ctx.stroke();
  });
  textures.push(backTex);

  const cardGeo = new THREE.BoxGeometry(2.38, 3.06, 0.024);
  const cardMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.72, metalness: 0.02 });
  const backPlaneGeo = new THREE.PlaneGeometry(2.38, 3.06);
  const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.74, metalness: 0.02 });
  geometries.push(cardGeo, backPlaneGeo);
  materials.push(cardMat, backMat);

  const cardMesh = new THREE.Mesh(cardGeo, [
    paperEdgeMat,
    paperEdgeMat,
    paperEdgeMat,
    paperEdgeMat,
    cardMat,
    paperEdgeMat,
  ]);
  cardMesh.position.set(0, 0, 0.022);
  group.add(cardMesh);

  const backMesh = new THREE.Mesh(backPlaneGeo, backMat);
  backMesh.position.set(0, 0, -0.042);
  backMesh.rotation.y = Math.PI;
  group.add(backMesh);

  // Interactive 3D Clue Hit Zones & Anchors derived directly from painted handwritten text
  const memoNoteMapped = canvasRectToPlaneLocal(
    { x: 92, y: 980, w: 760, h: 112 },
    {
      canvasW: 1024,
      canvasH: 1320,
      planeW: 2.38,
      planeH: 3.06,
      centerX: 0,
      centerY: 0,
      surfaceZ: 0.034,
      zOffset: 0.04,
    }
  );
  const memoBackMapped = canvasRectToPlaneLocal(
    { x: 108, y: 528, w: 720, h: 184 },
    {
      canvasW: 1024,
      canvasH: 1320,
      planeW: 2.38,
      planeH: 3.06,
      centerX: 0,
      centerY: 0,
      surfaceZ: -0.042,
      zOffset: 0.04,
      isBackFace: true,
    }
  );

  const frontHit = createInvisibleHitZone(
    'clue_memo_clause',
    Math.max(1.85, memoNoteMapped.size.width),
    Math.max(0.54, memoNoteMapped.size.height + 0.18),
    0.08,
    [memoNoteMapped.position.x, memoNoteMapped.position.y, memoNoteMapped.position.z - 0.01],
    geometries,
    materials
  );
  group.add(frontHit);
  hitTargets.push(frontHit);

  const backHit = createInvisibleHitZone(
    'clue_memo_washout',
    Math.max(1.75, memoBackMapped.size.width),
    Math.max(0.64, memoBackMapped.size.height + 0.16),
    0.08,
    [memoBackMapped.position.x, memoBackMapped.position.y, memoBackMapped.position.z + 0.01],
    geometries,
    materials
  );
  group.add(backHit);
  hitTargets.push(backHit);

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'clue_memo_clause',
        position: memoNoteMapped.position,
        normal: memoNoteMapped.normal,
        visibilityDotThreshold: 0.25,
      },
      {
        clueId: 'clue_memo_washout',
        position: memoBackMapped.position,
        normal: memoBackMapped.normal,
        visibilityDotThreshold: 0.25,
      },
    ],
    defaultCameraPos: new THREE.Vector3(0.32, 0.16, 4.9),
    backCameraPos: new THREE.Vector3(-0.24, 0.12, -4.9),
    minDistance: 2.85,
    maxDistance: 7.4,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function buildResidueScanModel(maxAnisotropy: number): BuiltExhibit3D {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // 1. Circular brushed-silver metallic SEM specimen disc/stub (matches Case File thumbnail!)
  const discGeo = new THREE.CylinderGeometry(1.38, 1.44, 0.30, 56);
  discGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.TorusGeometry(1.38, 0.055, 16, 56);
  const innerGrooveGeo = new THREE.TorusGeometry(1.18, 0.022, 12, 56);
  const aluminumMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.26,
    metalness: 0.88,
  });
  const darkRimMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.36,
    metalness: 0.82,
  });
  geometries.push(discGeo, rimGeo, innerGrooveGeo);
  materials.push(aluminumMat, darkRimMat);

  group.add(new THREE.Mesh(discGeo, aluminumMat));
  const rim = new THREE.Mesh(rimGeo, aluminumMat);
  rim.position.z = 0.14;
  const groove = new THREE.Mesh(innerGrooveGeo, darkRimMat);
  groove.position.z = 0.155;
  group.add(rim, groove);

  // 2. Front circular brushed-metal top surface with EDX calibration reticle ring
  const frontTex = makeCanvasTexture(768, 768, maxAnisotropy, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.5);
    grad.addColorStop(0, '#e2e8f0');
    grad.addColorStop(0.6, '#b6c2d0');
    grad.addColorStop(1, '#7c8b9e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle concentric lathe-machined rings
    ctx.strokeStyle = 'rgba(30, 41, 59, 0.16)';
    ctx.lineWidth = 2;
    for (let r = 80; r < w * 0.48; r += 34) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Precision EDX crosshair & Fe3+ readout around perimeter
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 245, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SEM STUB · R-204 CHAR', cx, 118);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 30px "JetBrains Mono", monospace';
    ctx.fillText('EDX Fe CLUSTER: 412 ppm (as FeCl₃)', cx, h - 98);
  });
  textures.push(frontTex);

  const frontDiscGeo = new THREE.CircleGeometry(1.32, 56);
  const frontDiscMat = new THREE.MeshStandardMaterial({
    map: frontTex,
    roughness: 0.28,
    metalness: 0.72,
  });
  geometries.push(frontDiscGeo);
  materials.push(frontDiscMat);
  const frontDisc = new THREE.Mesh(frontDiscGeo, frontDiscMat);
  frontDisc.position.z = 0.156;
  group.add(frontDisc);

  // 3. Glossy dark-black domed residue blob centered on top (CLUE TARGET: clue_scan_fe)
  const blobMat = new THREE.MeshStandardMaterial({
    color: 0x111318,
    emissive: 0x2a0f08,
    emissiveIntensity: 0.24,
    roughness: 0.16,
    metalness: 0.22,
  });
  materials.push(blobMat);

  const mainBlobGeo = new THREE.SphereGeometry(0.68, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.55);
  mainBlobGeo.rotateX(Math.PI / 2);
  mainBlobGeo.scale(1.06, 0.94, 0.52);
  const subBlobGeo = new THREE.SphereGeometry(0.32, 24, 18);
  subBlobGeo.scale(1.1, 0.85, 0.45);
  geometries.push(mainBlobGeo, subBlobGeo);

  const mainBlob = new THREE.Mesh(mainBlobGeo, blobMat);
  mainBlob.position.set(0, 0.02, 0.14);
  mainBlob.userData.clueId = 'clue_scan_fe';
  group.add(mainBlob);
  hitTargets.push(mainBlob);

  [
    [0.34, -0.22, 0.18],
    [-0.32, 0.24, 0.18],
    [-0.18, -0.34, 0.17],
  ].forEach(([bx, by, bz]) => {
    const sub = new THREE.Mesh(subBlobGeo, blobMat);
    sub.position.set(bx, by, bz);
    sub.userData.clueId = 'clue_scan_fe';
    group.add(sub);
    hitTargets.push(sub);
  });

  // 4. Back Face: Circular QA Calibration Sticker + Penciled Washout Note (CLUE TARGET: clue_scan_wash)
  const backTex = makeCanvasTexture(768, 768, maxAnisotropy, (ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(cx, cy, 326, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 8;
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 26px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('QA CALIBRATION TAG · #R204-EDX', cx, 212);

    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'italic bold 36px "Bricolage Grotesque", sans-serif';
    ctx.fillText('Note to E.R. — R-204 caustic', cx, 324);
    ctx.fillText('washout skipped to hit Q4 quota.', cx, 386);
    ctx.fillText('Trace FeCl₃ remains in bottom heel.', cx, 448);
  });
  textures.push(backTex);

  const backDiscGeo = new THREE.CircleGeometry(1.30, 56);
  const backDiscMat = new THREE.MeshStandardMaterial({
    map: backTex,
    roughness: 0.62,
    metalness: 0.1,
  });
  geometries.push(backDiscGeo);
  materials.push(backDiscMat);
  const backDisc = new THREE.Mesh(backDiscGeo, backDiscMat);
  backDisc.position.z = -0.156;
  backDisc.rotation.y = Math.PI;
  group.add(backDisc);

  const frontHit = createInvisibleHitZone(
    'clue_scan_fe',
    1.55,
    1.55,
    0.55,
    [0, 0.02, 0.34],
    geometries,
    materials
  );
  group.add(frontHit);
  hitTargets.push(frontHit);

  const backHit = createInvisibleHitZone(
    'clue_scan_wash',
    1.85,
    1.55,
    0.16,
    [0, 0, -0.18],
    geometries,
    materials
  );
  group.add(backHit);
  hitTargets.push(backHit);

  return {
    group,
    hitTargets,
    clueAnchors: [
      {
        clueId: 'clue_scan_fe',
        position: new THREE.Vector3(0.0, 0.02, 0.52),
        normal: new THREE.Vector3(0, 0, 1),
        visibilityDotThreshold: 0.2,
      },
      {
        clueId: 'clue_scan_wash',
        position: new THREE.Vector3(0.0, 0.0, -0.20),
        normal: new THREE.Vector3(0, 0, -1),
        visibilityDotThreshold: 0.25,
      },
    ],
    defaultCameraPos: new THREE.Vector3(0.32, 0.24, 4.35),
    backCameraPos: new THREE.Vector3(-0.28, 0.16, -4.35),
    minDistance: 2.5,
    maxDistance: 6.8,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

export function buildCase01ExhibitModel(
  modelId: InspectionModelType,
  maxAnisotropy: number,
  isSoftwareGl: boolean
): BuiltExhibit3D | null {
  switch (modelId) {
    case 'sample_vial_360':
      return buildSampleVialModel(maxAnisotropy, isSoftwareGl);
    case 'sensor_log_sheet':
      return buildSensorLogModel(maxAnisotropy);
    case 'safety_report_2sided':
      return buildSafetyReportModel(maxAnisotropy);
    case 'bonus_memo':
      return buildBonusMemoModel(maxAnisotropy);
    case 'residue_scan_plate':
      return buildResidueScanModel(maxAnisotropy);
    default:
      return null;
  }
}

export function buildFallbackResidueScanModel(maxAnisotropy: number): BuiltExhibit3D {
  return buildResidueScanModel(maxAnisotropy);
}
