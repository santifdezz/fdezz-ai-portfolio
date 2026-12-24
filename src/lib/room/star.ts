/**
 * Makineo's mark: the star and its trail, one piece. The drawing is the brand's own file,
 * mkn_app/public/brand/star.svg, untouched: two closed contours of straight segments.
 */
export type Point = readonly [x: number, y: number];

/** The brand's neon, #c8ff00, as light: AgX washes bright colours out, so it goes in deeper to come out lime. */
export const STAR_COLOR = 0xaeff00;

const PATH =
  "M61.54 47.31L75.81 74.41L125.14 72.32L83.96 93.81L97.58 127.02L62.23 103.32L36.10 114.51L44.38 91.87L24.44 77.41L50.59 75.19ZM166.00 58.34L87.06 61.68L64.24 18.31L46.29 64.00L55.32 50.00L61.30 34.78L79.56 69.47L142.71 66.80L89.99 94.30L103.00 126.00L124.42 152.00L100.10 92.72Z";

const contours: readonly (readonly Point[])[] = PATH.split("Z")
  .filter(Boolean)
  .map((contour) =>
    contour
      .slice(1)
      .split("L")
      .map((pair) => {
        const [x, y] = pair.split(" ").map(Number);
        return [x, y] as const;
      }),
  );

const xs = contours.flat().map(([x]) => x);
const ys = contours.flat().map(([, y]) => y);
const left = Math.min(...xs);
const top = Math.min(...ys);
const drawnWidth = Math.max(...xs) - left;
const drawnHeight = Math.max(...ys) - top;

/** Width over height. */
export const STAR_RATIO = drawnWidth / drawnHeight;

/** The two outlines at `height` tall, centred on the origin with y upwards. */
export const starOutlines = (height: number): Point[][] => {
  const scale = height / drawnHeight;
  return contours.map((contour) =>
    contour.map(([x, y]) => [(x - left - drawnWidth / 2) * scale, (top + drawnHeight / 2 - y) * scale] as const),
  );
};
