import React from "react";
import "./info-panel.css";
import { useExperienceStore } from "../stores/experience.js";
import { useCurveProgressStore } from "../stores/curve-progress.js";
import { sceneSeason } from "../scene/navigation.js";

const InfoPanel = () => {
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);
  const season = useCurveProgressStore((state) => sceneSeason(state.scrollProgress));

  return (
    <section
      id="info-panel"
      className="info-panel"
      data-season={season}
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
