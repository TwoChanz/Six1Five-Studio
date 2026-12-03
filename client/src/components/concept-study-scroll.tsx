import { useCallback, useEffect, useRef, useState } from "react";
import { Maximize2 } from "lucide-react";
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
 * fading into the next one. The rest of the scroll is the crossfade.
 */
const HOLD_SHARE = 0.45;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Smooth S-curve from 0 to 1, so fades start and end gently. */
const smoothstep = (t: number) => {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
};

/**
 * Turn a raw scroll position (0 = first step, steps-1 = last step) into how
 * visible each step is. Each step holds fully visible for a while, then
 * crossfades into the next.
 */
function stepVisibility(position: number, stepCount: number): number[] {
  const segment = Math.min(Math.floor(position), stepCount - 1);
  const within = position - segment;
  const fade = smoothstep((within - HOLD_SHARE / 2) / (1 - HOLD_SHARE));

  return Array.from({ length: stepCount }, (_, index) => {
    if (index === segment) return segment === stepCount - 1 ? 1 : 1 - fade;
    if (index === segment + 1) return fade;
    return 0;
  });
}

/** True when the visitor's device asks for less motion. */
function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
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

type StageState = "done" | "active" | "upcoming";

/** Whether a stage is behind, at or ahead of the current scroll position. */
function stageState(index: number, position: number, activeIndex: number): StageState {
  if (index === activeIndex) return "active";
  return index < position ? "done" : "upcoming";
}

interface StageDotProps {
  step: StudyStep;
  state: StageState;
  /** Set when a parent button already carries the label and click. */
  decorative?: boolean;
  onClick?: () => void;
}

/** Numbered circle on the timeline, coloured by how far the visitor has got. */
function StageDot({ step, state, decorative = false, onClick }: StageDotProps) {
  const className = cn(
    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all duration-300",
    state === "active" &&
      "scale-110 border-white bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)] text-white shadow-lg shadow-[hsl(24,95%,53%)]/30",
    state === "done" && "border-[hsl(199,89%,48%)] bg-gray-900 text-white",
    state === "upcoming" && "border-gray-600 bg-gray-800 text-gray-400",
  );

  if (decorative) {
    return (
      <span aria-hidden="true" className={className}>
        {step.number}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Go to step ${step.number}, ${step.title}`}
      aria-current={state === "active" ? "step" : undefined}
      className={cn(
        className,
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(24,95%,53%)] focus-visible:ring-offset-2 focus-visible:ring-offset-gray-900",
      )}
    >
      {step.number}
    </button>
  );
}

/**
 * Concept study driven by page scroll. When the study reaches the top of the
 * screen it stays in place, and scrolling down moves through the steps one by
 * one: the drawing and its text crossfade and the timeline fills. Once the
 * last step is reached the page scrolls on as normal.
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

  /** Scroll position through the study, from 0 (first step) to stepCount - 1. */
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
      (index / Math.max(1, stepCount - 1)) * metrics.travel;
    window.scrollTo({ top: target, behavior: "smooth" });
  };

  if (prefersReducedMotion || stepCount < 2) {
    return <ConceptStudyStory images={images} title={title} />;
  }

  const visibility = stepVisibility(position, stepCount);
  const activeIndex = clamp(Math.round(position), 0, stepCount - 1);
  const activeStep = steps[activeIndex];
  const fillPercent = (position / (stepCount - 1)) * 100;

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
        <div className="grid gap-4 py-4 lg:grid-cols-12 lg:gap-8 lg:items-center">
          {/* Drawings, stacked and crossfaded by scroll */}
          <div className="order-1 lg:order-2 lg:col-span-8">
            <button
              type="button"
              onClick={() => setOpenStep(activeStep)}
              className="group relative block w-full aspect-[16/10] max-h-[52svh] lg:max-h-[72svh] overflow-hidden rounded-xl border border-gray-700 bg-white shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(24,95%,53%)]"
              aria-label={`Open step ${activeStep.number}, ${activeStep.title}, full screen`}
            >
              {steps.map((step, index) => (
                <img
                  key={step.imagePath}
                  src={step.imagePath}
                  alt={index === activeIndex ? `${title} - ${step.title}` : ""}
                  aria-hidden={index !== activeIndex}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-contain will-change-[opacity,transform]"
                  style={{
                    opacity: visibility[index],
                    transform: `scale(${1.04 - 0.04 * visibility[index]})`,
                  }}
                />
              ))}
              <span className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white opacity-90 transition-opacity group-hover:opacity-100">
                <Maximize2 className="h-3.5 w-3.5" />
                View full size
              </span>
            </button>
          </div>

          {/* Step text and timeline */}
          <div className="order-2 lg:order-1 lg:col-span-4">
            {/* Text, crossfaded with the drawings */}
            <div className="relative min-h-[9.5rem] sm:min-h-[8rem] lg:min-h-[12.5rem]" aria-live="polite">
              {steps.map((step, index) => (
                <div
                  key={step.imagePath}
                  aria-hidden={index !== activeIndex}
                  className="absolute inset-0"
                  style={{
                    opacity: visibility[index],
                    transform: `translateY(${(1 - visibility[index]) * (index > position ? 12 : -12)}px)`,
                  }}
                >
                  <p className="text-sm font-semibold uppercase tracking-wide text-[hsl(199,89%,48%)]">
                    Step {step.number} of {stepCount}
                  </p>
                  <h3 className="mt-1 text-xl sm:text-2xl lg:text-3xl font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm sm:text-base text-gray-300 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            {/* Timeline: fills as you scroll, lights up each stage, tap one to jump to it */}
            <nav aria-label="Steps in this study" className="mt-4 lg:mt-6">
              {/* Phones and tablets: a row of numbered stages */}
              <div className="relative lg:hidden">
                <div className="absolute left-4 right-4 top-1/2 h-1 -translate-y-1/2 rounded-full bg-gray-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)]"
                    style={{ width: `${fillPercent}%` }}
                  />
                </div>
                <ol className="relative flex items-center justify-between">
                  {steps.map((step, index) => (
                    <li key={step.imagePath}>
                      <StageDot
                        step={step}
                        state={stageState(index, position, activeIndex)}
                        onClick={() => goToStep(index)}
                      />
                    </li>
                  ))}
                </ol>
              </div>

              {/* Desktop: a vertical timeline with every stage named */}
              <div className="relative hidden lg:block">
                <div className="absolute left-4 top-4 bottom-4 w-1 -translate-x-1/2 rounded-full bg-gray-700">
                  <div
                    className="w-full rounded-full bg-gradient-to-b from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)]"
                    style={{ height: `${fillPercent}%` }}
                  />
                </div>
                <ol className="relative space-y-2">
                  {steps.map((step, index) => {
                    const state = stageState(index, position, activeIndex);
                    return (
                      <li key={step.imagePath}>
                        <button
                          type="button"
                          onClick={() => goToStep(index)}
                          aria-current={state === "active" ? "step" : undefined}
                          className="group flex w-full items-center gap-3 rounded-lg text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(24,95%,53%)]"
                        >
                          <StageDot step={step} state={state} decorative />
                          <span
                            className={cn(
                              "text-sm transition-all duration-300",
                              state === "active"
                                ? "translate-x-1 font-semibold text-white"
                                : state === "done"
                                ? "text-gray-300 group-hover:text-white"
                                : "text-gray-500 group-hover:text-gray-300",
                            )}
                          >
                            {step.title}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </nav>
          </div>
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
