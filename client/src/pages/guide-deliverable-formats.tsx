import { Link } from "wouter";

import {
  GuideLayout,
  GuideNote,
  GuideSection,
  type GuideSectionLink,
  type GuideSource,
} from "@/components/guide-layout";

interface FormatEntry {
  name: string;
  files: string;
  what: string;
  opensIn: string;
  goodFor: string;
  watchFor: string;
}

interface SoftwarePick {
  software: string;
  askFor: string;
}

const PATH = "/resources/deliverable-formats";

const sections: GuideSectionLink[] = [
  { id: "quick-pick", title: "Quick pick by software" },
  { id: "formats", title: "Each deliverable, explained" },
  { id: "surface", title: "Surface model or bare ground?" },
  { id: "four-facts", title: "Four facts every file needs" },
  { id: "what-you-get", title: "What I deliver" },
];

const softwarePicks: SoftwarePick[] = [
  { software: "Nothing special, only a browser", askFor: "A viewer link for the 3D model, and a JPG or PDF of the map" },
  { software: "Google Earth Pro (free)", askFor: "GeoTIFF saved in WGS84. Google says files in NAD83 aren't supported" },
  { software: "QGIS (free) or ArcGIS", askFor: "GeoTIFF for maps and heights, LAS or LAZ for points" },
  { software: "Civil 3D or AutoCAD Map 3D", askFor: "GeoTIFF in your drawing's coordinate system, plus LAS to bring in through ReCap" },
  { software: "Revit", askFor: "LAS or E57. Revit turns it into an RCP or RCS file, then links that" },
  { software: "Blender or 3ds Max", askFor: "OBJ or FBX, with the texture images" },
];

const formats: FormatEntry[] = [
  {
    name: "Orthomosaic",
    files: "GeoTIFF (.tif)",
    what: "One top-down map of the site, stitched from many overlapping photos. A GeoTIFF is a picture that also stores where on Earth it belongs.",
    opensIn: "QGIS, ArcGIS, Google Earth Pro, Civil 3D and AutoCAD Map 3D.",
    goodFor: "Measuring distances and areas, laying plans over the site, and keeping a dated record.",
    watchFor: "A normal photo viewer may show the picture but ignore the map position. Ask for a small JPG too, for email.",
  },
  {
    name: "Elevation model and contours",
    files: "GeoTIFF for heights, usually DXF or SHP for contour lines",
    what: "A map where each pixel holds a height instead of a color. Contour lines are drawn from it.",
    opensIn: "QGIS, ArcGIS and Civil 3D.",
    goodFor: "Seeing drainage and slope, comparing grading between dates, and estimating stockpile volumes.",
    watchFor: "Drone photos record the top of whatever is there, including trees and trucks. See the drawing below.",
  },
  {
    name: "Point cloud",
    files: "LAS, or LAZ (the same data in a smaller file)",
    what: "Millions of dots in 3D space, each with a position and usually a color. LAS is an open format kept by ASPRS, the US mapping society.",
    opensIn: "CloudCompare (free) and Autodesk ReCap. AutoCAD attaches the RCP or RCS file that ReCap makes, not the LAS itself.",
    goodFor: "Cross-sections, checking shapes against a design, and feeding CAD or BIM software.",
    watchFor: "Files get large. Ask for a thinned copy if your computer struggles.",
  },
  {
    name: "Textured 3D model",
    files: "OBJ, FBX, PLY or GLB",
    what: "A solid-looking surface with the photos wrapped around it.",
    opensIn: "A browser viewer link, Blender, 3ds Max and most 3D software.",
    goodFor: "Showing a site or building to people who can't visit, and giving designers context.",
    watchFor: "An OBJ comes as a set: the .obj file, an .mtl file and the images. Keep them in one folder or the model turns gray. Ask what the units are, because the file may not say.",
  },
  {
    name: "Gaussian splat",
    files: "A viewer link, or a PLY file made for splats",
    what: "A photo-real 3D scene built from millions of soft, colored blobs instead of a solid surface.",
    opensIn: "A browser viewer, or software made for splats.",
    goodFor: "Virtual visits for land buyers, owners and investors.",
    watchFor: "It's for looking, not measuring. A splat PLY also won't open properly in software that expects a normal 3D model.",
  },
  {
    name: "Photos, video and date comparisons",
    files: "JPG, MP4 and a viewer link",
    what: "Still images, short clips, and matched views of the same ground on two dates.",
    opensIn: "Anything.",
    goodFor: "Owner updates, listings, proposals and social posts.",
    watchFor: "A single photo isn't a map. Things near the edges lean, so don't measure from it.",
  },
];

const sources: GuideSource[] = [
  { label: "Open Geospatial Consortium: GeoTIFF standard", url: "https://www.ogc.org/standards/geotiff/" },
  { label: "Library of Congress: LAS and LAZ point cloud formats", url: "https://www.loc.gov/preservation/digital/formats/fdd/fdd000418.shtml" },
  { label: "Library of Congress: OBJ 3D model format", url: "https://www.loc.gov/preservation/digital/formats/fdd/fdd000507.shtml" },
  { label: "Google Earth Help: image formats for Google Earth Pro", url: "https://support.google.com/earth/answer/176685?hl=en" },
  { label: "Autodesk: point cloud files AutoCAD can attach", url: "https://www.autodesk.com/support/technical/article/caas/sfdcarticles/sfdcarticles/Which-point-cloud-file-formats-can-AutoCAD-import.html" },
  { label: "Autodesk: point clouds in Revit", url: "https://help.autodesk.com/cloudhelp/2018/ENU/Revit-Model/files/GUID-D179BB6C-5528-498F-9413-00237092C2FA.htm" },
  { label: "USGS: surface model and bare-earth definitions", url: "https://usgs.gov/core-science-systems/ngp/ss/lidar-base-specification-glossary" },
  { label: "NIST: the US survey foot is retired", url: "https://www.nist.gov/pml/us-surveyfoot" },
];

/** Side view of a site: the surface a drone photo model follows, next to the bare ground. */
function SurfaceDiagram() {
  return (
    <figure>
      <svg
        viewBox="0 0 640 230"
        role="img"
        aria-label="Side view of a site. The orange line runs over the top of a tree, a building and a truck. The blue line follows the ground beneath them."
        className="w-full rounded-xl border border-gray-700 bg-gray-900"
      >
        {/* Ground */}
        <path d="M0 180 C120 168 200 190 320 184 S520 168 640 176 V230 H0 Z" fill="hsl(24,30%,28%)" />
        {/* Tree */}
        <rect x="106" y="120" width="12" height="58" fill="hsl(24,35%,38%)" />
        <circle cx="112" cy="98" r="40" fill="hsl(130,35%,34%)" />
        {/* Building */}
        <rect x="270" y="88" width="120" height="97" fill="hsl(215,12%,52%)" />
        {/* Truck */}
        <rect x="484" y="142" width="66" height="28" rx="3" fill="hsl(215,15%,72%)" />
        <rect x="552" y="150" width="20" height="20" rx="3" fill="hsl(215,15%,62%)" />
        <circle cx="500" cy="172" r="7" fill="hsl(215,15%,20%)" />
        <circle cx="560" cy="172" r="7" fill="hsl(215,15%,20%)" />
        {/* Bare ground */}
        <path
          d="M0 180 C120 168 200 190 320 184 S520 168 640 176"
          fill="none"
          stroke="hsl(199,89%,58%)"
          strokeWidth="5"
          strokeDasharray="12 8"
        />
        {/* Surface model */}
        <path
          d="M0 176 L68 170 L72 98 A40 40 0 0 1 152 98 L156 176 L266 181 V84 H394 V179 L480 170 V138 H552 V146 H576 V170 L640 172"
          fill="none"
          stroke="hsl(24,95%,53%)"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      </svg>
      <figcaption className="mt-3 text-sm text-gray-400 space-y-1">
        <span className="flex items-center gap-2">
          <span className="inline-block w-8 h-1 bg-[hsl(24,95%,53%)]" aria-hidden="true" />
          Surface model (DSM): the top of everything. This is what drone photos give you.
        </span>
        <span className="flex items-center gap-2">
          <span
            className="inline-block w-8 border-t-4 border-dashed border-[hsl(199,89%,58%)]"
            aria-hidden="true"
          />
          Bare ground (often called a DTM or DEM): the earth with trees and buildings removed.
        </span>
      </figcaption>
    </figure>
  );
}

export default function GuideDeliverableFormats() {
  return (
    <GuideLayout
      path={PATH}
      badge="Guide"
      title="Common deliverable formats"
      intro="What each drone mapping file is, what opens it, and what to ask for so it works the first time."
      seoTitle="Drone Mapping File Formats Explained: GeoTIFF, LAS, OBJ - Six1Five Studio"
      seoDescription="A plain guide to drone mapping deliverables: orthomosaics, elevation models, point clouds, 3D models and Gaussian splats. What opens each file and what to ask for."
      keywords="GeoTIFF, LAS point cloud, OBJ model, orthomosaic format, drone mapping deliverables, DSM vs DTM, Gaussian splat"
      sections={sections}
      sources={sources}
      checked="December 2026"
    >
      <GuideSection {...sections[0]}>
        <p>Find the software you or your team already use, and ask for the file next to it.</p>
        <dl className="divide-y divide-gray-700 bg-gray-800 border border-gray-700 rounded-xl px-5">
          {softwarePicks.map((pick) => (
            <div key={pick.software} className="py-4 sm:grid sm:grid-cols-5 sm:gap-6">
              <dt className="font-semibold text-white sm:col-span-2">{pick.software}</dt>
              <dd className="mt-1 sm:mt-0 sm:col-span-3">{pick.askFor}</dd>
            </div>
          ))}
        </dl>
      </GuideSection>

      <GuideSection {...sections[1]}>
        <div className="grid gap-5">
          {formats.map((format) => (
            <div key={format.name} className="bg-gray-800 border border-gray-700 rounded-xl p-6">
              <h3 className="text-xl font-semibold text-white">{format.name}</h3>
              <p className="text-sm font-medium text-[hsl(158,64%,62%)] mt-1">{format.files}</p>
              <p className="mt-3">{format.what}</p>
              <dl className="mt-4 grid sm:grid-cols-3 gap-5 text-sm">
                <div>
                  <dt className="font-semibold text-white">Opens in</dt>
                  <dd className="mt-1">{format.opensIn}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">Good for</dt>
                  <dd className="mt-1">{format.goodFor}</dd>
                </div>
                <div>
                  <dt className="font-semibold text-white">Watch for</dt>
                  <dd className="mt-1">{format.watchFor}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </GuideSection>

      <GuideSection {...sections[2]}>
        <p>
          This is the mix-up that causes the most trouble. A drone camera only sees the top of things. So the
          elevation model from drone photos follows roofs, treetops and parked trucks.
        </p>
        <SurfaceDiagram />
        <p>
          On open, cleared ground the two lines are nearly the same, which is why drone photos work well for
          stockpiles and graded pads. Under trees or tall grass they aren't. If you need the ground under heavy tree
          cover, ask for LiDAR. I don't do that in-house, and I'll tell you up front if your site needs it.
        </p>
      </GuideSection>

      <GuideSection {...sections[3]}>
        <p>A file without these four facts can look perfect and still land in the wrong place.</p>
        <ol className="space-y-3 list-decimal pl-5">
          <li>
            <strong className="text-white">Coordinate system.</strong> The grid the numbers sit on. Give the provider
            the one on your site plan.
          </li>
          <li>
            <strong className="text-white">Units.</strong> Meters or feet, and which foot. The US survey foot was
            retired at the end of 2022, but older plans still use it. The two feet differ by only 2 parts in a million.
            Tennessee's state plane coordinates run close to 2 million feet, though, so a mix-up can shift a whole map
            by several feet.
          </li>
          <li>
            <strong className="text-white">Height reference.</strong> What "zero" means. Heights straight from a
            drone's GPS often don't match the elevations on a site plan.
          </li>
          <li>
            <strong className="text-white">Capture date.</strong> The day of the flight, not the day the file was made.
          </li>
        </ol>
      </GuideSection>

      <GuideSection {...sections[4]}>
        <p>
          My standard files are GeoTIFF for maps and heights, LAS for point clouds, and OBJ, FBX or PLY for 3D models.
          You also get a link that opens the 3D model in any browser. If your team needs something else, such as DXF
          contours, LAZ or GLB, tell me before the flight and I'll confirm it in the quote.
        </p>
        <GuideNote title="These files are not a land survey">
          <p>
            They're made for planning, tracking progress and comparing dates. Boundaries, design surfaces and payment
            quantities should come from a licensed surveyor.
          </p>
        </GuideNote>
        <p>
          Next:{" "}
          <Link
            href="/resources/understanding-orthomosaics"
            className="text-[hsl(199,89%,58%)] underline underline-offset-4 hover:text-white"
          >
            how to read and measure an orthomosaic
          </Link>
          .
        </p>
      </GuideSection>
    </GuideLayout>
  );
}
