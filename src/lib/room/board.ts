import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { canvasTexture } from "./canvas";
import type { Corner } from "./corner";
import { BREAKERS, isRead, RAIL, scanAt, type Breaker } from "./scan";

// CuadroScan's palette.
const PAPER = 0xf6f3e6;
const INK = "#1b1a17";
const HAZARD = 0xf2c200;
const FAILS = 0xff1a0a;
const PASSES = 0x12c95a;

// Twice life size, or nobody would read it from the middle of the room.
const MODULE = 0.056;
const TALL = 0.15;
const RAIL_Y = [0.118, -0.118] as const;
const CASE = { w: MODULE * RAIL + 0.1, h: 0.58, d: 0.07 };
const FRONT = CASE.d + 0.001;

/** The part of the project's screenshot with the single-line diagram, in pixels. */
const DIAGRAM = { x: 240, y: 294, w: 1021, h: 537, sheetW: 1500 };

/** The face of a breaker: its name and rating, and the slot of the lever. */
const face = ({ label, rating, modules }: Breaker) =>
  canvasTexture(128 * modules, 344, (g) => {
    const w = 128 * modules;
    g.fillStyle = "#f4f2ea";
    g.fillRect(0, 0, w, 344);
    g.fillStyle = "#dcd8cc";
    g.fillRect(0, 92, w, 4);
    g.fillRect(0, 262, w, 4);
    g.fillStyle = INK;
    g.textAlign = "center";
    g.font = "700 44px ui-monospace, monospace";
    g.fillText(rating, w / 2, 62);
    g.font = "600 30px ui-monospace, monospace";
    g.fillText(label, w / 2, 312);
    g.fillStyle = "#c9c4b6";
    g.fillRect(w / 2 - 30, 124, 60, 108);
  }).texture;

/** The board on the left wall and the review pinned under it, facing +x from a wall at x = 0. `plan` is the project's screenshot. */
export function createBoard(plan: THREE.Texture): Corner {
  const group = new THREE.Group();
  group.rotation.y = Math.PI / 2; // built facing +z
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };

  const plastic = new THREE.MeshStandardMaterial({ color: 0xc9c6bb, roughness: 0.9 });
  const well = new THREE.MeshStandardMaterial({ color: 0x35323a, roughness: 0.9 });
  const steel = new THREE.MeshStandardMaterial({ color: 0x9a9aa4, roughness: 0.6, metalness: 0.3 });
  const board = new THREE.Group();
  board.position.y = 0.24;
  group.add(board);
  add(new RoundedBoxGeometry(CASE.w, CASE.h, CASE.d, 3, 0.016), plastic, 0, 0, CASE.d / 2, board);
  add(new THREE.BoxGeometry(0.05, 0.48, 0.03), plastic, 0, CASE.h / 2 + 0.23, 0.015, board); // the trunking up to the ceiling
  for (const y of RAIL_Y) {
    add(new THREE.PlaneGeometry(MODULE * RAIL + 0.024, TALL + 0.04), well, 0, y, FRONT, board);
    add(new THREE.BoxGeometry(MODULE * RAIL + 0.02, 0.022, 0.006), steel, 0, y, FRONT + 0.003, board);
  }

  const levers = new THREE.MeshStandardMaterial({ color: 0x2b4a86, roughness: 0.45 });
  const lights = BREAKERS.map((breaker) => {
    const w = breaker.modules * MODULE - 0.004;
    const x = (breaker.at + breaker.modules / 2 - RAIL / 2) * MODULE;
    const y = RAIL_Y[breaker.row];
    add(new RoundedBoxGeometry(w, TALL, 0.03, 2, 0.004), plastic, x, y, FRONT + 0.015, board);
    add(new THREE.PlaneGeometry(w - 0.004, TALL - 0.004), new THREE.MeshStandardMaterial({ map: face(breaker), color: 0xd0d0d0, roughness: 1 }), x, y, FRONT + 0.0306, board);
    add(new RoundedBoxGeometry(0.022, 0.03, 0.022, 2, 0.004), levers, x, y + 0.008, FRONT + 0.04, board);
    const light = new THREE.MeshStandardMaterial({ color: 0x23211f, emissive: breaker.residual ? PASSES : FAILS, emissiveIntensity: 0, roughness: 0.4 });
    if (breaker.residual !== null) add(new THREE.BoxGeometry(w - 0.012, 0.009, 0.006), light, x, y - TALL / 2 - 0.0105, FRONT + 0.004, board);
    return { breaker, light };
  });

  const bar = new THREE.Group();
  add(new THREE.BoxGeometry(0.005, CASE.h - 0.02, 0.004), new THREE.MeshBasicMaterial({ color: new THREE.Color(HAZARD).multiplyScalar(2.4) }), 0, 0, FRONT + 0.07, bar);
  const wake = canvasTexture(64, 4, (g) => {
    const fade = g.createLinearGradient(0, 0, 64, 0);
    fade.addColorStop(0, "rgba(255,255,255,0)");
    fade.addColorStop(1, "rgba(255,255,255,1)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 64, 4);
  }).texture;
  add(
    new THREE.PlaneGeometry(0.13, CASE.h - 0.02),
    new THREE.MeshBasicMaterial({ map: wake, color: HAZARD, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }),
    -0.065, 0, FRONT + 0.069, bar,
  );
  board.add(bar);

  // The review: the single-line diagram out of the project's own screenshot, on paper.
  const { x, y, w, h, sheetW } = DIAGRAM;
  const picture = plan.image as HTMLImageElement;
  const print = canvasTexture(w, h, (g) => {
    const k = picture.width / sheetW;
    // Overprinted a pixel apart, keeping the darkest: hairlines thick enough to survive the distance.
    g.globalCompositeOperation = "darken";
    g.fillStyle = "#fff";
    g.fillRect(0, 0, w, h);
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g.drawImage(picture, x * k, y * k, w * k, h * k, dx, dy, w, h);
  }).texture;
  print.anisotropy = 8;
  plan.dispose();
  const sheetWidth = 0.74;
  const sheetHeight = (sheetWidth * h) / w;
  const sheet = new THREE.Group();
  sheet.position.set(0.02, -0.3, 0.008);
  sheet.rotation.z = -0.02;
  add(new THREE.PlaneGeometry(sheetWidth + 0.03, sheetHeight + 0.03), new THREE.MeshStandardMaterial({ color: PAPER, roughness: 0.95 }), 0, 0, 0, sheet);
  add(new THREE.PlaneGeometry(sheetWidth, sheetHeight), new THREE.MeshStandardMaterial({ map: print, roughness: 0.95 }), 0, 0, 0.001, sheet);
  const tape = new THREE.MeshStandardMaterial({ color: HAZARD, roughness: 0.8 });
  for (const side of [-1, 1]) {
    const strip = add(new THREE.PlaneGeometry(0.09, 0.028), tape, side * (sheetWidth / 2), sheetHeight / 2 + 0.005, 0.002, sheet);
    strip.rotation.z = side * -0.7;
  }
  group.add(sheet);

  return {
    group,
    update(_, since) {
      const { bar: at, sweeping } = since === null ? { bar: 1, sweeping: false } : scanAt(since);
      bar.visible = sweeping;
      bar.position.x = (at - 0.5) * MODULE * RAIL;
      for (const { breaker, light } of lights) light.emissiveIntensity = isRead(breaker, at) ? 1.1 : 0;
    },
  };
}
