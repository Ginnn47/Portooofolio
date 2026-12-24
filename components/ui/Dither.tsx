"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import * as THREE from "three";
import { gsap } from "@/lib/motion/gsap";

export type DitherMode = "bayer" | "bayer4" | "bayer8" | "noise";
export type DitherMouseEffect = "ripple" | "repel" | "none";

export type DitherProps = {
  waveColor?: string;
  backgroundColor?: string;
  palette?: readonly string[];
  accentPalette?: readonly string[];
  ditherMode?: DitherMode;
  colorNum?: number;
  pixelSize?: number;
  waveSpeed?: number;
  waveFrequency?: number;
  waveAmplitude?: number;
  scale?: number;
  contrast?: number;
  brightness?: number;
  mouseEffect?: DitherMouseEffect;
  mouseRadius?: number;
  mouseStrength?: number;
  trail?: number;
  clickRipple?: boolean;
  intro?: boolean;
  disableAnimation?: boolean;
  enableMouseInteraction?: boolean;
  scrollParallax?: number;
  className?: string;
  style?: CSSProperties;
};

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 vUv;

uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uWaveColor;
uniform vec3 uBackgroundColor;
uniform vec3 uPalette[12];
uniform int uPaletteCount;
uniform vec3 uAccentPalette[6];
uniform int uAccentCount;
uniform float uColorNum;
uniform float uPixelSize;
uniform float uWaveSpeed;
uniform float uWaveFrequency;
uniform float uWaveAmplitude;
uniform float uScale;
uniform float uContrast;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform float uMouseRadius;
uniform float uMouseStrength;
uniform int uMouseEffect;
uniform vec2 uClickPos;
uniform float uClickAge;
uniform float uIntro;
uniform float uBrightness;
uniform int uDitherMode;

vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
vec2 fade(vec2 t) { return t * t * t * (t * (t * 6.0 - 15.0) + 10.0); }

float cnoise(vec2 P) {
  vec4 Pi = floor(P.xyxy) + vec4(0.0, 0.0, 1.0, 1.0);
  vec4 Pf = fract(P.xyxy) - vec4(0.0, 0.0, 1.0, 1.0);
  Pi = mod289(Pi);
  vec4 ix = Pi.xzxz;
  vec4 iy = Pi.yyww;
  vec4 fx = Pf.xzxz;
  vec4 fy = Pf.yyww;
  vec4 i = permute(permute(ix) + iy);
  vec4 gx = fract(i * (1.0 / 41.0)) * 2.0 - 1.0;
  vec4 gy = abs(gx) - 0.5;
  vec4 tx = floor(gx + 0.5);
  gx = gx - tx;
  vec2 g00 = vec2(gx.x, gy.x);
  vec2 g10 = vec2(gx.y, gy.y);
  vec2 g01 = vec2(gx.z, gy.z);
  vec2 g11 = vec2(gx.w, gy.w);
  vec4 norm = taylorInvSqrt(vec4(dot(g00, g00), dot(g01, g01), dot(g10, g10), dot(g11, g11)));
  g00 *= norm.x;
  g01 *= norm.y;
  g10 *= norm.z;
  g11 *= norm.w;
  float n00 = dot(g00, vec2(fx.x, fy.x));
  float n10 = dot(g10, vec2(fx.y, fy.y));
  float n01 = dot(g01, vec2(fx.z, fy.z));
  float n11 = dot(g11, vec2(fx.w, fy.w));
  vec2 fade_xy = fade(Pf.xy);
  vec2 n_x = mix(vec2(n00, n01), vec2(n10, n11), fade_xy.x);
  return 2.3 * mix(n_x.x, n_x.y, fade_xy.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 1.0;
  float freq = uWaveFrequency;
  for (int i = 0; i < 4; i++) {
    value += amp * abs(cnoise(p));
    p *= freq;
    amp *= uWaveAmplitude;
  }
  return value;
}

float pattern(vec2 p) {
  vec2 p2 = p - uTime * uWaveSpeed;
  return fbm(p + fbm(p2));
}

const float bayerMatrix8x8[64] = float[64](
   0.0/64.0, 48.0/64.0, 12.0/64.0, 60.0/64.0,  3.0/64.0, 51.0/64.0, 15.0/64.0, 63.0/64.0,
  32.0/64.0, 16.0/64.0, 44.0/64.0, 28.0/64.0, 35.0/64.0, 19.0/64.0, 47.0/64.0, 31.0/64.0,
   8.0/64.0, 56.0/64.0,  4.0/64.0, 52.0/64.0, 11.0/64.0, 59.0/64.0,  7.0/64.0, 55.0/64.0,
  40.0/64.0, 24.0/64.0, 36.0/64.0, 20.0/64.0, 43.0/64.0, 27.0/64.0, 39.0/64.0, 23.0/64.0,
   2.0/64.0, 50.0/64.0, 14.0/64.0, 62.0/64.0,  1.0/64.0, 49.0/64.0, 13.0/64.0, 61.0/64.0,
  34.0/64.0, 18.0/64.0, 46.0/64.0, 30.0/64.0, 33.0/64.0, 17.0/64.0, 45.0/64.0, 29.0/64.0,
  10.0/64.0, 58.0/64.0,  6.0/64.0, 54.0/64.0,  9.0/64.0, 57.0/64.0,  5.0/64.0, 53.0/64.0,
  42.0/64.0, 26.0/64.0, 38.0/64.0, 22.0/64.0, 41.0/64.0, 25.0/64.0, 37.0/64.0, 21.0/64.0
);

float bayer4(vec2 coord) {
  int x = int(mod(coord.x, 4.0));
  int y = int(mod(coord.y, 4.0));
  return bayerMatrix8x8[(y * 2) * 8 + (x * 2)];
}

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float getThreshold(vec2 pixelCoord) {
  if (uDitherMode == 1) {
    return bayer4(pixelCoord);
  }
  if (uDitherMode == 2) {
    return hash21(pixelCoord + fract(uTime * 0.1));
  }
  int x = int(mod(pixelCoord.x, 8.0));
  int y = int(mod(pixelCoord.y, 8.0));
  return bayerMatrix8x8[y * 8 + x];
}

vec3 samplePalette(float t) {
  if (uPaletteCount <= 1) {
    return mix(uBackgroundColor, uWaveColor, t);
  }
  float scaled = clamp(t, 0.0, 1.0) * float(uPaletteCount - 1);
  int idx = int(floor(scaled));
  float frac = scaled - float(idx);
  vec3 c0 = uPalette[0];
  vec3 c1 = uPalette[0];
  for (int i = 0; i < 12; i++) {
    if (i == idx) c0 = uPalette[i];
    if (i == min(idx + 1, uPaletteCount - 1)) c1 = uPalette[i];
  }
  return mix(c0, c1, frac);
}

vec3 sampleAccent(float t) {
  float scaled = clamp(t, 0.0, 1.0) * float(uAccentCount - 1);
  int idx = int(floor(scaled));
  float frac = scaled - float(idx);
  vec3 c0 = uAccentPalette[0];
  vec3 c1 = uAccentPalette[0];
  for (int i = 0; i < 6; i++) {
    if (i == idx) c0 = uAccentPalette[i];
    if (i == min(idx + 1, uAccentCount - 1)) c1 = uAccentPalette[i];
  }
  return mix(c0, c1, frac);
}

void main() {
  float px = max(uPixelSize, 1.0);
  vec2 cellCoord = floor(gl_FragCoord.xy / px);
  vec2 snappedUv = (cellCoord * px + 0.5 * px) / uResolution;

  float aspect = uResolution.x / max(uResolution.y, 1.0);
  vec2 uv = (snappedUv - 0.5) / max(uScale, 0.05);
  uv.x *= aspect;

  float f = pattern(uv);

  if (uMouseEffect != 0 && uMouseActive > 0.001) {
    vec2 mousePos = (uMouse - 0.5) / max(uScale, 0.05);
    mousePos.x *= aspect;
    float dist = length(uv - mousePos);
    float falloff = smoothstep(uMouseRadius, 0.0, dist);
    if (uMouseEffect == 1) {
      float wave = sin(dist * 28.0 - uTime * 5.2) * 0.5 + 0.5;
      f += falloff * wave * uMouseStrength * 0.55 * uMouseActive;
    } else if (uMouseEffect == 2) {
      f -= falloff * uMouseStrength * 0.45 * uMouseActive;
    }
  }

  if (uClickAge >= 0.0 && uClickAge < 1.6) {
    vec2 clickPos = (uClickPos - 0.5) / max(uScale, 0.05);
    clickPos.x *= aspect;
    float cDist = length(uv - clickPos);
    float ringR = uClickAge * 0.85;
    float ring = exp(-pow((cDist - ringR) / 0.12, 2.0)) * (1.0 - uClickAge / 1.6);
    f += ring * 0.65 * uMouseStrength;
  }

  // Shape tonal field so all 4 palette stops distribute cleanly across shadows, midtones, and wave crests.
  f = clamp(f * 0.68 + 0.08 + uBrightness, 0.0, 1.0);
  f = clamp((f - 0.5) * uContrast + 0.5, 0.0, 1.0);
  f *= uIntro;

  float threshold = getThreshold(cellCoord) - 0.5;
  float levels = max(uColorNum - 1.0, 1.0);
  float stepSize = 1.0 / levels;
  float dithered = clamp(f + threshold * stepSize, 0.0, 1.0);
  float quantized = floor(dithered * levels + 0.5) / levels;

  vec3 color = samplePalette(quantized);
  gl_FragColor = vec4(color, 1.0);
}
`;

// Parse sRGB hex directly into normalized RGB without Three.js linear conversion so ShaderMaterial matches exact palette hexes.
function parseHexColor(hex: string): THREE.Vector3 {
  const clean = hex.trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num) || full.length !== 6) {
    return new THREE.Vector3(0.031, 0.137, 0.059);
  }
  return new THREE.Vector3(((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255);
}

export default function Dither({
  waveColor = "#A10F0F",
  backgroundColor = "#0a0a0c",
  palette,
  accentPalette,
  ditherMode = "bayer",
  colorNum = 3,
  pixelSize = 1,
  waveSpeed = 0.055,
  waveFrequency = 3,
  waveAmplitude = 0.3,
  scale = 1,
  contrast = 1,
  brightness = 0.09,
  mouseEffect = "ripple",
  mouseRadius = 0.3,
  mouseStrength = 0.8,
  trail = 0.25,
  clickRipple = false,
  intro = false,
  disableAnimation = false,
  enableMouseInteraction = true,
  scrollParallax = 0,
  className = "",
  style,
}: DitherProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);

  // Defer WebGL context creation for off-screen Dither strips until within 320px of viewport
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    if (rect.top < window.innerHeight + 320 && rect.bottom > -320) {
      setNearViewport(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          io.disconnect();
        }
      },
      { rootMargin: "320px 0px" },
    );
    io.observe(container);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const layer = containerRef.current;
    const trigger = layer?.parentElement;
    if (!scrollParallax || !layer || !trigger) return;

    const media = gsap.matchMedia();
    media.add({
      wide: "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
      narrow: "(max-width: 767px) and (prefers-reduced-motion: no-preference)",
    }, ({ conditions }) => {
      const travel = scrollParallax * (conditions?.wide ? 1 : 0.55);
      // Extend the top edge so the texture still fills its clipped parent as it moves.
      gsap.set(layer, { top: -travel, height: "auto" });
      gsap.fromTo(layer, { y: 0 }, {
        y: travel,
        ease: "none",
        scrollTrigger: { trigger, start: "clamp(top bottom)", end: "clamp(bottom top)", scrub: 0.3 },
      });
    });
    return () => media.revert();
  }, [scrollParallax]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !nearViewport) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const isNarrow = window.innerWidth <= 767;
    const shouldAnimate = !disableAnimation && !prefersReducedMotion;
    const allowMouse = enableMouseInteraction && !coarsePointer;
    const effectivePixelSize = isNarrow ? Math.max(pixelSize, 2) : Math.max(pixelSize, 1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        powerPreference: "low-power",
        preserveDrawingBuffer: false,
      });
    } catch {
      return;
    }

    const dpr = 1;
    renderer.setPixelRatio(dpr);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const mouseEffectIndex = mouseEffect === "ripple" ? 1 : mouseEffect === "repel" ? 2 : 0;
    const ditherModeIndex = ditherMode === "bayer4" ? 1 : ditherMode === "noise" ? 2 : 0;

    const cleanPalette = (palette ?? []).filter(Boolean).slice(0, 12);
    const paletteVecs = Array.from({ length: 12 }, (_, idx) =>
      parseHexColor(cleanPalette[idx] ?? (idx === 0 ? backgroundColor : waveColor)),
    );
    const cleanAccent = (accentPalette ?? []).filter(Boolean).slice(0, 6);
    const accentVecs = Array.from({ length: 6 }, (_, idx) =>
      parseHexColor(cleanAccent[idx] ?? waveColor),
    );

    const uniforms = {
      uResolution: { value: new THREE.Vector2(1, 1) },
      uTime: { value: 4.2 },
      uWaveColor: { value: parseHexColor(waveColor) },
      uBackgroundColor: { value: parseHexColor(backgroundColor) },
      uPalette: { value: paletteVecs },
      uPaletteCount: { value: cleanPalette.length > 1 ? cleanPalette.length : 0 },
      uAccentPalette: { value: accentVecs },
      uAccentCount: { value: cleanAccent.length > 1 ? cleanAccent.length : 0 },
      uColorNum: { value: colorNum },
      uPixelSize: { value: effectivePixelSize * dpr },
      uWaveSpeed: { value: waveSpeed },
      uWaveFrequency: { value: waveFrequency },
      uWaveAmplitude: { value: waveAmplitude },
      uScale: { value: scale },
      uContrast: { value: contrast },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseActive: { value: 0 },
      uMouseRadius: { value: mouseRadius },
      uMouseStrength: { value: mouseStrength },
      uMouseEffect: { value: mouseEffectIndex },
      uClickPos: { value: new THREE.Vector2(0.5, 0.5) },
      uClickAge: { value: -1 },
      uIntro: { value: intro && !prefersReducedMotion ? 0.15 : 1 },
      uBrightness: { value: brightness },
      uDitherMode: { value: ditherModeIndex },
    };

    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      depthWrite: false,
      depthTest: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const resize = () => {
      const width = Math.max(container.clientWidth, 1);
      const height = Math.max(container.clientHeight, 1);
      renderer.setSize(width, height, false);
      uniforms.uResolution.value.set(width * dpr, height * dpr);
      uniforms.uPixelSize.value = effectivePixelSize * dpr;
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let targetMouseActive = 0;
    const targetMouse = new THREE.Vector2(0.5, 0.5);
    const clampedTrail = Math.min(Math.max(trail, 0), 1);
    const pointerLerp = 0.22 - clampedTrail * 0.165;
    const activeDecay = 0.12 - clampedTrail * 0.085;

    const pointerUv = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const bounds = scrollParallax ? container.parentElement?.getBoundingClientRect() ?? rect : rect;
      const inside =
        event.clientX >= bounds.left &&
        event.clientX <= bounds.right &&
        event.clientY >= bounds.top &&
        event.clientY <= bounds.bottom;
      return {
        inside,
        x: (event.clientX - rect.left) / Math.max(rect.width, 1),
        y: 1 - (event.clientY - rect.top) / Math.max(rect.height, 1),
      };
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!allowMouse || mouseEffectIndex === 0) return;
      const { inside, x, y } = pointerUv(event);
      if (!inside) {
        targetMouseActive = 0;
        return;
      }
      targetMouse.set(x, y);
      targetMouseActive = 1;
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!clickRipple || !allowMouse) return;
      const { inside, x, y } = pointerUv(event);
      if (!inside) return;
      uniforms.uClickPos.value.set(x, y);
      uniforms.uClickAge.value = 0;
    };

    const handlePointerLeave = () => {
      targetMouseActive = 0;
    };

    if (allowMouse && (mouseEffectIndex !== 0 || clickRipple)) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      window.addEventListener("pointerleave", handlePointerLeave, { passive: true });
    }

    let isVisible = true;
    let rafId = 0;
    let lastTime = performance.now();
    const needsLoop = shouldAnimate || (allowMouse && (mouseEffectIndex !== 0 || clickRipple));

    renderer.render(scene, camera);

    const animate = (now: number) => {
      rafId = 0;
      if (!isVisible || document.hidden) return;
      rafId = requestAnimationFrame(animate);
      const delta = Math.min(now - lastTime, 50);
      lastTime = now;
      const stepSeconds = delta / 1000;

      if (shouldAnimate) {
        uniforms.uTime.value += stepSeconds;
      }
      if (uniforms.uIntro.value < 1) {
        uniforms.uIntro.value = Math.min(1, uniforms.uIntro.value + stepSeconds * 1.4);
      }
      if (uniforms.uClickAge.value >= 0) {
        uniforms.uClickAge.value += stepSeconds;
        if (uniforms.uClickAge.value >= 1.6) {
          uniforms.uClickAge.value = -1;
        }
      }
      uniforms.uMouse.value.lerp(targetMouse, pointerLerp);
      uniforms.uMouseActive.value += (targetMouseActive - uniforms.uMouseActive.value) * activeDecay;

      renderer.render(scene, camera);
    };

    const startLoop = () => {
      if (needsLoop && !rafId && isVisible && !document.hidden) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(animate);
      }
    };

    const intersectionObserver = new IntersectionObserver(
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
    intersectionObserver.observe(container);

    const onVisibilityChange = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    startLoop();

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerleave", handlePointerLeave);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    nearViewport,
    waveColor,
    backgroundColor,
    palette,
    accentPalette,
    ditherMode,
    colorNum,
    pixelSize,
    waveSpeed,
    waveFrequency,
    waveAmplitude,
    scale,
    contrast,
    brightness,
    mouseEffect,
    mouseRadius,
    mouseStrength,
    trail,
    clickRipple,
    intro,
    disableAnimation,
    enableMouseInteraction,
    scrollParallax,
  ]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        overflow: "hidden",
        pointerEvents: "none",
        ...style,
      }}
      aria-hidden="true"
    />
  );
}
