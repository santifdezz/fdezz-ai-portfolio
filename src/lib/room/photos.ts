/** Photos of the room, taken by scripts/room/still.mjs, for where it is not shown in 3D: phones, touch, reduced motion. */
export const PHOTO_IDS = ["room", "makineo", "cuadroscan", "makineobeats", "chutabol", "smashit", "punch"] as const;
export type PhotoId = (typeof PHOTO_IDS)[number];

/** Pixels of each photo. */
export const PHOTO = { width: 1080, height: 864 } as const;

export const photoSrc = (id: PhotoId) => `/room/photo-${id}.webp`;

/** The photo of a project's corner. Planner has none of its own: its corner is the whole room. */
export const photoOf = (projectId: string): PhotoId | null => PHOTO_IDS.find((id) => id !== "room" && id === projectId) ?? null;
