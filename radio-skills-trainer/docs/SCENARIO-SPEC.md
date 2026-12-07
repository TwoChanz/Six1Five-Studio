# Radio Skills Simulator — Scenario Content Specification

**Status:** Draft v0.1  
**Initial pack:** Logistics yard and fleet operations  
**Audience:** Scenario authors, reviewers, and implementers

## Authoring principles
- Teach one or two observable skills per scenario.
- Use realistic but fictional names, locations, loads, and call identifiers.
- Keep the simulated exchange short enough for repeated practice.
- Distinguish site-specific procedures from general radio communication habits.
- State acceptable alternatives; do not grade exact wording when equivalent meaning is clear.
- Define what the learner should do when information is missing, conflicting, or unclear.
- Do not copy real site frequencies, sensitive layouts, customer details, or security procedures.
- Do not use emergency or specialist terminology unless the partner's reviewed procedure requires it.

## Scenario record fields

| Field | Requirement | Description |
|---|---|---|
| `id` | Required | Stable unique identifier, e.g. `yard-clarify-001`. |
| `title` | Required | Short learner-facing name. |
| `industry_pack` | Required | Initial value: `logistics_fleet`. |
| `version` | Required | Semantic or integer content version. |
| `status` | Required | `draft`, `review`, `approved`, `retired`. |
| `skill_tags` | Required | Skills trained, e.g. `acknowledgment`, `clarification`. |
| `difficulty` | Required | `beginner`, `intermediate`, or `advanced`. |
| `duration_seconds` | Required | Target time for a complete attempt. |
| `learning_objectives` | Required | Observable outcomes. |
| `scenario_setup` | Required | Fictional context, learner role, and relevant constraints. |
| `initial_prompt` | Required | Dispatch/field prompt played to the learner. |
| `expected_elements` | Required | Meaning-level elements a strong response should contain. |
| `acceptable_variants` | Required | Alternate wording or sequence accepted by reviewer. |
| `branches` | Required | Conditions and simulated follow-up lines. |
| `rubric` | Required | Dimensions, weights, scoring anchors, and rationale. |
| `hint` | Optional | Coaching prompt available before or after retry. |
| `debrief` | Required | Key takeaway in plain language. |
| `source_basis` | Required | SOP, training reference, expert interview, or explicitly marked general practice. |
| `reviewer` | Required before approval | Reviewer name/role and review date. |
| `review_notes` | Required before approval | Known limitations and scope of applicability. |

## Example scenario (illustrative, not operational instruction)

### `yard-clarify-001` — Confirm a location before moving

- **Skill tags:** acknowledgment, clarification, concise readback.
- **Difficulty:** beginner.
- **Objective:** Learner acknowledges the request, identifies the unclear location, and asks for clarification before acting.
- **Setup:** Fictional warehouse yard. A dispatcher gives an incomplete location for a routine equipment move. No real site details are used.
- **Initial prompt:** “Unit 12, move the empty trailer to the north door.” The simulated map/context intentionally does not identify which of two north-side doors is intended.
- **Strong response elements:** identifies self using the scenario call identifier; acknowledges the request; asks which north door; does not claim movement is complete.
- **Branch A — learner asks a clear clarification:** dispatcher specifies a fictional door; learner gives a concise acknowledgment. End with feedback on confirmation and clarity.
- **Branch B — learner repeats an ambiguous instruction:** dispatcher prompts, “Confirm which north door?” Feedback notes the unresolved ambiguity and offers a retry.
- **Branch C — learner claims action complete:** explain that the scenario lacked enough information to verify the correct destination; do not frame this as a real-world command. Invite retry.
- **Rubric:** identification (0–2), acknowledgment (0–2), clarification of missing location (0–3), concise intelligibility (0–2), avoids unsupported completion claim (0–1). Total: 10.
- **Acceptable variants:** Any brief wording that clearly identifies the unit, asks which door, and confirms only after receiving the location.
- **Debrief:** When a key location is ambiguous, ask a concise clarification before stating that the task is understood or complete.
- **Reviewer note:** This is a fictional communication exercise. Actual procedures must be supplied and approved by the participating employer.

## Scoring guidance
- Score each dimension from 0 to its defined maximum using explicit anchors.
- A zero means the required behavior is absent or contradicted; partial credit reflects understandable but incomplete performance.
- Do not score accent, dialect, pitch, gender, age, or perceived confidence.
- If transcription confidence is low or the transcript changes meaning, ask the learner to review the transcript or use text entry instead of assigning a low score.
- Return the specific transcript span or missing semantic element that informed each score.
- Never let an LLM invent new operational requirements during scoring; only score authored rubric items.
- Keep an appeal/flag mechanism for feedback that appears incorrect.

## Review workflow
1. Author drafts scenario and rubric.
2. Content editor checks clarity, accessibility, and fictionalization.
3. Domain reviewer checks technical procedure and local scope.
4. Pilot learners test comprehension and interaction.
5. Reviewer resolves feedback; version is approved and published.
6. Material change creates a new version and review record.

## Provenance and standards
The initial logistics pack must be based on the participating employer's approved training/SOP materials and reviewer input. The supplied research notes include FAA AIM/FAASTeam, aviation training apps, tactical references, and commercial platforms; those are not substitutes for logistics-specific procedures. Maintain an explicit source record for every rule. Aviation and public-safety packs require separate qualified reviewers and distinct rubrics before release.
