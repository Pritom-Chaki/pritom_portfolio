"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

/* ------------------------------------------------------------------
   Scanner belt: rendered cards drift left through a glowing scanner.
   Right of the line you see the card; at the line it dissolves into
   orange pixels; left of the line the same area shows the plain
   source a machine would read. Hover slows it, drag scrubs it.
   ------------------------------------------------------------------ */

export type BeltItem = {
  id: string;
  href: string;
  external?: boolean;
  label: string;
  url: string;
  code: string;
  card: ReactNode;
};

const PALETTE = ["#FF4A12", "#FF5A1F", "#FF6B2C", "#FF8A3D", "#FFB06A", "#FFD9B5", "#FFF3E6"];
const CELL = 3;
const TOP = 70;

const tokens = (chars: number) => Math.max(1, Math.round(chars / 4));
const fmt = (n: number) => n.toLocaleString("en-US");

function hash(a: number, b: number, c: number) {
  let h = (Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(c, 2147483647)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

type Spark = { x: number; y: number; vx: number; vy: number; size: number; life: number; color: string };

/** Scanner position as a fraction of the belt width (matches .belt-scan left in CSS). */
const SCAN_X = 0.3;

export function ScannerBelt({ items, ariaLabel }: { items: BeltItem[]; ariaLabel: string }) {
  const beltRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  // The belt needs at least four cards to wrap seamlessly; repeat if short.
  const list: (BeltItem & { copy: boolean })[] = [];
  while (list.length < Math.max(4, items.length)) {
    for (const it of items) {
      list.push({ ...it, copy: list.length >= items.length });
      if (list.length >= Math.max(4, items.length)) break;
    }
  }

  useEffect(() => {
    const belt = beltRef.current!;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const cards = Array.from(belt.querySelectorAll<HTMLElement>(".belt-card"));
    const codes = Array.from(belt.querySelectorAll<HTMLElement>(".belt-code"));
    const metas = Array.from(belt.querySelectorAll<HTMLElement>(".belt-code-meta"));
    const n = cards.length;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Real token estimates (~4 chars per token): rendered card markup vs. plain source.
    const original = cards.map((c) => tokens(c.outerHTML.length));
    const distilled = codes.map((c) => tokens(c.querySelector(".belt-code-html")?.textContent?.length ?? 0));
    const saved = original.map((o, i) => Math.max(0, o - distilled[i]));
    metas.forEach((m, i) => {
      m.textContent = `<!-- distilled: ${fmt(distilled[i])} tokens -->\n<!-- original: ${fmt(original[i])} tokens -->\n<!-- ${m.dataset.url} -->`;
    });

    let W = 0, H = 0, cw = 0, ch = 0, gap = 0, span = 0, period = 0, Lx = 0, dpr = 1, radius = 0;
    let off = 0;
    let started = false;

    const measure = () => {
      W = belt.clientWidth;
      H = belt.clientHeight;
      cw = cards[0].offsetWidth;
      ch = cards[0].offsetHeight;
      gap = parseFloat(getComputedStyle(belt).columnGap) || 0;
      radius = parseFloat(getComputedStyle(cards[0]).borderTopRightRadius) || 0;
      span = cw + gap;
      period = span * n;
      Lx = W * SCAN_X; // scanner sits 30% in: code on the left, design on the right
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      if (!started) {
        off = Lx - 0.62 * cw;
        started = true;
      }
    };

    // ---------- motion state ----------
    const auto = () => (reduced ? 0 : -0.075 * window.innerWidth);
    let vel = auto();
    let hover = 0;
    let hoverTarget = 0;
    let focusHold = false;
    let dragging = false;
    let pointerId = -1;
    let lastX = 0;
    let lastT = 0;
    let moved = 0;
    let suppressClick = false;
    let sparks: Spark[] = [];
    let crossing = -1;
    let shown = 0;
    let raf = 0;
    let last = performance.now();
    let visible = false;

    const mod = (a: number, m: number) => ((a % m) + m) % m;

    // ---------- input ----------
    const onEnter = () => (hoverTarget = 1);
    const onLeave = () => (hoverTarget = 0);
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastT = performance.now();
      moved = 0;
      vel = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const now = performance.now();
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      moved += Math.abs(dx);
      if (moved > 5 && !belt.hasPointerCapture(pointerId)) {
        belt.setPointerCapture(pointerId);
        belt.classList.add("is-dragging");
      }
      off += dx;
      vel = (dx / Math.max(8, now - lastT)) * 1000 * 0.8 + vel * 0.2;
      lastT = now;
      kick();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      if (moved > 5) suppressClick = true;
      if (belt.hasPointerCapture(pointerId)) belt.releasePointerCapture(pointerId);
      belt.classList.remove("is-dragging");
    };
    const onClick = (e: MouseEvent) => {
      if (suppressClick) {
        e.preventDefault();
        e.stopPropagation();
        suppressClick = false;
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        vel += -e.deltaX * 6;
        kick();
      }
    };
    // Keyboard users: bring the focused card to the right of the line and hold it.
    const onFocusIn = (e: FocusEvent) => {
      const i = cards.indexOf((e.target as HTMLElement).closest(".belt-card") as HTMLElement);
      if (i < 0) return;
      off = Lx + 30 - i * span;
      vel = 0;
      focusHold = true;
      kick();
    };
    const onFocusOut = () => (focusHold = false);

    belt.addEventListener("pointerenter", onEnter);
    belt.addEventListener("pointerleave", onLeave);
    belt.addEventListener("pointerdown", onDown);
    belt.addEventListener("pointermove", onMove);
    belt.addEventListener("pointerup", onUp);
    belt.addEventListener("pointercancel", onUp);
    belt.addEventListener("click", onClick, true);
    belt.addEventListener("wheel", onWheel, { passive: false });
    belt.addEventListener("focusin", onFocusIn);
    belt.addEventListener("focusout", onFocusOut);

    // ---------- drawing ----------
    const drawFx = (i: number, x: number, cut: number, t: number) => {
      // 1. haze
      const hw = Math.min(150, x + cw - Lx);
      if (hw > 0) {
        const g = ctx.createLinearGradient(Lx, 0, Lx + 150, 0);
        g.addColorStop(0, "rgba(255,96,40,0.42)");
        g.addColorStop(1, "rgba(255,96,40,0)");
        ctx.fillStyle = g;
        ctx.fillRect(Lx, TOP, hw, ch);
      }

      // 2. dithered particles fixed to the card surface
      const R = 0.3 * cw;
      const rows = Math.ceil(ch / CELL);
      const g0 = Math.floor(cut / CELL);
      const g1 = Math.floor(Math.min(cw, cut + R) / CELL);
      const tick = Math.floor(t * 9) + 97;
      for (let gx = g0; gx <= g1; gx++) {
        const sx = x + gx * CELL;
        const d = sx - Lx;
        if (d < 0 || d > R) continue;
        const p = Math.pow(1 - d / R, 1.7);
        for (let row = -5; row < rows + 5; row++) {
          let thr: number;
          if (row >= 0 && row < rows) thr = p * 0.92;
          else {
            const dist = row < 0 ? -row : row - rows + 1;
            thr = p * 0.16 * (1 - dist / 6);
          }
          if (hash(gx, row, i) >= thr) continue;
          if (!reduced && hash(gx, row, tick) < 0.22) continue;
          const h2 = hash(row, gx, i + 31);
          ctx.fillStyle = d < 10 ? PALETTE[4 + Math.floor(h2 * 3)] : PALETTE[Math.floor(h2 * h2 * 7)];
          const size = 1.1 + h2 * 1.7;
          const jx = reduced ? 0 : (hash(gx, row, i + 7) - 0.5) * 1.6;
          const jy = reduced ? 0 : (hash(row, gx, i + 13) - 0.5) * 1.6;
          ctx.fillRect(sx + jx, TOP + row * CELL + jy, size, size);
        }
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      hover += (hoverTarget - hover) * Math.min(1, dt * 4);
      const target = focusHold ? 0 : auto() * (1 - 0.65 * hover);
      if (!dragging) {
        vel += (target - vel) * (1 - Math.exp(-2.2 * dt));
        off += vel * dt;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      let cross = -1;
      let progress = 0;
      for (let i = 0; i < n; i++) {
        const x = mod(off + i * span + span, period) - span;
        const cut = Math.min(cw, Math.max(0, Lx - x));
        const card = cards[i];
        const code = codes[i];
        const tf = `translate3d(${x.toFixed(2)}px,0,0)`;
        card.style.transform = tf;
        code.style.transform = tf;
        if (cut > 0) {
          card.style.clipPath = `inset(0 0 0 ${cut}px round 0 ${radius}px ${radius}px 0)`;
          const mask = `linear-gradient(90deg, transparent ${cut}px, #000 ${cut + 26}px)`;
          card.style.maskImage = mask;
          card.style.webkitMaskImage = mask;
          card.style.visibility = cut >= cw ? "hidden" : "visible";
          code.style.clipPath = `inset(0 ${cw - cut}px 0 0)`;
          code.style.visibility = "visible";
        } else {
          card.style.clipPath = "";
          card.style.maskImage = "";
          card.style.webkitMaskImage = "";
          card.style.visibility = "visible";
          code.style.visibility = "hidden";
        }
        if (cut > 0 && x + cw > Lx) drawFx(i, x, cut, t);
        if (cut > 0 && cut < cw) {
          cross = i;
          progress = cut / cw;
        }
      }

      // 3. free sparks
      if (cross >= 0 && !reduced) {
        for (let k = 0; k < 3; k++) {
          if (Math.random() > 0.7) continue;
          sparks.push({
            x: Lx + Math.random() * 30,
            y: TOP - 10 + Math.random() * (ch + 20),
            vx: -30 + Math.random() * 70 + vel * 0.6,
            vy: (Math.random() - 0.5) * 50,
            size: 0.8 + Math.random() * 1.8,
            life: 0.3 + Math.random() * 0.8,
            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          });
        }
      }
      sparks = sparks.filter((s) => (s.life -= dt) > 0);
      for (const s of sparks) {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = Math.min(1, s.life * 2.2);
        ctx.fillStyle = s.color;
        ctx.fillRect(s.x, s.y, s.size, s.size);
      }
      ctx.globalAlpha = 1;

      // counter
      if (cross >= 0) {
        const goal = Math.round(saved[cross] * progress);
        if (cross !== crossing) {
          crossing = cross;
          shown = goal;
          if (pctRef.current) {
            pctRef.current.textContent = `${Math.round((saved[cross] / original[cross]) * 100)}% less`;
          }
        } else {
          shown += (goal - shown) * Math.min(1, dt * 14);
        }
        if (numRef.current) numRef.current.textContent = `−${fmt(Math.round(shown))}`;
      }

      if (visible) raf = requestAnimationFrame(frame);
    };

    function kick() {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    }

    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
    });
    io.observe(belt);
    const ro = new ResizeObserver(() => {
      measure();
      kick();
    });
    ro.observe(belt);
    measure();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      belt.removeEventListener("pointerenter", onEnter);
      belt.removeEventListener("pointerleave", onLeave);
      belt.removeEventListener("pointerdown", onDown);
      belt.removeEventListener("pointermove", onMove);
      belt.removeEventListener("pointerup", onUp);
      belt.removeEventListener("pointercancel", onUp);
      belt.removeEventListener("click", onClick, true);
      belt.removeEventListener("wheel", onWheel);
      belt.removeEventListener("focusin", onFocusIn);
      belt.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  return (
    <div ref={beltRef} className="belt" role="region" aria-label={ariaLabel}>
      <div className="belt-codes" aria-hidden>
        {list.map((it, i) => (
          <div key={`${it.id}-code-${i}`} className="belt-code">
            <pre className="belt-code-html">{it.code}</pre>
            <pre className="belt-code-meta" data-url={it.url}>
              {`<!-- distilled: ${fmt(tokens(it.code.length))} tokens -->\n<!-- original: … tokens -->\n<!-- ${it.url} -->`}
            </pre>
          </div>
        ))}
      </div>

      <div className="belt-cards">
        {list.map((it, i) => {
          const common = {
            className: "belt-card",
            draggable: false,
            "aria-label": it.label,
            "aria-hidden": it.copy || undefined,
            tabIndex: it.copy ? -1 : undefined,
          };
          return it.external ? (
            <a key={`${it.id}-${i}`} href={it.href} target="_blank" rel="noopener noreferrer" {...common}>
              {it.card}
            </a>
          ) : (
            <Link key={`${it.id}-${i}`} href={it.href} {...common}>
              {it.card}
            </Link>
          );
        })}
      </div>

      <canvas ref={canvasRef} className="belt-fx" aria-hidden />

      <div className="belt-scan" aria-hidden>
        <b />
        <i />
      </div>

      <div className="belt-badge" aria-hidden>
        <span className="belt-badge-label">Token reduction</span>
        <span className="belt-badge-pill">
          <span ref={numRef} className="belt-badge-num">
            {"−0"}
          </span>
          <span ref={pctRef} className="belt-badge-pct">
            0% less
          </span>
        </span>
      </div>
    </div>
  );
}
