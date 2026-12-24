"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

interface PizzaSliceProps {
  index: number;
  totalSlices: number;
  isSelected: boolean;
  isShaking: boolean;
  disabled: boolean;
  onToggle: () => void;
}

const PIZZA_RADIUS = 2.6;
const SLICE_GAP_ANGLE = 0.028;

export function PizzaSlice({
  index,
  totalSlices,
  isSelected,
  isShaking,
  disabled,
  onToggle,
}: PizzaSliceProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  const sliceAngle = (Math.PI * 2) / totalSlices;
  const startAngle = index * sliceAngle + SLICE_GAP_ANGLE / 2;
  const endAngle = (index + 1) * sliceAngle - SLICE_GAP_ANGLE / 2;
  const midAngle = (startAngle + endAngle) / 2;

  // Create wedge geometry for cheese & sauce
  const { cheeseGeo, crustGeo } = useMemo(() => {
    const wedge = new THREE.Shape();
    wedge.moveTo(0, 0);
    wedge.absarc(0, 0, PIZZA_RADIUS - 0.16, startAngle, endAngle, false);
    wedge.closePath();

    const cheeseGeometry = new THREE.ExtrudeGeometry(wedge, {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
      curveSegments: 16,
    });
    cheeseGeometry.rotateX(-Math.PI / 2);

    // Outer crust arc band
    const crust = new THREE.Shape();
    crust.absarc(0, 0, PIZZA_RADIUS + 0.18, startAngle, endAngle, false);
    crust.absarc(0, 0, PIZZA_RADIUS - 0.2, endAngle, startAngle, true);
    crust.closePath();

    const crustGeometry = new THREE.ExtrudeGeometry(crust, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.04,
      bevelSegments: 2,
      curveSegments: 16,
    });
    crustGeometry.rotateX(-Math.PI / 2);

    return { cheeseGeo: cheeseGeometry, crustGeo: crustGeometry };
  }, [startAngle, endAngle]);

  // Dispose geometries cleanly on unmount / slice count change
  useEffect(() => {
    return () => {
      cheeseGeo.dispose();
      crustGeo.dispose();
    };
  }, [cheeseGeo, crustGeo]);

  // Two cute pepperoni positions per slice
  const pepperoniPos1: [number, number, number] = [
    Math.cos(midAngle) * 1.15,
    0.26,
    -Math.sin(midAngle) * 1.15,
  ];
  const pepperoniPos2: [number, number, number] = [
    Math.cos(midAngle + sliceAngle * 0.16) * 1.85,
    0.26,
    -Math.sin(midAngle + sliceAngle * 0.16) * 1.85,
  ];

  useFrame(({ clock }, delta) => {
    if (!groupRef.current) return;
    const speed = Math.min(1, delta * 10);

    // Pull selected slice gently upward and slightly outward
    const pullOut = isSelected ? 0.34 : hovered && !disabled ? 0.1 : 0;
    const liftY = isSelected ? 0.55 : hovered && !disabled ? 0.14 : 0;

    const targetX = Math.cos(midAngle) * pullOut;
    const targetZ = -Math.sin(midAngle) * pullOut;

    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      speed
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      liftY,
      speed
    );
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      targetZ,
      speed
    );

    if (isShaking && isSelected) {
      groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 30) * 0.08;
    } else {
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        0,
        speed
      );
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!disabled) onToggle();
  };

  return (
    <group
      ref={groupRef}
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
      {/* Cheese Wedge */}
      <mesh geometry={cheeseGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={isShaking && isSelected ? "#fca5a5" : isSelected ? "#fde047" : "#facc15"}
          emissive={isSelected ? "#ca8a04" : "#000000"}
          emissiveIntensity={isSelected ? 0.25 : 0}
          roughness={0.55}
        />
      </mesh>

      {/* Outer Golden Crust */}
      <mesh geometry={crustGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={isSelected ? "#fb923c" : "#d97706"}
          roughness={0.75}
        />
      </mesh>

      {/* Toppings */}
      <mesh position={pepperoniPos1} castShadow>
        <cylinderGeometry args={[0.24, 0.24, 0.06, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
      <mesh position={pepperoniPos2} castShadow>
        <cylinderGeometry args={[0.18, 0.18, 0.06, 12]} />
        <meshStandardMaterial color="#dc2626" roughness={0.6} />
      </mesh>
    </group>
  );
}
