"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

interface CharacterAndChestProps {
  isCrossing: boolean;
  chestOpen: boolean;
}

export function CharacterAndChest({
  isCrossing,
  chestOpen,
}: CharacterAndChestProps) {
  const pipRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);
  const lidRef = useRef<THREE.Group>(null);
  const sparkleRef = useRef<THREE.Group>(null);
  const crossProgressRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();

    // Animate Pip
    if (pipRef.current) {
      if (isCrossing) {
        crossProgressRef.current = Math.min(
          1,
          crossProgressRef.current + delta * 0.52
        );
        const p = crossProgressRef.current;
        const x = THREE.MathUtils.lerp(-3.1, 3.1, p);
        const hop = Math.abs(Math.sin(p * Math.PI * 6)) * 0.36;
        pipRef.current.position.set(x, 0.38 + hop, 0);
        pipRef.current.rotation.y = Math.PI / 2;
        pipRef.current.rotation.z = Math.sin(p * Math.PI * 6) * 0.08;

        // Swinging explorer arms while crossing
        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = Math.sin(p * Math.PI * 8) * 0.7;
          rightArmRef.current.rotation.x = -Math.sin(p * Math.PI * 8) * 0.7;
        }
      } else {
        crossProgressRef.current = 0;
        pipRef.current.position.set(
          -3.1,
          0.38 + Math.abs(Math.sin(t * 2.4)) * 0.06,
          0
        );
        pipRef.current.rotation.y = Math.PI / 2.35;
        pipRef.current.rotation.z = 0;

        if (leftArmRef.current && rightArmRef.current) {
          leftArmRef.current.rotation.x = Math.sin(t * 2.4) * 0.12;
          rightArmRef.current.rotation.x = -Math.sin(t * 2.4) * 0.12;
        }
      }
    }

    // Animate Treasure Chest Lid
    if (lidRef.current) {
      const targetAngle = chestOpen ? -Math.PI * 0.48 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetAngle,
        delta * 6
      );
    }

    // Animate Floating Gold Sparkles when chest opens
    if (sparkleRef.current) {
      sparkleRef.current.visible = chestOpen;
      if (chestOpen) {
        sparkleRef.current.rotation.y += delta * 2.5;
        sparkleRef.current.position.y = 1.15 + Math.sin(t * 4) * 0.15;
      }
    }
  });

  return (
    <group>
      {/* Cute Explorer Character ("Pip") grounded cleanly on grass (y = 0.38) */}
      <group ref={pipRef} position={[-3.1, 0.38, 0]}>
        {/* Explorer Boots */}
        <RoundedBox args={[0.2, 0.14, 0.32]} radius={0.04} smoothness={2} position={[-0.14, 0.07, 0.06]} castShadow>
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </RoundedBox>
        <RoundedBox args={[0.2, 0.14, 0.32]} radius={0.04} smoothness={2} position={[0.14, 0.07, 0.06]} castShadow>
          <meshStandardMaterial color="#78350f" roughness={0.65} />
        </RoundedBox>

        {/* Blue Explorer Jacket / Overalls */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <capsuleGeometry args={[0.29, 0.28, 12, 16]} />
          <meshStandardMaterial color="#2563eb" roughness={0.5} />
        </mesh>
        {/* Leather Belt + Gold Buckle */}
        <mesh position={[0, 0.44, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.07, 16]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.44, 0.29]}>
          <boxGeometry args={[0.12, 0.09, 0.04]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.7} roughness={0.28} />
        </mesh>

        {/* Tan Adventure Backpack */}
        <RoundedBox args={[0.42, 0.42, 0.22]} radius={0.06} smoothness={2} position={[0, 0.58, -0.28]} castShadow>
          <meshStandardMaterial color="#d97706" roughness={0.7} />
        </RoundedBox>

        {/* Little Swinging Arms */}
        <mesh ref={leftArmRef} position={[-0.34, 0.62, 0.02]} rotation={[0, 0, 0.28]} castShadow>
          <capsuleGeometry args={[0.08, 0.24, 6, 10]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.5} />
        </mesh>
        <mesh ref={rightArmRef} position={[0.34, 0.62, 0.02]} rotation={[0, 0, -0.28]} castShadow>
          <capsuleGeometry args={[0.08, 0.24, 6, 10]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.5} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 1.12, 0]} castShadow>
          <sphereGeometry args={[0.31, 24, 24]} />
          <meshStandardMaterial color="#fde68a" roughness={0.58} />
        </mesh>

        {/* Rosy Cheeks */}
        <mesh position={[-0.17, 1.07, 0.24]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#fda4af" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0.17, 1.07, 0.24]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#fda4af" transparent opacity={0.7} />
        </mesh>

        {/* Glossy Eyes with Catchlights */}
        <mesh position={[-0.1, 1.16, 0.26]}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.2} />
        </mesh>
        <mesh position={[0.1, 1.16, 0.26]}>
          <sphereGeometry args={[0.052, 12, 12]} />
          <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.2} />
        </mesh>
        <mesh position={[-0.085, 1.18, 0.305]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.115, 1.18, 0.305]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>

        {/* Brimmed Red Explorer Cap */}
        <mesh position={[0, 1.31, 0]} castShadow>
          <sphereGeometry args={[0.325, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#dc2626" roughness={0.5} />
        </mesh>
        {/* Cap Visor */}
        <mesh position={[0, 1.31, 0.24]} rotation={[0.15, 0, 0]} castShadow>
          <boxGeometry args={[0.42, 0.05, 0.28]} />
          <meshStandardMaterial color="#b91c1c" roughness={0.5} />
        </mesh>
      </group>

      {/* Ornate Treasure Chest on Right Cliff */}
      <group position={[4.18, 0.39, 0]} rotation={[0, -Math.PI / 5, 0]}>
        {/* Dark Mahogany Chest Base */}
        <RoundedBox args={[1.02, 0.56, 0.72]} radius={0.04} smoothness={2} position={[0, 0.28, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#78350f" roughness={0.7} />
        </RoundedBox>
        {/* Glowing Gold Coin Pile Inside */}
        <mesh position={[0, 0.44, 0]}>
          <boxGeometry args={[0.84, 0.18, 0.56]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.22} />
        </mesh>
        {/* Gold Side Bands */}
        <mesh position={[-0.4, 0.28, 0]}>
          <boxGeometry args={[0.08, 0.58, 0.75]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0.4, 0.28, 0]}>
          <boxGeometry args={[0.08, 0.58, 0.75]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Center Lock Plate */}
        <mesh position={[0, 0.4, 0.37]}>
          <boxGeometry args={[0.18, 0.22, 0.06]} />
          <meshStandardMaterial color="#fde047" metalness={0.8} roughness={0.22} />
        </mesh>

        {/* Rounded Hinged Lid */}
        <group ref={lidRef} position={[0, 0.55, -0.35]}>
          <mesh position={[0, 0.1, 0.35]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 1.0, 18, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#92400e" roughness={0.68} />
          </mesh>
          <mesh position={[-0.4, 0.1, 0.35]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.375, 0.375, 0.08, 18, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.28} />
          </mesh>
          <mesh position={[0.4, 0.1, 0.35]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.375, 0.375, 0.08, 18, 1, false, 0, Math.PI]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.75} roughness={0.28} />
          </mesh>
        </group>

        {/* Victory Gold Sparkles */}
        <group ref={sparkleRef} position={[0, 1.15, 0]} visible={false}>
          <mesh position={[0, 0.22, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh position={[-0.42, 0.02, 0.22]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[0.42, 0.06, -0.15]}>
            <octahedronGeometry args={[0.15, 0]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
