"use client";

import React, { useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";

interface BridgePlankProps {
  value: number;
  dockPosition: [number, number, number];
  slotPosition: [number, number, number] | null;
  isShaking: boolean;
  disabled: boolean;
  onSelect: () => void;
}

const BOLT_OFFSETS: [number, number, number][] = [
  [-0.78, 0.165, -0.48],
  [0.78, 0.165, -0.48],
  [-0.78, 0.165, 0.48],
  [0.78, 0.165, 0.48],
];

export function BridgePlank({
  value,
  dockPosition,
  slotPosition,
  isShaking,
  disabled,
  onSelect,
}: BridgePlankProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const targetPos = slotPosition ?? dockPosition;
  const isPlaced = slotPosition !== null;

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;

    const lerpSpeed = Math.min(1, delta * 10);
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetPos[0],
      lerpSpeed
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetPos[1],
      lerpSpeed
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetPos[2],
      lerpSpeed
    );

    // Gentle shake animation when sum is wrong
    if (isShaking && isPlaced) {
      const t = clock.getElapsedTime() * 28;
      groupRef.current.rotation.z = Math.sin(t) * 0.14;
    } else {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        0,
        lerpSpeed
      );
    }

    // Tilt plank gently toward camera when docked so numbers are super easy to read
    const targetRotX = isPlaced ? 0 : 0.42;
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      lerpSpeed
    );

    // Tactile hover / placement scale
    const desiredScale = hovered && !disabled ? 1.09 : 1.0;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, desiredScale, lerpSpeed)
    );
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) {
      onSelect();
    }
  };

  const plankColor = isShaking && isPlaced ? "#f87171" : isPlaced ? "#d97706" : "#b45309";
  const topColor = isShaking && isPlaced ? "#fca5a5" : isPlaced ? "#fbbf24" : "#d97706";

  return (
    <group
      ref={groupRef}
      position={dockPosition}
      onPointerOver={(e) => {
        e.stopPropagation();
        if (!disabled) {
          setHovered(true);
          document.body.style.cursor = "pointer";
        }
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
      onPointerDown={handlePointerDown}
    >
      {/* Generous Invisible Touch Hitbox for Tablet & Little Fingers */}
      <mesh visible={false}>
        <boxGeometry args={[2.25, 0.9, 1.85]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Beveled Timber Plank Body */}
      <RoundedBox args={[1.98, 0.26, 1.38]} radius={0.055} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={plankColor} roughness={0.78} metalness={0.04} />
      </RoundedBox>

      {/* Sunlit Top Timber Decking Inset */}
      <RoundedBox
        args={[1.82, 0.04, 1.22]}
        radius={0.03}
        smoothness={2}
        position={[0, 0.125, 0]}
        receiveShadow
      >
        <meshStandardMaterial color={topColor} roughness={0.68} />
      </RoundedBox>

      {/* Subtle Plank Wood Grain Stripes */}
      <mesh position={[0, 0.148, -0.32]}>
        <boxGeometry args={[1.76, 0.008, 0.05]} />
        <meshStandardMaterial color="#92400e" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.148, 0.32]}>
        <boxGeometry args={[1.76, 0.008, 0.05]} />
        <meshStandardMaterial color="#92400e" roughness={0.85} />
      </mesh>

      {/* Four Metallic Iron Bolts */}
      {BOLT_OFFSETS.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <cylinderGeometry args={[0.055, 0.06, 0.04, 10]} />
          <meshStandardMaterial color="#475569" metalness={0.75} roughness={0.35} />
        </mesh>
      ))}

      {/* Crisp Number Label lying flat above the plank surface (never clips!) */}
      <Text
        position={[0, 0.185, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.82}
        color="#fffbeb"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.055}
        outlineColor="#451a03"
        depthOffset={-1}
      >
        {value}
      </Text>
    </group>
  );
}
