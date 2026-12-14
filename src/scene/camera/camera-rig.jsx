import { useFrame, useThree } from "@react-three/fiber";
import React, { useEffect, useRef } from "react";
import { useCurveProgressStore } from "../../stores/curve-progress.js";
import * as THREE from "three";
import { PerspectiveCamera } from "@react-three/drei";
import { useCameraStore } from "../../stores/camera.js";
import { useResponsiveStore } from "../../stores/responsive.js";
import { useExperienceStore } from "../../stores/experience.js";
import { useSnowContrast } from "./use-snow-contrast.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const CustomCamera = () => {
  const { pointer } = useThree();
  const curves = useCurveProgressStore((state) => state.curves);
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);
  const targetPosition = useRef(new THREE.Vector3(0, 0, 0));
  const currentLookAt = useRef(new THREE.Vector3(0, 0, 0));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  const currentPointer = useRef(new THREE.Vector2(0, 0));

  const isInitialLerping = useRef(true);

  const cameraGroupRef = useRef();
  const cameraRef = useRef();
  useSnowContrast();

  const zoom = useCameraStore((state) => state.zoom);

  useEffect(() => {
    if (cameraRef.current) {
      cameraRef.current.updateProjectionMatrix();
    }
  }, [zoom]);

  useFrame((_, delta) => {
    if (isInfoPanelOpen) return;
    const scrollProgressPosition =
      useCurveProgressStore.getState().scrollProgress;

    curves.cameraPathCurve.getPointAt(
      scrollProgressPosition,
      targetPosition.current,
    );
    curves.cameraLookAtCurve.getPointAt(
      scrollProgressPosition,
      targetLookAt.current,
    );

    if (isInitialLerping.current) {
      cameraGroupRef.current.position.copy(targetPosition.current);
      cameraGroupRef.current.lookAt(targetLookAt.current);
      currentLookAt.current.copy(targetLookAt.current);

      cameraRef.current.rotation.set(0, Math.PI, 0);

      isInitialLerping.current = false;

      return;
    }

    // Keep the original 60 Hz response when frame rates vary.
    const follow = reducedMotion.matches ? 1 : 1 - Math.pow(.9, delta * 60);
    cameraGroupRef.current.position.lerp(targetPosition.current, follow);
    currentLookAt.current.lerp(targetLookAt.current, follow);

    cameraGroupRef.current.lookAt(currentLookAt.current);

    const isMobile = useResponsiveStore.getState().isMobile;

    currentPointer.current.lerp(isMobile || reducedMotion.matches ? { x: 0, y: 0 } : pointer, 1 - Math.exp(-24 * delta));
    const parallaxX = currentPointer.current.x * 0.1;
    const parallaxY = currentPointer.current.y * 0.1;

    cameraRef.current.position.set(
      isMobile ? 0.3 : parallaxX,
      isMobile ? 0 : parallaxY,
      0,
    );
    cameraRef.current.rotation.set(
      isMobile ? 0 : -parallaxY,
      isMobile ? Math.PI : Math.PI - parallaxX,
      0,
    );

    const zoom = useCameraStore.getState().zoom;

    if (cameraRef.current && cameraRef.current.zoom !== zoom) {
      cameraRef.current.zoom = zoom;
      cameraRef.current.updateProjectionMatrix();
    }
  });

  return (
    <>
      <group ref={cameraGroupRef}>
        <PerspectiveCamera makeDefault fov={50} ref={cameraRef} />
      </group>
    </>
  );
};

export default CustomCamera;
