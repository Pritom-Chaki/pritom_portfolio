"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

/**
 * Shown after the contact form is sent. A native <dialog>, so the browser
 * handles focus, Esc and the backdrop. Motion lives in globals.css (.ty-*).
 */
export function ThankYouDialog({
  open,
  name,
  email,
  onClose,
}: {
  open: boolean;
  name: string;
  email: string;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="ty-dialog"
      aria-labelledby="ty-title"
      aria-describedby="ty-text"
      onClose={onClose}
      // The inner box fills the dialog, so a click on the dialog itself is the backdrop.
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="ty-box">
        <div className="ty-art" aria-hidden>
          <svg viewBox="0 0 320 210" fill="none" strokeLinejoin="round" strokeLinecap="round">
            <rect x="80" y="78" width="160" height="104" rx="10" fill="#e3ddd0" />
            <path className="ty-flap-open" d="M84 80 160 22l76 58z" fill="#e3ddd0" />
            <g className="ty-letter">
              <rect x="96" y="60" width="128" height="92" rx="6" fill="#fff" />
              <path d="M114 82h58M114 98h92M114 114h76" stroke="#15140f" strokeOpacity=".28" strokeWidth="5" />
            </g>
            <path d="M80 90v82a10 10 0 0 0 10 10h140a10 10 0 0 0 10-10V90l-80 52z" fill="#f5f3ee" />
            <path className="ty-flap-shut" d="M80 86a8 8 0 0 1 8-8h144a8 8 0 0 1 8 8l-80 58z" fill="#fffdf8" stroke="#d8d1c2" strokeWidth="1.5" />
            <g className="ty-seal">
              <circle cx="160" cy="138" r="22" fill="#15140f" />
              <path className="ty-check" pathLength={1} d="m150 139 7 7 13-15" stroke="#fff" strokeWidth="4.5" />
            </g>
          </svg>
        </div>

        <div className="ty-body">
          <h2 id="ty-title" className="ty-title">
            Thank you{name && ","} {name && <em>{name}.</em>}
          </h2>
          <p id="ty-text" className="ty-text">
            Your message is in my inbox. I&apos;ll reply to <strong>{email}</strong> as soon as I can.
          </p>
          <div className="ty-actions">
            <button type="button" className="btn-primary" onClick={() => ref.current?.close()}>
              Done
            </button>
            <Link href="/blog" className="btn-secondary">
              Read the blog
            </Link>
          </div>
        </div>
      </div>
    </dialog>
  );
}
