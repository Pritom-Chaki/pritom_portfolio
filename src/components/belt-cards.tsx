import type { Project } from "@/data/projects";

/* Mini web pages that ride the scanner belt. Everything inside is sized
   in cqw (1cqw = 1% of the card width), so each card is a true scaled page. */

const CDN = "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P";
export const PHOTOS = {
  dunes: `${CDN}/0e201fcd-ffc0-46a0-bd06-faa07bf0e84b.webp`,
  foundry: `${CDN}/e80ba08d-d7b6-4b27-b0cd-8d0ad09c788c.webp`,
  mineral: `${CDN}/2bebad68-8177-446a-9550-d64074166364.webp`,
  mesa: `${CDN}/62b0d7c1-3eb7-44bd-9b19-57b975fb250f.webp`,
  fire: `${CDN}/156ff74d-ee37-4443-8f3a-11ae2095ed4c.webp`,
  saltflat: `${CDN}/7b6ad638-89ec-4dec-be74-d36fbff3ea53.webp`,
};

const PROJECT_PHOTOS = [PHOTOS.fire, PHOTOS.dunes, PHOTOS.mineral, PHOTOS.foundry, PHOTOS.mesa, PHOTOS.saltflat];

function KNav({ menu, active = 0, brand = "Pritom" }: { menu: string[]; active?: number; brand?: string }) {
  return (
    <div className="kc-nav">
      <span className="kc-logo">
        <span aria-hidden className="kc-mark">
          ✳︎
        </span>
        {brand}
      </span>
      <span className="kc-menu">
        {menu.map((m, i) => (
          <span key={m} className={i === active ? "on" : undefined}>
            {m}
          </span>
        ))}
      </span>
    </div>
  );
}

/** Last word of a title set in italic, the way the hero headlines do it. */
function SerifTitle({ text }: { text: string }) {
  const words = text.split(" ");
  if (words.length < 2) return <>{text}</>;
  const lastWord = words.pop();
  return (
    <>
      {words.join(" ")} <em>{lastWord}</em>
    </>
  );
}

/* ---------------- Projects: photo page with a ruled spec list ---------------- */

export function ProjectBeltCard({ project, index }: { project: Project; index: number }) {
  const photo = PROJECT_PHOTOS[index % PROJECT_PHOTOS.length];
  const ships = project.links.map((l) => l.label).join(" · ") || "Private";
  return (
    <div className="kc kc-photo" style={{ backgroundColor: "#140C08" }}>
      <div className="kc-bg" style={{ backgroundImage: `url(${photo})`, filter: "blur(0.6cqw)", transform: "scale(1.06)" }} />
      <div
        className="kc-veil"
        style={{ background: "linear-gradient(180deg, rgba(20,10,4,.55), rgba(20,10,4,.15) 38%, rgba(20,10,4,.72))" }}
      />
      <KNav menu={["Work", "Stack", "Contact"]} />
      <p className="kc-kicker" style={{ position: "absolute", left: "4.4cqw", top: "19%" }}>
        {project.role}
      </p>
      <p className="kc-lede" style={{ position: "absolute", left: "4.4cqw", top: "26%", width: "52cqw" }}>
        {project.description}
      </p>
      <h3 className="kc-serif kc-display" style={{ position: "absolute", left: "4.4cqw", bottom: "6cqw", width: "54cqw" }}>
        <SerifTitle text={project.title} />
      </h3>
      <dl className="kc-specs" style={{ position: "absolute", right: "4.4cqw", bottom: "6cqw", width: "30cqw" }}>
        <div>
          <dt>Stack</dt>
          <dd>{project.techStack.slice(0, 2).join(", ")}</dd>
        </div>
        <div>
          <dt>Ships on</dt>
          <dd>{ships}</dd>
        </div>
        <div>
          <dt>Details</dt>
          <dd>Open ↗</dd>
        </div>
      </dl>
    </div>
  );
}

