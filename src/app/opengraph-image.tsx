import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f8fafc",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
          }}
        >
          <div
            style={{
              height: "64px",
              width: "64px",
              borderRadius: "16px",
              backgroundColor: "#4f46e5",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "36px",
              fontWeight: 700,
            }}
          >
            F
          </div>
          <span
            style={{
              fontSize: "38px",
              fontWeight: 700,
              color: "#0f172a",
            }}
          >
            FitForPortal
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "56px",
              fontWeight: 800,
              color: "#0f172a",
              lineHeight: 1.12,
            }}
          >
            Fit photos and PDFs to strict portal upload limits.
          </div>
          <div
            style={{
              fontSize: "28px",
              color: "#475569",
              lineHeight: 1.35,
            }}
          >
            Exact KB/MB targeting • JPG, PNG, WebP, HEIC &amp; PDF • Zero server uploads
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            backgroundColor: "#ecfdf5",
            border: "2px solid #a7f3d0",
            borderRadius: "9999px",
            padding: "12px 24px",
            alignSelf: "flex-start",
            color: "#065f46",
            fontSize: "22px",
            fontWeight: 600,
          }}
        >
          100% in-browser — your files never leave your device.
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
