import "./app.css";
import Experience from "./scene/viewport.jsx";
import Border from "./ui/border.jsx";
import ZoomSlider from "./ui/zoom-slider.jsx";
import LoadingScreen from "./ui/loading-screen.jsx";
import InfoPanel from "./ui/info-panel.jsx";
import InfoButton from "./ui/info-button.jsx";

function App() {
  return (
    <>
      <LoadingScreen />
      <InfoPanel />
      <InfoButton />
      <ZoomSlider />
      <Border />
      <Experience />
    </>
  );
}

export default App;
