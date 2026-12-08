import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import ConceptStudyStory from "@/components/concept-study-story";
import { cn } from "@/lib/utils";
import { buildSteps, type StudyStep } from "@/lib/concept-study-steps";

interface ConceptStudyScrollProps {
  images: string[];
  title: string;
}

/** How much page scroll (in viewport heights) each step change takes. */
const SCROLL_PER_STEP_VH = 70;

/**
 * Share of each step's scroll that holds the step still before it starts
 * sliding to the next one. The rest of the scroll is the slide.
 */
const HOLD_SHARE = 0.4;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Smooth S-curve from 0 to 1, so slides start and end gently. */
const smoothstep = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/**
 * Turn a raw scroll position (0 = first step, steps-1 = last step) into the
 * position the study shows. Each step holds still for a while, then eases
 * into the next, so the drawings settle on each step instead of drifting.
 */
function easePosition(position: number, stepCount: number) {
  const segment = Math.min(Math.floor(position), stepCount - 1);
  const within = position - segment;
  const move =
    segment === stepCount - 1 ? 0 : smoothstep((within - HOLD_SHARE / 2) / (1 - HOLD_SHARE));
  return { segment, move, eased: segment + move };
}

/** How visible each step's text is: the current step fades into the next. */
function textVisibility(segment: number, move: number, stepCount: number): number[] {
  return Array.from({ length: stepCount }, (_, index) => {
    if (index === segment) return 1 - move;
    if (index === segment + 1) return move;
    return 0;
  });
}

/** True when the visitor's device asks for less motion. */
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(query.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

/**
 * Concept study in the timeline layout, driven by page scroll. When the study
 * reaches the top of the screen it stays in place, and scrolling down slides
 * the drawings from one step to the next while the timeline below fills in
 * from left to right. Once the last step is reached the page scrolls on.
 *
 * Visitors who ask their device for reduced motion get the plain stacked
 * story instead.
 */
export default function ConceptStudyScroll({ images, title }: ConceptStudyScrollProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const steps = buildSteps(images);
  const stepCount = steps.length;

  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  /** Raw scroll position through the study, from 0 (first step) to stepCount - 1. */
  const [position, setPosition] = useState(0);
  const [openStep, setOpenStep] = useState<StudyStep | null>(null);

  /** Page distance the study stays pinned for, and where pinning starts. */
  const measure = useCallback(() => {
    const container = containerRef.current;
    const sticky = stickyRef.current;
    if (!container || !sticky) return null;

    const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
    const travel = Math.max(1, container.offsetHeight - sticky.offsetHeight);
    const containerTopOnPage = container.getBoundingClientRect().top + window.scrollY;
    return { stickyTop, travel, containerTopOnPage };
  }, []);

  const update = useCallback(() => {
    frameRef.current = null;
    const metrics = measure();
    if (!metrics) return;

    const scrolled = window.scrollY + metrics.stickyTop - metrics.containerTopOnPage;
    const progress = clamp(scrolled / metrics.travel, 0, 1);
    setPosition(progress * (stepCount - 1));
  }, [measure, stepCount]);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const onScroll = () => {
      if (frameRef.current === null) {
        frameRef.current = window.requestAnimationFrame(update);
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    };
  }, [prefersReducedMotion, update]);

  /** Scroll the page so the given step (0-based) is fully shown. */
  const goToStep = (index: number) => {
    const metrics = measure();
    if (!metrics) return;
    const target =
      metrics.containerTopOnPage -
      metrics.stickyTop +
      (clamp(index, 0, stepCount - 1) / Math.max(1, stepCount - 1)) * metrics.travel;
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  if (prefersReducedMotion || stepCount < 2) {
    return <ConceptStudyStory images={images} title={title} />;
  }

  const { segment, move, eased } = easePosition(position, stepCount);
  const visibility = textVisibility(segment, move, stepCount);
  const activeIndex = move < 0.5 ? segment : segment + 1;
  const activeStep = steps[activeIndex];
  const fillPercent = (eased / (stepCount - 1)) * 100;

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: `${(stepCount - 1) * SCROLL_PER_STEP_VH + 100}svh` }}
    >
      <div
        ref={stickyRef}
        className={cn(
          "sticky flex flex-col justify-center",
          // Pin just under the fixed navbar, whose height changes by screen size.
          "top-20 h-[calc(100svh-5rem)] sm:top-24 sm:h-[calc(100svh-6rem)] md:top-28 md:h-[calc(100svh-7rem)]",
        )}
      >
        <div className="mx-auto w-full max-w-5xl space-y-4 sm:space-y-6">
          {/* Drawings on a strip that slides left to right as you scroll */}
          <div className="relative h-[34svh] sm:h-[42svh] lg:h-[46svh] overflow-hidden rounded-xl bg-gray-900 shadow-2xl">
            <div
              className="flex h-full will-change-transform"
              style={{ transform: `translate3d(${-eased * 100}%, 0, 0)` }}
            >
              {steps.map((step, index) => (
                <button
                  key={step.imagePath}
                  type="button"
                  tabIndex={index === activeIndex ? 0 : -1}
                  aria-hidden={index !== activeIndex}
                  onClick={() => setOpenStep(step)}
                  className="group relative h-full w-full shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[hsl(24,95%,53%)]"
                  aria-label={`Open step ${step.number}, ${step.title}, full screen`}
                >
                  <img
                    src={step.imagePath}
                    alt={`${title} - ${step.title}`}
                    loading={index < 2 ? "eager" : "lazy"}
                    decoding="async"
                    className="h-full w-full object-contain"
                  />
                  <span className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Maximize2 className="h-3.5 w-3.5" />
                    View full size
                  </span>
                </button>
              ))}
            </div>

            {/* Previous and next arrows: scroll the page one step */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-between px-2 sm:px-4">
              <Button
                type="button"
                onClick={() => goToStep(activeIndex - 1)}
                disabled={activeIndex === 0}
                className="pointer-events-auto bg-black/50 text-white hover:bg-black/70 disabled:opacity-30"
                size="icon"
                aria-label="Previous step"
              >
                <ChevronLeft className="h-6 w-6" />
              </Button>
              <Button
                type="button"
                onClick={() => goToStep(activeIndex + 1)}
                disabled={activeIndex === stepCount - 1}
                className="pointer-events-auto bg-black/50 text-white hover:bg-black/70 disabled:opacity-30"
                size="icon"
                aria-label="Next step"
              >
                <ChevronRight className="h-6 w-6" />
              </Button>
            </div>

            {/* Step counter */}
            <div className="absolute right-3 top-3 rounded-lg bg-black/70 px-3 py-1.5 backdrop-blur-sm sm:right-4 sm:top-4 sm:px-4 sm:py-2">
              <span className="text-sm font-semibold text-white sm:text-base">
                Step {activeStep.number} of {stepCount}
              </span>
            </div>
          </div>

          {/* Step info: number, title and text, faded between steps */}
          <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-4 backdrop-blur-sm sm:p-6">
            <div className="relative min-h-[9rem] sm:min-h-[7.5rem] lg:min-h-[6rem]" aria-live="polite">
              {steps.map((step, index) => (
                <div
                  key={step.imagePath}
                  aria-hidden={index !== activeIndex}
                  className="absolute inset-0 flex items-start gap-3 sm:gap-4"
                  style={{ opacity: visibility[index] }}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)] sm:h-12 sm:w-12">
                    <span className="text-base font-bold text-white sm:text-lg">{step.number}</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="mb-1 text-lg font-bold text-white sm:mb-2 sm:text-2xl">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-gray-300 sm:text-base">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Timeline: fills from left to right as you scroll, tap a stage to jump to it */}
          <nav aria-label="Steps in this study" className="relative px-1">
            <div className="absolute left-5 right-5 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gray-700 sm:left-7 sm:right-7">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)]"
                style={{ width: `${fillPercent}%` }}
              />
            </div>
            <ol className="relative flex items-center justify-between">
              {steps.map((step, index) => {
                const isActive = index === activeIndex;
                const isDone = index < activeIndex;
                return (
                  <li key={step.imagePath}>
                    <button
                      type="button"
                      onClick={() => goToStep(index)}
                      aria-label={`Go to step ${step.number}, ${step.title}`}
                      aria-current={isActive ? "step" : undefined}
                      className="group relative rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(24,95%,53%)] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900"
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 items-center justify-center rounded-full border-4 font-bold transition-all duration-300 sm:h-12 sm:w-12",
                          isActive
                            ? "scale-110 border-white bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)] shadow-lg shadow-[hsl(24,95%,53%)]/50"
                            : isDone
                            ? "border-gray-500 bg-gray-600 group-hover:scale-105"
                            : "border-gray-600 bg-gray-800 group-hover:scale-105",
                        )}
                      >
                        <span
                          className={cn(
                            "text-xs sm:text-sm",
                            isActive || isDone ? "text-white" : "text-gray-400",
                          )}
                        >
                          {step.number}
                        </span>
                      </span>

                      {/* Stage name on hover */}
                      <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-black/90 px-3 py-1.5 text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 sm:block">
                        {step.title}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <p className="hidden text-center text-sm text-gray-500 sm:block">
            Keep scrolling to move through the study, or tap a stage to jump to it.
          </p>
        </div>
      </div>

      {/* Full-screen view of one drawing */}
      <Dialog open={openStep !== null} onOpenChange={(open) => !open && setOpenStep(null)}>
        <DialogContent className="max-w-[95vw] w-auto border-gray-700 bg-gray-950 p-3 sm:p-4">
          {openStep && (
            <>
              <DialogTitle className="pr-8 text-white">
                Step {openStep.number} of {stepCount}: {openStep.title}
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
