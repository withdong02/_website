import { useExperienceStore } from "../stores/experience.js";
import "./info-button.css";

const InfoButton = () => {
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);
  const ready = useExperienceStore(state => state.isExperienceReady);
  const setIsInfoPanelOpen = useExperienceStore(
    (state) => state.setIsInfoPanelOpen,
  );

  return (
    <button
      id="info-button"
      disabled={!ready}
      aria-controls="info-panel"
      aria-expanded={isInfoPanelOpen}
      onClick={() => setIsInfoPanelOpen(!isInfoPanelOpen)}
    >
      {isInfoPanelOpen ? "Close" : "Info"}
    </button>
  );
};

export default InfoButton;
