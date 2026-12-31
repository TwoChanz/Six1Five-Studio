import { Link } from "wouter";

import {
  GuideLayout,
  GuideNote,
  GuideSection,
  type GuideSectionLink,
  type GuideSource,
} from "@/components/guide-layout";
import { ImageComparisonSlider } from "@/components/image-comparison-slider";

interface Marker {
  /** Position on the picture, in percent from the top left. */
  x: number;
  y: number;
  title: string;
  text: string;
}

interface PixelExample {
  src: string;
  alt: string;
  title: string;
  text: string;
}

const PATH = "/resources/understanding-orthomosaics";
const GUIDE_IMG = "/assets/guides";

const sections: GuideSectionLink[] = [
  { id: "what-it-is", title: "What an orthomosaic is" },
  { id: "how-to-read", title: "How to read one" },
  { id: "pixel-size", title: "How much detail you get" },
  { id: "how-to-measure", title: "How to measure on it" },
  { id: "what-not-to-measure", title: "What not to measure" },
  { id: "compare-dates", title: "How to compare two dates" },
];

const markers: Marker[] = [
  { x: 45.5, y: 30, title: "Concrete work", text: "A small foundation, laid out in sections. You can measure its length and width." },
  { x: 61, y: 73.5, title: "Trenches filled with stone", text: "Once a slab covers these, a dated map like this is an easy way to see where they ran." },
  { x: 17, y: 30, title: "Stored pipe", text: "Black and teal bundles. The map shows what was on site that day, and how much space it took." },
  { x: 36.5, y: 83, title: "An excavator and its shadow", text: "Shadows tell you which way the sun was. Don't mistake a shadow for a hole or a wet spot." },
  { x: 84, y: 64, title: "A parked trailer", text: "If you know an object's real length, it makes a quick check on the scale of the map." },
  { x: 95.5, y: 84, title: "A power pole that almost vanished", text: "Its shadow is clear, but the pole is nearly gone. Thin, tall things don't map well." },
];

const pixelExamples: PixelExample[] = [
  {
    src: `${GUIDE_IMG}/pixel-size-fine.webp`,
    alt: "Sharp view of a foundation, pipe bundles and parked cars",
    title: "Small pixels",
    text: "You can count pipe bundles and see the form boards.",
  },
  {
    src: `${GUIDE_IMG}/pixel-size-medium.webp`,
    alt: "The same view with pixels four times larger, slightly blocky",
    title: "Pixels 4 times larger",
    text: "You can still find the cars and the foundation. Fine edges are gone.",
  },
  {
    src: `${GUIDE_IMG}/pixel-size-coarse.webp`,
    alt: "The same view with pixels ten times larger, only colored squares remain",
    title: "Pixels 10 times larger",
    text: "Something gray is there. That's all you can say.",
  },
];

const sources: GuideSource[] = [
  { label: "Esri: true orthophotos and traditional orthophotos", url: "https://www.esri.com/arcgis-blog/products/arcgisrealitystudio/mapping/true-orthophotos-vs-traditional-orthophotos-why-do-pixels-matter-in-the-age-of-ai" },
  { label: "Pix4D support: relative and absolute accuracy", url: "https://support.pix4d.com/hc/en-us/articles/202558889" },
  { label: "Google Earth Help: measure distances and areas", url: "https://support.google.com/earth/answer/148134" },
  { label: "Google Earth Help: import a GeoTIFF", url: "https://support.google.com/earth/answer/176685?hl=en" },
  { label: "QGIS manual: measuring", url: "https://docs.qgis.org/3.44/en/docs/user_manual/map_views/map_view.html" },
];

const linkClass = "text-[hsl(199,89%,58%)] underline underline-offset-4 hover:text-white";

/** One camera seeing a building at an angle, next to a map that looks straight down everywhere. */
function ViewDiagrams() {
  const ground = <rect x="0" y="180" width="320" height="40" fill="hsl(24,30%,28%)" />;
  const building = <rect x="206" y="112" width="54" height="68" fill="hsl(215,12%,52%)" />;
  return (
    <div className="grid sm:grid-cols-2 gap-5">
      <figure>
        <svg
          viewBox="0 0 320 220"
          role="img"
          aria-label="One camera above the ground. Its view spreads out, so it sees the side of a building."
          className="w-full rounded-xl border border-gray-700 bg-gray-900"
        >
          {ground}
          {building}
          {/* The wall that faces the camera */}
          <rect x="202" y="112" width="6" height="68" fill="hsl(24,95%,53%)" />
          <rect x="146" y="22" width="28" height="14" rx="3" fill="hsl(215,15%,78%)" />
          {[20, 90, 160, 202].map((x) => (
            <line key={x} x1="160" y1="36" x2={x} y2={x === 202 ? 146 : 180} stroke="hsl(199,89%,58%)" strokeWidth="2" />
          ))}
          <line x1="160" y1="36" x2="233" y2="112" stroke="hsl(199,89%,58%)" strokeWidth="2" />
        </svg>
        <figcaption className="mt-2 text-sm text-gray-400">
          <strong className="text-white">One photo.</strong> The view spreads out from one point, so the building shows
          its side and seems to lean.
        </figcaption>
      </figure>
      <figure>
        <svg
          viewBox="0 0 320 220"
          role="img"
          aria-label="Many parallel lines going straight down to the ground and to the roof of the building."
          className="w-full rounded-xl border border-gray-700 bg-gray-900"
        >
          {ground}
          {building}
          {[20, 55, 90, 125, 160, 195, 233, 270, 300].map((x) => (
            <line
              key={x}
              x1={x}
              y1="24"
              x2={x}
              y2={x === 233 ? 112 : 180}
              stroke="hsl(199,89%,58%)"
              strokeWidth="2"
            />
          ))}
        </svg>
        <figcaption className="mt-2 text-sm text-gray-400">
          <strong className="text-white">An orthomosaic.</strong> Every spot is shown as if you were straight above it, so
          the scale is the same across the map.
        </figcaption>
      </figure>
    </div>
  );
}

function NumberedMap() {
  return (
    <div>
      <figure>
        <div className="relative overflow-hidden rounded-xl border border-gray-700">
          <img
            src={`${GUIDE_IMG}/ortho-reading.webp`}
            alt="Orthomosaic of a construction site in Smyrna, TN on April 7, 2026, with six numbered spots"
            width={1050}
            height={950}
            loading="lazy"
            className="w-full h-auto"
          />
          {markers.map((marker, index) => (
            <span
              key={marker.title}
              aria-hidden="true"
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-[hsl(24,95%,53%)] text-black border-2 border-white flex items-center justify-center text-xs sm:text-sm font-bold"
              style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
            >
              {index + 1}
            </span>
          ))}
        </div>
        <figcaption className="mt-2 text-sm text-gray-400">
          Part of an orthomosaic from April 7, 2026. It comes from my self-initiated study of a site in Smyrna, TN. The
          site isn't a client.
        </figcaption>
      </figure>
      <ol className="mt-6 grid sm:grid-cols-2 gap-4">
        {markers.map((marker, index) => (
          <li key={marker.title} className="flex gap-3 bg-gray-800 border border-gray-700 rounded-xl p-4">
            <span className="shrink-0 w-7 h-7 rounded-full bg-[hsl(24,95%,53%)] text-black flex items-center justify-center text-sm font-bold">
              {index + 1}
            </span>
            <div>
              <h3 className="font-semibold text-white">{marker.title}</h3>
              <p className="text-sm mt-1">{marker.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function GuideUnderstandingOrthomosaics() {
  return (
    <GuideLayout
      path={PATH}
      badge="Illustrated guide"
      title="Understanding orthomosaics"
      intro="What you're looking at, how to measure on it, and where it can fool you. The pictures come from a real site."
      seoTitle="What Is an Orthomosaic? How to Read and Measure One - Six1Five Studio"
      seoDescription="An illustrated guide to drone orthomosaics: what they are, how to read and measure one in free software, what not to measure, and how to compare two dates."
      keywords="orthomosaic, what is an orthomosaic, measure orthomosaic, drone map, GeoTIFF Google Earth, ground sample distance"
      ogImage={`${GUIDE_IMG}/ortho-reading.webp`}
      sections={sections}
      sources={sources}
      checked="December 2026"
    >
      <GuideSection {...sections[0]}>
        <p>
          An orthomosaic is one top-down map made from many overlapping drone photos. Software finds the same points in
          several photos, works out the shape of the site, then flattens everything to a straight-down view with one
          scale.
        </p>
        <p>That last step is what makes it a map. You can't measure well on a single photo, because the view spreads out from the camera.</p>
        <ViewDiagrams />
      </GuideSection>

      <GuideSection {...sections[1]}>
        <p>Start with the big shapes: roads, building pads and the site entrance. Then look at these.</p>
        <NumberedMap />
      </GuideSection>

      <GuideSection {...sections[2]}>
        <p>
          Detail comes down to pixel size, also called ground sample distance or GSD. It's how much real ground one pixel
          covers. In my Smyrna study, one pixel covers about 0.7 inch. Here's one spot at three pixel sizes.
        </p>
        <div className="grid sm:grid-cols-3 gap-5">
          {pixelExamples.map((example) => (
            <figure key={example.src}>
              <img
                src={example.src}
                alt={example.alt}
                width={960}
                height={600}
                loading="lazy"
                className="w-full h-auto rounded-xl border border-gray-700"
              />
              <figcaption className="mt-2 text-sm text-gray-400">
                <strong className="text-white">{example.title}.</strong> {example.text}
              </figcaption>
            </figure>
          ))}
        </div>
        <p>
          An object needs to be several pixels wide before you can tell what it is. If you need to see something small,
          such as anchor bolts or cracks, say so before the flight.
        </p>
      </GuideSection>

      <GuideSection {...sections[3]}>
        <p>
          You need the GeoTIFF file, not a JPG or a screenshot. The GeoTIFF knows where it sits on Earth, so software can
          turn pixels into feet.
        </p>
        <div className="grid sm:grid-cols-2 gap-5">
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
            <h3 className="font-semibold text-white">Google Earth Pro (free, easiest)</h3>
            <ol className="mt-3 space-y-2 list-decimal pl-5 text-sm">
              <li>Ask for the GeoTIFF in WGS84. Google says NAD83 files aren't supported.</li>
              <li>Open the file from the <strong className="text-white">File</strong> menu.</li>
              <li>Choose <strong className="text-white">Tools</strong>, then <strong className="text-white">Ruler</strong>.</li>
              <li>Pick the line, path or polygon tab, and click your points on the map.</li>
            </ol>
          </div>
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5">
            <h3 className="font-semibold text-white">QGIS (free, more control)</h3>
            <ol className="mt-3 space-y-2 list-decimal pl-5 text-sm">
              <li>Drag the GeoTIFF into the map window.</li>
              <li>Choose <strong className="text-white">Measure Line</strong> or <strong className="text-white">Measure Area</strong>.</li>
              <li>Click your points. Right-click to finish.</li>
              <li>Check the units shown in the measure window before you write the number down.</li>
            </ol>
          </div>
        </div>
        <h3 className="text-lg font-semibold text-white pt-2">Check the scale first</h3>
        <p>
          Before you trust any number, measure something you already know, such as a distance you taped on the ground. If
          the map agrees, carry on. If it doesn't, stop and ask the provider why.
        </p>
        <p>
          As a rough guide, Pix4D, a mapping software maker, says to expect errors of about 1 to 2 pixels across in a
          well-built model with the right scale. That's about distances inside the map. Without ground control, the
          whole map can still sit several feet from its true place on Earth.
        </p>
      </GuideSection>

      <GuideSection {...sections[4]}>
        <ul className="space-y-3 list-disc pl-5">
          <li>
            <strong className="text-white">Heights.</strong> The map is flat. For heights or volumes you need the
            elevation model that comes from the same flight.
          </li>
          <li>
            <strong className="text-white">Roofs and other tall things.</strong> On many orthomosaics, tall objects lean,
            so a roof can sit off to one side of its true spot. Measure at ground level, or ask for a "true ortho".
          </li>
          <li>
            <strong className="text-white">The outer edge.</strong> Fewer photos cover it, so lines can bend there. In
            the March 1 picture below, look at the roofs along the left edge.
          </li>
          <li>
            <strong className="text-white">Anything that moved.</strong> Trucks and people can show up twice, or in part.
          </li>
          <li>
            <strong className="text-white">Property lines.</strong> A fence or a mowing line isn't a boundary. Only a
            licensed surveyor can tell you where the line is.
          </li>
        </ul>
        <GuideNote title="An orthomosaic is not a land survey">
          <p>
            Use it to plan, talk and compare. For boundaries, design work or payment quantities, get the number from a
            licensed surveyor.
          </p>
        </GuideNote>
      </GuideSection>

      <GuideSection {...sections[5]}>
        <p>
          Two orthomosaics of one site are far more useful than one, if they were flown the same way. Drag the slider to
          see five weeks of work.
        </p>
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
        <ol className="space-y-2 list-decimal pl-5">
          <li>Find something that didn't move, like the road, and check that it lines up on both dates.</li>
          <li>Look for new shapes: pads, trenches, stone and buildings.</li>
          <li>Look for what's missing, such as material that got used.</li>
          <li>Write down the two dates and what changed. That note is what people will read.</li>
        </ol>
        <p>
          See the whole run of dates in{" "}
          <Link href="/case-studies/smyrna-construction-record" className={linkClass}>
            the Smyrna case study
          </Link>
          , or learn{" "}
          <Link href="/resources/deliverable-formats" className={linkClass}>
            what the other files are for
          </Link>
          .
        </p>
      </GuideSection>
    </GuideLayout>
  );
}
