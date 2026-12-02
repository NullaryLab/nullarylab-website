import { ImageResponse } from "next/og";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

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
          backgroundColor: "#090A0F",
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(46,52,75,0.55) 1px, transparent 0), radial-gradient(60% 55% at 50% 0%, rgba(0,229,153,0.12) 0%, rgba(56,189,248,0.06) 40%, transparent 75%)",
          backgroundSize: "24px 24px, 100% 100%",
          padding: "64px",
          color: "#F3F4F6",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 52,
              height: 52,
              borderRadius: 14,
              border: "1px solid #1E2230",
              backgroundColor: "#11131A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg width="30" height="30" viewBox="0 0 24 24">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="#00E599"
                strokeWidth="2"
              />
              <line
                x1="6"
                y1="18"
                x2="18"
                y2="6"
                stroke="#00E599"
                strokeWidth="2"
              />
            </svg>
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 30, fontWeight: 700, letterSpacing: "-1" }}>
              {SITE_NAME}
            </span>
            <span
              style={{
                fontSize: 13,
                color: "#9CA3AF",
                letterSpacing: "2",
              }}
            >
              {SITE_TAGLINE}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-2",
            }}
          >
            Systematic trading,
          </div>
          <div
            style={{
              fontSize: 58,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-2",
              color: "#00E599",
            }}
          >
            engineered in the open.
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginTop: 12,
              color: "#38BDF8",
              fontSize: 15,
              letterSpacing: "1",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: 8,
                backgroundColor: "#00E599",
                display: "flex",
              }}
            />
            <span>SYNTHETIC TELEMETRY // ILLUSTRATIVE SIMULATION</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}