import { getAllPosts, getPostBySlug } from "@/lib/blog";
import { ogContentType, ogSize, renderOg } from "@/lib/og";

export const alt = "Blog post by Pritom Chaki";
export const size = ogSize;
export const contentType = ogContentType;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return renderOg({ eyebrow: "Blog", title: "Behind the code," });

  // "package_name: Headline" → package name in orange underneath the headline.
  const colon = post.title.indexOf(":");
  const label = colon > 0 ? post.title.slice(0, colon) : "";
  const headline = colon > 0 ? post.title.slice(colon + 1).trim() : post.title;
  return renderOg({
    eyebrow: post.tags[0] ? `Blog · ${post.tags[0]}` : "Blog",
    title: headline,
    italic: label || undefined,
    footer: `By Pritom Chaki · ${post.readingTime}`,
  });
}
