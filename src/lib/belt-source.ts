import type { Project } from "@/data/projects";

/* Plain, token-light source for each belt card: what a machine reads. */

function wrap(text: string, width = 38, maxLines = 5): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    if ((line + " " + w).trim().length > width) {
      lines.push(line.trim());
      line = w;
    } else {
      line += " " + w;
    }
  }
  if (line.trim()) lines.push(line.trim());
  if (lines.length > maxLines) {
    const cut = lines.slice(0, maxLines);
    cut[maxLines - 1] = cut[maxLines - 1].replace(/[,.;:]?$/, "…");
    return cut;
  }
  return lines;
}

const indent = (lines: string[], n: number) => lines.map((l) => " ".repeat(n) + l);

export function projectSource(p: Project): string {
  return [
    `<article class="project">`,
    `  <h1>${p.title}</h1>`,
    `  <p class="role">${p.role}</p>`,
    `  <p>`,
    ...indent(wrap(p.description), 4),
    `  </p>`,
    `  <h2>Stack</h2>`,
    `  <ul>`,
    ...p.techStack.slice(0, 5).map((t) => `    <li>${t}</li>`),
    `  </ul>`,
    ...p.links.slice(0, 3).map((l) => `  <a href="${new URL(l.url).hostname}">${l.label}</a>`),
    `</article>`,
  ].join("\n");
}

