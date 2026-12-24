"use client";

import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";

interface EnvironmentProps {
  target: number;
  selectedValues: number[];
}

function RealisticTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      {/* Bark Trunk */}
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.13, 0.21, 1.1, 10]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Layered Pine Foliage */}
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.8, 1.05, 10]} />
        <meshStandardMaterial color="#15803d" roughness={0.82} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <coneGeometry args={[0.64, 0.92, 10]} />
        <meshStandardMaterial color="#16a34a" roughness={0.82} />
      </mesh>
      <mesh position={[0, 2.08, 0]} castShadow>
        <coneGeometry args={[0.45, 0.72, 10]} />
        <meshStandardMaterial color="#22c55e" roughness={0.82} />
      </mesh>
    </group>
  );
}

function CliffRock({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <mesh position={position} scale={[scale * 1.2, scale * 0.75, scale]} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.32, 1]} />
      <meshStandardMaterial color="#9ca3af" roughness={0.88} />
    </mesh>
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
    if (groupRef.current.position.x > 16) {
      groupRef.current.position.x = -16;
    }
  });

  return (
    <group ref={groupRef} position={[initialX, y, z]}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.72, 16, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.95} />
      </mesh>
      <mesh position={[0.66, -0.1, 0]}>
        <sphereGeometry args={[0.52, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.95} />
      </mesh>
      <mesh position={[-0.6, -0.12, 0.04]}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.95} />
      </mesh>
    </group>
  );
}

function BridgePost({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.12, 0.9, 10]} />
        <meshStandardMaterial color="#78350f" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.92, 0]} castShadow>
        <sphereGeometry args={[0.12, 10, 10]} />
        <meshStandardMaterial color="#92400e" roughness={0.75} />
      </mesh>
    </group>
  );
}

export function EnvironmentProps({ target, selectedValues }: EnvironmentProps) {
  const waterRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (waterRef.current) {
      waterRef.current.position.y =
        -2.25 + Math.sin(clock.getElapsedTime() * 1.5) * 0.05;
    }
  });

  const leftVal = selectedValues[0] !== undefined ? String(selectedValues[0]) : "?";
  const rightVal = selectedValues[1] !== undefined ? String(selectedValues[1]) : "?";

  return (
    <group>
      {/* Atmospheric Horizon Fog for Depth */}
      <fog attach="fog" args={["#bae6fd", 34, 72]} />

      {/* Warm Daylight Three-Point Lighting */}
      <ambientLight intensity={0.62} />
      <hemisphereLight args={["#e0f2fe", "#4ade80", 0.72]} />
      <directionalLight
        position={[7, 13, 8]}
        intensity={1.55}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={38}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0004}
      />

      {/* Glowing Sun (positioned clear of the top HUD pills) */}
      <mesh position={[8.2, 3.3, -12]}>
        <sphereGeometry args={[1.15, 24, 24]} />
        <meshBasicMaterial color="#fef08a" />
      </mesh>

      {/* Soft Drifting Clouds */}
      <DriftingCloud initialX={-7.5} y={3.1} z={-9} speed={0.22} />
      <DriftingCloud initialX={1.5} y={3.7} z={-11} speed={0.18} />
      <DriftingCloud initialX={9.5} y={2.8} z={-8} speed={0.25} />

      {/* Distant Rolling Canyon Hills */}
      <mesh position={[-7, -2.5, -10]} scale={[2.8, 1.2, 1.3]}>
        <sphereGeometry args={[3.5, 24, 18]} />
        <meshStandardMaterial color="#86efac" roughness={0.94} />
      </mesh>
      <mesh position={[7.5, -2.7, -11.5]} scale={[3.0, 1.25, 1.4]}>
        <sphereGeometry args={[3.5, 24, 18]} />
        <meshStandardMaterial color="#4ade80" roughness={0.94} />
      </mesh>

      {/* Left Cliffside — Layered Sandstone Strata & Overhanging Turf */}
      <group position={[-4.55, -1.2, 0]}>
        {/* Deep Brown Stone Base */}
        <RoundedBox args={[4.4, 2.2, 4.2]} radius={0.12} smoothness={2} position={[0, -0.9, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#a88b6d" roughness={0.92} />
        </RoundedBox>
        {/* Warm Sandstone Mid Layer */}
        <RoundedBox args={[4.5, 0.9, 4.3]} radius={0.1} smoothness={2} position={[0, 0.52, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#c4a484" roughness={0.9} />
        </RoundedBox>
        {/* Rich Earth Rim */}
        <RoundedBox args={[4.6, 0.34, 4.4]} radius={0.08} smoothness={2} position={[0, 1.1, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#854d27" roughness={0.9} />
        </RoundedBox>
        {/* Lush Grassy Top */}
        <RoundedBox args={[4.75, 0.36, 4.55]} radius={0.1} smoothness={3} position={[0, 1.4, 0]} receiveShadow>
          <meshStandardMaterial color="#4ade80" roughness={0.82} />
        </RoundedBox>
        <RealisticTree position={[-1.4, 1.56, -1.2]} scale={0.95} />
        <RealisticTree position={[-1.6, 1.56, 1.15]} scale={0.78} />
        <CliffRock position={[-0.6, 1.66, -1.35]} scale={0.85} />
        <CliffRock position={[-0.9, 1.63, 1.4]} scale={0.65} />
        {/* Wooden Bridge Anchor Posts */}
        <BridgePost position={[2.12, 1.56, -0.82]} />
        <BridgePost position={[2.12, 1.56, 0.82]} />
      </group>

      {/* Right Cliffside — Layered Sandstone Strata & Overhanging Turf */}
      <group position={[4.55, -1.2, 0]}>
        <RoundedBox args={[4.4, 2.2, 4.2]} radius={0.12} smoothness={2} position={[0, -0.9, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#a88b6d" roughness={0.92} />
        </RoundedBox>
        <RoundedBox args={[4.5, 0.9, 4.3]} radius={0.1} smoothness={2} position={[0, 0.52, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#c4a484" roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[4.6, 0.34, 4.4]} radius={0.08} smoothness={2} position={[0, 1.1, 0]} receiveShadow castShadow>
          <meshStandardMaterial color="#854d27" roughness={0.9} />
        </RoundedBox>
        <RoundedBox args={[4.75, 0.36, 4.55]} radius={0.1} smoothness={3} position={[0, 1.4, 0]} receiveShadow>
          <meshStandardMaterial color="#4ade80" roughness={0.82} />
        </RoundedBox>
        <RealisticTree position={[1.4, 1.56, -1.2]} scale={1.0} />
        <RealisticTree position={[1.55, 1.56, 1.2]} scale={0.76} />
        <CliffRock position={[0.7, 1.66, -1.4]} scale={0.75} />
        <CliffRock position={[0.9, 1.63, 1.35]} scale={0.62} />
        <BridgePost position={[-2.12, 1.56, -0.82]} />
        <BridgePost position={[-2.12, 1.56, 0.82]} />
      </group>

      {/* Shimmering Canyon River Water */}
      <mesh
        ref={waterRef}
        position={[0, -2.25, -1.0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[42, 26]} />
        <meshStandardMaterial
          color="#0ea5e9"
          roughness={0.18}
          metalness={0.28}
          transparent
          opacity={0.92}
        />
      </mesh>

      {/* Bridge Slot Guides & Support Beams in the Gap */}
      <group position={[0, 0.14, 0]}>
        {/* Wooden Cross-Ropes / Support Beams Underneath */}
        <mesh position={[0, -0.05, -0.62]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 4.6, 10]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.05, 0.62]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 4.6, 10]} />
          <meshStandardMaterial color="#78350f" roughness={0.85} />
        </mesh>

        {/* Left Bridge Slot Outline */}
        <mesh position={[-1.12, 0.02, 0]} receiveShadow>
          <boxGeometry args={[2.02, 0.08, 1.44]} />
          <meshStandardMaterial
            color="#fef3c7"
            transparent
            opacity={0.45}
            roughness={0.6}
          />
        </mesh>

        {/* Plus Sign Cue */}
        <Text
          position={[0, 0.16, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          fontSize={0.5}
          color="#0369a1"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#ffffff"
        >
          +
        </Text>

        {/* Right Bridge Slot Outline */}
        <mesh position={[1.12, 0.02, 0]} receiveShadow>
          <boxGeometry args={[2.02, 0.08, 1.44]} />
          <meshStandardMaterial
            color="#fef3c7"
            transparent
            opacity={0.45}
            roughness={0.6}
          />
        </mesh>
      </group>

      {/* Warm Wooden Target Signboard Above the Gap */}
      <group position={[0, 2.05, -0.4]}>
        <RoundedBox args={[3.76, 1.72, 0.22]} radius={0.12} smoothness={3} position={[0, 0, -0.04]} castShadow>
          <meshStandardMaterial color="#92400e" roughness={0.72} />
        </RoundedBox>
        <RoundedBox args={[3.42, 1.38, 0.18]} radius={0.08} smoothness={2} position={[0, 0, 0.06]} receiveShadow>
          <meshStandardMaterial color="#fffbeb" roughness={0.65} />
        </RoundedBox>

        {/* Target Number */}
        <Text
          position={[0, 0.16, 0.17]}
          fontSize={0.85}
          color="#b45309"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.03}
          outlineColor="#ffffff"
        >
          {target}
        </Text>

        {/* Live Equation Hint */}
        <Text
          position={[0, -0.44, 0.17]}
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
