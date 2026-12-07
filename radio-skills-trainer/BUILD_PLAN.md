# Radio Skills Simulator — Build Plan (vertical slice 1)

**Status:** In progress · **Source of truth:** `docs/` (PRD, MVP roadmap, scenario spec, validation plan)

## 1. What exists today (inspection results)

- The workspace is the **Six1Five Studio portfolio site** (`/`): Vite 5 + React 18 + TypeScript 5.6 SPA with an Express/Drizzle API, Wouter routing, Tailwind, deployed to Vercel. Its root `tsconfig.json` only includes `client/src`, `shared`, `server`. No test framework is configured.
- **No Radio Skills Simulator project, code, or docs existed.** The five product documents were supplied as uploads (the Windows paths in the brief are not reachable from this environment); they are copied unchanged into `docs/`.
- The portfolio repo is not a good home for this product: different audience, different deploy (Vercel config rewrites every path to the portfolio `index.html`), and the portfolio's admin/DB/analytics stack is out of scope for a training simulator.

**Decision:** scaffold a self-contained app in `radio-skills-trainer/` with its own `package.json`, using the **same stack versions** as the portfolio (React 18, Vite 5, TS 5.6) so it can be moved to its own repo or wired into the portfolio later. No portfolio file is modified.

## 2. MVP architecture

```
radio-skills-trainer/
  docs/                 product docs (verbatim copies)
  src/
    types.ts            Scenario schema (mirrors docs/SCENARIO-SPEC.md field names)
    data/scenarios.ts   3 fictional PROTOTYPE scenarios (status: draft, no reviewer)
    lib/normalize.ts    transcript normalisation + word count
    lib/scoring.ts      deterministic rubric scorer + branch selection
    lib/validate.ts     scenario authoring checks (used by tests)
    lib/speech.ts       feature-detected Web Speech wrappers (TTS + recognition)
    hooks/              useSpeechSynthesis, useSpeechRecognition, useHashRoute
    components/         SimulationBanner, ScenarioList, ScenarioPlayer, PromptPanel,
                        ResponseForm, FeedbackPanel
    App.tsx, main.tsx, styles.css
```

Key decisions

| Decision | Why |
|---|---|
| Client-only SPA, no backend, no accounts, no storage | Slice goal is learner flow + scoring; avoids privacy surface (nothing persisted). |
| Scenarios are typed data with the spec's snake_case field names | Maps 1:1 to future versioned JSON/DB content; reviewers read the spec, not code. |
| Scoring is **deterministic**: each rubric item points at an authored `expected_element` (regex alternatives over normalised text) | Explainable (we return the matched span per element), testable, cannot invent operational rules. |
| Scorer only sees text. Nothing about audio, accent, pitch, pace or confidence reaches it | Honors "do not score speech traits". |
| Voice = Web Speech API recognition when available; transcript is **always shown in an editable box and only scored after the learner submits** | FR-05; ASR errors never silently lower a score. Text entry is always available. |
| Audio is never recorded or stored (no `MediaRecorder`). UI discloses that some browsers send speech to the browser vendor's recognition service | Privacy honesty; Chrome behaves this way. |
| Prompt audio = `speechSynthesis` with captions always on screen, replay, stop, mute, rate | FR-02, FR-09; works with no audio at all. |
| Branching = ordered `branches[]` with conditions over element ids (first match wins, last is default) | Matches spec's branch model without a state machine. |
| Every scenario shows a **Draft / awaiting domain review** badge and its source basis; validator rejects `approved` without reviewer | PRD §10/§13, spec review workflow. |

## 3. Vertical-slice checklist

- [x] Inspect workspace, decide location, install deps
- [x] `BUILD_PLAN.md`
- [ ] Types + 3 prototype scenarios + validator
- [ ] Normaliser + scorer + branch selection (+ unit tests)
- [ ] Speech wrappers/hooks with graceful fallback
- [ ] Scenario list → briefing → exchange → feedback → retry UI
- [ ] Accessible, responsive styling; simulation banner on every screen
- [ ] Flow tests (text path, voice path with mocked recognition, retry, empty/error states)
- [ ] README with exact commands; run check, test, build

## 4. Risks and assumptions

- **Content is not approved.** Scenarios are illustrative drafts; the spec example is reused as draft content. A qualified logistics/fleet reviewer must review them before any pilot.
- **Keyword rubrics are brittle.** Valid wording can be missed (and rare wording could falsely match). Mitigation: authored alternatives, example response must score full marks (tested), UI states the limitation. A flag/appeal path is **not** built yet (needs storage); the UI says so instead of faking one.
- **ASR varies by browser.** Web Speech recognition is Chrome/Edge/Safari-dependent and may be cloud-backed. Hence editable transcript + text fallback. Real reliability data belongs in the pilot.
- **Single-turn exchanges.** Each scenario is prompt → learner reply → dispatcher branch reply → feedback. The spec's optional learner follow-up turn after a branch is deferred.
- **Not a PWA yet.** Responsive web only; manifest/service worker deferred. No native apps.
- Unverified in a real browser with real speech hardware: tests mock the Web Speech APIs.

## 5. Test strategy

- Unit (Vitest): normaliser; scorer per scenario (full marks on the example response, partial/zero cases, branch selection, evidence spans, absence checks, word limits); validator (rejects bad scenarios; accepts shipped ones; shipped drafts are never `approved`).
- Component/flow (Testing Library + jsdom): browse → select → start → respond by text → feedback → retry; voice path with mocked `SpeechRecognition` (transcript lands in the editable box, not auto-scored); unsupported-speech fallback; empty-submit error; banner presence.
- Gates: `npm run check` (tsc), `npm test`, `npm run build`.
- Manual (not yet done here): real mic + TTS on mobile Safari and desktop Chrome.
