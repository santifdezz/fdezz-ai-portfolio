// Builds public/room/: the room of the project tour, made with the real projects.
//   - the furniture comes from Planner's own 3D engine (plan.json is a Planner plan)
//   - the table and the paddle come from Smashit's own builders
//   - the two footballers, their pitch and the ball come from ChutaBol's
//   - Punch's marquee is set in its own typeface
// The repos are only read: each one is served by its own Vite, in memory, for the length of this script.
//
//   PLANNER=../room-planner SMASHIT=../smashit CHUTABOL=../CHUTABOL PUNCH=../PUNCH node scripts/room/export.mjs
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../../public/room");
const PLANNER = resolve(process.env.PLANNER ?? join(homedir(), "repos/Side-projects/room-planner"));
const SMASHIT = resolve(process.env.SMASHIT ?? join(homedir(), "repos/smashit"));
const CHUTABOL = resolve(process.env.CHUTABOL ?? join(homedir(), "repos/Side-projects/CHUTABOL"));
const PUNCH = resolve(process.env.PUNCH ?? join(homedir(), "repos/Side-projects/PUNCH"));
const from = (repo, path) => import(pathToFileURL(join(repo, "node_modules", path)).href);

const cache = await mkdtemp(join(tmpdir(), "room-export-"));
const { chromium } = await from(PLANNER, "playwright/index.mjs");

/** Serves a repo's source, read-only: its Vite cache goes to a temporary folder. */
async function serve(repo, name, include) {
  const { createServer } = await from(repo, "vite/dist/node/index.js");
  const server = await createServer({
    root: repo,
    configFile: false,
    cacheDir: join(cache, name),
    logLevel: "warn",
    server: { port: 0, host: "127.0.0.1", hmr: false, watch: null },
    optimizeDeps: { include, entries: [] },
  });
  await server.listen();
  return { server, url: `http://127.0.0.1:${server.httpServer.address().port}` };
}

/** Runs in the page: glTF JSON with its images as WebP, so the site can serve them as plain files. */
const toGltf = `async (root, GLTFExporter) => {
  const gltf = await new GLTFExporter().parseAsync(root, { binary: false, onlyVisible: true });
  for (const image of gltf.images ?? []) {
    const bitmap = await createImageBitmap(await (await fetch(image.uri)).blob());
    const c = document.createElement('canvas');
    c.width = bitmap.width; c.height = bitmap.height;
    c.getContext('2d').drawImage(bitmap, 0, 0);
    image.uri = c.toDataURL('image/webp', 0.86);
    image.mimeType = 'image/webp';
  }
  return gltf;
}`;

async function room({ plan, toGltfSource }) {
  const [{ THEMES }, { Store }, { anyToPlan }, { View3D }, tools] = await Promise.all([
    import("/src/themes.ts"),
    import("/src/state.ts"),
    import("/src/migrate.ts"),
    import("/src/render3d.ts"),
    import("/@id/three/examples/jsm/utils/BufferGeometryUtils.js"),
  ]);
  const { GLTFExporter } = await import("/@id/three/examples/jsm/exporters/GLTFExporter.js");
  const T = await import("/@id/three");
  // Planner's night, in the portfolio's violet: the LEDs take the accent.
  Object.assign(THEMES.gaming, {
    wall: "#4a4058", trim: "#4b4152", cut: "#6d6080", base: "#4c4258", floor: "#51392c",
    led: { color: "#b98aff", intensity: 1.6 },
    accent: "#a366ff",
  });
  const host = document.createElement("div");
  host.style.cssText = "width:640px;height:480px";
  document.body.append(host);
  const st = new Store(anyToPlan(plan));
  st.labels3d = false;
  st.view = "3d";
  const v = new View3D(st, host);
  v.show();
  // Some furniture is a GLB that loads on its own; wait until the scene stops growing.
  const count = () => { let n = 0; v.items.traverse(() => n++); return n; };
  for (let last = -1, same = 0; same < 4; ) {
    await new Promise((r) => setTimeout(r, 250));
    const now = count();
    same = now === last ? same + 1 : 0;
    last = now;
  }
  v.camera.position.set(1000, 600, 1000);
  v.updateWalls();
  // Planner paints what collides in red: a plan that does not fit must not ship.
  const clashes = [...st.conflicts().keys()];
  if (clashes.length) throw new Error(`plan.json: these pieces collide: ${clashes.join(", ")}`);

  // The two walls between the camera and the room stay out.
  for (const g of [v.room, v.items]) g.traverse((o) => { if (!o.visible) o.userData.keep = false; });
  for (const [id, e] of v.entries) {
    e.grp.name = id;
    e.grp.traverse((o) => {
      if (!o.isMesh) return;
      const { type, parameters: p } = o.geometry;
      const m = o.material;
      // Contact shadows are flagged as "not for export"; here they are half the look.
      if (o.userData.aux && m.isMeshBasicMaterial && m.color.getHex() === 0) { o.userData.aux = false; o.name = "shadow"; }
      // The accent is for the LEDs; the lamp keeps its bulb warm.
      if (id === "lamp" && m.emissive?.getHex()) m.emissive.set("#ffb25a");
      if (id === "dj" && type === "CylinderGeometry" && p.radiusTop > 8) o.name = "live-platter";
      if (id === "dj" && type === "RingGeometry") o.name = "live-ring";
      if (id.startsWith("speaker") && type === "CircleGeometry") o.name = "live-cone";
      if ((id === "screen" || id === "visuals") && type === "PlaneGeometry" && m.emissiveMap) o.name = "live-panel";
      if (id.startsWith("poster") && m.map) o.name = "live-art";
    });
  }
  const source = v.exportRoot();

  // Everything that never moves is baked into one mesh per kind of surface, with its colour in the vertices.
  const root = new T.Group();
  root.name = "room";
  const still = new Map();
  source.updateMatrixWorld(true);
  source.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    if (o.name.startsWith("live-")) {
      let owner = o.parent;
      while (owner && !v.entries.has(owner.name)) owner = owner.parent;
      const copy = new T.Mesh(o.geometry, m);
      o.matrixWorld.decompose(copy.position, copy.quaternion, copy.scale);
      copy.name = `${owner?.name}:${o.name.slice(5)}`;
      root.add(copy);
      return;
    }
    const glows = m.emissive && m.emissive.getHex() !== 0;
    const plain = !m.map && !glows && !m.transparent && m.isMeshStandardMaterial;
    const key = plain ? `plain:${Math.round(m.roughness * 4)}:${Math.round(m.metalness * 3)}` : `own:${m.map?.uuid}:${m.color.getHex()}:${m.emissive?.getHex()}:${m.emissiveIntensity}:${m.opacity}`;
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const name of Object.keys(g.attributes)) if (!["position", "normal", ...(m.map ? ["uv"] : [])].includes(name)) g.deleteAttribute(name);
    g.clearGroups();
    g.applyMatrix4(o.matrixWorld);
    if (plain) {
      const n = g.attributes.position.count;
      const rgb = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) m.color.toArray(rgb, i * 3);
      g.setAttribute("color", new T.BufferAttribute(rgb, 3));
    }
    const slot = still.get(key) ?? { material: m, plain, parts: [], name: o.name };
    slot.parts.push(g);
    still.set(key, slot);
  });
  for (const { material, plain, parts, name } of still.values()) {
    const m = plain ? new T.MeshStandardMaterial({ vertexColors: true, roughness: material.roughness, metalness: material.metalness }) : material;
    const mesh = new T.Mesh(tools.mergeVertices(tools.mergeGeometries(parts), 1e-4), m);
    mesh.name = name === "shadow" ? "shadow" : "still";
    root.add(mesh);
  }
  return await (0, eval)(toGltfSource)(root, GLTFExporter);
}

async function smashit({ toGltfSource }) {
  const T = await import("/@id/three");
  const { GLTFExporter } = await import("/@id/three/examples/jsm/exporters/GLTFExporter.js");
  const { mergeVertices } = await import("/@id/three/examples/jsm/utils/BufferGeometryUtils.js");
  const [{ buildTable }, { buildPaddle }] = await Promise.all([import("/src/render/table.ts"), import("/src/render/paddle.ts")]);
  const root = new T.Group();
  // Smashit is cel-shaded with ink outlines; in the room the same shapes take the room's light.
  const adopt = (g, name) => {
    g.name = name;
    const ink = [];
    g.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.ink) { ink.push(o); return; }
      const { color, map, transparent, side } = o.material;
      o.geometry = mergeVertices(o.geometry, 1e-5);
      o.material = new T.MeshStandardMaterial({ color, map, transparent, side, roughness: 0.62, depthWrite: !transparent });
    });
    ink.forEach((o) => o.removeFromParent());
    root.add(g);
  };
  adopt(buildTable(), "table");
  adopt(buildPaddle(0), "paddle");
  return await (0, eval)(toGltfSource)(root, GLTFExporter);
}

/** Two footballers standing still (their heads apart, to nod), a tabletop pitch with its goals, and the ball. */
async function chutabol({ toGltfSource }) {
  const T = await import("/@id/three");
  const { GLTFExporter } = await import("/@id/three/examples/jsm/exporters/GLTFExporter.js");
  const { mergeGeometries, mergeVertices } = await import("/@id/three/examples/jsm/utils/BufferGeometryUtils.js");
  const [{ TEAMS }, { PLAYERS }, { resolveAppearance }, { playerLooks }, parts, { JOINTS_OF }, { createRig }, textures, { goalGeometry }, { PITCHES }, { PHYSICS }] = await Promise.all([
    import("/src/data/teams.ts"), import("/src/data/players.ts"), import("/src/data/appearance.ts"), import("/src/render/actors/playerLook.ts"),
    import("/src/render/actors/parts.ts"), import("/src/render/actors/playerMeshes.ts"), import("/src/render/actors/rig.ts"), import("/src/render/textures.ts"),
    import("/src/render/scene/goalGeometry.ts"), import("/src/config/match.ts"), import("/src/config/physics.ts"),
  ]);
  const root = new T.Group();
  const paint = (options) => new T.MeshStandardMaterial({ roughness: 0.6, ...options });

  // A mohawk against an afro, from two different clubs.
  const wearing = (hair, not) => PLAYERS.find((p) => p.teamId !== not && p.positions[0] !== "GK" && resolveAppearance(p.id, p.appearance).hairStyle === hair);
  const mohawk = wearing("mohawk");
  const cast = [mohawk, wearing("afro", mohawk.teamId)].map((player) => ({ player, team: TEAMS.find((t) => t.id === player.teamId) }));
  const [home, away] = cast.map((c) => c.team);
  const states = cast.map(({ player }, i) => ({ id: player.id, name: player.name, number: player.number, height: player.appearance.height, side: i ? "away" : "home", isKeeper: false }));
  const looks = playerLooks(states, cast.map((c) => c.player), { home: home.kits.home, away: away.kits.home }, { home: home.crest, away: away.crest });

  looks.forEach((look, i) => {
    const SIZE = 512;
    const { data } = textures.playerLayersTexture([look.layer], SIZE).image;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const pixels = new ImageData(SIZE, SIZE);
    for (let y = 0; y < SIZE; y++) pixels.data.set(data.subarray(y * SIZE * 4, (y + 1) * SIZE * 4), (SIZE - 1 - y) * SIZE * 4); // stored bottom up
    canvas.getContext("2d").putImageData(pixels, 0, 0);
    const layer = new T.CanvasTexture(canvas);
    layer.colorSpace = T.SRGBColorSpace;

    const { skeleton } = createRig(states[i].height, look.appearance.build);
    // Arms out for balance, elbows bent: a header, not a passport photo.
    for (const [side, sign] of [["L", 1], ["R", -1]]) {
      skeleton[`shoulder${side}`].rotation.set(0.25, 0, sign * 0.75);
      skeleton[`elbow${side}`].rotation.set(-0.9, 0, 0);
      skeleton[`hip${side}`].rotation.set(0, 0, sign * 0.1);
    }
    skeleton.root.updateMatrixWorld(true);
    const neck = new T.Vector3().setFromMatrixPosition(skeleton.head.matrixWorld).add(new T.Vector3(0, -0.2, 0));

    const pick = (kinds, painted) => kinds.flatMap((kind) => {
      const source = parts.buildPartGeometry(kind, 1);
      const g = source.index ? source.toNonIndexed() : source;
      const { position, normal, uv, aSlot, aHair } = g.attributes;
      const keep = [];
      for (let v = 0; v < position.count; v += 3) {
        const worn = Math.floor(aHair.getX(v) / 2 ** look.hair + 0.001) % 2 === 1;
        if (worn && (aSlot.getX(v) === parts.SLOT.detail) === painted) keep.push(v, v + 1, v + 2);
      }
      if (!keep.length) return [];
      const take = (a, n) => new T.BufferAttribute(new Float32Array(keep.flatMap((v) => Array.from({ length: n }, (_, k) => a.getComponent(v, k)))), n);
      return JOINTS_OF[kind].map((joint) => {
        const out = new T.BufferGeometry();
        out.setAttribute("position", take(position, 3));
        out.setAttribute("normal", take(normal, 3));
        if (painted) out.setAttribute("uv", take(uv, 2));
        else out.setAttribute("color", new T.BufferAttribute(new Float32Array(keep.flatMap((v) => new T.Color(look.colours[aSlot.getX(v)]).toArray())), 3));
        return out.applyMatrix4(skeleton[joint].matrixWorld);
      });
    });
    const person = new T.Group();
    person.name = `player-${i}`;
    for (const [name, kinds, pivot] of [["body", parts.PART_KINDS.filter((k) => k !== "head"), new T.Vector3()], ["head", ["head"], neck]]) {
      const joint = new T.Group();
      joint.name = `${name}-${i}`;
      joint.position.copy(pivot);
      for (const painted of [true, false]) {
        const g = mergeVertices(mergeGeometries(pick(kinds, painted)).translate(-pivot.x, -pivot.y, -pivot.z), 1e-5);
        joint.add(new T.Mesh(g, paint(painted ? { map: layer } : { vertexColors: true })));
      }
      person.add(joint);
    }
    root.add(person);
  });

  // The five-a-side pitch, one unit long, with goals big enough for bobbleheads.
  const spec = PITCHES[5];
  const MARGIN = 1.2;
  const GOALS = 2.6;
  const unit = 1 / (spec.length + MARGIN * 2);
  const pitch = new T.Group();
  pitch.name = "pitch";
  const grass = new T.Mesh(new T.PlaneGeometry(1, (spec.width + MARGIN * 2) * unit), paint({ map: textures.pitchTexture(spec, MARGIN, 1024), roughness: 0.9 }));
  grass.rotation.x = -Math.PI / 2;
  const { frame, net } = goalGeometry({ ...spec, length: spec.length / GOALS });
  const goals = new T.Group();
  goals.scale.setScalar(unit * GOALS);
  goals.add(new T.Mesh(frame, paint({ color: 0xf6f8fa })), new T.Mesh(net, paint({ map: textures.netTexture(), transparent: true, side: T.DoubleSide, depthWrite: false })));
  pitch.add(grass, goals);
  const ball = new T.Mesh(new T.SphereGeometry(PHYSICS.ballRadius, 24, 16), paint({ map: textures.ballTexture() }));
  ball.name = "ball";
  root.add(pitch, ball);
  console.log("cast:", states.map((s) => s.name).join(", "));
  return await (0, eval)(toGltfSource)(root, GLTFExporter);
}

/** The sign over the Punch machine: its spark and its name, in the app's own Archivo. */
async function marquee(browser) {
  const font = await readFile(join(PUNCH, "app/node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2"), "base64");
  const spark = (await readFile(join(PUNCH, "app/public/favicon.svg"), "utf8")).match(/<polygon[^>]*>/s)[0];
  const page = await browser.newPage({ viewport: { width: 1024, height: 320 } });
  await page.setContent(`<style>@font-face{font-family:A;src:url(data:font/woff2;base64,${font});font-weight:100 900;font-stretch:62% 125%}
    body{margin:0;height:320px;background:#0d0d0c;color:#fff;display:flex;align-items:center;justify-content:center;gap:26px;font:900 262px/1 A;font-stretch:62%;letter-spacing:.01em}svg{width:216px}</style>
    <svg viewBox="0 0 24 24">${spark}</svg><span>PUNCH</span>`);
  await page.evaluate(() => document.fonts.ready);
  const shot = (await page.screenshot()).toString("base64");
  const webp = await page.evaluate(async (png) => {
    const image = new Image();
    image.src = `data:image/png;base64,${png}`;
    await image.decode();
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 320;
    c.getContext("2d").drawImage(image, 0, 0);
    return c.toDataURL("image/webp", 0.9);
  }, shot);
  await writeFile(join(out, "punch.webp"), Buffer.from(webp.split(",")[1], "base64"));
}

/** Splits a self-contained glTF into .gltf + .bin + images: nothing for the page's CSP to object to. */
async function write(name, gltf) {
  const bytes = (uri) => Buffer.from(uri.slice(uri.indexOf(",") + 1), "base64");
  const sizes = {};
  const put = async (file, data) => { sizes[file] = data.length; await writeFile(join(out, file), data); };
  for (const [i, b] of gltf.buffers.entries()) {
    const file = `${name}${i || ""}.bin`;
    await put(file, bytes(b.uri));
    b.uri = file;
  }
  for (const [i, image] of (gltf.images ?? []).entries()) {
    const file = `${name}-${i}.webp`;
    await put(file, bytes(image.uri));
    image.uri = file;
  }
  await put(`${name}.gltf`, Buffer.from(JSON.stringify(gltf)));
  console.log(name, `${gltf.meshes.length} meshes`, sizes);
}

const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
const servers = [];
try {
  await mkdir(out, { recursive: true });
  const jobs = [
    { name: "room", repo: PLANNER, run: room, args: { plan: JSON.parse(await readFile(join(here, "plan.json"), "utf8")) } },
    { name: "smashit", repo: SMASHIT, run: smashit, args: {} },
    { name: "chutabol", repo: CHUTABOL, run: chutabol, args: {} },
  ];
  const three = ["three", "three/examples/jsm/exporters/GLTFExporter.js", "three/examples/jsm/utils/BufferGeometryUtils.js", "three/examples/jsm/geometries/RoundedBoxGeometry.js"];
  await Promise.all([marquee(browser), ...jobs.map(async ({ name, repo, run, args }) => {
    const { server, url } = await serve(repo, name, three);
    servers.push(server);
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(`${name}:`, e.message));
    page.on("console", (m) => m.type() === "log" && console.log(`${name}:`, m.text()));
    await page.route("**/__blank", (r) => r.fulfill({ contentType: "text/html", body: "<!doctype html><body></body>" }));
    await page.goto(`${url}/__blank`);
    await write(name, await page.evaluate(run, { ...args, toGltfSource: toGltf }));
  })]);
} finally {
  await browser.close();
  await Promise.all(servers.map((s) => s.close()));
  await rm(cache, { recursive: true, force: true });
}
