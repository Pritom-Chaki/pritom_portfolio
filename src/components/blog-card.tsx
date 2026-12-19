import Link from "next/link";
import type { BlogPost } from "@/lib/blog";
import { siteConfig } from "@/lib/constants";
import { BlogMedia } from "./blog-media";

/** The post's own cover, or its generated share card when it has none. */
function coverOf(post: BlogPost) {
  return post.image || `/blog/${post.slug}/opengraph-image`;
}

// The four category colours from the design, assigned per tag name so a
// tag always gets the same colour.
const CATEGORY_COLORS = ["#7d1a4a", "#2c4c34", "#a63e2d", "#1a2b8c"];

function categoryOf(post: BlogPost) {
  const name = post.tags[0] ?? "Article";
  let h = 0;
  for (const ch of name.toLowerCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return { name, color: CATEGORY_COLORS[h % CATEGORY_COLORS.length] };
}

export function CategoryBadge({ post }: { post: BlogPost }) {
  const { name, color } = categoryOf(post);
  return (
    <span className="bl-badge" style={{ backgroundColor: color }}>
      {name}
    </span>
  );
}

/** Full-width two-column card: cover left, story right. */
export function BlogFeatured({ post }: { post: BlogPost }) {
  // "package_name: Headline" reads better as a small label over the headline.
  const colon = post.title.indexOf(":");
  const label = colon > 0 ? post.title.slice(0, colon) : "";
  const headline = colon > 0 ? post.title.slice(colon + 1).trim() : post.title;
  return (
    <Link href={`/blog/${post.slug}`} className="bl-featured">
      <BlogMedia src={coverOf(post)} className="bl-featured-media" />
      <div className="bl-featured-body">
        <span className="bl-must">Must Read</span>
        <h3 className="bl-featured-title">
          {label && <span className="bl-featured-label">{label}:</span>}
          {headline}
        </h3>
        <p className="bl-featured-desc">{post.description}</p>
        <div className="bl-featured-foot">
          <span>
            By {siteConfig.name} · {post.readingTime}
          </span>
          <CategoryBadge post={post} />
        </div>
      </div>
    </Link>
  );
}

/** Standard grid card: 16:10 cover, title with the category badge on the right. */
export function BlogCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.slug}`} className="bl-card">
      <BlogMedia src={coverOf(post)} className="bl-card-media" />
      <div className="bl-card-row">
        <h3 className="bl-card-title">{post.title}</h3>
        <CategoryBadge post={post} />
      </div>
    </Link>
  );
}

/**
 * The whole "Behind the code" block: header, featured post, grid.
 * `limit` caps how many grid cards follow the featured one.
 */
export function BlogShowcase({
  posts,
  limit,
  headingLevel = "h2",
  showAllLink = true,
}: {
  posts: BlogPost[];
  limit?: number;
  headingLevel?: "h1" | "h2";
  showAllLink?: boolean;
}) {
  const [featured, ...rest] = posts;
  const grid = typeof limit === "number" ? rest.slice(0, limit) : rest;
  const Heading = headingLevel;

  return (
    <div className="bl-wrap">
      <header className="bl-head">
        <span className="bl-pill">Blog</span>
        <Heading className="bl-title">Behind the code</Heading>
        <div className="bl-head-bottom">
          <p className="bl-sub">
            Thoughts, tutorials, and insights from my development journey. Take a peek into how each package is
            built and what I&apos;m shipping next.
          </p>
          {showAllLink && (
            <Link href="/blog" className="bl-all">
              View all posts
            </Link>
          )}
        </div>
      </header>

      {featured && <BlogFeatured post={featured} />}

      {grid.length > 0 && (
        <div className="bl-grid">
          {grid.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
