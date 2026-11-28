import assert from "node:assert/strict";
import { bindSceneZoom } from "../../src/scene/camera/scene-zoom.js";
import { useCameraStore } from "../../src/stores/camera.js";

const surface = new EventTarget();
const unbind = bindSceneZoom(surface);
const zoom = () => useCameraStore.getState().zoom;
const dispatch = (type, fields) => {
  const event = Object.assign(new Event(type, { cancelable: true }), fields);
  surface.dispatchEvent(event);
  return event.defaultPrevented;
};
const touch = (type, ...positions) => dispatch(type, {
  touches: positions.map((clientX) => ({ clientX, clientY: 0 })),
});
const wheel = (deltaY, ctrlKey) => dispatch("wheel", { deltaY, ctrlKey, deltaMode: 0 });

assert.equal(wheel(-100, false), false);
assert.equal(zoom(), 1);
assert.equal(wheel(-100, true), true);
assert.equal(zoom(), Math.exp(0.5));
wheel(-1000, true);
assert.equal(zoom(), 3);
wheel(1000, true);
assert.equal(zoom(), 1);

assert.equal(touch("touchstart", 0), false);
assert.equal(touch("touchstart", 0, 100), true);
assert.equal(touch("touchmove", 0, 200), true);
assert.equal(zoom(), 2);
assert.equal(touch("touchend", 0), true);
assert.equal(touch("touchmove", 30), true);
assert.equal(touch("touchend"), true);
assert.equal(touch("touchstart", 0), false);
assert.equal(touch("touchend"), false);

assert.equal(dispatch("gesturestart"), true);
assert.equal(dispatch("gesturechange", { scale: 0.75 }), true);
assert.equal(zoom(), 1.5);
dispatch("gestureend");
unbind();
assert.equal(wheel(-100, true), false);
assert.equal(zoom(), 1.5);
