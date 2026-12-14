import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Matrix4, Raycaster, Vector2 } from "three";
import { useExperienceStore } from "../../stores/experience.js";
import { useCameraStore } from "../../stores/camera.js";

// At a seam the two corners can be in different seasons. Test only the
// winter paper wall and floor, never read pixels back from the GPU.
export function useSnowContrast() {
  const scene = useThree(state => state.scene);
  const size = useThree(state => state.size);
  const active = useExperienceStore(state => state.isExperienceReady && !state.isInfoPanelOpen);
  const zoom = useCameraStore(state => state.zoom);
  const sample = useRef(null);

  useEffect(() => {
    if (!active) return;
    const snow = [
      scene.getObjectByName("winter-Scene_1_Winter_1_Baked"),
      scene.getObjectByName("winter-Scene_1_Winter_4_Baked"),
    ];
    const controls = [".direct-blog", "#info-button", ".zoom-slider-wrapper"].map(selector => {
      const element = document.querySelector(selector);
      const { left, top, width, height } = element.getBoundingClientRect();
      const samples = selector === ".zoom-slider-wrapper" ? [.5] : [.28, .72];
      const points = samples.map(x => new Vector2((left + width * x) * 2 / size.width - 1, 1 - (top * 2 + height) / size.height));
      return { element, points };
    });
    const ray = new Raycaster();
    const last = new Matrix4();
    sample.current = camera => {
      if (last.equals(camera.matrixWorld)) return;
      last.copy(camera.matrixWorld);
      for (const { element, points } of controls) {
        element.classList.toggle("on-snow", points.some(point => {
          ray.setFromCamera(point, camera);
          return ray.intersectObjects(snow, false).length > 0;
        }));
      }
    };
    return () => { sample.current = null; };
  }, [active, scene, size, zoom]);

  useFrame(({ camera }) => sample.current?.(camera));
}
