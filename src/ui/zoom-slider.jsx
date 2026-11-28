import React from "react";
import "./zoom-slider.css";
import { useCameraStore } from "../stores/camera.js";
import { minZoom, maxZoom } from "../scene/camera/scene-zoom.js";

const ZoomSlider = () => {
  const setZoom = useCameraStore((state) => state.setZoom);
  const zoom = useCameraStore((state) => state.zoom);

  const handleChange = (e) => {
    setZoom(parseFloat(e.target.value));
  };

  return (
    <div className="zoom-slider-wrapper">
      <div className="zoom-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth="1.5"
          stroke="currentColor"
          className="size-6"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
        </svg>
      </div>

      <input
        type="range"
        className="zoom-slider"
        min={minZoom}
        max={maxZoom}
        step={0.01}
        value={zoom}
        onChange={handleChange}
      />

      <div className="zoom-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="size-6"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      </div>
    </div>
  );
};

export default ZoomSlider;
