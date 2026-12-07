/**
 * Scenario content schema. Field names intentionally mirror
 * docs/SCENARIO-SPEC.md so content can later move to versioned JSON/DB rows.
 */

export type ScenarioStatus = "draft" | "review" | "approved" | "retired";
export type Difficulty = "beginner" | "intermediate" | "advanced";

/**
 * How an expected element is checked against the normalised transcript:
 * - `present`:   met when ANY pattern matches.
 * - `absent`:    met when NO pattern matches (e.g. an unsupported completion claim).
 * - `max_words`: met when the word count is <= `max_words`.
 */
export type ElementKind = "present" | "absent" | "max_words";

export interface ExpectedElement {
  id: string;
  /** Meaning-level description shown to the learner. */
  description: string;
  kind: ElementKind;
  /** Regex SOURCES (case-insensitive) tested against normalised text. */
  patterns?: string[];
  max_words?: number;
  /** Feedback when the element is met / not met. */
  met_feedback: string;
  missing_feedback: string;
}

export interface RubricItem {
  element_id: string;
  points: number;
  /** Scoring anchor: what earns these points. */
  anchor: string;
}

export interface RubricDimension {
  id: string;
  label: string;
  rationale: string;
  items: RubricItem[];
}

/** Condition over expected-element ids. Empty condition = default branch. */
export interface BranchCondition {
  all_met?: string[];
  none_met?: string[];
}

export interface Branch {
  id: string;
  label: string;
  when: BranchCondition;
  /** Simulated station reply (text; may be spoken). */
  reply: string;
  /** Extra coaching note shown with feedback for this branch. */
  note?: string;
}

export interface Reviewer {
  name: string;
  role: string;
  review_date: string;
}

export interface Scenario {
  id: string;
  title: string;
  industry_pack: "logistics_fleet";
  version: number;
  status: ScenarioStatus;
  skill_tags: string[];
  difficulty: Difficulty;
  duration_seconds: number;
  learning_objectives: string[];
  scenario_setup: string;
  /** The call identifier the learner uses in this fictional workplace. */
  call_identifier: string;
  initial_prompt: string;
  expected_elements: ExpectedElement[];
  acceptable_variants: string[];
  /** A strong model answer; the test suite asserts it earns full marks. */
  example_response: string;
  branches: Branch[];
  rubric: RubricDimension[];
  hint?: string;
  debrief: string;
  source_basis: string;
  /** Required before `status: "approved"`. */
  reviewer: Reviewer | null;
  review_notes: string;
}

/* ---------- scoring results ---------- */

export interface ElementResult {
  element_id: string;
  description: string;
  met: boolean;
  /** Transcript span (or measurement) that informed the result. */
  evidence: string | null;
  feedback: string;
  points: number;
  points_earned: number;
}

export interface DimensionResult {
  id: string;
  label: string;
  earned: number;
  max: number;
  elements: ElementResult[];
}

export interface ScoreResult {
  total: number;
  max: number;
  dimensions: DimensionResult[];
  branch: Branch;
  word_count: number;
}
