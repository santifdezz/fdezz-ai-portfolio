import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { COPY } from "@/components/editorial/copy";
import { foundedProjects, thesisFacts } from "@/lib/editorial/ventures";
import { getPortfolioContent } from "@/lib/portfolio-content";
import { SITE_URL } from "@/lib/site";

// Statically renderable: no cookies/headers/searchParams, just content, a photo and a font fetch.
export const dynamic = "force-static";

const WIDTH = 1200;
const HEIGHT = 630;

const BG = "#080808";
const FG = "#f0f0f0";
const MUTED = "#b6bbc4";

/** The room of the tour, shot by scripts/room/still.mjs at this same size. */
const ROOM = join(process.cwd(), "src/app/og-image.png/room.jpg");

// The site's own name constant (src/lib/seo/person-schema.ts): portfolio-content has no field
// for it, so it is fixed here the same way, not invented.
const NAME = ["Santiago", "Fernández."];

interface LoadedFont {
  name: string;
  data: ArrayBuffer;
  weight: 300 | 400 | 500;
  style: "normal" | "italic";
}

/**
 * Fetches a Google Font as TTF the way Vercel's og-image examples do: satori
 * can't read woff2, and Google only serves truetype to a request with no
 * modern User-Agent. `text` subsets the font to just the glyphs we render.
 * Returns null (never throws) so a network hiccup falls back to satori's
 * built-in default font instead of breaking the route.
 */
async function loadGoogleFont(options: {
  family: string;
  text: string;
  weight: 300 | 400 | 500;
  italic?: boolean;
}): Promise<LoadedFont | null> {
  const { family, text, weight, italic = false } = options;
  try {
    const cssUrl = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:ital,wght@${italic ? 1 : 0},${weight}&text=${encodeURIComponent(text)}`;
    const cssRes = await fetch(cssUrl);
    if (!cssRes.ok) return null;
    const css = await cssRes.text();
    const fontUrl = css.match(/src: url\(([^)]+)\) format\('(?:truetype|opentype)'\)/)?.[1];
    if (!fontUrl) return null;
    const fontRes = await fetch(fontUrl);
    if (!fontRes.ok) return null;
    const data = await fontRes.arrayBuffer();
    return { name: family, data, weight, style: italic ? "italic" : "normal" };
  } catch {
    return null;
  }
}

function buildScene() {
  const { about, projects } = getPortfolioContent("es");
  const tagline = COPY.es.hero.rest(
    foundedProjects(projects).map((p) => p.title),
    thesisFacts({ projects, about }).employer,
  );
  return { tagline, domain: new URL(SITE_URL).host };
}

export async function GET() {
  const { tagline, domain } = buildScene();
  const [room, newsreader, newsreaderItalic, mono] = await Promise.all([
    readFile(ROOM, "base64"),
    loadGoogleFont({ family: "Newsreader", text: NAME.join(""), weight: 500 }),
    loadGoogleFont({ family: "Newsreader", text: tagline, weight: 300, italic: true }),
    loadGoogleFont({ family: "IBM Plex Mono", text: domain.toUpperCase(), weight: 400 }),
  ]);
  const fonts = [newsreader, newsreaderItalic, mono].filter((f): f is LoadedFont => f !== null);

  return new ImageResponse(
    (
      <div style={{ width: WIDTH, height: HEIGHT, display: "flex", position: "relative", backgroundColor: BG }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- satori draws it into the PNG; it never reaches a browser */}
        <img src={`data:image/jpeg;base64,${room}`} alt="" width={WIDTH} height={HEIGHT} style={{ position: "absolute", top: 0, left: 0 }} />
        <div style={{ position: "relative", display: "flex", flexDirection: "column", justifyContent: "space-between", width: 390, height: "100%", padding: "60px 0 56px 60px" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {NAME.map((word) => (
              <div key={word} style={{ display: "flex", fontFamily: newsreader ? "Newsreader" : undefined, fontWeight: 500, fontSize: 65, lineHeight: 1.02, letterSpacing: -1.5, color: FG }}>
                {word}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ display: "flex", fontFamily: newsreaderItalic ? "Newsreader" : undefined, fontStyle: "italic", fontWeight: 300, fontSize: 31, lineHeight: 1.3, color: MUTED }}>
              {tagline}
            </div>
            <div style={{ display: "flex", fontFamily: mono ? "IBM Plex Mono" : undefined, fontSize: 17, letterSpacing: 3, color: FG }}>{domain.toUpperCase()}</div>
          </div>
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT, fonts },
  );
}
