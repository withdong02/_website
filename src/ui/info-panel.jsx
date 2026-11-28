import React from "react";
import "./info-panel.css";
import { useExperienceStore } from "../stores/experience.js";

const InfoPanel = () => {
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);

  return (
    <section
      id="info-panel"
      className="info-panel"
      aria-labelledby="info-title"
      inert={!isInfoPanelOpen}
    >
      <div className="info-box">
        <div className="info-box-content">
          <h2 id="info-title" className="info-box-title">About this site</h2>

          <p className="info-intro">
            Welcome to my little papercraft world. Follow the seasons to find
            my writing in summer, my photos in autumn, and my friends in winter.
          </p>
        </div>
      </div>
    </section>
  );
};

export default InfoPanel;
