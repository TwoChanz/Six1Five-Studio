import type { Scenario } from "../types";

/** Authoring checks for a scenario record. Returns a list of problems (empty = valid). */
export function validateScenario(s: Scenario): string[] {
  const problems: string[] = [];
  const err = (msg: string) => problems.push(`${s.id}: ${msg}`);

  if (!s.id) problems.push("scenario is missing an id");
  if (s.industry_pack !== "logistics_fleet") err("industry_pack must be logistics_fleet");
  if (s.status === "approved" && !s.reviewer) err("approved scenarios require a reviewer");
  if (!s.source_basis.trim()) err("source_basis is required");
  if (!s.review_notes.trim()) err("review_notes is required");
  if (s.learning_objectives.length === 0) err("needs at least one learning objective");

  const elementIds = new Set<string>();
  for (const el of s.expected_elements) {
    if (elementIds.has(el.id)) err(`duplicate element id "${el.id}"`);
    elementIds.add(el.id);
    if (el.kind === "max_words") {
      if (!el.max_words || el.max_words < 1) err(`element "${el.id}" needs max_words`);
    } else {
      if (!el.patterns || el.patterns.length === 0) err(`element "${el.id}" needs patterns`);
      for (const p of el.patterns ?? []) {
        try {
          new RegExp(p, "i");
        } catch {
          err(`element "${el.id}" has an invalid pattern: ${p}`);
        }
      }
    }
  }

  const used = new Set<string>();
  for (const dim of s.rubric) {
    for (const item of dim.items) {
      if (!elementIds.has(item.element_id)) {
        err(`rubric item references unknown element "${item.element_id}"`);
      }
      if (used.has(item.element_id)) err(`element "${item.element_id}" is scored twice`);
      used.add(item.element_id);
      if (item.points <= 0) err(`rubric item "${item.element_id}" needs positive points`);
    }
  }
  for (const id of elementIds) {
    if (!used.has(id)) err(`element "${id}" is not in the rubric (would never be scored)`);
  }

  if (s.branches.length === 0) {
    err("needs at least one branch");
  } else {
    const last = s.branches[s.branches.length - 1];
    if (last.when.all_met?.length || last.when.none_met?.length) {
      err("the last branch must be an unconditional default");
    }
    for (const b of s.branches) {
      for (const id of [...(b.when.all_met ?? []), ...(b.when.none_met ?? [])]) {
        if (!elementIds.has(id)) err(`branch "${b.id}" references unknown element "${id}"`);
      }
    }
  }

  return problems;
}
