import { useEffect, type ReactNode } from "react";
import { Link } from "wouter";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";

import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import { SEOHead, getCanonicalUrl } from "@/components/seo-head";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface GuideSectionLink {
  id: string;
  title: string;
}

export interface GuideSource {
  label: string;
  url: string;
}

interface GuideLayoutProps {
  /** Site path of the guide, for example "/resources/deliverable-formats". */
  path: string;
  badge: string;
  title: string;
  intro: string;
  seoTitle: string;
  seoDescription: string;
  keywords?: string;
  ogImage?: string;
  /** Drives the "In this guide" links. Each id must match a GuideSection. */
  sections: GuideSectionLink[];
  sources: GuideSource[];
  /** Month the facts were last checked, for example "December 2026". */
  checked: string;
  children: ReactNode;
}

/** Page shell for the written guides under /resources: header, contents, sources and contact box. */
export function GuideLayout({
  path,
  badge,
  title,
  intro,
  seoTitle,
  seoDescription,
  keywords,
  ogImage,
  sections,
  sources,
  checked,
  children,
}: GuideLayoutProps) {
  // Opening a guide from the bottom of the Resources page should start at the top.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [path]);

  return (
    <div className="min-h-screen bg-[hsl(218,11%,15%)] text-white font-sans">
      <SEOHead
        title={seoTitle}
        description={seoDescription}
        keywords={keywords}
        ogImage={ogImage}
        ogType="article"
        canonicalUrl={getCanonicalUrl(path)}
      />
      <Navbar />

      <main className="pt-24 pb-16">
        <article className="container mx-auto px-6 max-w-4xl">
          <Link
            href="/resources"
            className="inline-flex items-center gap-2 text-sm text-gray-400 hover:text-white mb-6"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            All resources
          </Link>

          <header>
            <Badge className="mb-4 bg-[hsl(158,64%,32%)] text-white">{badge}</Badge>
            <h1 className="text-3xl md:text-5xl font-bold mb-5 leading-tight">{title}</h1>
            <p className="text-lg md:text-xl text-gray-300">{intro}</p>
          </header>

          <nav aria-label="In this guide" className="mt-8 bg-gray-800 border border-gray-700 rounded-xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-3">In this guide</h2>
            <ol className="grid sm:grid-cols-2 gap-x-8 gap-y-2 list-decimal list-inside text-gray-300">
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="hover:text-white underline-offset-4 hover:underline">
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          {children}

          <section aria-label="Sources" className="mt-16 border-t border-gray-700 pt-6 text-sm text-gray-400">
            <h2 className="font-semibold text-gray-300 mb-2">Sources, checked {checked}</h2>
            <ul className="space-y-1 list-disc list-inside">
              {sources.map((source) => (
                <li key={source.url}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-white"
                  >
                    {source.label}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </article>

        <section className="container mx-auto px-6 max-w-4xl mt-12">
          <div className="bg-gray-800 border border-[hsl(199,89%,48%)] rounded-xl p-8 text-center">
            <h2 className="text-2xl font-bold mb-3">Not sure what your project needs?</h2>
            <p className="text-gray-300 max-w-2xl mx-auto mb-6">
              Send me the site address and what you're trying to decide. I'll tell you what to capture and what it costs.
            </p>
            <Button asChild className="bg-[hsl(199,89%,35%)] hover:bg-[hsl(199,89%,30%)] text-white">
              <a href="/#contact">
                Ask about your site <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

interface GuideSectionProps extends GuideSectionLink {
  children: ReactNode;
}

export function GuideSection({ id, title, children }: GuideSectionProps) {
  return (
    <section id={id} className="mt-14 scroll-mt-24">
      <h2 className="text-2xl md:text-3xl font-bold mb-4">{title}</h2>
      <div className="space-y-4 text-gray-300 leading-relaxed">{children}</div>
    </section>
  );
}

interface GuideNoteProps {
  title: string;
  children: ReactNode;
}

/** Highlighted box for limits and things people often get wrong. */
export function GuideNote({ title, children }: GuideNoteProps) {
  return (
    <aside className="flex gap-4 bg-gray-800 border-l-4 border-[hsl(24,95%,53%)] rounded-r-xl p-5">
      <Info className="w-5 h-5 text-[hsl(24,95%,53%)] shrink-0 mt-1" aria-hidden="true" />
      <div>
        <h3 className="font-semibold text-white mb-1">{title}</h3>
        <div className="space-y-2">{children}</div>
      </div>
    </aside>
  );
}
