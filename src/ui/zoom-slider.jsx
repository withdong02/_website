import React from "react";
import "./zoom-slider.css";
import { useCameraStore } from "../stores/camera.js";
import { useExperienceStore } from "../stores/experience.js";
import { minZoom, maxZoom } from "../scene/camera/scene-zoom.js";

const ZoomSlider = () => {
  const setZoom = useCameraStore((state) => state.setZoom);
  const zoom = useCameraStore((state) => state.zoom);
  const ready = useExperienceStore(state => state.isExperienceReady && !state.isInfoPanelOpen);

  const adjustZoom = direction => {
    const next = Math.round((zoom + direction * 0.1) * 100) / 100;
    setZoom(Math.max(minZoom, Math.min(maxZoom, next)));
  };

  return (
    <div className="zoom-slider-wrapper" inert={!ready}>
      <button className="zoom-icon" type="button" aria-label="Zoom out"
        disabled={zoom <= minZoom} onClick={() => adjustZoom(-1)}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="size-6"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
        </svg>
      </button>

      <input
        type="range"
        className="zoom-slider"
        aria-label="Scene zoom"
        min={minZoom}
        max={maxZoom}
        step={0.01}
        value={zoom}
        onChange={event => setZoom(event.currentTarget.valueAsNumber)}
      />

      <button className="zoom-icon" type="button" aria-label="Zoom in"
        disabled={zoom >= maxZoom} onClick={() => adjustZoom(1)}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-6"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      </button>
    </div>
  );
};

export default ZoomSlider;
