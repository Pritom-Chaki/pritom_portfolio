import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Pritom Chaki, Flutter and app developer";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Portfolio", title: "Flutter developer,", italic: "building apps people use." });
}
