# Chaos Feature Exploration (5 Cycles)

All ideas remain safe and legal while maximizing disorder, unpredictability, and playful chaos. Each cycle repeats: ideas -> implementation logic -> feasibility reasoning.

## Cycle 1: Spatial Disorder

### Idea 1: Drifting Layout
- Concept: The main sections (header, form, filters, list) reshuffle positions per session.
- Implementation logic:
  - Use CSS grid and apply randomized order values on mount.
  - Persist a session seed in localStorage to avoid constant jumping.
  - Provide a "stabilize" toggle for users who want fixed layout.
- Feasibility: Medium
  - Frontend only, but risks usability if overused. Mitigate with toggle.

### Idea 2: Breathing Typography
- Concept: Headings and list titles subtly expand and contract as if breathing.
- Implementation logic:
  - CSS keyframes change font-size and letter-spacing within small bounds.
  - Apply only to display text, not to inputs.
- Feasibility: Quick
  - Pure CSS, minimal risk.

### Idea 3: Task Swarm
- Concept: Tasks float inside a container, repelling each other like a swarm.
- Implementation logic:
  - Absolute positioning with a simple physics loop (requestAnimationFrame).
  - Constraints keep items within bounds; fallback to list on small screens.
- Feasibility: Hard
  - Performance tuning required, complex interaction with scrolling and selection.

## Cycle 2: Temporal Disorder

### Idea 1: Elastic Deadlines
- Concept: Due dates drift by a small random delta each day.
- Implementation logic:
  - Add due_date_delta column or compute delta on read using a seeded random.
  - Display original date in a tooltip for transparency.
- Feasibility: Medium
  - Needs schema change or deterministic delta logic. Still manageable.

### Idea 2: Time Windows
- Concept: Each task appears only inside a random daily time window.
- Implementation logic:
  - Store a per-task seed and compute window start and end each day.
  - UI hides tasks outside window but offers a reveal control.
- Feasibility: Medium
  - Mostly frontend logic with deterministic seed. Requires UX safeguards.

### Idea 3: Flash Tasks
- Concept: Completing a task spawns a short-lived "flash" task for 5 minutes.
- Implementation logic:
  - Store in-memory or localStorage with expiry timestamp.
  - Cleanup on interval or on page load.
- Feasibility: Quick
  - No backend changes required.

## Cycle 3: Identity Disorder

### Idea 1: Auto Tag Mutation
- Concept: Tasks gain and lose tags based on the title text hash.
- Implementation logic:
  - Add tags table and a task_tags join table, or store in JSON field.
  - Compute tags on create and edit using a deterministic hash.
- Feasibility: Medium
  - Requires schema and UI changes, but logic is straightforward.

### Idea 2: Priority Roulette
- Concept: After each completion, a few tasks reroll priority.
- Implementation logic:
  - On toggle completion, pick N random tasks and update priority.
  - Show a brief "priority changed" note to keep user oriented.
- Feasibility: Quick
  - Simple DB update and UI message.

### Idea 3: Task Fusion
- Concept: Similar low-priority tasks merge into a single task.
- Implementation logic:
  - Use fuzzy match on title and description.
  - Create new merged task; archive old ones with a merged_into field.
- Feasibility: Hard
  - Requires careful merge logic and reversible history.

## Cycle 4: Interaction Disorder

### Idea 1: Morphing Actions
- Concept: Edit and delete buttons occasionally swap icons while retaining meaning.
- Implementation logic:
  - Keep action wiring the same, randomly swap icon components per session.
  - Maintain accessible labels so the action is still clear.
- Feasibility: Quick
  - Frontend only, minimal risk if labels remain stable.

### Idea 2: Delayed Confirmation
- Concept: Completing a task triggers after a random short delay.
- Implementation logic:
  - On click, set a timeout and show countdown.
  - Allow cancel before timeout ends.
- Feasibility: Medium
  - Requires state machine for pending toggles.

### Idea 3: Input Labyrinth
- Concept: The task form randomizes field order and flow.
- Implementation logic:
  - Render fields from an array that is shuffled at mount.
  - Use a stepper to guide input order.
- Feasibility: Medium
  - Needs careful validation and accessibility checks.

## Cycle 5: Narrative Disorder

### Idea 1: Seasonal Shifts
- Concept: Each week the app enters a random "season" with its own rules.
- Implementation logic:
  - Store current season in DB or localStorage with week key.
  - Season changes UI theme and selects active chaos rules.
- Feasibility: Medium
  - Mostly configuration and theming, plus a rule router.

### Idea 2: Glitch Journal
- Concept: Every change generates a surreal log entry.
- Implementation logic:
  - On create/update/delete, append a line to a journal table.
  - Display in a side panel with time and random phrases.
- Feasibility: Quick
  - Low risk, clear scope.

### Idea 3: Scene Gates
- Concept: The app has "scenes" (quiet, storm, focus) that rewire filters and UI.
- Implementation logic:
  - Scenes map to filter presets and UI animations.
  - One scene becomes active per day based on a seed.
- Feasibility: Medium
  - Mostly frontend logic plus a small scene registry.

## Feasibility Summary (Suggested Order)
- Quick: Breathing Typography, Flash Tasks, Priority Roulette, Morphing Actions, Glitch Journal
- Medium: Drifting Layout, Elastic Deadlines, Time Windows, Auto Tag Mutation, Delayed Confirmation, Input Labyrinth, Seasonal Shifts, Scene Gates
- Hard: Task Swarm, Task Fusion
