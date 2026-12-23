"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import styles from "./LightPillar.module.css";

type Quality = "low" | "medium" | "high";

type LightPillarProps = {
  redColor?: string;
  blueColor?: string;
  colorProgressRef: { current: number };
  intensity?: number;
  rotationSpeed?: number;
  glowAmount?: number;
  pillarWidth?: number;
  pillarHeight?: number;
  noiseIntensity?: number;
  pillarRotation?: number;
  quality?: Quality;
  className?: string;
};

const qualitySettings = {
  low: { iterations: 24, waves: 1, pixelRatio: 0.5, precision: "mediump", step: 1.5 },
  medium: { iterations: 40, waves: 2, pixelRatio: 0.65, precision: "mediump", step: 1.2 },
  high: { iterations: 80, waves: 4, pixelRatio: 1, precision: "highp", step: 1 },
} as const;

export default function LightPillar({
  redColor = "#E95148",
  blueColor = "#6B8DFF",
  colorProgressRef,
  intensity = 0.9,
  rotationSpeed = 0.22,
  glowAmount = 0.005,
  pillarWidth = 3,
  pillarHeight = 0.4,
  noiseIntensity = 0.35,
  pillarRotation = 0,
  quality = "medium",
  className = "",
}: LightPillarProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const frameRef = useRef<number | null>(null);
  const timeRef = useRef(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isMobile = window.matchMedia("(max-width: 767px)").matches;
    const effectiveQuality: Quality = isMobile ? "low" : quality;
    const settings = qualitySettings[effectiveQuality];
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, settings.pixelRatio));
    renderer.setSize(width, height);
    renderer.domElement.setAttribute("aria-hidden", "true");
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      precision ${settings.precision} float;
      uniform float uTime;
      uniform vec2 uResolution;
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform float uIntensity;
      uniform float uGlowAmount;
      uniform float uPillarWidth;
      uniform float uPillarHeight;
      uniform float uNoiseIntensity;
      uniform float uRotCos;
      uniform float uRotSin;
      uniform float uPillarRotCos;
      uniform float uPillarRotSin;
      uniform float uWaveSin;
      uniform float uWaveCos;
      varying vec2 vUv;
      const float STEP_MULT = ${settings.step.toFixed(1)};
      const int MAX_ITER = ${settings.iterations};
      const int WAVE_ITER = ${settings.waves};

      void main() {
        vec2 uv = (vUv * 2.0 - 1.0) * vec2(uResolution.x / uResolution.y, 1.0);
        uv = vec2(uPillarRotCos * uv.x - uPillarRotSin * uv.y, uPillarRotSin * uv.x + uPillarRotCos * uv.y);
        vec3 ro = vec3(0.0, 0.0, -10.0);
        vec3 rd = normalize(vec3(uv, 1.0));
        vec3 col = vec3(0.0);
        float t = 0.1;

        for (int i = 0; i < MAX_ITER; i++) {
          vec3 p = ro + rd * t;
          p.xz = vec2(uRotCos * p.x - uRotSin * p.z, uRotSin * p.x + uRotCos * p.z);
          vec3 q = p;
          q.y = p.y * uPillarHeight + uTime;
          float freq = 1.0;
          float amp = 1.0;
          for (int j = 0; j < WAVE_ITER; j++) {
            q.xz = vec2(uWaveCos * q.x - uWaveSin * q.z, uWaveSin * q.x + uWaveCos * q.z);
            q += cos(q.zxy * freq - uTime * float(j) * 2.0) * amp;
            freq *= 2.0;
            amp *= 0.5;
          }
          float d = length(cos(q.xz)) - 0.2;
          float bound = length(p.xz) - uPillarWidth;
          float h = max(4.0 - abs(d - bound), 0.0);
          d = max(d, bound) + h * h * 0.0625 / 4.0;
          d = abs(d) * 0.15 + 0.01;
          float grad = clamp((p.x + uPillarWidth) / (2.0 * uPillarWidth), 0.0, 1.0);
          col += mix(uBottomColor, uTopColor, grad) / d;
          t += d * STEP_MULT;
          if (t > 50.0) break;
        }

        col = tanh(col * uGlowAmount / (uPillarWidth / 3.0));
        col -= fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) / 15.0 * uNoiseIntensity;
        col = clamp(col * uIntensity, 0.0, 1.0);
        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const parseColor = (value: string) => {
      const color = new THREE.Color(value);
      return new THREE.Vector3(color.r, color.g, color.b);
    };
    const red = new THREE.Color(redColor);
    const blue = new THREE.Color(blueColor);
    const topColor = new THREE.Color();
    const bottomColor = new THREE.Color();
    const rotation = (pillarRotation * Math.PI) / 180;
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uTopColor: { value: parseColor(redColor) },
        uBottomColor: { value: parseColor(redColor) },
        uIntensity: { value: intensity },
        uGlowAmount: { value: glowAmount },
        uPillarWidth: { value: pillarWidth },
        uPillarHeight: { value: pillarHeight },
        uNoiseIntensity: { value: noiseIntensity },
        uRotCos: { value: 1 },
        uRotSin: { value: 0 },
        uPillarRotCos: { value: Math.cos(rotation) },
        uPillarRotSin: { value: Math.sin(rotation) },
        uWaveSin: { value: Math.sin(0.4) },
        uWaveCos: { value: Math.cos(0.4) },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    materialRef.current = material;
    const geometry = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(geometry, material));

    const render = () => {
      const currentMaterial = materialRef.current;
      const currentRenderer = rendererRef.current;
      if (!currentMaterial || !currentRenderer) return;
      const progress = THREE.MathUtils.clamp(colorProgressRef.current, 0, 2);
      topColor.lerpColors(blue, red, Math.min(progress, 1));
      bottomColor.lerpColors(blue, red, Math.max(0, progress - 1));
      currentMaterial.uniforms.uTopColor.value.set(topColor.r, topColor.g, topColor.b);
      currentMaterial.uniforms.uBottomColor.value.set(bottomColor.r, bottomColor.g, bottomColor.b);
      timeRef.current += 0.016 * rotationSpeed;
      currentMaterial.uniforms.uTime.value = timeRef.current;
      currentMaterial.uniforms.uRotCos.value = Math.cos(timeRef.current * 0.3);
      currentMaterial.uniforms.uRotSin.value = Math.sin(timeRef.current * 0.3);
      currentRenderer.render(scene, camera);
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        frameRef.current = requestAnimationFrame(render);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = Math.max(container.clientWidth, 1);
      const nextHeight = Math.max(container.clientHeight, 1);
      renderer.setSize(nextWidth, nextHeight);
      material.uniforms.uResolution.value.set(nextWidth, nextHeight);
    });
    resizeObserver.observe(container);
    render();

    return () => {
      resizeObserver.disconnect();
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (container.contains(renderer.domElement)) container.removeChild(renderer.domElement);
      rendererRef.current = null;
      materialRef.current = null;
      frameRef.current = null;
    };
  }, [blueColor, colorProgressRef, glowAmount, intensity, noiseIntensity, pillarHeight, pillarRotation, pillarWidth, quality, redColor, rotationSpeed]);

  return <div ref={containerRef} className={`${styles.lightPillar} ${className}`} aria-hidden="true" />;
}
