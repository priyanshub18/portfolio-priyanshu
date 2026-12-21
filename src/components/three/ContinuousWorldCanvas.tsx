"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/* ============================================================================
   SHARED GLSL: 5-STOP AURORA-NEON SPECTRAL PALETTE
   Deep Cobalt -> Blazing Cyan -> Signal Lime (#D2FF00) -> Solar Gold -> Hot Magenta
   ============================================================================ */
const GLSL_AURORA_PALETTE = /* glsl */ `
  vec3 auroraPalette(float t) {
    vec3 cCobalt  = vec3(0.24, 0.16, 1.00);
    vec3 cCyan    = vec3(0.00, 0.96, 1.00);
    vec3 cLime    = vec3(0.824, 1.00, 0.00);
    vec3 cGold    = vec3(1.00, 0.62, 0.04);
    vec3 cMagenta = vec3(1.00, 0.12, 0.56);

    float p = fract(t) * 5.0;
    if (p < 1.0) return mix(cCobalt, cCyan, smoothstep(0.0, 1.0, p));
    if (p < 2.0) return mix(cCyan, cLime, smoothstep(0.0, 1.0, p - 1.0));
    if (p < 3.0) return mix(cLime, cGold, smoothstep(0.0, 1.0, p - 2.0));
    if (p < 4.0) return mix(cGold, cMagenta, smoothstep(0.0, 1.0, p - 3.0));
    return mix(cMagenta, cCobalt, smoothstep(0.0, 1.0, p - 4.0));
  }
`;

/* ============================================================================
   SHADER 1: GPU-MORPHING LUMINOUS STRANGE ATTRACTOR SILK RIBBONS
   Seamlessly morphs 30 woven 3D tubular trajectories across 3 chaotic
   dynamical systems (Lorenz-63, Aizawa, Halvorsen) on the GPU.
   ============================================================================ */
const RIBBON_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec3 uWeights;
  uniform float uMorphBurst;
  uniform float uScroll;
  uniform vec2 uPointer;

  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute float aRibbonId;
  attribute float aArcU;
  attribute float aSpeed;

  varying float vArcU;
  varying float vRibbonId;
  varying float vSpeed;
  varying float vDepth;

  void main() {
    // Smooth GPU morph across all 3 mathematical strange attractors
    vec3 pos = position * uWeights.x + aPos1 * uWeights.y + aPos2 * uWeights.z;

    // Helical silk-unravel burst during attractor bifurcation transitions
    float swirlAngle = uMorphBurst * (1.8 + aRibbonId * 2.4) * (0.5 + aArcU);
    float cs = cos(swirlAngle);
    float sn = sin(swirlAngle);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
    pos *= 1.0 + uMorphBurst * 0.24 * sin(aArcU * 3.14159);

    // Subtle organic breathing wave along each trajectory
    float breathe = sin(aArcU * 6.28318 * 2.0 - uTime * 1.4 + aRibbonId * 6.28) * 0.025;
    pos += normalize(pos + vec3(0.0001)) * breathe;

    // Gentle cursor field warp
    pos.x += uPointer.x * 0.14 * sin(pos.y * 0.9 + 0.5);
    pos.y += uPointer.y * 0.14 * cos(pos.x * 0.9 + 0.5);

    // Unfurl gracefully as the user scrolls down the page
    pos *= 1.0 + smoothstep(0.08, 0.65, uScroll) * 0.45;

    vArcU = aArcU;
    vRibbonId = aRibbonId;
    vSpeed = aSpeed;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDepth = clamp((-mvPos.z - 3.5) / 6.0, 0.0, 1.0);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const RIBBON_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uMorphBurst;
  uniform float uHueOffset;

  varying float vArcU;
  varying float vRibbonId;
  varying float vSpeed;
  varying float vDepth;

  ${GLSL_AURORA_PALETTE}

  void main() {
    // Two counter-phased glowing plasma comets streaming continuously along every ribbon
    float rate1 = 0.22 + fract(vRibbonId * 4.37) * 0.18;
    float p1 = fract(vArcU * 1.5 - uTime * rate1 + vRibbonId * 1.7);
    float comet1 = smoothstep(0.0, 0.14, p1) * smoothstep(0.62, 0.14, p1);

    float rate2 = 0.14 + fract(vRibbonId * 7.13) * 0.15;
    float p2 = fract(vArcU * 2.5 - uTime * rate2 + vRibbonId * 3.1 + 0.5);
    float comet2 = smoothstep(0.0, 0.10, p2) * smoothstep(0.42, 0.10, p2);

    // Taper smoothly at the ribbon endpoints so filaments float seamlessly in space
    float tipFade = smoothstep(0.0, 0.08, vArcU) * smoothstep(1.0, 0.92, vArcU);

    // Rich jewel-toned hue driven by velocity, trajectory index, and active attractor mood
    float hue = vArcU * 0.72 + vSpeed * 0.35 + vRibbonId * 0.48 + uHueOffset - uTime * 0.04;
    vec3 col = auroraPalette(hue);

    // Incandescent white-hot core on fast comet heads & morph bursts
    float energy = 0.28 + comet1 * 0.95 + comet2 * 0.55 + uMorphBurst * 0.75;
    col = mix(col, vec3(1.0, 0.99, 0.96), clamp(comet1 * 0.42 + uMorphBurst * 0.32, 0.0, 0.85));

    float depthFade = mix(1.0, 0.45, vDepth);
    float alpha = tipFade * clamp(energy * 0.62, 0.0, 0.95) * depthFade * uOpacity;

    gl_FragColor = vec4(col * (1.0 + comet1 * 0.5), alpha);
  }
`;

/* ============================================================================
   SHADER 2: 4,200 GPU-MORPHING FLOWING VELOCITY SPARKS
   Particles streaming along the chaotic manifold, changing hue with velocity.
   ============================================================================ */
const SPARK_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec3 uWeights;
  uniform float uMorphBurst;
  uniform float uScroll;
  uniform vec2 uPointer;

  attribute vec3 aPos1;
  attribute vec3 aPos2;
  attribute float aParam;
  attribute float aScale;
  attribute float aSeed;
  attribute float aSpeed;

  varying float vAlpha;
  varying float vHue;
  varying float vFlare;

  void main() {
    vec3 pos = position * uWeights.x + aPos1 * uWeights.y + aPos2 * uWeights.z;

    // Swirl outward like luminous stardust during attractor morph transitions
    float swirl = uMorphBurst * (2.6 + aSeed * 3.5);
    float cs = cos(swirl);
    float sn = sin(swirl);
    pos.xz = mat2(cs, -sn, sn, cs) * pos.xz;
    pos.y += sin(aSeed * 12.0 + uTime * 2.0) * uMorphBurst * 0.45;
    pos *= 1.0 + uMorphBurst * (0.35 + aSeed * 0.3);

    // Subtle organic shimmer
    pos.x += sin(uTime * 0.9 + aSeed * 18.0) * 0.03;
    pos.y += cos(uTime * 0.8 + aSeed * 14.0) * 0.03;
    pos.x += uPointer.x * 0.16 * (0.4 + aSeed * 0.6);
    pos.y += uPointer.y * 0.16 * (0.4 + aSeed * 0.6);

    // Expand gracefully into a rich atmospheric constellation on scroll
    float spread = 1.0 + smoothstep(0.08, 0.70, uScroll) * (1.15 + aSeed * 0.8);
    pos *= spread;

    // Travelling velocity wave along the chaotic stream
    float streamWave = fract(aParam * 3.0 - uTime * (0.24 + aSpeed * 0.16) + aSeed);
    float pulseWave = smoothstep(0.0, 0.15, streamWave) * smoothstep(0.55, 0.15, streamWave);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float ptSize = (aScale * (24.0 + pulseWave * 28.0 + uMorphBurst * 24.0)) / max(-mvPos.z, 1.0);
    gl_PointSize = clamp(ptSize, 1.6, 15.0);

    vFlare = clamp(pulseWave + uMorphBurst * 0.8, 0.0, 1.0);
    vHue = aParam * 0.85 + aSpeed * 0.4 + aSeed * 0.25 - uTime * 0.035;
    vAlpha = (0.18 + pulseWave * 0.78 + uMorphBurst * 0.35)
           * (1.0 - smoothstep(0.76, 0.98, uScroll) * 0.75);
  }
`;

const SPARK_FRAGMENT = /* glsl */ `
  uniform float uHueOffset;
  varying float vAlpha;
  varying float vHue;
  varying float vFlare;

  ${GLSL_AURORA_PALETTE}

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float dist = length(uv);
    if (dist > 0.5) discard;

    float core = smoothstep(0.18, 0.02, dist);
    float halo = pow(smoothstep(0.5, 0.0, dist), 1.9);

    // Crisp 4-point optical glint on energetic sparks
    float glint = (exp(-abs(uv.x) * 18.0) * exp(-abs(uv.y) * 5.0)
                 + exp(-abs(uv.y) * 18.0) * exp(-abs(uv.x) * 5.0)) * 0.38 * vFlare;

    vec3 col = auroraPalette(vHue + uHueOffset);
    col = mix(col, vec3(1.0), clamp(core * 0.8 + glint * 0.5, 0.0, 1.0));
    float alpha = clamp(halo * 0.72 + core * 0.5 + glint, 0.0, 1.0) * vAlpha;

    gl_FragColor = vec4(col, alpha);
  }
`;

/* ============================================================================
   SHADER 3: VOLUMETRIC CHROMATIC AURA BACKDROP (SUBTLE LUMINOUS POOL)
   ============================================================================ */
const AURA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const AURA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  uniform float uHueOffset;
  uniform float uMorphBurst;
  varying vec2 vUv;

  ${GLSL_AURORA_PALETTE}

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float r = length(p);
    if (r > 1.0) discard;

    float angle = atan(p.y, p.x) / 6.28318 + 0.5;
    float glow = pow(1.0 - r, 2.6);
    float nebula = 0.65 + 0.35 * sin(angle * 12.566 - uTime * 0.45 + r * 3.5);

    vec3 col = auroraPalette(angle * 0.8 + r * 0.35 + uHueOffset - uTime * 0.04);
    float alpha = glow * nebula * (0.20 + uMorphBurst * 0.14) * uOpacity;

    gl_FragColor = vec4(col, alpha);
  }
`;

/* ============================================================================
   SHADER 4: AURORA HOLOGRAPHIC FOOTER WAVE HORIZON
   ============================================================================ */
const WAVE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.64 + uTime * 0.55) * cos(pos.y * 0.52 - uTime * 0.42);
    float w2 = sin((pos.x + pos.y) * 0.42 - uTime * 0.35) * 0.58;
    float mouseBump = exp(-distance(uv, uPointer * 0.5 + 0.5) * 3.2) * 0.85;
    float elev = (w1 + w2) * 0.56 + mouseBump;
    pos.z += elev;
    vElev = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WAVE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uWaveAlpha;
  varying float vElev;
  varying vec2 vUv;

  ${GLSL_AURORA_PALETTE}

  void main() {
    float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x)
                   * smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float crest = smoothstep(-0.35, 0.85, vElev);

    vec3 deepIndigo = vec3(0.10, 0.08, 0.30);
    vec3 col = mix(deepIndigo, auroraPalette(vUv.x * 1.1 + crest * 0.45 - uTime * 0.05), 0.35 + crest * 0.65);

    gl_FragColor = vec4(col, edgeFade * (0.18 + crest * 0.55) * uWaveAlpha);
  }
`;

/* ============================================================================
   REAL MATHEMATICAL RK4 INTEGRATORS FOR 3 STRANGE ATTRACTORS
   1. Lorenz-63 ("The Butterfly Effect")
   2. Aizawa ("Toroidal Chaos Vortex")
   3. Halvorsen ("3-Fold Cyclic Symmetry Knot")
   ============================================================================ */
type DerivFn = (x: number, y: number, z: number) => [number, number, number];

function integrateAttractor(
  deriv: DerivFn,
  start: [number, number, number],
  dt: number,
  warmup: number,
  totalSamples: number,
  stride: number,
  orient: (x: number, y: number, z: number) => [number, number, number],
  targetRadius = 2.15
): { points: THREE.Vector3[]; speeds: number[] } {
  let [x, y, z] = start;

  const rk4Step = () => {
    const [k1x, k1y, k1z] = deriv(x, y, z);
    const [k2x, k2y, k2z] = deriv(
      x + 0.5 * dt * k1x,
      y + 0.5 * dt * k1y,
      z + 0.5 * dt * k1z
    );
    const [k3x, k3y, k3z] = deriv(
      x + 0.5 * dt * k2x,
      y + 0.5 * dt * k2y,
      z + 0.5 * dt * k2z
    );
    const [k4x, k4y, k4z] = deriv(
      x + dt * k3x,
      y + dt * k3y,
      z + dt * k3z
    );

    const nx = x + (dt / 6) * (k1x + 2 * k2x + 2 * k3x + k4x);
    const ny = y + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
    const nz = z + (dt / 6) * (k1z + 2 * k2z + 2 * k3z + k4z);

    if (Number.isFinite(nx) && Number.isFinite(ny) && Number.isFinite(nz)) {
      x = nx;
      y = ny;
      z = nz;
    }
  };

  for (let i = 0; i < warmup; i++) rk4Step();

  const raw: THREE.Vector3[] = [];
  const rawSpeeds: number[] = [];
  const mean = new THREE.Vector3();

  for (let i = 0; i < totalSamples; i++) {
    for (let s = 0; s < stride; s++) rk4Step();
    const [dx, dy, dz] = deriv(x, y, z);
    const spd = Math.hypot(dx, dy, dz);
    const [ox, oy, oz] = orient(x, y, z);
    const v = new THREE.Vector3(ox, oy, oz);
    raw.push(v);
    rawSpeeds.push(spd);
    mean.add(v);
  }

  mean.divideScalar(raw.length);

  let maxR = 0.001;
  let maxSpd = 0.001;
  for (let i = 0; i < raw.length; i++) {
    raw[i].sub(mean);
    const len = raw[i].length();
    if (len > maxR) maxR = len;
    if (rawSpeeds[i] > maxSpd) maxSpd = rawSpeeds[i];
  }

  const normScale = targetRadius / maxR;
  for (let i = 0; i < raw.length; i++) {
    raw[i].multiplyScalar(normScale);
    rawSpeeds[i] = rawSpeeds[i] / maxSpd;
  }

  return { points: raw, speeds: rawSpeeds };
}

function buildTubeVerticesForCurves(
  points: THREE.Vector3[],
  speeds: number[],
  ribbonCount: number,
  segsPerRibbon: number,
  radialSides: number,
  baseTubeRadius: number
): { positions: Float32Array; speeds: Float32Array } {
  const vertsPerRibbon = segsPerRibbon * radialSides;
  const totalVerts = ribbonCount * vertsPerRibbon;
  const outPos = new Float32Array(totalVerts * 3);
  const outSpd = new Float32Array(totalVerts);

  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const altUp = new THREE.Vector3(1, 0, 0);

  let vIdx = 0;
  for (let r = 0; r < ribbonCount; r++) {
    const startOffset = r * (segsPerRibbon - 8);
    // Vary thickness subtly per ribbon for lush layered silk depth
    const radius = baseTubeRadius * (0.72 + ((r * 7) % 5) * 0.14);

    for (let s = 0; s < segsPerRibbon; s++) {
      const i0 = (startOffset + s) % points.length;
      const iPrev = (i0 - 1 + points.length) % points.length;
      const iNext = (i0 + 1) % points.length;

      const p = points[i0];
      tangent.subVectors(points[iNext], points[iPrev]);
      if (tangent.lengthSq() < 1e-8) tangent.set(0, 1, 0);
      else tangent.normalize();

      const ref = Math.abs(tangent.y) > 0.92 ? altUp : up;
      normal.crossVectors(tangent, ref).normalize();
      binormal.crossVectors(tangent, normal).normalize();

      // Gently taper ribbon ends
      const u = s / (segsPerRibbon - 1);
      const taper = Math.sin(u * Math.PI);
      const rad = radius * (0.3 + 0.7 * taper);

      for (let side = 0; side < radialSides; side++) {
        const theta = (side / radialSides) * Math.PI * 2;
        const cs = Math.cos(theta) * rad;
        const sn = Math.sin(theta) * rad;

        outPos[vIdx * 3] = p.x + normal.x * cs + binormal.x * sn;
        outPos[vIdx * 3 + 1] = p.y + normal.y * cs + binormal.y * sn;
        outPos[vIdx * 3 + 2] = p.z + normal.z * cs + binormal.z * sn;
        outSpd[vIdx] = speeds[i0];
        vIdx++;
      }
    }
  }

  return { positions: outPos, speeds: outSpd };
}

function hash01(seed: number): number {
  const s = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
}

const ATTRACTOR_HUE_OFFSETS = [0.02, 0.36, 0.68];
const HOLD_DURATION_SEC = 6.5;
const AUTO_TRANSITION_SEC = 2.4;
const CLICK_TRANSITION_SEC = 1.9;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function ContinuousWorldScene({
  scrollRef,
  pointerRef,
  manualTriggerRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<THREE.Vector2>;
  manualTriggerRef: React.MutableRefObject<number>;
}) {
  const { viewport } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const ribbonsGroupRef = useRef<THREE.Group>(null);
  const ribbonMatRef = useRef<THREE.ShaderMaterial>(null);
  const sparkMatRef = useRef<THREE.ShaderMaterial>(null);
  const auraMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMeshRef = useRef<THREE.Mesh>(null);

  const smoothScroll = useRef(0);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  // Fixed-timing state machine for automatic + click-triggered smooth morphing
  const morphState = useRef({
    activeIdx: 0,
    lastManualTrigger: 0,
    isTransitioning: false,
    holdElapsed: 0,
    transitionElapsed: 0,
    transitionDuration: AUTO_TRANSITION_SEC,
    burstAmplitude: 0.58,
    startWeights: new THREE.Vector3(1, 0, 0),
    endWeights: new THREE.Vector3(1, 0, 0),
    currentWeights: new THREE.Vector3(1, 0, 0),
    startHue: ATTRACTOR_HUE_OFFSETS[0],
    endHue: ATTRACTOR_HUE_OFFSETS[0],
    currentHue: ATTRACTOR_HUE_OFFSETS[0],
  });

  // Pre-integrate all 3 strange attractors & build shared-topology GPU-morphing geometries
  const { ribbonGeometry, sparkGeometry } = useMemo(() => {
    const RIBBON_COUNT = 28;
    const SEGS_PER_RIBBON = 96;
    const RADIAL_SIDES = 6;
    const TOTAL_PATH_SAMPLES = RIBBON_COUNT * (SEGS_PER_RIBBON - 8) + 120;

    // 1) Lorenz-63 ("Butterfly Effect") — wings upright facing viewer
    const lorenz = integrateAttractor(
      (x, y, z) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z],
      [0.1, 0.0, 0.0],
      0.0052,
      1500,
      TOTAL_PATH_SAMPLES,
      2,
      (x, y, z) => [x, z, y],
      2.2
    );

    // 2) Aizawa ("Toroidal Chaos Vortex") — funnel upright
    const aizawa = integrateAttractor(
      (x, y, z) => [
        (z - 0.7) * x - 3.5 * y,
        3.5 * x + (z - 0.7) * y,
        0.6 + 0.95 * z - (z * z * z) / 3 - (x * x + y * y) * (1 + 0.25 * z) + 0.1 * z * x * x * x,
      ],
      [0.1, 0.0, 0.0],
      0.011,
      1200,
      TOTAL_PATH_SAMPLES,
      2,
      (x, y, z) => [x, z, y],
      2.15
    );

    // 3) Halvorsen ("3-Fold Cyclic Symmetry Knot") — rotated to showcase 3-fold symmetry
    const halvorsen = integrateAttractor(
      (x, y, z) => [
        -1.4 * x - 4 * y - 4 * z - y * y,
        -1.4 * y - 4 * z - 4 * x - z * z,
        -1.4 * z - 4 * x - 4 * y - x * x,
      ],
      [-1.48, -1.51, 2.04],
      0.0048,
      1500,
      TOTAL_PATH_SAMPLES,
      2,
      (x, y, z) => [
        (x - y) * 0.7071,
        (x + y - 2 * z) * 0.4082,
        (x + y + z) * 0.5773,
      ],
      2.2
    );

    // Build morphing 3D tube mesh across all 3 attractors
    const tube0 = buildTubeVerticesForCurves(
      lorenz.points,
      lorenz.speeds,
      RIBBON_COUNT,
      SEGS_PER_RIBBON,
      RADIAL_SIDES,
      0.018
    );
    const tube1 = buildTubeVerticesForCurves(
      aizawa.points,
      aizawa.speeds,
      RIBBON_COUNT,
      SEGS_PER_RIBBON,
      RADIAL_SIDES,
      0.018
    );
    const tube2 = buildTubeVerticesForCurves(
      halvorsen.points,
      halvorsen.speeds,
      RIBBON_COUNT,
      SEGS_PER_RIBBON,
      RADIAL_SIDES,
      0.018
    );

    const totalVerts = RIBBON_COUNT * SEGS_PER_RIBBON * RADIAL_SIDES;
    const ribbonIds = new Float32Array(totalVerts);
    const arcUs = new Float32Array(totalVerts);
    const avgSpeeds = new Float32Array(totalVerts);

    const indices: number[] = [];
    let vi = 0;
    for (let r = 0; r < RIBBON_COUNT; r++) {
      const baseV = r * SEGS_PER_RIBBON * RADIAL_SIDES;
      for (let s = 0; s < SEGS_PER_RIBBON; s++) {
        const u = s / (SEGS_PER_RIBBON - 1);
        for (let side = 0; side < RADIAL_SIDES; side++) {
          ribbonIds[vi] = r / RIBBON_COUNT;
          arcUs[vi] = u;
          avgSpeeds[vi] = (tube0.speeds[vi] + tube1.speeds[vi] + tube2.speeds[vi]) / 3;
          vi++;
        }

        if (s < SEGS_PER_RIBBON - 1) {
          const rowA = baseV + s * RADIAL_SIDES;
          const rowB = baseV + (s + 1) * RADIAL_SIDES;
          for (let side = 0; side < RADIAL_SIDES; side++) {
            const nextSide = (side + 1) % RADIAL_SIDES;
            indices.push(rowA + side, rowB + side, rowB + nextSide);
            indices.push(rowA + side, rowB + nextSide, rowA + nextSide);
          }
        }
      }
    }

    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute("position", new THREE.BufferAttribute(tube0.positions, 3));
    rGeo.setAttribute("aPos1", new THREE.BufferAttribute(tube1.positions, 3));
    rGeo.setAttribute("aPos2", new THREE.BufferAttribute(tube2.positions, 3));
    rGeo.setAttribute("aRibbonId", new THREE.BufferAttribute(ribbonIds, 1));
    rGeo.setAttribute("aArcU", new THREE.BufferAttribute(arcUs, 1));
    rGeo.setAttribute("aSpeed", new THREE.BufferAttribute(avgSpeeds, 1));
    rGeo.setIndex(indices);

    // Build 4,200 GPU-morphing flowing velocity sparks hugging the 3 manifolds
    const SPARK_COUNT = 4200;
    const sp0 = new Float32Array(SPARK_COUNT * 3);
    const sp1 = new Float32Array(SPARK_COUNT * 3);
    const sp2 = new Float32Array(SPARK_COUNT * 3);
    const spParam = new Float32Array(SPARK_COUNT);
    const spScale = new Float32Array(SPARK_COUNT);
    const spSeed = new Float32Array(SPARK_COUNT);
    const spSpeed = new Float32Array(SPARK_COUNT);

    for (let i = 0; i < SPARK_COUNT; i++) {
      const normT = i / SPARK_COUNT;
      const sampleIdx = Math.floor(normT * (lorenz.points.length - 1));
      const seed = hash01(i * 3.17 + 0.7);
      const isAmbient = i % 5 === 0;
      const jitterMag = isAmbient ? 0.42 + hash01(i * 9.3) * 0.95 : 0.04 + hash01(i * 7.1) * 0.16;

      const jx = (hash01(i * 11.1) - 0.5) * 2 * jitterMag;
      const jy = (hash01(i * 13.7) - 0.5) * 2 * jitterMag;
      const jz = (hash01(i * 17.3) - 0.5) * 2 * jitterMag;

      const p0 = lorenz.points[sampleIdx];
      const p1 = aizawa.points[sampleIdx];
      const p2 = halvorsen.points[sampleIdx];

      sp0[i * 3] = p0.x + jx;
      sp0[i * 3 + 1] = p0.y + jy;
      sp0[i * 3 + 2] = p0.z + jz;

      sp1[i * 3] = p1.x + jx;
      sp1[i * 3 + 1] = p1.y + jy;
      sp1[i * 3 + 2] = p1.z + jz;

      sp2[i * 3] = p2.x + jx;
      sp2[i * 3 + 1] = p2.y + jy;
      sp2[i * 3 + 2] = p2.z + jz;

      spParam[i] = normT;
      spScale[i] = isAmbient ? 0.45 + hash01(i * 5.9) * 0.8 : 0.65 + hash01(i * 5.9) * 1.15;
      spSeed[i] = seed;
      spSpeed[i] = (lorenz.speeds[sampleIdx] + aizawa.speeds[sampleIdx] + halvorsen.speeds[sampleIdx]) / 3;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute("position", new THREE.BufferAttribute(sp0, 3));
    sGeo.setAttribute("aPos1", new THREE.BufferAttribute(sp1, 3));
    sGeo.setAttribute("aPos2", new THREE.BufferAttribute(sp2, 3));
    sGeo.setAttribute("aParam", new THREE.BufferAttribute(spParam, 1));
    sGeo.setAttribute("aScale", new THREE.BufferAttribute(spScale, 1));
    sGeo.setAttribute("aSeed", new THREE.BufferAttribute(spSeed, 1));
    sGeo.setAttribute("aSpeed", new THREE.BufferAttribute(spSpeed, 1));

    return { ribbonGeometry: rGeo, sparkGeometry: sGeo };
  }, []);

  useEffect(() => {
    return () => {
      ribbonGeometry.dispose();
      sparkGeometry.dispose();
    };
  }, [ribbonGeometry, sparkGeometry]);

  const ribbonUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWeights: { value: new THREE.Vector3(1, 0, 0) },
      uMorphBurst: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uOpacity: { value: 1 },
      uHueOffset: { value: ATTRACTOR_HUE_OFFSETS[0] },
    }),
    []
  );

  const sparkUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uWeights: { value: new THREE.Vector3(1, 0, 0) },
      uMorphBurst: { value: 0 },
      uScroll: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uHueOffset: { value: ATTRACTOR_HUE_OFFSETS[0] },
    }),
    []
  );

  const auraUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uHueOffset: { value: ATTRACTOR_HUE_OFFSETS[0] },
      uMorphBurst: { value: 0 },
    }),
    []
  );

  const waveUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uWaveAlpha: { value: 0 },
    }),
    []
  );

  const isDesktop = viewport.width > 7.0;
  // Keeps hero sculpture framed crisply on the right so left typography stays 100% legible
  const heroX = isDesktop ? viewport.width * 0.24 : 0;
  const baseScale = isDesktop ? 0.96 : 0.64;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    smoothScroll.current = THREE.MathUtils.lerp(
      smoothScroll.current,
      THREE.MathUtils.clamp(scrollRef.current, 0, 1),
      1 - Math.exp(-5.5 * dt)
    );
    smoothPointer.current.lerp(pointerRef.current, 1 - Math.exp(-4.5 * dt));

    // Fixed-duration timed morphing + seamless click override (zero visual snapping)
    const m = morphState.current;
    const startMorphTo = (nextIdx: number, duration: number, burstAmp: number) => {
      m.activeIdx = nextIdx;
      m.isTransitioning = true;
      m.holdElapsed = 0;
      m.transitionElapsed = 0;
      m.transitionDuration = duration;
      m.burstAmplitude = burstAmp;
      m.startWeights.copy(m.currentWeights);
      m.endWeights.set(nextIdx === 0 ? 1 : 0, nextIdx === 1 ? 1 : 0, nextIdx === 2 ? 1 : 0);
      m.startHue = m.currentHue;
      m.endHue = ATTRACTOR_HUE_OFFSETS[nextIdx];

      window.dispatchEvent(
        new CustomEvent("portfolio:attractor-change", {
          detail: { index: nextIdx, durationMs: Math.round(duration * 1000) },
        })
      );
    };

    if (manualTriggerRef.current !== m.lastManualTrigger) {
      m.lastManualTrigger = manualTriggerRef.current;
      startMorphTo((m.activeIdx + 1) % 3, CLICK_TRANSITION_SEC, 1.05);
    } else if (!m.isTransitioning) {
      m.holdElapsed += dt;
      if (m.holdElapsed >= HOLD_DURATION_SEC) {
        startMorphTo((m.activeIdx + 1) % 3, AUTO_TRANSITION_SEC, 0.58);
      }
    }

    let burst = 0;
    if (m.isTransitioning) {
      m.transitionElapsed += dt;
      const progress = THREE.MathUtils.clamp(m.transitionElapsed / m.transitionDuration, 0, 1);
      const eased = easeInOutCubic(progress);

      m.currentWeights.lerpVectors(m.startWeights, m.endWeights, eased);
      m.currentHue = THREE.MathUtils.lerp(m.startHue, m.endHue, eased);
      burst = Math.sin(progress * Math.PI) * m.burstAmplitude;

      if (progress >= 1) {
        m.currentWeights.copy(m.endWeights);
        m.currentHue = m.endHue;
        m.isTransitioning = false;
        m.holdElapsed = 0;
        burst = 0;
      }
    }

    const s = smoothScroll.current;

    // 4-Chapter Scroll Choreography
    const heroBlend = THREE.MathUtils.smoothstep(s, 0.02, 0.22);
    const deepBlend = THREE.MathUtils.smoothstep(s, 0.48, 0.84);
    const waveBlend = THREE.MathUtils.smoothstep(s, 0.72, 0.96);

    const posX =
      THREE.MathUtils.lerp(heroX, isDesktop ? -heroX * 0.28 : 0, heroBlend) *
      (1 - deepBlend * 0.5);
    const posY = Math.sin(t * 0.72) * 0.08 + heroBlend * 0.1 - deepBlend * 0.35;
    const posZ = -heroBlend * 2.6 - deepBlend * 2.2;
    const sculptureOpacity = THREE.MathUtils.lerp(1.0, 0.26, heroBlend) * (1 - waveBlend * 0.85);
    const dynScale = baseScale * (1 - deepBlend * 0.2 + burst * 0.05);

    if (rootRef.current) {
      rootRef.current.position.set(posX, posY, posZ);
      rootRef.current.scale.setScalar(dynScale);
    }

    if (ribbonsGroupRef.current) {
      ribbonsGroupRef.current.rotation.y =
        t * 0.16 + smoothPointer.current.x * 0.42 + s * Math.PI * 1.25;
      ribbonsGroupRef.current.rotation.x =
        0.14 - smoothPointer.current.y * 0.26 + heroBlend * 0.28;
    }

    if (ribbonMatRef.current) {
      ribbonMatRef.current.uniforms.uTime.value = t;
      ribbonMatRef.current.uniforms.uWeights.value.copy(m.currentWeights);
      ribbonMatRef.current.uniforms.uMorphBurst.value = burst;
      ribbonMatRef.current.uniforms.uScroll.value = s;
      ribbonMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      ribbonMatRef.current.uniforms.uOpacity.value = Math.max(0.01, sculptureOpacity);
      ribbonMatRef.current.uniforms.uHueOffset.value = m.currentHue;
    }

    if (sparkMatRef.current) {
      sparkMatRef.current.uniforms.uTime.value = t;
      sparkMatRef.current.uniforms.uWeights.value.copy(m.currentWeights);
      sparkMatRef.current.uniforms.uMorphBurst.value = burst;
      sparkMatRef.current.uniforms.uScroll.value = s;
      sparkMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      sparkMatRef.current.uniforms.uHueOffset.value = m.currentHue;
    }

    if (auraMatRef.current) {
      auraMatRef.current.uniforms.uTime.value = t;
      auraMatRef.current.uniforms.uOpacity.value = Math.max(0.01, sculptureOpacity);
      auraMatRef.current.uniforms.uHueOffset.value = m.currentHue;
      auraMatRef.current.uniforms.uMorphBurst.value = burst;
    }

    if (waveMatRef.current) {
      waveMatRef.current.uniforms.uTime.value = t;
      waveMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      waveMatRef.current.uniforms.uWaveAlpha.value = waveBlend;
    }

    if (waveMeshRef.current) {
      waveMeshRef.current.position.y = THREE.MathUtils.lerp(-3.4, -1.05, waveBlend);
    }
  });

  return (
    <>
      <group ref={rootRef} position={[heroX, 0, 0]}>
        {/* Soft Volumetric Chromatic Nebula Backdrop behind the attractor */}
        <mesh position={[0, 0, -1.4]}>
          <planeGeometry args={[5.8, 5.8]} />
          <shaderMaterial
            ref={auraMatRef}
            vertexShader={AURA_VERTEX}
            fragmentShader={AURA_FRAGMENT}
            uniforms={auraUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>

        {/* Rotating Chaos Manifold Group (Ribbons + Velocity Sparks locked together) */}
        <group ref={ribbonsGroupRef}>
          <mesh geometry={ribbonGeometry}>
            <shaderMaterial
              ref={ribbonMatRef}
              vertexShader={RIBBON_VERTEX}
              fragmentShader={RIBBON_FRAGMENT}
              uniforms={ribbonUniforms}
              transparent
              depthWrite={false}
              side={THREE.DoubleSide}
              blending={THREE.AdditiveBlending}
            />
          </mesh>

          <points geometry={sparkGeometry}>
            <shaderMaterial
              ref={sparkMatRef}
              vertexShader={SPARK_VERTEX}
              fragmentShader={SPARK_FRAGMENT}
              uniforms={sparkUniforms}
              transparent
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </points>
        </group>
      </group>

      {/* Aurora Holographic Topographic Footer Wave Horizon */}
      <mesh ref={waveMeshRef} rotation={[-Math.PI / 2.55, 0, 0]} position={[0, -3.4, -1.5]}>
        <planeGeometry args={[20, 11, 76, 44]} />
        <shaderMaterial
          ref={waveMatRef}
          vertexShader={WAVE_VERTEX}
          fragmentShader={WAVE_FRAGMENT}
          uniforms={waveUniforms}
          wireframe
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </>
  );
}

class WorldErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

export function ContinuousWorldCanvas() {
  const scrollRef = useRef(0);
  const pointerRef = useRef(new THREE.Vector2(0, 0));
  const manualTriggerRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      scrollRef.current = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };
    const onMove = (e: MouseEvent) => {
      pointerRef.current.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1)
      );
    };
    const onPulse = () => {
      manualTriggerRef.current += 1;
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("portfolio:pulse-3d", onPulse);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("portfolio:pulse-3d", onPulse);
    };
  }, []);

  return (
    <WorldErrorBoundary>
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [0, 0.1, 6.8], fov: 40, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <ContinuousWorldScene
              scrollRef={scrollRef}
              pointerRef={pointerRef}
              manualTriggerRef={manualTriggerRef}
            />
          </Suspense>
        </Canvas>
      </div>
    </WorldErrorBoundary>
  );
}
