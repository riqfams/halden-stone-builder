import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import CaseStudyHero from "@/components/CaseStudyHero";
import { ArrowLeft } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Calder Pavilion",
  description:
    "Calder Pavilion, Oslo, Norway · 2023 · Civic. Concept site by Ariq for Halden Stone Builders, a fictional company.",
  alternates: { canonical: "/projects/calder-pavilion" },
};

export default function CalderPavilionPage() {
  return (
    <>
      <Header home={false} />
      <main>
        <CaseStudyHero />

        <section aria-label="Calder Pavilion images" className="gutter-x bg-bg py-16 md:py-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-6">
            <div className="relative aspect-[6/5] overflow-hidden border border-line bg-surface md:col-span-7">
              <Image
                src="/images/calder-pavilion.jpg"
                alt="Calder Pavilion, a timber-and-glass civic pavilion beside the water"
                fill
                sizes="(min-width: 768px) 58vw, 100vw"
                className="object-cover"
              />
            </div>
            <figure className="m-0 flex flex-col gap-3 md:col-span-5 md:self-end">
              <div className="relative aspect-[3/4] overflow-hidden border border-line bg-surface">
                <Image
                  src="/images/story-crew.jpg"
                  alt="Construction crew raising timber columns on the second level of the Calder Pavilion frame"
                  fill
                  sizes="(min-width: 768px) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="text-[13px] text-muted">Fig. 02 — Calder Pavilion, level 2 frame</figcaption>
            </figure>
          </div>

          <div className="mt-12 border-t border-line pt-6 md:mt-16">
            <Link href="/#projects" scroll={false} className="text-link label inline-flex min-h-11 items-center gap-2.5 text-ink! no-underline">
              <ArrowLeft className="text-amber" />
              Back to projects
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
