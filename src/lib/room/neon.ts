import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { STAR_COLOR, STAR_RATIO, starOutlines, type Point } from "./star";

/** Metres from the wall to the tubes. */
const STANDOFF = 0.05;
const TUBE_RADIUS = 0.0085;
/** The halo's picture reaches this far past the star, as a share of its height. */
const HALO = 0.7;
const HALO_PIXELS = 512;

export interface Neon {
  group: THREE.Group;
  /** 0 dark, 1 lit. */
  light(level: number): void;
}

/** A bent glass tube along each closed outline: a cylinder per side and a ball at every bend. */
function tubes(outlines: readonly (readonly Point[])[]) {
  const up = new THREE.Vector3(0, 1, 0);
  const parts = outlines.flatMap((outline) =>
    outline.flatMap(([x, y], i) => {
      const from = new THREE.Vector3(x, y, 0);
      const to = new THREE.Vector3(...outline[(i + 1) % outline.length], 0);
      const along = to.clone().sub(from);
      const side = new THREE.CylinderGeometry(TUBE_RADIUS, TUBE_RADIUS, along.length(), 12, 1, true)
        .applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, along.clone().normalize()))
        .translate((from.x + to.x) / 2, (from.y + to.y) / 2, 0);
      return [side, new THREE.SphereGeometry(TUBE_RADIUS, 12, 8).translate(x, y, 0)];
    }),
  );
  const merged = mergeGeometries(parts);
  parts.forEach((g) => g.dispose());
  return merged;
}

/** What the tubes throw on the wall behind them: the same shape, out of focus. */
function haloTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((HALO_PIXELS * (STAR_RATIO + HALO * 2)) / (1 + HALO * 2));
  canvas.height = HALO_PIXELS;
  const unit = HALO_PIXELS / (1 + HALO * 2);
  const g = canvas.getContext("2d")!;
  g.fillRect(0, 0, canvas.width, canvas.height);
  // Drawn off the canvas so only its blurred shadow lands on it (Safari has no canvas filters).
  const away = canvas.width * 2;
  const path = new Path2D();
  for (const outline of starOutlines(unit)) {
    outline.forEach(([x, y], i) => path[i ? "lineTo" : "moveTo"](canvas.width / 2 + x - away, canvas.height / 2 - y));
    path.closePath();
  }
  g.shadowColor = "#fff";
  g.shadowOffsetX = away;
  g.globalCompositeOperation = "lighter";
  for (const [blur, alpha] of [[0.08, 0.5], [0.3, 0.4], [0.8, 0.35]] as const) {
    g.shadowBlur = blur * unit;
    g.globalAlpha = alpha;
    g.fill(path);
  }
  return new THREE.CanvasTexture(canvas);
}

/**
 * Makineo's star as a neon sign, `height` metres tall, centred on its group and facing +z from a wall at z = 0.
 * The wall ends `headroom` above the centre, and the halo with it.
 */
export function createNeon(height: number, headroom: number): Neon {
  const outlines = starOutlines(height);

  const glass = new THREE.MeshStandardMaterial({ color: 0x20260a, emissive: STAR_COLOR, roughness: 0.3 });
  const tube = new THREE.Mesh(tubes(outlines), glass);
  tube.position.z = STANDOFF;

  // A dim sheet inside the tubes: from across the room the star still reads solid.
  const sheet = new THREE.MeshStandardMaterial({ color: 0x0d1003, emissive: STAR_COLOR, roughness: 0.6 });
  const shapes = outlines.map((outline) => new THREE.Shape(outline.map(([x, y]) => new THREE.Vector2(x, y))));
  const face = new THREE.Mesh(new THREE.ShapeGeometry(shapes), sheet);
  face.position.z = STANDOFF - 0.006;

  const spill = new THREE.MeshBasicMaterial({ map: haloTexture(), color: STAR_COLOR, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  const reach = (0.5 + HALO) * height;
  const plane = new THREE.PlaneGeometry((STAR_RATIO + HALO * 2) * height, reach * 2);
  if (headroom < reach) {
    for (const corner of [0, 1]) { // the two at the top
      plane.attributes.position.setY(corner, headroom);
      plane.attributes.uv.setY(corner, (headroom + reach) / (reach * 2));
    }
  }
  const halo = new THREE.Mesh(plane, spill);
  halo.position.z = 0.012;

  const group = new THREE.Group();
  group.add(halo, face, tube);
  return {
    group,
    light(level) {
      glass.emissiveIntensity = 0.03 + level * 2.4;
      sheet.emissiveIntensity = level * 0.2;
      spill.opacity = level * 0.4;
    },
  };
}
