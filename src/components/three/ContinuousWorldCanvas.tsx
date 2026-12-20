"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

/* ============================================================================
   SHADER 1: LIQUID-OBSIDIAN SCULPTED CORE
   ============================================================================ */
const CORE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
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

  float evalDisplace(vec3 p) {
    float freq = 1.45 + uScroll * 0.9;
    float t = uTime * 0.36;
    float n1 = snoise(p * freq + vec3(t, -t * 0.7, t * 0.4));
    float n2 = snoise(p * (freq * 2.2) - vec3(t * 0.8, t * 0.5, -t * 0.6)) * 0.42;
    float pointerWave = sin(p.x * 3.0 + uPointer.x * 2.5) * cos(p.y * 3.0 + uPointer.y * 2.5) * 0.08;
    float shockwave = sin(p.y * 9.0 - uTime * 12.0) * uPulse * 0.16;
    return (n1 + n2) * (0.24 + uScroll * 0.12) + pointerWave + shockwave;
  }

  void main() {
    float d = evalDisplace(position);
    vec3 displaced = position + normal * d;

    float eps = 0.025;
    vec3 tangent = normalize(cross(normal, abs(normal.y) > 0.9 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0)));
    vec3 bitangent = normalize(cross(normal, tangent));
    vec3 pT = position + tangent * eps;
    vec3 pB = position + bitangent * eps;
    vec3 dT = (pT + normalize(pT) * evalDisplace(pT)) - displaced;
    vec3 dB = (pB + normalize(pB) * evalDisplace(pB)) - displaced;
    vec3 perturbedNormal = normalize(cross(dT, dB));

    vDisplace = d;
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * perturbedNormal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  uniform float uOpacity;
  uniform vec2 uPointer;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplace;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);

    vec3 keyLight = normalize(vec3(3.5 + uPointer.x * 2.5, 4.2 + uPointer.y * 2.0, 4.0));
    vec3 rimLight = normalize(vec3(-4.0, -1.2, -2.5));

    float diffKey = max(dot(N, keyLight), 0.0);
    float diffRim = max(dot(N, rimLight), 0.0);

    vec3 H1 = normalize(keyLight + V);
    float spec1 = pow(max(dot(N, H1), 0.0), 54.0);

    vec3 H2 = normalize(rimLight + V);
    float spec2 = pow(max(dot(N, H2), 0.0), 28.0);

    float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

    vec3 obsidian = vec3(0.04, 0.048, 0.044);
    vec3 carbonSheen = vec3(0.14, 0.16, 0.13);
    vec3 mossLime = vec3(0.66, 0.78, 0.20);
    vec3 signalLime = vec3(0.824, 1.0, 0.0);
    vec3 coolWhite = vec3(0.96, 0.98, 0.94);

    float contourWave = abs(fract((vDisplace * 9.5) - uTime * 0.14) - 0.5);
    float contourLine = 1.0 - smoothstep(0.025, 0.068, contourWave);
    float crestMask = smoothstep(0.02, 0.26, vDisplace);

    vec3 color = mix(obsidian, carbonSheen, diffKey * 0.75 + 0.15);
    color += mossLime * diffRim * 0.34;
    color += coolWhite * spec1 * 0.75;
    color += signalLime * spec2 * 0.65;
    color += signalLime * fresnel * (0.98 + uScroll * 0.4 + uPulse * 0.9);
    color += signalLime * contourLine * (0.24 + crestMask * 0.56 + uPulse * 0.55);

    gl_FragColor = vec4(color, uOpacity);
  }
`;

/* ============================================================================
   SHADER 2: SLIPSTREAM PARTICLE GALAXY
   ============================================================================ */
const PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float angle = uTime * 0.14 + aPhase * 0.15 + uScroll * 2.2;
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(uTime * 0.8 + aPhase) * 0.12;

    // Expand gracefully into a sweeping starfield slipstream mid-page
    float spread = 1.0 + smoothstep(0.12, 0.65, uScroll) * 1.45 + uPulse * 0.24;
    pos *= spread;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aScale * (34.0 + uPulse * 14.0)) / -mvPos.z, 1.5, 8.0);
    vAlpha = 0.28 + 0.48 * (0.5 + 0.5 * sin(uTime * 1.8 + aPhase));
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.06, dist);
    vec3 col = mix(vec3(0.824, 1.0, 0.0), vec3(0.96, 0.98, 0.94), glow * 0.45);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

/* ============================================================================
   SHADER 3: FOOTER TOPOGRAPHIC WAVE HORIZON
   ============================================================================ */
const WAVE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float w1 = sin(pos.x * 0.68 + uTime * 0.55) * cos(pos.y * 0.54 - uTime * 0.42);
    float w2 = sin((pos.x + pos.y) * 0.44 - uTime * 0.35) * 0.55;
    float mouseBump = exp(-distance(uv, uPointer * 0.5 + 0.5) * 3.5) * 0.7;
    float elev = (w1 + w2) * 0.52 + mouseBump;
    pos.z += elev;
    vElev = elev;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const WAVE_FRAGMENT = /* glsl */ `
  uniform float uWaveAlpha;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x)
                   * smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float crest = smoothstep(-0.2, 0.75, vElev);
    vec3 olive = vec3(0.24, 0.32, 0.12);
    vec3 lime = vec3(0.824, 1.0, 0.0);
    vec3 col = mix(olive, lime, crest);
    gl_FragColor = vec4(col, edgeFade * (0.15 + crest * 0.42) * uWaveAlpha);
  }
`;

function ContinuousWorldScene({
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
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMeshRef = useRef<THREE.Mesh>(null);
  const shroud1Ref = useRef<THREE.Group>(null);
  const shroud2Ref = useRef<THREE.Group>(null);
  const shroud3Ref = useRef<THREE.Group>(null);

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

  const particleUniforms = useMemo(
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
    const count = 1050;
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
      const ringRadius = 2.0 + r1 * 1.65;
      const spreadY = (r2 - 0.5) * 1.9;

      pos[i * 3] = Math.cos(t) * ringRadius;
      pos[i * 3 + 1] = spreadY + Math.sin(t * 2.0) * 0.4;
      pos[i * 3 + 2] = Math.sin(t) * ringRadius;

      sc[i] = 0.55 + r3 * 1.35;
      ph[i] = r2 * Math.PI * 2;
    }
    return { positions: pos, scales: sc, phases: ph };
  }, []);

  const isDesktop = viewport.width > 7.0;
  // Keeps hero sculpture strictly on the right side so left typography is NEVER covered!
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

    // Choreographed 4-chapter journey across page scroll (0 -> 1):
    // Chapter 1 (0.00 - 0.16): Hero right half, crisp & full prominence
    // Chapter 2 (0.16 - 0.55): Glides toward center-back, shrouds flare wide, soft dimmed opacity behind cards
    // Chapter 3 (0.55 - 0.82): Pulls deeper into space while particles expand into slipstream starfield
    // Chapter 4 (0.82 - 1.00): Topographic wireframe wave horizon rises at the footer
    const heroBlend = THREE.MathUtils.smoothstep(s, 0.02, 0.22);
    const deepBlend = THREE.MathUtils.smoothstep(s, 0.48, 0.84);
    const waveBlend = THREE.MathUtils.smoothstep(s, 0.72, 0.96);

    const posX = THREE.MathUtils.lerp(heroX, isDesktop ? -heroX * 0.35 : 0, heroBlend) * (1 - deepBlend * 0.5);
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

    if (particleMatRef.current) {
      particleMatRef.current.uniforms.uTime.value = t;
      particleMatRef.current.uniforms.uScroll.value = s;
      particleMatRef.current.uniforms.uPulse.value = pulse;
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
      rootRef.current.rotation.y = t * 0.14 + smoothPointer.current.x * 0.35 + s * Math.PI * 1.4;
      rootRef.current.rotation.x = 0.18 - smoothPointer.current.y * 0.22 + heroBlend * 0.35;
      rootRef.current.scale.setScalar(dynScale);
    }

    if (shroud1Ref.current) {
      shroud1Ref.current.rotation.z = t * 0.32 + s * 3.2;
      shroud1Ref.current.scale.setScalar(1 + heroBlend * 0.42 + pulse * 0.18);
    }

    if (shroud2Ref.current) {
      shroud2Ref.current.rotation.z = -t * 0.24 - s * 2.6;
      shroud2Ref.current.scale.setScalar(1 + heroBlend * 0.55 + pulse * 0.22);
    }

    if (shroud3Ref.current) {
      shroud3Ref.current.rotation.z = t * 0.18 + s * 1.8;
      shroud3Ref.current.scale.setScalar(1 + heroBlend * 0.38 + pulse * 0.15);
    }
  });

  return (
    <>
      <group ref={rootRef} position={[heroX, 0, 0]}>
        <mesh>
          <icosahedronGeometry args={[1.28, 48]} />
          <shaderMaterial
            ref={coreMatRef}
            vertexShader={CORE_VERTEX}
            fragmentShader={CORE_FRAGMENT}
            uniforms={coreUniforms}
            transparent
          />
        </mesh>

        <group ref={shroud1Ref} rotation={[0.55, 0.25, 0]}>
          <mesh>
            <torusGeometry args={[1.82, 0.055, 24, 96, Math.PI * 0.72]} />
            <meshPhysicalMaterial
              color="#111412"
              metalness={0.94}
              roughness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[1.82, 0.055, 24, 96, Math.PI * 0.72]} />
            <meshPhysicalMaterial
              color="#111412"
              metalness={0.94}
              roughness={0.14}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.88, 0.009, 12, 120]} />
            <meshBasicMaterial color="#D2FF00" transparent opacity={0.78} />
          </mesh>
        </group>

        <group ref={shroud2Ref} rotation={[-0.78, 0.65, 0.4]}>
          <mesh>
            <torusGeometry args={[2.16, 0.036, 20, 96, Math.PI * 0.55]} />
            <meshPhysicalMaterial
              color="#161A14"
              metalness={0.92}
              roughness={0.16}
              clearcoat={1}
            />
          </mesh>
          <mesh rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[2.16, 0.036, 20, 96, Math.PI * 0.55]} />
            <meshPhysicalMaterial
              color="#161A14"
              metalness={0.92}
              roughness={0.16}
              clearcoat={1}
            />
          </mesh>
          {[0, Math.PI].map((rot, idx) => (
            <mesh key={idx} position={[Math.cos(rot) * 2.16, Math.sin(rot) * 2.16, 0]}>
              <sphereGeometry args={[0.06, 20, 20]} />
              <meshStandardMaterial
                color="#D2FF00"
                emissive="#D2FF00"
                emissiveIntensity={2.5}
                roughness={0.1}
              />
            </mesh>
          ))}
        </group>

        <group ref={shroud3Ref} rotation={[Math.PI / 2.3, -0.3, 0]}>
          <mesh>
            <torusGeometry args={[2.52, 0.007, 12, 128]} />
            <meshBasicMaterial color="#A9C632" transparent opacity={0.42} />
          </mesh>
        </group>

        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={particleMatRef}
            vertexShader={PARTICLE_VERTEX}
            fragmentShader={PARTICLE_FRAGMENT}
            uniforms={particleUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      {/* Footer 3D Topographic Wireframe Wave Horizon */}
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
      pulseRef.current = 1.15;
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
            <ambientLight intensity={0.35} />
            <directionalLight position={[5, 6, 5]} intensity={1.8} color="#f5f8f0" />
            <directionalLight position={[-5, 1, -2]} intensity={2.5} color="#D2FF00" />
            <pointLight position={[2, -3, 3]} intensity={1.4} color="#A9C632" distance={12} />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={3.0}
                position={[0, 6, 3]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[10, 2.2, 1]}
                color="#ffffff"
              />
              <Lightformer
                form="rect"
                intensity={3.6}
                position={[-6, 1.5, -1]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[7, 1.8, 1]}
                color="#D2FF00"
              />
              <Lightformer
                form="ring"
                intensity={1.8}
                position={[5, -2, 3]}
                rotation={[0, -Math.PI / 3, 0]}
                scale={4.5}
                color="#c8db9e"
              />
            </Environment>

            <ContinuousWorldScene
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
