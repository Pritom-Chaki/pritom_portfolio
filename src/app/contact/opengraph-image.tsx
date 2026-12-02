import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Contact Pritom Chaki";
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOg({ eyebrow: "Contact", title: "Get in touch,", italic: "say hello." });
}
