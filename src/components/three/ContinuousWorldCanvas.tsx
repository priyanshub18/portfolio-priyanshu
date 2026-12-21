"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";

/* ============================================================================
   SHADER 1: ORDERED ARCHITECTURAL TELEMETRY FIELD (MICRO-NODES)
   Replaces generic space-galaxy particles with a deterministic 3D lattice.
   ============================================================================ */
const LATTICE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform float uPulse;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;
  varying float vHighlight;

  void main() {
    vec3 pos = position;

    // Gentle deterministic vertical breathing along grid columns
    pos.y += sin(uTime * 0.65 + aPhase) * 0.06;

    // Expand gracefully into a wide ambient coordinate field while scrolling
    float spread = 1.0 + smoothstep(0.10, 0.65, uScroll) * 1.35 + uPulse * 0.14;
    pos *= spread;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;
    gl_PointSize = clamp((aScale * (22.0 + uPulse * 10.0)) / -mvPos.z, 1.5, 5.5);

    float wave = 0.5 + 0.5 * sin(uTime * 1.4 + aPhase);
    vHighlight = smoothstep(0.72, 1.0, wave) + uPulse * 0.6;
    vAlpha = (0.16 + 0.34 * wave) * (1.0 - smoothstep(0.75, 0.98, uScroll) * 0.7);
  }
`;

const LATTICE_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  varying float vHighlight;

  void main() {
    // Crisp square micro-voxel (instead of soft fuzzy stars)
    vec2 uv = abs(gl_PointCoord - vec2(0.5));
    float box = max(uv.x, uv.y);
    if (box > 0.42) discard;

    vec3 muted = vec3(0.58, 0.64, 0.52);
    vec3 lime = vec3(0.824, 1.0, 0.0);
    vec3 col = mix(muted, lime, clamp(vHighlight, 0.0, 1.0));
    gl_FragColor = vec4(col, vAlpha);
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

/* ============================================================================
   ARCHITECTURAL TOPOLOGY DATA: 3-TIER DISTRIBUTED AGENT GATEWAY GRAPH
   Tier 1 (Top):    AI Agents / Ingress Clients
   Tier 2 (Center): Core LLM Gateway + Policy / Rate-Limit Relays
   Tier 3 (Bottom): Async Workers / pgvector / Docker Sandboxes / WS Broker
   ============================================================================ */
type Vec3Tuple = [number, number, number];

interface NodeSpec {
  id: string;
  tier: "top" | "mid" | "bot";
  pos: Vec3Tuple;
  size: Vec3Tuple;
  accent: "lime" | "chalk";
}

interface RouteSegment {
  points: THREE.Vector3[];
  cumulative: number[];
  totalLength: number;
  startTier: "top" | "mid" | "bot";
  endTier: "top" | "mid" | "bot";
  accent: "lime" | "chalk";
}

interface PacketSpec {
  routeIndex: number;
  offset: number;
  speed: number;
  direction: 1 | -1;
  isPrimary: boolean;
}

const TOP_BASE_Y = 1.28;
const BOT_BASE_Y = -1.28;

const NODES: NodeSpec[] = [
  // Tier 1: Agent / Ingress Nodes (Top Layer)
  { id: "agent-1", tier: "top", pos: [-1.18, 0, -1.05], size: [0.46, 0.22, 0.46], accent: "lime" },
  { id: "agent-2", tier: "top", pos: [1.18, 0, -1.05], size: [0.46, 0.22, 0.46], accent: "chalk" },
  { id: "agent-3", tier: "top", pos: [1.18, 0, 1.05], size: [0.46, 0.22, 0.46], accent: "lime" },
  { id: "agent-4", tier: "top", pos: [-1.18, 0, 1.05], size: [0.46, 0.22, 0.46], accent: "chalk" },

  // Tier 2: Gateway Relays / Rate-Limiters (Middle Layer)
  { id: "relay-n", tier: "mid", pos: [0, 0, -1.48], size: [0.36, 0.3, 0.36], accent: "lime" },
  { id: "relay-e", tier: "mid", pos: [1.48, 0, 0], size: [0.36, 0.3, 0.36], accent: "chalk" },
  { id: "relay-s", tier: "mid", pos: [0, 0, 1.48], size: [0.36, 0.3, 0.36], accent: "lime" },
  { id: "relay-w", tier: "mid", pos: [-1.48, 0, 0], size: [0.36, 0.3, 0.36], accent: "chalk" },

  // Tier 3: Workers / Vector DB / Sandbox / WS Nodes (Bottom Layer)
  { id: "worker-1", tier: "bot", pos: [-1.12, 0, -1.12], size: [0.5, 0.34, 0.5], accent: "chalk" },
  { id: "worker-2", tier: "bot", pos: [1.12, 0, -1.12], size: [0.5, 0.34, 0.5], accent: "lime" },
  { id: "worker-3", tier: "bot", pos: [1.12, 0, 1.12], size: [0.5, 0.34, 0.5], accent: "chalk" },
  { id: "worker-4", tier: "bot", pos: [-1.12, 0, 1.12], size: [0.5, 0.34, 0.5], accent: "lime" },
];

/** Builds a clean 90-degree orthogonal (PCB-style) polyline between two 3D points */
function buildOrthogonalPath(
  from: Vec3Tuple,
  to: Vec3Tuple,
  midY: number,
  xFirst = true
): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [];
  const pushUnique = (x: number, y: number, z: number) => {
    const v = new THREE.Vector3(x, y, z);
    if (pts.length === 0 || pts[pts.length - 1].distanceToSquared(v) > 1e-5) {
      pts.push(v);
    }
  };

  pushUnique(from[0], from[1], from[2]);
  pushUnique(from[0], midY, from[2]);
  if (xFirst) {
    pushUnique(to[0], midY, from[2]);
  } else {
    pushUnique(from[0], midY, to[2]);
  }
  pushUnique(to[0], midY, to[2]);
  pushUnique(to[0], to[1], to[2]);
  return pts;
}

function createRoute(
  points: THREE.Vector3[],
  startTier: "top" | "mid" | "bot",
  endTier: "top" | "mid" | "bot",
  accent: "lime" | "chalk"
): RouteSegment {
  const cumulative = [0];
  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    totalLength += points[i].distanceTo(points[i - 1]);
    cumulative.push(totalLength);
  }
  return { points, cumulative, totalLength, startTier, endTier, accent };
}

function sampleRoute(
  route: RouteSegment,
  tNormalized: number,
  outPos: THREE.Vector3,
  outDir: THREE.Vector3
) {
  const targetDist = THREE.MathUtils.clamp(tNormalized, 0, 1) * route.totalLength;
  const { points, cumulative } = route;

  for (let i = 1; i < points.length; i++) {
    if (targetDist <= cumulative[i] || i === points.length - 1) {
      const segStart = cumulative[i - 1];
      const segLen = Math.max(cumulative[i] - segStart, 1e-5);
      const localT = (targetDist - segStart) / segLen;
      outPos.lerpVectors(points[i - 1], points[i], localT);
      outDir.subVectors(points[i], points[i - 1]).normalize();
      return;
    }
  }
}

/** Crisp architectural server/agent module with chamfered plate + wireframe cage + status LED */
function ArchitectureNode({
  spec,
  bodyMaterial,
  wireMaterial,
  ledLimeMat,
  ledChalkMat,
}: {
  spec: NodeSpec;
  bodyMaterial: THREE.MeshPhysicalMaterial;
  wireMaterial: THREE.LineBasicMaterial;
  ledLimeMat: THREE.MeshStandardMaterial;
  ledChalkMat: THREE.MeshStandardMaterial;
}) {
  const [w, h, d] = spec.size;
  const edgesGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(w + 0.014, h + 0.014, d + 0.014);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, [w, h, d]);

  useEffect(() => () => edgesGeo.dispose(), [edgesGeo]);

  const ledMat = spec.accent === "lime" ? ledLimeMat : ledChalkMat;

  return (
    <group position={spec.pos}>
      {/* Main dark anodized chassis */}
      <mesh material={bodyMaterial}>
        <boxGeometry args={[w, h, d]} />
      </mesh>

      {/* Recessed top cap plate for industrial hardware depth */}
      <mesh position={[0, h * 0.5 + 0.014, 0]} material={bodyMaterial}>
        <boxGeometry args={[w * 0.72, 0.026, d * 0.72]} />
      </mesh>

      {/* Precision CAD wireframe outline */}
      <lineSegments geometry={edgesGeo} material={wireMaterial} />

      {/* Status LED telemetry strip on front & top edges */}
      <mesh position={[0, h * 0.5 + 0.032, d * 0.24]} material={ledMat}>
        <boxGeometry args={[w * 0.44, 0.018, 0.036]} />
      </mesh>
      <mesh position={[0, 0, d * 0.5 + 0.008]} material={ledMat}>
        <boxGeometry args={[w * 0.52, 0.022, 0.014]} />
      </mesh>
    </group>
  );
}

/** Central LLM Agent Gateway Monolith (Stacked ASIC plates + wireframe CAD cage + pulsing core bus) */
function GatewayCoreMonolith({
  bodyMaterial,
  cageMaterial,
  coreGlowMat,
  tickMaterial,
}: {
  bodyMaterial: THREE.MeshPhysicalMaterial;
  cageMaterial: THREE.LineBasicMaterial;
  coreGlowMat: THREE.MeshStandardMaterial;
  tickMaterial: THREE.MeshBasicMaterial;
}) {
  const outerCageGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(1.02, 0.88, 1.02);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  const innerCageGeo = useMemo(() => {
    const box = new THREE.BoxGeometry(0.68, 0.62, 0.68);
    const edges = new THREE.EdgesGeometry(box);
    box.dispose();
    return edges;
  }, []);

  useEffect(() => {
    return () => {
      outerCageGeo.dispose();
      innerCageGeo.dispose();
    };
  }, [outerCageGeo, innerCageGeo]);

  const cornerCoords: Vec3Tuple[] = useMemo(() => {
    const c: Vec3Tuple[] = [];
    for (const x of [-0.51, 0.51]) {
      for (const y of [-0.44, 0.44]) {
        for (const z of [-0.51, 0.51]) {
          c.push([x, y, z]);
        }
      }
    }
    return c;
  }, []);

  return (
    <group>
      {/* Three machined dark chassis blades forming the gateway stack */}
      <mesh position={[0, 0.24, 0]} material={bodyMaterial}>
        <boxGeometry args={[0.82, 0.14, 0.82]} />
      </mesh>
      <mesh position={[0, 0, 0]} material={bodyMaterial}>
        <boxGeometry args={[0.88, 0.18, 0.88]} />
      </mesh>
      <mesh position={[0, -0.24, 0]} material={bodyMaterial}>
        <boxGeometry args={[0.82, 0.14, 0.82]} />
      </mesh>

      {/* Recessed glowing policy-router bus slots between blades */}
      <mesh position={[0, 0.13, 0]} material={coreGlowMat}>
        <boxGeometry args={[0.74, 0.032, 0.74]} />
      </mesh>
      <mesh position={[0, -0.13, 0]} material={coreGlowMat}>
        <boxGeometry args={[0.74, 0.032, 0.74]} />
      </mesh>

      {/* Vertical central spine */}
      <mesh material={coreGlowMat}>
        <boxGeometry args={[0.16, 0.76, 0.16]} />
      </mesh>

      {/* Crisp CAD wireframe cages */}
      <lineSegments geometry={outerCageGeo} material={cageMaterial} />
      <lineSegments geometry={innerCageGeo} material={cageMaterial} />

      {/* 8 precision corner reticle pins */}
      {cornerCoords.map((pos, idx) => (
        <mesh key={idx} position={pos} material={tickMaterial}>
          <boxGeometry args={[0.045, 0.045, 0.045]} />
        </mesh>
      ))}
    </group>
  );
}

/** Subtle architectural CAD framing plane for each tier */
function TierGridFrame({
  size,
  divisions,
  color,
  opacity,
  materialRef,
}: {
  size: number;
  divisions: number;
  color: string;
  opacity: number;
  materialRef?: React.RefObject<THREE.LineBasicMaterial | null>;
}) {
  const geo = useMemo(() => {
    const half = size / 2;
    const step = size / divisions;
    const verts: number[] = [];

    for (let i = 0; i <= divisions; i++) {
      const p = -half + i * step;
      // Only perimeter + central crosshairs for crisp architectural restraint
      const isEdgeOrAxis = i === 0 || i === divisions || i === Math.floor(divisions / 2);
      if (isEdgeOrAxis) {
        verts.push(-half, 0, p, half, 0, p);
        verts.push(p, 0, -half, p, 0, half);
      } else {
        // Short tick marks along edges
        verts.push(-half, 0, p, -half + 0.14, 0, p);
        verts.push(half - 0.14, 0, p, half, 0, p);
        verts.push(p, 0, -half, p, 0, -half + 0.14);
        verts.push(p, 0, half - 0.14, p, 0, half);
      }
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return g;
  }, [size, divisions]);

  useEffect(() => () => geo.dispose(), [geo]);

  return (
    <lineSegments geometry={geo}>
      <lineBasicMaterial
        ref={materialRef}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
      />
    </lineSegments>
  );
}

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
  const topTierRef = useRef<THREE.Group>(null);
  const midTierRef = useRef<THREE.Group>(null);
  const botTierRef = useRef<THREE.Group>(null);
  const tracesGroupRef = useRef<THREE.Group>(null);
  const scannerRef = useRef<THREE.Group>(null);
  const packetsRef = useRef<THREE.InstancedMesh>(null);
  const latticeMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMatRef = useRef<THREE.ShaderMaterial>(null);
  const waveMeshRef = useRef<THREE.Mesh>(null);

  const traceBaseMatRef = useRef<THREE.LineBasicMaterial>(null);
  const traceLimeMatRef = useRef<THREE.LineBasicMaterial>(null);
  const topFrameMatRef = useRef<THREE.LineBasicMaterial>(null);
  const midFrameMatRef = useRef<THREE.LineBasicMaterial>(null);
  const botFrameMatRef = useRef<THREE.LineBasicMaterial>(null);
  const scannerMatRef = useRef<THREE.LineBasicMaterial>(null);
  const scannerPlaneMatRef = useRef<THREE.MeshBasicMaterial>(null);

  const smoothScroll = useRef(0);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const scanProgress = useRef(1.5); // > 1 means idle; resets to 0 on pulse
  const prevPulse = useRef(0);
  const needsColorReset = useRef(false);

  // Reusable scratch math objects in a ref (never read during render; zero per-frame allocations)
  const scratchRef = useRef<{
    dummy: THREE.Object3D;
    pos: THREE.Vector3;
    dir: THREE.Vector3;
    up: THREE.Vector3;
    quat: THREE.Quaternion;
    scale: THREE.Vector3;
    color: THREE.Color;
    lime: THREE.Color;
    chalk: THREE.Color;
  } | null>(null);

  const getScratch = () => {
    if (!scratchRef.current) {
      scratchRef.current = {
        dummy: new THREE.Object3D(),
        pos: new THREE.Vector3(),
        dir: new THREE.Vector3(),
        up: new THREE.Vector3(0, 1, 0),
        quat: new THREE.Quaternion(),
        scale: new THREE.Vector3(),
        color: new THREE.Color(),
        lime: new THREE.Color("#D2FF00"),
        chalk: new THREE.Color("#F4F8EC"),
      };
    }
    return scratchRef.current;
  };

  // Shared PBR & line materials (named so scene-graph ref lookup updates opacity cleanly)
  const materials = useMemo(() => {
    const body = new THREE.MeshPhysicalMaterial({
      name: "gateway-body",
      color: "#111513",
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      transparent: true,
      opacity: 1,
    });
    const nodeWire = new THREE.LineBasicMaterial({
      name: "gateway-nodeWire",
      color: "#8BA629",
      transparent: true,
      opacity: 0.52,
    });
    const coreCage = new THREE.LineBasicMaterial({
      name: "gateway-coreCage",
      color: "#D2FF00",
      transparent: true,
      opacity: 0.72,
    });
    const ledLime = new THREE.MeshStandardMaterial({
      name: "gateway-ledLime",
      color: "#D2FF00",
      emissive: "#D2FF00",
      emissiveIntensity: 2.2,
      roughness: 0.15,
      transparent: true,
      opacity: 1,
    });
    const ledChalk = new THREE.MeshStandardMaterial({
      name: "gateway-ledChalk",
      color: "#E8ECE2",
      emissive: "#D2FF00",
      emissiveIntensity: 0.65,
      roughness: 0.2,
      transparent: true,
      opacity: 0.95,
    });
    const coreGlow = new THREE.MeshStandardMaterial({
      name: "gateway-coreGlow",
      color: "#D2FF00",
      emissive: "#D2FF00",
      emissiveIntensity: 1.9,
      roughness: 0.15,
      transparent: true,
      opacity: 1,
    });
    const tick = new THREE.MeshBasicMaterial({
      name: "gateway-tick",
      color: "#D2FF00",
      transparent: true,
      opacity: 0.9,
    });
    const packetMat = new THREE.MeshBasicMaterial({
      name: "gateway-packet",
      color: "#ffffff",
      transparent: true,
      opacity: 0.95,
      toneMapped: false,
    });
    return { body, nodeWire, coreCage, ledLime, ledChalk, coreGlow, tick, packetMat };
  }, []);

  const matHandlesRef = useRef<Map<string, THREE.Material>>(new Map());

  useEffect(() => {
    const handles = new Map<string, THREE.Material>();
    rootRef.current?.traverse((obj) => {
      const mat = (obj as THREE.Mesh | THREE.LineSegments).material;
      if (mat && !Array.isArray(mat) && mat.name) {
        handles.set(mat.name, mat);
      }
    });
    matHandlesRef.current = handles;

    return () => {
      handles.clear();
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  // Build deterministic 90-degree orthogonal routing buses between tiers & relays
  const { routes, packets, traceBaseGeo, traceLimeGeo } = useMemo(() => {
    const topNodes = NODES.filter((n) => n.tier === "top");
    const midNodes = NODES.filter((n) => n.tier === "mid");
    const botNodes = NODES.filter((n) => n.tier === "bot");

    const builtRoutes: RouteSegment[] = [];

    // 1) Top Agents -> Central Gateway Core (4 orthogonal down-buses)
    topNodes.forEach((n, i) => {
      const from: Vec3Tuple = [n.pos[0], TOP_BASE_Y - 0.12, n.pos[2]];
      const to: Vec3Tuple = [
        Math.sign(n.pos[0]) * 0.24,
        0.34,
        Math.sign(n.pos[2]) * 0.24,
      ];
      builtRoutes.push(
        createRoute(buildOrthogonalPath(from, to, 0.72, i % 2 === 0), "top", "mid", n.accent)
      );
    });

    // 2) Central Gateway -> 4 Orthogonal Relays (Rate-Limit / Policy Buses)
    midNodes.forEach((n, i) => {
      const from: Vec3Tuple = [0, 0, 0];
      const to: Vec3Tuple = [n.pos[0], 0, n.pos[2]];
      builtRoutes.push(
        createRoute(buildOrthogonalPath(from, to, 0, i % 2 === 0), "mid", "mid", n.accent)
      );
    });

    // 3) Mid Relays -> Adjacent Relays (Horizontal Mesh Ring)
    for (let i = 0; i < midNodes.length; i++) {
      const a = midNodes[i];
      const b = midNodes[(i + 1) % midNodes.length];
      builtRoutes.push(
        createRoute(
          buildOrthogonalPath([a.pos[0], 0, a.pos[2]], [b.pos[0], 0, b.pos[2]], 0, i % 2 === 0),
          "mid",
          "mid",
          i % 2 === 0 ? "lime" : "chalk"
        )
      );
    }

    // 4) Central Gateway -> Bottom Workers / pgvector / Docker Sandboxes
    botNodes.forEach((n, i) => {
      const from: Vec3Tuple = [
        Math.sign(n.pos[0]) * 0.24,
        -0.34,
        Math.sign(n.pos[2]) * 0.24,
      ];
      const to: Vec3Tuple = [n.pos[0], BOT_BASE_Y + 0.18, n.pos[2]];
      builtRoutes.push(
        createRoute(buildOrthogonalPath(from, to, -0.72, i % 2 === 1), "mid", "bot", n.accent)
      );
    });

    // 5) Outer Vertical Express Buses (Top Agent -> Bottom Worker direct edge traces)
    for (let i = 0; i < 4; i++) {
      const top = topNodes[i];
      const bot = botNodes[i];
      builtRoutes.push(
        createRoute(
          [
            new THREE.Vector3(top.pos[0], TOP_BASE_Y - 0.12, top.pos[2]),
            new THREE.Vector3(bot.pos[0], BOT_BASE_Y + 0.18, bot.pos[2]),
          ],
          "top",
          "bot",
          "chalk"
        )
      );
    }

    // Build LineSegments geometry for static PCB traces
    const baseVerts: number[] = [];
    const limeVerts: number[] = [];
    builtRoutes.forEach((r) => {
      const target = r.accent === "lime" ? limeVerts : baseVerts;
      for (let i = 0; i < r.points.length - 1; i++) {
        const a = r.points[i];
        const b = r.points[i + 1];
        target.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    });

    const gBase = new THREE.BufferGeometry();
    gBase.setAttribute("position", new THREE.Float32BufferAttribute(baseVerts, 3));
    const gLime = new THREE.BufferGeometry();
    gLime.setAttribute("position", new THREE.Float32BufferAttribute(limeVerts, 3));

    // Create deterministic stream of packets along all routes
    const pktList: PacketSpec[] = [];
    builtRoutes.forEach((r, routeIndex) => {
      const perRoute = r.accent === "lime" ? 3 : 2;
      for (let k = 0; k < perRoute; k++) {
        pktList.push({
          routeIndex,
          offset: (k / perRoute + routeIndex * 0.17) % 1,
          speed: 0.26 + ((routeIndex * 7 + k * 3) % 5) * 0.055,
          direction: k % 2 === 0 ? 1 : -1,
          isPrimary: r.accent === "lime" || k === 0,
        });
      }
    });

    return { routes: builtRoutes, packets: pktList, traceBaseGeo: gBase, traceLimeGeo: gLime };
  }, []);

  useEffect(() => {
    return () => {
      traceBaseGeo.dispose();
      traceLimeGeo.dispose();
    };
  }, [traceBaseGeo, traceLimeGeo]);

  // Scanner wireframe square geometry (sweeps down on pulse)
  const scannerGeo = useMemo(() => {
    const s = 1.85;
    const verts = [
      -s, 0, -s, s, 0, -s,
      s, 0, -s, s, 0, s,
      s, 0, s, -s, 0, s,
      -s, 0, s, -s, 0, -s,
      -s, 0, 0, s, 0, 0,
      0, 0, -s, 0, 0, s,
    ];
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return g;
  }, []);

  useEffect(() => () => scannerGeo.dispose(), [scannerGeo]);

  // Ordered 3D coordinate lattice micro-nodes (replacing space galaxy)
  const { latticePositions, latticeScales, latticePhases } = useMemo(() => {
    const pos: number[] = [];
    const sc: number[] = [];
    const ph: number[] = [];

    const grid = 6;
    const spacing = 0.88;
    let idx = 0;
    for (let x = -grid / 2; x <= grid / 2; x++) {
      for (let y = -2; y <= 2; y++) {
        for (let z = -grid / 2; z <= grid / 2; z++) {
          const distSq = x * x + y * y + z * z;
          // Leave clean breathing room right inside the central monolith
          if (distSq < 3.2 || distSq > 14.5) continue;
          // Deterministic sparse sampling so it feels crisp, never noisy
          if ((idx * 17 + 5) % 3 !== 0) {
            idx++;
            continue;
          }
          pos.push(x * spacing, y * spacing * 0.85, z * spacing);
          sc.push(0.65 + ((idx * 13) % 10) * 0.08);
          ph.push((x * 0.7 + y * 1.1 + z * 0.5) * 1.3);
          idx++;
        }
      }
    }

    return {
      latticePositions: new Float32Array(pos),
      latticeScales: new Float32Array(sc),
      latticePhases: new Float32Array(ph),
    };
  }, []);

  const latticeUniforms = useMemo(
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

  // Initialize packet instance colors once
  useEffect(() => {
    if (!packetsRef.current) return;
    const { lime, chalk } = getScratch();
    packets.forEach((p, idx) => {
      packetsRef.current!.setColorAt(idx, p.isPrimary ? lime : chalk);
    });
    if (packetsRef.current.instanceColor) {
      packetsRef.current.instanceColor.needsUpdate = true;
    }
  }, [packets]);

  const isDesktop = viewport.width > 7.0;
  // Keeps hero architecture cleanly framed on the right so left typography stays unobstructed
  const heroX = isDesktop ? viewport.width * 0.23 : 0;
  const baseScale = isDesktop ? 0.94 : 0.62;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    smoothScroll.current = THREE.MathUtils.lerp(
      smoothScroll.current,
      THREE.MathUtils.clamp(scrollRef.current, 0, 1),
      1 - Math.exp(-5.5 * dt)
    );

    // Detect fresh pulse trigger to launch a top-to-bottom kill-switch / policy scan sweep
    if (pulseRef.current > prevPulse.current + 0.3) {
      scanProgress.current = 0;
    }
    prevPulse.current = pulseRef.current;

    pulseRef.current = THREE.MathUtils.lerp(pulseRef.current, 0, 1 - Math.exp(-3.4 * dt));
    smoothPointer.current.lerp(pointerRef.current, 1 - Math.exp(-4.5 * dt));

    if (scanProgress.current < 1.25) {
      scanProgress.current += dt * 1.15;
    }

    const s = smoothScroll.current;
    const pulse = pulseRef.current;

    // Choreographed 4-chapter scroll journey:
    // 1. Hero (0.00 - 0.16): Isometric Agent Gateway cluster on the right, full prominence
    // 2. Mid-page (0.16 - 0.55): Glides center-back, dims smoothly, tiers explode apart like CAD view
    // 3. Lower-mid (0.55 - 0.82): Recedes deeper while micro-node coordinate lattice expands
    // 4. Footer (0.82 - 1.00): Topographic wireframe wave horizon rises cleanly
    const heroBlend = THREE.MathUtils.smoothstep(s, 0.02, 0.22);
    const deepBlend = THREE.MathUtils.smoothstep(s, 0.48, 0.84);
    const waveBlend = THREE.MathUtils.smoothstep(s, 0.72, 0.96);

    const posX =
      THREE.MathUtils.lerp(heroX, isDesktop ? -heroX * 0.3 : 0, heroBlend) *
      (1 - deepBlend * 0.5);
    const posY = Math.sin(t * 0.75) * 0.06 + heroBlend * 0.1 - deepBlend * 0.35;
    const posZ = -heroBlend * 2.5 - deepBlend * 2.2;
    const graphOpacity = THREE.MathUtils.lerp(1.0, 0.24, heroBlend) * (1 - waveBlend * 0.85);
    const dynScale = baseScale * (1 - deepBlend * 0.22 + pulse * 0.035);

    // Exploded-view vertical separation between architectural tiers on scroll + pulse
    const tierExplode = heroBlend * 0.56 + pulse * 0.14;
    const traceScaleY = (TOP_BASE_Y + tierExplode) / TOP_BASE_Y;

    if (rootRef.current) {
      rootRef.current.visible = graphOpacity > 0.02;
      rootRef.current.position.set(posX, posY, posZ);
      // Isometric architectural angle + subtle gentle rotation & cursor parallax
      rootRef.current.rotation.y =
        -0.55 + t * 0.11 + smoothPointer.current.x * 0.32 + s * Math.PI * 0.85;
      rootRef.current.rotation.x =
        0.38 - smoothPointer.current.y * 0.18 + heroBlend * 0.18;
      rootRef.current.scale.setScalar(dynScale);
    }

    if (topTierRef.current) {
      topTierRef.current.position.y = TOP_BASE_Y + tierExplode;
    }
    if (botTierRef.current) {
      botTierRef.current.position.y = BOT_BASE_Y - tierExplode;
    }
    if (tracesGroupRef.current) {
      tracesGroupRef.current.scale.y = traceScaleY;
    }
    if (midTierRef.current) {
      midTierRef.current.rotation.y = Math.sin(t * 0.35) * 0.04;
    }

    // Update unified opacity & pulse emissive response via scene-graph material handles
    const pulseBoost = 1 + pulse * 2.2;
    const handles = matHandlesRef.current;
    const bodyMat = handles.get("gateway-body");
    if (bodyMat) bodyMat.opacity = Math.max(0.05, graphOpacity);

    const nodeWireMat = handles.get("gateway-nodeWire");
    if (nodeWireMat) nodeWireMat.opacity = (0.48 + pulse * 0.42) * graphOpacity;

    const coreCageMat = handles.get("gateway-coreCage");
    if (coreCageMat) coreCageMat.opacity = (0.72 + pulse * 0.28) * graphOpacity;

    const ledLimeMat = handles.get("gateway-ledLime") as THREE.MeshStandardMaterial | undefined;
    if (ledLimeMat) {
      ledLimeMat.opacity = graphOpacity;
      ledLimeMat.emissiveIntensity = (1.8 + Math.sin(t * 3.2) * 0.35) * pulseBoost;
    }

    const ledChalkMat = handles.get("gateway-ledChalk") as THREE.MeshStandardMaterial | undefined;
    if (ledChalkMat) {
      ledChalkMat.opacity = 0.92 * graphOpacity;
      ledChalkMat.emissiveIntensity = 0.55 * pulseBoost;
    }

    const coreGlowMat = handles.get("gateway-coreGlow") as THREE.MeshStandardMaterial | undefined;
    if (coreGlowMat) {
      coreGlowMat.opacity = graphOpacity;
      coreGlowMat.emissiveIntensity = (1.65 + Math.sin(t * 2.6) * 0.4) * pulseBoost;
    }

    const tickMat = handles.get("gateway-tick");
    if (tickMat) tickMat.opacity = 0.9 * graphOpacity;

    const packetMat = handles.get("gateway-packet");
    if (packetMat) packetMat.opacity = Math.min(1, (0.92 + pulse * 0.08) * graphOpacity);

    if (traceBaseMatRef.current) {
      traceBaseMatRef.current.opacity = (0.28 + pulse * 0.25) * graphOpacity;
    }
    if (traceLimeMatRef.current) {
      traceLimeMatRef.current.opacity = (0.52 + pulse * 0.42) * graphOpacity;
    }
    if (topFrameMatRef.current) {
      topFrameMatRef.current.opacity = (0.16 + pulse * 0.18) * graphOpacity;
    }
    if (midFrameMatRef.current) {
      midFrameMatRef.current.opacity = (0.24 + pulse * 0.22) * graphOpacity;
    }
    if (botFrameMatRef.current) {
      botFrameMatRef.current.opacity = (0.16 + pulse * 0.18) * graphOpacity;
    }

    // Animate policy / kill-switch scan plane sweeping down through all 3 tiers on pulse
    if (scannerRef.current && scannerMatRef.current && scannerPlaneMatRef.current) {
      const activeScan = scanProgress.current >= 0 && scanProgress.current <= 1.0;
      scannerRef.current.visible = activeScan && graphOpacity > 0.05;
      if (activeScan) {
        const ySweep = THREE.MathUtils.lerp(
          TOP_BASE_Y + tierExplode + 0.45,
          BOT_BASE_Y - tierExplode - 0.45,
          scanProgress.current
        );
        scannerRef.current.position.y = ySweep;
        const fade = Math.sin(scanProgress.current * Math.PI);
        scannerMatRef.current.opacity = fade * 0.95 * graphOpacity;
        scannerPlaneMatRef.current.opacity = fade * 0.12 * graphOpacity;
      }
    }

    // Animate deterministic data packets racing along the 90-degree Manhattan buses
    if (packetsRef.current) {
      const scratch = getScratch();
      const speedMult = 1 + pulse * 2.4;
      const pointerInfluence = Math.hypot(smoothPointer.current.x, smoothPointer.current.y);
      const updateColors = pulse > 0.005 || needsColorReset.current;

      for (let i = 0; i < packets.length; i++) {
        const pkt = packets[i];
        const route = routes[pkt.routeIndex];
        let progress = (pkt.offset + t * pkt.speed * speedMult) % 1;
        if (pkt.direction < 0) progress = 1 - progress;

        sampleRoute(route, progress, scratch.pos, scratch.dir);

        // Stay locked to the exact stretched orthogonal bus geometry during exploded view
        scratch.pos.y *= traceScaleY;

        // Orient elongated packet capsule cleanly along its orthogonal travel axis
        if (Math.abs(scratch.dir.y) > 0.99) {
          scratch.quat.identity();
        } else {
          scratch.quat.setFromUnitVectors(scratch.up, scratch.dir);
        }

        const pktLen = (pkt.isPrimary ? 0.17 : 0.12) * (1 + pulse * 0.75 + pointerInfluence * 0.12);
        const pktThick = (pkt.isPrimary ? 0.034 : 0.024) * (1 + pulse * 0.35);
        scratch.scale.set(pktThick, pktLen, pktThick);

        scratch.dummy.position.copy(scratch.pos);
        scratch.dummy.quaternion.copy(scratch.quat);
        scratch.dummy.scale.copy(scratch.scale);
        scratch.dummy.updateMatrix();
        packetsRef.current.setMatrixAt(i, scratch.dummy.matrix);

        // Brighten packets smoothly during request burst and reset cleanly afterward
        if (updateColors) {
          scratch.color
            .copy(pkt.isPrimary ? scratch.lime : scratch.chalk)
            .lerp(scratch.lime, THREE.MathUtils.clamp(pulse, 0, 1));
          packetsRef.current.setColorAt(i, scratch.color);
        }
      }
      packetsRef.current.instanceMatrix.needsUpdate = true;
      if (updateColors && packetsRef.current.instanceColor) {
        packetsRef.current.instanceColor.needsUpdate = true;
        needsColorReset.current = pulse > 0.005;
      }
    }

    if (latticeMatRef.current) {
      latticeMatRef.current.uniforms.uTime.value = t;
      latticeMatRef.current.uniforms.uScroll.value = s;
      latticeMatRef.current.uniforms.uPulse.value = pulse;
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

  const topNodes = useMemo(() => NODES.filter((n) => n.tier === "top"), []);
  const midNodes = useMemo(() => NODES.filter((n) => n.tier === "mid"), []);
  const botNodes = useMemo(() => NODES.filter((n) => n.tier === "bot"), []);

  return (
    <>
      <group ref={rootRef} position={[heroX, 0, 0]}>
        {/* TIER 1 (TOP): AI Agents & Ingress Clients */}
        <group ref={topTierRef} position={[0, TOP_BASE_Y, 0]}>
          <TierGridFrame
            size={3.1}
            divisions={6}
            color="#989E95"
            opacity={0.16}
            materialRef={topFrameMatRef}
          />
          {topNodes.map((spec) => (
            <ArchitectureNode
              key={spec.id}
              spec={spec}
              bodyMaterial={materials.body}
              wireMaterial={materials.nodeWire}
              ledLimeMat={materials.ledLime}
              ledChalkMat={materials.ledChalk}
            />
          ))}
        </group>

        {/* TIER 2 (CENTER): Core LLM Agent Gateway + Policy / Rate-Limit Relays */}
        <group ref={midTierRef}>
          <TierGridFrame
            size={3.55}
            divisions={8}
            color="#D2FF00"
            opacity={0.24}
            materialRef={midFrameMatRef}
          />
          <GatewayCoreMonolith
            bodyMaterial={materials.body}
            cageMaterial={materials.coreCage}
            coreGlowMat={materials.coreGlow}
            tickMaterial={materials.tick}
          />
          {midNodes.map((spec) => (
            <ArchitectureNode
              key={spec.id}
              spec={spec}
              bodyMaterial={materials.body}
              wireMaterial={materials.nodeWire}
              ledLimeMat={materials.ledLime}
              ledChalkMat={materials.ledChalk}
            />
          ))}
        </group>

        {/* TIER 3 (BOTTOM): Async Workers, pgvector DB & Execution Sandboxes */}
        <group ref={botTierRef} position={[0, BOT_BASE_Y, 0]}>
          <TierGridFrame
            size={3.1}
            divisions={6}
            color="#989E95"
            opacity={0.16}
            materialRef={botFrameMatRef}
          />
          {botNodes.map((spec) => (
            <ArchitectureNode
              key={spec.id}
              spec={spec}
              bodyMaterial={materials.body}
              wireMaterial={materials.nodeWire}
              ledLimeMat={materials.ledLime}
              ledChalkMat={materials.ledChalk}
            />
          ))}
        </group>

        {/* ORTHOGONAL PCB-STYLE ROUTING BUSES */}
        <group ref={tracesGroupRef}>
          <lineSegments geometry={traceBaseGeo}>
            <lineBasicMaterial
              ref={traceBaseMatRef}
              color="#889282"
              transparent
              opacity={0.28}
              depthWrite={false}
            />
          </lineSegments>
          <lineSegments geometry={traceLimeGeo}>
            <lineBasicMaterial
              ref={traceLimeMatRef}
              color="#D2FF00"
              transparent
              opacity={0.52}
              depthWrite={false}
            />
          </lineSegments>
        </group>

        {/* LIVE DATA PACKETS TRAVELING ALONG THE ROUTING BUSES */}
        <instancedMesh
          ref={packetsRef}
          args={[undefined, undefined, packets.length]}
          material={materials.packetMat}
          frustumCulled={false}
        >
          <boxGeometry args={[1, 1, 1]} />
        </instancedMesh>

        {/* POLICY / KILL-SWITCH SCAN PLANE (SWEEPS DOWN ON CLICK PULSE) */}
        <group ref={scannerRef} visible={false}>
          <lineSegments geometry={scannerGeo}>
            <lineBasicMaterial
              ref={scannerMatRef}
              color="#D2FF00"
              transparent
              opacity={0}
              depthWrite={false}
            />
          </lineSegments>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[3.7, 3.7]} />
            <meshBasicMaterial
              ref={scannerPlaneMatRef}
              color="#D2FF00"
              transparent
              opacity={0}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        </group>

        {/* ORDERED ARCHITECTURAL COORDINATE LATTICE */}
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[latticePositions, 3]} />
            <bufferAttribute attach="attributes-aScale" args={[latticeScales, 1]} />
            <bufferAttribute attach="attributes-aPhase" args={[latticePhases, 1]} />
          </bufferGeometry>
          <shaderMaterial
            ref={latticeMatRef}
            vertexShader={LATTICE_VERTEX}
            fragmentShader={LATTICE_FRAGMENT}
            uniforms={latticeUniforms}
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
          camera={{ position: [0, 0.25, 6.8], fov: 38, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.45} />
            <directionalLight position={[5, 7, 5]} intensity={1.9} color="#f5f8f0" />
            <directionalLight position={[-5, 2, -2]} intensity={2.4} color="#D2FF00" />
            <pointLight position={[2, -3, 3]} intensity={1.3} color="#A9C632" distance={12} />

            <Environment resolution={256}>
              <Lightformer
                form="rect"
                intensity={2.8}
                position={[0, 6, 3]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[10, 2.2, 1]}
                color="#ffffff"
              />
              <Lightformer
                form="rect"
                intensity={3.2}
                position={[-6, 1.5, -1]}
                rotation={[0, Math.PI / 2, 0]}
                scale={[7, 1.8, 1]}
                color="#D2FF00"
              />
              <Lightformer
                form="ring"
                intensity={1.6}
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
