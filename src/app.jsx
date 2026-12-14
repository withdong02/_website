import "./app.css";
import Experience from "./scene/viewport.jsx";
import Border from "./ui/border.jsx";
import LoadingScreen from "./ui/loading-screen.jsx";
import InfoButton from "./ui/info-button.jsx";
import ZoomSlider from "./ui/zoom-slider.jsx";

function App() {
  return (
    <>
      <LoadingScreen />
      <InfoButton />
      <ZoomSlider />
      <Border />
      <Experience />
    </>
  );
}

export default App;
