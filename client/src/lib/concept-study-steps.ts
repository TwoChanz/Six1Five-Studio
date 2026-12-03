/**
 * Shared step data for concept studies (currently the Parthenon study).
 */

export interface StudyStep {
  /** Position in the sequence (1-based). Used for every number the visitor sees. */
  number: number;
  title: string;
  description: string;
  imagePath: string;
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
export function buildSteps(images: string[]): StudyStep[] {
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
