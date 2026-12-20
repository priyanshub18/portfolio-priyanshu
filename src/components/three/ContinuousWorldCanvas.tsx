"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

/* ============================================================================
   SHADER 1: FORGED TITANIUM & CRACKED DOOMSDAY EMERALD FISSURE CORE
   ============================================================================ */
const DOOM_CORE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vDisplace;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v) {
    const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g = step(x0.yzx, x0.xyz);
    vec3 l = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 0.142857142857;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x = x_ * ns.x + ns.yyyy;
    vec4 y = y_ * ns.x + ns.yyyy;
    vec4 h = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0) * 2.0 + 1.0;
    vec4 s1 = floor(b1) * 2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
    vec3 p0 = vec3(a0.xy, h.x);
    vec3 p1 = vec3(a0.zw, h.y);
    vec3 p2 = vec3(a1.xy, h.z);
    vec3 p3 = vec3(a1.zw, h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  // Ridged armored fracture noise (sharp metallic crevices + emerald fault lines)
  float evalDisplace(vec3 p) {
    float freq = 1.65 + uScroll * 0.75;
    float t = uTime * 0.28;
    float ridge1 = 1.0 - abs(snoise(p * freq + vec3(t, -t * 0.5, t * 0.35)));
    float ridge2 = 1.0 - abs(snoise(p * (freq * 2.15) - vec3(t * 0.65, t * 0.45, -t * 0.5)));
    float fractured = pow(ridge1, 2.2) * 0.22 + pow(ridge2, 2.6) * 0.11;
    float pointerWave = sin(p.x * 3.2 + uPointer.x * 2.4) * cos(p.y * 3.2 + uPointer.y * 2.4) * 0.05;
    float shockwave = sin(p.y * 10.0 - uTime * 13.0) * uPulse * 0.16;
    return fractured + pointerWave + shockwave;
  }

  void main() {
    float d = evalDisplace(position);
    vec3 displaced = position + normal * d;

    float eps = 0.024;
    vec3 tangent = normalize(cross(normal, abs(normal.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
    vec3 bitangent = normalize(cross(normal, tangent));
    vec3 pT = position + tangent * eps;
    vec3 pB = position + bitangent * eps;
    vec3 dT = (pT + normalize(pT) * evalDisplace(pT)) - displaced;
    vec3 dB = (pB + normalize(pB) * evalDisplace(pB)) - displaced;
    vec3 perturbedNormal = normalize(cross(dT, dB));

    vDisplace = d;
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * perturbedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const DOOM_CORE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  uniform float uOpacity;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying vec3 vLocalPos;
  varying float vDisplace;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    vec3 keyLight = normalize(vec3(3.4 + uPointer.x * 2.5, 4.5 + uPointer.y * 2.0, 4.2));
    vec3 rimLight = normalize(vec3(-4.2, -1.0, -2.6));

    float diffKey = max(dot(N, keyLight), 0.0);
    float diffRim = max(dot(N, rimLight), 0.0);

    vec3 H1 = normalize(keyLight + V);
    float specSteel = pow(max(dot(N, H1), 0.0), 42.0);

    vec3 H2 = normalize(rimLight + V);
    float specArcane = pow(max(dot(N, H2), 0.0), 22.0);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    // Avengers: Doomsday forged titanium + cloak shadow + emerald fissure palette
    vec3 darkIron = vec3(0.045, 0.055, 0.050);
    vec3 forgedTitanium = vec3(0.24, 0.27, 0.25);
    vec3 brushedSilver = vec3(0.86, 0.87, 0.84);
    vec3 cloakEmerald = vec3(0.07, 0.45, 0.24);
    vec3 arcaneEmerald = vec3(0.118, 0.902, 0.478); // #1EE67A
    vec3 latverianBronze = vec3(0.768, 0.576, 0.278); // #C49347

    // Glowing emerald arcane seams bleeding through the armor crevices
    float fissureMask = smoothstep(0.14, 0.29, vDisplace);
    float energyPulse = 0.78 + 0.22 * sin(uTime * 2.6 + vLocalPos.y * 4.0);
    float fineCrack = 1.0 - smoothstep(0.015, 0.045, abs(fract(vDisplace * 7.5 - uTime * 0.08) - 0.5));

    vec3 color = mix(darkIron, forgedTitanium, diffKey * 0.82 + 0.14);
    color += cloakEmerald * diffRim * 0.65;
    color += brushedSilver * specSteel * 0.82;
    color += arcaneEmerald * specArcane * 0.72;

    // Electric Doomsday emerald fissure bleed + bronze edge glint
    color += arcaneEmerald * fissureMask * energyPulse * (0.95 + uPulse * 0.9);
    color += arcaneEmerald * fineCrack * (0.28 + uPulse * 0.45);
    color += mix(arcaneEmerald, latverianBronze, 0.22) * fresnel * (1.05 + uScroll * 0.35 + uPulse * 0.8);

    gl_FragColor = vec4(color, uOpacity);
  }
`;

/* ============================================================================
   SHADER 2: RISING MYSTIC EMERALD & BRONZE EMBERS
   ============================================================================ */
const EMBER_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  varying float vWarm;

  void main() {
    vec3 pos = position;
    float angle = uTime * 0.12 + aPhase * 0.18 + uScroll * 2.1;
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(uTime * 0.75 + aPhase) * 0.18;

    float spread = 1.0 + smoothstep(0.12, 0.65, uScroll) * 1.45 + uPulse * 0.24;
    pos *= spread;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aScale * (34.0 + uPulse * 14.0)) / -mvPos.z, 1.5, 8.2);
    vAlpha = 0.3 + 0.52 * (0.5 + 0.5 * sin(uTime * 2.0 + aPhase));
    vWarm = step(0.84, fract(aPhase * 3.17));
  }
`;

const EMBER_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, dist);
    vec3 emerald = vec3(0.118, 0.902, 0.478);
    vec3 bronze = vec3(0.82, 0.64, 0.34);
    vec3 col = mix(emerald, bronze, vWarm);
    col = mix(col, vec3(0.92, 1.0, 0.95), glow * 0.35);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

/* ============================================================================
   SHADER 3: FOOTER DOOMSDAY ARCANE RIFT HORIZON WAVE
   ============================================================================ */
const RIFT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.68 + uTime * 0.55) * cos(pos.y * 0.54 - uTime * 0.42);
    float w2 = sin((pos.x + pos.y) * 0.44 - uTime * 0.35) * 0.55;
    float mouseBump = exp(-distance(uv, uPointer * 0.5 + 0.5) * 3.5) * 0.72;
    float elev = (w1 + w2) * 0.52 + mouseBump;
    pos.z += elev;
    vElev = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const RIFT_FRAGMENT = /* glsl */ `
  uniform float uWaveAlpha;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x)
                   * smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float crest = smoothstep(-0.2, 0.75, vElev);
    vec3 darkCloak = vec3(0.05, 0.26, 0.14);
    vec3 emerald = vec3(0.118, 0.902, 0.478);
    vec3 col = mix(darkCloak, emerald, crest);
    gl_FragColor = vec4(col, edgeFade * (0.16 + crest * 0.46) * uWaveAlpha);
  }
`;

function DoomsdayWorldScene({
  scrollRef,
  pointerRef,
  pulseRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<THREE.Vector2>;
  pulseRef: React.MutableRefObject<number>;
}) {
  const { viewport } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const coreMatRef = useRef<THREE.ShaderMaterial>(null);
  const emberMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMeshRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Group>(null);
  const ring2Ref = useRef<THREE.Group>(null);
  const ring3Ref = useRef<THREE.Group>(null);

  const smoothScroll = useRef(0);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  const coreUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPulse: { value: 0 },
      uOpacity: { value: 1 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    []
  );

  const emberUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPulse: { value: 0 },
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

  const { positions, scales, phases } = useMemo(() => {
    const count = 1100;
    const pos = new Float32Array(count * 3);
    const sc = new Float32Array(count);
    const ph = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 12.9898) * 43758.5453;
      const s2 = Math.sin(i * 78.233 + 1.3) * 43758.5453;
      const s3 = Math.sin(i * 45.164 + 3.7) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);

      const t = (i / count) * Math.PI * 2;
      const ringRadius = 1.95 + r1 * 1.7;
      const spreadY = (r2 - 0.5) * 1.95;

      pos[i * 3] = Math.cos(t) * ringRadius;
      pos[i * 3 + 1] = spreadY + Math.sin(t * 2.0) * 0.42;
      pos[i * 3 + 2] = Math.sin(t) * ringRadius;

      sc[i] = 0.55 + r3 * 1.35;
      ph[i] = r2 * Math.PI * 2;
    }
    return { positions: pos, scales: sc, phases: ph };
  }, []);

  const isDesktop = viewport.width > 7.0;
  const heroX = isDesktop ? viewport.width * 0.24 : 0;
  const baseScale = isDesktop ? 0.96 : 0.66;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    smoothScroll.current = THREE.MathUtils.lerp(
      smoothScroll.current,
      THREE.MathUtils.clamp(scrollRef.current, 0, 1),
      1 - Math.exp(-5.5 * dt)
    );
    pulseRef.current = THREE.MathUtils.lerp(pulseRef.current, 0, 1 - Math.exp(-4.2 * dt));
    smoothPointer.current.lerp(pointerRef.current, 1 - Math.exp(-4.5 * dt));

    const s = smoothScroll.current;
    const pulse = pulseRef.current;

    const heroBlend = THREE.MathUtils.smoothstep(s, 0.02, 0.22);
    const deepBlend = THREE.MathUtils.smoothstep(s, 0.48, 0.84);
    const waveBlend = THREE.MathUtils.smoothstep(s, 0.72, 0.96);

    const posX =
      THREE.MathUtils.lerp(heroX, isDesktop ? -heroX * 0.35 : 0, heroBlend) *
      (1 - deepBlend * 0.5);
    const posY = Math.sin(t * 0.85) * 0.09 + heroBlend * 0.15 - deepBlend * 0.4;
    const posZ = -heroBlend * 2.4 - deepBlend * 2.2;
    const coreOpacity = THREE.MathUtils.lerp(1.0, 0.26, heroBlend) * (1 - waveBlend * 0.7);
    const dynScale = baseScale * (1 - deepBlend * 0.25 + pulse * 0.07);

    if (coreMatRef.current) {
      coreMatRef.current.uniforms.uTime.value = t;
      coreMatRef.current.uniforms.uScroll.value = s;
      coreMatRef.current.uniforms.uPulse.value = pulse;
      coreMatRef.current.uniforms.uOpacity.value = Math.max(0.05, coreOpacity);
      coreMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
    }

    if (emberMatRef.current) {
      emberMatRef.current.uniforms.uTime.value = t;
      emberMatRef.current.uniforms.uScroll.value = s;
      emberMatRef.current.uniforms.uPulse.value = pulse;
    }

    if (waveMatRef.current) {
      waveMatRef.current.uniforms.uTime.value = t;
      waveMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      waveMatRef.current.uniforms.uWaveAlpha.value = waveBlend;
    }

    if (waveMeshRef.current) {
      waveMeshRef.current.position.y = THREE.MathUtils.lerp(-3.4, -1.05, waveBlend);
    }

    if (rootRef.current) {
      rootRef.current.position.set(posX, posY, posZ);
      rootRef.current.rotation.y = t * 0.13 + smoothPointer.current.x * 0.35 + s * Math.PI * 1.4;
      rootRef.current.rotation.x = 0.18 - smoothPointer.current.y * 0.22 + heroBlend * 0.35;
      rootRef.current.scale.setScalar(dynScale);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.28 + s * 3.1;
      ring1Ref.current.scale.setScalar(1 + heroBlend * 0.42 + pulse * 0.18);
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.22 - s * 2.5;
      ring2Ref.current.scale.setScalar(1 + heroBlend * 0.55 + pulse * 0.22);
    }

    if (ring3Ref.current) {
      ring3Ref.current.rotation.z = t * 0.15 + s * 1.7;
      ring3Ref.current.scale.setScalar(1 + heroBlend * 0.38 + pulse * 0.15);
    }
  });

  return (
    <>
      <group ref={rootRef} position={[heroX, 0, 0]}>
        {/* Fractured Forged Titanium & Doomsday Emerald Core */}
        <mesh>
          <icosahedronGeometry args={[1.28, 48]} />
          <shaderMaterial
            ref={coreMatRef}
            vertexShader={DOOM_CORE_VERTEX}
            fragmentShader={DOOM_CORE_FRAGMENT}
            uniforms={coreUniforms}
            transparent
          />
        </mesh>

        {/* Armored Gunmetal & Emerald Energy Portal Shroud 01 */}
        <group ref={ring1Ref} rotation={[0.58, 0.22, 0]}>
          <mesh>
            <torusGeometry args={[1.82, 0.06, 24, 96, Math.PI * 0.72]} />
            <meshPhysicalMaterial
              color="#3C4440"
              metalness={0.96}
              roughness={0.22}
              clearcoat={0.85}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[1.82, 0.06, 24, 96, Math.PI * 0.72]} />
            <meshPhysicalMaterial
              color="#3C4440"
              metalness={0.96}
              roughness={0.22}
              clearcoat={0.85}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.89, 0.01, 12, 120]} />
            <meshBasicMaterial color="#1EE67A" transparent opacity={0.82} />
          </mesh>
        </group>

        {/* Latverian Forged Bronze & Emerald Mystic Ring 02 */}
        <group ref={ring2Ref} rotation={[-0.78, 0.65, 0.4]}>
          <mesh>
            <torusGeometry args={[2.18, 0.038, 20, 96, Math.PI * 0.56]} />
            <meshPhysicalMaterial
              color="#6E542B"
              metalness={0.92}
              roughness={0.26}
              clearcoat={0.7}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[2.18, 0.038, 20, 96, Math.PI * 0.56]} />
            <meshPhysicalMaterial
              color="#6E542B"
              metalness={0.92}
              roughness={0.26}
              clearcoat={0.7}
            />
          </mesh>
          {[0, Math.PI].map((rot, idx) => (
            <mesh key={idx} position={[Math.cos(rot) * 2.18, Math.sin(rot) * 2.18, 0]}>
              <octahedronGeometry args={[0.085, 0]} />
              <meshStandardMaterial
                color="#1EE67A"
                emissive="#1EE67A"
                emissiveIntensity={2.6}
                roughness={0.12}
              />
            </mesh>
          ))}
        </group>

        {/* Outer Arcane Meridian Ring 03 */}
        <group ref={ring3Ref} rotation={[Math.PI / 2.3, -0.3, 0]}>
          <mesh>
            <torusGeometry args={[2.54, 0.008, 12, 128]} />
            <meshBasicMaterial color="#1EE67A" transparent opacity={0.38} />
          </mesh>
        </group>

        {/* Rising Emerald & Bronze Embers */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={emberMatRef}
            vertexShader={EMBER_VERTEX}
            fragmentShader={EMBER_FRAGMENT}
            uniforms={emberUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* Footer Doomsday Arcane Rift Horizon Wave */}
      <mesh ref={waveMeshRef} rotation={[-Math.PI / 2.55, 0, 0]} position={[0, -3.4, -1.5]}>
        <planeGeometry args={[20, 11, 76, 44]} />
        <shaderMaterial
          ref={waveMatRef}
          vertexShader={RIFT_VERTEX}
          fragmentShader={RIFT_FRAGMENT}
          uniforms={waveUniforms}
          wireframe
          transparent
          depthWrite={false}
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
  const pulseRef = useRef(0);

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
      pulseRef.current = 1.2;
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
          camera={{ position: [0, 0.15, 6.4], fov: 40, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.32} />
            <directionalLight position={[5, 6, 5]} intensity={1.9} color="#eef5f0" />
            <directionalLight position={[-5, 1, -2]} intensity={2.8} color="#1EE67A" />
            <pointLight position={[2, -3, 3]} intensity={1.5} color="#C49347" distance={12} />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={3.0}
                position={[0, 6, 3]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[10, 2.2, 1]}
                color="#e5ece8"
              />
              <Lightformer
                form="rect"
                intensity={4.0}
                position={[-6, 1.5, -1]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[7, 1.8, 1]}
                color="#1EE67A"
              />
              <Lightformer
                form="ring"
                intensity={1.8}
                position={[5, -2, 3]}
                rotation={[0, -Math.PI / 3, 0]}
                scale={4.5}
                color="#C49347"
              />
            </Environment>

            <DoomsdayWorldScene
              scrollRef={scrollRef}
              pointerRef={pointerRef}
              pulseRef={pulseRef}
            />
          </Suspense>
        </Canvas>
      </div>
    </WorldErrorBoundary>
  );
}
