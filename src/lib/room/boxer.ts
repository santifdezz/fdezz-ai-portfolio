import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AUDITS_SHEET, punchFrom, roundAt, type Round } from "./audits";
import { canvasTexture } from "./canvas";
import type { Corner } from "./corner";

const YELLOW = 0xffd400;
const BLACK = 0x0d0d0c;

const W = 0.76;
const SCREEN = { w: 0.6, h: 0.4, y: 1.5, z: 0.3 };
const PIXELS = { w: 640, h: 427 };
/** Where the bag hangs from. */
const HOOK = { y: 1.24, z: 0.6 };

/** Segments of a seven-segment digit: a b c d e f g. */
const DIGITS = ["1111110", "0110000", "1101101", "1111001", "0110011", "1011011", "1011111", "1110000", "1111111", "1111011"];

function digit(g: CanvasRenderingContext2D, n: number, x: number, y: number, w: number, h: number) {
  const t = w * 0.2;
  const m = h / 2;
  const at: [number, number, number, number][] = [
    [x + t, y, w - 2 * t, t],
    [x + w - t, y + t, t, m - 1.5 * t],
    [x + w - t, y + m + t / 2, t, m - 1.5 * t],
    [x + t, y + h - t, w - 2 * t, t],
    [x, y + m + t / 2, t, m - 1.5 * t],
    [x, y + t, t, m - 1.5 * t],
    [x + t, y + m - t / 2, w - 2 * t, t],
  ];
  at.forEach(([sx, sy, sw, sh], i) => {
    g.fillStyle = DIGITS[n][i] === "1" ? "#ffd400" : "#1e1c12";
    g.fillRect(sx, sy, sw, sh);
  });
}

/** A boxing machine for websites, standing on the floor with its back to a wall at z = 0. */
export function createBoxer({ audits, marquee }: { audits: THREE.Texture; marquee: THREE.Texture }): Corner {
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, parent: THREE.Object3D = group) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const body = new THREE.MeshStandardMaterial({ color: 0x1b1b1a, roughness: 0.5 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xc79a00, roughness: 0.6 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xa8a8b0, roughness: 0.3, metalness: 0.8 });

  // Cabinet: a plinth to stand at, a back, and the marquee over it.
  add(new RoundedBoxGeometry(W, 0.5, 0.72, 3, 0.02), body, 0, 0.25, 0.36);
  add(new RoundedBoxGeometry(W, 2.0, 0.28, 3, 0.02), body, 0, 1.0, 0.14);
  add(new RoundedBoxGeometry(W + 0.06, 0.32, 0.5, 3, 0.02), body, 0, 2.02, 0.25);
  for (const side of [-1, 1]) add(new THREE.BoxGeometry(0.022, 1.36, 0.022), trim, side * (W / 2 - 0.014), 1.18, 0.284);
  const hazard = canvasTexture(512, 64, (g) => {
    g.fillStyle = "#ffd400";
    g.fillRect(0, 0, 512, 64);
    g.fillStyle = "#0d0d0c";
    for (let x = -64; x < 512; x += 64) {
      g.beginPath();
      g.moveTo(x, 64);
      g.lineTo(x + 32, 64);
      g.lineTo(x + 96, 0);
      g.lineTo(x + 64, 0);
      g.fill();
    }
  }).texture;
  add(new THREE.PlaneGeometry(W - 0.06, 0.09), new THREE.MeshStandardMaterial({ map: hazard, roughness: 0.6 }), 0, 0.4, 0.7215);

  marquee.colorSpace = THREE.SRGBColorSpace;
  marquee.anisotropy = 8;
  add(new THREE.PlaneGeometry(W, W * (320 / 1024)), new THREE.MeshBasicMaterial({ map: marquee, color: new THREE.Color(0.95, 0.95, 0.95) }), 0, 2.02, 0.502);

  // The display is redrawn only when what it says changes.
  const sheet = audits.image as CanvasImageSource;
  const scaleX = (audits.image as HTMLImageElement).width / AUDITS_SHEET.width;
  const display = canvasTexture(PIXELS.w, PIXELS.h, () => {});
  const drawRound = ({ audit, mark }: Round) => {
    const { g, texture } = display;
    const { w, h } = PIXELS;
    g.fillStyle = "#0d0d0c";
    g.fillRect(0, 0, w, h);
    const [x, y, cw, ch] = audit.crop.map((v) => v * scaleX);
    const thumb = { w: 372, h: (372 * ch) / cw };
    g.fillStyle = "#fff";
    g.fillRect(24, 26, thumb.w + 8, thumb.h + 8);
    g.imageSmoothingQuality = "high";
    g.drawImage(sheet, x, y, cw, ch, 28, 30, thumb.w, thumb.h);
    g.fillStyle = "#fff";
    g.textAlign = "left";
    g.font = "600 34px ui-monospace, monospace";
    g.fillText(audit.host, 26, 282);
    const [tens, units] = [Math.floor((mark ?? 0) / 10), (mark ?? 0) % 10];
    digit(g, tens, 436, 34, 78, 150);
    digit(g, units, 530, 34, 78, 150);
    g.fillStyle = "#8a8778";
    g.font = "600 30px ui-monospace, monospace";
    g.textAlign = "right";
    g.fillText("/100", 610, 226);
    // The power meter under it fills with the mark.
    for (let i = 0; i < 20; i++) {
      g.fillStyle = i < Math.round((mark ?? 0) / 5) ? "#ffd400" : "#26241a";
      g.fillRect(26 + i * 29.5, 326, 23, 66);
    }
    texture.needsUpdate = true;
  };
  let shown = "";
  const show = (round: Round) => {
    const key = `${round.audit.host}:${round.mark}`;
    if (key === shown) return;
    shown = key;
    drawRound(round);
  };
  add(new RoundedBoxGeometry(SCREEN.w + 0.05, SCREEN.h + 0.05, 0.04, 2, 0.01), new THREE.MeshStandardMaterial({ color: BLACK, roughness: 0.4 }), 0, SCREEN.y, SCREEN.z - 0.012);
  add(new THREE.PlaneGeometry(SCREEN.w, SCREEN.h), new THREE.MeshBasicMaterial({ map: display.texture }), 0, SCREEN.y, SCREEN.z + 0.009);

  // The bag, on its arm.
  add(new THREE.BoxGeometry(0.09, 0.05, HOOK.z - 0.26), body, 0, HOOK.y + 0.03, 0.27 + (HOOK.z - 0.26) / 2);
  const bag = new THREE.Group();
  bag.position.set(0, HOOK.y, HOOK.z);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 12), steel, 0, -0.05, 0, bag);
  add(new THREE.SphereGeometry(0.035, 16, 12), steel, 0, 0, 0, bag);
  const profile = [[0.001, -0.42], [0.075, -0.405], [0.122, -0.35], [0.13, -0.28], [0.108, -0.2], [0.066, -0.13], [0.04, -0.1], [0.001, -0.095]] as const;
  const leather = new THREE.MeshStandardMaterial({ color: 0x9c0f08, roughness: 0.42 });
  const curve = new THREE.SplineCurve(profile.map(([x, y]) => new THREE.Vector2(x, y)));
  add(new THREE.LatheGeometry(curve.getPoints(28), 36), leather, 0, 0, 0, bag);
  add(new THREE.TorusGeometry(0.128, 0.005, 8, 40).rotateX(Math.PI / 2), trim, 0, -0.29, 0, bag);
  group.add(bag);

  // A ring of bulbs round the marquee: they chase while the mark counts up.
  const bulbs = Array.from({ length: 9 }, (_, i) => {
    const light = new THREE.MeshStandardMaterial({ color: 0x3a3213, emissive: YELLOW, roughness: 0.4 });
    add(new THREE.SphereGeometry(0.014, 12, 8), light, (i / 8 - 0.5) * (W - 0.06), 1.8, 0.3);
    return light;
  });

  // The show's own time: it runs ahead of the visit's by what the visitor's punches have skipped.
  let time = 0;
  let ahead = 0;

  return {
    group,
    touch() {
      ahead += punchFrom(time) - time;
    },
    update(clock, since) {
      if (since === null) ahead = 0;
      // Left alone it keeps showing the first site, already marked.
      time = since === null ? 4 : since + ahead;
      const round = roundAt(time);
      show(round);
      bag.rotation.x = since === null ? 0 : round.swing;
      const counting = round.counted > 0 && round.counted < 1;
      bulbs.forEach((bulb, i) => {
        const on = counting ? Math.floor(clock * 14 + i) % 3 === 0 : true;
        bulb.emissiveIntensity = on ? 1.1 : 0.08;
      });
    },
  };
}
