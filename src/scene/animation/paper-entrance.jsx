import { useEffect, useMemo, useRef } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { MathUtils, Vector3 } from "three";
import { sceneLinkInView } from "../navigation.js";

// The native link stays still while the paper moves beneath it. The meshes
// retain their GLTF coordinates inside a pair of opposite pivot translations.
export function PaperEntrance({
  active, node, href, remember, label, className, children, stationary,
  lift = .1, tilt = .055, delay = 0,
}) {
  const paper = useRef();
  const link = useRef();
  const input = useRef({});
  const hintTime = useRef(0);
  const amount = useRef(0);
  const reduced = useMemo(() => window.matchMedia("(prefers-reduced-motion: reduce)"), []);
  const { pivot, offset, center, axis, projected } = useMemo(() => {
    node.geometry.computeBoundingBox();
    const center = node.geometry.boundingBox.getCenter(new Vector3()).applyMatrix4(node.matrix);
    const pivot = node.userData.rope_anchor ? new Vector3(...node.userData.rope_anchor) : center;
    const axis = new Vector3(-center.x, 0, -center.z).normalize();
    return { pivot, offset: pivot.clone().negate(), center, axis, projected: new Vector3() };
  }, [node]);

  useEffect(() => () => {
    if (input.current.hover) document.body.style.cursor = "";
    input.current = {};
  }, [active]);

  useFrame(({ camera, size }, delta) => {
    const state = input.current;
    if (!active && !amount.current) return;
    if (active) {
      projected.copy(center).project(camera);
      const visible = sceneLinkInView(projected, size.width, size.height);
      if (link.current && visible !== state.linkVisible) {
        link.current.style.visibility = visible ? "visible" : "hidden";
        link.current.tabIndex = visible ? 0 : -1;
        state.linkVisible = visible;
      }
      state.visible = visible;
    }
    let target = 0;
    if (active && state.visible && !reduced.matches) {
      const duration = .62;
      if (state.pressed || state.hover || state.overLink || state.focused) {
        hintTime.current = delay + duration;
        target = state.pressed ? -.35 : 1;
      } else if (hintTime.current < delay + duration) {
        hintTime.current += Math.min(delta, .05);
        const phase = MathUtils.clamp((hintTime.current - delay) / duration, 0, 1);
        target = Math.sin(phase * Math.PI * 2) * (1 - phase) * 1.35;
      }
    }
    if (amount.current === target) return;
    const next = reduced.matches || !active ? 0 : MathUtils.damp(amount.current, target, state.pressed ? 32 : 17, delta);
    amount.current = Math.abs(next - target) < .001 ? target : next;
    paper.current.position.y = pivot.y + lift * amount.current;
    paper.current.quaternion.setFromAxisAngle(axis, tilt * amount.current);
  });

  const release = () => { input.current.pressed = false; };
  const events = active ? {
    onPointerOver: event => {
      event.stopPropagation();
      input.current.hover = true;
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      input.current.hover = false;
      document.body.style.cursor = "";
      release();
    },
    onPointerDown: () => { input.current.pressed = true; },
    onPointerUp: release,
    onPointerCancel: release,
    onClick: event => {
      if (event.delta > 5) return;
      event.stopPropagation();
      remember();
      window.location.assign(href);
    },
  } : {};
  return <group {...events}>
    {stationary}
    <group ref={paper} position={pivot}><group position={offset}>{children}</group></group>
    {active && label && <Html center position={center} zIndexRange={[10, 0]}>
      <a ref={link} className={className} href={href} tabIndex={-1} aria-label={label} title={label}
        onFocus={event => { input.current.focused = event.currentTarget.matches(":focus-visible"); }}
        onBlur={() => { input.current.focused = false; }}
        onPointerEnter={() => { input.current.overLink = true; }}
        onPointerLeave={() => { input.current.overLink = false; }}
        onPointerDown={event => {
          event.stopPropagation();
          input.current.pressed = true;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => { event.stopPropagation(); release(); }}
        onPointerCancel={release}
        onClick={event => { event.stopPropagation(); remember(); }} />
    </Html>}
  </group>;
}
