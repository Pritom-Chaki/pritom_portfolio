import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants";
import { projects } from "@/data/projects";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { RevealGroup, RevealItem } from "@/components/motion";

export const metadata: Metadata = {
  title: "Projects",
  description: `Explore the projects built by ${siteConfig.name}. Mobile apps, web applications, and open-source tools.`,
  alternates: {
    canonical: `${siteConfig.url}/projects`,
  },
};

export default function ProjectsPage() {
  return (
    <div className="page-shell">
      <SectionHeading as="h1" eyebrow={`Projects · ${projects.length}`} title="Projects" italic="from idea to app store.">
        A collection of projects I&apos;ve built, from mobile apps to web applications
      </SectionHeading>

      <RevealGroup className="mx-auto mt-16 grid max-w-6xl gap-5 px-5 sm:grid-cols-2 sm:px-8 lg:grid-cols-3 lg:px-10">
        {projects.map((project) => (
          <RevealItem key={project.title}>
            <ProjectCard project={project} />
          </RevealItem>
        ))}
      </RevealGroup>
    </div>
  );
}
