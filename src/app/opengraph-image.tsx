import { ImageResponse } from "next/og";

export const alt = "Crimax Sports — Kaduna grassroots football";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          backgroundColor: "#0a0a0f",
          color: "#ffffff",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            marginBottom: 36,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: "#6d28d9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            C
          </div>
          <div
            style={{
              fontSize: 28,
              letterSpacing: 6,
              textTransform: "uppercase",
              color: "#a78bfa",
              fontWeight: 700,
            }}
          >
            Kaduna, Nigeria
          </div>
        </div>
        <div
          style={{
            fontSize: 88,
            fontWeight: 800,
            letterSpacing: 4,
            textTransform: "uppercase",
            lineHeight: 0.95,
          }}
        >
          Crimax Sports
        </div>
        <div
          style={{
            marginTop: 28,
            fontSize: 32,
            color: "rgba(255,255,255,0.55)",
            maxWidth: 820,
            lineHeight: 1.35,
          }}
        >
          Premier grassroots football. Live scores, fixtures, and league tables.
        </div>
      </div>
    ),
    { ...size }
  );
}
