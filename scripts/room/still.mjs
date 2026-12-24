// Photographs the room once built. With the site running:
//   PLANNER=../room-planner SITE=http://localhost:3000 node scripts/room/still.mjs
// - public/room/still.webp: the opening shot, shown while the room loads or without WebGL.
// - public/room/photo-*.webp: the room and each corner, for phones and reduced motion (src/lib/room/photos.ts).
// - src/app/og-image.png/room.jpg: behind the name in the picture links are shared with.
import { writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = process.env.SITE ?? "http://localhost:3000";
const planner = resolve(process.env.PLANNER ?? join(homedir(), "repos/Side-projects/room-planner"));
const { chromium } = await import(pathToFileURL(join(planner, "node_modules/playwright/index.mjs")).href);
const { SHOTS } = await import("../../src/lib/room/path.ts");
const { PHOTO, PHOTO_IDS } = await import("../../src/lib/room/photos.ts");

const gpu = process.platform === "darwin" ? ["--use-angle=metal", "--enable-gpu"] : ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"];
const browser = await chromium.launch({ executablePath: process.env.PW_CHROME || undefined, args: gpu });

/** The site at a size, with only the room's canvas showing. */
async function open(viewport, deviceScaleFactor = 1) {
  const page = await browser.newPage({ viewport, deviceScaleFactor, reducedMotion: "no-preference" });
  await page.goto(SITE, { waitUntil: "load" });
  await goTo(page, 0);
  await page.waitForSelector("[data-room-tour] canvas.opacity-100", { timeout: 40_000 });
  await page.addStyleTag({ content: "body *{visibility:hidden!important} [data-room-tour] canvas{visibility:visible!important;transition:none!important}" });
  return page;
}

const goTo = (page, stop) =>
  page.evaluate((at) => {
    const tour = document.querySelector("[data-room-tour]");
    window.scrollTo({ top: tour.getBoundingClientRect().top + window.scrollY + at * (tour.offsetHeight - window.innerHeight), behavior: "instant" });
  }, stop / (SHOTS.length - 1));

/** `clip` in CSS pixels of the page; `size` in pixels of the file. */
async function shoot(page, file, type, quality, size, clip) {
  const png = (await page.screenshot({ clip })).toString("base64");
  const encoded = await page.evaluate(
    async ([data, mime, q, { width, height }]) => {
      const image = new Image();
      image.src = `data:image/png;base64,${data}`;
      await image.decode();
      const c = document.createElement("canvas");
      c.width = width;
      c.height = height;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(image, 0, 0, width, height);
      return c.toDataURL(mime, q).split(",")[1];
    },
    [png, type, quality, size],
  );
  await writeFile(fileURLToPath(new URL(`../../${file}`, import.meta.url)), Buffer.from(encoded, "base64"));
}

try {
  const wide = { width: 1440, height: 900 };
  const page = await open(wide);
  await page.waitForTimeout(1500);
  await shoot(page, "public/room/still.webp", "image/webp", 0.82, wide);
  await page.close();

  const close = await open(wide, 2);
  for (const id of PHOTO_IDS) {
    const stop = SHOTS.findIndex((s) => s.id === id);
    await goTo(close, stop);
    // The camera settles in under two seconds; the scan and the machine's mark take a little longer.
    await close.waitForTimeout(id === "cuadroscan" || id === "punch" ? 3600 : 1800);
    // The subject stands off centre to leave room for its card: cut around it.
    const middle = (0.5 - SHOTS[stop].shift) * wide.width;
    const width = 2 * Math.min(middle, wide.width - middle);
    const height = Math.min(wide.height, (width * PHOTO.height) / PHOTO.width);
    const cut = (height * PHOTO.width) / PHOTO.height;
    await shoot(close, `public/room/photo-${id}.webp`, "image/webp", 0.8, PHOTO, { x: middle - cut / 2, y: (wide.height - height) / 2, width: cut, height });
  }
  await close.close();

  const share = { width: 1200, height: 630 };
  const og = await open(share, 2);
  await og.waitForTimeout(1500);
  // A little closer than the opening shot: links are seen small.
  await shoot(og, "src/app/og-image.png/room.jpg", "image/jpeg", 0.92, share, { x: 130, y: 22, width: 1070, height: 562 });
} finally {
  await browser.close();
}
