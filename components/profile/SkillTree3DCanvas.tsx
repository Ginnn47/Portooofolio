"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { withBasePath } from "@/lib/utils";
import type { SkillCategory, SkillNode, SoftIconKey } from "@/lib/profile-data";

type SkillTree3DCanvasProps = {
  nodes: readonly SkillNode[];
  edges: ReadonlyArray<[string, string]>;
  selectedId: string;
  filter: "all" | SkillCategory;
  onSelect: (id: string) => void;
};

// Map the 7×5 logical constellation into spacious sculpted 3D coordinates (X, Y, Z)
function nodeToVec3(node: SkillNode): THREE.Vector3 {
  const x = (node.col - 4) * 1.52;
  const y = (3 - node.row) * 1.18;
  // Subtle concave 3D arc + tier prominence (Tier III floats nearer the viewer)
  const arcZ = Math.abs(node.col - 4) * 0.16;
  const tierZ = node.tier === "III" ? 0.55 : node.tier === "II" ? 0.12 : -0.25;
  const waveZ = Math.sin(node.col * 0.9 + node.row * 1.3) * 0.18;
  return new THREE.Vector3(x, y, tierZ + arcZ + waveZ);
}

// Render crisp 256×256 HD antique-gold vector glyph texture for soft-skill & Phaser nodes
function createGlyphTexture(softIcon: SoftIconKey | undefined, label: string): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = "#F4DFA8";
    ctx.fillStyle = "#F4DFA8";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(0,0,0,0.85)";
    ctx.shadowBlur = 10;

    ctx.save();
    ctx.translate(128, 128);

    switch (softIcon) {
      case "phaser": {
        ctx.beginPath();
        ctx.moveTo(-26, 20);
        ctx.bezierCurveTo(-48, -16, -24, -68, 22, -74);
        ctx.bezierCurveTo(60, -78, 76, -34, 42, -2);
        ctx.bezierCurveTo(22, 16, -4, 24, -26, 20);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(32, -32, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-28, 12);
        ctx.lineTo(-64, 48);
        ctx.moveTo(-12, 28);
        ctx.lineTo(-66, 78);
        ctx.moveTo(14, 34);
        ctx.lineTo(-28, 74);
        ctx.stroke();
        break;
      }
      case "leadership": {
        ctx.beginPath();
        ctx.moveTo(-64, 42);
        ctx.lineTo(-72, -32);
        ctx.lineTo(-26, 4);
        ctx.lineTo(0, -54);
        ctx.lineTo(26, 4);
        ctx.lineTo(72, -32);
        ctx.lineTo(64, 42);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-58, 62);
        ctx.lineTo(58, 62);
        ctx.stroke();
        break;
      }
      case "analysis": {
        ctx.beginPath();
        ctx.arc(0, 0, 68, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(32, -32);
        ctx.lineTo(10, 10);
        ctx.lineTo(-32, 32);
        ctx.lineTo(-10, -10);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "liaison": {
        ctx.beginPath();
        ctx.arc(-34, -22, 24, 0, Math.PI * 2);
        ctx.arc(34, -22, 24, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-66, 56);
        ctx.quadraticCurveTo(-34, 14, 0, 38);
        ctx.quadraticCurveTo(34, 14, 66, 56);
        ctx.stroke();
        break;
      }
      case "storytelling": {
        ctx.beginPath();
        ctx.moveTo(0, -68);
        ctx.quadraticCurveTo(8, -12, 68, 0);
        ctx.quadraticCurveTo(8, 12, 0, 68);
        ctx.quadraticCurveTo(-8, 12, -68, 0);
        ctx.quadraticCurveTo(-8, -12, 0, -68);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(44, -44, 9, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case "documentation": {
        ctx.beginPath();
        ctx.moveTo(0, -44);
        ctx.quadraticCurveTo(-34, -56, -68, -42);
        ctx.lineTo(-68, 48);
        ctx.quadraticCurveTo(-34, 34, 0, 48);
        ctx.quadraticCurveTo(34, 34, 68, 48);
        ctx.lineTo(68, -42);
        ctx.quadraticCurveTo(34, -56, 0, -44);
        ctx.moveTo(0, -44);
        ctx.lineTo(0, 48);
        ctx.stroke();
        break;
      }
      case "problem": {
        ctx.beginPath();
        ctx.arc(0, -14, 44, Math.PI * 0.78, Math.PI * 2.22);
        ctx.lineTo(22, 42);
        ctx.lineTo(-22, 42);
        ctx.closePath();
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-20, 62);
        ctx.lineTo(20, 62);
        ctx.moveTo(-12, 76);
        ctx.lineTo(12, 76);
        ctx.stroke();
        break;
      }
      default: {
        ctx.font = "600 84px serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(label.slice(0, 2).toUpperCase(), 0, 4);
      }
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export default function SkillTree3DCanvas({
  nodes,
  edges,
  selectedId,
  filter,
  onSelect,
}: SkillTree3DCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const labelTextRef = useRef<HTMLSpanElement>(null);
  const selectedRef = useRef(selectedId);
  const filterRef = useRef(filter);
  const onSelectRef = useRef(onSelect);
  const [webglFailed, setWebglFailed] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [readyToInit, setReadyToInit] = useState(false);

  // Defer heavy PBR Three.js Skill Tree initialization until scrolled within 360px
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    if (rect.top < window.innerHeight + 360 && rect.bottom > -360) {
      setReadyToInit(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setReadyToInit(true);
          io.disconnect();
        }
      },
      { rootMargin: "360px 0px" },
    );
    io.observe(host);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    selectedRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    filterRef.current = filter;
  }, [filter]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || nodes.length === 0 || !readyToInit) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth <= 767 || window.matchMedia("(pointer: coarse)").matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: isMobile ? "low-power" : "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1.5, 0.1, 80);
    camera.position.set(0, 0.15, 11.8);

    // Rich chiaroscuro 3-point gallery studio lighting (warm gold key + ruby rim + jade fill)
    scene.add(new THREE.AmbientLight(0xffe9c7, 0.72));

    const keyLight = new THREE.DirectionalLight(0xffe3a8, 2.4);
    keyLight.position.set(6, 9, 10);
    scene.add(keyLight);

    const rubyRim = new THREE.PointLight(0xb81934, 18, 22, 1.5);
    rubyRim.position.set(-7.5, -3.5, 4.5);
    scene.add(rubyRim);

    const jadeFill = new THREE.PointLight(0x1f9e7f, 12, 22, 1.5);
    jadeFill.position.set(7.5, 3.8, 4.2);
    scene.add(jadeFill);

    const focusLight = new THREE.PointLight(0xf6df9f, 7.5, 7.5, 1.6);
    scene.add(focusLight);

    // Master rotating 3D constellation group
    const root = new THREE.Group();
    scene.add(root);

    // Sculpted 3D Antique-Gold Astrolabe Rings behind the constellation
    const astrolabeGroup = new THREE.Group();
    astrolabeGroup.position.set(0, 0, -1.65);
    const ringMatOuter = new THREE.MeshStandardMaterial({
      color: 0xd9b66c,
      metalness: 0.9,
      roughness: 0.25,
      transparent: true,
      opacity: 0.28,
    });
    const ringMatInner = new THREE.MeshStandardMaterial({
      color: 0xeed498,
      metalness: 0.92,
      roughness: 0.22,
      transparent: true,
      opacity: 0.22,
    });
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(4.45, 0.018, 12, 96), ringMatOuter);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.014, 12, 84), ringMatInner);
    ringB.rotation.x = 0.28;
    const ringC = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.011, 10, 72), ringMatOuter);
    ringC.rotation.y = 0.32;
    astrolabeGroup.add(ringA, ringB, ringC);
    root.add(astrolabeGroup);

    // Floating Clair Obscur golden Chroma dust particles in 3D depth
    const particleCount = isMobile ? 60 : 110;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 14.5;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 8.2;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.8 - 0.5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf4dca0,
      size: 0.055,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustPoints = new THREE.Points(particleGeo, particleMat);
    root.add(dustPoints);

    // Shared 3D node geometries (sculpted diamond bezel + crystalline gem core + halo ring)
    const bezelGeo = new THREE.TorusGeometry(0.42, 0.048, 10, 4);
    const coreGeo = new THREE.OctahedronGeometry(0.36, 0);
    coreGeo.scale(1, 1, 0.42);
    const haloGeo = new THREE.TorusGeometry(0.56, 0.014, 8, 4);
    const hitGeo = new THREE.SphereGeometry(0.56, 12, 12);
    const iconPlaneGeo = new THREE.PlaneGeometry(0.42, 0.42);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const texLoader = new THREE.TextureLoader();
    const disposables: Array<{ dispose: () => void }> = [
      ringMatOuter,
      ringMatInner,
      ringA.geometry,
      ringB.geometry,
      ringC.geometry,
      particleGeo,
      particleMat,
      bezelGeo,
      coreGeo,
      haloGeo,
      hitGeo,
      iconPlaneGeo,
      hitMat,
    ];

    type NodeRig = {
      node: SkillNode;
      basePos: THREE.Vector3;
      group: THREE.Group;
      bezelMat: THREE.MeshStandardMaterial;
      coreMat: THREE.MeshPhysicalMaterial;
      haloMesh: THREE.Mesh;
      haloMat: THREE.MeshBasicMaterial;
      iconMat: THREE.MeshBasicMaterial;
      hitMesh: THREE.Mesh;
      scaleCurrent: number;
      phase: number;
    };

    const nodeRigs = new Map<string, NodeRig>();
    const hitMeshes: THREE.Mesh[] = [];

    nodes.forEach((node, idx) => {
      const basePos = nodeToVec3(node);
      const group = new THREE.Group();
      group.position.copy(basePos);

      const isSoft = node.category === "soft";
      const bezelMat = new THREE.MeshStandardMaterial({
        color: isSoft ? 0xe5be75 : 0xd3b172,
        metalness: 0.9,
        roughness: 0.22,
        emissive: new THREE.Color(isSoft ? 0x5c1120 : 0x261d12),
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 1,
      });

      const coreMat = new THREE.MeshPhysicalMaterial({
        color: isSoft ? 0x560e1c : 0x122622,
        metalness: 0.25,
        roughness: 0.16,
        clearcoat: 1,
        clearcoatRoughness: 0.12,
        emissive: new THREE.Color(isSoft ? 0x3a0812 : 0x0b221c),
        emissiveIntensity: 0.55,
        transparent: true,
        opacity: 0.96,
      });

      const haloMat = new THREE.MeshBasicMaterial({
        color: 0xf7e3ae,
        transparent: true,
        opacity: 0,
      });

      const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      haloMesh.position.z = -0.04;

      // Crisp HD icon medallion centered on front face of the 3D diamond
      let iconTex: THREE.Texture;
      if (node.iconSrc) {
        iconTex = texLoader.load(withBasePath(node.iconSrc));
        iconTex.colorSpace = THREE.SRGBColorSpace;
        iconTex.anisotropy = 8;
      } else {
        iconTex = createGlyphTexture(node.softIcon, node.label);
      }

      const iconMat = new THREE.MeshBasicMaterial({
        map: iconTex,
        transparent: true,
        opacity: 0.96,
        depthWrite: false,
      });
      const iconMesh = new THREE.Mesh(iconPlaneGeo, iconMat);
      iconMesh.position.z = 0.22;

      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = { nodeId: node.id };
      hitMeshes.push(hitMesh);

      group.add(coreMesh, bezelMesh, haloMesh, iconMesh, hitMesh);
      root.add(group);

      disposables.push(bezelMat, coreMat, haloMat, iconTex, iconMat);
      nodeRigs.set(node.id, {
        node,
        basePos,
        group,
        bezelMat,
        coreMat,
        haloMesh,
        haloMat,
        iconMat,
        hitMesh,
        scaleCurrent: 1,
        phase: idx * 0.55,
      });
    });

    // Build 3D curved luminous spline tubes for every edge in SKILL_TREE_EDGES
    type EdgeRig = {
      fromId: string;
      toId: string;
      fromCat: SkillCategory;
      toCat: SkillCategory;
      mat: THREE.MeshStandardMaterial;
      pulseDot: THREE.Mesh;
      pulseMat: THREE.MeshBasicMaterial;
      curve: THREE.CatmullRomCurve3;
      pulseSpeed: number;
      pulsePhase: number;
    };

    const edgeRigs: EdgeRig[] = [];
    const pulseGeo = new THREE.SphereGeometry(0.036, 8, 8);
    disposables.push(pulseGeo);

    edges.forEach(([fromId, toId], idx) => {
      const a = nodeRigs.get(fromId);
      const b = nodeRigs.get(toId);
      if (!a || !b) return;

      const mid = a.basePos.clone().add(b.basePos).multiplyScalar(0.5);
      // Gentle forward/backward organic spline curvature in 3D space
      mid.z -= 0.24 + (idx % 3) * 0.08;
      const curve = new THREE.CatmullRomCurve3([a.basePos.clone(), mid, b.basePos.clone()]);
      const tubeGeo = new THREE.TubeGeometry(curve, 20, 0.015, 6, false);
      const mat = new THREE.MeshStandardMaterial({
        color: 0xc9ab72,
        metalness: 0.78,
        roughness: 0.32,
        emissive: new THREE.Color(0x5a4422),
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.42,
      });
      const tubeMesh = new THREE.Mesh(tubeGeo, mat);
      root.add(tubeMesh);

      const pulseMat = new THREE.MeshBasicMaterial({
        color: 0xfaecc0,
        transparent: true,
        opacity: 0,
      });
      const pulseDot = new THREE.Mesh(pulseGeo, pulseMat);
      root.add(pulseDot);

      disposables.push(tubeGeo, mat, pulseMat);
      edgeRigs.push({
        fromId,
        toId,
        fromCat: a.node.category,
        toCat: b.node.category,
        mat,
        pulseDot,
        pulseMat,
        curve,
        pulseSpeed: 0.32 + (idx % 4) * 0.08,
        pulsePhase: (idx * 0.29) % 1,
      });
    });

    // Responsive sizing
    let width = host.clientWidth || 720;
    let height = host.clientHeight || 480;
    const syncSize = () => {
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      // Fit the full 7x5 3D constellation cleanly at any viewport aspect ratio
      const targetHalfW = 5.45;
      const targetHalfH = 3.25;
      const vFovRad = (camera.fov * Math.PI) / 180;
      const distH = targetHalfH / Math.tan(vFovRad / 2);
      const distW = targetHalfW / (Math.tan(vFovRad / 2) * Math.max(camera.aspect, 0.65));
      camera.position.z = Math.max(distH, distW) + 1.15;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    // Interactive orbit drag + subtle pointer parallax + raycast hover/click
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    const orbit = {
      yaw: 0,
      pitch: 0.04,
      targetYaw: 0,
      targetPitch: 0.04,
      dragYaw: 0,
      dragPitch: 0,
      dragging: false,
      moved: false,
      pointerId: -1,
      startX: 0,
      startY: 0,
      lastHovered: null as string | null,
    };

    const pickNodeAt = (clientX: number, clientY: number): string | null => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      const first = hits[0]?.object?.userData?.nodeId;
      return typeof first === "string" ? first : null;
    };

    const onPointerDown = (e: PointerEvent) => {
      orbit.dragging = true;
      orbit.moved = false;
      orbit.pointerId = e.pointerId;
      orbit.startX = e.clientX;
      orbit.startY = e.clientY;
      try {
        host.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (orbit.dragging && orbit.pointerId === e.pointerId) {
        const dx = e.clientX - orbit.startX;
        const dy = e.clientY - orbit.startY;
        if (Math.hypot(dx, dy) > 5) orbit.moved = true;
        orbit.startX = e.clientX;
        orbit.startY = e.clientY;
        orbit.dragYaw = Math.max(-0.62, Math.min(0.62, orbit.dragYaw + dx * 0.0045));
        orbit.dragPitch = Math.max(-0.34, Math.min(0.34, orbit.dragPitch + dy * 0.0038));
        return;
      }

      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      orbit.targetYaw = orbit.dragYaw + nx * 0.24;
      orbit.targetPitch = orbit.dragPitch + ny * 0.16;

      const hitId = pickNodeAt(e.clientX, e.clientY);
      if (hitId !== orbit.lastHovered) {
        orbit.lastHovered = hitId;
        setHoveredId(hitId);
        if (hitId) {
          onSelectRef.current(hitId);
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (orbit.pointerId === e.pointerId) {
        const wasClick = !orbit.moved;
        orbit.dragging = false;
        orbit.pointerId = -1;
        if (wasClick) {
          const hitId = pickNodeAt(e.clientX, e.clientY);
          if (hitId) onSelectRef.current(hitId);
        }
      }
    };

    const onPointerLeave = () => {
      orbit.targetYaw = orbit.dragYaw;
      orbit.targetPitch = orbit.dragPitch;
      if (orbit.lastHovered !== null) {
        orbit.lastHovered = null;
        setHoveredId(null);
      }
    };

    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerup", onPointerUp);
    host.addEventListener("pointercancel", onPointerUp);
    host.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let time = 0;
    let lastTs = performance.now();
    let isVisible = true;
    const projVec = new THREE.Vector3();
    let lastLabelText = "";

    const animate = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;
      if (!reducedMotion) time += dt;

      // Gently relax drag orbit back slightly only if untouched, keeping user's chosen angle smooth
      const desiredYaw = orbit.dragging ? orbit.dragYaw : orbit.targetYaw + (reducedMotion ? 0 : Math.sin(time * 0.35) * 0.045);
      const desiredPitch = orbit.dragging ? orbit.dragPitch : orbit.targetPitch + (reducedMotion ? 0 : Math.cos(time * 0.28) * 0.025);
      orbit.yaw += (desiredYaw - orbit.yaw) * Math.min(1, dt * 6.5);
      orbit.pitch += (desiredPitch - orbit.pitch) * Math.min(1, dt * 6.5);

      root.rotation.y = orbit.yaw;
      root.rotation.x = orbit.pitch;

      if (!reducedMotion) {
        ringA.rotation.z = time * 0.08;
        ringB.rotation.z = -time * 0.11;
        ringC.rotation.z = time * 0.14;
        dustPoints.rotation.y = time * 0.022;
      }

      const activeId = selectedRef.current;
      const activeFilter = filterRef.current;

      // Compute linked node set for active selection
      const linked = new Set<string>([activeId]);
      for (const e of edgeRigs) {
        if (e.fromId === activeId) linked.add(e.toId);
        if (e.toId === activeId) linked.add(e.fromId);
      }

      // Animate all 21 3D gemstone nodes
      nodeRigs.forEach((rig) => {
        const isSel = rig.node.id === activeId;
        const isLink = linked.has(rig.node.id);
        const isDim = activeFilter !== "all" && rig.node.category !== activeFilter;

        const targetScale = isSel ? 1.32 : isLink ? 1.07 : isDim ? 0.84 : 0.98;
        rig.scaleCurrent += (targetScale - rig.scaleCurrent) * Math.min(1, dt * 9);
        rig.group.scale.setScalar(rig.scaleCurrent);

        const floatY = reducedMotion ? 0 : Math.sin(time * 1.4 + rig.phase) * 0.055;
        const liftZ = isSel ? 0.42 : isLink ? 0.12 : 0;
        rig.group.position.x = rig.basePos.x;
        rig.group.position.y = rig.basePos.y + floatY;
        rig.group.position.z += (rig.basePos.z + liftZ - rig.group.position.z) * Math.min(1, dt * 8);

        // Counter-rotate slightly toward camera so HD icons stay crisp & readable at every orbit angle
        rig.group.rotation.y = -orbit.yaw * 0.65;
        rig.group.rotation.x = -orbit.pitch * 0.65;

        const alpha = isDim ? 0.24 : 1;
        rig.bezelMat.opacity = alpha;
        rig.coreMat.opacity = alpha * 0.96;
        rig.iconMat.opacity = isDim ? 0.28 : 0.98;
        rig.bezelMat.emissiveIntensity = isSel ? 1.25 : isLink ? 0.58 : 0.25;
        rig.coreMat.emissiveIntensity = isSel ? 1.15 : isLink ? 0.62 : 0.35;

        rig.haloMat.opacity += ((isSel ? 0.85 : 0) - rig.haloMat.opacity) * Math.min(1, dt * 9);
        if (isSel && !reducedMotion) {
          rig.haloMesh.rotation.z = time * 0.7;
        }

        if (isSel) {
          const worldPos = rig.group.getWorldPosition(projVec.clone());
          focusLight.position.set(worldPos.x, worldPos.y, worldPos.z + 1.4);

          // Project active 3D node position directly to DOM ref (zero React re-renders per frame!)
          worldPos.y -= 0.62 * rig.scaleCurrent;
          worldPos.project(camera);
          const lx = Math.max(56, Math.min(width - 56, Math.round(((worldPos.x + 1) * 0.5) * width)));
          const ly = Math.max(24, Math.min(height - 20, Math.round(((1 - worldPos.y) * 0.5) * height)));
          if (labelRef.current) {
            labelRef.current.style.opacity = worldPos.z < 1 ? "1" : "0";
            labelRef.current.style.transform = `translate3d(${lx}px, ${ly}px, 0) translateX(-50%)`;
          }
          if (labelTextRef.current && lastLabelText !== rig.node.label) {
            lastLabelText = rig.node.label;
            labelTextRef.current.textContent = rig.node.label;
          }
        }
      });

      // Animate 3D glowing spline edges & flowing energy sparks
      edgeRigs.forEach((edge) => {
        const isHot = edge.fromId === activeId || edge.toId === activeId;
        const isDim = activeFilter !== "all" && edge.fromCat !== activeFilter && edge.toCat !== activeFilter;
        edge.mat.opacity = isHot ? 0.95 : isDim ? 0.1 : 0.34;
        edge.mat.emissiveIntensity = isHot ? 1.45 : 0.22;
        edge.mat.color.setHex(isHot ? 0xf6e3b0 : 0xb5955a);

        if (isHot && !reducedMotion) {
          const t = (time * edge.pulseSpeed + edge.pulsePhase) % 1;
          edge.curve.getPointAt(t, edge.pulseDot.position);
          edge.pulseMat.opacity = Math.sin(t * Math.PI) * 0.95;
        } else {
          edge.pulseMat.opacity = 0;
        }
      });

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (!rafId && isVisible && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) startLoop();
        else if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    const onVis = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    startLoop();

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      ro.disconnect();
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerUp);
      host.removeEventListener("pointerleave", onPointerLeave);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [nodes, edges, readyToInit]);

  if (webglFailed) {
    return (
      <div className="st-3d-fallback" role="region" aria-label="Skill tree quick selector">
        {nodes.map((node) => {
          const isDim = filter !== "all" && node.category !== filter;
          return (
            <button
              key={node.id}
              type="button"
              className={`st-3d-pill${node.id === selectedId ? " is-selected" : ""}${isDim ? " is-dimmed" : ""}`}
              onClick={() => onSelect(node.id)}
            >
              {node.label}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`st-3d-canvas-host${hoveredId ? " is-hovering" : ""}`}
      role="region"
      aria-label="Interactive 3D skill tree constellation — drag to orbit, click or hover any 3D gemstone node to inspect"
    >
      <canvas ref={canvasRef} className="st-3d-canvas" />

      <div ref={labelRef} className="st-3d-floating-label" style={{ opacity: 0 }} aria-hidden="true">
        <span ref={labelTextRef} />
      </div>
    </div>
  );
}
