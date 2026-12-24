import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { canvasTexture } from "./canvas";
import { createBoard } from "./board";
import { createBoxer } from "./boxer";
import { pick } from "./hit";
import { createNeon } from "./neon";
import { AUDITS_SHEET } from "./audits";
import { cameraAt, focusOn, SHOTS, type TourId } from "./path";
import { createPitch } from "./pitch";
import { BALL_RADIUS, rallyAt, REACH, TABLE } from "./rally";
import { STAR_COLOR } from "./star";

// The room itself is built by scripts/room/export.mjs: Planner's furniture, Smashit's table and paddle,
// ChutaBol's footballers and pitch.
const ASSETS = "/room/";
const SCREENSHOT = "/work/makineo.jpg";

const VIOLET = 0xa366ff;
const WARM = 0xffb46b;
const LAMP = 9;
const LIME = "#c8ff00";
const PAGE = 0x080808; // .editorial --background

/** Middle of the floor; the furniture is placed in scripts/room/plan.json. */
const CENTRE = { x: 3.1, z: 2.5 };
/** Smashit's table, a touch under full size so there is room to walk around it. */
const TABLE_SCALE = 0.9;
const TABLE_AT = new THREE.Vector3(4.4, 0, 3.2);
/** Makineo's star: metres tall, and where its middle hangs over the desk. */
const NEON_HEIGHT = 0.96;
const NEON_AT = new THREE.Vector3(2.2, 1.86, 0);

/** CuadroScan's board: the middle of it, on the left wall. */
const BOARD_AT = new THREE.Vector3(0, 1.5, 1.2);
/** ChutaBol's pitch, on the low table of the plan. */
const PITCH_AT = new THREE.Vector3(2.62, 0.421, 4.18);
/** Punch's machine, with its back to the wall between the shelf and the lamp. */
const BOXER_AT = new THREE.Vector3(5.02, 0, 0.02);

/** Smashit paints them this colour. */
const TABLE_LINES = 0xe6dfce;

const MAX_PIXEL_RATIO = 1.75;
const BARS = 28;

export interface RoomScene {
  setProgress(progress: number): void;
  /** -1..1 on each axis: the camera leans a little after the cursor. */
  setPointer(x: number, y: number): void;
  /** The project whose object is at that point of the picture (-1..1, y up), or null. */
  pick(x: number, y: number): TourId | null;
  /** Hits Punch's bag; it only answers while the camera is there. */
  punch(): void;
  /** The music playing in the booth, or null: it drives the platters, the cones and the screen. */
  setMusic(analyser: AnalyserNode | null): void;
  setVisible(visible: boolean): void;
  resize(): void;
  dispose(): void;
}

const shotIndex = (id: string) => SHOTS.findIndex((s) => s.id === id);
const MAKINEO = shotIndex("makineo");
const BEATS = shotIndex("makineobeats");
const SMASHIT = shotIndex("smashit");
const SCAN = shotIndex("cuadroscan");
const CHUTABOL = shotIndex("chutabol");
const PUNCH = shotIndex("punch");

/** The hero's record, small: grooves, a violet label and a mark that shows it turning. */
const record = () =>
  canvasTexture(256, 256, (g) => {
    const disc = (r: number, fill: string) => {
      g.fillStyle = fill;
      g.beginPath();
      g.arc(128, 128, r, 0, Math.PI * 2);
      g.fill();
    };
    disc(128, "#0b0b0d");
    g.lineWidth = 1.5;
    for (let r = 56; r < 122; r += 5) {
      g.strokeStyle = r % 2 ? "#1f1f26" : "#2b2b35";
      g.beginPath();
      g.arc(128, 128, r, 0, Math.PI * 2);
      g.stroke();
    }
    disc(46, "#a366ff");
    g.fillStyle = "#080808";
    g.fillRect(122, 88, 12, 26);
    disc(9, "#080808");
    g.fillStyle = "#f0f0f0";
    g.fillRect(124, 8, 8, 22);
  }).texture;

/** Soft round pool: the light the floating room leaves under it. */
const pool = () =>
  canvasTexture(256, 256, (g) => {
    const fade = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    fade.addColorStop(0, "rgba(255,255,255,1)");
    fade.addColorStop(0.45, "rgba(255,255,255,0.42)");
    fade.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, 256, 256);
  }).texture;

/** How lit the sign is while the camera is elsewhere. */
const NEON_IDLE = 0.9;
/** How lit a neon tube is `t` seconds after the switch: it stutters twice and then holds. */
const neon = (t: number) => (t < 0 ? 0 : t < 0.07 ? 1 : t < 0.16 ? 0.1 : t < 0.24 ? 0.85 : t < 0.42 ? 0.2 : 1);

export async function createRoomScene(canvas: HTMLCanvasElement): Promise<RoomScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PAGE);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.2;

  const release = () => {
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      for (const m of [mesh.material].flat() as THREE.MeshStandardMaterial[]) {
        m.map?.dispose();
        m.emissiveMap?.dispose();
        m.dispose();
      }
    });
    environment.dispose();
    renderer.dispose();
  };

  const gltf = new GLTFLoader().setPath(ASSETS);
  const load = (src: string) => new THREE.TextureLoader().loadAsync(src);
  const [room, smashit, chutabol, screenshot, plan, audits, marquee] = await Promise.all([
    gltf.loadAsync("room.gltf"),
    gltf.loadAsync("smashit.gltf"),
    gltf.loadAsync("chutabol.gltf"),
    load(SCREENSHOT),
    load("/work/cuadroscan.jpg"),
    load(AUDITS_SHEET.src),
    load(`${ASSETS}punch.webp`),
  ]).catch((error) => {
    release();
    throw error;
  });

  /** Moving parts, by the "owner:part" name the export gives them. */
  const parts = (name: string) => {
    const found: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>[] = [];
    room.scene.traverse((o) => {
      if (o.userData.name === name) found.push(o as (typeof found)[number]);
    });
    return found;
  };

  room.scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const shadow = o.userData.name === "shadow";
    mesh.receiveShadow = !shadow;
    mesh.castShadow = o.userData.name === "still";
    if (shadow) (mesh.material as THREE.Material).depthWrite = false;
  });
  scene.add(room.scene);

  const glow = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({ map: pool(), color: 0x7a2f8f, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  glow.rotation.x = -Math.PI / 2;
  glow.position.set(CENTRE.x, -0.66, CENTRE.z);
  scene.add(glow);

  // ── Light: a floor lamp, the sign, the screens and whatever the camera is looking at ──
  const fill = new THREE.HemisphereLight(0x5d6fb8, 0x3a2418, 0.75);
  const key = new THREE.DirectionalLight(0xffc58f, 0.45);
  key.position.set(-1.6, 7, 6.5);
  key.target.position.set(CENTRE.x, 0, CENTRE.z);
  const lamp = new THREE.PointLight(WARM, LAMP, 4.8, 1);
  lamp.position.set(5.82, 1.36, 0.5);
  const sign = new THREE.PointLight(STAR_COLOR, 0, 4, 1);
  sign.position.set(NEON_AT.x, NEON_AT.y - 0.1, 0.45);
  const desk = new THREE.PointLight(0xfff0cf, 1.6, 2.2, 1);
  desk.position.set(2.2, 1.08, 0.55);
  const booth = new THREE.PointLight(VIOLET, 2, 3, 1);
  booth.position.set(0.8, 1.5, 2.9);
  const club = new THREE.SpotLight(0xfff1dc, 0, 5, 0.62, 0.6, 1);
  club.position.set(TABLE_AT.x, 3, TABLE_AT.z + 0.1);
  club.target.position.copy(TABLE_AT);
  club.castShadow = true;
  club.shadow.mapSize.set(1024, 1024);
  club.shadow.bias = -0.0006;
  club.shadow.normalBias = 0.01;
  // One light for the three objects that have none of their own: it goes wherever the camera is looking.
  const spot = new THREE.PointLight(0xffffff, 0, 3.2, 1);
  scene.add(fill, key, key.target, lamp, sign, desk, booth, spot, club, club.target);

  // ── Makineo: the sign and the monitor ──
  // Its wall is painted dark: the brand's neon only goes on dark, and a halo needs something to fall on.
  const backdrop = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.43), new THREE.MeshStandardMaterial({ color: 0x1c1626, roughness: 0.95 }));
  backdrop.position.set(CENTRE.x, 0.07 + 2.43 / 2, 0.006);
  backdrop.receiveShadow = true;
  const neonSign = createNeon(NEON_HEIGHT, 2.5 - NEON_AT.y);
  neonSign.group.position.copy(NEON_AT);
  scene.add(backdrop, neonSign.group);
  const [monitor] = parts("screen:panel");
  screenshot.colorSpace = THREE.SRGBColorSpace;
  screenshot.anisotropy = 8;
  // The panel is ultrawide and the screenshot 16:10: show its upper part, where the headline is.
  screenshot.repeat.set(1, 0.63);
  screenshot.offset.set(0, 0.33);
  // Unlit: a lit panel picks up the lamp and the sign over the picture.
  const picture = new THREE.Mesh(monitor.geometry, new THREE.MeshBasicMaterial({ map: screenshot }));
  picture.applyMatrix4(monitor.matrixWorld);
  monitor.visible = false;
  scene.add(picture);

  // ── MakineoBeats: records, cones and a screen that plots what is playing ──
  const recordTexture = record();
  const records = parts("dj:platter").map((platter) => {
    platter.geometry.computeBoundingSphere();
    const disc = new THREE.Mesh(
      new THREE.CircleGeometry(platter.geometry.boundingSphere!.radius * platter.scale.x * 0.84, 48),
      new THREE.MeshStandardMaterial({ map: recordTexture, roughness: 0.42 }),
    );
    const turntable = new THREE.Group();
    turntable.position.copy(platter.position);
    turntable.position.y += 0.009;
    disc.rotation.x = -Math.PI / 2;
    turntable.add(disc);
    scene.add(turntable);
    return turntable;
  });
  const cones = [...parts("speaker-l:cone"), ...parts("speaker-r:cone")].map((cone) => ({ cone, size: cone.scale.clone() }));
  const plot = canvasTexture(512, 288, () => {});
  const [visuals] = parts("visuals:panel");
  visuals.material.map = null;
  visuals.material.roughness = 1;
  visuals.material.emissiveMap = plot.texture;
  visuals.material.emissiveIntensity = 1.5;
  visuals.material.needsUpdate = true;
  let analyser: AnalyserNode | null = null;
  let spectrum = new Uint8Array(0);
  const levels = new Float32Array(BARS);

  /** Reads the music (or an idle murmur) into `levels`; returns how hard the bass is hitting, 0..1. */
  const listen = (time: number) => {
    if (analyser) analyser.getByteFrequencyData(spectrum);
    for (let i = 0; i < BARS; i++) {
      // Bars are spaced like hearing: narrow at the bottom, wide at the top.
      const bin = Math.floor(2 * 1.17 ** i);
      const heard = analyser ? ((spectrum[Math.min(bin, spectrum.length - 1)] ?? 0) / 255) ** 1.6 : 0.1 + 0.07 * Math.sin(time * 1.7 + i * 0.7);
      levels[i] += (heard - levels[i]) * (heard > levels[i] ? 0.6 : 0.18);
    }
    return analyser ? (levels[0] + levels[1] + levels[2]) / 3 : 0;
  };

  const drawPlot = () => {
    const { g, texture } = plot;
    g.fillStyle = "#07060b";
    g.fillRect(0, 0, 512, 288);
    const step = 512 / BARS;
    for (let i = 0; i < BARS; i++) {
      const lit = Math.max(1, Math.round(levels[i] * 16));
      for (let k = 0; k < lit; k++) {
        g.fillStyle = k > 11 ? LIME : `hsl(${265 + k * 3} 100% ${52 + k * 1.6}%)`;
        g.fillRect(i * step + 3, 268 - k * 16, step - 6, 11);
      }
    }
    texture.needsUpdate = true;
  };

  // ── Smashit: table, paddles and a rally that never ends ──
  const pingpong = new THREE.Group();
  pingpong.position.copy(TABLE_AT);
  pingpong.scale.setScalar(TABLE_SCALE);
  scene.add(pingpong);
  const model = (name: string) => smashit.scene.getObjectByName(name)!;
  const table = model("table");
  table.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const see = (mesh.material as THREE.Material).transparent;
    mesh.castShadow = !see;
    mesh.receiveShadow = !see;
    const paint = mesh.material as THREE.MeshStandardMaterial;
    if (see) paint.depthWrite = false;
    if (paint.color.getHex() === TABLE_LINES) {
      // The lines lie on the table: from across the room they need the nudge, and a coat less of white.
      paint.color.multiplyScalar(0.62);
      paint.polygonOffset = true;
      paint.polygonOffsetFactor = paint.polygonOffsetUnits = -2;
    }
  });
  pingpong.add(table);
  const makePaddle = (z: number, facing: number) => {
    const swing = new THREE.Group();
    const paddle = model("paddle").clone();
    paddle.position.set(0, 0, 0);
    // In Smashit the handle runs along +z and the red rubber looks up (+y): stand it up, rubber to the net.
    paddle.rotation.set(Math.PI / 2, 0, 0);
    paddle.scale.setScalar(1.55);
    paddle.traverse((o) => {
      o.castShadow = true;
    });
    const hand = new THREE.Group();
    hand.rotation.set(0, facing, 0);
    hand.add(paddle);
    swing.add(hand);
    swing.position.z = z;
    pingpong.add(swing);
    return swing;
  };
  const near = makePaddle(REACH + 0.05, Math.PI);
  const far = makePaddle(-REACH - 0.05, 0);
  const ball = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS * 1.5, 24, 16),
    new THREE.MeshStandardMaterial({ color: 0xffa22e, emissive: 0xff8a1e, emissiveIntensity: 0.5, roughness: 0.5 }),
  );
  ball.castShadow = true;
  pingpong.add(ball);

  // ── CuadroScan, ChutaBol and Punch ──
  const corners = [
    { index: SCAN, piece: createBoard(plan), at: BOARD_AT, light: { from: [1.7, 0.1, 0.8], color: 0xfff1d6, power: 3 } },
    { index: CHUTABOL, piece: createPitch(chutabol.scene), at: PITCH_AT, light: { from: [0.5, 1.5, 1.2], color: 0xfff6e8, power: 4 } },
    { index: PUNCH, piece: createBoxer({ audits, marquee }), at: BOXER_AT, light: { from: [0.2, 1.3, 1.9], color: 0xffe9b0, power: 1.8 } },
  ] as const;
  for (const { piece, at } of corners) {
    piece.group.position.copy(at);
    scene.add(piece.group);
  }
  /** When the camera got to each corner, so its show starts from the beginning. */
  const arrived: (number | null)[] = corners.map(() => null);

  // ── Camera and output ──
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 60);
  const target = new THREE.Vector3();
  const pointer = new THREE.Raycaster();
  const lean = { x: 0, y: 0, toX: 0, toY: 0 };
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.34, 0.5, 1);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  let width = 1;
  let height = 1;
  let wanted = 0;
  let progress: number | null = null;
  let visible = false;
  let frame = 0;
  let last = 0;
  let clock = 0;
  let spin = 0;
  let signOnAt: number | null = null;

  const placeCamera = () => {
    const { position, target: look, fov, shift } = cameraAt(progress ?? wanted);
    target.set(...look);
    camera.position.set(...position);
    // Lean around the subject, by the same angle whatever the distance.
    const reach = camera.position.distanceTo(target);
    camera.position.x += lean.x * reach * 0.035;
    camera.position.y -= lean.y * reach * 0.025;
    camera.fov = fov;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, Math.round(width * shift), 0, width, height);
    camera.lookAt(target);
  };

  const draw = (dt: number) => {
    clock += dt;
    // The camera eases after the wheel, so a notch is a glide and not a jump.
    progress = progress === null ? wanted : progress + (wanted - progress) * (1 - Math.exp(-dt * 9));
    lean.x += (lean.toX - lean.x) * (1 - Math.exp(-dt * 4));
    lean.y += (lean.toY - lean.y) * (1 - Math.exp(-dt * 4));

    const atSign = focusOn(MAKINEO, progress);
    if (atSign > 0.35) signOnAt ??= clock;
    else if (atSign === 0) signOnAt = null;
    const lit = signOnAt === null ? NEON_IDLE : neon(clock - signOnAt);
    neonSign.light(lit);
    sign.intensity = 1.9 * lit;

    const atBooth = focusOn(BEATS, progress);
    const bass = listen(clock);
    if (atBooth > 0 || analyser) drawPlot();
    spin -= dt * (analyser ? 3.5 : 0.5 + atBooth);
    for (const r of records) r.rotation.y = spin;
    // Never past full size: the cone lies flush with its ring and would cut into it.
    for (const { cone, size } of cones) cone.scale.copy(size).multiplyScalar(0.86 + Math.min(1, bass) * 0.14);
    booth.intensity = 1.6 + atBooth * 1.8 + bass * 3;

    const atTable = focusOn(SMASHIT, progress);
    club.intensity = 4 + atTable * 5;
    const rally = rallyAt(clock);
    ball.position.set(rally.ball.x, rally.ball.y, rally.ball.z);
    const hold = TABLE.height + BALL_RADIUS + 0.2;
    near.position.set(rally.near, hold, REACH + 0.05 - rally.nearHit * 0.09);
    far.position.set(rally.far, hold, -REACH - 0.05 + rally.farHit * 0.09);
    near.rotation.set(-rally.nearHit * 0.28, 0, -rally.near * 0.5);
    far.rotation.set(rally.farHit * 0.28, 0, -rally.far * 0.5);

    spot.intensity = 0;
    corners.forEach(({ index, piece, at, light }, i) => {
      const focus = focusOn(index, progress!);
      if (focus > 0.35) arrived[i] ??= clock;
      else if (focus === 0) arrived[i] = null;
      const since = arrived[i];
      piece.update(clock, since === null ? null : clock - since);
      // The floor lamp stands right beside the machine and would steal the picture.
      if (index === PUNCH) lamp.intensity = LAMP * (1 - 0.6 * focus);
      if (focus > spot.intensity / light.power) {
        spot.position.set(at.x + light.from[0], at.y + light.from[1], at.z + light.from[2]);
        spot.color.set(light.color);
        spot.intensity = light.power * focus;
      }
    });

    placeCamera();
    composer.render(dt);
  };

  const tick = (now: number) => {
    frame = visible ? requestAnimationFrame(tick) : 0;
    draw(Math.min(0.05, (now - last) / 1000));
    last = now;
  };

  const resize = () => {
    const box = canvas.parentElement!.getBoundingClientRect();
    if (!box.width || !box.height) return;
    width = box.width;
    height = box.height;
    const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    composer.setPixelRatio(ratio);
    composer.setSize(width, height);
  };

  resize();
  drawPlot();
  draw(0);

  return {
    setProgress(next) {
      wanted = next;
    },
    setPointer(x, y) {
      lean.toX = x;
      lean.toY = y;
    },
    pick(x, y) {
      const { origin, direction } = pointer.ray;
      pointer.setFromCamera(new THREE.Vector2(x, y), camera);
      return pick([origin.x, origin.y, origin.z], [direction.x, direction.y, direction.z]);
    },
    punch() {
      corners.forEach(({ index, piece }, i) => {
        if (index === PUNCH && arrived[i] !== null) piece.touch?.();
      });
    },
    setMusic(next) {
      analyser = next;
      spectrum = new Uint8Array(next?.frequencyBinCount ?? 0);
    },
    setVisible(next) {
      if (next === visible) return;
      visible = next;
      if (visible && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    resize,
    dispose() {
      visible = false;
      cancelAnimationFrame(frame);
      composer.dispose();
      bloom.dispose();
      release();
    },
  };
}
