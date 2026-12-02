import Link from "next/link";
import { siteConfig } from "@/lib/constants";
import { projects } from "@/data/projects";
import { flutterPackages } from "@/data/flutter-packages";
import { getAllPosts } from "@/lib/blog";
import { projectSource } from "@/lib/belt-source";
import { HomeHero } from "@/components/home-hero";
import { ScannerBelt, type BeltItem } from "@/components/scanner-belt";
import { ProjectBeltCard } from "@/components/belt-cards";
import { PackageCards } from "@/components/package-cards";
import { BlogShowcase } from "@/components/blog-card";
import { SectionHeading } from "@/components/section-heading";
import { Reveal, ScrollSection } from "@/components/motion";

export default function HomePage() {
  const ordered = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)];
  const posts = getAllPosts();

  const projectItems: BeltItem[] = ordered.map((p, i) => ({
    id: `project-${i}`,
    href: p.links[0]?.url ?? "/projects",
    external: Boolean(p.links[0]),
    label: `${p.title}: ${p.role}`,
    url: "pritom.me/projects",
    code: projectSource(p),
    card: <ProjectBeltCard project={p} index={i} />,
  }));

  return (
    <>
      <HomeHero />

      {/* Skills */}
      <ScrollSection className="home-panel">
        <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8 sm:py-32 lg:px-10">
          <div className="grid gap-10 md:grid-cols-[1fr_2fr]">
            <div>
              <Reveal>
                <p className="eyebrow">What I work with</p>
              </Reveal>
              <Reveal delay={0.06}>
                <h2 className="sec-title">
                  Skills &amp;
                  <br />
                  <em>Technologies</em>
                </h2>
              </Reveal>
              <Reveal delay={0.12}>
                <p className="mt-4 text-[17px]" style={{ color: "var(--muted-fg)" }}>
                  Technologies I work with on a daily basis
                </p>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <p className="font-display text-[30px] leading-[1.25] sm:text-[40px]">
                {siteConfig.skills.map((skill, i) => (
                  <span key={skill.name}>
                    <span className="transition-colors hover:text-[var(--hot)]">{skill.name}</span>
                    {i < siteConfig.skills.length - 1 && <span style={{ color: "var(--muted-fg)" }}>, </span>}
                  </span>
                ))}
              </p>
            </Reveal>
          </div>
        </div>
      </ScrollSection>

      {/* Projects */}
      <ScrollSection className="home-panel belt-section">
        <SectionHeading
          eyebrow="Featured projects"
          title="Built for people."
          italic="Read by machines."
          cta={{ href: "/projects", label: "View all projects" }}
          accent
        >
          Some of my recent work. On the right, the app as people see it. Past the scanner, the plain source a
          machine reads. Hover to slow the belt, drag to rebuild a card.
        </SectionHeading>
        <ScannerBelt items={projectItems} ariaLabel="Featured projects" />
      </ScrollSection>

      {/* Flutter packages */}
      <ScrollSection className="home-panel belt-section">
        <SectionHeading
          eyebrow="Open source · pub.dev"
          title="Small packages."
          italic="Imported everywhere."
          cta={{ href: "/flutter-packages", label: "Browse Flutter packages" }}
          accent
        >
          Open-source Flutter packages I&apos;ve published on pub.dev, for Bangla localisation, payments, postcodes
          and thermal printing. Each card opens the package on pub.dev.
        </SectionHeading>
        <div className="pb-16 pt-14 sm:pb-24">
          <PackageCards packages={flutterPackages} limit={3} />
        </div>
      </ScrollSection>

      {/* Blog */}
      <ScrollSection className="home-panel">
        <Reveal y={40}>
          <BlogShowcase posts={posts} limit={3} />
        </Reveal>
      </ScrollSection>

      {/* CTA */}
      <ScrollSection className="home-panel">
        <div className="mx-auto max-w-6xl px-5 py-28 text-center sm:px-8 sm:py-40 lg:px-10">
          <Reveal>
            <p className="eyebrow">Available for work</p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 className="sec-title mx-auto max-w-4xl" style={{ fontSize: "clamp(2.75rem, 7vw, 6rem)" }}>
              Let&apos;s Build
              <br />
              <em>Something Together</em>
            </h2>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mx-auto mt-6 max-w-md text-[17px]" style={{ color: "var(--muted-fg)" }}>
              I&apos;m always open to new opportunities and interesting projects.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link href="/contact" className="btn-hot">
                Get in Touch
              </Link>
              <a href={`mailto:${siteConfig.links.email}`} className="btn-secondary">
                {siteConfig.links.email}
              </a>
            </div>
          </Reveal>
        </div>
      </ScrollSection>
    </>
  );
}
