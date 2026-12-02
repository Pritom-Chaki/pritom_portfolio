"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { siteConfig } from "@/lib/constants";
import { HeroExit } from "./motion";

const HERO_VIDEO =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260530_042513_df96a13b-6155-4f6e-8b93-c9dee66fba08.mp4";

const SENSITIVITY = 0.8;

const REDUCED_MQ = "(prefers-reduced-motion: reduce)";

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(REDUCED_MQ);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED_MQ).matches,
    () => false,
  );
}

function useTypewriter(text: string, speed = 38, startDelay = 600, instant = false) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (instant) return;
    let interval: ReturnType<typeof setInterval> | undefined;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        setCount((c) => {
          if (c >= text.length) {
            clearInterval(interval);
            return c;
          }
          return c + 1;
        });
      }, speed);
    }, startDelay);
    return () => {
      clearTimeout(start);
      if (interval) clearInterval(interval);
    };
  }, [text, speed, startDelay, instant]);

  const shown = instant ? text.length : count;
  return { displayed: text.slice(0, shown), done: shown >= text.length };
}

/** Scrubs the video back and forth with horizontal mouse movement. */
function useMouseScrub(ref: React.RefObject<HTMLVideoElement | null>) {
  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    // Touch screens have no hover: let the clip loop on its own instead.
    if (window.matchMedia("(hover: none)").matches) {
      video.loop = true;
      video.play().catch(() => {});
      return;
    }

    let prevX: number | null = null;
    let targetTime = 0;
    let seeking = false;

    const seek = () => {
      if (!video.duration) return;
      if (Math.abs(video.currentTime - targetTime) < 0.001) return;
      seeking = true;
      video.currentTime = targetTime;
    };

    const onSeeked = () => {
      seeking = false;
      // The pointer kept moving while we were seeking: catch up once.
      if (Math.abs(video.currentTime - targetTime) > 0.01) seek();
    };

    const onMove = (e: MouseEvent) => {
      if (prevX === null) {
        prevX = e.clientX;
        return;
      }
      const delta = e.clientX - prevX;
      prevX = e.clientX;
      if (!video.duration) return;
      const offset = (delta / window.innerWidth) * SENSITIVITY * video.duration;
      targetTime = Math.min(video.duration, Math.max(0, targetTime + offset));
      if (!seeking) seek();
    };

    video.addEventListener("seeked", onSeeked);
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => {
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("mousemove", onMove);
    };
  }, [ref]);
}

const TYPED = siteConfig.author.bio;

const pills: { label: string; href: string }[] = [
  { label: "See my projects", href: "/projects" },
  { label: "Browse Flutter packages", href: "/flutter-packages" },
  { label: "Read the blog", href: "/blog" },
  { label: "Let's work together", href: "/contact" },
];

export function HomeHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();
  const { displayed, done } = useTypewriter(TYPED, 24, 600, reduced);
  const [pillsIn, setPillsIn] = useState(false);
  const [copied, setCopied] = useState(false);

  useMouseScrub(videoRef);

  useEffect(() => {
    const t = setTimeout(() => setPillsIn(true), reduced ? 0 : 400);
    return () => clearTimeout(t);
  }, [reduced]);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(siteConfig.links.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${siteConfig.links.email}`;
    }
  };

  const pillBase =
    "inline-flex items-center justify-center whitespace-nowrap rounded-full border text-[13px] sm:text-[15px] px-4 sm:px-5 py-[0.3em] mx-[0.2em] mb-[0.4em] transition-colors duration-200";

  return (
    <section
      className="relative isolate flex h-[100svh] flex-col justify-end overflow-hidden px-5 pb-12 sm:px-8 md:justify-center md:px-10 md:pb-0"
      style={{ marginTop: "calc(var(--header-h) * -1)", color: "#000" }}
    >
      <video
        ref={videoRef}
        className="absolute inset-0 -z-10 h-full w-full object-cover"
        style={{ objectPosition: "70% center" }}
        src={HERO_VIDEO}
        muted
        playsInline
        preload="auto"
        aria-hidden
        tabIndex={-1}
      />

      <HeroExit className="relative z-10 max-w-xl">
        <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-3 py-1 text-[13px] backdrop-blur-sm">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Available for work
        </p>

        <p
          aria-hidden
          className="pointer-events-none mb-5 select-none sm:mb-6"
          style={{ fontSize: "clamp(18px, 4vw, 26px)", lineHeight: 1.3, filter: "blur(4px)" }}
        >
          Hey there, meet Pritom,
          <br />
          {siteConfig.author.role}
        </p>

        <h1
          className="mb-4 leading-[0.95]"
          style={{ fontFamily: "var(--font-display)", fontSize: "clamp(56px, 9vw, 104px)", letterSpacing: "-0.02em" }}
        >
          {siteConfig.name}
        </h1>

        <p className="mb-5 sm:mb-6" style={{ fontSize: "clamp(17px, 2.6vw, 22px)", lineHeight: 1.4, minHeight: "4.2em" }}>
          <span className="sr-only">{TYPED}</span>
          <span aria-hidden>
            {displayed}
            {!done && (
              <span
                className="ml-[2px] inline-block h-[1.1em] w-[2px] bg-black align-middle"
                style={{ animation: "blink 1s step-end infinite" }}
              />
            )}
          </span>
        </p>

        <div
          className="flex flex-wrap gap-y-1 -mx-[0.2em]"
          style={{
            opacity: pillsIn ? 1 : 0,
            transform: pillsIn ? "translateY(0)" : "translateY(8px)",
            transition: "opacity 0.4s ease, transform 0.4s ease",
          }}
        >
          {pills.map((p) => (
            <Link
              key={p.href}
              href={p.href}
              className={`${pillBase} border-black/10 bg-white text-black hover:bg-black hover:text-white`}
            >
              {p.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={copyEmail}
            className={`${pillBase} gap-2 sm:gap-3 border-black bg-transparent text-black hover:bg-black hover:text-white`}
            aria-label={`Copy email address ${siteConfig.links.email}`}
          >
            <span>
              {copied ? (
                "Copied to clipboard"
              ) : (
                <>
                  Reach me: <span className="underline underline-offset-1">{siteConfig.links.email}</span>
                </>
              )}
            </span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="8" y="8" width="14" height="14" rx="2" />
              <path d="M4 16V4a2 2 0 0 1 2-2h10" />
            </svg>
          </button>
        </div>

        <div className="mt-6 text-[15px]" style={{ opacity: pillsIn ? 1 : 0, transition: "opacity 0.6s ease 0.2s" }}>
          {[
            { href: siteConfig.links.github, label: "GitHub" },
            { href: siteConfig.links.linkedin, label: "LinkedIn" },
            { href: siteConfig.links.twitter, label: "Twitter" },
          ].map((s, i, arr) => (
            <span key={s.label}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="wipe-link hover:opacity-60 transition-opacity">
                {s.label}
              </a>
              {i < arr.length - 1 && ", "}
            </span>
          ))}
        </div>
      </HeroExit>
    </section>
  );
}
