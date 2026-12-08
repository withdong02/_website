import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import { AnimateMesh } from "../../animation/animate-mesh.jsx";
import { useTextureMaterial } from "../../materials/use-texture-material.jsx";
import { useCameraStore } from "../../../stores/camera.js";
import { useCurveProgressStore } from "../../../stores/curve-progress.js";
import { useExperienceStore } from "../../../stores/experience.js";
import { rememberScene, sceneLinkInView, sceneSeason } from "../../navigation.js";
import WinterSnowfall from "./snowfall.jsx";
import "./scene.css";

const contactPage = "/contact/";

function ContactLink({ node, remember }) {
  const anchor = useRef();
  const link = useRef();
  const wasVisible = useRef(null);
  const position = useMemo(() => {
    node.geometry.computeBoundingBox();
    return node.geometry.boundingBox.getCenter(node.position.clone()).applyMatrix4(node.matrix);
  }, [node]);
  const projected = useMemo(() => position.clone(), [position]);
  useFrame(({ camera, size }) => {
    if (!anchor.current || !link.current) return;
    anchor.current.getWorldPosition(projected).project(camera);
    const visible = sceneLinkInView(projected, size.width, size.height);
    if (visible === wasVisible.current) return;
    wasVisible.current = visible;
    link.current.style.visibility = visible ? "visible" : "hidden";
    link.current.tabIndex = visible ? 0 : -1;
  });
  return <group ref={anchor} position={position}><Html center zIndexRange={[10, 0]}>
    <a ref={link} className="winter-contact-link" href={contactPage} tabIndex={-1} aria-label="Contact Me" title="Contact Me"
      onPointerDown={event => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerUp={event => event.stopPropagation()}
      onClick={event => { event.stopPropagation(); remember(); }} />
  </Html></group>;
}

const motions = {
  deer: { axis: "z", amplitude: .2, speed: 1.5 },
  "note-1": { axis: "z", amplitude: .01 },
  "note-2": { axis: "z", amplitude: .012, speed: .95 },
  "note-3": { axis: "z", amplitude: .011, speed: .99, offset: .3 },
  "snowman-right": { axis: "x", amplitude: .5, speed: 2, offset: 2.6 },
  "snowman-left": { axis: "x", amplitude: .5, speed: 2 },
};

export default function WinterLetters(props) {
  const inWinter = useCurveProgressStore(state => sceneSeason(state.scrollProgress) === "winter");
  const interactive = useExperienceStore(state => state.isExperienceReady && !state.isInfoPanelOpen) && inWinter;
  const { nodes } = useGLTF("/models/winter-letters.glb");
  const atlas1 = useTextureMaterial("/textures/winter-snow-wall.webp");
  const atlas2 = useTextureMaterial("/textures/Scene_1_Winter_2.webp");
  const atlas3 = useTextureMaterial("/textures/Scene_1_Winter_3.webp");
  const atlas4 = useTextureMaterial("/textures/Scene_1_Winter_4.webp");
  const contact = useTextureMaterial("/textures/winter-contact-label.webp", { side: "double" });
  const paper = useTextureMaterial("/textures/Scene_1_Winter_4.webp", { side: "double" });
  const tinted = useMemo(() => {
    const colors = new Set(Object.values(nodes).map(node => node.userData?.paper_tint).filter(Boolean));
    const result = Object.fromEntries([...colors].map(color => {
      const material = paper.clone();
      material.color.set(color);
      return [color, material];
    }));
    const cabin = atlas2.clone();
    cabin.color.setRGB(...nodes["winter-cabin-wood"].userData.wood_gain);
    result.cabin = cabin;
    result.wall = atlas1.clone();
    result.wall.color.setRGB(...nodes["winter-Scene_1_Winter_1_Baked"].userData.surface_gain);
    result.ground = atlas4.clone();
    result.ground.color.setRGB(...nodes["winter-Scene_1_Winter_4_Baked"].userData.surface_gain);
    return result;
  }, [nodes, paper, atlas1, atlas2, atlas4]);
  useEffect(() => () => Object.values(tinted).forEach(material => material.dispose()), [tinted]);
  const remember = () => rememberScene(useCurveProgressStore.getState().scrollProgress, useCameraStore.getState().zoom);
  const atlases = { 1: atlas1, 2: atlas2, 3: atlas3, 4: atlas4, contact };
  const fires = useRef({});
  useFrame(({ clock }) => {
    const snap = Math.floor(clock.elapsedTime * 2.2);
    const angle = (Math.sin(snap * 127.1) * 43758.5453) % (Math.PI * 2);
    for (const [motion, mesh] of Object.entries(fires.current)) {
      if (mesh) mesh.rotation.y = motion === "fire-center" ? angle : -angle;
    }
  });
  return <group {...props} name="winter-letters" dispose={null}>
    {Object.values(nodes).filter(node => node.isMesh).map(node => {
      const data = node.userData;
      const animation = motions[data.motion];
      const fire = data.motion?.startsWith("fire-");
      const mailbox = node.name.startsWith("winter-mailbox-") || node.name === "winter-contact-label";
      const mesh = <mesh key={node.name} name={node.name} geometry={node.geometry}
        onClick={interactive && mailbox ? event => {
          if (event.delta > 5) return;
          event.stopPropagation(); remember(); window.location.assign(contactPage);
        } : undefined}
        ref={fire ? mesh => { fires.current[data.motion] = mesh; } : undefined}
        material={data.surface_gain ? data.atlas === 1 ? tinted.wall : tinted.ground : data.warm_wood ? tinted.cabin : data.atlas === "contact" ? contact : data.paper_tint ? tinted[data.paper_tint] : atlases[data.atlas]}
        position={animation ? undefined : node.position} rotation={node.rotation} scale={node.scale} />;
      return animation ? <AnimateMesh key={node.name} position={node.position} {...animation}>{mesh}</AnimateMesh> : mesh;
    })}
    {interactive && <ContactLink node={nodes["winter-contact-label"]} remember={remember} />}
    <WinterSnowfall />
  </group>;
}

useGLTF.preload("/models/winter-letters.glb");
