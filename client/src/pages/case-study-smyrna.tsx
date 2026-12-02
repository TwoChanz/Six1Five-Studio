import { Link } from "wouter";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import { SEOHead, getCanonicalUrl } from "@/components/seo-head";
import { ImageComparisonSlider } from "@/components/image-comparison-slider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Info } from "lucide-react";

const IMG = "/assets/chaney/case-study";

interface Stat {
  value: string;
  label: string;
}

interface TimelineEntry {
  date: string;
  title: string;
  text: string;
  image?: { src: string; alt: string };
}

interface Deliverable {
  title: string;
  text: string;
}

const stats: Stat[] = [
  { value: "43", label: "flights from Jan 3 to Nov 21, 2026" },
  { value: "37,000+", label: "images captured through October" },
  { value: "~13 ac", label: "of coverage per flight" },
  { value: "~0.7 in", label: "(1.7 cm) per pixel of ground detail at roughly 185 ft altitude" },
];

const timeline: TimelineEntry[] = [
  {
    date: "Jan 3",
    title: "Clearing and rough grading",
    text: "First full-site capture. Ground is cleared and early cut and fill has started, with no building pads yet.",
    image: { src: `${IMG}/ortho-2026-01-03.webp`, alt: "Orthomosaic of the cleared site on January 3, 2026" },
  },
  {
    date: "Feb 5",
    title: "Bulk earthwork",
    text: "Haul routes and a defined central work area show up. Heavy equipment is spread across the site.",
    image: { src: `${IMG}/ortho-2026-02-05.webp`, alt: "Orthomosaic of bulk earthwork on February 5, 2026" },
  },
  {
    date: "Mar 1",
    title: "Pads take shape",
    text: "Graded pad areas and lighter subgrade prep zones appear, along with the first linear trenching.",
    image: { src: `${IMG}/ortho-2026-03-01.webp`, alt: "Orthomosaic of graded pad areas on March 1, 2026" },
  },
  {
    date: "Apr 7 and Apr 20",
    title: "Drainage, pads and access",
    text: "Multiple rectangular pads, installed drainage structures and an active trench network. Material staging is more organized.",
    image: { src: `${IMG}/ortho-2026-04-20.webp`, alt: "Orthomosaic of pads and drainage work on April 20, 2026" },
  },
  {
    date: "Aug 9",
    title: "Foundations (flight 33)",
    text: "Several building slabs are poured and curing with stem walls at the edges. Curb and gutter is in along the interior road, which is graveled but not paved. No framing has started.",
  },
  {
    date: "Oct 25",
    title: "Full 3D capture",
    text: "A combined nadir, oblique and orbit flight, processed into an ortho, elevation model, point cloud and 3D scene. The first rows of buildings are framed through the second floor, with the ground floors sheathed and roof trusses staged on site. The single-story building at the front has its roof shingled and siding on, and the interior road and parking are paved.",
    image: { src: `${IMG}/oblique-2026-10-25.webp`, alt: "Oblique aerial photo of framing progress on October 25, 2026" },
  },
  {
    date: "Nov 21",
    title: "Latest model",
    text: "Reconstructed in RealityScan. The buildings now stand three stories. One block is framed to full height with no roof yet, the next has its roof trusses set, and the buildings at the far end have sheathed roofs.",
    image: { src: `${IMG}/oblique-2026-11-21-b.webp`, alt: "Oblique aerial photo of three-story buildings on November 21, 2026" },
  },
];

const deliverables: Deliverable[] = [
  { title: "Orthomosaic map", text: "A measurable top-down map, delivered as GeoTIFF for CAD and GIS." },
  { title: "Elevation model", text: "A surface model for grade, drainage and cut/fill checks." },
  { title: "Point cloud", text: "A dense colorized 3D point set (LAS)." },
  { title: "3D model", text: "A textured model you can spin and zoom in a browser." },
  { title: "Before and after comparisons", text: "Matched views of the same ground on two dates." },
  { title: "Progress report", text: "A short written summary of what changed since the last flight." },
];

const benefits: Deliverable[] = [
  { title: "A dated record you can point to", text: "When a question comes up months later about when work happened or what the site looked like on a given day, the answer is in the imagery, not in someone's memory." },
  { title: "Progress you can see without a site walk", text: "Owners, lenders and remote stakeholders get the whole site in one view on a regular schedule." },
  { title: "Quantities you can track", text: "Stockpiles and graded areas can be measured flight to flight. With ground control added, those numbers are firm enough for pay applications." },
  { title: "Consistent captures", text: "Because every flight runs the same plan, comparisons line up instead of being eyeballed from different angles." },
];

export default function CaseStudySmyrna() {
  return (
    <div className="min-h-screen bg-[hsl(218,11%,15%)] text-white font-sans">
      <SEOHead
        title="Case Study: An 11-Month Construction Record in Smyrna, TN - Six1Five Studio"
        description="43 drone flights over one ground-up development in Smyrna, TN, from cleared ground to three-story buildings. See what a recurring aerial construction record looks like."
        keywords="construction progress drone, recurring aerial survey, orthomosaic, 3D site model, Smyrna TN, Rutherford County, construction documentation"
        ogImage={`${IMG}/hero.webp`}
        ogType="article"
        canonicalUrl={getCanonicalUrl("/case-studies/smyrna-construction-record")}
      />
      <Navbar />

      <main className="pt-20 pb-16">
        {/* Hero */}
        <section className="container mx-auto px-6 max-w-5xl">
          <Badge className="mb-4 bg-[hsl(199,89%,48%)] text-white">Case Study</Badge>
          <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
            One site, 43 flights, eleven months:{" "}
            <span className="text-[hsl(199,89%,48%)]">a self-initiated construction record in Smyrna, TN</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mb-10">
            Since January 2026 I've flown the same ground-up development in Smyrna, TN, on a near-weekly to
            biweekly cadence, from cleared ground to three-story buildings getting their roofs. This page shows
            what a recurring aerial record looks like and what it can do for a project team.
          </p>
          <img
            src={`${IMG}/hero.webp`}
            alt="Aerial view of the development under construction in Smyrna, TN"
            width={1920}
            height={1080}
            className="w-full rounded-xl border border-gray-700"
          />
        </section>

        {/* About this study */}
        <section className="container mx-auto px-6 max-w-5xl mt-10">
          <div className="flex gap-4 bg-gray-800 border border-gray-700 rounded-xl p-6">
            <Info className="w-6 h-6 text-[hsl(199,89%,48%)] shrink-0 mt-1" aria-hidden="true" />
            <div className="space-y-2 text-gray-300">
              <h2 className="text-lg font-semibold text-white">About this study</h2>
              <p>
                This is a self-initiated study. I'm not working for the owner, developer or any contractor on this
                site, and nobody here is a client. Every flight was flown under Part 107 from public airspace, with
                FAA airspace authorization where the site sits near Smyrna Airport.
              </p>
              <p>
                Measurements shown come from photogrammetry without surveyed ground control, so they're good for
                tracking change over time, not for certified survey use. On a paid job, I add ground control when
                the numbers need to hold up.
              </p>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="container mx-auto px-6 max-w-5xl mt-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-gray-800 border border-gray-700 rounded-xl p-5 text-center">
                <div className="text-3xl font-bold text-[hsl(199,89%,48%)]">{stat.value}</div>
                <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-400 mt-4 text-center">Same flight plan, every time, so captures line up date to date.</p>
        </section>

        {/* Before / after */}
        <section className="container mx-auto px-6 max-w-5xl mt-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-2">Five weeks, side by side</h2>
          <p className="text-gray-400 mb-6">Matched views of the same ground on two dates. Drag the slider to compare March 1 with April 7.</p>
          <ImageComparisonSlider
            beforeImage="/assets/chaney/compare-2026-03-01.webp"
            afterImage="/assets/chaney/compare-2026-04-07.webp"
            beforeLabel="Mar 1"
            afterLabel="Apr 7"
            beforeAlt="Orthomosaic of the site on March 1, 2026"
            afterAlt="Orthomosaic of the site on April 7, 2026"
            aspectRatio={1400 / 1113}
            className="rounded-xl border border-gray-700"
          />
        </section>

        {/* Timeline */}
        <section className="container mx-auto px-6 max-w-5xl mt-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-8">Timeline of captures</h2>
          <ol className="space-y-10 border-l border-gray-700 pl-6">
            {timeline.map((entry) => (
              <li key={entry.date} className="relative">
                <span
                  className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[hsl(199,89%,48%)]"
                  aria-hidden="true"
                />
                <div className="text-sm font-semibold text-[hsl(199,89%,48%)]">{entry.date}, 2026</div>
                <h3 className="text-xl font-semibold mt-1">{entry.title}</h3>
                <p className="text-gray-300 mt-2 max-w-3xl">{entry.text}</p>
                {entry.image && (
                  <img
                    src={entry.image.src}
                    alt={entry.image.alt}
                    loading="lazy"
                    className="mt-4 w-full max-w-3xl max-h-[640px] object-contain rounded-lg border border-gray-700 bg-black"
                  />
                )}
              </li>
            ))}
          </ol>
        </section>

        {/* Deliverables */}
        <section className="container mx-auto px-6 max-w-5xl mt-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">What each flight produces</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {deliverables.map((item) => (
              <div key={item.title} className="bg-gray-800 border border-gray-700 rounded-xl p-5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Benefits */}
        <section className="container mx-auto px-6 max-w-5xl mt-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">What this means for a project team</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {benefits.map((item) => (
              <div key={item.title} className="bg-gray-800 border border-gray-700 rounded-xl p-5">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{item.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="container mx-auto px-6 max-w-5xl mt-16">
          <div className="bg-gray-800 border border-[hsl(199,89%,48%)] rounded-xl p-8 text-center">
            <h2 className="text-2xl font-bold mb-3">Have an active site in Rutherford County or the Nashville area?</h2>
            <p className="text-gray-300 max-w-2xl mx-auto mb-6">
              I can set up the same recurring record for your project, starting with one flight so you can see
              the outputs before committing to a schedule.
            </p>
            <Link href="/#contact">
              <Button className="bg-[hsl(199,89%,48%)] hover:bg-[hsl(199,89%,40%)] text-white">
                Get a quote <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
