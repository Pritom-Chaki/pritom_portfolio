import Link from "next/link";
import type { ReactNode } from "react";
import { Reveal } from "./motion";

/**
 * Two-column section head: eyebrow and serif headline (second line italic)
 * on the left, a paragraph and an optional pill on the right.
 */
export function SectionHeading({
  eyebrow,
  title,
  italic,
  children,
  cta,
  as = "h2",
  accent = false,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  children?: ReactNode;
  cta?: { href: string; label: string };
  as?: "h1" | "h2";
  accent?: boolean;
}) {
  const H = as;
  return (
    <div className="sec-head">
      <div>
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
        </Reveal>
        <Reveal delay={0.06}>
          <H className="sec-title">
            {title}
            {italic && (
              <>
                <br />
                <em>{italic}</em>
              </>
            )}
          </H>
        </Reveal>
      </div>
      {(children || cta) && (
        <Reveal delay={0.14} className="sec-aside">
          {children && <div className="sec-body">{children}</div>}
          {cta && (
            <Link href={cta.href} className={accent ? "btn-hot" : "btn-primary"}>
              {cta.label}
            </Link>
          )}
        </Reveal>
      )}
    </div>
  );
}
