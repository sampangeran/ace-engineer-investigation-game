import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { HardwareLensMode, InspectionClueHotspot, InspectionModelType } from '../../types/game';
import { buildExhibitModel, type BuiltExhibit3D } from './buildExhibitModels';

export type CameraCommand =
  | { type: 'flip'; seq: number }
  | { type: 'rotateLeft'; seq: number }
  | { type: 'rotateRight'; seq: number }
  | { type: 'zoomIn'; seq: number }
  | { type: 'zoomOut'; seq: number }
  | { type: 'reset'; seq: number };

interface ThreeExhibitStageProps {
  modelId: InspectionModelType;
  clues: InspectionClueHotspot[];
  foundClueIds: string[];
  activeClueId: string | null;
  cameraCommand: CameraCommand | null;
  onSelectClue: (clue: InspectionClueHotspot) => void;
  onFacingBackChange?: (facingBack: boolean) => void;
  /** Optional diagnostic lens mode when mounted inside the Physical Hardware Bench */
  lensMode?: HardwareLensMode;
  /** Optional concise spec readout rendered in the Caliper & Spec HUD overlay */
  caliperHudText?: string;
}

function detectSoftwareWebGL(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererStr = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '') : '';
    return /swiftshader|llvmpipe|software/i.test(rendererStr);
  } catch {
    return true;
  }
}

function shortestAngleDelta(from: number, to: number): number {
  let delta = (to - from) % (Math.PI * 2);
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export function ThreeExhibitStage({
  modelId,
  clues,
  foundClueIds,
  activeClueId,
  cameraCommand,
  onSelectClue,
  onFacingBackChange,
  lensMode,
  caliperHudText,
}: ThreeExhibitStageProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const markerElMapRef = useRef<Record<string, HTMLButtonElement | null>>({});

  const [anchorEntries, setAnchorEntries] = useState<{ key: string; clueId: string }[]>([]);
  const [hoveredClueId, setHoveredClueId] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Refs to keep latest callbacks & state accessible inside Three.js event handlers without recreating WebGLRenderer
  const cluesRef = useRef(clues);
  cluesRef.current = clues;
  const lensModeRef = useRef<HardwareLensMode | undefined>(lensMode);
  lensModeRef.current = lensMode;
  const onSelectClueRef = useRef(onSelectClue);
  onSelectClueRef.current = onSelectClue;
  const onFacingBackRef = useRef(onFacingBackChange);
  onFacingBackRef.current = onFacingBackChange;

  const commandHandlerRef = useRef<((cmd: CameraCommand) => void) | null>(null);
  const lensRefreshRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (cameraCommand && commandHandlerRef.current) {
      commandHandlerRef.current(cameraCommand);
    }
  }, [cameraCommand]);

  useEffect(() => {
    lensRefreshRef.current?.();
  }, [lensMode, clues]);

  useEffect(() => {
    const stageEl = stageRef.current;
    const canvasMount = canvasMountRef.current;
    if (!stageEl || !canvasMount) return;

    setContextLost(false);
    setHoveredClueId(null);

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(stageEl.clientWidth, 300);
    const height = Math.max(stageEl.clientHeight, 260);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060b14);

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftwareGl ? 1.5 : 2));
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.userSelect = 'none';
    canvasMount.appendChild(renderer.domElement);

    // Procedural Studio Environment Map (RoomEnvironment + PMREMGenerator)
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = isSoftwareGl ? 0.85 : 0.72;
    roomEnv.dispose();
    pmrem.dispose();

    // Forensic Studio Three-Point Lighting
    const hemiLight = new THREE.HemisphereLight(0xf1f5f9, 0x0f172a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.55);
    keyLight.position.set(3.2, 4.4, 5.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x7dd3fc, 0.75);
    fillLight.position.set(-4.2, 1.8, -3.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 0.65);
    rimLight.position.set(0.5, -2.5, -4.4);
    scene.add(rimLight);

    // Build selected 3D exhibit model
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const exhibit: BuiltExhibit3D = buildExhibitModel(modelId, maxAniso, isSoftwareGl);
    scene.add(exhibit.group);
    setAnchorEntries(
      exhibit.clueAnchors.map((a, idx) => ({
        key: `${a.clueId}::${idx}`,
        clueId: a.clueId,
      }))
    );

    camera.position.copy(exhibit.defaultCameraPos);

    // Attach OrbitControls to the outer stage wrapper so touches starting on or near clue pins orbit seamlessly
    const controls = new OrbitControls(camera, stageEl);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.enableRotate = true;
    controls.rotateSpeed = 0.9;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    };
    controls.minDistance = exhibit.minDistance;
    controls.maxDistance = exhibit.maxDistance;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI - 0.14;
    controls.target.set(0, 0, 0);
    controls.update();

    // Spherical camera glide target (orbits smoothly around exhibits on Flip / Rotate / Zoom / Reset)
    let transitionSpherical: { radius: number; phi: number; theta: number } | null = null;
    const tempSpherical = new THREE.Spherical();
    let lastFacingBack = false;

    // On-demand render scheduler (supports smooth damping & software WebGL frame pacing)
    let rafId: number | null = null;
    let timeoutId: number | null = null;
    let pendingRender = false;
    let lastTime = performance.now();

    const tempWorldPos = new THREE.Vector3();
    const tempWorldNormal = new THREE.Vector3();
    const tempToCam = new THREE.Vector3();
    const tempProj = new THREE.Vector3();
    const normalMatrix = new THREE.Matrix3();

    const updateProjectedMarkers = () => {
      const rectW = renderer.domElement.clientWidth || width;
      const rectH = renderer.domElement.clientHeight || height;
      exhibit.group.updateMatrixWorld();
      normalMatrix.getNormalMatrix(exhibit.group.matrixWorld);

      exhibit.clueAnchors.forEach((anchor, idx) => {
        const el = markerElMapRef.current[`${anchor.clueId}::${idx}`];
        if (!el) return;

        tempWorldPos.copy(anchor.position).applyMatrix4(exhibit.group.matrixWorld);
        tempWorldNormal.copy(anchor.normal).applyMatrix3(normalMatrix).normalize();
        tempToCam.copy(camera.position).sub(tempWorldPos).normalize();
        const dot = tempWorldNormal.dot(tempToCam);
        const visible = dot >= (anchor.visibilityDotThreshold ?? 0.2);

        tempProj.copy(tempWorldPos).project(camera);
        const isOnScreen = visible && tempProj.z < 1;

        if (isOnScreen) {
          const x = ((tempProj.x + 1) / 2) * rectW;
          const y = ((-tempProj.y + 1) / 2) * rectH;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
          el.style.opacity = '1';
          el.style.visibility = 'visible';
          el.style.pointerEvents = 'auto';
          el.removeAttribute('aria-hidden');
        } else {
          el.style.opacity = '0';
          el.style.visibility = 'hidden';
          el.style.pointerEvents = 'none';
          el.setAttribute('aria-hidden', 'true');
        }
      });

      const facingBack = camera.position.z < -0.25;
      if (facingBack !== lastFacingBack) {
        lastFacingBack = facingBack;
        onFacingBackRef.current?.(facingBack);
      }
    };

    const scheduleFrame = () => {
      if (pendingRender) return;
      pendingRender = true;
      rafId = window.requestAnimationFrame(renderTick);
    };

    const renderTick = (now: number) => {
      pendingRender = false;
      rafId = null;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      let stillMoving = false;

      if (transitionSpherical) {
        tempSpherical.setFromVector3(camera.position);
        const lambda = 10.5;
        const nextRadius = THREE.MathUtils.damp(
          tempSpherical.radius,
          transitionSpherical.radius,
          lambda,
          dt
        );
        const nextPhi = THREE.MathUtils.damp(
          tempSpherical.phi,
          transitionSpherical.phi,
          lambda,
          dt
        );
        const dTheta = shortestAngleDelta(tempSpherical.theta, transitionSpherical.theta);
        const nextTheta = THREE.MathUtils.damp(
          tempSpherical.theta,
          tempSpherical.theta + dTheta,
          lambda,
          dt
        );

        const done =
          Math.abs(nextRadius - transitionSpherical.radius) < 0.015 &&
          Math.abs(nextPhi - transitionSpherical.phi) < 0.008 &&
          Math.abs(shortestAngleDelta(nextTheta, transitionSpherical.theta)) < 0.008;

        if (done) {
          tempSpherical.set(
            transitionSpherical.radius,
            transitionSpherical.phi,
            transitionSpherical.theta
          );
          transitionSpherical = null;
        } else {
          tempSpherical.set(nextRadius, nextPhi, nextTheta);
          stillMoving = true;
        }

        camera.position.setFromSpherical(tempSpherical);
        controls.update();
      } else {
        const prevX = camera.position.x;
        const prevY = camera.position.y;
        const prevZ = camera.position.z;
        controls.update();
        const deltaSq =
          (camera.position.x - prevX) ** 2 +
          (camera.position.y - prevY) ** 2 +
          (camera.position.z - prevZ) ** 2;
        if (deltaSq > 1e-7) {
          stillMoving = true;
        }
      }

      renderer.render(scene, camera);
      updateProjectedMarkers();

      if (stillMoving) {
        if (isSoftwareGl) {
          // Pace software WebGL damping smoothly without starving main thread
          timeoutId = window.setTimeout(scheduleFrame, 16);
        } else {
          scheduleFrame();
        }
      }
    };

    // Cancel camera preset glide as soon as user drags or zooms manually
    const handleControlsStart = () => {
      transitionSpherical = null;
    };
    const handleControlsChange = () => {
      scheduleFrame();
    };
    controls.addEventListener('start', handleControlsStart);
    controls.addEventListener('change', handleControlsChange);

    // Expose camera button commands (smooth spherical orbit around exhibit)
    commandHandlerRef.current = (cmd: CameraCommand) => {
      const currentSpherical = new THREE.Spherical().setFromVector3(camera.position);
      const base = transitionSpherical ?? {
        radius: currentSpherical.radius,
        phi: currentSpherical.phi,
        theta: currentSpherical.theta,
      };

      if (cmd.type === 'reset') {
        const target = new THREE.Spherical().setFromVector3(exhibit.defaultCameraPos);
        transitionSpherical = {
          radius: target.radius,
          phi: target.phi,
          theta: currentSpherical.theta + shortestAngleDelta(currentSpherical.theta, target.theta),
        };
      } else if (cmd.type === 'flip') {
        const currentlyFront = Math.cos(base.theta) >= 0;
        const targetVec = currentlyFront ? exhibit.backCameraPos : exhibit.defaultCameraPos;
        const target = new THREE.Spherical().setFromVector3(targetVec);
        transitionSpherical = {
          radius: target.radius,
          phi: target.phi,
          theta: currentSpherical.theta + shortestAngleDelta(currentSpherical.theta, target.theta),
        };
      } else if (cmd.type === 'rotateLeft' || cmd.type === 'rotateRight') {
        const step = cmd.type === 'rotateLeft' ? Math.PI / 4 : -Math.PI / 4;
        transitionSpherical = {
          radius: base.radius,
          phi: base.phi,
          theta: base.theta + step,
        };
      } else if (cmd.type === 'zoomIn' || cmd.type === 'zoomOut') {
        const factor = cmd.type === 'zoomIn' ? 0.78 : 1.26;
        transitionSpherical = {
          radius: THREE.MathUtils.clamp(base.radius * factor, exhibit.minDistance, exhibit.maxDistance),
          phi: base.phi,
          theta: base.theta,
        };
      }
      lastTime = performance.now();
      scheduleFrame();
    };

    // Direct 3D Raycasting for hover highlight & unified touch/mouse tap-vs-drag disambiguation
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const activePointerIds = new Set<number>();
    let tapCandidate: {
      pointerId: number;
      x: number;
      y: number;
      pinClueId: string | null;
      wasMultiTouch: boolean;
    } | null = null;
    let activeHoverClue: string | null = null;

    const applyLensVisuals = () => {
      const mode = lensModeRef.current;
      const activeIds = new Set(cluesRef.current.map((c) => c.id));

      if (mode === 'metallurgy') {
        scene.background = new THREE.Color(0x090b14);
        hemiLight.color.setHex(0xcbd5e1);
        hemiLight.groundColor.setHex(0x111827);
        hemiLight.intensity = 0.72;
        keyLight.color.setHex(0xdbeafe);
        keyLight.intensity = 1.35;
        fillLight.color.setHex(0x94a3b8);
        fillLight.intensity = 0.85;
        rimLight.color.setHex(0xf43f5e);
        rimLight.intensity = 1.4;
      } else if (mode === 'caliper') {
        scene.background = new THREE.Color(0x061121);
        hemiLight.color.setHex(0xe0f2fe);
        hemiLight.groundColor.setHex(0x0c192c);
        hemiLight.intensity = 0.82;
        keyLight.color.setHex(0xf0f9ff);
        keyLight.intensity = 1.45;
        fillLight.color.setHex(0x38bdf8);
        fillLight.intensity = 1.05;
        rimLight.color.setHex(0x0284c7);
        rimLight.intensity = 1.15;
      } else {
        scene.background = new THREE.Color(0x060b14);
        hemiLight.color.setHex(0xf1f5f9);
        hemiLight.groundColor.setHex(0x0f172a);
        hemiLight.intensity = 0.85;
        keyLight.color.setHex(0xfffbeb);
        keyLight.intensity = 1.55;
        fillLight.color.setHex(0x7dd3fc);
        fillLight.intensity = 0.75;
        rimLight.color.setHex(0xf59e0b);
        rimLight.intensity = 0.65;
      }

      exhibit.hitTargets.forEach((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mat = obj.material;
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        if (obj.userData.isOverlayHit) return;
        const cid = typeof obj.userData.clueId === 'string' ? obj.userData.clueId : null;
        const isHovered = cid !== null && cid === activeHoverClue;
        const isActiveLensTarget = cid !== null && activeIds.has(cid);

        if (isHovered) {
          mat.emissive.setHex(mode === 'caliper' ? 0x0284c7 : mode === 'metallurgy' ? 0xe11d48 : 0x6b3d00);
          mat.emissiveIntensity = 0.48;
        } else if (mode === 'metallurgy' && isActiveLensTarget) {
          mat.emissive.setHex(0x9f1239);
          mat.emissiveIntensity = 0.36;
        } else if (mode === 'caliper' && isActiveLensTarget) {
          mat.emissive.setHex(0x0369a1);
          mat.emissiveIntensity = 0.32;
        } else {
          mat.emissive.setHex(0x000000);
          mat.emissiveIntensity = 0;
        }
      });
    };

    lensRefreshRef.current = () => {
      applyLensVisuals();
      scheduleFrame();
      window.requestAnimationFrame(() => {
        updateProjectedMarkers();
      });
    };

    const applyHoverHighlight = (clueId: string | null) => {
      if (clueId === activeHoverClue) return;
      activeHoverClue = clueId;
      setHoveredClueId(clueId);
      stageEl.style.cursor = clueId ? 'pointer' : 'grab';

      exhibit.hitTargets.forEach((obj) => {
        if (!(obj instanceof THREE.Mesh)) return;
        const mat = obj.material;
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        const isMatch = obj.userData.clueId === clueId;
        if (obj.userData.isOverlayHit) {
          mat.opacity = isMatch ? 0.16 : 0;
          mat.emissiveIntensity = isMatch ? 0.55 : 0;
        }
      });
      applyLensVisuals();
      scheduleFrame();
    };

    const raycastClueAt = (clientX: number, clientY: number): string | null => {
      if (exhibit.hitTargets.length === 0) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(exhibit.hitTargets, false);
      if (hits.length === 0) return null;
      // Only trigger hits whose clueId belongs to the currently active clues/lens
      for (const hit of hits) {
        const hitClueId = hit.object.userData.clueId;
        if (typeof hitClueId === 'string' && cluesRef.current.some((c) => c.id === hitClueId)) {
          return hitClueId;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointerIds.add(e.pointerId);
      if (activePointerIds.size > 1) {
        if (tapCandidate) tapCandidate.wasMultiTouch = true;
        return;
      }
      const targetEl = e.target instanceof HTMLElement ? e.target : null;
      const pinEl = targetEl?.closest<HTMLElement>('[data-clue-pin-id]');
      tapCandidate = {
        pointerId: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        pinClueId: pinEl?.dataset.cluePinId ?? null,
        wasMultiTouch: false,
      };
      if (e.pointerType === 'mouse') {
        stageEl.style.cursor = 'grabbing';
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      // Never run desktop hover raycasting during touch interactions
      if (e.pointerType !== 'mouse') return;
      if (e.buttons !== 0) {
        stageEl.style.cursor = 'grabbing';
        return;
      }
      const clueId = raycastClueAt(e.clientX, e.clientY);
      applyHoverHighlight(clueId);
    };

    const onPointerUp = (e: PointerEvent) => {
      activePointerIds.delete(e.pointerId);
      if (!tapCandidate || tapCandidate.pointerId !== e.pointerId) return;

      const { x, y, pinClueId, wasMultiTouch } = tapCandidate;
      tapCandidate = null;
      if (e.pointerType === 'mouse') {
        stageEl.style.cursor = activeHoverClue ? 'pointer' : 'grab';
      }
      if (wasMultiTouch) return;

      const tapThreshold = e.pointerType === 'touch' ? 12 : 7;
      if (Math.hypot(e.clientX - x, e.clientY - y) > tapThreshold) return;

      const resolvedClueId = pinClueId ?? raycastClueAt(e.clientX, e.clientY);
      if (resolvedClueId) {
        const clue = cluesRef.current.find((c) => c.id === resolvedClueId);
        if (clue) {
          onSelectClueRef.current(clue);
        }
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      activePointerIds.delete(e.pointerId);
      if (tapCandidate?.pointerId === e.pointerId) {
        tapCandidate = null;
      }
    };

    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') {
        applyHoverHighlight(null);
      }
    };

    // Prevent parent scrollable modal from stealing 1-finger orbit or 2-finger pinch on touch devices
    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) {
        e.preventDefault();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };

    stageEl.addEventListener('pointerdown', onPointerDown);
    stageEl.addEventListener('pointermove', onPointerMove);
    stageEl.addEventListener('pointerup', onPointerUp);
    stageEl.addEventListener('pointercancel', onPointerCancel);
    stageEl.addEventListener('pointerleave', onPointerLeave);
    stageEl.addEventListener('touchmove', onTouchMove, { passive: false });
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.floor(entry.contentRect.width), 240);
      const nextH = Math.max(Math.floor(entry.contentRect.height), 220);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
      scheduleFrame();
    });
    resizeObserver.observe(stageEl);

    // Apply initial lens lighting + render + second rAF pass after anchor marker buttons mount so pins project immediately
    applyLensVisuals();
    scheduleFrame();
    const mountProjectionRaf = window.requestAnimationFrame(() => {
      updateProjectedMarkers();
    });

    return () => {
      commandHandlerRef.current = null;
      lensRefreshRef.current = null;
      window.cancelAnimationFrame(mountProjectionRaf);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlsStart);
      controls.removeEventListener('change', handleControlsChange);
      controls.dispose();
      stageEl.removeEventListener('pointerdown', onPointerDown);
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerup', onPointerUp);
      stageEl.removeEventListener('pointercancel', onPointerCancel);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('touchmove', onTouchMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      exhibit.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === canvasMount) {
        canvasMount.removeChild(renderer.domElement);
      }
    };
  }, [modelId]);

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full select-none overflow-hidden bg-[#060B14] touch-none overscroll-none"
      style={{ cursor: 'grab' }}
    >
      {/* Dedicated empty mount node exclusively managed by Three.js WebGLRenderer */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 h-full w-full touch-none overscroll-none"
      />

      {contextLost && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#060B14] px-6 text-center">
          <p className="font-display text-sm font-bold text-amber-300">
            3D WebGL context unavailable
          </p>
          <p className="mt-1 max-w-xs text-xs text-slate-400">
            Re-select this evidence item or reload the tab to restore the 3D Evidence Inspector.
          </p>
        </div>
      )}

      {/* Subtle Diagnostic Lens HUD Overlays when mounted inside the Physical Hardware Bench */}
      {lensMode === 'caliper' && (
        <div className="pointer-events-none absolute inset-0 z-[5]">
          <svg className="h-full w-full opacity-25" aria-hidden="true">
            <defs>
              <pattern id="caliper-3d-grid" width="28" height="28" patternUnits="userSpaceOnUse">
                <path d="M 28 0 L 0 0 0 28" fill="none" stroke="#38BDF8" strokeWidth="0.75" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#caliper-3d-grid)" />
          </svg>
          <div className="absolute left-2.5 top-2.5 rounded border border-sky-400/45 bg-[#061121]/85 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-sky-300 tabular-nums">
            CALIPER &amp; SPEC{caliperHudText ? ` · ${caliperHudText}` : ''}
          </div>
        </div>
      )}

      {lensMode === 'metallurgy' && (
        <div className="pointer-events-none absolute left-2.5 top-2.5 z-[5] rounded border border-rose-400/45 bg-[#090B14]/85 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-rose-300">
          SHEAR &amp; METALLURGY · STRESS ANALYSIS
        </div>
      )}

      {/* Subtle 3D-to-2D visibility-culled surface markers (positions updated via refs, zero per-frame React re-renders) */}
      <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
        {anchorEntries.map(({ key: anchorKey, clueId }, idx) => {
          const clue = clues.find((c) => c.id === clueId);
          if (!clue) return null;
          const isFound = foundClueIds.includes(clue.id);
          const isHovered = hoveredClueId === clue.id;
          const isActive = activeClueId === clue.id;
          const showTagLabel = Boolean(lensMode) || isFound || isHovered || isActive;

          return (
            <button
              key={anchorKey}
              ref={(el) => {
                markerElMapRef.current[anchorKey] = el;
              }}
              type="button"
              data-clue-pin-id={clue.id}
              data-spotlight-id={idx === 0 ? 'inspect3d-clue-pin' : undefined}
              onClick={(e) => {
                // Pointer taps are resolved in stageEl's unified pointerup (drag-vs-tap);
                // allow keyboard activation (detail === 0) directly.
                if (e.detail === 0) {
                  e.stopPropagation();
                  onSelectClue(clue);
                }
              }}
              style={{
                opacity: 0,
                visibility: 'hidden',
                pointerEvents: 'none',
              }}
              aria-label={`Inspect clue: ${clue.label}`}
              className="absolute left-0 top-0 group flex items-center justify-center p-2 touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-full"
            >
              <span
                className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 transition-transform ${
                  isFound
                    ? 'border-emerald-300 bg-emerald-600/90 shadow-[0_0_12px_rgba(16,185,129,0.75)]'
                    : isHovered || isActive
                      ? 'scale-115 border-amber-200 bg-amber-500 shadow-[0_0_18px_rgba(245,158,11,0.95)]'
                      : 'border-amber-300 bg-slate-950/90 shadow-[0_0_12px_rgba(245,158,11,0.65)] group-hover:scale-115'
                }`}
              >
                {!isFound && <span className="h-2 w-2 rounded-full bg-amber-300" />}
                {isFound && <span className="h-2 w-2 rounded-full bg-white" />}
              </span>

              {showTagLabel && (
                <span
                  className={`pointer-events-none absolute left-full ml-1 whitespace-nowrap rounded border px-2 py-0.5 font-mono text-[10px] font-bold shadow-md ${
                    isFound
                      ? 'border-emerald-400/70 bg-[#061812] text-emerald-200'
                      : 'border-amber-400/75 bg-[#0A101E] text-amber-200'
                  }`}
                >
                  {isFound || lensMode ? clue.shortBadge : 'Inspect'}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
