"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import * as THREE from "three";

interface EnvironmentProps {
  target: number;
  selectedValues: number[];
}

function LowPolyTree({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.2, 0.9, 7]} />
        <meshStandardMaterial color="#8b5a2b" roughness={0.9} />
      </mesh>
      {/* Foliage cones */}
      <mesh position={[0, 1.15, 0]} castShadow>
        <coneGeometry args={[0.75, 1.1, 7]} />
        <meshStandardMaterial color="#22c55e" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.7, 0]} castShadow>
        <coneGeometry args={[0.55, 0.9, 7]} />
        <meshStandardMaterial color="#4ade80" roughness={0.8} />
      </mesh>
    </group>
  );
}

function DriftingCloud({
  initialX,
  y,
  z,
  speed,
}: {
  initialX: number;
  y: number;
  z: number;
  speed: number;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    groupRef.current.position.x += delta * speed;
    if (groupRef.current.position.x > 14) {
      groupRef.current.position.x = -14;
    }
  });

  return (
    <group ref={groupRef} position={[initialX, y, z]}>
      <mesh position={[0, 0, 0]}>
        <dodecahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </mesh>
      <mesh position={[0.65, -0.1, 0]}>
        <dodecahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </mesh>
      <mesh position={[-0.6, -0.12, 0]}>
        <dodecahedronGeometry args={[0.52, 1]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </mesh>
    </group>
  );
}

export function EnvironmentProps({ target, selectedValues }: EnvironmentProps) {
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.position.y =
        -2.35 + Math.sin(clock.getElapsedTime() * 1.6) * 0.06;
    }
  });

  const leftVal = selectedValues[0] !== undefined ? String(selectedValues[0]) : "?";
  const rightVal = selectedValues[1] !== undefined ? String(selectedValues[1]) : "?";

  return (
    <group>
      {/* Warm Kid-Friendly Lighting */}
      <ambientLight intensity={0.85} />
      <hemisphereLight args={["#e0f2fe", "#86efac", 0.7]} />
      <directionalLight
        position={[7, 12, 8]}
        intensity={1.35}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={35}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />

      {/* Sun */}
      <mesh position={[6.8, 3.8, -9]}>
        <sphereGeometry args={[1.0, 16, 16]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>

      {/* Drifting Clouds */}
      <DriftingCloud initialX={-7} y={3.1} z={-7} speed={0.28} />
      <DriftingCloud initialX={2} y={3.6} z={-9} speed={0.22} />
      <DriftingCloud initialX={9} y={2.8} z={-6} speed={0.32} />

      {/* Left Cliffside */}
      <group position={[-4.5, -1.2, 0]}>
        {/* Rock Base */}
        <mesh position={[0, -0.4, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.4, 3.2, 4.2]} />
          <meshStandardMaterial color="#a8a29e" roughness={0.9} />
        </mesh>
        {/* Grassy Top */}
        <mesh position={[0, 1.35, 0]} receiveShadow>
          <boxGeometry args={[4.6, 0.45, 4.4]} />
          <meshStandardMaterial color="#4ade80" roughness={0.8} />
        </mesh>
        {/* Decorative Trees */}
        <LowPolyTree position={[-1.4, 1.55, -1.1]} scale={0.95} />
        <LowPolyTree position={[-1.6, 1.55, 1.1]} scale={0.75} />
      </group>

      {/* Right Cliffside */}
      <group position={[4.5, -1.2, 0]}>
        {/* Rock Base */}
        <mesh position={[0, -0.4, 0]} receiveShadow castShadow>
          <boxGeometry args={[4.4, 3.2, 4.2]} />
          <meshStandardMaterial color="#a8a29e" roughness={0.9} />
        </mesh>
        {/* Grassy Top */}
        <mesh position={[0, 1.35, 0]} receiveShadow>
          <boxGeometry args={[4.6, 0.45, 4.4]} />
          <meshStandardMaterial color="#4ade80" roughness={0.8} />
        </mesh>
        {/* Decorative Trees */}
        <LowPolyTree position={[1.4, 1.55, -1.1]} scale={1.0} />
        <LowPolyTree position={[1.5, 1.55, 1.2]} scale={0.72} />
      </group>

      {/* Canyon Water */}
      <mesh
        ref={waterRef}
        position={[0, -2.35, -0.5]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[32, 18]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.25} metalness={0.1} />
      </mesh>

      {/* Bridge Support Rails / Guide Markers in the Gap */}
      <group position={[0, 0.16, 0]}>
        {/* Left Bridge Slot Outline */}
        <mesh position={[-1.12, 0, 0]} receiveShadow>
          <boxGeometry args={[2.05, 0.12, 1.5]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.55}
            roughness={0.6}
          />
        </mesh>
        {/* Plus Sign Indicator Between Slots */}
        <Text
          position={[0, 0.18, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.52}
          color="#0284c7"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#ffffff"
        >
          +
        </Text>
        {/* Right Bridge Slot Outline */}
        <mesh position={[1.12, 0, 0]} receiveShadow>
          <boxGeometry args={[2.05, 0.12, 1.5]} />
          <meshStandardMaterial
            color="#e0f2fe"
            transparent
            opacity={0.55}
            roughness={0.6}
          />
        </mesh>
      </group>

      {/* Floating Target Number Signboard Above the Gap */}
      <group position={[0, 2.55, -0.4]}>
        {/* Wooden Sign Backing */}
        <mesh castShadow>
          <boxGeometry args={[3.5, 1.45, 0.24]} />
          <meshStandardMaterial color="#fef3c7" roughness={0.6} />
        </mesh>
        {/* Warm Border */}
        <mesh position={[0, 0, -0.04]}>
          <boxGeometry args={[3.72, 1.67, 0.18]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.5} />
        </mesh>

        {/* Target Number */}
        <Text
          position={[0, 0.16, 0.16]}
          fontSize={0.85}
          color="#b45309"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#ffffff"
        >
          {target}
        </Text>

        {/* Live Equation Hint Below Target */}
        <Text
          position={[0, -0.44, 0.16]}
          fontSize={0.34}
          color="#0369a1"
          anchorX="center"
          anchorY="middle"
        >
          {`${leftVal}  +  ${rightVal}  =  ${target}`}
        </Text>
      </group>
    </group>
  );
}
