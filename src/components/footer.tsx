"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { siteConfig } from "@/lib/constants";

/* ------------------------------------------------------------------
   "Offline" footer: a locked-off clip of a vintage computer on a hill.
   The "o" in the wordmark is a power button. Every scene change comes
   from the clip; code only adds a scanline, sky glints and the flying
   point of light.
   ------------------------------------------------------------------ */

const CLIP_1080 =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/abdab52e-bb1b-477d-ae7c-26c5f8915433.mp4";
const CLIP_720 =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/15017aa7-135b-471f-a8a1-42a208bc61b2.mp4";
const POSTER =
  "https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/af6deff1-d678-4dc6-ae24-2880b16cdb20.jpg";

// Clip geometry (1920x1080 frame) and timeline (seconds)
const FW = 1920;
const FH = 1080;
const SCREEN = { x0: 806, y0: 505, x1: 1077, y1: 724 };
const DOT_FROM = { x: 945, y: 594 };
const T_BOOT = 0.6;
const T_PICTURE_ON = 1.6;
const T_IDLE = 2.3;
const T_DUSK = 2.7;
const T_NIGHT = 4.4;
const T_COLLAPSE = 4.46;
const T_DOT = 4.72;
const FLIGHT_MS = 780;
const LIT_MS = 900;

type Phase = "dormant" | "booting" | "online" | "shutting" | "offline";

type Glint = { x: number; y: number; size: number; phase: number; speed: number };

const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "About", href: "/about" },
      { label: "Projects", href: "/projects" },
      { label: "Flutter Packages", href: "/flutter-packages" },
    ],
  },
  {
    title: "Writing",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Contact", href: "/contact" },
      { label: "RSS Feed", href: "/rss.xml" },
    ],
  },
  {
    title: "Social Media",
    links: [
      { label: "GitHub", href: siteConfig.links.github, external: true },
      { label: "LinkedIn", href: siteConfig.links.linkedin, external: true },
      { label: "Twitter", href: siteConfig.links.twitter, external: true },
      { label: "Facebook", href: siteConfig.links.facebook, external: true },
    ],
  },
];

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function makeGlints(n: number): Glint[] {
  const out: Glint[] = [];
  let guard = 0;
  while (out.length < n && guard++ < 500) {
    const x = 40 + Math.random() * (FW - 80);
    const y = 40 + Math.random() * 470;
    // keep clear of the computer
    if (x > 720 && x < 1170 && y > 420) continue;
    out.push({
      x,
      y,
      size: 3 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.6 + Math.random() * 1.4,
    });
  }
  return out;
}

export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const skyRef = useRef<HTMLCanvasElement>(null);
  const powerRef = useRef<HTMLButtonElement>(null);
  const powerIconRef = useRef<SVGSVGElement>(null);
  const clickRef = useRef<() => void>(() => {});
  const [offline, setOffline] = useState(false);
  const haloId = useId().replace(/:/g, "");

  useEffect(() => {
    const footer = footerRef.current!;
    const video = videoRef.current!;
    const overlay = overlayRef.current!;
    const sky = skyRef.current!;
    const power = powerRef.current!;
    const powerIcon = powerIconRef.current!;
    const octx = overlay.getContext("2d")!;
    const sctx = sky.getContext("2d")!;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phoneMq = window.matchMedia("(max-width: 760px)");

    let phase: Phase = "dormant";
    let visible = false;
    let arrived = false;
    let sourceSet = false;
    let raf = 0;
    let dotStart = -1;
    let dotDone = false;
    let litStart = -1;
    const glints = makeGlints(22);

    // Poster as a fallback source for the phone sky
    const posterImg = new Image();
    posterImg.src = POSTER;
    posterImg.onload = () => paintSky();

    // ---------- geometry ----------
    let W = 0;
    let H = 0;
    let dpr = 1;
    let map = { s: 1, ox: 0, oy: 0 };

    const measure = () => {
      const fr = footer.getBoundingClientRect();
      const vr = video.getBoundingClientRect();
      W = fr.width;
      H = fr.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      overlay.width = Math.round(W * dpr);
      overlay.height = Math.round(H * dpr);
      // object-fit: cover; object-position: center bottom, inside the video box
      const rx = vr.left - fr.left;
      const ry = vr.top - fr.top;
      const s = Math.max(vr.width / FW, vr.height / FH);
      map = { s, ox: rx + (vr.width - FW * s) / 2, oy: ry + (vr.height - FH * s) };
      paintSky();
    };

    const toPx = (x: number, y: number) => ({ x: map.ox + x * map.s, y: map.oy + y * map.s });

    // ---------- phone sky: the clip's top rows, blurred and stretched ----------
    function paintSky() {
      if (!phoneMq.matches) return;
      const useVideo = video.readyState >= 2 && video.videoWidth > 0;
      const src: CanvasImageSource | null = useVideo ? video : posterImg.complete && posterImg.naturalWidth ? posterImg : null;
      if (!src) return;
      const sw = useVideo ? video.videoWidth : posterImg.naturalWidth;
      const sh = useVideo ? video.videoHeight : posterImg.naturalHeight;
      try {
        sctx.drawImage(src, 0, 0, sw, sh * 0.08, 0, 0, sky.width, sky.height);
      } catch {
        /* not decodable yet */
      }
    }

    // ---------- video control ----------
    const setSource = () => {
      if (sourceSet || reduced) return;
      sourceSet = true;
      video.src = window.matchMedia("(max-width: 900px)").matches ? CLIP_720 : CLIP_1080;
      video.load();
    };

    const boot = () => {
      phase = "booting";
      dotStart = -1;
      dotDone = false;
      video.currentTime = T_BOOT;
      video.play().catch(() => {});
      setOffline(false);
      kick();
    };

    const land = (now: number) => {
      dotDone = true;
      dotStart = -1;
      litStart = now;
    };

    clickRef.current = () => {
      if (reduced || !sourceSet) {
        // No clip: just let the button glow and toggle its state.
        litStart = performance.now();
        setOffline((v) => !v);
        kick();
        return;
      }
      if (phase === "online") {
        phase = "shutting";
        dotStart = -1;
        dotDone = false;
        video.play().catch(() => {});
        setOffline(true);
        kick();
      } else if (phase === "offline" || phase === "dormant") {
        boot();
      }
      // booting / shutting: ignored
    };

    const onEnded = () => {
      if (phase === "shutting") {
        phase = "offline";
        if (!dotDone) land(performance.now());
      }
    };
    const onFrameReady = () => paintSky();
    video.addEventListener("ended", onEnded);
    video.addEventListener("loadeddata", onFrameReady);
    video.addEventListener("seeked", onFrameReady);

    // ---------- drawing ----------
    const drawStar = (x: number, y: number, r: number, a: number) => {
      octx.globalAlpha = a;
      octx.beginPath();
      octx.moveTo(x, y - r);
      octx.quadraticCurveTo(x, y, x + r, y);
      octx.quadraticCurveTo(x, y, x, y + r);
      octx.quadraticCurveTo(x, y, x - r, y);
      octx.quadraticCurveTo(x, y, x, y - r);
      octx.fill();
      octx.globalAlpha = a * 0.5;
      octx.beginPath();
      octx.arc(x, y, r * 0.18, 0, Math.PI * 2);
      octx.fill();
    };

    const tick = (now: number) => {
      raf = 0;
      const t = video.currentTime || 0;

      // timeline
      if (phase === "booting" && t >= T_IDLE) {
        video.pause();
        phase = "online";
      }
      if (phase === "shutting" && !dotDone && dotStart < 0 && t >= T_DOT) {
        if (t > T_DOT + 0.4) land(now); // we were scrolled away: skip the flight
        else dotStart = now;
      }

      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, W, H);
      const secs = now / 1000;

      // scanline on the screen glass while there is a picture
      const pictureOn =
        (phase === "booting" && t >= T_PICTURE_ON) || phase === "online" || (phase === "shutting" && t < T_COLLAPSE);
      if (pictureOn && !reduced) {
        const a = toPx(SCREEN.x0, SCREEN.y0);
        const b = toPx(SCREEN.x1, SCREEN.y1);
        const w = b.x - a.x;
        const h = b.y - a.y;
        octx.save();
        octx.beginPath();
        octx.roundRect(a.x, a.y, w, h, 26 * map.s);
        octx.clip();
        const band = 52 * map.s;
        const p = (secs % 1.8) / 1.8;
        const y = a.y - band + (h + band) * p;
        const flicker = 0.82 + Math.random() * 0.18;
        const g = octx.createLinearGradient(0, y, 0, y + band);
        g.addColorStop(0, "rgba(255,255,255,0)");
        g.addColorStop(0.5, `rgba(255,255,255,${0.1 * flicker})`);
        g.addColorStop(1, "rgba(255,255,255,0)");
        octx.fillStyle = g;
        octx.fillRect(a.x, y, w, band);
        octx.fillStyle = `rgba(255,255,255,${0.015 * Math.random()})`;
        octx.fillRect(a.x, a.y, w, h);
        octx.restore();
      }

      // sky glints: ~10 by day, ~22 at night
      if (!reduced) {
        const night = phase === "offline" ? 1 : clamp01((t - T_DUSK) / (T_NIGHT - T_DUSK));
        const count = Math.round(10 + 12 * night);
        octx.fillStyle = "#fff";
        for (let i = 0; i < count; i++) {
          const gl = glints[i];
          const tw = Math.max(0, Math.sin(gl.phase + secs * gl.speed));
          const alpha = Math.pow(tw, 3) * (0.55 + 0.4 * night);
          if (alpha < 0.02) continue;
          const pt = toPx(gl.x, gl.y);
          if (pt.y < 0 || pt.x < 0 || pt.x > W) continue;
          drawStar(pt.x, pt.y, gl.size * Math.max(0.8, map.s * 1.3) * (0.6 + 0.4 * tw), alpha);
        }
        octx.globalAlpha = 1;
      }

      // the last point of light flies into the power-o
      if (dotStart >= 0) {
        const p = clamp01((now - dotStart) / FLIGHT_MS);
        const e = easeInOutCubic(p);
        const from = toPx(DOT_FROM.x, DOT_FROM.y);
        const fr = footer.getBoundingClientRect();
        const ir = powerIcon.getBoundingClientRect();
        const to = {
          x: ir.left - fr.left + ir.width * (25 / 50),
          y: ir.top - fr.top + ir.height * (38.2 / 62),
        };
        const c = { x: from.x - (from.x - to.x) * 0.2, y: to.y - (from.y - to.y) * 0.08 };
        const x = (1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * c.x + e * e * to.x;
        const y = (1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * c.y + e * e * to.y;
        const k = Math.max(0.9, map.s * 1.6);
        const r = (1.6 + 3.4 * Math.sin(Math.PI * p)) * k;
        const halo = octx.createRadialGradient(x, y, 0, x, y, r * 6);
        halo.addColorStop(0, "rgba(255,255,255,0.75)");
        halo.addColorStop(0.3, "rgba(214,228,255,0.28)");
        halo.addColorStop(1, "rgba(214,228,255,0)");
        octx.fillStyle = halo;
        octx.beginPath();
        octx.arc(x, y, r * 6, 0, Math.PI * 2);
        octx.fill();
        octx.fillStyle = "#fff";
        octx.beginPath();
        octx.arc(x, y, r, 0, Math.PI * 2);
        octx.fill();
        if (p >= 1) land(now);
      }

      // landing glow on the power-o's halo ring
      if (litStart >= 0) {
        const p = clamp01((now - litStart) / LIT_MS);
        power.style.setProperty("--lit", String(0.9 * (1 - p) * (1 - p)));
        if (p >= 1) litStart = -1;
      }

      if (phoneMq.matches && !video.paused) paintSky();

      if (visible && (!reduced || litStart >= 0)) raf = requestAnimationFrame(tick);
    };

    function kick() {
      if (!raf && (visible || litStart >= 0)) raf = requestAnimationFrame(tick);
    }

    // ---------- observers ----------
    const nearIO = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSource();
          nearIO.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    nearIO.observe(footer);

    const visIO = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
    });
    visIO.observe(footer);

    const arriveIO = new IntersectionObserver(
      (entries) => {
        if (arrived || !entries.some((e) => e.isIntersecting)) return;
        arrived = true;
        footer.classList.add("is-in");
        arriveIO.disconnect();
        if (!reduced && phase === "dormant") boot();
      },
      { threshold: 0.35 },
    );
    if (reduced) {
      footer.classList.add("is-in");
    } else {
      footer.classList.add("is-armed");
      arriveIO.observe(footer);
    }

    const ro = new ResizeObserver(measure);
    ro.observe(footer);
    const onPhone = () => measure();
    phoneMq.addEventListener("change", onPhone);
    if (document.fonts) document.fonts.ready.then(measure).catch(() => {});
    measure();

    return () => {
      cancelAnimationFrame(raf);
      nearIO.disconnect();
      visIO.disconnect();
      arriveIO.disconnect();
      ro.disconnect();
      phoneMq.removeEventListener("change", onPhone);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("loadeddata", onFrameReady);
      video.removeEventListener("seeked", onFrameReady);
    };
  }, []);

  let i = 0;
  const rise = () => ({ "--i": i++ }) as React.CSSProperties;

  return (
    <footer ref={footerRef} className="ofl" data-offline={offline || undefined}>
      <canvas ref={skyRef} className="ofl-sky" width={48} height={32} aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ofl-media" src={POSTER} alt="" aria-hidden decoding="async" loading="lazy" />
      <video ref={videoRef} className="ofl-media" muted playsInline preload="none" poster={POSTER} aria-hidden tabIndex={-1} />
      <div className="ofl-tint" aria-hidden />
      <canvas ref={overlayRef} className="ofl-overlay" aria-hidden />

      <div className="ofl-grid">
        <div className="ofl-brand">
          <button
            ref={powerRef}
            type="button"
            className="ofl-power ofl-rise"
            style={rise()}
            aria-pressed={offline}
            aria-label={offline ? "pritom: turn the screen back on" : "pritom: log off"}
            title={offline ? "Back online" : "Log off"}
            onClick={() => clickRef.current()}
          >
            <span aria-hidden>prit</span>
            <svg ref={powerIconRef} className="ofl-o" viewBox="0 0 50 62" aria-hidden>
              <defs>
                <filter id={haloId} x="-60%" y="-60%" width="220%" height="220%">
                  <feGaussianBlur stdDeviation="3.2" />
                </filter>
              </defs>
              <g className="ofl-o-halo" filter={`url(#${haloId})`} stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round">
                <path d="M14.2 22.6 A19 19 0 1 0 35.8 22.6" />
                <path d="M25 6.5 V33" />
              </g>
              <g stroke="currentColor" strokeWidth="4.6" fill="none" strokeLinecap="round">
                <path d="M14.2 22.6 A19 19 0 1 0 35.8 22.6" />
                <path d="M25 6.5 V33" />
              </g>
            </svg>
            <span aria-hidden>m</span>
          </button>
          <p className="ofl-tagline ofl-rise" style={rise()}>
            Software Developer from Bangladesh building mobile and web applications.
          </p>
          <p className="ofl-copy ofl-rise" style={rise()}>
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
        </div>

        {columns.map((col) => (
          <nav key={col.title} className="ofl-col" aria-label={col.title}>
            <h2 className="ofl-heading ofl-rise" style={rise()}>
              {col.title}
            </h2>
            <ul>
              {col.links.map((l) => (
                <li key={l.label} className="ofl-rise" style={rise()}>
                  {l.external ? (
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="wipe-link">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="wipe-link">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
