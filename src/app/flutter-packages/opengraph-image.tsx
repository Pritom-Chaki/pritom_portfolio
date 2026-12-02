import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Flutter packages by Pritom Chaki on pub.dev";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Open source", title: "Flutter packages,", italic: "published on pub.dev." });
}
