import { useMemo } from "react";
import { Color } from "three";
import { useGLTF } from "@react-three/drei";
import { useTextureMaterial } from "../../materials/use-texture-material.jsx";

export default function SpringEcho({ name = "spring-echo", tint = "#84995e" }) {
  const { nodes } = useGLTF("/models/spring-echo.glb");
  const material = useTextureMaterial("/textures/spring-echo.webp", { side: "double" });
  const body = useMemo(() => {
    // Compensate for the baked paper color in linear space, keeping the grain.
    const base = new Color(nodes["spring-echo-body"].userData.paper_color);
    const color = new Color(tint);
    const paper = material.clone();
    paper.color.setRGB(color.r / base.r, color.g / base.g, color.b / base.b);
    return paper;
  }, [material, nodes, tint]);

  return <group name={name} dispose={null}>
    {Object.values(nodes).filter(node => node.isMesh).map(node =>
      <mesh key={node.name} name={node.name.replace("spring-echo", name)} geometry={node.geometry}
        material={node === nodes["spring-echo-body"] ? body : material}
        position={node.position} rotation={node.rotation} scale={node.scale} />
    )}
  </group>;
}

useGLTF.preload("/models/spring-echo.glb");
