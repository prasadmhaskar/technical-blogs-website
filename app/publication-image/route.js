import { ImageResponse } from "next/og";
import { site } from "@/config/site";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 72,
        color: "#17223e",
        background: "#f1f4fb",
        borderTop: "20px solid #2547ba",
      }}
    >
      <div style={{ display: "flex", fontSize: 30, color: "#2848a0" }}>{site.author}</div>
      <div style={{ display: "flex", fontSize: 95, letterSpacing: -5 }}>{site.name}</div>
      <div style={{ display: "flex", maxWidth: 900, fontSize: 35, color: "#485671" }}>
        {site.description}
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
