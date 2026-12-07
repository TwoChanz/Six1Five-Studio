import type {
  Branch,
  DimensionResult,
  ElementResult,
  ExpectedElement,
  Scenario,
  ScoreResult,
} from "../types";
import { countWords, normalizeTranscript } from "./normalize";

interface ElementOutcome {
  met: boolean;
  evidence: string | null;
}

function evaluateElement(
  element: ExpectedElement,
  normalized: string,
  wordCount: number,
): ElementOutcome {
  if (element.kind === "max_words") {
    const limit = element.max_words ?? Number.POSITIVE_INFINITY;
    return {
      met: wordCount > 0 && wordCount <= limit,
      evidence: `${wordCount} words (target: ${limit} or fewer)`,
    };
  }

  const patterns = element.patterns ?? [];
  let matched: string | null = null;
  for (const source of patterns) {
    const hit = new RegExp(source, "i").exec(normalized);
    if (hit) {
      matched = hit[0];
      break;
    }
  }

  if (element.kind === "present") {
    return { met: matched !== null, evidence: matched };
  }
  // "absent": met when nothing forbidden was said; evidence is the offending span.
  return { met: matched === null, evidence: matched };
}

function pickBranch(branches: Branch[], met: Set<string>): Branch {
  for (const branch of branches) {
    const { all_met = [], none_met = [] } = branch.when;
    const ok =
      all_met.every((id) => met.has(id)) && none_met.every((id) => !met.has(id));
    if (ok) return branch;
  }
  // Validated scenarios always end with a default branch; guard anyway.
  return branches[branches.length - 1];
}

/**
 * Deterministically score a (text) response against a scenario's authored
 * rubric. Only authored elements are scored; nothing is inferred or invented.
 */
export function scoreResponse(scenario: Scenario, response: string): ScoreResult {
  const normalized = normalizeTranscript(response);
  const wordCount = countWords(normalized);

  const outcomes = new Map<string, ElementOutcome>();
  for (const element of scenario.expected_elements) {
    outcomes.set(element.id, evaluateElement(element, normalized, wordCount));
  }
  const byId = new Map(scenario.expected_elements.map((e) => [e.id, e]));

  const dimensions: DimensionResult[] = scenario.rubric.map((dimension) => {
    const elements: ElementResult[] = dimension.items.map((item) => {
      const element = byId.get(item.element_id);
      const outcome = outcomes.get(item.element_id);
      if (!element || !outcome) {
        throw new Error(
          `Scenario ${scenario.id}: rubric references unknown element "${item.element_id}"`,
        );
      }
      return {
        element_id: element.id,
        description: element.description,
        met: outcome.met,
        evidence: outcome.evidence,
        feedback: outcome.met ? element.met_feedback : element.missing_feedback,
        points: item.points,
        points_earned: outcome.met ? item.points : 0,
      };
    });
    return {
      id: dimension.id,
      label: dimension.label,
      earned: elements.reduce((sum, e) => sum + e.points_earned, 0),
      max: elements.reduce((sum, e) => sum + e.points, 0),
      elements,
    };
  });

  const metIds = new Set(
    [...outcomes.entries()].filter(([, o]) => o.met).map(([id]) => id),
  );

  return {
    total: dimensions.reduce((s, d) => s + d.earned, 0),
    max: dimensions.reduce((s, d) => s + d.max, 0),
    dimensions,
    branch: pickBranch(scenario.branches, metIds),
    word_count: wordCount,
  };
}
