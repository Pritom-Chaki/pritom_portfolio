import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { getAllPosts, getPostBySlug } from "@/lib/blog";
import Link from "next/link";
import { siteConfig } from "@/lib/constants";
import { Reveal } from "@/components/motion";

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    alternates: {
      canonical: `${siteConfig.url}/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      type: "article",
      publishedTime: post.date,
      authors: [siteConfig.name],
      tags: post.tags,
      url: `${siteConfig.url}/blog/${post.slug}`,
      images: post.image
        ? [{ url: post.image, width: 1200, height: 630, alt: post.title }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: post.image ? [post.image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) notFound();

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    author: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.name,
    },
    url: `${siteConfig.url}/blog/${post.slug}`,
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <article className="page-shell">
        <header className="mx-auto max-w-4xl px-5 sm:px-8">
          <Reveal>
            <Link href="/blog" className="wipe-link text-[14px]" style={{ color: "var(--muted-fg)" }}>
              &larr; All posts
            </Link>
          </Reveal>
          <Reveal delay={0.05}>
            <p className="eyebrow mt-10">
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
              <span> · </span>
              <span>{post.readingTime}</span>
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h1 className="mt-5" style={{ fontSize: "clamp(2.5rem, 5.5vw, 4.25rem)" }}>
              {post.title}
            </h1>
          </Reveal>
          <Reveal delay={0.15}>
            <p className="mt-6 max-w-2xl text-[19px] leading-relaxed" style={{ color: "var(--muted-fg)" }}>
              {post.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-1.5">
              {post.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          </Reveal>
        </header>

        <hr className="mx-auto my-14 max-w-4xl" style={{ borderColor: "var(--bdr)" }} />

        <Reveal delay={0.2} className="prose mx-auto px-5 sm:px-8">
          <MDXRemote source={post.content} />
        </Reveal>
      </article>
    </>
  );
}
