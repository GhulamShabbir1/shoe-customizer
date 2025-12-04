import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { camera, renderer } from "./setupScene.js";

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

export default controls;
