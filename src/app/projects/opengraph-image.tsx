import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Projects by Pritom Chaki";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Projects", title: "Projects,", italic: "from idea to app store." });
}
