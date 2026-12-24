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

const PIZZA_RADIUS = 2.55;
const SLICE_GAP_ANGLE = 0.032;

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

  // Create true pie-wedge geometry (explicitly closed to center (0,0)!)
  const { sauceGeo, cheeseGeo, crustGeo } = useMemo(() => {
    const innerR = PIZZA_RADIUS - 0.16;
    const sauceR = PIZZA_RADIUS - 0.08;

    const buildWedgeShape = (r: number) => {
      const shape = new THREE.Shape();
      const segs = 18;
      shape.moveTo(0, 0);
      for (let i = 0; i <= segs; i++) {
        const a = startAngle + (endAngle - startAngle) * (i / segs);
        shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      shape.lineTo(0, 0);
      shape.closePath();
      return shape;
    };

    const sauceGeometry = new THREE.ExtrudeGeometry(buildWedgeShape(sauceR), {
      depth: 0.14,
      bevelEnabled: false,
    });
    sauceGeometry.rotateX(-Math.PI / 2);

    const cheeseGeometry = new THREE.ExtrudeGeometry(buildWedgeShape(innerR), {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    cheeseGeometry.rotateX(-Math.PI / 2);

    // Outer crust arc band (explicit points for guaranteed clean manifold)
    const crust = new THREE.Shape();
    const outerR = PIZZA_RADIUS + 0.18;
    const crustInnerR = PIZZA_RADIUS - 0.2;
    const segs = 18;
    for (let i = 0; i <= segs; i++) {
      const a = startAngle + (endAngle - startAngle) * (i / segs);
      const x = Math.cos(a) * outerR;
      const y = Math.sin(a) * outerR;
      if (i === 0) crust.moveTo(x, y);
      else crust.lineTo(x, y);
    }
    for (let i = segs; i >= 0; i--) {
      const a = startAngle + (endAngle - startAngle) * (i / segs);
      crust.lineTo(Math.cos(a) * crustInnerR, Math.sin(a) * crustInnerR);
    }
    crust.closePath();

    const crustGeometry = new THREE.ExtrudeGeometry(crust, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.035,
      bevelSegments: 2,
    });
    crustGeometry.rotateX(-Math.PI / 2);

    return {
      sauceGeo: sauceGeometry,
      cheeseGeo: cheeseGeometry,
      crustGeo: crustGeometry,
    };
  }, [startAngle, endAngle]);

  // Dispose geometries cleanly on unmount / slice count change
  useEffect(() => {
    return () => {
      sauceGeo.dispose();
      cheeseGeo.dispose();
      crustGeo.dispose();
    };
  }, [sauceGeo, cheeseGeo, crustGeo]);

  // Pepperoni & cute basil leaf positions scaled to slice width
  const pepperoniPos1: [number, number, number] = [
    Math.cos(midAngle) * 1.05,
    0.24,
    -Math.sin(midAngle) * 1.05,
  ];
  const pepperoniPos2: [number, number, number] = [
    Math.cos(midAngle + sliceAngle * 0.14) * 1.8,
    0.24,
    -Math.sin(midAngle + sliceAngle * 0.14) * 1.8,
  ];
  const basilPos: [number, number, number] = [
    Math.cos(midAngle - sliceAngle * 0.18) * 1.55,
    0.245,
    -Math.sin(midAngle - sliceAngle * 0.18) * 1.55,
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
      {/* Tomato Sauce Layer */}
      <mesh geometry={sauceGeo} position={[0, -0.02, 0]} receiveShadow>
        <meshStandardMaterial color="#dc2626" roughness={0.7} />
      </mesh>

      {/* Cheese Wedge */}
      <mesh geometry={cheeseGeo} castShadow receiveShadow>
        <meshStandardMaterial
          color={isShaking && isSelected ? "#fca5a5" : isSelected ? "#fde047" : "#facc15"}
          emissive={isSelected ? "#ca8a04" : "#000000"}
          emissiveIntensity={isSelected ? 0.28 : 0}
          roughness={0.5}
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
        <cylinderGeometry args={[0.23, 0.23, 0.06, 14]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.55} />
      </mesh>
      <mesh position={pepperoniPos2} castShadow>
        <cylinderGeometry args={[0.17, 0.17, 0.06, 14]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.55} />
      </mesh>
      {/* Basil Leaf */}
      <mesh position={basilPos} rotation={[0, midAngle, 0]}>
        <boxGeometry args={[0.22, 0.03, 0.12]} />
        <meshStandardMaterial color="#16a34a" roughness={0.65} />
      </mesh>
    </group>
  );
}
