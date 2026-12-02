"use client";

import { useEffect, useRef } from "react";

/**
 * Looping muted video with the "Behind the lens" hover treatment:
 * zoom, dark overlay, a "+" in a circle and four corner brackets.
 * It only plays while on screen, and stays still for reduced motion.
 */
export function BlogMedia({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.removeAttribute("autoplay");
      video.pause();
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.15 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <div className={`bl-media ${className}`}>
      <video ref={ref} src={src} autoPlay loop muted playsInline preload="metadata" aria-hidden tabIndex={-1} />
      <span className="bl-media-shade" aria-hidden />
      <span className="bl-media-plus" aria-hidden>
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </span>
      <span className="bl-corner tl" aria-hidden />
      <span className="bl-corner tr" aria-hidden />
      <span className="bl-corner bl" aria-hidden />
      <span className="bl-corner br" aria-hidden />
    </div>
  );
}
