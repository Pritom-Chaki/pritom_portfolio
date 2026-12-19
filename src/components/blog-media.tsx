/**
 * Cover image with the "Behind the lens" hover treatment:
 * zoom, dark overlay, a "+" in a circle and four corner brackets.
 */
export function BlogMedia({ src, className = "" }: { src: string; className?: string }) {
  return (
    <div className={`bl-media ${className}`}>
      {/* Decorative: the title sits right beside it. SVG covers gain nothing from next/image. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" />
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
