import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants";
import { SectionHeading } from "@/components/section-heading";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";

export const metadata: Metadata = {
  title: "About",
  description: `Learn more about ${siteConfig.name}, a software developer from Bangladesh specializing in Flutter, Android, and web development.`,
  alternates: {
    canonical: `${siteConfig.url}/about`,
  },
};

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t py-14 md:grid-cols-[1fr_2fr]" style={{ borderColor: "var(--bdr)" }}>
      <Reveal>
        <h2 className="text-[2rem]">{label}</h2>
      </Reveal>
      <div>{children}</div>
    </section>
  );
}

export default function AboutPage() {
  const services = [
    { title: "App Development", desc: "Building high-quality cross-platform mobile applications with Flutter and native Android using Kotlin/Java." },
    { title: "Web Development", desc: "Creating modern, responsive web applications with Laravel, React, Next.js, and TypeScript." },
    { title: "Graphic Designing", desc: "Designing clean, user-friendly interfaces and visual assets using Figma and Material Design principles." },
    { title: "Digital Marketing", desc: "Helping businesses grow their online presence through strategic digital marketing solutions." },
  ];

  const experiences = [
    {
      role: "Software Developer",
      company: "Freelance & Open Source",
      period: "2020 - Present",
      description:
        "Building mobile and web applications using Flutter, Laravel, and modern technologies. Contributing to open-source Flutter packages on pub.dev.",
    },
  ];

  const byCategory = Object.entries(
    siteConfig.skills.reduce(
      (acc, skill) => {
        (acc[skill.category] ||= []).push(skill.name);
        return acc;
      },
      {} as Record<string, string[]>,
    ),
  );

  return (
    <div className="page-shell">
      <SectionHeading as="h1" eyebrow={siteConfig.author.location} title="About Me" italic="the short version.">
        <span style={{ color: "var(--fg)" }}>Software developer from Bangladesh.</span>{" "}
        {siteConfig.author.role}
      </SectionHeading>

      <div className="mx-auto mt-20 max-w-6xl px-5 sm:px-8 lg:px-10">
        <Row label="Who I Am">
          <Reveal delay={0.08}>
            <div className="space-y-5 text-[18px] leading-relaxed" style={{ color: "var(--muted-fg)" }}>
              <p className="font-display text-[28px] leading-[1.3]" style={{ color: "var(--fg)" }}>
                I&apos;m Pritom Chaki, a passionate software developer based in Bangladesh. I love coding and app
                development with a passion, and solving challenging problems by working with others to hit deadlines.
              </p>
              <p>
                I specialize in Flutter, Laravel, and mobile app development. Beyond mobile, I work with modern web
                technologies including React, Next.js, and TypeScript. I believe in writing clean, maintainable code
                and continuously improving my skills.
              </p>
              <p>
                I&apos;m an active open-source contributor with Flutter packages published on pub.dev. I enjoy sharing
                knowledge through blog posts and helping other developers learn and grow.
              </p>
            </div>
          </Reveal>
        </Row>

        <Row label="What I Do">
          <RevealGroup
            className="grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2"
            style={{ background: "var(--bdr)", borderColor: "var(--bdr)" }}
          >
            {services.map((item, i) => (
              <RevealItem key={item.title} className="p-6" style={{ background: "var(--card)" }}>
                <p className="font-mono text-[12px]" style={{ color: "var(--hot)" }}>
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="font-display mt-3 text-[26px] leading-tight">{item.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed" style={{ color: "var(--muted-fg)" }}>
                  {item.desc}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Row>

        <Row label="Skills">
          <RevealGroup className="space-y-6">
            {byCategory.map(([category, skills]) => (
              <RevealItem key={category} className="grid gap-3 sm:grid-cols-[9rem_1fr] sm:items-baseline">
                <h3 className="eyebrow">{category}</h3>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill) => (
                    <span key={skill} className="skill-badge">
                      {skill}
                    </span>
                  ))}
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </Row>

        <Row label="Experience">
          <RevealGroup>
            {experiences.map((exp) => (
              <RevealItem key={exp.role} className="card p-6">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
                  <div>
                    <h3 className="font-display text-[28px] leading-tight">{exp.role}</h3>
                    <p className="text-[15px]" style={{ color: "var(--hot)" }}>
                      {exp.company}
                    </p>
                  </div>
                  <p className="font-mono text-[13px]" style={{ color: "var(--muted-fg)" }}>
                    {exp.period}
                  </p>
                </div>
                <p className="mt-4 text-[15px] leading-relaxed" style={{ color: "var(--muted-fg)" }}>
                  {exp.description}
                </p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Row>
      </div>
    </div>
  );
}
