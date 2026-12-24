import * as THREE from "three";
import type { Corner } from "./corner";
import { headersAt, STANCE } from "./headers";

/** Metres of pitch along the table. */
const LENGTH = 1.04;
/** ChutaBol's footballers are life size; here they are bobbleheads. */
const FIGURE = 0.17;
const BALL = 0.034;
/** On top of the head they already have: it has to read as a bobblehead from across the room. */
const HEAD = 1.4;

/** Two of ChutaBol's footballers on their pitch, heading the ball to each other. */
export function createPitch(model: THREE.Object3D): Corner {
  const group = new THREE.Group();
  const get = (name: string) => model.getObjectByName(name)!;

  const pitch = get("pitch");
  pitch.scale.setScalar(LENGTH);
  pitch.position.y = 0.012;
  const box = new THREE.Box3().setFromObject(pitch).getSize(new THREE.Vector3());
  const edge = new THREE.Mesh(new THREE.BoxGeometry(LENGTH + 0.02, 0.011, box.z + 0.02), new THREE.MeshStandardMaterial({ color: 0x14202a, roughness: 0.7 }));
  edge.position.y = 0.0055;
  group.add(edge, pitch);

  const base = new THREE.CylinderGeometry(0.062, 0.068, 0.012, 32);
  const ink = new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: 0.5 });
  const players = ([0, 1] as const).map((i) => {
    const stand = new THREE.Group();
    const side = i ? 1 : -1;
    stand.position.set(side * (STANCE + 0.035), 0.012, 0);
    // They look at each other, opened up a little to whoever is watching from the front.
    stand.rotation.y = side * -(Math.PI / 2 - 0.45);
    const foot = new THREE.Mesh(base, ink);
    foot.position.y = 0.006;
    const head = get(`head-${i}`); // before its body leaves the model
    head.scale.setScalar(HEAD);
    const body = get(`player-${i}`);
    body.scale.setScalar(FIGURE);
    body.position.y = 0.012;
    stand.add(foot, body);
    group.add(stand);
    return { body, head };
  });

  const ball = get("ball");
  const size = new THREE.Box3().setFromObject(ball).getSize(new THREE.Vector3()).x;
  ball.scale.multiplyScalar((BALL * 2) / size);
  group.add(ball);

  return {
    group,
    update(clock) {
      const { x, y, nods } = headersAt(clock);
      ball.position.set(x, y, 0.02);
      ball.rotation.z = -x * 14;
      players.forEach(({ body, head }, i) => {
        const nod = nods[i];
        // A bobblehead's head never quite stops.
        head.rotation.set(nod * 0.42 - 0.12, 0, Math.sin(clock * 5.2 + i * 2) * 0.07 * (1 - nod));
        body.rotation.x = nod * 0.1;
        body.position.y = 0.012 + nod * 0.016;
        body.scale.set(FIGURE, FIGURE * (1 + nod * 0.03), FIGURE);
      });
    },
  };
}
