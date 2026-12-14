import React, { useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { WebGPURenderer } from "three/webgpu";

import Scene from "./world.jsx";
import ReactLenis from "lenis/react";
import gsap from "gsap";
import { useCurveProgressStore } from "../stores/curve-progress.js";
import { useGSAP } from "@gsap/react";
import { useExperienceStore } from "../stores/experience.js";
import { sceneReturn, startProgress } from "./navigation.js";
import { bindSceneZoom } from "./camera/scene-zoom.js";
import InfoPanel from "../ui/info-panel.jsx";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const internalScroll = window.matchMedia("(pointer: coarse)").matches;

const Experience = () => {
  const setScrollProgress = useCurveProgressStore(
    (state) => state.setScrollProgress,
  );
  const isExperienceReady = useExperienceStore(
    (state) => state.isExperienceReady,
  );
  const isInfoPanelOpen = useExperienceStore((state) => state.isInfoPanelOpen);

  const [lenis, setLenis] = useState(null);
  const hasStarted = useRef(false);
  const destination = useRef(null);

  useEffect(() => {
    if (!isExperienceReady || isInfoPanelOpen) return;
    return bindSceneZoom(document.getElementById("canvas-container"));
  }, [isExperienceReady, isInfoPanelOpen]);

  useEffect(() => {
    const lenisInstance = lenis?.lenis;
    if (!lenisInstance) return;

    if (isExperienceReady && !isInfoPanelOpen) {
      if (!hasStarted.current) {
        const progress = sceneReturn ? (sceneReturn.progress - startProgress + 1) % 1 : 0;
        lenisInstance.scrollTo(progress * lenisInstance.limit, { immediate: true, force: true });
        hasStarted.current = true;
      }
      lenisInstance.start();
      if (destination.current !== null) {
        // Lenis chooses the shortest arc on our infinite scroll range.
        const offset = (destination.current - startProgress + 1) % 1;
        destination.current = null;
        lenisInstance.scrollTo(offset * lenisInstance.limit, {
          immediate: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          duration: 1.1,
          easing: t => t * t * (3 - 2 * t),
        });
      }
    } else {
      lenisInstance.stop();
    }
  }, [isExperienceReady, isInfoPanelOpen, lenis]);

  useEffect(() => {
    const lenisInstance = lenis?.lenis;
    if (!lenisInstance) return;

    function update() {
      // A slow frame must not stretch a guide trip through GSAP's lag smoothing.
      lenisInstance.raf(performance.now());
    }
    gsap.ticker.add(update);

    const syncScroll = (e) => {
      if (!hasStarted.current) return;
      ScrollTrigger.update();
      setScrollProgress(e.progress);
    };

    lenisInstance.on("scroll", syncScroll);

    return () => {
      lenisInstance.off("scroll", syncScroll);
      gsap.ticker.remove(update);
    };
  }, [lenis, isExperienceReady, setScrollProgress]);

  return (
    <>
      <InfoPanel onVisit={progress => { destination.current = progress; }} />
      <ReactLenis
        ref={setLenis}
        root={!internalScroll}
        className={internalScroll ? "scene-scroller" : undefined}
        options={{
          autoRaf: false,
          infinite: true,
          syncTouch: true,
        }}
      >
        <Canvas
          id="canvas-container"
          // HTML links bubble pointer events with their own local offsets.
          eventPrefix="client"
          // Measure before the Info panel's CSS transform scales the canvas.
          resize={{ offsetSize: true }}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            height: internalScroll ? "100svh" : "100%",
          }}
          flat
          gl={async (props) => {
            const renderer = new WebGPURenderer({
              ...props,
              // High-density pixels keep paper edges sharp without a 4× MSAA buffer.
              antialias: window.devicePixelRatio < 1.5,
              logarithmicDepthBuffer: true,
            });
            await renderer.init();
            return renderer;
          }}
        >
          <Scene />
          <color attach="background" args={["#111111"]} />
        </Canvas>
        <div className="scene-scroll-range" aria-hidden="true" />
      </ReactLenis>
    </>
  );
};

export default Experience;
