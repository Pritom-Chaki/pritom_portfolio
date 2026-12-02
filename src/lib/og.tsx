import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { siteConfig } from "@/lib/constants";

/* Shared social-share card (Open Graph / X). 1200×630, the site's paper
   background, serif headline with an italic second line, orange accent. */

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";

const BG = "#f5f3ee";
const FG = "#15140f";
const HOT = "#ff5a1f";
const MUTED = "#6f6b62";

/** The ✳ mark from the header, drawn as strokes so it never depends on a font. */
export const MARK_PATH = "M32 12v40M12 32h40M17.9 17.9l28.2 28.2M46.1 17.9 17.9 46.1";

type Font = { name: string; data: ArrayBuffer; style: "normal" | "italic"; weight: 400 | 500 };

/** Google Fonts hands plain fetch() TrueType files, which the image renderer needs. */
async function googleFonts(family: string, name: string, weight: 400 | 500): Promise<Font[]> {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${family}`)).text();
  const faces = [...css.matchAll(/font-style: (normal|italic);[\s\S]*?src: url\(([^)]+)\)/g)];
  return Promise.all(
    faces.map(async ([, style, url]) => ({
      name,
      style: style as "normal" | "italic",
      weight,
      data: await (await fetch(url)).arrayBuffer(),
    })),
  );
}

let fontCache: Promise<Font[]> | null = null;
function loadFonts(): Promise<Font[]> {
  fontCache ??= Promise.all([
    googleFonts("Instrument+Serif:ital@0;1", "Serif", 400),
    googleFonts("IBM+Plex+Mono:wght@500", "Mono", 500),
  ])
    .then((sets) => sets.flat())
    // No network: fall back to the renderer's built-in sans font.
    .catch(() => []);
  return fontCache;
}

let avatarCache: Promise<string> | null = null;
function loadAvatar(): Promise<string> {
  avatarCache ??= readFile(join(process.cwd(), "public", "avatar.jpg")).then(
    (buf) => `data:image/jpeg;base64,${buf.toString("base64")}`,
  );
  return avatarCache;
}

export async function renderOg({
  eyebrow,
  title,
  italic,
  footer,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  footer?: string;
}) {
  const [fonts, avatar] = await Promise.all([loadFonts(), loadAvatar()]);
  const long = title.length + (italic?.length ?? 0) > 70;
  const size = long ? 64 : 88;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 72px",
          background: BG,
          color: FG,
          fontFamily: "Serif",
          position: "relative",
        }}
      >
        {/* warm glow, bottom right */}
        <div
          style={{
            position: "absolute",
            right: -160,
            bottom: -220,
            width: 620,
            height: 620,
            borderRadius: 620,
            background: "radial-gradient(circle, rgba(255,90,31,0.28), rgba(255,90,31,0) 68%)",
          }}
        />

        {/* top bar */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatar} width={64} height={64} style={{ borderRadius: 64, objectFit: "cover" }} alt="" />
            <div style={{ display: "flex", fontSize: 34 }}>
              {siteConfig.name}
              <svg width="30" height="30" viewBox="0 0 64 64" style={{ marginLeft: 12, marginTop: 6 }}>
                <path d={MARK_PATH} stroke={HOT} strokeWidth="8" strokeLinecap="round" fill="none" />
              </svg>
            </div>
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Mono",
              fontSize: 20,
              letterSpacing: 1,
              textTransform: "uppercase",
              color: MUTED,
              border: `2px solid ${FG}22`,
              borderRadius: 999,
              padding: "10px 22px",
            }}
          >
            {eyebrow}
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column", fontSize: size, lineHeight: 1.02, letterSpacing: -1.5, maxWidth: 1000 }}>
          <div style={{ display: "flex" }}>{title}</div>
          {italic && <div style={{ display: "flex", fontStyle: "italic", color: HOT }}>{italic}</div>}
        </div>

        {/* footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontFamily: "Mono",
            fontSize: 22,
            color: MUTED,
            borderTop: `2px solid ${FG}1f`,
            paddingTop: 26,
          }}
        >
          <div style={{ display: "flex" }}>{footer ?? "Flutter · Laravel · Android"}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, color: FG }}>
            <div style={{ width: 12, height: 12, borderRadius: 12, background: HOT }} />
            pritom.me
          </div>
        </div>
      </div>
    ),
    { ...ogSize, fonts: fonts.length ? fonts : undefined },
  );
}
