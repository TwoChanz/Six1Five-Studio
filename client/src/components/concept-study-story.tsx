import { useState } from "react";
import { Maximize2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface StudyStep {
  /** Position in the sequence (1-based). Used for every number the visitor sees. */
  number: number;
  title: string;
  description: string;
  imagePath: string;
}

interface ConceptStudyStoryProps {
  images: string[];
  title: string;
}

// Step text for the Parthenon study, keyed by the number in the image file
// name (Phase-08_... -> 8). File numbers can skip (there is no Phase-07), so
// they are only used to look up this text, never shown as the step number.
const stepMetadata: Record<number, { title: string; description: string }> = {
  1: {
    title: "Sun Position Diagrams",
    description:
      "Solar orientation study showing sun positions at key times of day (8AM, 12PM, 6PM) to analyze light exposure on the east façade.",
  },
  2: {
    title: "Solar Bearing Analysis",
    description:
      "Technical axonometric diagram with sun direction bearings, showing precise solar angles relative to the building's orientation.",
  },
  3: {
    title: "Axonometric Solar Study",
    description:
      "Three-dimensional axonometric projection showing the building under different sun conditions - morning, noon, and evening light scenarios.",
  },
  4: {
    title: "Structural Load Paths",
    description:
      "Analysis of structural load distribution through columns, walls, and foundation systems using color-coded load path visualization.",
  },
  5: {
    title: "Shadow Study Sketch",
    description:
      "Hand-drawn solar analysis illustrating shadow patterns, roof geometry, and sun direction throughout the day-long study period.",
  },
  6: {
    title: "Elevation Line Drawing",
    description:
      "Clean architectural elevation drawing showing the building's proportions and classical design elements in technical detail.",
  },
  8: {
    title: "Solar Retrofit Concept",
    description:
      "Conceptual integration of modern photovoltaic panels with historic architecture - exploring sustainable adaptation while respecting heritage.",
  },
};

/** Turn the image list into numbered steps with their title and text. */
function buildSteps(images: string[]): StudyStep[] {
  return images.map((imagePath, index) => {
    const fileMatch = imagePath.match(/Phase-(\d+)/);
    const fileNumber = fileMatch ? parseInt(fileMatch[1], 10) : index + 1;
    const position = index + 1;
    const metadata = stepMetadata[fileNumber] ?? {
      title: `Step ${position}`,
      description: "Analysis step",
    };

    return {
      number: position,
      title: metadata.title,
      description: metadata.description,
      imagePath,
    };
  });
}

const stepAnchorId = (stepNumber: number) => `study-step-${stepNumber}`;

/**
 * Concept study shown as a scrolling story: every step is laid out down the
 * page with its drawing, title and text, joined by a numbered line. Tapping a
 * drawing opens it full screen.
 */
export default function ConceptStudyStory({ images, title }: ConceptStudyStoryProps) {
  const steps = buildSteps(images);
  const [openStep, setOpenStep] = useState<StudyStep | null>(null);

  const scrollToStep = (stepNumber: number) => {
    document
      .getElementById(stepAnchorId(stepNumber))
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="space-y-12">
      {/* Step overview: a quick list of the whole study that jumps to each step */}
      <nav
        aria-label="Steps in this study"
        className="bg-gray-800/50 rounded-xl p-5 border border-gray-700"
      >
        <p className="text-sm font-semibold uppercase tracking-wide text-gray-400 mb-3">
          {steps.length} steps in this study
        </p>
        <ol className="flex flex-wrap gap-2">
          {steps.map((step) => (
            <li key={step.imagePath}>
              <button
                type="button"
                onClick={() => scrollToStep(step.number)}
                className="flex items-center gap-2 rounded-full border border-gray-600 bg-gray-900/60 px-3 py-1.5 text-sm text-gray-200 transition-colors hover:border-[hsl(24,95%,53%)] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(24,95%,53%)]"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gray-700 text-xs font-bold">
                  {step.number}
                </span>
                {step.title}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      {/* The story: one section per step, joined by a vertical line */}
      <ol className="relative">
        {steps.map((step, index) => {
          const isLast = index === steps.length - 1;

          return (
            <li
              key={step.imagePath}
              id={stepAnchorId(step.number)}
              className={cn("relative scroll-mt-32 pl-14 md:pl-20", !isLast && "pb-16")}
            >
              {/* Connecting line to the next step */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className="absolute left-5 md:left-7 top-12 bottom-0 w-0.5 bg-gradient-to-b from-[hsl(24,95%,53%)]/70 to-[hsl(199,89%,48%)]/40"
                />
              )}

              {/* Step number */}
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 flex h-10 w-10 md:h-14 md:w-14 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)] text-lg md:text-xl font-bold text-white shadow-lg"
              >
                {step.number}
              </span>

              <div className="grid gap-6 lg:grid-cols-5 lg:items-start">
                {/* Text */}
                <div className="lg:col-span-2 lg:pt-2">
                  <p className="text-sm font-semibold uppercase tracking-wide text-[hsl(199,89%,48%)]">
                    Step {step.number} of {steps.length}
                  </p>
                  <h3 className="mt-1 text-2xl md:text-3xl font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-gray-300 leading-relaxed">{step.description}</p>
                </div>

                {/* Drawing: tap to see it full screen */}
                <button
                  type="button"
                  onClick={() => setOpenStep(step)}
                  className="group relative lg:col-span-3 overflow-hidden rounded-xl border border-gray-700 bg-white shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(24,95%,53%)]"
                  aria-label={`Open step ${step.number}, ${step.title}, full screen`}
                >
                  <img
                    src={step.imagePath}
                    alt={`${title} - ${step.title}`}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className="w-full h-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                  <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                    View full size
                  </span>
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      {/* Full-screen view of one drawing */}
      <Dialog open={openStep !== null} onOpenChange={(open) => !open && setOpenStep(null)}>
        <DialogContent className="max-w-[95vw] w-auto border-gray-700 bg-gray-950 p-3 sm:p-4">
          {openStep && (
            <>
              <DialogTitle className="pr-8 text-white">
                Step {openStep.number} of {steps.length}: {openStep.title}
              </DialogTitle>
              <DialogDescription className="sr-only">{openStep.description}</DialogDescription>
              <img
                src={openStep.imagePath}
                alt={`${title} - ${openStep.title}`}
                className="max-h-[80vh] w-auto max-w-full rounded-lg bg-white object-contain"
              />
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
