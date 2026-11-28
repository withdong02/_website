import { useCameraStore } from "../../stores/camera.js";

export const minZoom = 1;
export const maxZoom = 3;

export function bindSceneZoom(surface) {
  const getZoom = () => useCameraStore.getState().zoom;
  const setZoom = (zoom) => useCameraStore.getState().setZoom(
    Math.min(maxZoom, Math.max(minZoom, zoom)),
  );
  let touchCount = 0;
  let pinching = false;
  let startDistance = 0;
  let touchZoom;
  let gestureZoom;

  function onTouch(event) {
    touchCount = event.touches.length;
    if (touchCount >= 2) pinching = true;
    if (!pinching) return;

    event.preventDefault();
    // Lenis must skip the pinch and the remaining finger's scroll inertia.
    event.stopPropagation();
    if (touchCount === 0) pinching = false;
    if (touchCount !== 2) {
      startDistance = 0;
      return;
    }

    const first = event.touches[0];
    const second = event.touches[1];
    const distance = Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY);
    if (event.type !== "touchmove" || startDistance === 0) {
      startDistance = distance;
      touchZoom = getZoom();
    } else {
      setZoom(touchZoom * distance / startDistance);
    }
  }

  function onWheel(event) {
    if (!event.ctrlKey) return;
    event.preventDefault();
    if (gestureZoom !== undefined || pinching) return;

    let delta = event.deltaY;
    if (event.deltaMode === 1) delta *= 16;
    if (event.deltaMode === 2) delta *= surface.clientHeight;
    setZoom(getZoom() * Math.exp(-delta / 200));
  }

  function onGesture(event) {
    event.preventDefault();
    if (event.type === "gesturestart") gestureZoom = getZoom();
    if (event.type === "gesturechange" && gestureZoom !== undefined && touchCount === 0) {
      setZoom(gestureZoom * event.scale);
    }
    if (event.type === "gestureend") gestureZoom = undefined;
  }

  const listeners = {
    touchstart: onTouch,
    touchmove: onTouch,
    touchend: onTouch,
    touchcancel: onTouch,
    wheel: onWheel,
    gesturestart: onGesture,
    gesturechange: onGesture,
    gestureend: onGesture,
  };
  for (const [type, listener] of Object.entries(listeners)) {
    surface.addEventListener(type, listener, { passive: false });
  }
  return () => {
    for (const [type, listener] of Object.entries(listeners)) {
      surface.removeEventListener(type, listener);
    }
  };
}
