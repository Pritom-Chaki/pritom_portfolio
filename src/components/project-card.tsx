import { Project } from "@/data/projects";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="card flex h-full flex-col p-6">
      <p className="text-[13px]" style={{ color: "var(--muted-fg)" }}>
        {project.role}
      </p>

      <h3 className="font-display mt-3 text-[32px] leading-[1.05]" style={{ color: "var(--fg)" }}>
        {project.title}
      </h3>

      <p className="mt-3 flex-1 text-[15px] leading-relaxed line-clamp-4" style={{ color: "var(--muted-fg)" }}>
        {project.description}
      </p>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {project.techStack.map((tech) => (
          <span key={tech} className="tag">
            {tech}
          </span>
        ))}
      </div>

      {project.links.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-x-4 gap-y-1 pt-4 text-[14px]" style={{ borderTop: "1px solid var(--bdr)" }}>
          {project.links.map((link) => (
            <a
              key={link.label}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="wipe-link"
              style={{ color: "var(--fg)" }}
            >
              {link.label} &#8599;
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
