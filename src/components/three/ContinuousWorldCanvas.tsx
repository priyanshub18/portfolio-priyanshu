"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { DoomFigurine } from "./DoomFigurine";

/* ============================================================================
   SHADER 1: RAYLEIGH ATMOSPHERE FRESNEL HALO (BLUE FOR EARTH-616 / EMERALD FOR MIRROR EARTH)
   ============================================================================ */
const ATMOS_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMOS_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec3 vNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float rim = pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 3.1);
    gl_FragColor = vec4(uColor, rim * uIntensity);
  }
`;

/* ============================================================================
   SHADER 2: INCURSION COLLISION RIFT SHOCKWAVE RING (BLAZING EMERALD + MOLTEN SOLAR)
   ============================================================================ */
const INCURSION_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const INCURSION_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  varying vec2 vUv;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);
    float angle = atan(centered.y, centered.x);

    // Jagged crackling incursion ring between the two colliding Earths
    float crackle = sin(angle * 12.0 + uTime * 3.8) * 0.045
                  + cos(angle * 23.0 - uTime * 5.2) * 0.025;
    float ringRadius = 0.58 + crackle + uPulse * 0.09;
    float band = exp(-pow((r - ringRadius) * 11.0, 2.0));
    float innerFlare = exp(-r * 3.2) * (0.45 + uScroll * 0.4 + uPulse * 0.7);

    vec3 emerald = vec3(0.118, 0.902, 0.478); // #1EE67A
    vec3 molten = vec3(1.0, 0.62, 0.16);      // atmospheric fiery impact glow
    vec3 coreWhite = vec3(0.92, 1.0, 0.96);

    float mixHot = smoothstep(0.4, 0.95, sin(angle * 5.0 - uTime * 2.4) * 0.5 + 0.5);
    vec3 col = mix(emerald, molten, mixHot * 0.42);
    col = mix(col, coreWhite, smoothstep(0.65, 1.0, band));

    float alpha = clamp((band * 1.15 + innerFlare) * (1.0 - smoothstep(0.85, 1.0, r)), 0.0, 1.0);
    gl_FragColor = vec4(col, alpha * (0.78 + uPulse * 0.35));
  }
`;

/* ============================================================================
   SHADER 3: INCURSION SPARKS & RISING EMERALD EMBERS
   ============================================================================ */
const SPARK_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  varying float vWarm;

  void main() {
    vec3 pos = position;
    float angle = uTime * 0.14 + aPhase * 0.22 + uScroll * 1.9;
    float c = cos(angle);
    float s = sin(angle);
    pos.xz = mat2(c, -s, s, c) * pos.xz;
    pos.y += sin(uTime * 0.9 + aPhase) * 0.14;
    pos *= (1.0 + smoothstep(0.1, 0.7, uScroll) * 1.25 + uPulse * 0.22);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aScale * (30.0 + uPulse * 14.0)) / -mvPos.z, 1.4, 7.6);
    vAlpha = 0.28 + 0.55 * (0.5 + 0.5 * sin(uTime * 2.2 + aPhase));
    vWarm = step(0.76, fract(aPhase * 3.71));
  }
`;

const SPARK_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vWarm;
  void main() {
    float dist = length(gl_PointCoord - vec2(0.5));
    if (dist > 0.5) discard;
    float glow = smoothstep(0.5, 0.05, dist);
    vec3 emerald = vec3(0.118, 0.902, 0.478);
    vec3 ember = vec3(0.98, 0.65, 0.22);
    vec3 col = mix(emerald, ember, vWarm);
    col = mix(col, vec3(0.95, 1.0, 0.96), glow * 0.35);
    gl_FragColor = vec4(col, glow * vAlpha);
  }
`;

/* ============================================================================
   SHADER 4: FOOTER DOOMSDAY ARCANE RIFT HORIZON WAVE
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

function DoomsdayIncursionScene({
  scrollRef,
  pointerRef,
  pulseRef,
}: {
  scrollRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<THREE.Vector2>;
  pulseRef: React.MutableRefObject<number>;
}) {
  const { viewport } = useThree();

  // Real NASA Earth textures stored locally in /public/textures/
  const [earthMap, earthNormal, earthSpecular, earthClouds] = useLoader(THREE.TextureLoader, [
    "/textures/earth_atmos_2048.jpg",
    "/textures/earth_normal_2048.jpg",
    "/textures/earth_specular_2048.jpg",
    "/textures/earth_clouds_1024.png",
  ]);

  const stageRef = useRef<THREE.Group>(null);
  const earthARef = useRef<THREE.Group>(null);
  const earthBRef = useRef<THREE.Group>(null);
  const cloudsARef = useRef<THREE.Mesh>(null);
  const cloudsBRef = useRef<THREE.Mesh>(null);
  const doomRef = useRef<THREE.Group>(null);
  const debrisGroupRef = useRef<THREE.Group>(null);

  const riftMatRef = useRef<THREE.ShaderMaterial>(null);
  const sparkMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMeshRef = useRef<THREE.Mesh>(null);

  const smoothScroll = useRef(0);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));

  const atmosBlueUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#42B8FF") },
      uIntensity: { value: 0.95 },
    }),
    []
  );

  const atmosEmeraldUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color("#1EE67A") },
      uIntensity: { value: 1.05 },
    }),
    []
  );

  const riftUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uPulse: { value: 0 },
    }),
    []
  );

  const sparkUniforms = useMemo(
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

  // 28 floating planetary crust debris shards erupting from the collision seam
  const debrisData = useMemo(() => {
    const items: Array<{ pos: [number, number, number]; scale: number; rot: [number, number, number] }> = [];
    for (let i = 0; i < 28; i++) {
      const s1 = Math.sin(i * 17.13 + 0.5) * 43758.5453;
      const s2 = Math.sin(i * 43.29 + 2.1) * 43758.5453;
      const s3 = Math.sin(i * 91.77 + 5.3) * 43758.5453;
      const r1 = s1 - Math.floor(s1);
      const r2 = s2 - Math.floor(s2);
      const r3 = s3 - Math.floor(s3);
      const angle = (i / 28) * Math.PI * 2;
      const radius = 0.72 + r1 * 0.95;
      items.push({
        pos: [
          Math.cos(angle) * radius,
          Math.sin(angle) * radius * 0.85,
          (r2 - 0.5) * 0.7,
        ],
        scale: 0.035 + r3 * 0.055,
        rot: [r1 * Math.PI, r2 * Math.PI, r3 * Math.PI],
      });
    }
    return items;
  }, []);

  // 1,050 incursion sparks & floating embers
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
      const ringRadius = 1.65 + r1 * 2.15;
      const spreadY = (r2 - 0.5) * 2.2;

      pos[i * 3] = Math.cos(t) * ringRadius;
      pos[i * 3 + 1] = spreadY + Math.sin(t * 2.0) * 0.4;
      pos[i * 3 + 2] = Math.sin(t) * ringRadius;

      sc[i] = 0.5 + r3 * 1.35;
      ph[i] = r2 * Math.PI * 2;
    }
    return { positions: pos, scales: sc, phases: ph };
  }, []);

  const isDesktop = viewport.width > 7.0;
  // Keeps Hero Incursion + Doom Figurine cleanly on the RIGHT half so left text is 100% unobstructed!
  const heroX = isDesktop ? viewport.width * 0.24 : 0;
  const baseScale = isDesktop ? 0.94 : 0.64;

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

    const heroBlend = THREE.MathUtils.smoothstep(s, 0.02, 0.24);
    const deepBlend = THREE.MathUtils.smoothstep(s, 0.48, 0.85);
    const waveBlend = THREE.MathUtils.smoothstep(s, 0.72, 0.96);

    // Update shader uniforms
    if (riftMatRef.current) {
      riftMatRef.current.uniforms.uTime.value = t;
      riftMatRef.current.uniforms.uScroll.value = s;
      riftMatRef.current.uniforms.uPulse.value = pulse;
    }
    if (sparkMatRef.current) {
      sparkMatRef.current.uniforms.uTime.value = t;
      sparkMatRef.current.uniforms.uScroll.value = s;
      sparkMatRef.current.uniforms.uPulse.value = pulse;
    }
    if (waveMatRef.current) {
      waveMatRef.current.uniforms.uTime.value = t;
      waveMatRef.current.uniforms.uPointer.value.copy(smoothPointer.current);
      waveMatRef.current.uniforms.uWaveAlpha.value = waveBlend;
    }
    if (waveMeshRef.current) {
      waveMeshRef.current.position.y = THREE.MathUtils.lerp(-3.4, -1.05, waveBlend);
    }

    // Whole Incursion stage glides back into cosmic depth as you scroll past Hero
    if (stageRef.current) {
      const posX =
        THREE.MathUtils.lerp(heroX, isDesktop ? -heroX * 0.28 : 0, heroBlend) *
        (1 - deepBlend * 0.5);
      const posY = Math.sin(t * 0.75) * 0.06 + heroBlend * 0.25 - deepBlend * 0.5;
      const posZ = -heroBlend * 2.8 - deepBlend * 2.6;
      stageRef.current.position.set(posX, posY, posZ);
      stageRef.current.rotation.y = smoothPointer.current.x * 0.16 + heroBlend * 0.45;
      stageRef.current.rotation.x = -smoothPointer.current.y * 0.1;
      stageRef.current.scale.setScalar(baseScale * (1 - deepBlend * 0.24));
    }

    // Two Real Earths physically converge closer together on scroll & pulse!
    const converge = heroBlend * 0.34 + pulse * 0.08;
    if (earthARef.current) {
      earthARef.current.position.set(-0.92 + converge, 0.68 - converge * 0.62, -0.52);
      earthARef.current.rotation.y = t * 0.14 + 1.1;
    }
    if (earthBRef.current) {
      earthBRef.current.position.set(0.96 - converge, -0.58 + converge * 0.58, -0.68);
      earthBRef.current.rotation.y = -t * 0.16 + 3.4;
    }

    if (cloudsARef.current) cloudsARef.current.rotation.y = t * 0.05;
    if (cloudsBRef.current) cloudsBRef.current.rotation.y = -t * 0.06;

    // Shattered debris tumbles around the collision seam
    if (debrisGroupRef.current) {
      debrisGroupRef.current.rotation.z = t * 0.22 + s * 1.4;
      debrisGroupRef.current.scale.setScalar(1 + pulse * 0.18);
    }

    // Doctor Doom Figurine floats commandingly in the foreground of the Hero Incursion
    if (doomRef.current) {
      doomRef.current.position.set(
        0.04,
        -0.55 + Math.sin(t * 1.15) * 0.055 - heroBlend * 1.4,
        0.85 - heroBlend * 1.2
      );
      const doomScale = THREE.MathUtils.lerp(0.94, 0.45, heroBlend) * (1 - waveBlend * 0.8);
      doomRef.current.scale.setScalar(Math.max(0.01, doomScale));
    }
  });

  return (
    <>
      <group ref={stageRef} position={[heroX, 0, 0]}>
        {/* ============================================================
            EARTH-616 (UPPER-LEFT — REAL NASA BLUE MARBLE + BLUE HALO)
           ============================================================ */}
        <group ref={earthARef} position={[-0.92, 0.68, -0.52]} rotation={[0.28, 1.1, 0.22]}>
          <mesh>
            <sphereGeometry args={[1.08, 64, 64]} />
            <meshPhongMaterial
              map={earthMap}
              normalMap={earthNormal}
              normalScale={new THREE.Vector2(1.4, 1.4)}
              specularMap={earthSpecular}
              specular={new THREE.Color("#4B7EA8")}
              shininess={22}
            />
          </mesh>
          {/* Independent Drifting White Cloud Shell */}
          <mesh ref={cloudsARef}>
            <sphereGeometry args={[1.102, 48, 48]} />
            <meshLambertMaterial
              map={earthClouds}
              transparent
              opacity={0.78}
              depthWrite={false}
            />
          </mesh>
          {/* Rayleigh Blue Atmospheric Scattering Glow */}
          <mesh>
            <sphereGeometry args={[1.18, 48, 48]} />
            <shaderMaterial
              vertexShader={ATMOS_VERTEX}
              fragmentShader={ATMOS_FRAGMENT}
              uniforms={atmosBlueUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              side={THREE.BackSide}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* ============================================================
            MIRROR / DOOMSDAY EARTH (LOWER-RIGHT — REAL EARTH + EMERALD INCURSION TINT)
           ============================================================ */}
        <group ref={earthBRef} position={[0.96, -0.58, -0.68]} rotation={[-0.32, 3.4, -0.25]}>
          <mesh>
            <sphereGeometry args={[1.04, 64, 64]} />
            <meshPhongMaterial
              map={earthMap}
              color="#B8EBD0"
              normalMap={earthNormal}
              normalScale={new THREE.Vector2(1.6, 1.6)}
              specularMap={earthSpecular}
              specular={new THREE.Color("#1EE67A")}
              emissive={new THREE.Color("#072615")}
              shininess={26}
            />
          </mesh>
          <mesh ref={cloudsBRef}>
            <sphereGeometry args={[1.062, 48, 48]} />
            <meshLambertMaterial
              map={earthClouds}
              color="#D5FFE6"
              transparent
              opacity={0.7}
              depthWrite={false}
            />
          </mesh>
          {/* Doomsday Emerald Atmospheric Halo */}
          <mesh>
            <sphereGeometry args={[1.15, 48, 48]} />
            <shaderMaterial
              vertexShader={ATMOS_VERTEX}
              fragmentShader={ATMOS_FRAGMENT}
              uniforms={atmosEmeraldUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              side={THREE.BackSide}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* ============================================================
            INCURSION COLLISION RIFT & SHATTERED TECTONIC DEBRIS
           ============================================================ */}
        <group position={[0.02, 0.06, -0.52]} rotation={[0.2, 0.25, -0.58]}>
          <mesh>
            <planeGeometry args={[2.9, 2.9]} />
            <shaderMaterial
              ref={riftMatRef}
              vertexShader={INCURSION_VERTEX}
              fragmentShader={INCURSION_FRAGMENT}
              uniforms={riftUniforms}
              transparent
              blending={THREE.AdditiveBlending}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          <group ref={debrisGroupRef}>
            {debrisData.map((d, i) => (
              <mesh key={i} position={d.pos} rotation={d.rot} scale={d.scale}>
                <dodecahedronGeometry args={[1, 0]} />
                <meshStandardMaterial
                  color="#39443E"
                  emissive={i % 3 === 0 ? "#1EE67A" : "#C46D24"}
                  emissiveIntensity={i % 3 === 0 ? 1.1 : 0.7}
                  roughness={0.55}
                  metalness={0.65}
                />
              </mesh>
            ))}
          </group>
        </group>

        {/* ============================================================
            FOREGROUND CENTERPIECE: SCULPTED 3D DOCTOR DOOM FIGURINE
           ============================================================ */}
        <group ref={doomRef} position={[0.04, -0.55, 0.85]} scale={0.94}>
          <DoomFigurine pointerRef={pointerRef} pulseRef={pulseRef} />
        </group>

        {/* Swirling Incursion Embers & Sparks */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[positions, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[scales, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[phases, 1]} />
          </bufferGeometry>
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
      pulseRef.current = 1.25;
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
          camera={{ position: [0, 0.12, 6.4], fov: 40, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            {/* Theatrical Sun Key + Doomsday Emerald Incursion Rim Lighting */}
            <ambientLight intensity={0.48} />
            <directionalLight position={[5.5, 4.5, 5.5]} intensity={2.3} color="#fff9ee" />
            <directionalLight position={[-5, 1.5, -2]} intensity={2.4} color="#1EE67A" />
            <pointLight position={[1.5, 0.2, 1.5]} intensity={1.9} color="#1EE67A" distance={9} />
            <pointLight position={[0, -2.8, 3.2]} intensity={1.1} color="#C49347" distance={10} />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.8}
                position={[0, 6, 3]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[10, 2.2, 1]}
                color="#eef6f2"
              />
              <Lightformer
                form="rect"
                intensity={3.6}
                position={[-6, 1.5, -1]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[7, 1.8, 1]}
                color="#1EE67A"
              />
              <Lightformer
                form="ring"
                intensity={1.7}
                position={[5, -2, 3]}
                rotation={[0, -Math.PI / 3, 0]}
                scale={4.5}
                color="#C49347"
              />
            </Environment>

            <DoomsdayIncursionScene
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
