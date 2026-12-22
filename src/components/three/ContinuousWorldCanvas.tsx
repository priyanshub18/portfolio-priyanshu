"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { AvatarBust3D } from "@/components/three/AvatarBust3D";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

/* ============================================================================
   SHADER 1: SLIPSTREAM PARTICLE GALAXY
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
    float angle = uTime * 0.12 + aPhase * 0.15 + uScroll * 2.2;
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(uTime * 0.8 + aPhase) * 0.12;

    float spread = 1.0 + smoothstep(0.12, 0.65, uScroll) * 1.45 + uPulse * 0.22;
    pos *= spread;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aScale * (30.0 + uPulse * 14.0)) / -mvPos.z, 1.5, 7.0);
    vAlpha = 0.24 + 0.42 * (0.5 + 0.5 * sin(uTime * 1.8 + aPhase));
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  uniform float uIsLight;
  varying float vAlpha;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.06, dist);
    vec3 darkCol = mix(vec3(0.824, 1.0, 0.0), vec3(0.96, 0.98, 0.94), glow * 0.45);
    vec3 lightCol = mix(vec3(0.30, 0.45, 0.02), vec3(0.14, 0.18, 0.12), glow * 0.4);
    vec3 col = mix(darkCol, lightCol, uIsLight);
    float alphaMul = mix(1.0, 0.55, uIsLight);
    gl_FragColor = vec4(col, glow * vAlpha * alphaMul);
  }
`;

/* ============================================================================
   SHADER 2: FOOTER TOPOGRAPHIC WAVE HORIZON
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
  uniform float uIsLight;
  varying float vElev;
  varying vec2 vUv;

  void main() {
    float edgeFade = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x)
                   * smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
    float crest = smoothstep(-0.2, 0.75, vElev);
    vec3 darkCol = mix(vec3(0.24, 0.32, 0.12), vec3(0.824, 1.0, 0.0), crest);
    vec3 lightCol = mix(vec3(0.45, 0.54, 0.32), vec3(0.26, 0.42, 0.0), crest);
    vec3 col = mix(darkCol, lightCol, uIsLight);
    gl_FragColor = vec4(col, edgeFade * (0.15 + crest * 0.42) * uWaveAlpha);
  }
`;

function ContinuousWorldScene({
  scrollRef,
  pointerRef,
  pulseRef,
  isLight,
}: {
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<THREE.Vector2>;
  pulseRef: React.MutableRefObject<number>;
  isLight: boolean;
}) {
  const { viewport } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const particleRigRef = useRef<THREE.Group>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMeshRef = useRef<THREE.Mesh>(null);

  const smoothScroll = useRef(0);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPulse: { value: 0 },
      uIsLight: { value: 0 },
    }),
    []
  );

  const waveUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uWaveAlpha: { value: 0 },
      uIsLight: { value: 0 },
    }),
    []
  );

  const { positions, scales, phases } = useMemo(() => {
    const count = 900;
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
      const ringRadius = 2.35 + r1 * 1.75;
      const spreadY = (r2 - 0.5) * 2.2;

      pos[i * 3] = Math.cos(t) * ringRadius;
      pos[i * 3 + 1] = spreadY + Math.sin(t * 2.0) * 0.45;
      pos[i * 3 + 2] = Math.sin(t) * ringRadius - 0.8;

      sc[i] = 0.5 + r3 * 1.25;
      ph[i] = r2 * Math.PI * 2;
    }
    return { positions: pos, scales: sc, phases: ph };
  }, []);

  const isDesktop = viewport.width > 7.0;
  const heroX = isDesktop ? viewport.width * 0.24 : 0;
  const baseScale = isDesktop ? 0.98 : 0.7;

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
    const posY = Math.sin(t * 0.85) * 0.05 + heroBlend * 0.15 - deepBlend * 0.4;
    const posZ = -heroBlend * 2.4 - deepBlend * 2.2;
    const dynScale = baseScale * (1 - deepBlend * 0.25 + pulse * 0.05);

    if (particleMatRef.current) {
      particleMatRef.current.uniforms.uTime.value = t;
      particleMatRef.current.uniforms.uScroll.value = s;
      particleMatRef.current.uniforms.uPulse.value = pulse;
      particleMatRef.current.uniforms.uIsLight.value = isLight ? 1 : 0;
    }

    if (waveMatRef.current) {
      waveMatRef.current.uniforms.uTime.value = t;
      waveMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      waveMatRef.current.uniforms.uWaveAlpha.value = waveBlend;
      waveMatRef.current.uniforms.uIsLight.value = isLight ? 1 : 0;
    }

    if (waveMeshRef.current) {
      waveMeshRef.current.position.y = THREE.MathUtils.lerp(-3.4, -1.05, waveBlend);
    }

    if (rootRef.current) {
      rootRef.current.position.set(posX, posY, posZ);
      rootRef.current.scale.setScalar(dynScale);
    }

    if (particleRigRef.current) {
      particleRigRef.current.rotation.y =
        t * 0.08 + smoothPointer.current.x * 0.22 + s * Math.PI * 1.1;
      particleRigRef.current.rotation.x = 0.12 - smoothPointer.current.y * 0.15 + heroBlend * 0.25;
    }
  });

  return (
    <>
      <group ref={rootRef} position={[heroX, 0, 0]}>
        <AvatarBust3D
          smoothScroll={smoothScroll}
          smoothPointer={smoothPointer}
          pulseRef={pulseRef}
          baseYaw={isDesktop ? -0.22 : 0}
          isLight={isLight}
        />

        {/* Ambient Slipstream Particle Field */}
        <group ref={particleRigRef}>
          <points>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[positions, 3]} />
              <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
              <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
            </bufferGeometry>
            <shaderMaterial
              key={`particles-${isLight ? "light" : "dark"}`}
              ref={particleMatRef}
              vertexShader={PARTICLE_VERTEX}
              fragmentShader={PARTICLE_FRAGMENT}
              uniforms={particleUniforms}
              transparent
              depthWrite={false}
              blending={isLight ? THREE.NormalBlending : THREE.AdditiveBlending}
            />
          </points>
        </group>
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
  const { theme } = usePortfolio();
  const isLight = theme === "light";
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
          camera={{ position: [0, 0.12, 6.2], fov: 40, near: 0.1, far: 60 }}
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
              isLight={isLight}
            />
          </Suspense>
        </Canvas>
      </div>
    </WorldErrorBoundary>
  );
}
