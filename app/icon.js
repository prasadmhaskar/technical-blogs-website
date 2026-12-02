import { ImageResponse } from "next/og";
export const size = { width: 64, height: 64 };
export const contentType = "image/png";
export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: 64,
        height: 64,
        borderRadius: 12,
        background: "#2547ba",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <svg
        width="47"
        height="47"
        viewBox="0 0 24 24"
        fill="none"
        stroke="white"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m3 8 9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5" />
      </svg>
    </div>,
    size,
  );
}
