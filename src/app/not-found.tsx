import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70svh] max-w-5xl flex-col items-center justify-center px-5 py-32 text-center">
      <p className="eyebrow">Error 404</p>
      <h1 className="mt-4" style={{ fontSize: "clamp(5rem, 16vw, 11rem)", lineHeight: 0.9 }}>
        4<em>0</em>4
      </h1>
      <p className="mt-6 text-[18px]" style={{ color: "var(--muted-fg)" }}>
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link href="/" className="btn-hot mt-10">
        Go Home
      </Link>
    </div>
  );
}
