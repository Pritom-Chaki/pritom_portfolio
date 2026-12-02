import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Blog by Pritom Chaki";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Blog", title: "Behind the code,", italic: "notes from the build." });
}
