import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../lib/motion';
import { getClampedDpr, observeElementVisibility } from '../../lib/webgl';
import {
  CHAIR_SLOTS,
  FLOOR_GRID_X,
  FLOOR_GRID_Z,
  FitOutFallbackSurface,
  HALF_D,
  HALF_L,
  ROOM_DEPTH,
  ROOM_HEIGHT,
  ROOM_LENGTH,
  TABLE_DEPTH,
  TABLE_LENGTH,
  TABLE_TOP_Y,
} from './FitOutFallbackSurface';

export interface FitOut3DRoomCanvasProps {
  stage: 0 | 1 | 2 | 3;
  className?: string;
}

const PALETTE = {
  void: 0x07080a,
  plate: 0x0e1014,
  steel: 0x161920,
  wall: 0x1b2029,
  walnut: 0x6b452c,
  walnutDark: 0x3b2517,
  chairFabric: 0x242934,
  chairMetal: 0x3b4252,
  glassTint: 0xbfd0e3,
  bone: 0xf4f0e8,
  slate: 0x9ca1ac,
  signal: 0xff5c1a,
  telemetry: 0xc8ff3d,
  luminaireWarm: 0xffd5a1,
} as const;

/**
 * Interactive raw Three.js 3D procedural architectural meeting room (6.4m x 4.8m x 3.1m).
 * Supports damped pointer/touch orbit drag, idle turntable rotation (paused under reduced motion
 * with on-demand rendering), per-frame stage interpolation across stages 0-3, offscreen pause, and full GPU disposal.
 */
export default function FitOut3DRoomCanvas({
  stage,
  className = '',
}: FitOut3DRoomCanvasProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<0 | 1 | 2 | 3>(stage);
  const resetViewRef = useRef<(() => void) | null>(null);
  const renderOnDemandRef = useRef<(() => void) | null>(null);

  const [fallbackMode, setFallbackMode] = useState(false);
  const [webglReady, setWebglReady] = useState(false);

  stageRef.current = stage;

  useEffect(() => {
    if (prefersReducedMotion()) {
      renderOnDemandRef.current?.();
    }
  }, [stage]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackMode(true);
      return;
    }

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];

    const trackGeo = <T extends THREE.BufferGeometry>(geo: T): T => {
      geometriesToDispose.push(geo);
      return geo;
    };
    const trackMat = <T extends THREE.Material>(mat: T): T => {
      materialsToDispose.push(mat);
      return mat;
    };

    let isDisposed = false;
    let isContextLost = false;
    let isVisible = true;
    let rafId: number | null = null;

    const initialW = host.clientWidth || 640;
    const initialH = host.clientHeight || 360;
    const clampedDpr = getClampedDpr(2);

    renderer.setPixelRatio(clampedDpr);
    renderer.setSize(initialW, initialH, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(PALETTE.void, 0);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.touchAction = 'none';
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      38,
      initialW / Math.max(1, initialH),
      0.1,
      60
    );

    const lookTarget = new THREE.Vector3(0, 0.95, 0);
    const INITIAL_AZIMUTH = 0.68;
    const INITIAL_POLAR = 1.04;
    const ORBIT_RADIUS = 9.6;

    let targetAzimuth = INITIAL_AZIMUTH;
    let currentAzimuth = INITIAL_AZIMUTH;
    let targetPolar = INITIAL_POLAR;
    let currentPolar = INITIAL_POLAR;
    let velAzimuth = 0;
    let velPolar = 0;

    let isDragging = false;
    let activePointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;

    const syncCamera = () => {
      const sinP = Math.sin(currentPolar);
      camera.position.set(
        lookTarget.x + ORBIT_RADIUS * sinP * Math.sin(currentAzimuth),
        lookTarget.y + ORBIT_RADIUS * Math.cos(currentPolar),
        lookTarget.z + ORBIT_RADIUS * sinP * Math.cos(currentAzimuth)
      );
      camera.lookAt(lookTarget);
    };

    resetViewRef.current = () => {
      targetAzimuth = INITIAL_AZIMUTH;
      targetPolar = INITIAL_POLAR;
      velAzimuth = 0;
      velPolar = 0;
    };

    // Lighting rig: hemisphere fill + warm key + cool rim + recessed luminaire point light
    const hemiLight = new THREE.HemisphereLight(0xebefff, 0x12141a, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdfb8, 1.35);
    keyLight.position.set(5.5, 8.5, 5.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x88b4ff, 0.65);
    rimLight.position.set(-6.0, 4.8, -5.5);
    scene.add(rimLight);

    const luminaireLight = new THREE.PointLight(0xffcb92, 0, 9.0, 1.4);
    luminaireLight.position.set(0, 2.48, 0);
    scene.add(luminaireLight);

    const roomRoot = new THREE.Group();
    scene.add(roomRoot);

    // 1. Floor slab & architectural 0.8m bay grid (opaque pass)
    const floorMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x10131a,
        roughness: 0.86,
        metalness: 0.08,
      })
    );
    const floorGeo = trackGeo(new THREE.BoxGeometry(ROOM_LENGTH, 0.08, ROOM_DEPTH));
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(0, -0.04, 0);
    roomRoot.add(floorMesh);

    const gridPositions: number[] = [];
    for (const gx of FLOOR_GRID_X) {
      gridPositions.push(gx, 0.004, -HALF_D, gx, 0.004, HALF_D);
    }
    for (const gz of FLOOR_GRID_Z) {
      gridPositions.push(-HALF_L, 0.004, gz, HALF_L, 0.004, gz);
    }
    const floorGridGeo = trackGeo(new THREE.BufferGeometry());
    floorGridGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(gridPositions, 3)
    );
    const floorGridMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.bone,
        transparent: true,
        opacity: 0.14,
      })
    );
    roomRoot.add(new THREE.LineSegments(floorGridGeo, floorGridMat));

    // Architectural dimension guide lines around perimeter
    const dimPositions: number[] = [
      // 6.4m south length
      -HALF_L, 0.01, HALF_D + 0.42, HALF_L, 0.01, HALF_D + 0.42,
      -HALF_L, 0.01, HALF_D + 0.28, -HALF_L, 0.01, HALF_D + 0.56,
      HALF_L, 0.01, HALF_D + 0.28, HALF_L, 0.01, HALF_D + 0.56,
      // 4.8m east depth
      HALF_L + 0.42, 0.01, -HALF_D, HALF_L + 0.42, 0.01, HALF_D,
      HALF_L + 0.28, 0.01, -HALF_D, HALF_L + 0.56, 0.01, -HALF_D,
      HALF_L + 0.28, 0.01, HALF_D, HALF_L + 0.56, 0.01, HALF_D,
      // 3.1m height datum
      -HALF_L - 0.36, 0, -HALF_D, -HALF_L - 0.36, ROOM_HEIGHT, -HALF_D,
      -HALF_L - 0.48, 0, -HALF_D, -HALF_L - 0.24, 0, -HALF_D,
      -HALF_L - 0.48, ROOM_HEIGHT, -HALF_D, -HALF_L - 0.24, ROOM_HEIGHT, -HALF_D,
    ];
    const dimGeo = trackGeo(new THREE.BufferGeometry());
    dimGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(dimPositions, 3)
    );
    const dimMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.slate,
        transparent: true,
        opacity: 0.45,
      })
    );
    roomRoot.add(new THREE.LineSegments(dimGeo, dimMat));

    // 2. Stage 0 footprint & bounding box
    const footprintMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.signal,
        transparent: true,
        opacity: 0.9,
      })
    );
    const footprintPositions: number[] = [
      // Room floor loop
      -HALF_L, 0.014, -HALF_D, HALF_L, 0.014, -HALF_D,
      HALF_L, 0.014, -HALF_D, HALF_L, 0.014, HALF_D,
      HALF_L, 0.014, HALF_D, -HALF_L, 0.014, HALF_D,
      -HALF_L, 0.014, HALF_D, -HALF_L, 0.014, -HALF_D,
      // Table footprint loop
      -TABLE_LENGTH / 2, 0.018, -TABLE_DEPTH / 2, TABLE_LENGTH / 2, 0.018, -TABLE_DEPTH / 2,
      TABLE_LENGTH / 2, 0.018, -TABLE_DEPTH / 2, TABLE_LENGTH / 2, 0.018, TABLE_DEPTH / 2,
      TABLE_LENGTH / 2, 0.018, TABLE_DEPTH / 2, -TABLE_LENGTH / 2, 0.018, TABLE_DEPTH / 2,
      -TABLE_LENGTH / 2, 0.018, TABLE_DEPTH / 2, -TABLE_LENGTH / 2, 0.018, -TABLE_DEPTH / 2,
    ];
    const footprintGeo = trackGeo(new THREE.BufferGeometry());
    footprintGeo.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(footprintPositions, 3)
    );
    roomRoot.add(new THREE.LineSegments(footprintGeo, footprintMat));

    const envTempBox = new THREE.BoxGeometry(ROOM_LENGTH, ROOM_HEIGHT, ROOM_DEPTH);
    const envBoxGeo = trackGeo(new THREE.EdgesGeometry(envTempBox));
    envTempBox.dispose();
    const envBoxMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.signal,
        transparent: true,
        opacity: 0.35,
      })
    );
    const envBoxLines = new THREE.LineSegments(envBoxGeo, envBoxMat);
    envBoxLines.position.set(0, ROOM_HEIGHT / 2, 0);
    roomRoot.add(envBoxLines);

    // 3. Extrudable architectural assemblies (scale.y 0.05 -> 1.0)
    const extrudeGroup = new THREE.Group();
    roomRoot.add(extrudeGroup);

    const solidMaterials: THREE.MeshStandardMaterial[] = [];
    const registerSolid = (
      geo: THREE.BufferGeometry,
      mat: THREE.MeshStandardMaterial,
      pos: [number, number, number],
      edgeGroup?: THREE.Group
    ): THREE.Mesh => {
      if (!solidMaterials.includes(mat)) {
        solidMaterials.push(mat);
      }
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(pos[0], pos[1], pos[2]);
      (edgeGroup ?? extrudeGroup).add(mesh);
      return mesh;
    };

    const wireframeMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.signal,
        transparent: true,
        opacity: 0.8,
      })
    );
    const secondaryWireMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.bone,
        transparent: true,
        opacity: 0.65,
      })
    );

    const addCadEdges = (
      sourceGeo: THREE.BufferGeometry,
      pos: [number, number, number],
      mat: THREE.LineBasicMaterial = wireframeMat,
      rotY = 0
    ) => {
      const edges = trackGeo(new THREE.EdgesGeometry(sourceGeo));
      const lines = new THREE.LineSegments(edges, mat);
      lines.position.set(pos[0], pos[1], pos[2]);
      lines.rotation.y = rotY;
      extrudeGroup.add(lines);
    };

    // North structural wall + acoustic walnut timber slats
    const wallMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.wall,
        roughness: 0.85,
        metalness: 0.06,
        transparent: true,
        opacity: 0,
      })
    );
    const northWallGeo = trackGeo(new THREE.BoxGeometry(ROOM_LENGTH, ROOM_HEIGHT, 0.14));
    registerSolid(northWallGeo, wallMat, [0, ROOM_HEIGHT / 2, -HALF_D - 0.07]);
    addCadEdges(northWallGeo, [0, ROOM_HEIGHT / 2, -HALF_D - 0.07]);

    const slatMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.walnut,
        roughness: 0.65,
        metalness: 0.08,
        transparent: true,
        opacity: 0,
      })
    );
    solidMaterials.push(slatMat);
    const slatCount = 24;
    const slatGeo = trackGeo(new THREE.BoxGeometry(0.06, ROOM_HEIGHT - 0.12, 0.045));
    const slatInstanced = new THREE.InstancedMesh(slatGeo, slatMat, slatCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < slatCount; i += 1) {
      const sx = -HALF_L + 0.24 + (i * (ROOM_LENGTH - 0.48)) / (slatCount - 1);
      dummy.position.set(sx, ROOM_HEIGHT / 2, -HALF_D + 0.024);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      slatInstanced.setMatrixAt(i, dummy.matrix);
    }
    slatInstanced.instanceMatrix.needsUpdate = true;
    extrudeGroup.add(slatInstanced);

    // West structural drywall
    const westWallGeo = trackGeo(new THREE.BoxGeometry(0.14, ROOM_HEIGHT, ROOM_DEPTH));
    registerSolid(westWallGeo, wallMat, [-HALF_L - 0.07, ROOM_HEIGHT / 2, 0]);
    addCadEdges(westWallGeo, [-HALF_L - 0.07, ROOM_HEIGHT / 2, 0]);

    // South frosted translucent acoustic glass partition
    const glassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.glassTint,
        roughness: 0.22,
        metalness: 0.12,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const glassGeo = trackGeo(
      new THREE.BoxGeometry(ROOM_LENGTH - 0.04, ROOM_HEIGHT - 0.08, 0.03)
    );
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.set(0, ROOM_HEIGHT / 2, HALF_D);
    extrudeGroup.add(glassMesh);
    addCadEdges(glassGeo, [0, ROOM_HEIGHT / 2, HALF_D], secondaryWireMat);

    // Glass partition anodized rail channels
    const metalMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.chairMetal,
        roughness: 0.4,
        metalness: 0.65,
        transparent: true,
        opacity: 0,
      })
    );
    const railGeo = trackGeo(new THREE.BoxGeometry(ROOM_LENGTH, 0.05, 0.06));
    registerSolid(railGeo, metalMat, [0, 0.025, HALF_D]);
    registerSolid(railGeo, metalMat, [0, ROOM_HEIGHT - 0.025, HALF_D]);

    // Executive walnut conference table + twin pedestal legs
    const walnutTopMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.walnut,
        roughness: 0.56,
        metalness: 0.08,
        transparent: true,
        opacity: 0,
      })
    );
    const tableTopGeo = trackGeo(new THREE.BoxGeometry(TABLE_LENGTH, 0.06, TABLE_DEPTH));
    registerSolid(tableTopGeo, walnutTopMat, [0, TABLE_TOP_Y - 0.03, 0]);
    addCadEdges(tableTopGeo, [0, TABLE_TOP_Y - 0.03, 0]);

    const inlayMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x151820,
        roughness: 0.5,
        metalness: 0.45,
        transparent: true,
        opacity: 0,
      })
    );
    const inlayGeo = trackGeo(new THREE.BoxGeometry(1.45, 0.012, 0.18));
    registerSolid(inlayGeo, inlayMat, [0, TABLE_TOP_Y + 0.004, 0]);

    const legGeo = trackGeo(new THREE.BoxGeometry(0.18, TABLE_TOP_Y - 0.06, 0.72));
    registerSolid(legGeo, metalMat, [-1.05, (TABLE_TOP_Y - 0.06) / 2, 0]);
    registerSolid(legGeo, metalMat, [1.05, (TABLE_TOP_Y - 0.06) / 2, 0]);
    addCadEdges(legGeo, [-1.05, (TABLE_TOP_Y - 0.06) / 2, 0], secondaryWireMat);
    addCadEdges(legGeo, [1.05, (TABLE_TOP_Y - 0.06) / 2, 0], secondaryWireMat);

    // 8 Ergonomic chairs sharing geometries & materials
    const chairFabricMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.chairFabric,
        roughness: 0.78,
        metalness: 0.08,
        transparent: true,
        opacity: 0,
      })
    );
    solidMaterials.push(chairFabricMat);

    const seatGeo = trackGeo(new THREE.BoxGeometry(0.48, 0.07, 0.46));
    const backGeo = trackGeo(new THREE.BoxGeometry(0.46, 0.46, 0.07));
    const stemGeo = trackGeo(new THREE.CylinderGeometry(0.03, 0.035, 0.36, 10));
    const baseGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 12));
    const armGeo = trackGeo(new THREE.BoxGeometry(0.05, 0.16, 0.32));

    const seatEdgeGeo = trackGeo(new THREE.EdgesGeometry(seatGeo));
    const backEdgeGeo = trackGeo(new THREE.EdgesGeometry(backGeo));

    for (const slot of CHAIR_SLOTS) {
      const chair = new THREE.Group();
      chair.position.set(slot.x, 0, slot.z);
      chair.rotation.y = slot.yaw;

      const base = new THREE.Mesh(baseGeo, metalMat);
      base.position.set(0, 0.015, 0);
      chair.add(base);

      const stem = new THREE.Mesh(stemGeo, metalMat);
      stem.position.set(0, 0.21, 0);
      chair.add(stem);

      const seat = new THREE.Mesh(seatGeo, chairFabricMat);
      seat.position.set(0, 0.44, 0);
      chair.add(seat);

      const back = new THREE.Mesh(backGeo, chairFabricMat);
      back.position.set(0, 0.7, -0.2);
      back.rotation.x = -0.1;
      chair.add(back);

      const armLeft = new THREE.Mesh(armGeo, metalMat);
      armLeft.position.set(-0.24, 0.54, 0);
      chair.add(armLeft);

      const armRight = new THREE.Mesh(armGeo, metalMat);
      armRight.position.set(0.24, 0.54, 0);
      chair.add(armRight);

      const seatLines = new THREE.LineSegments(seatEdgeGeo, secondaryWireMat);
      seatLines.position.copy(seat.position);
      chair.add(seatLines);

      const backLines = new THREE.LineSegments(backEdgeGeo, secondaryWireMat);
      backLines.position.copy(back.position);
      backLines.rotation.copy(back.rotation);
      chair.add(backLines);

      extrudeGroup.add(chair);
    }

    // Suspended linear ceiling luminaire (2.8m)
    const lumBodyGeo = trackGeo(new THREE.BoxGeometry(2.8, 0.06, 0.15));
    registerSolid(lumBodyGeo, metalMat, [0, 2.68, 0]);
    addCadEdges(lumBodyGeo, [0, 2.68, 0]);

    const lumRodGeo = trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 8));
    registerSolid(lumRodGeo, metalMat, [-1.1, 2.9, 0]);
    registerSolid(lumRodGeo, metalMat, [1.1, 2.9, 0]);

    const lumDiffuserMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: PALETTE.luminaireWarm,
        emissive: new THREE.Color(PALETTE.luminaireWarm),
        emissiveIntensity: 0,
        roughness: 0.3,
        transparent: true,
        opacity: 0,
      })
    );
    solidMaterials.push(lumDiffuserMat);
    const lumDiffuserGeo = trackGeo(new THREE.BoxGeometry(2.74, 0.018, 0.11));
    const lumDiffuser = new THREE.Mesh(lumDiffuserGeo, lumDiffuserMat);
    lumDiffuser.position.set(0, 2.642, 0);
    extrudeGroup.add(lumDiffuser);

    // Structural anchor nodes illuminated during Stage 1 (AI Spec JSON)
    const anchorMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: PALETTE.signal,
        transparent: true,
        opacity: 0,
      })
    );
    const anchorCoords: Array<[number, number, number]> = [
      [-HALF_L, 0.05, -HALF_D],
      [HALF_L, 0.05, -HALF_D],
      [-HALF_L, ROOM_HEIGHT, -HALF_D],
      [HALF_L, ROOM_HEIGHT, -HALF_D],
      [-HALF_L, ROOM_HEIGHT, HALF_D],
      [HALF_L, ROOM_HEIGHT, HALF_D],
      [-TABLE_LENGTH / 2, TABLE_TOP_Y, -TABLE_DEPTH / 2],
      [TABLE_LENGTH / 2, TABLE_TOP_Y, TABLE_DEPTH / 2],
    ];
    const anchorGeo = trackGeo(new THREE.OctahedronGeometry(0.065, 0));
    const anchorInstanced = new THREE.InstancedMesh(
      anchorGeo,
      anchorMat,
      anchorCoords.length
    );
    anchorCoords.forEach(([ax, ay, az], idx) => {
      dummy.position.set(ax, ay, az);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      anchorInstanced.setMatrixAt(idx, dummy.matrix);
    });
    anchorInstanced.instanceMatrix.needsUpdate = true;
    extrudeGroup.add(anchorInstanced);

    // 4. Stage 3 Tolerance Verification Cages (Telemetry Lime)
    const toleranceMat = trackMat(
      new THREE.LineBasicMaterial({
        color: PALETTE.telemetry,
        transparent: true,
        opacity: 0,
      })
    );
    const toleranceGroup = new THREE.Group();
    roomRoot.add(toleranceGroup);

    const addToleranceCage = (
      w: number,
      h: number,
      d: number,
      pos: [number, number, number]
    ) => {
      const tempBox = new THREE.BoxGeometry(w, h, d);
      const cageGeo = trackGeo(new THREE.EdgesGeometry(tempBox));
      tempBox.dispose();
      const cage = new THREE.LineSegments(cageGeo, toleranceMat);
      cage.position.set(pos[0], pos[1], pos[2]);
      toleranceGroup.add(cage);
    };

    // Room envelope cage, table tolerance cage, seating clearance cage, glass alignment cage
    addToleranceCage(ROOM_LENGTH + 0.08, ROOM_HEIGHT + 0.08, ROOM_DEPTH + 0.08, [
      0,
      ROOM_HEIGHT / 2,
      0,
    ]);
    addToleranceCage(TABLE_LENGTH + 0.14, TABLE_TOP_Y + 0.1, TABLE_DEPTH + 0.14, [
      0,
      (TABLE_TOP_Y + 0.1) / 2,
      0,
    ]);
    addToleranceCage(4.72, 1.0, 2.7, [0, 0.5, 0]);
    addToleranceCage(ROOM_LENGTH, ROOM_HEIGHT - 0.04, 0.12, [
      0,
      ROOM_HEIGHT / 2,
      HALF_D,
    ]);

    // Smooth per-frame stage interpolation state
    let curExtrudeY = stageRef.current === 0 ? 0.05 : 1.0;
    let curSolidOpacity = stageRef.current >= 2 ? 1.0 : 0.0;
    let curGlassOpacity = stageRef.current >= 2 ? 0.24 : 0.0;
    let curWireOpacity =
      stageRef.current === 0
        ? 0.04
        : stageRef.current === 1
          ? 0.92
          : 0.24;
    let curWireWarmMix = stageRef.current === 1 ? 0 : 1; // 0 = vermilion, 1 = bone
    let curToleranceOpacity = stageRef.current === 3 ? 0.85 : 0;
    let curAnchorOpacity = stageRef.current === 1 ? 0.92 : 0;
    let curFootprintOpacity = stageRef.current === 0 ? 0.9 : 0.15;

    const signalColor = new THREE.Color(PALETTE.signal);
    const boneColor = new THREE.Color(PALETTE.bone);
    const blendedWireColor = new THREE.Color();

    const applyStageState = (dt: number, elapsed: number) => {
      const targetStage = stageRef.current;
      const reduced = prefersReducedMotion();
      const alpha = reduced ? 1 : 1 - Math.exp(-dt * 6.5);

      const tExtrude = targetStage === 0 ? 0.05 : 1.0;
      const tSolid = targetStage >= 2 ? 1.0 : 0.0;
      const tGlass = targetStage >= 2 ? 0.24 : 0.0;
      const tWire =
        targetStage === 0 ? 0.04 : targetStage === 1 ? 0.92 : 0.22;
      const tWireMix = targetStage === 1 ? 0 : 1;
      const tTol = targetStage === 3 ? 1.0 : 0.0;
      const tAnchor = targetStage === 1 ? 0.95 : 0.0;
      const tFootprint = targetStage === 0 ? 0.92 : 0.16;

      curExtrudeY += (tExtrude - curExtrudeY) * alpha;
      curSolidOpacity += (tSolid - curSolidOpacity) * alpha;
      curGlassOpacity += (tGlass - curGlassOpacity) * alpha;
      curWireOpacity += (tWire - curWireOpacity) * alpha;
      curWireWarmMix += (tWireMix - curWireWarmMix) * alpha;
      curToleranceOpacity += (tTol - curToleranceOpacity) * alpha;
      curAnchorOpacity += (tAnchor - curAnchorOpacity) * alpha;
      curFootprintOpacity += (tFootprint - curFootprintOpacity) * alpha;

      extrudeGroup.scale.y = curExtrudeY;

      const nextSolidTransparent = curSolidOpacity < 0.995;
      for (const mat of solidMaterials) {
        mat.opacity = curSolidOpacity;
        mat.visible = curSolidOpacity > 0.015;
        if (mat.transparent !== nextSolidTransparent) {
          mat.transparent = nextSolidTransparent;
          mat.needsUpdate = true;
        }
      }

      glassMat.opacity = curGlassOpacity;
      glassMat.visible = curGlassOpacity > 0.01;

      blendedWireColor.lerpColors(signalColor, boneColor, curWireWarmMix);
      wireframeMat.color.copy(blendedWireColor);
      wireframeMat.opacity = curWireOpacity;
      secondaryWireMat.opacity = curWireOpacity * 0.72;

      anchorMat.opacity = curAnchorOpacity;
      anchorInstanced.visible = curAnchorOpacity > 0.02;

      const stage0Pulse =
        targetStage === 0 && !reduced
          ? 0.7 + 0.3 * Math.sin(elapsed * 3.1)
          : 1;
      footprintMat.opacity = curFootprintOpacity * stage0Pulse;
      envBoxMat.opacity =
        targetStage === 0 ? 0.32 * stage0Pulse : 0.08 * curWireOpacity;

      const tolPulse = reduced ? 0.88 : 0.62 + 0.34 * Math.sin(elapsed * 2.8);
      toleranceMat.opacity = curToleranceOpacity * tolPulse;
      toleranceGroup.visible = curToleranceOpacity > 0.015;

      lumDiffuserMat.emissiveIntensity = curSolidOpacity * 1.45;
      luminaireLight.intensity = curSolidOpacity * 2.2;
      keyLight.intensity = 0.55 + curSolidOpacity * 0.95;
    };

    const renderOnDemand = () => {
      if (isDisposed || isContextLost || !renderer) return;
      if (prefersReducedMotion()) {
        currentAzimuth = targetAzimuth;
        currentPolar = targetPolar;
        velAzimuth = 0;
        velPolar = 0;
      }
      syncCamera();
      applyStageState(0.016, 0);
      renderer.render(scene, camera);
    };

    renderOnDemandRef.current = renderOnDemand;

    resetViewRef.current = () => {
      if (isDisposed || isContextLost) return;
      targetAzimuth = INITIAL_AZIMUTH;
      targetPolar = INITIAL_POLAR;
      velAzimuth = 0;
      velPolar = 0;
      if (prefersReducedMotion()) {
        renderOnDemand();
      }
    };

    // Pointer + touch orbit handlers
    const handlePointerDown = (event: PointerEvent) => {
      if (isDisposed || isContextLost) return;
      isDragging = true;
      activePointerId = event.pointerId;
      lastX = event.clientX;
      lastY = event.clientY;
      velAzimuth = 0;
      velPolar = 0;
      try {
        canvas.setPointerCapture?.(event.pointerId);
      } catch {
        // Ignore capture errors on synthetic pointer events
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isDisposed || isContextLost || !isDragging || event.pointerId !== activePointerId) {
        return;
      }
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;

      const dAz = -dx * 0.007;
      const dPol = -dy * 0.0055;
      targetAzimuth += dAz;
      targetPolar = Math.max(0.38, Math.min(1.32, targetPolar + dPol));

      if (prefersReducedMotion()) {
        velAzimuth = 0;
        velPolar = 0;
        renderOnDemand();
      } else {
        velAzimuth = dAz * 26;
        velPolar = dPol * 26;
      }
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (event.pointerId !== activePointerId) return;
      isDragging = false;
      activePointerId = null;
      if (prefersReducedMotion()) {
        velAzimuth = 0;
        velPolar = 0;
      }
      try {
        canvas.releasePointerCapture?.(event.pointerId);
      } catch {
        // Ignore release errors if capture was not active
      }
    };

    const updateSize = () => {
      if (!renderer || isDisposed || isContextLost) return;
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      const nextDpr = getClampedDpr(2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.updateProjectionMatrix();
      if (prefersReducedMotion()) {
        renderOnDemand();
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (isDisposed) return;
      isContextLost = true;
      stopLoop();
      setFallbackMode(true);
    };

    const startTime = performance.now();
    let lastFrameTime = startTime;

    const renderFrame = (now: number) => {
      if (
        isDisposed ||
        isContextLost ||
        !isVisible ||
        !renderer ||
        prefersReducedMotion()
      ) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      const elapsed = (now - startTime) * 0.001;

      if (!isDragging) {
        targetAzimuth += dt * 0.12;
        targetAzimuth += velAzimuth * dt;
        targetPolar = Math.max(0.38, Math.min(1.32, targetPolar + velPolar * dt));
        const damping = Math.exp(-dt * 5.8);
        velAzimuth *= damping;
        velPolar *= damping;
      }

      const camAlpha = 1 - Math.exp(-dt * 11);
      currentAzimuth += (targetAzimuth - currentAzimuth) * camAlpha;
      currentPolar += (targetPolar - currentPolar) * camAlpha;

      syncCamera();
      applyStageState(dt, elapsed);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(renderFrame);
    };

    const startLoop = () => {
      if (
        isDisposed ||
        isContextLost ||
        prefersReducedMotion() ||
        !isVisible ||
        document.visibilityState === 'hidden' ||
        rafId !== null
      ) {
        return;
      }
      lastFrameTime = performance.now();
      rafId = requestAnimationFrame(renderFrame);
    };

    const handleDocumentVisibility = () => {
      if (isDisposed || isContextLost) return;
      if (document.visibilityState === 'hidden') {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleReducedMotionChange = () => {
      if (isDisposed || isContextLost) return;
      if (prefersReducedMotion()) {
        stopLoop();
        renderOnDemand();
      } else {
        startLoop();
      }
    };

    const reducedMotionMq =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    reducedMotionMq?.addEventListener?.('change', handleReducedMotionChange);

    const stopVisibilityObserver = observeElementVisibility(host, (visible) => {
      if (isDisposed || isContextLost) return;
      isVisible = visible;
      if (visible) {
        startLoop();
      } else {
        stopLoop();
      }
    });

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => updateSize())
        : null;
    resizeObserver?.observe(host);

    canvas.addEventListener('pointerdown', handlePointerDown);
    canvas.addEventListener('pointermove', handlePointerMove);
    canvas.addEventListener('pointerup', handlePointerUp);
    canvas.addEventListener('pointercancel', handlePointerUp);
    window.addEventListener('resize', updateSize);
    document.addEventListener('visibilitychange', handleDocumentVisibility);
    canvas.addEventListener('webglcontextlost', handleContextLost);

    syncCamera();
    applyStageState(0.016, 0);
    renderer.render(scene, camera);
    setWebglReady(true);
    startLoop();

    return () => {
      isDisposed = true;
      resetViewRef.current = null;
      renderOnDemandRef.current = null;
      stopLoop();
      stopVisibilityObserver();
      resizeObserver?.disconnect();
      reducedMotionMq?.removeEventListener?.('change', handleReducedMotionChange);

      canvas.removeEventListener('pointerdown', handlePointerDown);
      canvas.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('pointerup', handlePointerUp);
      canvas.removeEventListener('pointercancel', handlePointerUp);
      window.removeEventListener('resize', updateSize);
      document.removeEventListener('visibilitychange', handleDocumentVisibility);
      canvas.removeEventListener('webglcontextlost', handleContextLost);

      slatInstanced.dispose();
      anchorInstanced.dispose();
      for (const geo of geometriesToDispose) {
        geo.dispose();
      }
      for (const mat of materialsToDispose) {
        mat.dispose();
      }
      if (!isContextLost) {
        renderer?.forceContextLoss?.();
      }
      renderer?.dispose();
      if (canvas.parentNode === host) {
        host.removeChild(canvas);
      }
    };
  }, []);

  if (fallbackMode) {
    return <FitOutFallbackSurface stage={stage} className={className} />;
  }

  return (
    <div
      ref={wrapperRef}
      data-testid="fitout-3d-canvas"
      data-stage={stage}
      data-cursor="DRAG 3D"
      className={[
        'relative h-full min-h-[300px] w-full overflow-hidden bg-void/90 select-none sm:min-h-[350px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {!webglReady ? <FitOutFallbackSurface stage={stage} /> : null}
      <div ref={canvasHostRef} className="absolute inset-0 h-full w-full" />

      {webglReady ? (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => resetViewRef.current?.()}
          aria-label="Reset 3D camera orbit"
          className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-void/85 px-2.5 py-1 font-mono text-[11px] text-slate transition-colors hover:border-signal/60 hover:text-bone"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset view</span>
        </button>
      ) : null}
    </div>
  );
}
