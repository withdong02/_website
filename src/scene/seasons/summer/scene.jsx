import { useEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { AnimateMesh } from "../../animation/animate-mesh.jsx";
import { useTextureMaterial } from "../../materials/use-texture-material.jsx";
import { useCurveProgressStore } from "../../../stores/curve-progress.js";
import { useCameraStore } from "../../../stores/camera.js";
import { useExperienceStore } from "../../../stores/experience.js";
import { blogPages, rememberScene } from "../../navigation.js";
import { PaperEntrance } from "../../animation/paper-entrance.jsx";
import "./scene.css";

export default function SummerBlog(props) {
  const inSummer = useCurveProgressStore(state => state.scrollProgress >= .49 && state.scrollProgress < .74);
  const ready = useExperienceStore(state => state.isExperienceReady);
  const infoOpen = useExperienceStore(state => state.isInfoPanelOpen);
  const interactive = inSummer && ready && !infoOpen;
  const { nodes } = useGLTF("/models/summer-blog.glb");
  const atlas1 = useTextureMaterial("/textures/summer-blog-1.webp");
  const atlas2 = useTextureMaterial("/textures/summer-blog-2.webp");
  const atlas3 = useTextureMaterial("/textures/summer-blog-3.webp");
  const atlas4 = useTextureMaterial("/textures/Scene_3_Summer_4.webp");
  const paper = useTextureMaterial("/textures/summer-blog-paper.webp", { side: "double" });
  const text = useTextureMaterial("/textures/summer-blog-text.webp", { side: "double", transparent: true });
  const colors = useMemo(() => {
    const values = new Set(Object.values(nodes).map(node => node.userData?.paper_color).filter(Boolean));
    return Object.fromEntries([...values].map(color => {
      const material = paper.clone();
      material.color.set(color);
      return [color, material];
    }));
  }, [nodes, paper]);
  useEffect(() => () => Object.values(colors).forEach(material => material.dispose()), [colors]);
  const atlases = { 1: atlas1, 2: atlas2, 3: atlas3, 4: atlas4, text };
  const chime = Object.values(nodes).filter(node => node.isMesh && node.userData.wind_chime);
  const modules = Object.keys(blogPages);
  const parts = Object.values(nodes).filter(node => node.isMesh && !node.userData.wind_chime);
  const moduleOf = node => modules.find(slug => node.name.startsWith(`summer-${slug}-`));
  const remember = () => rememberScene(useCurveProgressStore.getState().scrollProgress, useCameraStore.getState().zoom);
  const renderPart = node => {
    const mesh = <mesh key={node.name} name={node.name} geometry={node.geometry}
      material={node.userData.paper_color ? colors[node.userData.paper_color] : atlases[node.userData.atlas]}
      position={node.userData.motion ? undefined : node.position} rotation={node.rotation} scale={node.scale} />;
    if (!node.userData.motion) return mesh;
    const motion = node.userData.motion;
    const seaweed = motion === "seaweed";
    const second = node.userData.original_node.includes("2.001_seaweed");
    return <AnimateMesh key={node.name} position={node.position} axis="y"
      property={motion === "umbrella" ? "rotation" : "scale"}
      amplitude={motion === "crab" ? .05 : second ? .3 : .1}
      speed={seaweed ? second ? 2.5 : 2.3 : motion === "crab" ? 5 : 4}
      base={motion === "umbrella" ? 0 : 1.1}
      offset={node.userData.original_node.includes("2.002_seaweed") ? .73 : 2.36}>
      {mesh}
    </AnimateMesh>;
  };
  return <group {...props} name="summer-blog" dispose={null}>
    {parts.filter(node => !moduleOf(node)).map(renderPart)}
    {modules.map((slug, index) => {
      const pieces = parts.filter(node => moduleOf(node) === slug);
      const fixed = node => /-(shadow|description)$/.test(node.name);
      return <PaperEntrance key={slug} active={interactive} node={nodes[`summer-${slug}-paper`]}
        href={blogPages[slug]} remember={remember} label={slug[0].toUpperCase() + slug.slice(1)}
        className="summer-blog-link" delay={index * .1} stationary={pieces.filter(fixed).map(renderPart)}>
        {pieces.filter(node => !fixed(node)).map(renderPart)}
      </PaperEntrance>;
    })}
    {chime.length > 0 && <AnimateMesh position={chime[0].position} axis="z" amplitude={.025} speed={.9} offset={1.1}>
      <group name="summer-shell-wind-chime">
        {chime.map(node => <mesh key={node.name} name={node.name} geometry={node.geometry}
          material={colors[node.userData.paper_color]} rotation={node.rotation} scale={node.scale} />)}
      </group>
    </AnimateMesh>}
  </group>;
}

useGLTF.preload("/models/summer-blog.glb");
