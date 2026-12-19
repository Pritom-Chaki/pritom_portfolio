import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

const LIMITS = { name: 100, email: 254, message: 5000, source: 60 };
const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;

// People need longer than this to fill in the form; scripts usually don't.
const MIN_FILL_MS = 2500;

// Kept in memory, so each server instance counts separately.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function isRateLimited(ip: string) {
  const now = Date.now();
  for (const [key, times] of hits) {
    if (now - times[times.length - 1] > WINDOW_MS) hits.delete(key);
  }
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return true;
  hits.set(ip, [...recent, now]);
  return false;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");

const oneLine = (value: unknown) =>
  text(value).replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, " ").trim();

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const fail = (error: string, status: number) =>
  NextResponse.json({ error }, { status });

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return fail("Invalid request", 400);

  // Hidden field that only bots fill in. Report success so they don't adapt.
  if (text(body.contact_ref)) return NextResponse.json({ success: true });

  const name = oneLine(body.name);
  const email = text(body.email);
  const message = text(body.message);
  const source = oneLine(body.source).slice(0, LIMITS.source) || "direct";

  if (!name || !email || !message) {
    return fail("Name, email, and message are required", 400);
  }
  if (email.length > LIMITS.email || !EMAIL.test(email)) {
    return fail("Please enter a valid email address", 400);
  }
  if (name.length > LIMITS.name) return fail("That name is too long", 400);
  if (message.length > LIMITS.message) {
    return fail(`Please keep your message under ${LIMITS.message} characters`, 400);
  }
  if (typeof body.elapsed !== "number") {
    return fail("Please reload the page and try again", 400);
  }
  if (body.elapsed < MIN_FILL_MS) {
    return fail("That was very quick! Please wait a moment and send again.", 400);
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isRateLimited(ip)) {
    return fail("Too many messages. Please try again in a few minutes.", 429);
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"Portfolio Contact" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_RECEIVE_EMAIL,
      replyTo: email,
      subject: `New Contact from Portfolio${source !== "direct" ? ` (via ${source})` : ""}`,
      text: `Name: ${name}\nEmail: ${email}\nSource: ${source}\n\n${message}`,
      html: `
        <h2>New Contact Message</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Source:</strong> ${escapeHtml(source)}</p>
        <hr />
        <p><strong>Message:</strong></p>
        <p>${escapeHtml(message).replace(/\r?\n/g, "<br>")}</p>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Contact form error:", error);
    return fail("Failed to send message. Please try again later.", 500);
  }
}
