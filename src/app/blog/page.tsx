import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants";
import { getAllPosts } from "@/lib/blog";
import { BlogShowcase } from "@/components/blog-card";
import { Reveal } from "@/components/motion";

export const metadata: Metadata = {
  title: "Blog",
  description: `Blog posts by ${siteConfig.name} about Flutter, mobile development, web technologies, and software engineering.`,
  alternates: {
    canonical: `${siteConfig.url}/blog`,
  },
};

export default function BlogPage() {
  const posts = getAllPosts();

  if (posts.length === 0) {
    return (
      <p className="py-40 text-center" style={{ color: "var(--muted-fg)" }}>
        No blog posts yet. Check back soon!
      </p>
    );
  }

  return (
    <Reveal y={40}>
      <BlogShowcase posts={posts} headingLevel="h1" showAllLink={false} />
    </Reveal>
  );
}
