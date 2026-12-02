import { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Phase {
  /** Position in the sequence (1-based). Used for every number the visitor sees. */
  number: number;
  title: string;
  description: string;
  imagePath: string;
}

interface ConceptStudyTimelineProps {
  images: string[];
  title: string;
}

// Phase metadata for the Parthenon study, keyed by the number in the image
// file name (Phase-08_... -> 8). File numbers can skip (there is no Phase-07),
// so they are only used to look up this text, never shown as the step number.
const phaseMetadata: Record<number, { title: string; description: string }> = {
  1: {
    title: "Sun Position Diagrams",
    description: "Solar orientation study showing sun positions at key times of day (8AM, 12PM, 6PM) to analyze light exposure on the east façade."
  },
  2: {
    title: "Solar Bearing Analysis",
    description: "Technical axonometric diagram with sun direction bearings, showing precise solar angles relative to the building's orientation."
  },
  3: {
    title: "Axonometric Solar Study",
    description: "Three-dimensional axonometric projection showing the building under different sun conditions - morning, noon, and evening light scenarios."
  },
  4: {
    title: "Structural Load Paths",
    description: "Analysis of structural load distribution through columns, walls, and foundation systems using color-coded load path visualization."
  },
  5: {
    title: "Shadow Study Sketch",
    description: "Hand-drawn solar analysis illustrating shadow patterns, roof geometry, and sun direction throughout the day-long study period."
  },
  6: {
    title: "Elevation Line Drawing",
    description: "Clean architectural elevation drawing showing the building's proportions and classical design elements in technical detail."
  },
  8: {
    title: "Solar Retrofit Concept",
    description: "Conceptual integration of modern photovoltaic panels with historic architecture - exploring sustainable adaptation while respecting heritage."
  }
};

export default function ConceptStudyTimeline({ images, title }: ConceptStudyTimelineProps) {
  const [activePhase, setActivePhase] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  // Parse phase numbers from image paths
  const phases: Phase[] = images.map((imagePath, index) => {
    const phaseMatch = imagePath.match(/Phase-(\d+)/);
    const fileNumber = phaseMatch ? parseInt(phaseMatch[1], 10) : index + 1;
    const position = index + 1;
    const metadata = phaseMetadata[fileNumber] || {
      title: `Phase ${position}`,
      description: "Analysis phase"
    };

    return {
      number: position,
      title: metadata.title,
      description: metadata.description,
      imagePath
    };
  });

  const currentPhase = phases[activePhase];

  const handleNext = () => {
    if (activePhase < phases.length - 1) {
      changePhase(activePhase + 1);
    }
  };

  const handlePrevious = () => {
    if (activePhase > 0) {
      changePhase(activePhase - 1);
    }
  };

  const changePhase = (newIndex: number) => {
    setIsTransitioning(true);
    setTimeout(() => {
      setActivePhase(newIndex);
      setIsTransitioning(false);
    }, 200);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrevious();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activePhase]);

  // Auto-scroll timeline marker into view
  useEffect(() => {
    if (timelineRef.current) {
      const activeMarker = timelineRef.current.children[activePhase] as HTMLElement;
      if (activeMarker) {
        activeMarker.scrollIntoView({
          behavior: "smooth",
          block: "nearest",
          inline: "center"
        });
      }
    }
  }, [activePhase]);

  return (
    <div className="space-y-8">
      {/* Main Image Display */}
      <div className="relative">
        <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-gray-900 shadow-2xl">
          <img
            ref={imageRef}
            src={currentPhase.imagePath}
            alt={`${title} - ${currentPhase.title}`}
            className={cn(
              "w-full h-full object-contain transition-opacity duration-200",
              isTransitioning ? "opacity-0" : "opacity-100"
            )}
          />

          {/* Navigation Arrows */}
          <div className="absolute inset-0 flex items-center justify-between px-4 pointer-events-none">
            <Button
              onClick={handlePrevious}
              disabled={activePhase === 0}
              className="pointer-events-auto bg-black/50 hover:bg-black/70 text-white disabled:opacity-30"
              size="icon"
              aria-label="Previous phase"
            >
              <ChevronLeft className="w-6 h-6" />
            </Button>
            <Button
              onClick={handleNext}
              disabled={activePhase === phases.length - 1}
              className="pointer-events-auto bg-black/50 hover:bg-black/70 text-white disabled:opacity-30"
              size="icon"
              aria-label="Next phase"
            >
              <ChevronRight className="w-6 h-6" />
            </Button>
          </div>

          {/* Phase Counter */}
          <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-lg">
            <span className="text-white font-semibold">
              Phase {currentPhase.number} of {phases.length}
            </span>
          </div>
        </div>

        {/* Phase Info */}
        <div className="mt-6 bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)] flex items-center justify-center">
              <span className="text-white font-bold text-lg">{currentPhase.number}</span>
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold text-white mb-2">
                {currentPhase.title}
              </h3>
              <p className="text-gray-300 leading-relaxed">
                {currentPhase.description}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Timeline */}
      <div className="relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-700 rounded-full" />

        <div
          ref={timelineRef}
          className="relative flex items-center justify-between gap-4 overflow-x-auto pb-4 scrollbar-hide"
          style={{
            scrollbarWidth: "none",
            msOverflowStyle: "none"
          }}
        >
          {phases.map((phase, index) => (
            <button
              key={index}
              onClick={() => changePhase(index)}
              className={cn(
                "relative flex-shrink-0 group transition-all duration-300",
                "focus:outline-none focus:ring-2 focus:ring-[hsl(24,95%,53%)] focus:ring-offset-2 focus:ring-offset-gray-900 rounded-full"
              )}
              aria-label={`Go to ${phase.title}`}
            >
              {/* Timeline Marker */}
              <div
                className={cn(
                  "w-12 h-12 rounded-full border-4 transition-all duration-300",
                  "flex items-center justify-center font-bold",
                  index === activePhase
                    ? "bg-gradient-to-br from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)] border-white scale-110 shadow-lg shadow-[hsl(24,95%,53%)]/50"
                    : index < activePhase
                    ? "bg-gray-600 border-gray-500 hover:scale-105"
                    : "bg-gray-800 border-gray-600 hover:scale-105"
                )}
              >
                <span className={cn(
                  "text-sm",
                  index === activePhase ? "text-white" : "text-gray-400"
                )}>
                  {phase.number}
                </span>
              </div>

              {/* Hover Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-black/90 text-white text-xs font-medium rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {phase.title}
              </div>

              {/* Progress Connector */}
              {index < phases.length - 1 && (
                <div
                  className={cn(
                    "absolute left-full top-1/2 -translate-y-1/2 h-1 transition-all duration-500",
                    index < activePhase ? "bg-gradient-to-r from-[hsl(24,95%,53%)] to-[hsl(199,89%,48%)]" : "bg-gray-700"
                  )}
                  style={{ width: "calc(100% + 1rem)" }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Keyboard Hint */}
      <div className="text-center text-sm text-gray-500">
        <p>Use arrow keys ← → or click timeline markers to navigate phases</p>
      </div>
    </div>
  );
}
