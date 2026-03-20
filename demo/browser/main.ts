import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshPhongMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  SphereGeometry,
  TorusKnotGeometry,
} from "three";
import { RenderPipeline, WebGPURenderer } from "three/webgpu";
import { pass } from "three/tsl";

import { AcerolaAsciiNode } from "../../src/AcerolaAsciiNode.ts";
import { DEFAULT_ASCII_DEMO_EFFECT } from "../../src/demoPresets.ts";
import { loadAsciiLutTextures } from "../../src/loadAsciiLuts.ts";
import { createAsciiControlPanel } from "./controlPanel.ts";

const app = document.querySelector<HTMLDivElement>("#app");
if (!app) {
  throw new Error("Missing #app container");
}

const status = document.querySelector<HTMLParagraphElement>("#status");
const controls = document.querySelector<HTMLElement>("#controls");
const params = new URLSearchParams(window.location.search);
const mode = params.get("mode") ?? "ascii";
const setStatus = (message: string) => {
  if (status) {
    status.textContent = `Status: ${message}`;
  }
};

const renderer = new WebGPURenderer({
  antialias: true,
  alpha: false,
});

setStatus("initializing renderer");
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMappingExposure = 1.05;
await renderer.init();

app.append(renderer.domElement);

const scene = new Scene();
scene.background = new Color("#081118");

const camera = new PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 40);
camera.position.set(0, 1.4, 7);

const ambientLight = new AmbientLight(new Color("#71828a"), 1.5);
scene.add(ambientLight);

const keyLight = new DirectionalLight(new Color("#fff1c4"), 2.6);
keyLight.position.set(5, 6, 3);
scene.add(keyLight);

const fillLight = new DirectionalLight(new Color("#7fc0ff"), 1.1);
fillLight.position.set(-4, 2, 5);
scene.add(fillLight);

const rimLight = new DirectionalLight(new Color("#ff4fd8"), 0.85);
rimLight.position.set(-3, 4, -2);
scene.add(rimLight);

const stage = new Group();
scene.add(stage);

const torus = new Mesh(
  new TorusKnotGeometry(1.25, 0.45, 256, 36),
  new MeshPhongMaterial({
    color: new Color("#9cff3a"),
    emissive: new Color("#163a05"),
    shininess: 60,
    specular: new Color("#ffffff"),
  }),
);
torus.position.set(-1.35, 1.3, 0.2);
stage.add(torus);

const sphere = new Mesh(
  new SphereGeometry(0.9, 64, 64),
  new MeshPhongMaterial({
    color: new Color("#1ee7d2"),
    emissive: new Color("#052f2a"),
    shininess: 100,
    specular: new Color("#d7f6ff"),
  }),
);
sphere.position.set(1.9, 0.7, -0.6);
stage.add(sphere);

const block = new Mesh(
  new BoxGeometry(1.2, 1.2, 1.2),
  new MeshPhongMaterial({
    color: new Color("#ff4fd8"),
    emissive: new Color("#3a042e"),
    shininess: 48,
  }),
);
block.position.set(0.4, 2.55, -1.9);
block.rotation.set(0.5, 0.4, 0.2);
stage.add(block);

const floor = new Mesh(
  new PlaneGeometry(18, 18, 1, 1),
  new MeshPhongMaterial({
    color: new Color("#12212a"),
    specular: new Color("#0f4039"),
    shininess: 14,
  }),
);
floor.rotation.x = -Math.PI / 2;
floor.position.y = -0.45;
scene.add(floor);

const scenePass = pass(scene, camera);

const luts = await loadAsciiLutTextures(
  new URL("../../assets/edgesASCII.png", import.meta.url),
  new URL("../../assets/fillASCII.png", import.meta.url),
);

const asciiNode = new AcerolaAsciiNode(
  scenePass.getTextureNode(),
  scenePass.getTextureNode("depth"),
  camera,
  luts,
  DEFAULT_ASCII_DEMO_EFFECT,
);

if (controls) {
  createAsciiControlPanel(controls, asciiNode, DEFAULT_ASCII_DEMO_EFFECT);
}

const renderPipeline = new RenderPipeline(renderer, mode === "scene" ? scenePass : asciiNode);
renderPipeline.render();
setStatus(`first frame rendered (${mode})`);

let lastTime = performance.now();

function resize(): void {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("resize", resize);

function frame(now: number): void {
  const delta = (now - lastTime) / 1000;
  lastTime = now;

  stage.rotation.y += delta * 0.22;
  torus.rotation.x += delta * 0.28;
  torus.rotation.y += delta * 0.44;
  sphere.position.y = 0.7 + Math.sin(now * 0.0011) * 0.26;
  sphere.rotation.y += delta * 0.55;
  block.rotation.x += delta * 0.35;
  block.rotation.z += delta * 0.25;

  renderPipeline.render();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
