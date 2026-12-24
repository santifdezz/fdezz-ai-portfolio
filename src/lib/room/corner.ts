import type * as THREE from "three";

/** One project's object: it stands in the room and does its thing when the camera comes. */
export interface Corner {
  group: THREE.Group;
  /** `clock` always runs; `since` counts from the camera's arrival, or is null while it is elsewhere. */
  update(clock: number, since: number | null): void;
  /** A visitor touches it while the camera is there. */
  touch?(): void;
}
