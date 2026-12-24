"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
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
        // Walk from x = -3.1 to x = +3.1 cleanly on top of grass (y = 0.375)
        const x = THREE.MathUtils.lerp(-3.1, 3.1, p);
        // Cute hopping arc while crossing
        const hop = Math.abs(Math.sin(p * Math.PI * 6)) * 0.38;
        pipRef.current.position.set(x, 0.375 + hop, 0);
        pipRef.current.rotation.y = Math.PI / 2;
        pipRef.current.rotation.z = Math.sin(p * Math.PI * 6) * 0.08;
      } else {
        crossProgressRef.current = 0;
        // Friendly idle bounce on left cliff
        pipRef.current.position.set(
          -3.1,
          0.375 + Math.abs(Math.sin(t * 2.5)) * 0.07,
          0
        );
        pipRef.current.rotation.y = Math.PI / 2.4;
        pipRef.current.rotation.z = 0;
      }
    }

    // Animate Treasure Chest Lid
    if (lidRef.current) {
      const targetAngle = chestOpen ? -Math.PI * 0.45 : 0;
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        targetAngle,
        delta * 6
      );
    }

    // Animate Floating Sparkles when chest opens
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
      {/* Cute Low-Poly Character ("Pip") grounded cleanly on top of grass */}
      <group ref={pipRef} position={[-3.1, 0.375, 0]}>
        {/* Feet resting on y = 0 */}
        <mesh position={[-0.14, 0.07, 0.08]} castShadow>
          <boxGeometry args={[0.18, 0.14, 0.28]} />
          <meshStandardMaterial color="#ea580c" roughness={0.65} />
        </mesh>
        <mesh position={[0.14, 0.07, 0.08]} castShadow>
          <boxGeometry args={[0.18, 0.14, 0.28]} />
          <meshStandardMaterial color="#ea580c" roughness={0.65} />
        </mesh>
        {/* Body */}
        <mesh position={[0, 0.56, 0]} castShadow>
          <capsuleGeometry args={[0.31, 0.28, 8, 12]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.48} />
        </mesh>
        {/* Head */}
        <mesh position={[0, 1.12, 0]} castShadow>
          <sphereGeometry args={[0.32, 16, 16]} />
          <meshStandardMaterial color="#fde68a" roughness={0.55} />
        </mesh>
        {/* Red Explorer Cap */}
        <mesh position={[0, 1.33, 0]} castShadow>
          <sphereGeometry args={[0.335, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ef4444" roughness={0.45} />
        </mesh>
        {/* Eyes (facing +Z in local space, rotated toward bridge) */}
        <mesh position={[-0.11, 1.14, 0.27]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.11, 1.14, 0.27]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
      </group>

      {/* Treasure Chest on Right Cliff */}
      <group position={[4.15, 0.39, 0]} rotation={[0, -Math.PI / 5, 0]}>
        {/* Chest Base */}
        <mesh position={[0, 0.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.52, 0.68]} />
          <meshStandardMaterial color="#92400e" roughness={0.7} />
        </mesh>
        {/* Gold Trim Band */}
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[0.98, 0.12, 0.71]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.5} roughness={0.3} />
        </mesh>
        {/* Gold Lock */}
        <mesh position={[0, 0.34, 0.36]}>
          <boxGeometry args={[0.16, 0.2, 0.06]} />
          <meshStandardMaterial color="#fde047" metalness={0.6} roughness={0.25} />
        </mesh>

        {/* Hinged Lid */}
        <group ref={lidRef} position={[0, 0.51, -0.34]}>
          <mesh position={[0, 0.14, 0.34]} castShadow>
            <boxGeometry args={[0.96, 0.28, 0.68]} />
            <meshStandardMaterial color="#b45309" roughness={0.65} />
          </mesh>
        </group>

        {/* Victory Sparkles */}
        <group ref={sparkleRef} position={[0, 1.15, 0]} visible={false}>
          <mesh position={[0, 0.2, 0]}>
            <octahedronGeometry args={[0.24, 0]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
          <mesh position={[-0.4, 0, 0.2]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshBasicMaterial color="#fbbf24" />
          </mesh>
          <mesh position={[0.4, 0.05, -0.15]}>
            <octahedronGeometry args={[0.14, 0]} />
            <meshBasicMaterial color="#fef08a" />
          </mesh>
        </group>
      </group>
    </group>
  );
}
