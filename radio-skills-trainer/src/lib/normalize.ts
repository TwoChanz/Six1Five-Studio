/**
 * Transcript normalisation for rubric matching. Pure text only: nothing about
 * how the response was spoken (accent, pitch, pace) is available here.
 */
export function normalizeTranscript(input: string): string {
  return input
    .toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/[^a-z0-9'\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function countWords(normalized: string): number {
  return normalized === "" ? 0 : normalized.split(" ").length;
}
