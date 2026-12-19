import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants";
import { flutterPackages } from "@/data/flutter-packages";
import { SectionHeading } from "@/components/section-heading";
import { PackageCards } from "@/components/package-cards";

export const metadata: Metadata = {
  title: "Flutter Packages",
  description: `Flutter packages published by ${siteConfig.name} on pub.dev. Open-source widgets and utilities for Flutter developers.`,
  alternates: {
    canonical: `${siteConfig.url}/flutter-packages`,
  },
};

export default function FlutterPackagesPage() {
  return (
    <div className="page-shell">
      <SectionHeading
        as="h1"
        eyebrow={`Open source · ${flutterPackages.length} packages`}
        title="Flutter Packages"
        italic="published on pub.dev."
      >
        Open-source Flutter packages I&apos;ve published on pub.dev
      </SectionHeading>

      <div className="mt-16">
        <PackageCards packages={flutterPackages} showLinks covers />
      </div>
    </div>
  );
}
