import { useEffect, useMemo, useState } from "react";
import { useGLTF } from "@react-three/drei";
import { LoadingManager, TextureLoader } from "three";
import { useTextureMaterial } from "../../materials/use-texture-material.jsx";
import { useCurveProgressStore } from "../../../stores/curve-progress.js";
import { useCameraStore } from "../../../stores/camera.js";
import { useExperienceStore } from "../../../stores/experience.js";
import { rememberScene } from "../../navigation.js";
import albumPhotos from "virtual:album-photos";
import { PaperEntrance } from "../../animation/paper-entrance.jsx";
import "./scene.css";

// Photos load in the background so COS cannot block entry to the scene.
const albumTextureLoader = new TextureLoader(new LoadingManager());

function PhotoInsert({ node, src, demo, photo, transparent = false }) {
  const material = useTextureMaterial(photo ? "/textures/autumn-album-sample.webp" : src, { side: "double", transparent });
  const [readySrc, setReadySrc] = useState(null);
  useEffect(() => {
    if (!photo) return;
    const preview = material.map;
    let cancelled = false;
    const texture = albumTextureLoader.load(src, loaded => {
      if (cancelled) return;
      loaded.colorSpace = preview.colorSpace;
      loaded.flipY = preview.flipY;
      loaded.generateMipmaps = preview.generateMipmaps;
      material.map = loaded;
      material.needsUpdate = true;
      setReadySrc(src);
    });
    return () => {
      cancelled = true;
      material.map = preview;
      material.needsUpdate = true;
      texture.dispose();
    };
  }, [material, photo, src]);
  const geometry = useMemo(() => {
    // Keep the cached GLTF geometry alive, including its WebGPU index buffer.
    const copy = node.geometry;
    const uv = copy.attributes.uv1.clone();
    if (demo) {
      const index = node.userData.photo_index;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (uv.getX(i) + index % 3) / 3,
          (uv.getY(i) + Math.floor(index / 3)) / 2);
      }
    }
    if (photo) {
      // Fit the fixed paper insert without stretching the photograph.
      const frameRatio = node.userData.photo_index < 2 ? 2.10 / 1.36 : 1.95 / 1.24;
      const ratio = photo.width / photo.height;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, .5 + (uv.getX(i) - .5) * Math.min(1, frameRatio / ratio),
          .5 + (uv.getY(i) - .5) * Math.min(1, ratio / frameRatio));
      }
    }
    if (node.userData.book_page !== undefined) {
      for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) + node.userData.book_page) / 2);
    }
    copy.setAttribute("uv", uv);
    return copy;
  }, [node.geometry, node.userData.photo_index, node.userData.book_page, demo, photo]);
  return <mesh name={node.name} geometry={geometry} material={material} visible={!photo || readySrc === src}
    position={node.position} rotation={node.rotation} scale={node.scale} />;
}

export default function AutumnAlbumSample({ photoUrl, photoUrls = [], ...props }) {
  const inAutumn = useCurveProgressStore(state => state.scrollProgress >= .74 && state.scrollProgress < .99);
  const ready = useExperienceStore(state => state.isExperienceReady);
  const infoOpen = useExperienceStore(state => state.isInfoPanelOpen);
  const interactive = inAutumn && ready && !infoOpen;
  const { nodes } = useGLTF("/models/autumn-album-sample.glb");
  const material = useTextureMaterial("/textures/autumn-album-sample.webp");
  const foldedMaterial = useTextureMaterial("/textures/autumn-album-sample.webp", { side: "double" });
  const meshes = Object.values(nodes).filter(node => node.isMesh);
  const remember = () => rememberScene(useCurveProgressStore.getState().scrollProgress, useCameraStore.getState().zoom);
  const renderPart = node => {
    if (node.userData.book_page !== undefined) {
      return <PhotoInsert key={node.name} node={node} src="/textures/autumn-book-text.webp" transparent />;
    }
    if (node.name === "autumn-gallery-title") {
      return <PhotoInsert key={node.name} node={node} src="/textures/autumn-gallery-label.webp" />;
    }
    if (node.userData.replaceable_photo) {
      const photo = albumPhotos[node.userData.photo_index];
      const src = photoUrls[node.userData.photo_index] || photoUrl || photo?.thumb;
      return <PhotoInsert key={node.name} node={node}
        src={src || "/textures/autumn-photo-previews.webp"} demo={!src} photo={!photoUrl && !photoUrls.length ? photo : undefined} />;
    }
    return <mesh key={node.name} name={node.name} geometry={node.geometry}
      material={node.name.startsWith("autumn-paper-crane-") ? foldedMaterial : material}
      position={node.position} rotation={node.rotation} scale={node.scale} />;
  };
  return <group {...props} name="autumn-album-sample" dispose={null}>
    {meshes.filter(node => !/^autumn-(photo-|gallery-)/.test(node.name)).map(renderPart)}
    {meshes.filter(node => node.userData.replaceable_photo).map(node => {
      const index = node.userData.photo_index;
      const frame = nodes[`autumn-photo-frame-${index}`];
      const photo = albumPhotos[index];
      return <PaperEntrance key={node.name} active={interactive} node={frame} remember={remember}
        href={photo ? `/albums/#photo=${photo.id}` : "/albums/"} lift={0}
        tilt={index % 2 ? -.085 : .085} delay={index * .08}>
        {renderPart(frame)}
        {renderPart(node)}
        {renderPart(nodes[`autumn-photo-clip-${index}`])}
      </PaperEntrance>;
    })}
    <PaperEntrance active={interactive} node={nodes["autumn-gallery-title"]} remember={remember}
      href="/albums/" label="Albums" className="autumn-album-link"
      stationary={meshes.filter(node => node.name.startsWith("autumn-photo-rope-")).map(renderPart)}>
      {meshes.filter(node => node.name.startsWith("autumn-gallery-")).map(renderPart)}
    </PaperEntrance>
  </group>;
}

useGLTF.preload("/models/autumn-album-sample.glb");
