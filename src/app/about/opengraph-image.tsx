import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "About Pritom Chaki";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "About", title: "About me,", italic: "the short version." });
}
