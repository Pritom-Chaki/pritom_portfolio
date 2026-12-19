"use client";

import { useEffect, useRef } from "react";
import { motion, type Variants } from "framer-motion";
import type { FlutterPackage } from "@/data/flutter-packages";

/* Package cards: three panel styles (chart, assistant, flow) that repeat
   across the grid. Every card is its own size container and all inner
   sizes use --u, one unit of the original design (1/26.42 of a card). */

const EASE_PLACE = [0.16, 1, 0.3, 1] as const;
const EASE_WIPE = [0.24, 0.86, 0.28, 1] as const;

const BARS = [20, 33, 48, 56, 51, 47, 39, 31, 53, 55, 60, 56, 100, 92, 76, 67, 62, 65, 59, 70, 74, 87, 83, 77];

/* ---------------- canvases ---------------- */

function useCanvas(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => {
      const { width: w, height: h } = canvas.getBoundingClientRect();
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      draw(ctx, w, h);
    };
    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [draw]);
  return ref;
}

const SPARKLES = [
  { x: 0.01, y: 0.01, size: 0.5 },
  { x: 0.28, y: 0.26, size: 0.72 },
];
const STAR = [
  [0.5, 0.06], [0.59, 0.41], [0.94, 0.5], [0.59, 0.59],
  [0.5, 0.94], [0.41, 0.59], [0.06, 0.5], [0.41, 0.41],
];

function roundedPolygon(ctx: CanvasRenderingContext2D, pts: number[][], r: number) {
  const n = pts.length;
  const lerp = (a: number[], b: number[], t: number) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const corner = (i: number) => {
    const p = pts[i];
    const prev = pts[(i - 1 + n) % n];
    const next = pts[(i + 1) % n];
    return { p, before: lerp(p, prev, r / 2), after: lerp(p, next, r / 2) };
  };
  ctx.beginPath();
  const first = corner(0);
  ctx.moveTo(first.after[0], first.after[1]);
  for (let i = 1; i <= n; i++) {
    const c = corner(i % n);
    ctx.lineTo(c.before[0], c.before[1]);
    ctx.quadraticCurveTo(c.p[0], c.p[1], c.after[0], c.after[1]);
  }
  ctx.closePath();
}

function drawSparkles(ctx: CanvasRenderingContext2D, w: number, h: number) {
  for (const s of SPARKLES) {
    const size = Math.min(w, h) * s.size;
    const ox = s.x * w;
    const oy = s.y * h;
    roundedPolygon(ctx, STAR.map(([x, y]) => [ox + x * size, oy + y * size]), 0.34);
    ctx.fillStyle = "rgba(255,220,202,.55)";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = Math.max(1.1, size * 0.15);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "rgba(255,255,255,.78)";
    ctx.shadowBlur = size * 0.06;
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
  }
}

const BANDS = [
  { source: [0.08, 0.26], target: [0.29, 0.32], color: "rgba(255,189,144,.60)" },
  { source: [0.23, 0.42], target: [0.3, 0.335], color: "rgba(255,149,80,.70)" },
  { source: [0.5, 0.75], target: [0.32, 0.355], color: "rgba(255,136,64,.82)" },
  { source: [0.69, 0.98], target: [0.33, 0.365], color: "rgba(255,181,128,.54)" },
  { source: [0.39, 0.51], target: [0.31, 0.345], color: "rgba(255,105,0,.96)" },
];
const THREADS = [
  { source: 0.05, target: 0.3, alpha: 0.68 },
  { source: 0.2, target: 0.315, alpha: 0.6 },
  { source: 0.62, target: 0.342, alpha: 0.84 },
  { source: 0.82, target: 0.352, alpha: 0.74 },
  { source: 0.97, target: 0.36, alpha: 0.64 },
];
const HOLD = 0.38;
const APPROACH = 0.74;

function drawFlow(ctx: CanvasRenderingContext2D, w: number, h: number) {
  for (const b of BANDS) {
    const [st, sb] = b.source;
    const [tt, tb] = b.target;
    ctx.beginPath();
    ctx.moveTo(0, h * st);
    ctx.bezierCurveTo(w * HOLD, h * st, w * APPROACH, h * tt, w, h * tt);
    ctx.lineTo(w, h * tb);
    ctx.bezierCurveTo(w * APPROACH, h * tb, w * HOLD, h * sb, 0, h * sb);
    ctx.closePath();
    ctx.fillStyle = b.color;
    ctx.fill();
  }
  ctx.lineWidth = Math.max(0.72, w * 0.0018);
  for (const t of THREADS) {
    ctx.beginPath();
    ctx.moveTo(0, h * t.source);
    ctx.bezierCurveTo(w * HOLD, h * t.source, w * APPROACH, h * t.target, w, h * t.target);
    ctx.strokeStyle = `rgba(255,255,255,${t.alpha})`;
    ctx.stroke();
  }
}

function SparkleIcon() {
  const ref = useCanvas(drawSparkles);
  return <canvas ref={ref} className="pk-magic" aria-hidden />;
}

function FlowChart() {
  const ref = useCanvas(drawFlow);
  return <canvas ref={ref} className="pk-flow" aria-hidden />;
}

/* ---------------- panels ---------------- */

function ChartPanel({ pkg }: { pkg: FlutterPackage }) {
  return (
    <div className="pk-panel" aria-hidden>
      <div className="pk-timeline">
        <span>pub get</span>
        <i />
        <span>build</span>
        <i />
        <span>ship</span>
      </div>
      <div className="pk-bars">
        {BARS.map((h, i) => (
          <i key={i} className={h === 100 ? "pk-bar on" : "pk-bar"} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="pk-chip">{pkg.downloads}</div>
      <div className="pk-axis">
        <span>INSTALL</span>
        <span>IMPORT</span>
        <span>BUILD</span>
        <span>SHIP</span>
      </div>
    </div>
  );
}

function AssistantPanel({ pkg }: { pkg: FlutterPackage }) {
  return (
    <div className="pk-panel" aria-hidden>
      <div className="pk-head">
        <span className="pk-badge">
          <i className="pk-spark" />
        </span>
        <span>pub.dev</span>
      </div>
      <p className="pk-question">How can I add it?</p>
      <div className="pk-prompt">{pkg.description}</div>
      <div className="pk-automate">
        <span className="pk-automate-label">dart pub add</span>
        <SparkleIcon />
      </div>
      <i className="pk-cursor" />
    </div>
  );
}

function FlowPanel({ pkg }: { pkg: FlutterPackage }) {
  const fresh = !/\d/.test(pkg.downloads);
  return (
    <div className="pk-panel pk-panel-flow" aria-hidden>
      <div className="pk-metric">
        <div className="pk-metric-label">Latest version</div>
        <div className="pk-metric-row">
          <strong>v{pkg.version}</strong>
          <span>{fresh ? "★ New release" : `↑ ${pkg.downloads} downloads`}</span>
        </div>
      </div>
      <FlowChart />
      <span className="pk-tag pk-tag-action">Action: Install</span>
      <span className="pk-tag pk-tag-conf">Platform: Flutter · Dart</span>
      <span className="pk-tag pk-tag-path">Source: open on GitHub</span>
    </div>
  );
}

function CoverPanel({ pkg }: { pkg: FlutterPackage }) {
  return (
    <div className="pk-panel pk-panel-cover" aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={pkg.cover} alt="" loading="lazy" decoding="async" />
    </div>
  );
}

const KINDS = [
  { Panel: ChartPanel, icon: "pk-icon-spark" },
  { Panel: AssistantPanel, icon: "pk-icon-flow" },
  { Panel: FlowPanel, icon: "pk-icon-speed" },
] as const;

/* ---------------- card ---------------- */

function cardVariants(i: number) {
  const col = i % 3;
  const primary = col === 1;
  const delay = primary ? 0.06 : 0.245 + (col === 0 ? 0 : 0.085);
  const drift = col === 0 ? 7 : col === 2 ? -7 : 0;
  const v = (from: Variants[string], to: Variants[string]): Variants => ({ hidden: from, show: to });
  return {
    surface: v(
      { opacity: 0, x: drift, y: 16, scale: 0.985 },
      { opacity: 1, x: 0, y: 0, scale: 1, transition: { duration: primary ? 0.96 : 0.9, delay, ease: EASE_PLACE } },
    ),
    panel: v(
      { opacity: 0, scale: 0.994, clipPath: "inset(0% 0% 34% 0%)" },
      {
        opacity: 1,
        scale: 1,
        clipPath: "inset(0% 0% 0% 0%)",
        transition: { duration: 0.72, delay: delay + 0.2, ease: EASE_WIPE },
      },
    ),
    copy: v({ opacity: 0, y: 11 }, { opacity: 1, y: 0, transition: { duration: 0.62, delay: delay + 0.33, ease: EASE_PLACE } }),
    heading: v(
      { opacity: 0, clipPath: "inset(-30% 0% 100% 0%)" },
      { opacity: 1, clipPath: "inset(-30% 0% -30% 0%)", transition: { duration: 0.54, delay: delay + 0.35, ease: EASE_WIPE } },
    ),
    desc: v(
      { opacity: 0, clipPath: "inset(-30% 0% 100% 0%)" },
      { opacity: 1, clipPath: "inset(-30% 0% -30% 0%)", transition: { duration: 0.49, delay: delay + 0.45, ease: EASE_WIPE } },
    ),
    icon: v({ opacity: 0, scale: 0.88 }, { opacity: 1, scale: 1, transition: { duration: 0.4, delay: delay + 0.54, ease: EASE_PLACE } }),
  };
}

function PackageCard({
  pkg,
  index,
  showLinks,
  covers,
}: {
  pkg: FlutterPackage;
  index: number;
  showLinks: boolean;
  covers: boolean;
}) {
  const kind = KINDS[index % KINDS.length];
  const Panel = covers ? CoverPanel : kind.Panel;
  const v = cardVariants(index);
  return (
    <motion.li
      className="pk-item"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.3 }}
      variants={v.surface}
    >
      <article className="pk-card">
        <div className="pk-shell">
          <motion.div className="pk-panel-wrap" variants={v.panel}>
            <Panel pkg={pkg} />
          </motion.div>
          <motion.div className="pk-copy" variants={v.copy}>
            <motion.h3 variants={v.heading}>{pkg.name}</motion.h3>
            <motion.p variants={v.desc}>{pkg.description}</motion.p>
            <motion.span className="pk-corner" variants={v.icon} aria-hidden>
              <i className={kind.icon} />
            </motion.span>
          </motion.div>
          <a
            href={pkg.pubDevLink}
            target="_blank"
            rel="noopener noreferrer"
            className="pk-link"
            aria-label={`${pkg.name} on pub.dev, version ${pkg.version}`}
          />
        </div>
      </article>
      {showLinks && (
        <p className="pk-links">
          <span className="tag">v{pkg.version}</span>
          <a href={pkg.pubDevLink} target="_blank" rel="noopener noreferrer" className="wipe-link">
            pub.dev ↗
          </a>
          <a href={pkg.githubLink} target="_blank" rel="noopener noreferrer" className="wipe-link">
            GitHub ↗
          </a>
        </p>
      )}
    </motion.li>
  );
}

export function PackageCards({
  packages,
  limit,
  showLinks = false,
  covers = false,
}: {
  packages: FlutterPackage[];
  limit?: number;
  showLinks?: boolean;
  /** Show each package's own illustration instead of the three repeating panels. */
  covers?: boolean;
}) {
  const list = typeof limit === "number" ? packages.slice(0, limit) : packages;
  return (
    <ul className="pk-grid" aria-label="Flutter packages">
      {list.map((pkg, i) => (
        <PackageCard key={pkg.name} pkg={pkg} index={i} showLinks={showLinks} covers={covers} />
      ))}
    </ul>
  );
}
