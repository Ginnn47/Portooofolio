"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import * as THREE from "three";

export type FlowGalleryItem = {
  src: string;
  title?: string;
  href?: string;
  positionY?: number;
};

export type FlowGalleryProps = {
  items: readonly FlowGalleryItem[];
  tileWidth?: number;
  gap?: number;
  borderRadius?: number;
  curvature?: number;
  speed?: number;
  smudge?: number;
  brushSize?: number;
  hoverDelay?: number;
  lift?: number;
  opacity?: number;
  fade?: number;
  grayscale?: boolean;
  dark?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

const FULLSCREEN_VERT = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

// Fluid smudge advection + Gaussian velocity splat pass (RG encodes velocity in [-1, 1] as [0, 1])
const FLUID_FRAG = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uPrev;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform vec2 uVelocity;
uniform float uBrushSize;
uniform float uSmudge;
uniform float uDt;

void main() {
  vec2 prevEncoded = texture2D(uPrev, vUv).rg;
  vec2 prevVel = (prevEncoded - 0.5) * 2.0;

  // Semi-Lagrangian self-advection for organic wet-paint smear trails
  vec2 advectedUv = clamp(vUv - prevVel * uDt * 0.14, 0.002, 0.998);
  vec2 advectedVel = (texture2D(uPrev, advectedUv).rg - 0.5) * 2.0;

  // Smooth viscous relaxation back to crisp resting image
  vec2 vel = advectedVel * pow(0.18, uDt);

  // Inject Gaussian pointer velocity splat within brushSize
  vec2 deltaPx = (vUv - uPointer) * uResolution;
  float dist2 = dot(deltaPx, deltaPx);
  float r = max(uBrushSize, 12.0);
  float splat = exp(-dist2 / (r * r * 0.55));
  vel += uVelocity * splat * uSmudge;

  vel = clamp(vel, vec2(-1.0), vec2(1.0));
  gl_FragColor = vec4(vel * 0.5 + 0.5, 0.0, 1.0);
}
`;

// 3D curved continuous wall + rounded-card atlas sampling + lift focus + edge fade
const WALL_FRAG = `
precision highp float;
varying vec2 vUv;

uniform sampler2D uAtlas;
uniform sampler2D uFluid;
uniform vec2 uResolution;
uniform vec2 uAtlasGrid;
uniform float uItemCount;
uniform float uTileW;
uniform float uTileH;
uniform float uGap;
uniform float uRadius;
uniform float uCurvature;
uniform float uScrollY;
uniform float uOpacity;
uniform float uFade;
uniform float uGrayscale;
uniform float uDark;
uniform float uSmudge;
uniform vec2 uFocusCell;
uniform float uFocusAmount;
uniform float uLift;

float sdRoundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

// Deterministic collision-free item assignment across 5x4 walls, placing item 0 dead-center
float pickItem(float col, float row, float totalCols, float count) {
  float centerCol = floor(totalCols * 0.5);
  float shiftedCol = col - centerCol;
  float idx = mod(shiftedCol * 4.0 + row, count);
  return mod(idx + count * 100.0, count);
}

vec4 sampleAtlas(float itemIdx, vec2 cardUv) {
  float col = mod(itemIdx, uAtlasGrid.x);
  float row = floor(itemIdx / uAtlasGrid.x);
  // Inset slightly inside atlas cell to eliminate any bilinear bleed across neighbors
  vec2 safeUv = clamp(cardUv, vec2(0.006), vec2(0.994));
  vec2 atlasUv = vec2(
    (col + safeUv.x) / uAtlasGrid.x,
    1.0 - (row + 1.0 - safeUv.y) / uAtlasGrid.y
  );
  return texture2D(uAtlas, atlasUv);
}

vec3 gradeTile(vec3 color, float focusMix, float dimGray) {
  float lum = dot(color, vec3(0.299, 0.587, 0.114));
  // Crisp high-contrast monochrome ink (clear highlights & deep charcoal blacks)
  float inkCurve = smoothstep(0.05, 0.90, pow(clamp(lum, 0.0, 1.0), 0.86));
  vec3 inkTone = mix(vec3(0.05, 0.048, 0.052), vec3(0.93, 0.91, 0.88), inkCurve);
  vec3 softWarm = mix(color, vec3(lum * 1.04, lum * 0.96, lum * 0.86), 0.22);
  vec3 resting = mix(softWarm * 0.82, inkTone * 0.95, dimGray);
  // Bright, luminous, radiant full-color bloom when hovered/lifted
  vec3 boosted = pow(max(color, vec3(0.0)), vec3(0.88));
  float bLum = dot(boosted, vec3(0.299, 0.587, 0.114));
  vec3 vivid = mix(vec3(bLum), boosted, 1.18) * 1.24 + vec3(0.042, 0.032, 0.016);
  vec3 focused = clamp(vivid, vec3(0.0), vec3(1.18));
  return mix(resting, focused, focusMix);
}

void main() {
  // 1. 3D concave barrel curvature warp
  vec2 p = vUv * 2.0 - 1.0;
  float r2 = dot(p * vec2(1.0, 0.75), p * vec2(1.0, 0.75));
  float curveFactor = 1.0 - uCurvature * 0.145 * r2;
  vec2 curvedUv = 0.5 + p * curveFactor * 0.5;

  // 2. Fluid wet-paint smudge displacement (suppressed cleanly over lifted focus card)
  vec2 fluidVel = (texture2D(uFluid, clamp(vUv, 0.002, 0.998)).rg - 0.5) * 2.0;
  float smudgeMag = length(fluidVel);
  vec2 displacedUv = curvedUv - fluidVel * 0.055 * uSmudge;

  // 3. Map into pixel-space masonry wall
  float pitchX = uTileW + uGap;
  float pitchY = uTileH + uGap;
  float totalCols = max(2.0, floor((uResolution.x + uGap) / pitchX));
  float wallW = totalCols * pitchX - uGap;
  float originX = (uResolution.x - wallW) * 0.5;

  vec2 wallPx = displacedUv * uResolution;
  float rawCol = floor((wallPx.x - originX + uGap * 0.5) / pitchX);
  float colPhase = mod(abs(rawCol), 2.0) * (pitchY * 0.48);
  float localY = wallPx.y + uScrollY + colPhase;
  float rawRow = floor(localY / pitchY);

  vec2 cellOrigin = vec2(originX + rawCol * pitchX, rawRow * pitchY - colPhase - uScrollY);
  vec2 cellCenter = cellOrigin + vec2(uTileW * 0.5, uTileH * 0.5);
  vec2 rel = wallPx - cellCenter;

  float sdf = sdRoundRect(rel, vec2(uTileW * 0.5, uTileH * 0.5), uRadius);
  float cardMask = 1.0 - smoothstep(-1.1, 1.1, sdf);

  vec2 cardUv = (rel + vec2(uTileW * 0.5, uTileH * 0.5)) / vec2(uTileW, uTileH);
  // Subtle chromatic paint shear along high-velocity brush trails
  vec2 chromaShift = fluidVel * 0.012 * uSmudge;
  float itemIdx = pickItem(rawCol, rawRow, totalCols, uItemCount);
  float rCh = sampleAtlas(itemIdx, cardUv + chromaShift).r;
  float gCh = sampleAtlas(itemIdx, cardUv).g;
  float bCh = sampleAtlas(itemIdx, cardUv - chromaShift).b;
  vec3 baseCol = gradeTile(vec3(rCh, gCh, bCh), 0.0, uGrayscale);

  // Subtle gold/light edge bevel on each card
  float borderRim = smoothstep(-2.4, -0.5, sdf) * cardMask;
  vec3 rimTint = uDark > 0.5 ? vec3(0.89, 0.77, 0.53) : vec3(0.18, 0.14, 0.12);
  baseCol = mix(baseCol, rimTint, borderRim * 0.28);

  // Subtle wet-paint specular glint along active smudge strokes
  baseCol += vec3(0.95, 0.83, 0.58) * smoothstep(0.18, 0.9, smudgeMag) * 0.12 * cardMask;

  vec3 bgBase = uDark > 0.5 ? vec3(0.055, 0.032, 0.038) : vec3(0.94, 0.92, 0.89);
  vec3 finalColor = mix(bgBase, baseCol, cardMask);
  float finalAlpha = mix(0.28, uOpacity, cardMask);

  // Center chiaroscuro spotlight BELOW lifted cards so center typography stays legible
  // while any hovered card bursts above the scrim in radiant, luminous full color!
  vec2 centerD = (vUv - vec2(0.5)) / vec2(0.46, 0.40);
  float centerScrim = (1.0 - smoothstep(0.0, 1.2, length(centerD))) * 0.72 * uDark;
  finalColor = mix(finalColor, vec3(0.038, 0.022, 0.028), centerScrim);

  // 4. Lifted focused card composite on top (bright radiant full color + warm golden glow halo)
  if (uFocusAmount > 0.005) {
    float fCol = uFocusCell.x;
    float fRow = uFocusCell.y;
    float fPhase = mod(abs(fCol), 2.0) * (pitchY * 0.48);
    vec2 fOrigin = vec2(originX + fCol * pitchX, fRow * pitchY - fPhase - uScrollY);
    vec2 fCenter = fOrigin + vec2(uTileW * 0.5, uTileH * 0.5);

    vec2 fWallPx = curvedUv * uResolution;
    float scaleUp = 1.0 + (uLift / max(uTileW, 80.0)) * 0.38 * uFocusAmount;
    vec2 fHalf = vec2(uTileW * 0.5, uTileH * 0.5) * scaleUp;
    vec2 fRel = fWallPx - fCenter;

    // Soft elevated drop shadow + warm golden luminous outer bloom halo
    float shadowSdf = sdRoundRect(fRel - vec2(0.0, 8.0 * uFocusAmount), fHalf * 1.02, uRadius * scaleUp);
    float shadow = (1.0 - smoothstep(-2.0, 22.0, shadowSdf)) * 0.54 * uFocusAmount;
    finalColor *= (1.0 - shadow);

    float glowSdf = sdRoundRect(fRel, fHalf, uRadius * scaleUp);
    float outerBloom = (1.0 - smoothstep(0.0, 28.0, max(glowSdf, 0.0))) * smoothstep(-2.0, 2.0, glowSdf) * 0.46 * uFocusAmount;
    finalColor += vec3(0.98, 0.86, 0.56) * outerBloom;

    float fMask = (1.0 - smoothstep(-1.0, 1.0, glowSdf)) * uFocusAmount;
    if (fMask > 0.002) {
      vec2 fUv = (fRel + fHalf) / (fHalf * 2.0);
      float fIdx = pickItem(fCol, fRow, totalCols, uItemCount);
      vec3 fTex = sampleAtlas(fIdx, fUv).rgb;
      vec3 fColGraded = gradeTile(fTex, uFocusAmount, 0.0);
      // Subtle top-center warm sunlit sheen across the lifted card
      float glint = exp(-dot(fUv - vec2(0.5, 0.28), fUv - vec2(0.5, 0.28)) * 3.2) * 0.14 * uFocusAmount;
      fColGraded += vec3(1.0, 0.93, 0.76) * glint;
      float fRim = smoothstep(-2.8, -0.3, glowSdf) * fMask;
      fColGraded = mix(fColGraded, vec3(1.0, 0.93, 0.72), fRim * 0.85);
      finalColor = mix(finalColor, fColGraded, fMask);
      finalAlpha = mix(finalAlpha, 1.0, fMask);
    }
  }

  // 5. Subtle 3D curvature side depth shading + smooth 4-edge fade
  float curveShade = 1.0 - r2 * uCurvature * 0.14;
  finalColor *= clamp(curveShade, 0.68, 1.05);

  float minSide = min(uResolution.x, uResolution.y);
  float fadePx = max(1.0, minSide * uFade);
  vec2 edgeDist = min(vUv * uResolution, (1.0 - vUv) * uResolution);
  float edgeMask = uFade > 0.001
    ? smoothstep(0.0, fadePx, edgeDist.x) * smoothstep(0.0, fadePx, edgeDist.y)
    : 1.0;

  gl_FragColor = vec4(finalColor, finalAlpha * edgeMask);
}
`;

export default function FlowGallery({
  items,
  tileWidth = 172,
  gap = 12,
  borderRadius = 8,
  curvature = 0.9,
  speed = 14,
  smudge = 1.05,
  brushSize = 84,
  hoverDelay = 320,
  lift = 52,
  opacity = 1,
  fade = 0.14,
  grayscale = false,
  dark = true,
  className = "",
  style,
  children,
}: FlowGalleryProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [activeItem, setActiveItem] = useState<FlowGalleryItem | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || items.length === 0) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth <= 767 || window.matchMedia("(pointer: coarse)").matches;
    const effectiveSpeed = reducedMotion ? 0 : speed;
    const effectiveSmudge = reducedMotion || isMobile ? 0 : smudge;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: isMobile ? "low-power" : "high-performance",
      });
    } catch {
      queueMicrotask(() => setFallbackMode(true));
      return;
    }

    renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.4));

    // Build crisp multi-column texture atlas from all real item images (lighter cells on mobile)
    const atlasCols = Math.max(1, Math.ceil(Math.sqrt(items.length)));
    const atlasRows = Math.ceil(items.length / atlasCols);
    const cellW = isMobile ? 320 : items.length > 12 ? 440 : 480;
    const cellH = isMobile ? 200 : items.length > 12 ? 275 : 300; // exact 8:5 card ratio
    const atlasCanvas = document.createElement("canvas");
    atlasCanvas.width = atlasCols * cellW;
    atlasCanvas.height = atlasRows * cellH;
    const actx = atlasCanvas.getContext("2d");

    if (actx) {
      actx.fillStyle = dark ? "#161113" : "#e5e0d7";
      actx.fillRect(0, 0, atlasCanvas.width, atlasCanvas.height);
    }

    const atlasTexture = new THREE.CanvasTexture(atlasCanvas);
    atlasTexture.colorSpace = THREE.SRGBColorSpace;
    atlasTexture.minFilter = THREE.LinearFilter;
    atlasTexture.magFilter = THREE.LinearFilter;
    atlasTexture.generateMipmaps = false;

    let disposed = false;
    let atlasUploadPending = false;
    let atlasUploadTimer = 0;
    const flushAtlasUpload = () => {
      atlasUploadPending = false;
      atlasUploadTimer = 0;
      if (!disposed) atlasTexture.needsUpdate = true;
    };
    const scheduleAtlasUpload = () => {
      if (atlasUploadPending) return;
      atlasUploadPending = true;
      atlasUploadTimer = window.setTimeout(flushAtlasUpload, 60);
    };

    items.forEach((item, index) => {
      const img = new window.Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        if (disposed || !actx) return;
        const c = index % atlasCols;
        const r = Math.floor(index / atlasCols);
        const dx = c * cellW;
        const dy = r * cellH;
        const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
        const tr = cellW / cellH;
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;
        if (ir > tr) {
          sw = img.naturalHeight * tr;
          sx = (img.naturalWidth - sw) * 0.5;
        } else {
          sh = img.naturalWidth / tr;
          const posY = item.positionY ?? 0.5;
          sy = Math.max(0, Math.min(img.naturalHeight - sh, (img.naturalHeight - sh) * posY));
        }
        actx.drawImage(img, sx, sy, sw, sh, dx, dy, cellW, cellH);
        scheduleAtlasUpload();
      };
      img.src = item.src;
    });

    // Ping-pong fluid smudge render targets (UnsignedByteType for universal WebGL compatibility)
    const fluidOpts: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };
    let rtA = new THREE.WebGLRenderTarget(160, 96, fluidOpts);
    let rtB = new THREE.WebGLRenderTarget(160, 96, fluidOpts);

    // Clear both fluid targets to neutral (0.5, 0.5) = zero velocity
    const clearColor = new THREE.Color(0.5, 0.5, 0.0);
    renderer.setRenderTarget(rtA);
    renderer.setClearColor(clearColor, 1);
    renderer.clear();
    renderer.setRenderTarget(rtB);
    renderer.clear();
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 0);

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const fluidUniforms = {
      uPrev: { value: rtA.texture },
      uResolution: { value: new THREE.Vector2(800, 260) },
      uPointer: { value: new THREE.Vector2(-10, -10) },
      uVelocity: { value: new THREE.Vector2(0, 0) },
      uBrushSize: { value: brushSize },
      uSmudge: { value: effectiveSmudge },
      uDt: { value: 0.016 },
    };
    const fluidScene = new THREE.Scene();
    const fluidMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: FLUID_FRAG,
      uniforms: fluidUniforms,
      depthTest: false,
      depthWrite: false,
    });
    fluidScene.add(new THREE.Mesh(quadGeo, fluidMat));

    const wallUniforms = {
      uAtlas: { value: atlasTexture },
      uFluid: { value: rtA.texture },
      uResolution: { value: new THREE.Vector2(800, 260) },
      uAtlasGrid: { value: new THREE.Vector2(atlasCols, atlasRows) },
      uItemCount: { value: items.length },
      uTileW: { value: tileWidth },
      uTileH: { value: tileWidth * 0.625 },
      uGap: { value: gap },
      uRadius: { value: borderRadius },
      uCurvature: { value: curvature },
      uScrollY: { value: 0 },
      uOpacity: { value: opacity },
      uFade: { value: fade },
      uGrayscale: { value: grayscale ? 1 : 0 },
      uDark: { value: dark ? 1 : 0 },
      uSmudge: { value: effectiveSmudge },
      uFocusCell: { value: new THREE.Vector2(-999, -999) },
      uFocusAmount: { value: 0 },
      uLift: { value: lift },
    };
    const wallScene = new THREE.Scene();
    const wallMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: WALL_FRAG,
      uniforms: wallUniforms,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
    wallScene.add(new THREE.Mesh(quadGeo, wallMat));

    let width = host.clientWidth || 800;
    let height = host.clientHeight || 260;

    const getResponsiveTileW = (w: number) => {
      if (w < 460) return Math.min(tileWidth, Math.max(118, (w - gap * 2) / 2.2));
      if (w < 680) return Math.min(tileWidth, Math.max(134, (w - gap * 3) / 3.2));
      return tileWidth;
    };

    const syncSize = () => {
      width = Math.max(1, host.clientWidth);
      height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      fluidUniforms.uResolution.value.set(width, height);
      wallUniforms.uResolution.value.set(width, height);
      const tw = getResponsiveTileW(width);
      wallUniforms.uTileW.value = tw;
      wallUniforms.uTileH.value = tw * 0.625;
    };
    syncSize();

    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    // Interactive pointer, fluid velocity, drag-to-scroll & hover-delay focus state
    const state = {
      scrollY: -height * 0.16, // centers the lead Gelora Bung Tomo card neatly on initial load
      dragVelY: 0,
      dragging: false,
      pointerId: -1,
      lastClientX: 0,
      lastClientY: 0,
      pointerIn: false,
      nx: 0.5,
      ny: 0.5,
      vx: 0,
      vy: 0,
      hoverCol: -999,
      hoverRow: -999,
      hoverStartMs: 0,
      focusAmount: 0,
      focusCol: -999,
      focusRow: -999,
      activeIdx: -1,
      pauseMix: 0,
    };

    const pickItemIndex = (col: number, row: number, totalCols: number) => {
      const centerCol = Math.floor(totalCols * 0.5);
      const shiftedCol = col - centerCol;
      const raw = shiftedCol * 4 + row;
      return ((raw % items.length) + items.length) % items.length;
    };

    const hitTestCell = (nx: number, ny: number) => {
      const tw = wallUniforms.uTileW.value;
      const th = wallUniforms.uTileH.value;
      const px = nx * 2 - 1;
      const py = (1 - ny) * 2 - 1;
      const r2 = px * px + py * 0.75 * (py * 0.75);
      const curveFactor = 1 - curvature * 0.145 * r2;
      const cu = 0.5 + px * curveFactor * 0.5;
      const cv = 0.5 + py * curveFactor * 0.5;

      const pitchX = tw + gap;
      const pitchY = th + gap;
      const totalCols = Math.max(2, Math.floor((width + gap) / pitchX));
      const wallW = totalCols * pitchX - gap;
      const originX = (width - wallW) * 0.5;

      const wallX = cu * width;
      const wallY = cv * height;
      const col = Math.floor((wallX - originX + gap * 0.5) / pitchX);
      const colPhase = (Math.abs(col) % 2) * (pitchY * 0.48);
      const row = Math.floor((wallY + state.scrollY + colPhase) / pitchY);
      return { col, row, totalCols };
    };

    const onPointerDown = (e: PointerEvent) => {
      state.dragging = true;
      state.pointerId = e.pointerId;
      state.lastClientX = e.clientX;
      state.lastClientY = e.clientY;
      state.hoverCol = -999;
      state.hoverRow = -999;
      setIsDragging(true);
      try {
        host.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      const dx = e.clientX - state.lastClientX;
      const dy = e.clientY - state.lastClientY;
      state.lastClientX = e.clientX;
      state.lastClientY = e.clientY;

      state.pointerIn = true;
      state.nx = nx;
      state.ny = ny;
      // Inject normalized fluid velocity into WebGL smudge shader (Y inverted for GL UV)
      state.vx = Math.max(-1, Math.min(1, dx / 22));
      state.vy = Math.max(-1, Math.min(1, -dy / 22));

      if (state.dragging && state.pointerId === e.pointerId) {
        state.scrollY -= dy * 1.15;
        state.dragVelY = -dy * 24;
        return;
      }

      const hit = hitTestCell(nx, ny);
      if (hit.col !== state.hoverCol || hit.row !== state.hoverRow) {
        state.hoverCol = hit.col;
        state.hoverRow = hit.row;
        state.hoverStartMs = performance.now();
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (state.pointerId === e.pointerId) {
        state.dragging = false;
        state.pointerId = -1;
        setIsDragging(false);
      }
    };

    const onPointerLeave = () => {
      state.pointerIn = false;
      state.hoverCol = -999;
      state.hoverRow = -999;
      state.vx = 0;
      state.vy = 0;
      if (state.activeIdx !== -1) {
        state.activeIdx = -1;
        setActiveItem(null);
      }
    };

    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerup", onPointerUp);
    host.addEventListener("pointercancel", onPointerUp);
    host.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    let lastTs = performance.now();
    let isVisible = true;

    let fluidActiveFrames = 0;

    const renderFrame = (now: number) => {
      rafId = 0;
      if (disposed || !isVisible || document.hidden) return;
      rafId = requestAnimationFrame(renderFrame);
      const dt = Math.min(0.05, Math.max(0.004, (now - lastTs) / 1000));
      lastTs = now;

      // Determine whether pointer lingered past hoverDelay to pause drift & lift card
      const lingered =
        state.pointerIn &&
        !state.dragging &&
        state.hoverCol !== -999 &&
        now - state.hoverStartMs >= hoverDelay;

      const targetFocus = lingered ? 1 : 0;
      state.focusAmount += (targetFocus - state.focusAmount) * Math.min(1, dt * 8.5);
      state.pauseMix += ((lingered ? 1 : 0) - state.pauseMix) * Math.min(1, dt * 6.5);

      if (lingered) {
        state.focusCol = state.hoverCol;
        state.focusRow = state.hoverRow;
        const tw = wallUniforms.uTileW.value;
        const totalCols = Math.max(2, Math.floor((width + gap) / (tw + gap)));
        const idx = pickItemIndex(state.focusCol, state.focusRow, totalCols);
        if (idx !== state.activeIdx) {
          state.activeIdx = idx;
          setActiveItem(items[idx] ?? null);
        }
      } else if (state.focusAmount < 0.08 && state.activeIdx !== -1) {
        state.activeIdx = -1;
        setActiveItem(null);
      }

      // Advance continuous vertical drift + drag inertia
      if (!state.dragging) {
        state.scrollY += (effectiveSpeed * (1 - state.pauseMix) + state.dragVelY) * dt;
        state.dragVelY *= Math.pow(0.06, dt);
      }

      // Pass 1: Fluid paint smudge simulation (skip completely on mobile or after idle decay)
      if (effectiveSmudge > 0.001) {
        if (state.pointerIn || Math.abs(state.vx) > 0.002 || Math.abs(state.vy) > 0.002) {
          fluidActiveFrames = 48;
        }
        if (fluidActiveFrames > 0) {
          fluidActiveFrames -= 1;
          fluidUniforms.uPrev.value = rtA.texture;
          fluidUniforms.uPointer.value.set(state.pointerIn ? state.nx : -10, state.pointerIn ? 1 - state.ny : -10);
          fluidUniforms.uVelocity.value.set(state.vx, state.vy);
          fluidUniforms.uDt.value = dt;
          state.vx *= 0.65;
          state.vy *= 0.65;

          renderer.setRenderTarget(rtB);
          renderer.render(fluidScene, orthoCam);

          const tmp = rtA;
          rtA = rtB;
          rtB = tmp;
        }
      }

      // Pass 2: Main 3D-curved Flow Gallery render
      wallUniforms.uFluid.value = rtA.texture;
      wallUniforms.uScrollY.value = state.scrollY;
      wallUniforms.uFocusCell.value.set(state.focusCol, state.focusRow);
      wallUniforms.uFocusAmount.value = state.focusAmount;

      renderer.setRenderTarget(null);
      renderer.render(wallScene, orthoCam);
    };

    const startLoop = () => {
      if (!rafId && !disposed && isVisible && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(renderFrame);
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

    const onVisChange = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisChange);

    startLoop();

    return () => {
      disposed = true;
      window.clearTimeout(atlasUploadTimer);
      cancelAnimationFrame(rafId);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisChange);
      ro.disconnect();
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerUp);
      host.removeEventListener("pointerleave", onPointerLeave);
      rtA.dispose();
      rtB.dispose();
      atlasTexture.dispose();
      quadGeo.dispose();
      fluidMat.dispose();
      wallMat.dispose();
      renderer.dispose();
    };
  }, [items, tileWidth, gap, borderRadius, curvature, speed, smudge, brushSize, hoverDelay, lift, opacity, fade, grayscale, dark]);

  if (fallbackMode) {
    return (
      <div className={`flow-gallery flow-gallery--fallback ${className}`.trim()} style={style}>
        <div className="flow-gallery-fallback-grid">
          {items.slice(0, 8).map((item) => (
            <div key={item.src} className="flow-gallery-fallback-tile">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.src} alt={item.title ?? ""} />
            </div>
          ))}
        </div>
        {children ? <div className="flow-gallery-center">{children}</div> : null}
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={`flow-gallery${isDragging ? " is-dragging" : ""} ${className}`.trim()}
      style={style}
      aria-label="Interactive curved flow gallery of personal milestones and moments"
    >
      <canvas ref={canvasRef} className="flow-gallery-canvas" />
      {children ? <div className="flow-gallery-center">{children}</div> : null}
      <div className={`flow-gallery-title-pill${activeItem?.title ? " is-visible" : ""}`} aria-live="polite">
        <span>{activeItem?.title ?? ""}</span>
      </div>
    </div>
  );
}
