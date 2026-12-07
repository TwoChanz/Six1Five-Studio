# Radio Skills Simulator — Product Requirements Document

**Status:** Draft v0.1  
**Owner:** Six1Five Studio  
**Platforms:** Responsive web app + mobile app (mobile-first MVP)  
**Initial market:** Logistics yards and fleet operations  
**Last updated:** 2026-12-07

## 1. Product summary

Radio Skills Simulator is a scenario-based training product that helps workers practice clear, concise, standards-aware two-way radio communication before using it on the job. A learner listens to a simulated dispatch or field situation, responds by voice or text, receives an adaptive reply, and gets specific feedback tied to the scenario rubric.

The initial product is deliberately narrow: practical, non-emergency logistics-yard and fleet coordination. The platform architecture should allow future industry packs, but aviation, public safety, and tactical content are not part of the first release.

## 2. Problem

Workers may know their job but lack confidence or practice communicating over radio. Classroom explanations and static phrase lists do not let learners rehearse under realistic, changing conditions. Supervisors need a repeatable way to coach radio discipline and identify common communication errors without interrupting live operations.

## 3. Product vision

Make realistic radio practice accessible from a phone or browser, with measurable skill development and scenarios grounded in reviewed, industry-appropriate procedures.

## 4. Target users and buyers

### Primary learner
- Yard jockey, dock worker, warehouse associate, fleet driver, or field crew member.
- New to a site, radio system, or team procedure; or seeking a refresher.
- Needs short practice sessions and direct, understandable feedback.

### Primary buyer
- Operations manager, safety/training lead, fleet supervisor, or small logistics operator.
- Wants consistent onboarding, reduced avoidable communication errors, and visibility into training completion.

### Initial design partner
- One small or mid-sized logistics, fleet, warehouse, or contractor operation willing to review scenarios and pilot the training.

## 5. Jobs to be done
- As a learner, I want to practice common radio exchanges so I can respond confidently and clearly at work.
- As a learner, I want feedback on what I omitted or said unclearly so I know exactly what to improve.
- As a supervisor, I want staff to practice the same baseline scenarios and see completion and skill trends.
- As a content reviewer, I want every scenario to identify its source, intended procedure, and review status.

## 6. MVP goals and non-goals

### Goals
- Deliver a small, high-quality set of realistic logistics/fleet radio scenarios.
- Support voice response as the main interaction, with text fallback for accessibility and noisy environments.
- Evaluate responses using explicit scenario rubrics, not opaque overall AI judgment.
- Provide immediate coaching, retry, and simple progress tracking.
- Work reliably on mobile browsers and desktop browsers; validate a native mobile app after the pilot.
- Test whether a business will pay for training and reporting.

### Non-goals for MVP
- Training for all industries at once.
- Live radio, dispatch, or communications functions.
- Replacing site-specific standard operating procedures (SOPs), safety training, licensing, or qualified instructors.
- Certifying competency or guaranteeing safety, compliance, or job performance.
- Automated hiring, discipline, or employee ranking decisions.
- Real-time multiuser voice rooms, radio hardware integration, or offline speech models.
- High-fidelity 3D environments or extensive animation.

## 7. MVP experience

1. Learner selects a short practice module and sees its purpose, estimated time, and whether voice is required.
2. The simulator plays a scripted or generated dispatch prompt with a clearly simulated voice.
3. Learner answers using push-to-talk recording or text fallback.
4. Speech is transcribed; the learner can review/edit the transcript before evaluation when appropriate.
5. The scenario evaluates required information and communication behaviors against a structured rubric.
6. A simulated station replies according to the scenario state; the exchange can branch on key omissions or misunderstandings.
7. Learner receives concise feedback, sees the rubric breakdown, and retries or continues.
8. The learner sees personal practice history; a supervisor can view basic team assignment/completion and aggregate rubric performance in a pilot dashboard.

## 8. Functional requirements

### Learner
- FR-01: Browse modules by job context, skill, and difficulty.
- FR-02: Play, pause, replay, and adjust prompt audio.
- FR-03: Submit a voice response using a clear press-to-talk control.
- FR-04: Submit a text response as an alternative.
- FR-05: Show the recognized transcript and allow correction before scoring where feasible.
- FR-06: Return feedback for each rubric dimension with an example of a stronger response.
- FR-07: Allow retry without penalty and show progress over time.
- FR-08: Clearly label simulation audio and prohibit accidental transmission to real channels.
- FR-09: Support captions, keyboard navigation, readable contrast, and non-audio alternatives.

### Scenario/content operations
- FR-10: Store scenarios as versioned structured content with learning objectives, setup, prompt, branches, expected response elements, feedback, and source/reviewer metadata.
- FR-11: Only publish scenarios that pass editorial and domain review.
- FR-12: Allow authorized content admins to draft, test, revise, and retire scenarios.

### Team pilot
- FR-13: Allow an admin to create a team and invite learners.
- FR-14: Assign modules and see completion status.
- FR-15: Show aggregate skill trends with clear sample-size context; no individual punitive ranking.
- FR-16: Export a basic training completion report.

## 9. Scenario rubric (initial)

Each scenario defines which dimensions apply and their weights. The initial candidate dimensions are:
- Correct identification / call-sign equivalent for the simulated workplace.
- Clear acknowledgment of the message or instruction.
- Required operational details included (location, load/task, status, requested action, or other scenario-specific fields).
- Concision and intelligibility.
- Appropriate clarification when information is missing or ambiguous.
- Appropriate escalation or stop-and-check behavior when the scenario indicates uncertainty or risk.

Do not treat aviation prowords, military prowords, or emergency terms as universal. Each industry pack must use its own reviewed vocabulary and procedures. Avoid grading accent, dialect, vocal pitch, or speaking style when the meaning is understandable.

## 10. Content and safety principles
- Scenarios are fictional composites; do not include real customer, employee, facility-security, or operationally sensitive data.
- Separate general communication skills from employer-specific SOPs.
- Domain reviewers approve scenario wording, expected responses, branches, and scoring criteria.
- Feedback explains the rubric and uncertainty; learners can flag an incorrect score.
- No unsafe or legally consequential action should be presented as an instruction to follow in real operations.
- The application is a training simulator, not an operational communications tool.

## 11. Success measures

### Pilot product metrics
- Activation: percentage of invited learners completing one scenario.
- Practice: scenarios completed per active learner per week.
- Learning: change in rubric performance from first attempt to later attempt, reported with sample size and limitations.
- Completion: percentage completing the assigned starter module.
- Reliability: successful audio capture/transcription rate across supported devices and environments.
- Buyer validation: number of qualified pilot conversations, paid pilots, and renewal/expansion intent.

Do not claim reduced incidents or improved operational safety from a small pilot without an appropriately designed study.

## 12. Pricing hypotheses to test
- Individual: free sample scenarios; test $8–$15/month for a fuller library and progress tracking.
- Small team pilot: test $100–$300/month for a small team, assignments, and basic reporting.
- Larger enterprise: quote only after validating procurement, privacy, integration, and reporting requirements.

These are discovery hypotheses, not published prices or validated willingness-to-pay.

## 13. MVP release criteria
- At least 10 reviewed logistics/fleet scenarios across 3–4 foundational skills.
- A subject-matter reviewer signs off on every published scenario and its rubric.
- Voice and text flows work end-to-end on current target mobile and desktop browsers.
- No transmission capability or path to a live radio channel exists.
- Learner can understand and challenge feedback; score changes are explainable by rubric elements.
- Privacy notice, consent, deletion, and retention behavior are documented before a live pilot.
- At least one design partner completes a pilot review and provides structured feedback.

## 14. Key risks and mitigations
- **Incorrect or overconfident coaching:** use structured expected elements, reviewer approval, transparent rubrics, and a learner flag path.
- **ASR errors:** show transcript, permit correction, offer text mode, and do not penalize speech traits.
- **Industry-specific variation:** label training scope; allow site-specific reviewed overlays later.
- **Low buyer willingness to pay:** validate with paid pilots before building broad platform features.
- **Privacy concerns:** minimize audio retention, define deletion/consent, and avoid using employee scoring for punitive decisions.
- **Scope creep:** keep the first content pack to logistics/fleet and the first reports basic.

## 15. Open questions
- Which exact first buyer and operating environment will be the design partner: terminal yard, warehouse, local delivery fleet, or contractor field crew?
- What communication procedure or SOP is the training meant to reinforce, and who is qualified to review it?
- Are voice recordings retained at all, and if so, for how long and for what purpose?
- Should team pilots use per-seat or per-site pricing after initial validation?
- Should the first launch be a responsive web app/PWA, with native mobile apps after proof of demand?
