import { ImageResponse } from "next/og";

export const contentType = "image/png";
export const size = { width: 1200, height: 630 };

function clamp(value: string, max: number): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * Dynamic OpenGraph / Twitter card: /og?title=...&subtitle=...&locale=en|id
 * Rendered on demand with the parent brand palette (no external fonts/assets).
 */
export function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const isId = searchParams.get("locale") === "id";
  const title = clamp(searchParams.get("title") ?? "Sigma Talenta", 80);
  const subtitle = clamp(
    searchParams.get("subtitle") ??
      (isId
        ? "Satu perusahaan. Tiga divisi spesialis."
        : "One company. Three specialist divisions."),
    150,
  );
  const tagline = isId
    ? "Professional · Manpower · Hospitality"
    : "Professional · Manpower · Hospitality";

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
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 26, height: 26, borderRadius: 7, background: "#6f9bff" }} />
            <div style={{ width: 26, height: 26, borderRadius: 7, background: "#ff8a7e" }} />
            <div style={{ width: 26, height: 26, borderRadius: 7, background: "#6bd6e8" }} />
          </div>
          <div style={{ display: "flex", fontSize: 30, letterSpacing: 1 }}>
            <span style={{ fontWeight: 700 }}>SIGMA</span>
            <span style={{ fontWeight: 400, color: "#9fd8c0", marginLeft: 10 }}>
              TALENTA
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
          <span style={{ letterSpacing: 2, textTransform: "uppercase", fontSize: 20 }}>
            {tagline}
          </span>
          <span style={{ fontSize: 24 }}>sigma-talenta.com</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
