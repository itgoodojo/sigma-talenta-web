import { ImageResponse } from "next/og";

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

/** Parent emblem for dark OG background (240x240, heart #7A93F2 + globe #58C79E). */
const OG_EMBLEM = "data:image/png;base64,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";

const DIVISIONS = [
  { label: "Sigma Professional", color: "#e3b45a" },
  { label: "Sigma Manpower", color: "#ff9a7c" },
  { label: "Sigma Hospitality", color: "#6bd6e8" },
];

function clamp(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * Dynamic OpenGraph / Twitter card: /og?title=...&subtitle=...&locale=en|id
 * Rendered on demand with the parent brand palette (no external assets).
 */
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const isId = searchParams.get("locale") === "id";
  const title = clamp(searchParams.get("title") ?? "Sigma Talenta Group", 80);
  const subtitle = clamp(
    searchParams.get("subtitle") ??
      (isId
        ? "Satu perusahaan. Tiga brand spesialis."
        : "One company. Three specialist brands."),
    150,
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "linear-gradient(135deg, #0b1f1a 0%, #12332c 55%, #14453a 100%)",
          color: "#ffffff",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          {/* OG images render through Satori, which needs a plain img element. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={OG_EMBLEM}
            width={92}
            height={92}
            alt=""
            style={{ display: "block" }}
          />
          <div style={{ display: "flex", alignItems: "baseline" }}>
            <span style={{ fontWeight: 700, fontSize: 34, letterSpacing: 1, color: "#7a93f2" }}>
              SIGMA
            </span>
            <span
              style={{
                fontWeight: 500,
                fontSize: 20,
                letterSpacing: 4,
                color: "#58c79e",
                marginLeft: 12,
              }}
            >
              TALENTA GROUP
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 46 ? 64 : 78,
              fontWeight: 700,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              maxWidth: 1000,
            }}
          >
            {title}
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 30,
              lineHeight: 1.35,
              color: "#b9d6c9",
              maxWidth: 960,
            }}
          >
            {subtitle}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 24,
            color: "#9fd8c0",
            borderTop: "2px solid rgba(159, 216, 192, 0.25)",
            paddingTop: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 1.5 }}>
            {DIVISIONS.map((division, index) => (
              <div key={division.label} style={{ display: "flex", alignItems: "center" }}>
                {index > 0 && (
                  <span style={{ color: "rgba(159, 216, 192, 0.45)", margin: "0 12px" }}>
                    ·
                  </span>
                )}
                <span style={{ color: division.color, textTransform: "uppercase" }}>
                  {division.label}
                </span>
              </div>
            ))}
          </div>
          <span style={{ fontSize: 24 }}>sigma-talenta.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
