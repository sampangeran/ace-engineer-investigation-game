import * as THREE from 'three';

export interface ClueAnchor3D {
  clueId: string;
  position: THREE.Vector3;
  normal: THREE.Vector3;
  /** Minimum dot product between world normal and vector-to-camera to show subtle marker */
  visibilityDotThreshold?: number;
}

export interface BuiltExhibit3D {
  group: THREE.Group;
  hitTargets: THREE.Object3D[];
  clueAnchors: ClueAnchor3D[];
  defaultCameraPos: THREE.Vector3;
  backCameraPos: THREE.Vector3;
  minDistance: number;
  maxDistance: number;
  dispose: () => void;
}

export interface CanvasRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PlaneCanvasMetrics {
  canvasW: number;
  canvasH: number;
  planeW: number;
  planeH: number;
  centerX?: number;
  centerY?: number;
  /** Z surface coordinate of the textured plane in parent/sub-group space */
  surfaceZ: number;
  /** Outward surface offset along +Z (front) or -Z (back) */
  zOffset?: number;
  /** True for back-facing planes rotated Y by Math.PI (mirrors horizontal X) */
  isBackFace?: boolean;
  /** Optional Z rotation of a parent sub-group */
  rotationZ?: number;
  /** Optional translation offset of a parent sub-group */
  groupOffset?: [number, number, number];
}

/**
 * Converts a 2D pixel rectangle on a flat CanvasTexture into exact local 3D coordinates,
 * physical hit-box dimensions, and surface normal inside the exhibit group.
 */
export function canvasRectToPlaneLocal(
  rect: CanvasRect,
  metrics: PlaneCanvasMetrics
): { position: THREE.Vector3; size: { width: number; height: number }; normal: THREE.Vector3 } {
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.5;
  const u = cx / metrics.canvasW;
  const vFromTop = cy / metrics.canvasH;

  const localU = metrics.isBackFace ? 0.5 - u : u - 0.5;
  const xPlane = (metrics.centerX ?? 0) + localU * metrics.planeW;
  const yPlane = (metrics.centerY ?? 0) + (0.5 - vFromTop) * metrics.planeH;
  const zOff = metrics.zOffset ?? 0.04;
  const zPlane = metrics.surfaceZ + (metrics.isBackFace ? -zOff : zOff);

  const pos = new THREE.Vector3(xPlane, yPlane, zPlane);
  if (metrics.rotationZ) {
    pos.applyAxisAngle(new THREE.Vector3(0, 0, 1), metrics.rotationZ);
  }
  if (metrics.groupOffset) {
    pos.x += metrics.groupOffset[0];
    pos.y += metrics.groupOffset[1];
    pos.z += metrics.groupOffset[2];
  }

  return {
    position: pos,
    size: {
      width: (rect.w / metrics.canvasW) * metrics.planeW,
      height: (rect.h / metrics.canvasH) * metrics.planeH,
    },
    normal: new THREE.Vector3(0, 0, metrics.isBackFace ? -1 : 1),
  };
}

export interface CylinderCanvasMetrics {
  canvasW: number;
  canvasH: number;
  radius: number;
  height: number;
  meshY?: number;
  thetaStart: number;
  thetaLength: number;
  /** Optional Y rotation applied to the cylinder mesh itself */
  rotationY?: number;
  /** Small outward radial offset so the projected pin sits cleanly on the surface */
  radialOffset?: number;
}

/**
 * Converts a 2D pixel rectangle on a wrapped CylinderGeometry CanvasTexture into exact local 3D
 * coordinates and outward radial surface normal.
 */
export function canvasRectToCylinderLocal(
  rect: CanvasRect,
  metrics: CylinderCanvasMetrics
): { position: THREE.Vector3; normal: THREE.Vector3 } {
  const cx = rect.x + rect.w * 0.5;
  const cy = rect.y + rect.h * 0.5;
  const u = cx / metrics.canvasW;
  const vFromTop = cy / metrics.canvasH;

  const theta = metrics.thetaStart + u * metrics.thetaLength + (metrics.rotationY ?? 0);
  const r = metrics.radius + (metrics.radialOffset ?? 0.025);
  const y = (metrics.meshY ?? 0) + (0.5 - vFromTop) * metrics.height;

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  return {
    position: new THREE.Vector3(r * sinT, y, r * cosT),
    normal: new THREE.Vector3(sinT, 0, cosT).normalize(),
  };
}

export function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

export function createChamferedTagShape(
  width: number,
  height: number,
  chamfer: number,
  bottomRadius: number
): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(bottomRadius, hw * 0.4, hh * 0.3);
  const c = Math.min(chamfer, hw * 0.65);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - c);
  shape.lineTo(hw - c, hh);
  shape.lineTo(-hw + c, hh);
  shape.lineTo(-hw, hh - c);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

export function makeCanvasTexture(
  width: number,
  height: number,
  maxAnisotropy: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, Math.max(1, maxAnisotropy));
  texture.needsUpdate = true;
  return texture;
}

export function createInvisibleHitZone(
  clueId: string,
  width: number,
  height: number,
  depth: number,
  position: [number, number, number],
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[]
): THREE.Mesh {
  const geo = new THREE.BoxGeometry(width, height, depth);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xf59e0b,
    emissiveIntensity: 0,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  geometries.push(geo);
  materials.push(mat);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(position[0], position[1], position[2]);
  mesh.userData.clueId = clueId;
  mesh.userData.isOverlayHit = true;
  return mesh;
}

/**
 * Reusable knurled screw cap (supports yellow cap on Ep 01 vial, matte black caps on Ep 02 & Ep 03).
 */
export function addRibbedScrewCap(
  group: THREE.Group,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  opts: {
    y: number;
    radius: number;
    height: number;
    capColor: number;
    ribColor: number;
    ribCount?: number;
  }
): void {
  const capMat = new THREE.MeshStandardMaterial({
    color: opts.capColor,
    roughness: 0.36,
    metalness: 0.14,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: opts.ribColor,
    roughness: 0.34,
    metalness: 0.18,
  });
  materials.push(capMat, ribMat);

  const capGeo = new THREE.CylinderGeometry(opts.radius, opts.radius, opts.height, 44);
  const bevelGeo = new THREE.CylinderGeometry(opts.radius * 0.9, opts.radius, opts.height * 0.14, 44);
  geometries.push(capGeo, bevelGeo);

  const capMesh = new THREE.Mesh(capGeo, capMat);
  capMesh.position.y = opts.y;
  group.add(capMesh);

  const bevelMesh = new THREE.Mesh(bevelGeo, capMat);
  bevelMesh.position.y = opts.y + opts.height * 0.5 + opts.height * 0.06;
  group.add(bevelMesh);

  const count = opts.ribCount ?? 28;
  const ribGeo = new THREE.BoxGeometry(opts.radius * 0.062, opts.height * 0.82, opts.radius * 0.075);
  geometries.push(ribGeo);
  const ribs = new THREE.InstancedMesh(ribGeo, ribMat, count);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2;
    dummy.position.set(
      Math.sin(theta) * (opts.radius * 0.995),
      opts.y,
      Math.cos(theta) * (opts.radius * 0.995)
    );
    dummy.rotation.set(0, theta, 0);
    dummy.updateMatrix();
    ribs.setMatrixAt(i, dummy.matrix);
  }
  ribs.instanceMatrix.needsUpdate = true;
  group.add(ribs);
}

/**
 * Reusable brushed aluminum crimp seal cap with recessed septum ring (Ep 04 styrene vial).
 */
export function addAluminumCrimpCap(
  group: THREE.Group,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  opts: { y: number; radius: number; height: number }
): void {
  const aluMat = new THREE.MeshStandardMaterial({
    color: 0xdbe3ee,
    roughness: 0.24,
    metalness: 0.88,
  });
  const rimDarkMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.34,
    metalness: 0.78,
  });
  const septumMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.55,
    metalness: 0.2,
  });
  materials.push(aluMat, rimDarkMat, septumMat);

  const bodyGeo = new THREE.CylinderGeometry(opts.radius, opts.radius * 0.98, opts.height, 44);
  const topLipGeo = new THREE.TorusGeometry(opts.radius * 0.78, opts.radius * 0.16, 14, 44);
  topLipGeo.rotateX(Math.PI / 2);
  const septumGeo = new THREE.CylinderGeometry(opts.radius * 0.64, opts.radius * 0.64, 0.05, 36);
  const crimpSkirtGeo = new THREE.TorusGeometry(opts.radius * 0.94, opts.radius * 0.06, 12, 44);
  crimpSkirtGeo.rotateX(Math.PI / 2);
  geometries.push(bodyGeo, topLipGeo, septumGeo, crimpSkirtGeo);

  const body = new THREE.Mesh(bodyGeo, aluMat);
  body.position.y = opts.y;
  group.add(body);

  const topLip = new THREE.Mesh(topLipGeo, aluMat);
  topLip.position.y = opts.y + opts.height * 0.46;
  group.add(topLip);

  const septum = new THREE.Mesh(septumGeo, septumMat);
  septum.position.y = opts.y + opts.height * 0.45;
  group.add(septum);

  const skirt = new THREE.Mesh(crimpSkirtGeo, rimDarkMat);
  skirt.position.y = opts.y - opts.height * 0.46;
  group.add(skirt);
}

/**
 * Adds a 3D curled bottom-right page dog-ear corner to a clipboard or note.
 */
function addCurledCornerDogEar(
  parent: THREE.Object3D,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  xCorner: number,
  yCorner: number,
  zSurface: number,
  size: number,
  paperColor: number,
  undersideColor: number
): void {
  const curlShape = new THREE.Shape();
  curlShape.moveTo(0, 0);
  curlShape.lineTo(-size, 0);
  curlShape.quadraticCurveTo(-size * 0.35, size * 0.35, 0, size);
  curlShape.closePath();

  const curlGeo = new THREE.ShapeGeometry(curlShape);
  const curlMat = new THREE.MeshStandardMaterial({
    color: undersideColor,
    roughness: 0.74,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const shadowGeo = new THREE.BufferGeometry();
  const verts = new Float32Array([
    0, 0, 0,
    -size * 0.96, 0, 0,
    0, size * 0.96, 0,
  ]);
  shadowGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  shadowGeo.computeVertexNormals();
  const shadowMat = new THREE.MeshStandardMaterial({
    color: paperColor,
    roughness: 0.85,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });
  geometries.push(curlGeo, shadowGeo);
  materials.push(curlMat, shadowMat);

  const under = new THREE.Mesh(shadowGeo, shadowMat);
  under.position.set(xCorner, yCorner, zSurface + 0.004);
  parent.add(under);

  const flap = new THREE.Mesh(curlGeo, curlMat);
  flap.position.set(xCorner - size * 0.14, yCorner + size * 0.14, zSurface + 0.045);
  flap.rotation.set(-0.34, -0.34, Math.PI);
  parent.add(flap);
}

/**
 * Adds a top clipboard clip matching one of the four thumbnail clip designs.
 */
export function addClipboardClip(
  group: THREE.Group,
  geometries: THREE.BufferGeometry[],
  materials: THREE.Material[],
  style: 'binder_wire' | 'riveted_silver' | 'cyan_clamp' | 'crimson_bail' | 'butterfly_silver',
  topY: number,
  zFront: number
): void {
  const silverMat = new THREE.MeshStandardMaterial({
    color: 0xd1dae6,
    roughness: 0.24,
    metalness: 0.88,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.52,
  });
  materials.push(silverMat, darkMetalMat);

  if (style === 'binder_wire') {
    // Ep 01 Sensor Log: matte black triangular binder clip + twin silver wire handles
    const clipBodyShape = new THREE.Shape();
    clipBodyShape.moveTo(-0.44, -0.14);
    clipBodyShape.lineTo(0.44, -0.14);
    clipBodyShape.lineTo(0.36, 0.16);
    clipBodyShape.lineTo(-0.36, 0.16);
    clipBodyShape.closePath();
    const clipGeo = new THREE.ExtrudeGeometry(clipBodyShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    clipGeo.center();
    const wireGeo = new THREE.TorusGeometry(0.18, 0.022, 10, 24, Math.PI * 1.15);
    const barGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.86, 16);
    barGeo.rotateZ(Math.PI / 2);
    geometries.push(clipGeo, wireGeo, barGeo);

    const body = new THREE.Mesh(clipGeo, darkMetalMat);
    body.position.set(0, topY - 0.12, zFront + 0.05);
    group.add(body);

    const bar = new THREE.Mesh(barGeo, darkMetalMat);
    bar.position.set(0, topY + 0.02, zFront + 0.07);
    group.add(bar);

    const wireFront = new THREE.Mesh(wireGeo, silverMat);
    wireFront.position.set(0, topY + 0.18, zFront + 0.09);
    wireFront.rotation.z = -0.07;
    group.add(wireFront);

    const wireBack = new THREE.Mesh(wireGeo, silverMat);
    wireBack.position.set(0, topY + 0.18, -zFront - 0.05);
    wireBack.rotation.z = -0.07;
    group.add(wireBack);
    return;
  }

  if (style === 'riveted_silver') {
    // Ep 01 Safety Report: wide stamped brushed-silver clip + 2 clip rivets
    const baseGeo = new THREE.BoxGeometry(1.18, 0.24, 0.13);
    const clampGeo = new THREE.BoxGeometry(1.34, 0.14, 0.08);
    const tabGeo = new THREE.CylinderGeometry(0.22, 0.28, 0.12, 24);
    tabGeo.rotateX(Math.PI / 2);
    const rivetGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.16, 16);
    rivetGeo.rotateX(Math.PI / 2);
    geometries.push(baseGeo, clampGeo, tabGeo, rivetGeo);

    const base = new THREE.Mesh(baseGeo, silverMat);
    base.position.set(0, topY - 0.10, zFront + 0.05);
    const clamp = new THREE.Mesh(clampGeo, silverMat);
    clamp.position.set(0, topY - 0.24, zFront + 0.09);
    const tab = new THREE.Mesh(tabGeo, silverMat);
    tab.position.set(0, topY + 0.06, zFront + 0.03);
    group.add(base, clamp, tab);

    [-0.44, 0.44].forEach((rx) => {
      const r = new THREE.Mesh(rivetGeo, darkMetalMat);
      r.position.set(rx, topY - 0.10, zFront + 0.05);
      group.add(r);
    });
    return;
  }

  if (style === 'cyan_clamp') {
    // Ep 02 Flare Log: bright cyan-blue rounded spring clip
    const cyanMat = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      roughness: 0.3,
      metalness: 0.35,
    });
    const cyanDeepMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.35,
      metalness: 0.4,
    });
    materials.push(cyanMat, cyanDeepMat);

    const baseShape = createRoundedRectShape(1.14, 0.28, 0.07);
    const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.11,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    baseGeo.center();
    const lipGeo = new THREE.BoxGeometry(1.22, 0.11, 0.08);
    const topArchGeo = new THREE.TorusGeometry(0.19, 0.035, 12, 24, Math.PI);
    geometries.push(baseGeo, lipGeo, topArchGeo);

    const base = new THREE.Mesh(baseGeo, cyanMat);
    base.position.set(0, topY - 0.14, zFront + 0.05);
    const lip = new THREE.Mesh(lipGeo, cyanDeepMat);
    lip.position.set(0, topY - 0.28, zFront + 0.09);
    const arch = new THREE.Mesh(topArchGeo, cyanMat);
    arch.position.set(0, topY - 0.02, zFront + 0.05);
    group.add(base, lip, arch);
    return;
  }

  if (style === 'crimson_bail') {
    // Ep 03 Pump Sheet: crimson red top clamp bar + silver U-shaped wire bail
    const crimsonMat = new THREE.MeshStandardMaterial({
      color: 0xb91c1c,
      roughness: 0.34,
      metalness: 0.32,
    });
    materials.push(crimsonMat);

    const barGeo = new THREE.BoxGeometry(1.12, 0.22, 0.12);
    const rollGeo = new THREE.CylinderGeometry(0.068, 0.068, 1.14, 20);
    rollGeo.rotateZ(Math.PI / 2);
    const bailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.06, 0),
      new THREE.Vector3(-0.58, -0.14, 0.03),
      new THREE.Vector3(-0.18, -0.16, 0.04),
      new THREE.Vector3(0, -0.12, 0.045),
      new THREE.Vector3(0.18, -0.16, 0.04),
      new THREE.Vector3(0.58, -0.14, 0.03),
      new THREE.Vector3(0.56, 0.06, 0),
    ]);
    const bailGeo = new THREE.TubeGeometry(bailCurve, 28, 0.032, 10, false);
    geometries.push(barGeo, rollGeo, bailGeo);

    const bar = new THREE.Mesh(barGeo, crimsonMat);
    bar.position.set(0, topY - 0.10, zFront + 0.055);
    const roll = new THREE.Mesh(rollGeo, crimsonMat);
    roll.position.set(0, topY + 0.02, zFront + 0.06);
    const bail = new THREE.Mesh(bailGeo, silverMat);
    bail.position.set(0, topY - 0.10, zFront + 0.085);
    group.add(bar, roll, bail);
    return;
  }

  // 'butterfly_silver' — Ep 04 QA Report: contoured brushed-silver butterfly clip with hanging hole
  const clipShape = new THREE.Shape();
  clipShape.moveTo(-0.62, -0.16);
  clipShape.lineTo(0.62, -0.16);
  clipShape.quadraticCurveTo(0.52, 0.08, 0.24, 0.12);
  clipShape.quadraticCurveTo(0.18, 0.34, 0, 0.36);
  clipShape.quadraticCurveTo(-0.18, 0.34, -0.24, 0.12);
  clipShape.quadraticCurveTo(-0.52, 0.08, -0.62, -0.16);

  const hole = new THREE.Path();
  hole.absarc(0, 0.22, 0.07, 0, Math.PI * 2, true);
  clipShape.holes.push(hole);

  const butterflyGeo = new THREE.ExtrudeGeometry(clipShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  butterflyGeo.center();
  const barGeo = new THREE.BoxGeometry(1.18, 0.09, 0.11);
  geometries.push(butterflyGeo, barGeo);

  const butterfly = new THREE.Mesh(butterflyGeo, silverMat);
  butterfly.position.set(0, topY - 0.04, zFront + 0.055);
  const bar = new THREE.Mesh(barGeo, silverMat);
  bar.position.set(0, topY - 0.22, zFront + 0.085);
  group.add(butterfly, bar);
}

export type DocumentFormFactor =
  | 'clipboard_cyan'
  | 'folder_landscape_navy'
  | 'folder_side_tab'
  | 'hardcover_book'
  | 'tractor_ticket_wide'
  | 'voucher_stub_wide'
  | 'landscape_cassette'
  | 'clipboard_crimson'
  | 'envelope_folder_duo'
  | 'strip_roll_unrolled'
  | 'clipboard_butterfly'
  | 'spiral_logbook_badge'
  | 'torn_note_split';

export interface TwoSidedDocSpec {
  formFactor?: DocumentFormFactor;
  boardColor: number;
  accentHex: string;
  spineColor?: number;
  spineBandColor?: number;
  sideTabs?: { yRatio: number; color: number }[];
  coverBadgeText?: string;
  showOrangeChart?: boolean;
  showGreenTrace?: boolean;
  showRedTrace?: boolean;
  showPassSeal?: boolean;
  showTubeDiagram?: boolean;
  frontHeader: string;
  frontTitle: string;
  frontSubtitle: string;
  frontRows: string[];
  frontCalloutTitle: string;
  frontCalloutLines: string[];
  frontClueId: string;
  backHeader: string;
  backTitle: string;
  backRows: string[];
  backStamp: string;
  backClueId?: string;
}

function drawDocumentFrontCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: TwoSidedDocSpec,
  opts: {
    darkSheet?: boolean;
    paperBg?: string;
    headerBg?: string;
    headerTextColor?: string;
    topPad?: number;
    leftPad?: number;
    rightPad?: number;
    landscape?: boolean;
    oilStains?: boolean;
    tractorHoles?: boolean;
    voucherNotch?: boolean;
    diagonalTear?: boolean;
  } = {}
): CanvasRect {
  const dark = Boolean(opts.darkSheet);
  const paperBg = opts.paperBg ?? (dark ? '#172334' : '#f8fafc');
  const headerBg = opts.headerBg ?? (dark ? '#0b1422' : '#0f172a');
  const headerText = opts.headerTextColor ?? spec.accentHex;
  const topPad = opts.topPad ?? 0;
  const leftPad = opts.leftPad ?? 52;
  const rightPad = opts.rightPad ?? 52;
  const contentW = w - leftPad - rightPad;

  ctx.fillStyle = paperBg;
  ctx.fillRect(0, 0, w, h);

  // Subtle background grid on dark DCS trend sheet or strip charts
  if (dark || spec.showGreenTrace || spec.showRedTrace) {
    ctx.strokeStyle = dark ? 'rgba(245, 158, 11, 0.14)' : 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 2;
    const step = 64;
    for (let gx = leftPad; gx < w - rightPad; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, topPad);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = topPad; gy < h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(leftPad, gy);
      ctx.lineTo(w - rightPad, gy);
      ctx.stroke();
    }
  }

  // Header bar
  const headerH = opts.landscape ? 104 : 122;
  ctx.fillStyle = headerBg;
  ctx.fillRect(0, topPad, w, headerH);
  ctx.fillStyle = headerText;
  ctx.font = opts.landscape
    ? 'bold 28px "JetBrains Mono", monospace'
    : 'bold 27px "JetBrains Mono", monospace';
  ctx.fillText(spec.frontHeader, leftPad, topPad + Math.round(headerH * 0.62));

  // Title & subtitle
  const titleY = topPad + headerH + (opts.landscape ? 64 : 84);
  ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
  ctx.font = opts.landscape
    ? 'bold 44px "Bricolage Grotesque", sans-serif'
    : 'bold 46px "Bricolage Grotesque", sans-serif';
  ctx.fillText(spec.frontTitle, leftPad, titleY);

  ctx.fillStyle = dark ? '#cbd5e1' : '#475569';
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(spec.frontSubtitle, leftPad, titleY + 44);

  // Optional decorative thumbnail motifs (non-spoiler, crisp visual cue)
  if (spec.showPassSeal) {
    ctx.save();
    ctx.translate(w - rightPad - 92, titleY + 12);
    ctx.fillStyle = '#10b981';
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 56, Math.sin(a) * 56, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ecfdf5';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PASS', 0, 10);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  if (spec.showTubeDiagram) {
    ctx.save();
    ctx.translate(w - rightPad - 82, titleY + 18);
    ctx.fillStyle = '#2e1065';
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.stroke();
    for (let row = -2; row <= 2; row++) {
      for (let col = -2; col <= 2; col++) {
        if (row * row + col * col <= 5) {
          ctx.fillStyle = row === 1 && col >= 0 ? '#ef4444' : '#fbbf24';
          ctx.beginPath();
          ctx.arc(col * 18, row * 18, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // Ruled data box
  const rowsY = titleY + 76;
  const rowStep = opts.landscape ? 58 : 74;
  const rowsBoxH = Math.max(240, spec.frontRows.length * rowStep + 48);
  ctx.fillStyle = dark ? 'rgba(15, 23, 42, 0.72)' : '#f1f5f9';
  ctx.fillRect(leftPad, rowsY, contentW, rowsBoxH);
  ctx.strokeStyle = dark ? '#f59e0b' : '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.strokeRect(leftPad, rowsY, contentW, rowsBoxH);

  // Optional area/line chart behind rows to mirror thumbnails
  if (spec.showOrangeChart) {
    ctx.save();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.22)';
    ctx.beginPath();
    ctx.moveTo(leftPad + 16, rowsY + rowsBoxH - 12);
    ctx.lineTo(leftPad + contentW * 0.46, rowsY + rowsBoxH - 28);
    ctx.lineTo(leftPad + contentW * 0.62, rowsY + 46);
    ctx.lineTo(leftPad + contentW * 0.86, rowsY + 26);
    ctx.lineTo(leftPad + contentW - 16, rowsY + rowsBoxH - 12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(leftPad + 16, rowsY + rowsBoxH - 22);
    ctx.lineTo(leftPad + contentW * 0.46, rowsY + rowsBoxH - 30);
    ctx.lineTo(leftPad + contentW * 0.62, rowsY + 46);
    ctx.lineTo(leftPad + contentW * 0.86, rowsY + 26);
    ctx.stroke();
    ctx.restore();
  }

  if (spec.showGreenTrace) {
    ctx.save();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.65)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(leftPad + 20, rowsY + rowsBoxH * 0.45);
    ctx.lineTo(leftPad + contentW * 0.22, rowsY + rowsBoxH * 0.36);
    ctx.lineTo(leftPad + contentW * 0.36, rowsY + rowsBoxH * 0.49);
    ctx.lineTo(leftPad + contentW * 0.48, rowsY + rowsBoxH * 0.78);
    ctx.lineTo(leftPad + contentW * 0.84, rowsY + rowsBoxH * 0.78);
    ctx.lineTo(leftPad + contentW - 20, rowsY + rowsBoxH * 0.22);
    ctx.stroke();
    ctx.restore();
  }

  if (spec.showRedTrace) {
    ctx.save();
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.62)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(leftPad + 20, rowsY + rowsBoxH * 0.24);
    ctx.lineTo(leftPad + contentW * 0.42, rowsY + rowsBoxH * 0.27);
    ctx.lineTo(leftPad + contentW * 0.56, rowsY + rowsBoxH * 0.72);
    ctx.lineTo(leftPad + contentW * 0.78, rowsY + rowsBoxH * 0.84);
    ctx.lineTo(leftPad + contentW - 20, rowsY + rowsBoxH * 0.88);
    ctx.stroke();
    ctx.restore();
  }

  spec.frontRows.forEach((line, idx) => {
    const y = rowsY + 56 + idx * rowStep;
    ctx.fillStyle = dark ? '#fef3c7' : '#0f172a';
    ctx.font = opts.landscape
      ? 'bold 24px "JetBrains Mono", monospace'
      : 'bold 26px "JetBrains Mono", monospace';
    ctx.fillText(line, leftPad + 26, y);
    if (idx < spec.frontRows.length - 1) {
      ctx.strokeStyle = dark ? 'rgba(245, 158, 11, 0.2)' : '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftPad + 22, y + Math.round(rowStep * 0.32));
      ctx.lineTo(w - rightPad - 22, y + Math.round(rowStep * 0.32));
      ctx.stroke();
    }
  });

  // Highlighted Forensic Callout Box (FRONT CLUE)
  const cy = rowsY + rowsBoxH + (opts.landscape ? 28 : 44);
  const ch = Math.max(210, h - cy - 42);
  ctx.fillStyle = dark ? '#2a1619' : '#fef2f2';
  ctx.fillRect(leftPad, cy, contentW, ch);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 6;
  ctx.strokeRect(leftPad, cy, contentW, ch);

  ctx.fillStyle = dark ? '#fca5a5' : '#991b1b';
  ctx.font = opts.landscape
    ? 'bold 26px "JetBrains Mono", monospace'
    : 'bold 29px "JetBrains Mono", monospace';
  ctx.fillText(spec.frontCalloutTitle, leftPad + 28, cy + 54);

  ctx.fillStyle = dark ? '#f8fafc' : '#0f172a';
  ctx.font = opts.landscape
    ? 'bold 27px "Plus Jakarta Sans", sans-serif'
    : 'bold 31px "Plus Jakarta Sans", sans-serif';
  const calloutStep = opts.landscape ? 44 : 58;
  spec.frontCalloutLines.forEach((l, i) => {
    ctx.fillText(l, leftPad + 28, cy + 110 + i * calloutStep);
  });

  // Tractor-feed sprocket margins & dashed tear lines (Ep 02 weighbridge slip)
  if (opts.tractorHoles) {
    ctx.fillStyle = '#b9c3cf';
    ctx.fillRect(0, 0, 56, h);
    ctx.fillRect(w - 56, 0, 56, h);
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(58, 0);
    ctx.lineTo(58, h);
    ctx.moveTo(w - 58, 0);
    ctx.lineTo(w - 58, h);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let hy = 44; hy < h - 20; hy += 74) {
      [28, w - 28].forEach((hx) => {
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(hx, hy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.stroke();
      });
    }
  }

  // Perforated vertical stub divider (Ep 02 slop ticket)
  if (opts.voucherNotch) {
    const px = Math.round(w * 0.78);
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 4;
    ctx.setLineDash([14, 12]);
    ctx.beginPath();
    ctx.moveTo(px, 28);
    ctx.lineTo(px, h - 28);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Warm oily smudges (Ep 02 slop ticket)
  if (opts.oilStains) {
    ctx.fillStyle = 'rgba(120, 53, 15, 0.16)';
    ctx.beginPath();
    ctx.ellipse(w * 0.84, h * 0.74, 108, 66, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(69, 26, 3, 0.14)';
    ctx.beginPath();
    ctx.ellipse(w * 0.18, h * 0.88, 92, 44, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle jagged crease shadow line for torn note
  if (opts.diagonalTear) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.18);
    ctx.lineTo(w * 0.88, h * 0.78);
    ctx.stroke();
  }

  return { x: leftPad, y: cy, w: contentW, h: ch };
}

function drawDocumentBackCanvas(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  spec: TwoSidedDocSpec,
  opts: { landscape?: boolean; paperBg?: string; leftPad?: number; rightPad?: number } = {}
): CanvasRect {
  const leftPad = opts.leftPad ?? 52;
  const rightPad = opts.rightPad ?? 52;
  const contentW = w - leftPad - rightPad;

  ctx.fillStyle = opts.paperBg ?? '#f5f1e3';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(28, 28, w - 56, opts.landscape ? 108 : 126);
  ctx.fillStyle = spec.accentHex;
  ctx.font = 'bold 26px "JetBrains Mono", monospace';
  ctx.fillText(spec.backHeader, leftPad + 10, opts.landscape ? 74 : 80);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = opts.landscape
    ? 'bold 34px "Bricolage Grotesque", sans-serif'
    : 'bold 36px "Bricolage Grotesque", sans-serif';
  ctx.fillText(spec.backTitle, leftPad + 10, opts.landscape ? 116 : 130);

  const boxY = opts.landscape ? 168 : 224;
  const boxH = opts.landscape ? 420 : 620;
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(leftPad, boxY, contentW, boxH);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 6;
  ctx.strokeRect(leftPad, boxY, contentW, boxH);

  const rowStep = opts.landscape ? 70 : 84;
  spec.backRows.forEach((line, idx) => {
    ctx.fillStyle = idx === 0 ? '#991b1b' : '#0f172a';
    ctx.font =
      idx === 0
        ? 'bold 31px "JetBrains Mono", monospace'
        : opts.landscape
          ? 'bold 26px "Plus Jakarta Sans", sans-serif'
          : 'bold 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(line, leftPad + 30, boxY + 80 + idx * rowStep);
  });

  // Red diagonal stamp
  ctx.save();
  ctx.translate(w / 2, h - (opts.landscape ? 124 : 230));
  ctx.rotate(-0.07);
  ctx.strokeStyle = '#b91c1c';
  ctx.lineWidth = 8;
  const stampW = Math.min(contentW - 40, 660);
  ctx.strokeRect(-stampW / 2, -50, stampW, 100);
  ctx.fillStyle = '#b91c1c';
  ctx.font = opts.landscape
    ? 'bold 32px "JetBrains Mono", monospace'
    : 'bold 36px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(spec.backStamp, 0, 12);
  ctx.restore();

  return { x: leftPad, y: boxY, w: contentW, h: boxH };
}

export function buildTwoSidedDocumentModel(
  spec: TwoSidedDocSpec,
  maxAnisotropy: number
): BuiltExhibit3D {
  const form = spec.formFactor ?? 'clipboard_cyan';
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  const hitTargets: THREE.Object3D[] = [];

  // ---------------------------------------------------------------------------
  // 1. UNROLLING CYLINDRICAL STRIP-CHART ROLL (Ep 04 c4_shift_strip)
  // ---------------------------------------------------------------------------
  if (form === 'strip_roll_unrolled') {
    const paperEdgeMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.82,
      metalness: 0.02,
    });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.76,
      metalness: 0.08,
    });
    const coreHollowMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9,
      metalness: 0.0,
    });
    materials.push(paperEdgeMat, coreMat, coreHollowMat);

    // Rolled paper cylinder along right edge (vertical spool unrolling to the left)
    const rollRadius = 0.44;
    const rollHeight = 2.38;
    const rollX = 1.38;
    const rollZ = 0.36;

    const rollOuterGeo = new THREE.CylinderGeometry(rollRadius, rollRadius, rollHeight, 44);
    const coreTubeGeo = new THREE.CylinderGeometry(0.18, 0.18, rollHeight + 0.04, 32);
    const coreHoleGeo = new THREE.CylinderGeometry(0.13, 0.13, rollHeight + 0.06, 28);
    const spiralRingGeo = new THREE.TorusGeometry(0.30, 0.014, 8, 36);
    spiralRingGeo.rotateX(Math.PI / 2);
    geometries.push(rollOuterGeo, coreTubeGeo, coreHoleGeo, spiralRingGeo);

    const rollOuter = new THREE.Mesh(rollOuterGeo, paperEdgeMat);
    rollOuter.position.set(rollX, 0, rollZ);
    const coreTube = new THREE.Mesh(coreTubeGeo, coreMat);
    coreTube.position.set(rollX, 0, rollZ);
    const coreHole = new THREE.Mesh(coreHoleGeo, coreHollowMat);
    coreHole.position.set(rollX, 0, rollZ);
    group.add(rollOuter, coreTube, coreHole);

    [-rollHeight / 2 - 0.005, rollHeight / 2 + 0.005].forEach((ey) => {
      const r1 = new THREE.Mesh(spiralRingGeo, coreMat);
      r1.position.set(rollX, ey, rollZ);
      group.add(r1);
    });

    // Unrolled front & back strip sheet extending left from cylinder tangent
    const stripW = 2.86;
    const stripH = 2.32;
    let frontRect: CanvasRect = { x: 52, y: 660, w: 1236, h: 320 };
    let backRect: CanvasRect = { x: 52, y: 168, w: 1236, h: 420 };
    const frontTex = makeCanvasTexture(1340, 1024, maxAnisotropy, (ctx, w, h) => {
      frontRect = drawDocumentFrontCanvas(ctx, w, h, spec, {
        landscape: true,
        paperBg: '#ffffff',
        headerBg: '#1e293b',
        headerTextColor: '#38bdf8',
      });
    });
    const backTex = makeCanvasTexture(1340, 1024, maxAnisotropy, (ctx, w, h) => {
      backRect = drawDocumentBackCanvas(ctx, w, h, spec, { landscape: true, paperBg: '#f8f5ec' });
    });
    textures.push(frontTex, backTex);

    const stripGeo = new THREE.BoxGeometry(stripW, stripH, 0.026);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78, metalness: 0.02 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.8, metalness: 0.02 });
    geometries.push(stripGeo);
    materials.push(frontMat, backMat);

    const strip = new THREE.Mesh(stripGeo, [
      paperEdgeMat,
      paperEdgeMat,
      paperEdgeMat,
      paperEdgeMat,
      frontMat,
      backMat,
    ]);
    strip.position.set(-0.24, 0, 0.0);
    group.add(strip);

    // Subtle curled leading left paper edge
    const leftCurlGeo = new THREE.CylinderGeometry(0.08, 0.08, stripH, 16, 1, true, Math.PI * 0.5, Math.PI);
    geometries.push(leftCurlGeo);
    const leftCurl = new THREE.Mesh(leftCurlGeo, paperEdgeMat);
    leftCurl.position.set(-1.67, 0, 0.08);
    group.add(leftCurl);

    const frontMapped = canvasRectToPlaneLocal(frontRect, {
      canvasW: 1340,
      canvasH: 1024,
      planeW: stripW,
      planeH: stripH,
      centerX: -0.24,
      centerY: 0,
      surfaceZ: 0.013,
      zOffset: 0.045,
    });
    const backMapped = canvasRectToPlaneLocal(backRect, {
      canvasW: 1340,
      canvasH: 1024,
      planeW: stripW,
      planeH: stripH,
      centerX: -0.24,
      centerY: 0,
      surfaceZ: -0.013,
      zOffset: 0.045,
      isBackFace: true,
    });

    const frontHit = createInvisibleHitZone(
      spec.frontClueId,
      frontMapped.size.width,
      frontMapped.size.height,
      0.12,
      [frontMapped.position.x, frontMapped.position.y, frontMapped.position.z - 0.01],
      geometries,
      materials
    );
    group.add(frontHit);
    hitTargets.push(frontHit);

    const clueAnchors: ClueAnchor3D[] = [
      {
        clueId: spec.frontClueId,
        position: frontMapped.position,
        normal: frontMapped.normal,
        visibilityDotThreshold: 0.22,
      },
    ];
    if (spec.backClueId && spec.backClueId !== spec.frontClueId) {
      const backHit = createInvisibleHitZone(
        spec.backClueId,
        backMapped.size.width,
        backMapped.size.height,
        0.12,
        [backMapped.position.x, backMapped.position.y, backMapped.position.z + 0.01],
        geometries,
        materials
      );
      group.add(backHit);
      hitTargets.push(backHit);
      clueAnchors.push({
        clueId: spec.backClueId,
        position: backMapped.position,
        normal: backMapped.normal,
        visibilityDotThreshold: 0.22,
      });
    }

    return {
      group,
      hitTargets,
      clueAnchors,
      defaultCameraPos: new THREE.Vector3(0.42, 0.28, 5.15),
      backCameraPos: new THREE.Vector3(-0.35, 0.18, -5.15),
      minDistance: 2.9,
      maxDistance: 7.8,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 2. DIAGONALLY TORN CREASED SLATE PAPER NOTE (Ep 04 c4_coercion_fragment)
  // ---------------------------------------------------------------------------
  if (form === 'torn_note_split') {
    const w = 2.42;
    const h = 3.12;
    const hw = w / 2;
    const hh = h / 2;

    // Build two jagged matching halves separated by a narrow diagonal tear gap
    const tearPts: [number, number][] = [
      [-hw, 0.62],
      [-0.76, 0.36],
      [-0.44, 0.22],
      [-0.14, -0.06],
      [0.24, -0.22],
      [0.58, -0.52],
      [0.88, -0.68],
      [hw, -0.94],
    ];

    const upperShape = new THREE.Shape();
    upperShape.moveTo(tearPts[0][0], tearPts[0][1]);
    for (let i = 1; i < tearPts.length; i++) upperShape.lineTo(tearPts[i][0], tearPts[i][1]);
    upperShape.lineTo(hw, hh);
    upperShape.lineTo(-hw, hh);
    upperShape.closePath();

    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-hw, -hh);
    lowerShape.lineTo(hw, -hh);
    for (let i = tearPts.length - 1; i >= 0; i--) lowerShape.lineTo(tearPts[i][0], tearPts[i][1]);
    lowerShape.closePath();

    const extrudeOpts = {
      depth: 0.028,
      bevelEnabled: false,
    };
    const upperGeo = new THREE.ExtrudeGeometry(upperShape, extrudeOpts);
    const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, extrudeOpts);
    upperGeo.translate(0, 0, -0.014);
    lowerGeo.translate(0, 0, -0.014);

    // Normalize UVs on ExtrudeGeometry so 2D canvas maps cleanly across both halves!
    const remapUVs = (geo: THREE.BufferGeometry) => {
      const pos = geo.attributes.position;
      const uv = geo.attributes.uv;
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const py = pos.getY(i);
        uv.setXY(i, (px + hw) / w, (py + hh) / h);
      }
      uv.needsUpdate = true;
    };
    remapUVs(upperGeo);
    remapUVs(lowerGeo);

    let frontRect: CanvasRect = { x: 52, y: 820, w: 920, h: 458 };
    let backRect: CanvasRect = { x: 52, y: 224, w: 920, h: 620 };
    const frontTex = makeCanvasTexture(1024, 1320, maxAnisotropy, (ctx, cw, ch) => {
      frontRect = drawDocumentFrontCanvas(ctx, cw, ch, spec, {
        paperBg: '#dce2ea',
        headerBg: '#334155',
        headerTextColor: '#fca5a5',
        diagonalTear: true,
      });
    });
    const backTex = makeCanvasTexture(1024, 1320, maxAnisotropy, (ctx, cw, ch) => {
      backRect = drawDocumentBackCanvas(ctx, cw, ch, spec, { paperBg: '#d2d8e1' });
    });
    textures.push(frontTex, backTex);

    const edgeMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.88 });
    const slateFaceMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.86 });
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.84, metalness: 0.02 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.86, metalness: 0.02 });
    geometries.push(upperGeo, lowerGeo);
    materials.push(edgeMat, slateFaceMat, frontMat, backMat);

    // Slightly offset the two torn pieces so the jagged diagonal tear gap is unmistakably 3D!
    const upperPiece = new THREE.Mesh(upperGeo, [slateFaceMat, edgeMat]);
    upperPiece.position.set(0.035, 0.045, 0.012);
    upperPiece.rotation.z = -0.022;
    group.add(upperPiece);

    const lowerPiece = new THREE.Mesh(lowerGeo, [slateFaceMat, edgeMat]);
    lowerPiece.position.set(-0.035, -0.045, -0.012);
    lowerPiece.rotation.z = 0.022;
    group.add(lowerPiece);

    // Matching crisp front/back textured faces attached to each torn half
    const upperFrontGeo = new THREE.ShapeGeometry(upperShape);
    const lowerFrontGeo = new THREE.ShapeGeometry(lowerShape);
    remapUVs(upperFrontGeo);
    remapUVs(lowerFrontGeo);
    geometries.push(upperFrontGeo, lowerFrontGeo);

    const uf = new THREE.Mesh(upperFrontGeo, frontMat);
    uf.position.z = 0.017;
    upperPiece.add(uf);

    const lf = new THREE.Mesh(lowerFrontGeo, frontMat);
    lf.position.z = 0.017;
    lowerPiece.add(lf);

    const ub = new THREE.Mesh(upperFrontGeo, backMat);
    ub.position.z = -0.017;
    ub.rotation.y = Math.PI;
    upperPiece.add(ub);

    const lb = new THREE.Mesh(lowerFrontGeo, backMat);
    lb.position.z = -0.017;
    lb.rotation.y = Math.PI;
    lowerPiece.add(lb);

    // Curled bottom-right paper corner matching the anime thumbnail
    addCurledCornerDogEar(lowerPiece, geometries, materials, hw - 0.02, -hh + 0.02, 0.017, 0.36, 0x64748b, 0x94a3b8);

    const frontMapped = canvasRectToPlaneLocal(frontRect, {
      canvasW: 1024,
      canvasH: 1320,
      planeW: w,
      planeH: h,
      surfaceZ: 0.017,
      zOffset: 0.055,
      rotationZ: 0.022,
      groupOffset: [-0.035, -0.045, -0.012],
    });
    const backMapped = canvasRectToPlaneLocal(backRect, {
      canvasW: 1024,
      canvasH: 1320,
      planeW: w,
      planeH: h,
      surfaceZ: -0.017,
      zOffset: 0.055,
      isBackFace: true,
      rotationZ: -0.022,
      groupOffset: [0.035, 0.045, 0.012],
    });

    const frontHit = createInvisibleHitZone(
      spec.frontClueId,
      frontMapped.size.width,
      frontMapped.size.height,
      0.12,
      [frontMapped.position.x, frontMapped.position.y, frontMapped.position.z - 0.01],
      geometries,
      materials
    );
    group.add(frontHit);
    hitTargets.push(frontHit);

    const clueAnchors: ClueAnchor3D[] = [
      {
        clueId: spec.frontClueId,
        position: frontMapped.position,
        normal: frontMapped.normal,
        visibilityDotThreshold: 0.25,
      },
    ];
    if (spec.backClueId && spec.backClueId !== spec.frontClueId) {
      const backHit = createInvisibleHitZone(
        spec.backClueId,
        backMapped.size.width,
        backMapped.size.height,
        0.12,
        [backMapped.position.x, backMapped.position.y, backMapped.position.z + 0.01],
        geometries,
        materials
      );
      group.add(backHit);
      hitTargets.push(backHit);
      clueAnchors.push({
        clueId: spec.backClueId,
        position: backMapped.position,
        normal: backMapped.normal,
        visibilityDotThreshold: 0.25,
      });
    }

    return {
      group,
      hitTargets,
      clueAnchors,
      defaultCameraPos: new THREE.Vector3(0.28, 0.14, 4.85),
      backCameraPos: new THREE.Vector3(-0.24, 0.1, -4.85),
      minDistance: 2.8,
      maxDistance: 7.4,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 3. WIDE LANDSCAPE TICKETS, VOUCHERS, FOLDERS & CASSETTES
  // ---------------------------------------------------------------------------
  const isLandscape =
    form === 'folder_landscape_navy' ||
    form === 'tractor_ticket_wide' ||
    form === 'voucher_stub_wide' ||
    form === 'landscape_cassette';

  if (isLandscape) {
    const bw = form === 'tractor_ticket_wide' ? 3.44 : form === 'voucher_stub_wide' ? 3.40 : 3.38;
    const bh = form === 'tractor_ticket_wide' ? 2.18 : form === 'voucher_stub_wide' ? 2.12 : 2.34;
    const depth = form === 'folder_landscape_navy' ? 0.085 : form === 'landscape_cassette' ? 0.11 : 0.032;

    let bodyShape: THREE.Shape;
    if (form === 'folder_landscape_navy') {
      // Landscape manila folder with upper-left protruding index tab!
      const hw = bw / 2;
      const hh = bh / 2;
      const tabH = 0.26;
      bodyShape = new THREE.Shape();
      bodyShape.moveTo(-hw + 0.08, -hh);
      bodyShape.lineTo(hw - 0.08, -hh);
      bodyShape.quadraticCurveTo(hw, -hh, hw, -hh + 0.08);
      bodyShape.lineTo(hw, hh - 0.08);
      bodyShape.quadraticCurveTo(hw, hh, hw - 0.08, hh);
      bodyShape.lineTo(-0.34, hh);
      bodyShape.lineTo(-0.48, hh + tabH);
      bodyShape.lineTo(-hw + 0.14, hh + tabH);
      bodyShape.quadraticCurveTo(-hw, hh + tabH, -hw, hh + tabH - 0.1);
      bodyShape.lineTo(-hw, -hh + 0.08);
      bodyShape.quadraticCurveTo(-hw, -hh, -hw + 0.08, -hh);
    } else if (form === 'voucher_stub_wide') {
      // Perforated kraft voucher with semi-circular top & bottom tear notches at x = +0.92
      const hw = bw / 2;
      const hh = bh / 2;
      const nx = 0.92;
      const nr = 0.14;
      bodyShape = new THREE.Shape();
      bodyShape.moveTo(-hw, -hh);
      bodyShape.lineTo(nx - nr, -hh);
      bodyShape.absarc(nx, -hh, nr, Math.PI, 0, true);
      bodyShape.lineTo(hw, -hh);
      bodyShape.lineTo(hw, hh);
      bodyShape.lineTo(nx + nr, hh);
      bodyShape.absarc(nx, hh, nr, 0, Math.PI, true);
      bodyShape.lineTo(-hw, hh);
      bodyShape.closePath();
    } else {
      bodyShape = createRoundedRectShape(bw, bh, form === 'tractor_ticket_wide' ? 0.03 : 0.12);
    }

    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth,
      bevelEnabled: form !== 'tractor_ticket_wide' && form !== 'voucher_stub_wide',
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    bodyGeo.center();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: spec.boardColor,
      roughness: form === 'tractor_ticket_wide' || form === 'voucher_stub_wide' ? 0.84 : 0.52,
      metalness: form === 'landscape_cassette' ? 0.24 : 0.08,
    });
    geometries.push(bodyGeo);
    materials.push(bodyMat);
    group.add(new THREE.Mesh(bodyGeo, bodyMat));

    // Form-specific 3D hardware trim
    if (form === 'folder_landscape_navy') {
      // Amber label plaque on the top-left folder tab
      const tabStickerGeo = new THREE.BoxGeometry(0.92, 0.15, 0.02);
      const tabStickerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
      geometries.push(tabStickerGeo);
      materials.push(tabStickerMat);
      const tabSticker = new THREE.Mesh(tabStickerGeo, tabStickerMat);
      tabSticker.position.set(-1.05, bh / 2 + 0.01, depth / 2 + 0.024);
      group.add(tabSticker);
    } else if (form === 'landscape_cassette') {
      // Wide sky-blue top clamping bar spanning the dark-navy chart cassette (Ep 03 c3_strip_chart)
      const clampGeo = new THREE.BoxGeometry(bw * 0.94, 0.28, 0.16);
      const clampMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        roughness: 0.3,
        metalness: 0.32,
      });
      geometries.push(clampGeo);
      materials.push(clampMat);
      const clampBar = new THREE.Mesh(clampGeo, clampMat);
      clampBar.position.set(0, bh / 2 - 0.12, depth / 2 + 0.045);
      group.add(clampBar);
    }

    const sheetW =
      form === 'tractor_ticket_wide' || form === 'voucher_stub_wide' ? bw - 0.06 : bw - 0.24;
    const sheetH =
      form === 'landscape_cassette' ? bh - 0.42 : form === 'folder_landscape_navy' ? bh - 0.24 : bh - 0.06;
    const sheetY = form === 'landscape_cassette' ? -0.11 : form === 'folder_landscape_navy' ? -0.10 : 0;
    const zFront = depth / 2 + (form === 'tractor_ticket_wide' || form === 'voucher_stub_wide' ? 0.008 : 0.024);

    let frontRect: CanvasRect = { x: 50, y: 600, w: 1260, h: 278 };
    let backRect: CanvasRect = { x: 52, y: 168, w: 1256, h: 420 };
    const frontTex = makeCanvasTexture(1360, 920, maxAnisotropy, (ctx, cw, ch) => {
      frontRect = drawDocumentFrontCanvas(ctx, cw, ch, spec, {
        landscape: true,
        darkSheet: form === 'folder_landscape_navy',
        paperBg:
          form === 'tractor_ticket_wide'
            ? '#d9e0e8'
            : form === 'voucher_stub_wide'
              ? '#e5d3b3'
              : form === 'folder_landscape_navy'
                ? '#152235'
                : '#ffffff',
        headerBg:
          form === 'tractor_ticket_wide'
            ? '#ea580c'
            : form === 'voucher_stub_wide'
              ? '#b91c1c'
              : '#0f172a',
        headerTextColor:
          form === 'tractor_ticket_wide' || form === 'voucher_stub_wide' ? '#ffffff' : spec.accentHex,
        leftPad: form === 'tractor_ticket_wide' ? 80 : 50,
        rightPad: form === 'tractor_ticket_wide' ? 80 : form === 'voucher_stub_wide' ? 220 : 50,
        tractorHoles: form === 'tractor_ticket_wide',
        voucherNotch: form === 'voucher_stub_wide',
        oilStains: form === 'voucher_stub_wide',
      });
    });
    const backTex = makeCanvasTexture(1360, 920, maxAnisotropy, (ctx, cw, ch) => {
      backRect = drawDocumentBackCanvas(ctx, cw, ch, spec, {
        landscape: true,
        paperBg:
          form === 'tractor_ticket_wide'
            ? '#cfd8e2'
            : form === 'voucher_stub_wide'
              ? '#dec8a2'
              : '#f5f1e3',
      });
    });
    textures.push(frontTex, backTex);

    const sheetGeo = new THREE.PlaneGeometry(sheetW, sheetH);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.8, metalness: 0.02 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.82, metalness: 0.02 });
    geometries.push(sheetGeo);
    materials.push(frontMat, backMat);

    const frontMesh = new THREE.Mesh(sheetGeo, frontMat);
    frontMesh.position.set(0, sheetY, zFront);
    group.add(frontMesh);

    const backMesh = new THREE.Mesh(sheetGeo, backMat);
    backMesh.position.set(0, sheetY, -zFront);
    backMesh.rotation.y = Math.PI;
    group.add(backMesh);

    const frontMapped = canvasRectToPlaneLocal(frontRect, {
      canvasW: 1360,
      canvasH: 920,
      planeW: sheetW,
      planeH: sheetH,
      centerX: 0,
      centerY: sheetY,
      surfaceZ: zFront,
      zOffset: 0.05,
    });
    const backMapped = canvasRectToPlaneLocal(backRect, {
      canvasW: 1360,
      canvasH: 920,
      planeW: sheetW,
      planeH: sheetH,
      centerX: 0,
      centerY: sheetY,
      surfaceZ: -zFront,
      zOffset: 0.05,
      isBackFace: true,
    });

    const frontHit = createInvisibleHitZone(
      spec.frontClueId,
      frontMapped.size.width,
      frontMapped.size.height,
      0.08,
      [frontMapped.position.x, frontMapped.position.y, zFront + 0.03],
      geometries,
      materials
    );
    group.add(frontHit);
    hitTargets.push(frontHit);

    const clueAnchors: ClueAnchor3D[] = [
      {
        clueId: spec.frontClueId,
        position: frontMapped.position,
        normal: frontMapped.normal,
        visibilityDotThreshold: 0.24,
      },
    ];
    if (spec.backClueId && spec.backClueId !== spec.frontClueId) {
      const backHit = createInvisibleHitZone(
        spec.backClueId,
        backMapped.size.width,
        backMapped.size.height,
        0.08,
        [backMapped.position.x, backMapped.position.y, -zFront - 0.03],
        geometries,
        materials
      );
      group.add(backHit);
      hitTargets.push(backHit);
      clueAnchors.push({
        clueId: spec.backClueId,
        position: backMapped.position,
        normal: backMapped.normal,
        visibilityDotThreshold: 0.24,
      });
    }

    return {
      group,
      hitTargets,
      clueAnchors,
      defaultCameraPos: new THREE.Vector3(0.28, 0.14, 5.0),
      backCameraPos: new THREE.Vector3(-0.24, 0.1, -5.0),
      minDistance: 2.85,
      maxDistance: 7.5,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 4. HARDCOVER BOUND LOGBOOKS & SPIRAL NOTEBOOKS (Ep 02 tube_report, Ep 03 liner_report, Ep 04 keycard_log)
  // ---------------------------------------------------------------------------
  if (form === 'hardcover_book' || form === 'spiral_logbook_badge') {
    const bw = 2.48;
    const bh = 3.24;
    const thickness = form === 'hardcover_book' ? 0.36 : 0.26;
    const coverMat = new THREE.MeshStandardMaterial({
      color: spec.boardColor,
      roughness: 0.58,
      metalness: 0.12,
    });
    const pageBlockMat = new THREE.MeshStandardMaterial({
      color: 0xe9e2cf,
      roughness: 0.88,
      metalness: 0.0,
    });
    materials.push(coverMat, pageBlockMat);

    // Front cover, back cover, and recessed inner cream page block (visible along right/top/bottom edges!)
    const coverGeo = new THREE.BoxGeometry(bw, bh, 0.055);
    const pagesGeo = new THREE.BoxGeometry(bw - 0.16, bh - 0.14, thickness - 0.09);
    geometries.push(coverGeo, pagesGeo);

    const frontCover = new THREE.Mesh(coverGeo, coverMat);
    frontCover.position.z = thickness / 2 - 0.025;
    const backCover = new THREE.Mesh(coverGeo, coverMat);
    backCover.position.z = -thickness / 2 + 0.025;
    const pageBlock = new THREE.Mesh(pagesGeo, pageBlockMat);
    pageBlock.position.x = 0.02;
    group.add(frontCover, backCover, pageBlock);

    if (form === 'hardcover_book') {
      // Curved left hardcover spine wrap + optional gold/ochre spine band
      const spineMat = new THREE.MeshStandardMaterial({
        color: spec.spineColor ?? spec.boardColor,
        roughness: 0.48,
        metalness: 0.18,
      });
      materials.push(spineMat);

      const spineCylGeo = new THREE.CylinderGeometry(
        thickness / 2 + 0.012,
        thickness / 2 + 0.012,
        bh + 0.01,
        24,
        1,
        false,
        Math.PI,
        Math.PI
      );
      const spineWrapGeo = new THREE.BoxGeometry(0.42, bh + 0.008, thickness + 0.018);
      geometries.push(spineCylGeo, spineWrapGeo);

      const spineCyl = new THREE.Mesh(spineCylGeo, spineMat);
      spineCyl.position.set(-bw / 2, 0, 0);
      group.add(spineCyl);

      const spineWrap = new THREE.Mesh(spineWrapGeo, spineMat);
      spineWrap.position.set(-bw / 2 + 0.2, 0, 0);
      group.add(spineWrap);

      if (spec.spineBandColor !== undefined) {
        const bandMat = new THREE.MeshStandardMaterial({
          color: spec.spineBandColor,
          roughness: 0.34,
          metalness: 0.65,
        });
        materials.push(bandMat);
        const bandGeo = new THREE.BoxGeometry(0.08, bh + 0.014, thickness + 0.024);
        geometries.push(bandGeo);
        const band = new THREE.Mesh(bandGeo, bandMat);
        band.position.set(-bw / 2 + 0.42, 0, 0);
        group.add(band);
      }

      // Optional protruding right-edge colored index tabs (Ep 03 c3_liner_report: 2 red tabs!)
      if (spec.sideTabs) {
        spec.sideTabs.forEach((t) => {
          const tabGeo = new THREE.BoxGeometry(0.24, 0.42, 0.04);
          const tabMat = new THREE.MeshStandardMaterial({
            color: t.color,
            roughness: 0.46,
            metalness: 0.08,
          });
          geometries.push(tabGeo);
          materials.push(tabMat);
          const tab = new THREE.Mesh(tabGeo, tabMat);
          tab.position.set(bw / 2 + 0.05, t.yRatio * (bh / 2), 0.02);
          group.add(tab);
        });
      }
    } else {
      // Ep 04 c4_keycard_log: Metallic silver spiral wire binding loops down the entire left spine!
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xdbe3ee,
        roughness: 0.22,
        metalness: 0.9,
      });
      materials.push(ringMat);
      const ringGeo = new THREE.TorusGeometry(0.18, 0.028, 12, 24);
      geometries.push(ringGeo);
      const ringCount = 9;
      for (let i = 0; i < ringCount; i++) {
        const ry = -bh / 2 + 0.32 + (i / (ringCount - 1)) * (bh - 0.64);
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.position.set(-bw / 2 - 0.04, ry, 0);
        ring.rotation.y = Math.PI / 2;
        ring.rotation.x = 0.22;
        group.add(ring);
      }

      // Clipped white rectangular "SECURITY KEYCARD" badge + silver alligator clip on lower-right corner!
      const badgeTex = makeCanvasTexture(512, 320, maxAnisotropy, (ctx, cw, ch) => {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, cw, ch);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 10;
        ctx.strokeRect(10, 10, cw - 20, ch - 20);
        // Avatar photo box
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(36, 68, 134, 168);
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 5;
        ctx.strokeRect(36, 68, 134, 168);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.arc(103, 128, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(103, 212, 46, 34, 0, Math.PI, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 42px "JetBrains Mono", monospace';
        ctx.fillText('SECURITY', 196, 118);
        ctx.fillStyle = '#475569';
        ctx.fillRect(196, 144, 240, 8);
        ctx.fillRect(196, 168, 185, 8);
        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 44px "JetBrains Mono", monospace';
        ctx.fillText('KEYCARD', 196, 246);
      });
      textures.push(badgeTex);

      const badgeShape = createRoundedRectShape(1.16, 0.72, 0.07);
      const badgeGeo = new THREE.ExtrudeGeometry(badgeShape, {
        depth: 0.036,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
      });
      badgeGeo.center();
      const badgeSideMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.42 });
      const badgeFaceGeo = new THREE.PlaneGeometry(1.12, 0.68);
      const badgeFaceMat = new THREE.MeshStandardMaterial({ map: badgeTex, roughness: 0.35 });
      const clipGeo = new THREE.BoxGeometry(0.16, 0.28, 0.08);
      geometries.push(badgeGeo, badgeFaceGeo, clipGeo);
      materials.push(badgeSideMat, badgeFaceMat);

      const badgeGroup = new THREE.Group();
      badgeGroup.add(new THREE.Mesh(badgeGeo, badgeSideMat));
      const badgeFace = new THREE.Mesh(badgeFaceGeo, badgeFaceMat);
      badgeFace.position.z = 0.028;
      badgeGroup.add(badgeFace);
      const badgeClip = new THREE.Mesh(clipGeo, ringMat);
      badgeClip.position.set(0, 0.38, 0.01);
      badgeGroup.add(badgeClip);
      badgeGroup.position.set(0.84, -0.92, thickness / 2 + 0.065);
      badgeGroup.rotation.z = 0.08;
      group.add(badgeGroup);
    }

    let frontRect: CanvasRect = { x: 64, y: 840, w: 912, h: 458 };
    let backRect: CanvasRect = { x: 62, y: 224, w: 900, h: 620 };
    const frontTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, cw, ch) => {
      frontRect = drawDocumentFrontCanvas(ctx, cw, ch, spec, {
        paperBg: '#f9f6ee',
        headerBg: form === 'spiral_logbook_badge' ? '#1e293b' : '#2e1065',
        headerTextColor: spec.accentHex,
        leftPad: form === 'hardcover_book' ? 88 : 64,
        rightPad: 48,
      });
    });
    const backTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, cw, ch) => {
      backRect = drawDocumentBackCanvas(ctx, cw, ch, spec, {
        paperBg: '#f5efe0',
        leftPad: 62,
        rightPad: 62,
      });
    });
    textures.push(frontTex, backTex);

    const sheetW = form === 'hardcover_book' ? 1.88 : 2.08;
    const sheetH = 2.86;
    const sheetX = form === 'hardcover_book' ? 0.22 : 0.10;
    const zFace = thickness / 2 + 0.008;

    const sheetGeo = new THREE.PlaneGeometry(sheetW, sheetH);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78, metalness: 0.02 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.8, metalness: 0.02 });
    geometries.push(sheetGeo);
    materials.push(frontMat, backMat);

    const frontSheet = new THREE.Mesh(sheetGeo, frontMat);
    frontSheet.position.set(sheetX, 0, zFace);
    group.add(frontSheet);

    const backSheet = new THREE.Mesh(sheetGeo, backMat);
    backSheet.position.set(-sheetX, 0, -zFace);
    backSheet.rotation.y = Math.PI;
    group.add(backSheet);

    // On spiral_logbook_badge, keep the visual pin on the unobstructed left side of the callout box (clear of the clipped keycard badge)
    const frontAnchorRect: CanvasRect =
      form === 'spiral_logbook_badge'
        ? { x: frontRect.x, y: frontRect.y, w: frontRect.w * 0.56, h: frontRect.h }
        : frontRect;

    const frontHitMapped = canvasRectToPlaneLocal(frontRect, {
      canvasW: 1024,
      canvasH: 1340,
      planeW: sheetW,
      planeH: sheetH,
      centerX: sheetX,
      centerY: 0,
      surfaceZ: zFace,
      zOffset: 0.03,
    });
    const frontAnchorMapped = canvasRectToPlaneLocal(frontAnchorRect, {
      canvasW: 1024,
      canvasH: 1340,
      planeW: sheetW,
      planeH: sheetH,
      centerX: sheetX,
      centerY: 0,
      surfaceZ: zFace,
      zOffset: 0.055,
    });
    const backMapped = canvasRectToPlaneLocal(backRect, {
      canvasW: 1024,
      canvasH: 1340,
      planeW: sheetW,
      planeH: sheetH,
      centerX: -sheetX,
      centerY: 0,
      surfaceZ: -zFace,
      zOffset: 0.055,
      isBackFace: true,
    });

    const frontHit = createInvisibleHitZone(
      spec.frontClueId,
      frontHitMapped.size.width,
      frontHitMapped.size.height,
      0.10,
      [frontHitMapped.position.x, frontHitMapped.position.y, frontHitMapped.position.z],
      geometries,
      materials
    );
    group.add(frontHit);
    hitTargets.push(frontHit);

    const clueAnchors: ClueAnchor3D[] = [
      {
        clueId: spec.frontClueId,
        position: frontAnchorMapped.position,
        normal: frontAnchorMapped.normal,
        visibilityDotThreshold: 0.25,
      },
    ];
    if (spec.backClueId && spec.backClueId !== spec.frontClueId) {
      const backHit = createInvisibleHitZone(
        spec.backClueId,
        backMapped.size.width,
        backMapped.size.height,
        0.10,
        [backMapped.position.x, backMapped.position.y, -zFace - 0.03],
        geometries,
        materials
      );
      group.add(backHit);
      hitTargets.push(backHit);
      clueAnchors.push({
        clueId: spec.backClueId,
        position: backMapped.position,
        normal: backMapped.normal,
        visibilityDotThreshold: 0.25,
      });
    }

    return {
      group,
      hitTargets,
      clueAnchors,
      defaultCameraPos: new THREE.Vector3(0.44, 0.18, 5.05),
      backCameraPos: new THREE.Vector3(-0.38, 0.12, -5.05),
      minDistance: 2.9,
      maxDistance: 7.6,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 5. LAYERED SEALED ENVELOPE + ELASTIC-BAND EXECUTIVE FOLDER (Ep 03 c3_incentive_memo)
  // ---------------------------------------------------------------------------
  if (form === 'envelope_folder_duo') {
    // Cream sealed manila envelope peeking behind on the left (matching thumbnail!)
    const envShape = createRoundedRectShape(2.14, 3.04, 0.06);
    const envGeo = new THREE.ExtrudeGeometry(envShape, {
      depth: 0.05,
      bevelEnabled: false,
    });
    envGeo.center();
    const envMat = new THREE.MeshStandardMaterial({ color: 0xf5ebd6, roughness: 0.84, metalness: 0.0 });
    const flapShape = new THREE.Shape();
    flapShape.moveTo(-1.05, 0);
    flapShape.lineTo(1.05, 0);
    flapShape.lineTo(0.84, -0.44);
    flapShape.lineTo(-0.84, -0.44);
    flapShape.closePath();
    const flapGeo = new THREE.ExtrudeGeometry(flapShape, { depth: 0.012, bevelEnabled: false });
    const flapMat = new THREE.MeshStandardMaterial({ color: 0xeae0c8, roughness: 0.82 });
    const sealTabGeo = new THREE.BoxGeometry(0.18, 0.36, 0.024);
    const sealTabMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    geometries.push(envGeo, flapGeo, sealTabGeo);
    materials.push(envMat, flapMat, sealTabMat);

    const envGroup = new THREE.Group();
    envGroup.add(new THREE.Mesh(envGeo, envMat));
    const flap = new THREE.Mesh(flapGeo, flapMat);
    flap.position.set(0, 1.50, 0.025);
    envGroup.add(flap);
    const sealTab = new THREE.Mesh(sealTabGeo, sealTabMat);
    sealTab.position.set(0, 1.12, 0.036);
    envGroup.add(sealTab);
    envGroup.position.set(-0.62, 0.14, -0.065);
    envGroup.rotation.z = 0.12;
    group.add(envGroup);

    // Front dark charcoal side-tabbed executive folder with vertical crimson elastic band!
    const fw = 2.26;
    const fh = 3.06;
    const hw = fw / 2;
    const hh = fh / 2;
    const folderShape = new THREE.Shape();
    folderShape.moveTo(-hw + 0.08, -hh);
    folderShape.lineTo(hw - 0.08, -hh);
    folderShape.quadraticCurveTo(hw, -hh, hw, -hh + 0.08);
    folderShape.lineTo(hw, 0.24);
    folderShape.lineTo(hw + 0.18, 0.36);
    folderShape.lineTo(hw + 0.18, 1.24);
    folderShape.lineTo(hw, 1.38);
    folderShape.lineTo(hw, hh - 0.08);
    folderShape.quadraticCurveTo(hw, hh, hw - 0.08, hh);
    folderShape.lineTo(-hw + 0.08, hh);
    folderShape.quadraticCurveTo(-hw, hh, -hw, hh - 0.08);
    folderShape.lineTo(-hw, -hh + 0.08);
    folderShape.quadraticCurveTo(-hw, -hh, -hw + 0.08, -hh);

    const folderGeo = new THREE.ExtrudeGeometry(folderShape, {
      depth: 0.10,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    folderGeo.center();
    const folderMat = new THREE.MeshStandardMaterial({ color: 0x2b303a, roughness: 0.56, metalness: 0.14 });
    const strapGeo = new THREE.BoxGeometry(0.11, fh + 0.05, 0.155);
    const strapMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.52, metalness: 0.08 });
    geometries.push(folderGeo, strapGeo);
    materials.push(folderMat, strapMat);

    const folderGroup = new THREE.Group();
    folderGroup.position.set(0.28, -0.05, 0.04);
    folderGroup.rotation.z = -0.04;
    folderGroup.add(new THREE.Mesh(folderGeo, folderMat));

    const strap = new THREE.Mesh(strapGeo, strapMat);
    strap.position.set(0.76, 0, 0);
    folderGroup.add(strap);

    let frontRect: CanvasRect = { x: 52, y: 840, w: 890, h: 458 };
    let backRect: CanvasRect = { x: 52, y: 224, w: 920, h: 620 };
    const frontTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, cw, ch) => {
      frontRect = drawDocumentFrontCanvas(ctx, cw, ch, spec, {
        paperBg: '#fcf8ef',
        headerBg: '#1c1917',
        headerTextColor: '#ef4444',
        rightPad: 82,
      });
    });
    const backTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, cw, ch) => {
      backRect = drawDocumentBackCanvas(ctx, cw, ch, spec, { paperBg: '#f6eedb' });
    });
    textures.push(frontTex, backTex);

    const sheetGeo = new THREE.PlaneGeometry(1.96, 2.74);
    const frontMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78 });
    const backMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.8 });
    geometries.push(sheetGeo);
    materials.push(frontMat, backMat);

    const frontSheet = new THREE.Mesh(sheetGeo, frontMat);
    frontSheet.position.set(-0.08, 0, 0.068);
    folderGroup.add(frontSheet);

    const backSheet = new THREE.Mesh(sheetGeo, backMat);
    backSheet.position.set(-0.08, 0, -0.068);
    backSheet.rotation.y = Math.PI;
    folderGroup.add(backSheet);

    group.add(folderGroup);

    const frontMapped = canvasRectToPlaneLocal(frontRect, {
      canvasW: 1024,
      canvasH: 1340,
      planeW: 1.96,
      planeH: 2.74,
      centerX: -0.08,
      centerY: 0,
      surfaceZ: 0.068,
      zOffset: 0.045,
      rotationZ: -0.04,
      groupOffset: [0.28, -0.05, 0.04],
    });
    const backMapped = canvasRectToPlaneLocal(backRect, {
      canvasW: 1024,
      canvasH: 1340,
      planeW: 1.96,
      planeH: 2.74,
      centerX: -0.08,
      centerY: 0,
      surfaceZ: -0.068,
      zOffset: 0.045,
      isBackFace: true,
      rotationZ: -0.04,
      groupOffset: [0.28, -0.05, 0.04],
    });

    const frontHit = createInvisibleHitZone(
      spec.frontClueId,
      frontMapped.size.width,
      frontMapped.size.height,
      0.12,
      [frontMapped.position.x, frontMapped.position.y, frontMapped.position.z - 0.01],
      geometries,
      materials
    );
    group.add(frontHit);
    hitTargets.push(frontHit);

    const clueAnchors: ClueAnchor3D[] = [
      {
        clueId: spec.frontClueId,
        position: frontMapped.position,
        normal: frontMapped.normal,
        visibilityDotThreshold: 0.25,
      },
    ];
    if (spec.backClueId && spec.backClueId !== spec.frontClueId) {
      const backHit = createInvisibleHitZone(
        spec.backClueId,
        backMapped.size.width,
        backMapped.size.height,
        0.12,
        [backMapped.position.x, backMapped.position.y, backMapped.position.z + 0.01],
        geometries,
        materials
      );
      group.add(backHit);
      hitTargets.push(backHit);
      clueAnchors.push({
        clueId: spec.backClueId,
        position: backMapped.position,
        normal: backMapped.normal,
        visibilityDotThreshold: 0.25,
      });
    }

    return {
      group,
      hitTargets,
      clueAnchors,
      defaultCameraPos: new THREE.Vector3(0.32, 0.14, 5.1),
      backCameraPos: new THREE.Vector3(-0.26, 0.1, -5.1),
      minDistance: 2.9,
      maxDistance: 7.6,
      dispose: () => {
        geometries.forEach((g) => g.dispose());
        materials.forEach((m) => m.dispose());
        textures.forEach((t) => t.dispose());
      },
    };
  }

  // ---------------------------------------------------------------------------
  // 6. VERTICAL SIDE-TABBED FOLDER & CHARACTERFUL CLIPBOARDS
  //    (folder_side_tab, clipboard_cyan, clipboard_crimson, clipboard_butterfly)
  // ---------------------------------------------------------------------------
  const bw = 2.54;
  const bh = 3.38;
  const depth = form === 'folder_side_tab' ? 0.08 : 0.072;

  let boardShape: THREE.Shape;
  if (form === 'folder_side_tab') {
    // Ep 02 c2_desalter_cert: vertical steel-blue folder with protruding right index tab!
    const hw = bw / 2;
    const hh = bh / 2;
    boardShape = new THREE.Shape();
    boardShape.moveTo(-hw + 0.08, -hh);
    boardShape.lineTo(hw - 0.08, -hh);
    boardShape.quadraticCurveTo(hw, -hh, hw, -hh + 0.08);
    boardShape.lineTo(hw, 0.28);
    boardShape.lineTo(hw + 0.20, 0.42);
    boardShape.lineTo(hw + 0.20, 1.24);
    boardShape.lineTo(hw, 1.38);
    boardShape.lineTo(hw, hh - 0.08);
    boardShape.quadraticCurveTo(hw, hh, hw - 0.08, hh);
    boardShape.lineTo(-hw + 0.08, hh);
    boardShape.quadraticCurveTo(-hw, hh, -hw, hh - 0.08);
    boardShape.lineTo(-hw, -hh + 0.08);
    boardShape.quadraticCurveTo(-hw, -hh, -hw + 0.08, -hh);
  } else {
    boardShape = createRoundedRectShape(bw, bh, 0.14);
  }

  const boardGeo = new THREE.ExtrudeGeometry(boardShape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  boardGeo.center();
  const boardMat = new THREE.MeshStandardMaterial({
    color: spec.boardColor,
    roughness: 0.54,
    metalness: form === 'folder_side_tab' ? 0.14 : 0.22,
  });
  geometries.push(boardGeo);
  materials.push(boardMat);
  group.add(new THREE.Mesh(boardGeo, boardMat));

  // Add subtle spine ridge on side-tabbed folder OR specific top clip on clipboards
  if (form === 'folder_side_tab') {
    const spineGeo = new THREE.CylinderGeometry(0.055, 0.055, bh, 16);
    const spineMat = new THREE.MeshStandardMaterial({ color: 0x1d3b5c, roughness: 0.5, metalness: 0.18 });
    geometries.push(spineGeo);
    materials.push(spineMat);
    const spine = new THREE.Mesh(spineGeo, spineMat);
    spine.position.set(-bw / 2 - 0.06, 0, 0);
    group.add(spine);
  } else if (form === 'clipboard_cyan') {
    addClipboardClip(group, geometries, materials, 'cyan_clamp', bh / 2 - 0.04, depth / 2 + 0.02);
  } else if (form === 'clipboard_crimson') {
    addClipboardClip(group, geometries, materials, 'crimson_bail', bh / 2 - 0.02, depth / 2 + 0.02);
  } else if (form === 'clipboard_butterfly') {
    addClipboardClip(group, geometries, materials, 'butterfly_silver', bh / 2 - 0.02, depth / 2 + 0.02);
  }

  let frontRect: CanvasRect = { x: 52, y: 840, w: 920, h: 458 };
  let backRect: CanvasRect = { x: 52, y: 224, w: 920, h: 620 };
  const frontTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, cw, ch) => {
    frontRect = drawDocumentFrontCanvas(ctx, cw, ch, spec, {
      paperBg: '#ffffff',
      headerBg:
        form === 'clipboard_crimson'
          ? '#b91c1c'
          : form === 'clipboard_cyan'
            ? '#0284c7'
            : form === 'clipboard_butterfly'
              ? '#334155'
              : '#1e3a5f',
      headerTextColor: form === 'clipboard_crimson' || form === 'clipboard_cyan' ? '#ffffff' : spec.accentHex,
      topPad: form === 'folder_side_tab' ? 0 : 76,
    });
  });
  const backTex = makeCanvasTexture(1024, 1340, maxAnisotropy, (ctx, cw, ch) => {
    backRect = drawDocumentBackCanvas(ctx, cw, ch, spec);
  });
  textures.push(frontTex, backTex);

  const sheetW = 2.24;
  const sheetH = form === 'folder_side_tab' ? 3.04 : 2.94;
  const sheetY = form === 'folder_side_tab' ? 0 : -0.07;
  const zFront = depth / 2 + 0.026;

  const frontSheetGeo = new THREE.BoxGeometry(sheetW, sheetH, 0.018);
  const frontSheetMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.78, metalness: 0.02 });
  const backPlaneGeo = new THREE.PlaneGeometry(sheetW, sheetH);
  const backPlaneMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.8, metalness: 0.02 });
  geometries.push(frontSheetGeo, backPlaneGeo);
  materials.push(frontSheetMat, backPlaneMat);

  const xOff = form === 'folder_side_tab' ? -0.06 : 0;
  const frontSheet = new THREE.Mesh(frontSheetGeo, frontSheetMat);
  frontSheet.position.set(xOff, sheetY, zFront);
  group.add(frontSheet);

  const backSheet = new THREE.Mesh(backPlaneGeo, backPlaneMat);
  backSheet.position.set(xOff, sheetY, -zFront);
  backSheet.rotation.y = Math.PI;
  group.add(backSheet);

  // Curled bottom-right page corner for Ep 02 flare log & Ep 04 QA report (matching thumbnails!)
  if (form === 'clipboard_cyan' || form === 'clipboard_butterfly') {
    addCurledCornerDogEar(
      group,
      geometries,
      materials,
      sheetW / 2,
      sheetY - sheetH / 2,
      zFront + 0.01,
      0.34,
      0xcbd5e1,
      0xe2e8f0
    );
  }

  const frontMapped = canvasRectToPlaneLocal(frontRect, {
    canvasW: 1024,
    canvasH: 1340,
    planeW: sheetW,
    planeH: sheetH,
    centerX: xOff,
    centerY: sheetY,
    surfaceZ: zFront + 0.009,
    zOffset: 0.045,
  });
  const backMapped = canvasRectToPlaneLocal(backRect, {
    canvasW: 1024,
    canvasH: 1340,
    planeW: sheetW,
    planeH: sheetH,
    centerX: xOff,
    centerY: sheetY,
    surfaceZ: -zFront,
    zOffset: 0.05,
    isBackFace: true,
  });

  const frontHit = createInvisibleHitZone(
    spec.frontClueId,
    frontMapped.size.width,
    frontMapped.size.height,
    0.08,
    [frontMapped.position.x, frontMapped.position.y, zFront + 0.03],
    geometries,
    materials
  );
  group.add(frontHit);
  hitTargets.push(frontHit);

  const clueAnchors: ClueAnchor3D[] = [
    {
      clueId: spec.frontClueId,
      position: frontMapped.position,
      normal: frontMapped.normal,
      visibilityDotThreshold: 0.25,
    },
  ];
  if (spec.backClueId && spec.backClueId !== spec.frontClueId) {
    const backHit = createInvisibleHitZone(
      spec.backClueId,
      backMapped.size.width,
      backMapped.size.height,
      0.08,
      [backMapped.position.x, backMapped.position.y, -zFront - 0.03],
      geometries,
      materials
    );
    group.add(backHit);
    hitTargets.push(backHit);
    clueAnchors.push({
      clueId: spec.backClueId,
      position: backMapped.position,
      normal: backMapped.normal,
      visibilityDotThreshold: 0.25,
    });
  }

  return {
    group,
    hitTargets,
    clueAnchors,
    defaultCameraPos: new THREE.Vector3(0.28, 0.14, 4.95),
    backCameraPos: new THREE.Vector3(-0.22, 0.08, -4.95),
    minDistance: 2.85,
    maxDistance: 7.4,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}
