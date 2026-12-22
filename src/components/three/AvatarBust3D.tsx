"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

const BUST_COLOR_URL = "/avatar/priyanshu-bust.webp?v=color3";
const BUST_DEPTH_URL = "/avatar/priyanshu-depth.png?v=color3";

useTexture.preload(BUST_COLOR_URL);
useTexture.preload(BUST_DEPTH_URL);

const BUST_PLANE_SIZE = 3.25;

const BUST_VERTEX = /* glsl */ `
  uniform sampler2D uDepthMap;
  uniform float uTime;
  uniform float uPulse;
  uniform float uDepthScale;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vDepth;

  float sampleDepthSmooth(vec2 uv) {
    vec2 texel = vec2(1.0 / 512.0);
    float c  = texture2D(uDepthMap, uv).r;
    float l  = texture2D(uDepthMap, uv - vec2(texel.x, 0.0)).r;
    float r  = texture2D(uDepthMap, uv + vec2(texel.x, 0.0)).r;
    float u  = texture2D(uDepthMap, uv + vec2(0.0, texel.y)).r;
    float d  = texture2D(uDepthMap, uv - vec2(0.0, texel.y)).r;
    return c * 0.44 + (l + r + u + d) * 0.14;
  }

  float evalHeight(vec2 uv) {
    float rawDepth = sampleDepthSmooth(uv);
    float fg = smoothstep(0.02, 0.14, rawDepth);

    vec2 centered = (uv - vec2(0.5, 0.5)) * 2.0;
    float radial = clamp(1.0 - dot(centered, centered) * 0.62, 0.0, 1.0);
    float dome = radial * 0.14 * fg;

    // Gentle natural breathing on lower collar/shoulders
    float chestMask = smoothstep(0.40, 0.12, uv.y) * fg;
    float breathWave = (sin(uTime * 1.35) * 0.5 + 0.5) * 0.026 * chestMask;
    float pulseWave = sin(uv.y * 18.0 - uTime * 14.0) * uPulse * 0.028 * fg;

    return rawDepth * uDepthScale + dome + breathWave + pulseWave;
  }

  void main() {
    vUv = uv;
    float dCenter = sampleDepthSmooth(uv);
    float hCenter = evalHeight(uv);

    vec3 displaced = position;
    float chestMask = smoothstep(0.40, 0.12, uv.y) * smoothstep(0.02, 0.14, dCenter);
    displaced.y += sin(uTime * 1.35) * 0.012 * chestMask;
    displaced.z += hCenter - 0.20;

    float eps = 1.0 / 192.0;
    float hR = evalHeight(uv + vec2(eps, 0.0));
    float hL = evalHeight(uv - vec2(eps, 0.0));
    float hU = evalHeight(uv + vec2(0.0, eps));
    float hD = evalHeight(uv - vec2(0.0, eps));

    float stepWorld = 3.25 * 2.0 * eps;
    vec3 tangentX = normalize(vec3(stepWorld, 0.0, hR - hL));
    vec3 tangentY = normalize(vec3(0.0, stepWorld, hU - hD));
    vec3 localNormal = normalize(cross(tangentX, tangentY));

    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * localNormal);
    vDepth = dCenter;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const BUST_FRAGMENT = /* glsl */ `
  uniform sampler2D uColorMap;
  uniform sampler2D uDepthMap;
  uniform float uTime;
  uniform float uPulse;
  uniform float uOpacity;
  uniform float uIsLight;
  uniform vec2 uPointer;

  varying vec2 vUv;
  varying vec3 vWorldPos;
  varying vec3 vWorldNormal;
  varying float vDepth;

  void main() {
    vec4 tex = texture2D(uColorMap, vUv);
    if (tex.a < 0.02) discard;

    float eps = 1.0 / 384.0;
    float dL = texture2D(uDepthMap, vUv - vec2(eps, 0.0)).r;
    float dR = texture2D(uDepthMap, vUv + vec2(eps, 0.0)).r;
    float dD = texture2D(uDepthMap, vUv - vec2(0.0, eps)).r;
    float dU = texture2D(uDepthMap, vUv + vec2(0.0, eps)).r;

    vec3 detailN = normalize(vec3((dL - dR) * 1.2, (dD - dU) * 1.2, 1.0));
    vec3 N = normalize(mix(normalize(vWorldNormal), detailN, 0.22));
    vec3 V = normalize(cameraPosition - vWorldPos);

    // Steady studio lighting with only very subtle cursor shift
    vec3 keyLight = normalize(vec3(2.4 + uPointer.x * 0.45, 2.4 + uPointer.y * 0.35, 5.0));
    float diffKey = max(dot(N, keyLight), 0.0);
    vec3 H1 = normalize(keyLight + V);
    float specKey = pow(max(dot(N, H1), 0.0), 48.0);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    float leftRimBias = smoothstep(0.58, 0.14, vUv.x);

    vec3 signalLime = mix(vec3(0.824, 1.0, 0.0), vec3(0.32, 0.46, 0.0), uIsLight);
    vec3 coolWhite = vec3(0.96, 0.98, 0.94);

    // Subtle periodic glasses reflection glint
    vec2 glassesCenter = vec2(0.5, 0.575);
    vec2 gDist = (vUv - glassesCenter) * vec2(1.0, 2.3);
    float glassesMask = smoothstep(0.24, 0.14, length(gDist));
    float glintPhase = fract(uTime * 0.20 + 0.35);
    float glintX = -0.3 + glintPhase * 1.6;
    float glintDiag = exp(-abs((vUv.x - vUv.y * 0.35) - glintX) * 38.0);
    float lensGlint = glassesMask * glintDiag * smoothstep(0.0, 0.15, glintPhase) * (1.0 - smoothstep(0.75, 1.0, glintPhase));

    // Click pulse contour wave (only when clicked)
    float clickScanY = 1.08 - fract(uTime * 1.35) * 1.2;
    float clickScanBand = exp(-abs(vUv.y - clickScanY) * 14.0) * uPulse;
    float contourWave = abs(fract((vDepth * 12.0) - uTime * 0.2) - 0.5);
    float contourLine = 1.0 - smoothstep(0.02, 0.055, contourWave);

    // Clean, faithful original natural color
    vec3 color = tex.rgb * (0.94 + diffKey * 0.09);
    color += coolWhite * specKey * 0.09;
    color += coolWhite * lensGlint * 0.16;

    // Gentle rim tie-in along left edge + click pulse glow
    float rimWeight = smoothstep(0.25, 0.72, tex.a);
    float rimIntensity = mix(0.10 + leftRimBias * 0.18, 0.05 + leftRimBias * 0.10, uIsLight);
    color += signalLime * fresnel * (rimIntensity + uPulse * 0.52) * rimWeight;
    color += signalLime * (clickScanBand * 0.30 + contourLine * uPulse * 0.42) * rimWeight;

    gl_FragColor = vec4(color, tex.a * uOpacity);
  }
`;

// Soft studio radial backlight halo with smooth zero-seam radial falloff
const BACKLIGHT_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BACKLIGHT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uPulse;
  uniform float uIsLight;
  varying vec2 vUv;

  void main() {
    float dist = length((vUv - vec2(0.48, 0.50)) * vec2(1.0, 1.06));
    float radialFade = smoothstep(0.48, 0.16, dist);
    float glow = exp(-dist * dist * 6.2) * radialFade;
    float breathe = 0.88 + 0.12 * sin(uTime * 1.35);
    vec3 darkCol = mix(vec3(0.18, 0.24, 0.06), vec3(0.824, 1.0, 0.0), glow * 0.45);
    vec3 lightCol = mix(vec3(0.75, 0.86, 0.32), vec3(0.82, 0.96, 0.12), glow * 0.5);
    vec3 col = mix(darkCol, lightCol, uIsLight);
    float alphaBase = mix(0.18, 0.22, uIsLight);
    gl_FragColor = vec4(col, glow * (alphaBase + uPulse * 0.24) * breathe * uOpacity);
  }
`;

export function AvatarBust3D({
  smoothScroll,
  smoothPointer,
  pulseRef,
  baseYaw = 0,
  isLight = false,
}: {
  smoothScroll: React.MutableRefObject<number>;
  smoothPointer: React.MutableRefObject<THREE.Vector2>;
  pulseRef: React.MutableRefObject<number>;
  baseYaw?: number;
  isLight?: boolean;
}) {
  const bustGroupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const glowMatRef = useRef<THREE.ShaderMaterial>(null);

  const [colorMap, depthMap] = useTexture(
    [BUST_COLOR_URL, BUST_DEPTH_URL],
    ([cMap, dMap]) => {
      cMap.colorSpace = THREE.NoColorSpace;
      cMap.minFilter = THREE.LinearMipmapLinearFilter;
      cMap.magFilter = THREE.LinearFilter;
      cMap.anisotropy = 8;
      cMap.needsUpdate = true;

      dMap.colorSpace = THREE.NoColorSpace;
      dMap.minFilter = THREE.LinearFilter;
      dMap.magFilter = THREE.LinearFilter;
      dMap.generateMipmaps = false;
      dMap.needsUpdate = true;
    }
  );

  const uniforms = useMemo(
    () => ({
      uColorMap: { value: colorMap },
      uDepthMap: { value: depthMap },
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uIsLight: { value: 0 },
      uDepthScale: { value: 0.46 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    [colorMap, depthMap]
  );

  const glowUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uPulse: { value: 0 },
      uIsLight: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const s = smoothScroll.current;
    const pulse = pulseRef.current;
    const px = smoothPointer.current.x;
    const py = smoothPointer.current.y;

    const heroBlend = THREE.MathUtils.smoothstep(s, 0.02, 0.22);
    const waveBlend = THREE.MathUtils.smoothstep(s, 0.72, 0.96);
    const coreOpacity = THREE.MathUtils.lerp(1.0, 0.28, heroBlend) * (1 - waveBlend * 0.7);
    const clampedOpacity = Math.max(0.05, coreOpacity);

    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uPulse.value = pulse;
      matRef.current.uniforms.uOpacity.value = clampedOpacity;
      matRef.current.uniforms.uIsLight.value = isLight ? 1 : 0;
      matRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
    }

    if (glowMatRef.current) {
      glowMatRef.current.uniforms.uTime.value = t;
      glowMatRef.current.uniforms.uOpacity.value = clampedOpacity;
      glowMatRef.current.uniforms.uPulse.value = pulse;
      glowMatRef.current.uniforms.uIsLight.value = isLight ? 1 : 0;
    }

    if (bustGroupRef.current) {
      // Always looking straight ahead with minimal, gentle cursor micro-shift and subtle living poise
      const idleYaw = Math.sin(t * 0.55) * 0.022;
      const idlePitch = Math.sin(t * 0.8) * 0.012;

      bustGroupRef.current.rotation.y = baseYaw * (1 - heroBlend * 0.7) + idleYaw + px * 0.038;
      bustGroupRef.current.rotation.x = idlePitch - py * 0.024;
      bustGroupRef.current.rotation.z = -px * 0.005;

      bustGroupRef.current.position.y = 0.02 + Math.sin(t * 1.1) * 0.028;
      const breathe = 1.0 + Math.sin(t * 1.35) * 0.006 + pulse * 0.024;
      bustGroupRef.current.scale.setScalar(breathe);
    }
  });

  return (
    <group ref={bustGroupRef} position={[0, 0.02, 0]}>
      {/* Soft radial #D2FF00 studio backlight aura */}
      <mesh position={[0, -0.04, -0.35]}>
        <planeGeometry args={[4.5, 4.5]} />
        <shaderMaterial
          key={`color-backlight-${isLight ? "light" : "dark"}`}
          ref={glowMatRef}
          vertexShader={BACKLIGHT_VERTEX}
          fragmentShader={BACKLIGHT_FRAGMENT}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
          blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
        />
      </mesh>

      {/* Natural-colored 3D Bust */}
      <mesh>
        <planeGeometry args={[BUST_PLANE_SIZE, BUST_PLANE_SIZE, 220, 220]} />
        <shaderMaterial
          key="color-bust-v3"
          ref={matRef}
          vertexShader={BUST_VERTEX}
          fragmentShader={BUST_FRAGMENT}
          uniforms={uniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
