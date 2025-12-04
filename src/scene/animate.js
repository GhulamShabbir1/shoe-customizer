import { renderer, scene, camera } from "./setupScene.js";
import controls from "./controls.js";

export function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
