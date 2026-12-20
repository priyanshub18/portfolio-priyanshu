"use client";

import React, { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface DoomFigurineProps {
  pointerRef: React.MutableRefObject<THREE.Vector2>;
  pulseRef: React.MutableRefObject<number>;
}

/**
 * Sculpted 3D Doctor Doom Armored Bust / Figurine:
 * - Multi-plate forged titanium iron mask (angled brow visor, cheek plates,
 *   nasal ridge, riveted 7-slit mouth grille)
 * - Deep-set glowing emerald eyes (#1EE67A)
 * - Draped Latverian emerald cloak hood + forged shoulder pauldrons
 * - Signature twin Latverian bronze cloak-clasp medallions & drooping chain
 */
export function DoomFigurine({ pointerRef, pulseRef }: DoomFigurineProps) {
  const headRef = useRef<THREE.Group>(null);
  const leftEyeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rightEyeMatRef = useRef<THREE.MeshStandardMaterial>(null);

  // Drooping metallic cape-clasp chain curve across upper chest
  const chainGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.38, -0.58, 0.34),
      new THREE.Vector3(-0.18, -0.7, 0.42),
      new THREE.Vector3(0, -0.74, 0.44),
      new THREE.Vector3(0.18, -0.7, 0.42),
      new THREE.Vector3(0.38, -0.58, 0.34),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.018, 10, false);
  }, []);

  // Sculpted hood rim arch curving dramatically around the iron mask
  const hoodRimGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.46, -0.42, 0.2),
      new THREE.Vector3(-0.56, 0.05, 0.3),
      new THREE.Vector3(-0.42, 0.56, 0.36),
      new THREE.Vector3(0, 0.74, 0.42),
      new THREE.Vector3(0.42, 0.56, 0.36),
      new THREE.Vector3(0.56, 0.05, 0.3),
      new THREE.Vector3(0.46, -0.42, 0.2),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.115, 14, false);
  }, []);

  // Shared PBR materials
  const forgedIronMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#A9B2AC",
        metalness: 0.94,
        roughness: 0.24,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18,
      }),
    []
  );

  const darkSteelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2C3430",
        metalness: 0.9,
        roughness: 0.36,
      }),
    []
  );

  const cloakVelvetMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#0D4B28",
        metalness: 0.08,
        roughness: 0.86,
        side: THREE.DoubleSide,
      }),
    []
  );

  const deepCloakMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#08331B",
        metalness: 0.1,
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
    []
  );

  const bronzeMat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#C49347",
        metalness: 0.92,
        roughness: 0.26,
        clearcoat: 0.4,
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const pulse = pulseRef.current;

    // Subtle menacing pointer-tracked head turn (Doctor Doom watches the cursor)
    if (headRef.current) {
      const targetY = pointerRef.current.x * 0.34;
      const targetX = -pointerRef.current.y * 0.16;
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetY,
        1 - Math.exp(-4.5 * dt)
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetX,
        1 - Math.exp(-4.5 * dt)
      );
    }

    const eyeGlow = 2.8 + Math.sin(t * 2.8) * 0.5 + pulse * 3.0;
    if (leftEyeMatRef.current) leftEyeMatRef.current.emissiveIntensity = eyeGlow;
    if (rightEyeMatRef.current) rightEyeMatRef.current.emissiveIntensity = eyeGlow;
  });

  return (
    <group>
      {/* ==============================================================
          HEAD & IRON MASK + DRAPED LATVERIAN HOOD
         ============================================================== */}
      <group ref={headRef} position={[0, 0.14, 0]}>
        {/* 1. Core Sculpted Iron Mask Shell */}
        <mesh scale={[0.76, 0.96, 0.82]} material={forgedIronMat}>
          <sphereGeometry args={[0.46, 36, 36]} />
        </mesh>

        {/* Forehead armored crest ridge */}
        <mesh position={[0, 0.25, 0.34]} rotation={[0.12, 0, 0]} material={forgedIronMat}>
          <boxGeometry args={[0.075, 0.24, 0.09]} />
        </mesh>

        {/* 2. Fierce Angled Scowling Brow Plates */}
        <mesh
          position={[-0.14, 0.15, 0.36]}
          rotation={[0.14, -0.22, -0.24]}
          material={forgedIronMat}
        >
          <boxGeometry args={[0.24, 0.075, 0.12]} />
        </mesh>
        <mesh
          position={[0.14, 0.15, 0.36]}
          rotation={[0.14, 0.22, 0.24]}
          material={forgedIronMat}
        >
          <boxGeometry args={[0.24, 0.075, 0.12]} />
        </mesh>

        {/* 3. Deep Recessed Dark Eye Cavities */}
        <mesh position={[-0.135, 0.07, 0.33]} rotation={[0, -0.18, 0]}>
          <boxGeometry args={[0.16, 0.085, 0.07]} />
          <meshStandardMaterial color="#030604" roughness={0.95} />
        </mesh>
        <mesh position={[0.135, 0.07, 0.33]} rotation={[0, 0.18, 0]}>
          <boxGeometry args={[0.16, 0.085, 0.07]} />
          <meshStandardMaterial color="#030604" roughness={0.95} />
        </mesh>

        {/* Glowing Arcane Emerald Eye Slits */}
        <mesh position={[-0.132, 0.07, 0.365]} rotation={[0, -0.18, -0.14]}>
          <boxGeometry args={[0.115, 0.028, 0.018]} />
          <meshStandardMaterial
            ref={leftEyeMatRef}
            color="#1EE67A"
            emissive="#1EE67A"
            emissiveIntensity={3.0}
          />
        </mesh>
        <mesh position={[0.132, 0.07, 0.365]} rotation={[0, 0.18, 0.14]}>
          <boxGeometry args={[0.115, 0.028, 0.018]} />
          <meshStandardMaterial
            ref={rightEyeMatRef}
            color="#1EE67A"
            emissive="#1EE67A"
            emissiveIntensity={3.0}
          />
        </mesh>

        {/* Subtle emerald light bounce from Doom's eyes onto the iron cheeks */}
        <pointLight position={[0, 0.06, 0.56]} color="#1EE67A" intensity={0.85} distance={1.8} />

        {/* 4. Sharp Metallic Nose Bridge & Sculpted Cheekbone Plates */}
        <mesh position={[0, 0.02, 0.385]} rotation={[-0.14, 0, 0]} material={forgedIronMat}>
          <boxGeometry args={[0.068, 0.22, 0.095]} />
        </mesh>
        <mesh
          position={[-0.21, -0.05, 0.31]}
          rotation={[0.08, -0.45, 0.18]}
          material={forgedIronMat}
        >
          <boxGeometry args={[0.2, 0.16, 0.1]} />
        </mesh>
        <mesh
          position={[0.21, -0.05, 0.31]}
          rotation={[0.08, 0.45, -0.18]}
          material={forgedIronMat}
        >
          <boxGeometry args={[0.2, 0.16, 0.1]} />
        </mesh>

        {/* 5. Iconic Forward-Jutting Riveted Mouth Grille & Jaw Guard */}
        <mesh position={[0, -0.2, 0.335]} rotation={[0.08, 0, 0]} material={forgedIronMat}>
          <boxGeometry args={[0.38, 0.2, 0.16]} />
        </mesh>
        {/* Recessed grille backing */}
        <mesh position={[0, -0.195, 0.41]}>
          <boxGeometry args={[0.27, 0.095, 0.02]} />
          <meshStandardMaterial color="#050806" roughness={0.9} />
        </mesh>
        {/* 7 Vertical Armored Grille Bars */}
        {[-0.11, -0.073, -0.036, 0, 0.036, 0.073, 0.11].map((x, i) => (
          <mesh key={i} position={[x, -0.195, 0.422]} material={forgedIronMat}>
            <boxGeometry args={[0.016, 0.095, 0.02]} />
          </mesh>
        ))}

        {/* Prominent Sculpted Iron Chin Plate */}
        <mesh position={[0, -0.34, 0.3]} rotation={[-0.18, 0, 0]} material={forgedIronMat}>
          <boxGeometry args={[0.26, 0.12, 0.16]} />
        </mesh>

        {/* Forged Perimeter Mask Rivets */}
        {[
          [-0.24, 0.25, 0.28],
          [0.24, 0.25, 0.28],
          [-0.26, -0.14, 0.32],
          [0.26, -0.14, 0.32],
          [-0.2, -0.3, 0.34],
          [0.2, -0.3, 0.34],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x, y, z]} material={darkSteelMat}>
            <sphereGeometry args={[0.019, 10, 10]} />
          </mesh>
        ))}

        {/* 6. Draped Latverian Emerald Hood Cowl */}
        {/* Main sculpted outer hood dome */}
        <mesh position={[0, 0.08, -0.05]} scale={[1.05, 1.18, 1.12]} material={cloakVelvetMat}>
          <sphereGeometry args={[0.56, 36, 36, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
        </mesh>
        {/* Heavy forward hood fold arch */}
        <mesh geometry={hoodRimGeo} material={cloakVelvetMat} />
        {/* Deep inner hood shadow lining */}
        <mesh position={[0, 0.05, -0.03]} scale={[0.96, 1.08, 1.04]} material={deepCloakMat}>
          <sphereGeometry args={[0.54, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.66]} />
        </mesh>
      </group>

      {/* ==============================================================
          ARMORED TORSO, SHOULDER PAULDRONS & LATVERIAN CLOAK CLASPS
         ============================================================== */}
      <group position={[0, -0.02, 0]}>
        {/* Dark Steel Neck Gorget */}
        <mesh position={[0, -0.38, 0.02]} material={darkSteelMat}>
          <cylinderGeometry args={[0.25, 0.33, 0.26, 24]} />
        </mesh>

        {/* Armored Chest Cuirass */}
        <mesh position={[0, -0.78, 0.02]} scale={[1.15, 0.92, 0.68]} material={darkSteelMat}>
          <cylinderGeometry args={[0.52, 0.42, 0.68, 28]} />
        </mesh>

        {/* Central Forged Steel Chest Plate */}
        <mesh position={[0, -0.74, 0.36]} rotation={[0.08, 0, 0]} material={forgedIronMat}>
          <boxGeometry args={[0.56, 0.44, 0.1]} />
        </mesh>

        {/* Left & Right Sculpted Titanium Shoulder Pauldrons */}
        <mesh
          position={[-0.64, -0.58, 0.04]}
          rotation={[0.1, 0, 0.42]}
          scale={[1.15, 0.78, 1.0]}
          material={forgedIronMat}
        >
          <sphereGeometry args={[0.32, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        </mesh>
        <mesh
          position={[0.64, -0.58, 0.04]}
          rotation={[0.1, 0, -0.42]}
          scale={[1.15, 0.78, 1.0]}
          material={forgedIronMat}
        >
          <sphereGeometry args={[0.32, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        </mesh>

        {/* Draped Emerald Shoulder Cloak Mantle */}
        <mesh
          position={[0, -0.74, -0.14]}
          rotation={[0.16, 0, 0]}
          scale={[1.38, 1.0, 0.72]}
          material={cloakVelvetMat}
        >
          <cylinderGeometry args={[0.48, 0.82, 0.88, 28, 1, true, Math.PI * 0.55, Math.PI * 1.9]} />
        </mesh>

        {/* Iconic Twin Latverian Bronze Cloak-Clasp Medallions */}
        {[-0.38, 0.38].map((x, idx) => (
          <group key={idx} position={[x, -0.58, 0.35]} rotation={[0.15, idx === 0 ? -0.25 : 0.25, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={bronzeMat}>
              <cylinderGeometry args={[0.115, 0.125, 0.04, 24]} />
            </mesh>
            <mesh position={[0, 0, 0.025]} rotation={[Math.PI / 2, 0, 0]} material={darkSteelMat}>
              <cylinderGeometry args={[0.068, 0.068, 0.02, 16]} />
            </mesh>
            <mesh position={[0, 0, 0.036]}>
              <octahedronGeometry args={[0.032, 0]} />
              <meshStandardMaterial
                color="#1EE67A"
                emissive="#1EE67A"
                emissiveIntensity={2.2}
              />
            </mesh>
          </group>
        ))}

        {/* Connecting Latverian Bronze Cape Chain */}
        <mesh geometry={chainGeo} material={bronzeMat} />
      </group>
    </group>
  );
}
