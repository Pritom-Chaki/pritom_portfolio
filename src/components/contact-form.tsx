"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { RevealGroup, RevealItem } from "./motion";
import { ThankYouDialog } from "./thank-you-dialog";

export function ContactForm() {
  const searchParams = useSearchParams();
  const [source, setSource] = useState("direct");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [sent, setSent] = useState({ open: false, name: "", email: "" });
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const s = searchParams.get("source");
    if (s) setSource(s);
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("loading");
    setErrorMessage("");

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      message: formData.get("message") as string,
      source,
      // Spam checks, see api/contact/route.ts
      contact_ref: formData.get("contact_ref") as string,
      elapsed: Math.round(performance.now()),
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error || "Failed to send message");
      }

      setStatus("idle");
      setSent({ open: true, name: data.name.trim().split(/\s+/)[0], email: data.email });
      form.reset();
    } catch (err) {
      setStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Something went wrong");
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        {/* Hidden from people; only bots fill this in. */}
        <div hidden>
          <input type="text" name="contact_ref" tabIndex={-1} autoComplete="off" aria-label="Leave this empty" />
        </div>

        <RevealGroup className="space-y-5">
          <RevealItem>
            <label htmlFor="name" className="block text-sm font-medium mb-1.5">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              required
              maxLength={100}
              placeholder="Your name"
              className="field"
            />
          </RevealItem>

          <RevealItem>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              required
              maxLength={254}
              placeholder="your@email.com"
              className="field"
            />
          </RevealItem>

          <RevealItem>
            <label htmlFor="message" className="block text-sm font-medium mb-1.5">
              Message
            </label>
            <textarea
              id="message"
              name="message"
              required
              maxLength={5000}
              rows={5}
              placeholder="Your message..."
              className="field resize-y"
            />
          </RevealItem>

          {source !== "direct" && (
            <p className="text-xs" style={{ color: "var(--muted-fg)" }}>
              Source: {source}
            </p>
          )}

          <RevealItem>
            <button type="submit" disabled={status === "loading"} className="btn-primary send-btn" data-sending={status === "loading"}>
              <span>{status === "loading" ? "Sending..." : "Send Message"}</span>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M22 2 11 13M22 2l-7 20-4-9-9-4z" />
              </svg>
            </button>
          </RevealItem>

          {status === "error" && (
            <p role="alert" className="form-error">
              {errorMessage}
            </p>
          )}
        </RevealGroup>
      </form>

      <ThankYouDialog {...sent} onClose={() => setSent((s) => ({ ...s, open: false }))} />
    </>
  );
}
