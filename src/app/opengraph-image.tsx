import { ImageResponse } from "next/og";

export const alt = "Zybble — Turn long videos into short clips with AI";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Site-wide social card, rendered from the brand tokens rather than shipped as
 * a static asset, so it can never drift from the palette.
 */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#FFFFFF",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#6745F5",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
              fontSize: 32,
              fontWeight: 700,
            }}
          >
            Z
          </div>
          <div style={{ fontSize: 34, fontWeight: 600, color: "#171525" }}>
            Zybble
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div
            style={{
              fontSize: 72,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              color: "#171525",
              fontWeight: 600,
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Turn long videos into</span>
            <span style={{ color: "#646174", fontWeight: 400 }}>
              short clips with AI.
            </span>
          </div>
          <div style={{ fontSize: 28, color: "#646174", display: "flex" }}>
            Upload once. Generate multiple clips. Download and post.
          </div>
        </div>

        <div style={{ display: "flex", gap: 12 }}>
          {["No subscription", "One-time credits", "Every feature included"].map(
            (chip) => (
              <div
                key={chip}
                style={{
                  display: "flex",
                  fontSize: 22,
                  color: "#4E32CB",
                  background: "#EEE9FF",
                  padding: "10px 20px",
                  borderRadius: 999,
                }}
              >
                {chip}
              </div>
            ),
          )}
        </div>
      </div>
    ),
    size,
  );
}
