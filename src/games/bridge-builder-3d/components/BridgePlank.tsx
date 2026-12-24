"use client";

import React, { useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

interface BridgePlankProps {
  value: number;
  dockPosition: [number, number, number];
  slotPosition: [number, number, number] | null;
  isShaking: boolean;
  disabled: boolean;
  onSelect: () => void;
}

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

      {/* Wooden Plank Mesh */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[1.95, 0.24, 1.35]} />
        <meshStandardMaterial
          color={isShaking && isPlaced ? "#fca5a5" : isPlaced ? "#fbbf24" : "#d97706"}
          roughness={0.65}
        />
      </mesh>

      {/* Subtle Wood Grain Trim */}
      <mesh position={[0, 0.125, 0]}>
        <boxGeometry args={[1.82, 0.02, 1.22]} />
        <meshStandardMaterial
          color={isPlaced ? "#fde68a" : "#f59e0b"}
          roughness={0.7}
        />
      </mesh>

      {/* Crisp Number Label lying flat above the plank surface (never clips!) */}
      <Text
        position={[0, 0.175, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        fontSize={0.82}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.055}
        outlineColor="#78350f"
        depthOffset={-1}
      >
        {value}
      </Text>
    </group>
  );
}
