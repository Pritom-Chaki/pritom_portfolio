"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/constants";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isHome = pathname === "/";
  // On the home page the header floats over the hero video until you scroll.
  const overHero = isHome && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const links = siteConfig.navLinks.filter((l) => l.href !== "/" && l.href !== "/contact");

  return (
    <>
      <header
        className="sticky top-0 z-50 w-full transition-[background-color,border-color,color] duration-300"
        style={{
          height: "var(--header-h)",
          color: overHero ? "#000" : "var(--fg)",
          backgroundColor: overHero ? "transparent" : "color-mix(in srgb, var(--bg) 82%, transparent)",
          backdropFilter: overHero ? "none" : "blur(14px)",
          WebkitBackdropFilter: overHero ? "none" : "blur(14px)",
          borderBottom: `1px solid ${overHero || menuOpen ? "transparent" : "var(--bdr)"}`,
        }}
      >
        <nav className="flex h-full items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label={`${siteConfig.name}, home`}>
            <span className="font-display text-[24px] sm:text-[28px] leading-none tracking-tight">
              Pritom Chaki
            </span>
            <span aria-hidden className="select-none text-[22px] sm:text-[26px] leading-none" style={{ letterSpacing: "-0.02em" }}>
              ✳︎
            </span>
          </Link>

          {/* Desktop: comma-separated links */}
          <div className="hidden md:flex items-center text-[17px] lg:text-[19px]">
            {links.map((link, i) => (
              <span key={link.href}>
                <Link
                  href={link.href}
                  className="wipe-link hover:opacity-60 transition-opacity"
                  aria-current={pathname.startsWith(link.href) ? "page" : undefined}
                >
                  {link.name}
                </Link>
                {i < links.length - 1 && <span aria-hidden>,&nbsp;</span>}
              </span>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-5">
            <Link
              href="/contact"
              className="text-[17px] lg:text-[19px] underline underline-offset-4 decoration-1 hover:opacity-60 transition-opacity"
            >
              Get in touch
            </Link>
            <ThemeToggle />
          </div>

          {/* Mobile */}
          <div className="flex items-center gap-3 md:hidden">
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="flex h-9 w-9 flex-col items-center justify-center gap-[5px]"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              <span
                className="block h-[2px] w-6 bg-current transition-all duration-300"
                style={{ transform: menuOpen ? "translateY(7px) rotate(45deg)" : "none" }}
              />
              <span
                className="block h-[2px] w-6 bg-current transition-all duration-300"
                style={{ opacity: menuOpen ? 0 : 1 }}
              />
              <span
                className="block h-[2px] w-6 bg-current transition-all duration-300"
                style={{ transform: menuOpen ? "translateY(-7px) rotate(-45deg)" : "none" }}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile overlay */}
      <div
        className="fixed inset-0 z-40 flex flex-col justify-center gap-6 px-8 backdrop-blur-sm transition-opacity duration-300 md:hidden"
        style={{
          backgroundColor: "color-mix(in srgb, var(--bg) 96%, transparent)",
          opacity: menuOpen ? 1 : 0,
          pointerEvents: menuOpen ? "auto" : "none",
        }}
        aria-hidden={!menuOpen}
      >
        {siteConfig.navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={() => setMenuOpen(false)}
            tabIndex={menuOpen ? 0 : -1}
            className="font-display text-[40px] leading-none"
            style={{ opacity: pathname === link.href ? 1 : 0.85 }}
          >
            {link.name}
          </Link>
        ))}
        <a
          href={`mailto:${siteConfig.links.email}`}
          tabIndex={menuOpen ? 0 : -1}
          className="mt-4 text-[17px] underline underline-offset-4"
        >
          {siteConfig.links.email}
        </a>
      </div>
    </>
  );
}
