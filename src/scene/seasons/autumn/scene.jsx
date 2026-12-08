import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import { LoadingManager, TextureLoader } from "three";
import { useTextureMaterial } from "../../materials/use-texture-material.jsx";
import { useCurveProgressStore } from "../../../stores/curve-progress.js";
import { useCameraStore } from "../../../stores/camera.js";
import { useExperienceStore } from "../../../stores/experience.js";
import { rememberScene, sceneLinkInView } from "../../navigation.js";
import albumPhotos from "virtual:album-photos";
import "./scene.css";

// Photos load in the background so COS cannot block entry to the scene.
const albumTextureLoader = new TextureLoader(new LoadingManager());

function AlbumLink({ node, remember }) {
  const group = useRef();
  const link = useRef();
  const wasVisible = useRef(null);
  const point = useMemo(() => node.position.clone(), [node]);
  useFrame(({ camera, size }) => {
    if (!link.current || !group.current) return;
    group.current.getWorldPosition(point).project(camera);
    const visible = sceneLinkInView(point, size.width, size.height);
    if (visible === wasVisible.current) return;
    wasVisible.current = visible;
    link.current.style.visibility = visible ? "visible" : "hidden";
    link.current.tabIndex = visible ? 0 : -1;
  });
  const position = useMemo(() => {
    node.geometry.computeBoundingBox();
    return node.geometry.boundingBox.getCenter(node.position.clone()).applyMatrix4(node.matrix);
  }, [node]);
  return <group ref={group} position={position}><Html center zIndexRange={[10, 0]}>
    <a ref={link} className="autumn-album-link" href="/albums/" tabIndex={-1} aria-label="Albums" title="Albums"
      onPointerDown={event => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); }}
      onPointerUp={event => event.stopPropagation()}
      onClick={event => { event.stopPropagation(); remember(); }} />
  </Html></group>;
}

function PhotoInsert({ node, src, demo, photo, transparent = false, ...entranceEvents }) {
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
  return <mesh {...entranceEvents} name={node.name} geometry={geometry} material={material} visible={!photo || readySrc === src}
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
  useEffect(() => () => { document.body.style.cursor = ""; }, [interactive]);
  const entranceEvents = {
    onClick: event => {
      if (event.delta > 5) return;
      const photoIndex = event.object.name.match(/^autumn-photo-(?:insert|frame|clip)-(\d+)$/)?.[1];
      const photo = albumPhotos[photoIndex];
      event.stopPropagation(); remember(); window.location.assign(photo ? `/albums/#photo=${photo.id}` : "/albums/");
    },
    onPointerOver: () => { document.body.style.cursor = "pointer"; },
    onPointerOut: () => { document.body.style.cursor = ""; },
  };
  const renderPart = node => {
    const events = interactive && /^autumn-(photo-|gallery-)/.test(node.name) ? entranceEvents : undefined;
    if (node.userData.book_page !== undefined) {
      return <PhotoInsert key={node.name} node={node} src="/textures/autumn-book-text.webp" transparent />;
    }
    if (node.name === "autumn-gallery-title") {
      return <PhotoInsert key={node.name} node={node} src="/textures/autumn-gallery-label.webp" {...events} />;
    }
    if (node.userData.replaceable_photo) {
      const photo = albumPhotos[node.userData.photo_index];
      const src = photoUrls[node.userData.photo_index] || photoUrl || photo?.thumb;
      return <PhotoInsert key={node.name} node={node} {...events}
        src={src || "/textures/autumn-photo-previews.webp"} demo={!src} photo={!photoUrl && !photoUrls.length ? photo : undefined} />;
    }
    return <mesh key={node.name} {...events} name={node.name} geometry={node.geometry}
      material={node.name.startsWith("autumn-paper-crane-") ? foldedMaterial : material}
      position={node.position} rotation={node.rotation} scale={node.scale} />;
  };
  return <group {...props} name="autumn-album-sample" dispose={null}>
    {meshes.map(renderPart)}
    {interactive && <AlbumLink node={nodes["autumn-gallery-title"]} remember={remember} />}
  </group>;
}

useGLTF.preload("/models/autumn-album-sample.glb");
