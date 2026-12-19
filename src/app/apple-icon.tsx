import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Same "P." monogram as icon.svg. Keep the two in step. */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#15140f" }}>
        <svg width="150" height="150" viewBox="0 0 64 64">
          <path
            d="M20 49V15h12.5a11 11 0 0 1 0 22H20"
            stroke="#f5f3ee"
            strokeWidth="7.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <circle cx="46" cy="47.5" r="5" fill="#ff5a1f" />
        </svg>
      </div>
    ),
    size,
  );
}
