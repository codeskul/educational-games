"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

interface AutoFitCameraProps {
  basePosition: [number, number, number];
  enabled?: boolean;
  referenceAspect?: number;
  maxZoomOut?: number;
}

/**
 * Automatically pulls the 3D camera back on narrower viewports (tablets & portrait phones)
 * so wide horizontal scenes (bridges, ramps, trains, counters, lily pads) never crop off-screen.
 */
export function AutoFitCamera({
  basePosition,
  enabled = true,
  referenceAspect = 1.55,
  maxZoomOut = 3.25,
}: AutoFitCameraProps) {
  const { camera, size } = useThree();

  useEffect(() => {
    if (!enabled) return;
    const aspect = size.width / Math.max(1, size.height);
    const scale =
      aspect < referenceAspect
        ? Math.min(maxZoomOut, referenceAspect / Math.max(0.45, aspect))
        : 1;

    camera.position.set(
      basePosition[0],
      basePosition[1] * (1 + (scale - 1) * 0.25),
      basePosition[2] * scale
    );
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.updateProjectionMatrix();
    }
  }, [camera, size.width, size.height, basePosition, enabled, referenceAspect, maxZoomOut]);

  return null;
}
