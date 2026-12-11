# PHASE 2 — Functional Application Build

> **Project:** Gamified Fitness & Cognitive Development Web App  
> **Phase 1 deliverable:** React + Vite frontend prototype, recreated from the existing Figma design and deployed to Vercel  
> **Phase 2 goal:** Turn the existing prototype into a real, persistent, multi-user application without redesigning it from scratch  
> **Frontend:** Keep the existing React + Vite + TypeScript application  
> **Recommended backend:** Supabase (PostgreSQL, Auth, Row Level Security, Storage only if needed)  
> **Primary instruction:** Implement real functionality behind the existing UI. Preserve the visual design and keep the code simple, typed and maintainable.

---

## 0. Mission and product boundary

Read this document together with the existing `PLAN.md` and `UI.md` before coding.

The product is a **fitness and cognitive-development website with gamification**. It is not a video game, RPG simulator or virtual-world project.

The website helps people:

1. Set realistic physical and cognitive development goals.
2. Receive personalized daily tasks.
3. Complete tasks and submit appropriate evidence.
4. Track real task history and progress.
5. Stay motivated through a companion pet, collection, rivals, friends and leaderboards.
6. Discover local gym, college and park challenge boards.

The pet is a motivational companion and a visual representation of in-app progress. The fitness platform remains the product.

Every implementation decision must improve at least one of these outcomes:

- Useful task discovery and completion.
- Motivation and return behaviour.
- Trustworthy completion records.
- Fair competition and accountability.

Do not add unrelated game mechanics, combat, fictional world systems, paid loot boxes or complicated currencies.

### Read before modifying the repository

1. Read `PLAN.md` completely. It describes Phase 1 and its existing UI requirements.
2. Read `UI.md` completely. It is the visual and interaction reference.
3. Read this `PHASE2_README.md` completely.
4. Inspect the current source code, package files, deployment setup, Git history and existing Supabase/Figma configuration.
5. Inspect the deployed Phase 1 behaviour before changing components.

**Do not replace the Phase 1 UI with a new design.** Preserve the existing Figma-derived layout, component styling, navigation and responsive behaviour. Add loading, success, error, empty and permission states in the same design language.

---

# 1. Phase 2 scope

## 1.1 Implement real functionality

Phase 2 should make these systems genuinely functional:

- User registration, login, logout and session persistence.
- Private user profile and onboarding preference persistence.
- Pet catalogue, ownership, active pet selection, pet progression and pet mood.
- Personalized daily task assignment using deterministic rules.
- Task start, resume, minimum-duration gate and completion lifecycle.
- Exactly three verification levels: self-reported, app-verified and sensor-verified.
- Physical and cognitive attribute progression.
- Calendar backed by actual activity history.
- Public trainer profiles with privacy controls.
- Friends and challenge requests.
- Weekly/monthly leaderboards based on eligible verified activity.
- Explore map with real browser geolocation, actual OpenStreetMap tiles and nearby quest boards.
- Seeded NPC/venue challenge boards for demo locations such as gyms, colleges and parks.
- Safe user-created challenge posts using approved task templates, if the existing Phase 1 UI includes this flow.
- Vercel deployment connected to the production Supabase project.

## 1.2 Keep these out of scope

Do not build these in Phase 2 unless a required flow cannot work without them:

- Native Android or iOS applications.
- Background location tracking.
- Real-time tracking of nearby people.
- Creature battles or combat.
- Collaborative world events.
- Payments, subscriptions, paid revive items or loot boxes.
- An LLM that freely invents exercise prescriptions.
- Medical diagnosis, treatment or health claims.
- An elaborate NPC dialogue engine.
- Video upload or storage of exercise sessions.
- Complex microservices or a separate custom Node/Express backend.

Do not add features just to increase code volume.

---

# 2. Inspect Phase 1 before implementation

Before changing code, create a short implementation audit:

- Which routes already exist?
- Which pages already match Figma?
- Which components are reusable?
- Which flows currently use mock data?
- Where is the 20-pet catalogue stored?
- How is the minimum-duration timer currently implemented?
- Which map library and tile source are already configured?
- Is Vercel deployment already connected?
- Is a Supabase project/client already configured?
- What Git branch and remote are currently in use?

Keep good existing work. Refactor only where needed for real data or security.

Do not reinitialize an existing Git repository, delete the current deployment configuration, or replace the current project structure without a clear technical reason.

---

# 3. Recommended backend: Supabase

Use Supabase as the single backend unless the repository already has a working backend that should be retained.

Use:

- Supabase Auth for accounts and sessions.
- Supabase PostgreSQL for application data.
- Row Level Security (RLS) for authorization.
- SQL migrations for schema changes and seed data.
- Supabase RPC/database functions for authoritative operations such as starting and completing tasks, awarding rewards and accepting challenges.
- Supabase Storage only if user-uploaded avatars are genuinely needed. Pet artwork should remain static local assets.

Do not introduce Prisma, a separate Express server, Firebase or another database merely for preference. Do not duplicate backend systems.

### Environment variables

Use the Vite-compatible public variables:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Never put a Supabase `service_role` key, database password, private API key, Figma token or Vercel token in frontend environment variables or committed files.

The browser may use only the public anon/publishable key. RLS must protect all private data. Any privileged server-side operation must run through a trusted Supabase Edge Function or appropriately secured database function, never by exposing the service role key to React.

Create `.env.example` with placeholder values. Ensure `.env` is ignored by Git.

### If Supabase credentials are unavailable

Do not invent credentials or claim that persistence works.

Continue independent work by:

1. Writing SQL migrations and seed scripts.
2. Implementing typed Supabase access modules.
3. Adding clear environment validation and setup instructions.
4. Keeping a clearly labelled local development/demo mode only if it helps the UI remain testable.

Do not silently fall back to mock data in production. Show a clear setup or connection error rather than pretending a real account or task was saved.

---

# 4. Database design

Keep the schema normalized enough to protect data and support the required screens. Avoid one enormous JSON column containing the entire user state.

Use UUID primary keys, foreign keys, timestamps and indexes where appropriate. Use `timestamptz` for timestamps and store a user's IANA time-zone name for daily assignment and calendar boundaries.

The following is a recommended logical model. Adapt names to existing conventions, but preserve the relationships and security intent.

## 4.1 `profiles`

Private account-level profile data:

- `id` — UUID matching `auth.users.id`.
- `username` — unique, normalized handle.
- `display_name`.
- `avatar_path` — optional storage path; do not require an uploaded image.
- `timezone` — IANA timezone, with a sensible default.
- `created_at`, `updated_at`.

Do not store passwords or duplicate auth credentials.

## 4.2 `user_preferences`

Private onboarding and personalization settings:

- `user_id`.
- `primary_focus` — physical, cognitive or both.
- `physical_level` — beginner, intermediate or advanced.
- `cognitive_level` — beginner, intermediate or advanced.
- `physical_focus_areas` — allowed values: upper-body/arms, core, legs, endurance, mobility.
- `cognitive_focus_areas` — memory, logic, focus, reading comprehension, vocabulary/language, chess/puzzles.
- `daily_available_minutes`.
- `preferred_schedule` and `rest_days`.
- `equipment_access`.
- `activity_preferences` and `activity_exclusions`.
- `onboarding_completed_at`.
- `created_at`, `updated_at`.

Do not request or store medical diagnoses. Do not infer medical fitness from task performance.

## 4.3 `public_trainer_profiles`

Store only fields explicitly intended to be publicly visible:

- `user_id`.
- `display_name` and `username`.
- `bio` and optional avatar path.
- `is_public`.
- `nearby_discovery_enabled`.
- `active_user_pet_id` only if the foreign key can be maintained safely.
- `created_at`, `updated_at`.

Do not expose private onboarding preferences, exact activity history, email, precise location or private task evidence through public profile queries.

## 4.4 `pet_catalogue`

Seed the 20 original pets defined by Phase 1:

- `id`, `slug`, `name`, `description`.
- `rarity`: common, rare, mythic, legendary or godly.
- `body_plan`: bipedal or quadrupedal.
- `art_path` or local asset identifier.
- `unlock_rule` or a structured unlock requirement.
- `is_starter_available` and `is_active`.

Rarity is collectible classification only. It must not multiply XP, attributes, task scores or leaderboard placement.

Do not use slime-like, amorphous or blob creatures. Retain bipedal or quadrupedal anatomy from Phase 1.

## 4.5 `user_pets`

One row for each creature owned by a user:

- `id`, `user_id`, `pet_catalogue_id`.
- `nickname` — optional.
- `level`, `xp`.
- `bond_level`.
- `mood_state` — happy, excited, focused, sleepy, concerned, proud or resting.
- `vitality` — bounded value, if retained in the existing UI.
- `is_active`.
- `unlocked_at`, `created_at`, `updated_at`.

Enforce at most one active pet per user using a safe database constraint or transaction. Users may switch active pets without losing the previous pet's progress.

Store attribute values in a related table rather than an unvalidated JSON blob if practical.

## 4.6 `user_pet_attributes`

Store attribute progression per owned pet:

Physical attributes:

- `upper_body_strength`.
- `core_strength`.
- `leg_strength`.
- `endurance`.
- `mobility`.

Cognitive attributes:

- `memory`.
- `logic`.
- `focus`.
- `reading_comprehension`.
- `vocabulary`.

Attributes describe the pet's in-app progression based on the user's eligible activities. They are not medical or scientific measurements of the human user.

Only the server-side reward operation may change these values. Do not let the client submit arbitrary stat increases.

## 4.7 `task_catalogue`

A curated library of physical and cognitive tasks:

- `id`, `slug`, `title`, `description`.
- `category`: physical or cognitive.
- `skill_key`: one of the supported physical/cognitive attributes.
- `difficulty`: beginner, intermediate or advanced.
- `estimated_duration_minutes`.
- `minimum_active_duration_seconds`.
- `verification_level`: self_reported, app_verified or sensor_verified.
- `equipment_requirements`.
- `instructions` and safe alternatives/modifications.
- `base_xp` and `base_competitive_points`.
- `is_active`, `created_at`, `updated_at`.

Seed a small, useful, reviewed catalogue first. Do not generate unlimited random tasks. Make all task rules explicit and versionable.

## 4.8 `daily_tasks`

A user's assigned or accepted task instance:

- `id`, `user_id`, `task_catalogue_id`.
- `assigned_for_date` — date in the user's timezone.
- `source`: daily_plan, npc_board, user_challenge or direct_challenge.
- `status`: assigned, in_progress, awaiting_verification, completed, rejected, skipped or expired.
- `started_at` — server timestamp.
- `minimum_active_duration_seconds_snapshot` — copied from the task at assignment/start so later catalogue edits do not change an active task's rules.
- `completed_at`.
- `verification_level_snapshot`.
- `challenge_id` — nullable.
- `created_at`, `updated_at`.

Keep a historical record. Do not overwrite yesterday's tasks when generating a new day.

## 4.9 `task_verification_records`

Store a distinct evidence record for each submission:

- `id`, `daily_task_id`, `user_id`.
- `verification_level`.
- `status`: pending, passed, failed or needs_review.
- `evidence_summary` — structured, minimal, non-sensitive evidence.
- `score` and `confidence` where relevant.
- `verifier_version`.
- `submitted_at`, `reviewed_at`.

Never store raw exercise camera footage. Store only the minimum structured metrics needed to represent a sensor session.

## 4.10 `activity_events`

Append-only records for the calendar and audit trail:

- `id`, `user_id`, `daily_task_id`.
- `event_type`: task_started, task_completed, verification_passed, verification_failed, pet_mood_changed, pet_levelled_up, pet_unlocked, challenge_joined, challenge_completed, etc.
- `event_data` — small structured metadata.
- `occurred_at`.

Do not use this event table as a replacement for transactional task or pet tables. It is a timeline/history source.

## 4.11 `venues` and `quest_boards`

`venues`:

- `id`, `name`, `category` — gym, college, park, library or other allowed category.
- `latitude`, `longitude`.
- `public_description`.
- `is_demo_seed`, `is_active`.
- `created_at`, `updated_at`.

`quest_boards`:

- `id`, `venue_id`, `owner_user_id` nullable for system/NPC boards.
- `name`, `description`.
- `visibility` — public or invite_only.
- `status`, `created_at`, `updated_at`.

Use PostGIS geography/geometry support for nearby queries if the existing Supabase project has PostGIS enabled. If unavailable, enable it through a migration where supported or use a documented indexed coordinate fallback. Do not calculate distances from arbitrary client-supplied venue data.

## 4.12 `friendships`, `challenges` and `challenge_participants`

`friendships`:

- `id`, `requester_id`, `addressee_id`.
- `status`: pending, accepted, declined or blocked.
- `created_at`, `updated_at`.
- Prevent duplicate or self-friend requests.

`challenges`:

- `id`, `creator_id` nullable for NPC/system challenges.
- `venue_id` nullable.
- `task_catalogue_id` or approved challenge template.
- `title`, `description`.
- `scope`: direct, friends or public_local.
- `starts_at`, `ends_at`.
- `max_participants`.
- `status`: draft, active, completed, expired, cancelled or reported.
- `created_at`, `updated_at`.

`challenge_participants`:

- `id`, `challenge_id`, `user_id`.
- `status`: invited, accepted, declined, joined, completed or withdrawn.
- `joined_at`, `completed_at`.
- Unique constraint on challenge/user.

User-created challenges must initially be based on approved task templates and safe fields. Add report/expiry controls. Do not accept arbitrary unsafe exercise instructions without moderation.

## 4.13 Leaderboard data

Do not let users submit their own leaderboard points.

Calculate weekly and monthly scores from completed task records and successful verification records using a server-side query, view or RPC.

Provide separate physical, cognitive and overall views. Define the scoring weights in one documented place and keep them consistent.

---

# 5. Authentication, authorization and privacy

## Authentication flows

Implement:

- Sign up with email and password.
- Login.
- Logout.
- Persistent session restoration on reload.
- Password reset flow if enabled by the Supabase project.
- Protected application routes.
- Clear loading and error states.

After successful registration, route the user to onboarding unless onboarding has already been completed. Returning users should land on Today.

## Row Level Security is mandatory

Enable RLS on every table containing user data.

Policies must ensure:

- Users can read and update their own private profile/preferences.
- Users can read and update only their own owned pets and private progress.
- Users cannot directly write XP, attributes, verification status or competitive points.
- Public trainer profile reads expose only explicitly public fields.
- A user's private task evidence is not visible to other users.
- Friendship requests and challenge participation are visible only to appropriate participants.
- Challenge board visibility rules are enforced in the database.
- Public venue/board information can be read without exposing private owner details.

Do not rely on hiding buttons in React as security. Enforce authorization on the database/server side.

Do not make a private table publicly readable simply to make a leaderboard or profile easier to build. Use safe views or RPCs that return only permitted fields.

## Privacy rules

- Do not show exact real-time player locations.
- Nearby discovery must be opt-in.
- Ask for browser geolocation only when the user opens Explore or chooses a location action.
- Do not store continuous location trails.
- Do not store raw camera videos.
- Make public profile visibility configurable.
- Keep daily task history private by default. Public profiles may display aggregate achievements and pet stats only when allowed.

---

# 6. Onboarding and personalized task assignment

## 6.1 Persist onboarding

Connect the Phase 1 onboarding screens to real Supabase data.

Persist:

- Username/display name.
- Physical and cognitive starting levels.
- Preferred physical focus areas.
- Preferred cognitive focus areas.
- Available time per day.
- Schedule/rest days.
- Equipment access.
- Activity preferences and exclusions.
- Timezone.
- Selected starter pet.
- Onboarding completion timestamp.

Validate inputs before saving. Show actionable errors and allow users to resume incomplete onboarding.

Do not collect medical diagnoses or unnecessary health data.

## 6.2 Rule-based personalization first

Do not add an LLM dependency for task assignment. Use a deterministic recommendation engine that is easy to inspect and test.

The assignment engine should consider:

- User-selected physical/cognitive focus.
- Starting level.
- Available time.
- Equipment access.
- Preferred schedule and rest days.
- Previous task completions and failures.
- Recent task repetition.
- Task duration and difficulty.
- User-selected exclusions.

Rules:

1. Generate a manageable daily plan, normally 2–4 tasks based on available time and the user's preferences.
2. Do not require a task from every category every day.
3. Respect rest days and do not prescribe a daily high-intensity exercise schedule.
4. Avoid assigning the same task repeatedly when alternatives exist.
5. Match beginner users to beginner tasks initially.
6. Increase difficulty gradually only after consistent successful completion.
7. Reduce difficulty or offer an alternative after repeated failures or user feedback.
8. Never assign equipment-dependent tasks when the user lacks the equipment.
9. Let users skip or swap an unsuitable task with a reasonable limit; do not force a user to perform an unsafe task.
10. Use task catalogue entries with explicit instructions and verification methods.

Keep the recommendation logic in a small, testable module, for example `src/features/tasks/task-recommendation.ts`, with unit tests. Do not bury rules in page components or database triggers.

## 6.3 NPC and location task boards

System-owned boards should be seeded for demo gyms, colleges and parks. These boards must work before there are any user-created challenges.

Examples:

- Gym board: push-ups, squats, core and endurance tasks.
- College board: short workouts, memory, logic and focus challenges.
- Park board: walking or mobility challenges.
- Library board: reading comprehension, vocabulary and logic tasks.

Use curated task templates. Board tasks must show category, difficulty, duration, instructions, verification level and reward before the user joins.

---

# 7. Task lifecycle and mandatory minimum-duration gate

This is a non-negotiable requirement.

A user must not be able to submit, finish or mark a task complete before its configured minimum active duration has elapsed.

## 7.1 Task start

When the user presses Start:

1. Call a trusted Supabase RPC/database operation to start the task.
2. The server records `started_at` using server time.
3. Persist the task as `in_progress`.
4. Return the server timestamp and the stored minimum duration.
5. Display the countdown using that server timestamp.
6. If the user closes the tab, reloads, navigates away or returns later, fetch the in-progress task and reconstruct the remaining time from server data.

Do not use a client-only JavaScript countdown as the authority. Browser time can be changed and component state can be reset.

## 7.2 Minimum duration rules

Use the task catalogue's `minimum_active_duration_seconds` field. Keep it separate from estimated duration.

Required example:

- A 10-push-up or 20-push-up task must use a minimum duration of at least **300 seconds (5 minutes)**.
- Other exercises and cognitive tasks should have their own sensible task-specific minimums.
- Do not assign one universal five-minute minimum to every task.
- Store a snapshot of the rule on the assigned task so changing the catalogue does not alter an already-started task.

The minimum duration is a gating rule, not evidence that the activity occurred.

## 7.3 UI behaviour

Before the minimum duration elapses:

- Show the remaining time and a clear explanation.
- Hide the final `Done`, `Submit`, `Verify` or `Mark complete` action. Do not only disable it.
- Do not allow the user to submit completion through another page or modal.
- Keep the task status `in_progress`.

After the minimum duration elapses:

- Reveal the appropriate next action.
- Self-reported task: `Confirm completion`.
- App-verified task: `Submit answers` or equivalent.
- Sensor-verified task: `Run/submit sensor verification`.

The server must independently enforce the minimum-duration rule on every completion/submission operation. Never trust the frontend timer.

A user may close the task view while the timer is running. It is the completion action, not access to the rest of the site, that is gated. The countdown should continue based on server time.

## 7.4 Task state transitions

Use a clear state machine:

```text
assigned
  -> in_progress
  -> awaiting_verification (where applicable)
  -> completed

in_progress -> skipped / expired
awaiting_verification -> completed / rejected
```

Do not allow invalid backward transitions or duplicate rewards. Repeated button clicks and network retries must be idempotent.

---

# 8. Exactly three verification levels

Implement exactly these three verification types in the product UI and data model. Do not invent a fourth level.

## Level 1 — Self-reported

Use for tasks that cannot reasonably be verified by the app or browser sensor.

Examples:

- A user completes an offline activity and confirms it.
- An activity whose outcome is personal and cannot be objectively checked.

Requirements:

- Show the label `Self-reported` clearly.
- Ask for an explicit confirmation.
- Record the user's declaration and timestamp.
- Treat the evidence as low-trust.
- Do not call it sensor-verified or automatically describe it as proven.
- Give it personal progress credit if configured, but no competitive points or only a clearly limited contribution. Prefer excluding self-reported completions from the competitive leaderboard until the scoring model is tested.

## Level 2 — App-verified

The application validates an answer or completed in-app interaction.

Examples:

- Memory exercises.
- Vocabulary recall.
- Logic puzzles.
- Reading comprehension quizzes.
- Chess puzzles with validated answers/results.

Requirements:

- The client submits answers, not the correct answer key.
- Validate answer keys on the server/database function so they are not trivially visible in the browser bundle.
- Record score, attempt count, task instance and timestamp.
- Apply task-specific pass thresholds.
- Return a clear passed/failed result.
- Prevent duplicate submissions from awarding duplicate XP.

A quiz demonstrates performance on the questions asked. Do not claim it proves the user read an entire book or completed an unrelated offline activity.

## Level 3 — Sensor-verified

Use browser camera and MediaPipe Pose Landmarker for a small supported set of bodyweight exercises.

Initial exercise priorities:

1. Push-up rep counting.
2. Squat rep counting.

Add plank duration or other exercises only after the first two are reliable.

Requirements:

- Ask for camera permission only after the user starts a sensor-verified task.
- Explain why the camera is needed and that processing happens locally in the browser.
- Show camera positioning and visibility guidance.
- Detect required pose landmarks and visibility/confidence.
- Use a movement state machine (for example, top -> bottom -> top) to count repetitions.
- Reject frames/sessions when landmark visibility is inadequate.
- Require the target repetitions and task-specific minimum-duration gate.
- Submit aggregate evidence such as exercise type, rep count, session duration, detector version and confidence summary.
- Never upload or store raw camera video by default.
- Stop camera streams when the verification view closes or the task ends.
- Provide an accessible alternative for users who cannot or do not want to use a camera. Such an alternative must be labelled with its actual verification level and must not be falsely presented as sensor-verified.

### Sensor verification honesty

Browser-based pose detection is sensor-assisted evidence, not perfect anti-cheat. A user may still manipulate a client. Server-side validation should check plausible repetition counts, duration, duplicate submissions and task requirements, but do not claim the system is impossible to fool.

Do not use face recognition or identify the person. Do not save video. Only process the body landmarks needed for the activity.

## Shared verification states

Use consistent states:

- Not started.
- In progress / minimum time remaining.
- Ready for verification.
- Verification running.
- Passed.
- Failed — try again or use an allowed alternative.
- Needs review, only if a real review flow exists.

The task is complete only after the minimum-duration gate has elapsed and the assigned verification has passed (or the user has explicitly completed a self-reported task).

---

# 9. Pet interaction, mood and progression

The pet must remain a companion element inside a fitness web app. Do not turn this into a pet simulator.

## 9.1 Pet interaction

Users may pet/click their companion to trigger an expressive animation and contextual message.

The pet may suggest a suitable task based on the user's current plan. The interaction must not:

- Count as completing a fitness task.
- Award competitive points by itself.
- Replace the task list.
- Force the user to interact with the pet before accessing tasks.

Petting is an engagement interaction. Actual task completion changes meaningful progression.

## 9.2 Mood and vitality

Keep separate concepts:

- **Mood:** short-term state such as happy, excited, focused, sleepy, concerned, proud or resting.
- **Bond:** relationship progress from ordinary interaction and sustained engagement.
- **Vitality/health:** a broader status derived from recent participation and planned rest, if the existing UI retains it.

Mood should respond to verified task completion and task context. Do not make a single missed day cause a severe mood drop.

If the Phase 1 UI includes a dormant/neglect state, make it recoverable through a free comeback flow. Do not permanently delete owned pets or require real-money payment to revive them. Planned rest days must not count as neglect.

## 9.3 Attribute progression

Only server-side reward logic may update pet attributes.

Map task skill keys to the relevant attributes:

Physical:

- Push-ups -> upper-body strength.
- Planks -> core strength.
- Squats -> leg strength.
- Walking/running tasks -> endurance, when appropriate.
- Mobility tasks -> mobility.

Cognitive:

- Memory exercises -> memory.
- Logic puzzles/chess puzzles -> logic.
- Focus tasks -> focus, only where task design supports it.
- Reading quizzes -> reading comprehension.
- Vocabulary recall -> vocabulary.

Award progress based on the task's configured skill key, difficulty and successful verification. Keep the formula in one documented server-side function. Add sensible caps and prevent repeat farming of the same daily task.

## 9.4 Pet XP, unlocking and rarity

- Keep exactly 20 pet catalogue entries from Phase 1.
- Rarities: Common, Rare, Mythic, Legendary and Godly.
- A user starts with one Common pet.
- Other pets are unlocked through transparent achievement/task milestones defined in the catalogue.
- Users can own multiple pets and switch their active companion.
- Each owned pet retains its own level and attributes.
- Rarity is cosmetic/collectible only. It must not provide stat multipliers, extra XP, higher competitive points or a leaderboard advantage.
- Do not create loot boxes or paid rarity rolls.

Pet unlock rules must be deterministic and visible to the user. Do not give users a random pet reward without showing the unlock rule.

---

# 10. Calendar and activity history

Connect the calendar page to real `activity_events` and completed task records.

Requirements:

- Monthly and weekly navigation.
- Date selection.
- Activity markers on dates with recorded activity.
- Daily summary panel.
- Physical and cognitive task breakdown.
- Completion and verification level/status.
- XP awarded.
- Pet mood snapshot where available.
- Attribute changes from completed tasks.
- Challenges joined/completed.

Use the user's saved timezone to determine day boundaries. Avoid grouping events by UTC date if that causes the user's local-day history to be incorrect.

The calendar must display empty days honestly. Do not fill missing days with fabricated activity.

---

# 11. Friends, challenges and leaderboards

## 11.1 Friends

Implement:

- Search by username.
- Send friend request.
- Accept or decline.
- Remove friend.
- Block/report where required by the existing privacy/moderation design.
- List friends and pending requests.

Prevent sending requests to oneself and prevent duplicate pending requests.

## 11.2 Direct challenges

Implement simple asynchronous challenges; no real-time multiplayer is needed.

A challenge should define:

- Task/template.
- Participant(s).
- Start and end time.
- Target or completion condition.
- Verification level.
- Status.
- Result.

Challenge completion must use the same task verification system. Do not let a user manually set their score or declare themselves the winner without server validation.

## 11.3 NPC rivals

NPC rivals can be stored as seeded system profiles or static seed data if they do not need account authentication.

- Use curated NPC names and pet profiles.
- Scale challenge targets to the user's declared level and available time.
- Keep NPC results clearly identified as simulated/system-generated.
- Do not represent an NPC as a real person.

## 11.4 Leaderboards

Provide:

- Weekly, monthly and friends views.
- Physical, cognitive and overall categories.
- User rank, display name and active pet.
- Pet name, rarity, level and public attribute summary.
- Verified score and rank movement where data exists.
- Click-through to public profile.
- Side-by-side pet attribute comparison.

Fairness rules:

1. Rarity does not affect rank.
2. Pet level does not directly determine rank.
3. Rank is based on eligible activity points.
4. Sensor-verified and app-verified tasks should contribute according to the documented scoring model.
5. Self-reported tasks should be excluded from competitive scores or given only a very limited, clearly documented contribution.
6. Cap repeat farming and duplicate submissions.
7. Use weekly/monthly windows so new users can compete.
8. Separate physical and cognitive rankings; do not make high physical volume dominate the cognitive category.
9. Do not rank users using raw physical attributes or imply medical superiority.

Do not expose another user's private task history. Leaderboard rows can show public aggregate scores and public pet attributes only.

---

# 12. Explore map, geolocation and OpenStreetMap

The Explore page must display a real interactive map, not a screenshot or random map image.

Keep the Phase 1 map stack if it is already working: Leaflet / React Leaflet with OpenStreetMap-compatible tiles.

## 12.1 User location

- Ask for browser geolocation only when the user opens Explore or explicitly requests nearby results.
- Explain the permission request.
- If permission is denied, show a useful manual location search/selection fallback.
- Do not pretend to know the user's location if the browser permission is unavailable.
- Do not continuously track the user.
- Do not save location trails.

## 12.2 Nearby venues and quest boards

Show actual seeded venue records around the user's permitted location, not arbitrary fixed markers in an unrelated city.

If the venue dataset has no results near the user:

- Show a clear empty state.
- Offer a manual demo location or sample-data mode clearly labelled as demo.
- Do not silently place fake gyms beside the user's current location.

Nearby search should use a server-side radius query (preferably PostGIS). Return only the public venue fields needed by the map.

## 12.3 Directions

For a selected venue:

- Show venue details and available quest board tasks.
- Display category, difficulty, duration, verification level and reward.
- Provide a real `Get directions` action using actual coordinates.
- If the site only opens an external OpenStreetMap directions link, label it accurately. Do not claim turn-by-turn navigation is implemented inside the app.

## 12.4 OpenStreetMap requirements

- Use a real OSM-compatible tile source and show visible `© OpenStreetMap contributors` attribution.
- Follow the selected tile provider's usage policy.
- Keep the tile URL/provider configured in one location.
- Do not scrape tiles, prefetch large map areas or implement offline tile downloads.
- If traffic grows beyond the public OSM tile service's acceptable use, switch to a suitable tile provider rather than overusing the community infrastructure.

---

# 13. Frontend implementation rules

Keep the existing React + Vite + TypeScript stack.

Do not migrate to Next.js or add a new backend server unless there is a strong, documented reason.

Recommended additions only if needed:

- `@supabase/supabase-js` for backend access.
- Existing router already used by Phase 1.
- Existing map library already used by Phase 1.
- MediaPipe Tasks Vision for sensor exercise verification if the existing browser build supports it.
- A small chart library only if the current attribute charts require it and existing code cannot handle them cleanly.

Keep code direct and understandable:

- Separate Supabase client/config from feature logic.
- Keep task recommendation, scoring and attribute mapping in small pure functions where possible.
- Keep server-authoritative reward logic in SQL/RPC/Edge Functions, not in React.
- Use TypeScript types for database rows and UI models.
- Avoid `any`, giant page components and duplicated business logic.
- Avoid speculative abstractions, unnecessary service layers and excessive custom hooks.
- Do not install multiple libraries for the same purpose.
- Keep UI components reusable where there is genuine reuse.
- Keep the existing Figma-derived class names/design tokens where practical.
- Keep forms accessible and show validation messages.
- Handle loading, error, empty and offline states.
- Do not leave TODOs for core Phase 2 behaviours while claiming completion.

Suggested organization, adapt to existing source layout:

```text
src/
  lib/
    supabase.ts
    auth.ts
  features/
    onboarding/
    tasks/
      task-recommendation.ts
      task-lifecycle.ts
      verification/
    pets/
      pet-progression.ts
      pet-mood.ts
    calendar/
    friends/
    challenges/
    leaderboard/
    explore/
  components/
  pages/
  types/
  data/

supabase/
  migrations/
  seed.sql
```

Do not force this exact layout if Phase 1 already has a clean structure.

---

# 14. Supabase migrations, seed data and demo accounts

Use versioned SQL migrations. Do not make undocumented manual schema changes in the dashboard and leave the repository out of sync.

Create migrations for:

1. Core profile and preference tables.
2. Pet catalogue, ownership and attributes.
3. Task catalogue, assigned tasks and verification records.
4. Activity event history.
5. Venues, quest boards and location support.
6. Friends, challenges and participants.
7. RLS policies, constraints, indexes and secured RPC functions.

Seed:

- Exactly 20 pets, using the existing Phase 1 catalogue and rarity distribution.
- Starter Common pets.
- A practical set of physical and cognitive task templates.
- NPC rivals.
- Demo gyms, colleges and parks with clearly identified demo status.
- Quest boards and tasks for those venues.

Do not create fake real user accounts that appear to be real people. Any seed leaderboard users must be labelled as demo/NPC profiles or generated test data.

If possible, add a documented development seed command. Never seed test data into production without explicit intent.

---

# 15. Testing and quality assurance

Add focused tests for the important business rules. Do not build an unnecessarily large test framework.

At minimum test:

## Task recommendation

- Beginner users receive beginner tasks.
- Equipment-dependent tasks are excluded when equipment is unavailable.
- Rest days are respected.
- Daily plan duration stays within the user's selected availability where possible.
- Recent tasks are not repeated excessively when alternatives exist.

## Minimum-duration gate

- Completion is rejected before the server-derived minimum time.
- Completion succeeds only after the minimum time and verification requirements are satisfied.
- A reload/resume reconstructs the correct remaining time.
- Client clock manipulation cannot bypass the server check.
- Duplicate submissions do not award duplicate rewards.
- A 10- or 20-push-up task uses at least 300 seconds.

## Verification

- Self-reported tasks are labelled and scored according to the low-trust policy.
- App quiz answers are validated using server-side answer keys.
- Failed quiz attempts do not award completion rewards.
- Sensor sessions reject invalid counts, impossible durations and duplicate submissions.
- Camera is stopped when the verification flow ends.

## Pet progression

- Correct attribute changes follow the task `skill_key`.
- Rarity does not alter XP or stats.
- Only one pet can be active per user.
- Unlocking the same pet twice does not create duplicate ownership.
- Replayed completion requests cannot award duplicate XP.

## Privacy and authorization

- A user cannot read another user's private preferences, activity evidence or exact location.
- A user cannot update their own XP, verification pass status or leaderboard points directly.
- Public profile queries return only approved public fields.

## Manual browser checks

- Register and log in.
- Complete onboarding and refresh the browser; preferences persist.
- Generate today's personalized tasks.
- Start a timed task, navigate away, return and confirm the timer is still correct.
- Attempt to submit early; the server rejects it.
- Complete one self-reported task.
- Complete one app-verified task.
- Complete one sensor-verified push-up or squat flow where camera access is available.
- Verify the appropriate pet attribute and mood update.
- Confirm calendar history reflects the completed tasks.
- Send and accept a friend request.
- Join a direct challenge.
- Confirm leaderboard results use server-calculated eligible points.
- Open Explore, allow location, deny location and use fallback in separate tests.
- Check venue markers and directions.
- Check all key flows on desktop and mobile widths.

Do not mark a test complete because the UI displayed a success toast. Confirm the persisted database state and authorization behaviour.

---

# 16. Git workflow

The Phase 1 repository and remote should already exist. Inspect them and continue using the existing repository.

1. Check `git status`, current branch and remote before editing.
2. Create a Phase 2 feature branch, for example `phase-2-functional`, unless the user has specified another workflow.
3. Commit in small, meaningful stages after working increments.
4. Push to the configured remote regularly once a coherent feature is working.
5. Use descriptive commit messages, for example:
   - `feat(auth): add Supabase authentication`
   - `feat(onboarding): persist user preferences`
   - `feat(tasks): add server-backed task lifecycle`
   - `feat(verification): add app quiz verification`
   - `feat(pets): persist pet progression`
6. Never commit `.env`, credentials, service-role keys, camera footage, personal location data or generated private exports.
7. Never force-push, rewrite shared history or delete a remote branch without explicit permission.
8. If Git credentials or remote permissions are unavailable, continue local work and report exactly what blocked the push. Do not claim code was pushed when it was not.

---

# 17. Vercel and production setup

Keep the existing Vercel project and deployment unless it is demonstrably broken.

Phase 2 deployment steps:

1. Configure `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the Vercel project environment settings.
2. Ensure the Supabase Auth site URL and allowed redirect URLs include the production Vercel domain and local development URL as appropriate.
3. Apply database migrations and seed only intended production catalogue/venue data.
4. Confirm RLS is enabled and test policies before exposing production data.
5. Deploy the frontend to Vercel.
6. Smoke-test registration, login, onboarding, task completion and core authenticated routes on the deployed domain.
7. Confirm no server-only secret has been bundled into the Vite client output.
8. Confirm direct navigation to React Router routes works on Vercel.

Do not expose the Supabase service-role key in Vercel `VITE_` variables. If an Edge Function requires a secret, configure it in the appropriate server-side environment only.

---

# 18. Implementation sequence

Do not attempt every feature in one enormous coding pass. Work in order, test, and commit after each coherent increment.

## Step 1 — Repository and environment audit

- Inspect Phase 1 source and current deployment.
- Identify existing Figma-derived components to preserve.
- Check Git status/remote.
- Check whether Supabase has already been configured.
- Write a short gap list before making changes.

## Step 2 — Supabase foundation

- Add Supabase client and environment validation.
- Create migrations, constraints, indexes and RLS policies.
- Seed pet catalogue and task catalogue.
- Add basic connection/error handling.
- Test that unauthenticated users cannot access private data.

## Step 3 — Authentication and onboarding

- Implement sign-up, login, logout and session restoration.
- Persist onboarding preferences.
- Enforce onboarding completion before entering the main app.
- Save selected starter Common pet.

## Step 4 — Task catalogue and daily assignment

- Add task templates and supported skill keys.
- Implement deterministic personalized task assignment.
- Respect time budget, difficulty, equipment, focus areas and rest days.
- Persist daily assignments using the user's timezone.
- Add skip/swap behaviour with clear limits.

## Step 5 — Task lifecycle and minimum-duration enforcement

- Implement server-side task start.
- Persist server `started_at` and minimum-duration snapshot.
- Resume timers after navigation/reload.
- Hide completion actions until the gate expires.
- Enforce the gate again on the server for all submission paths.
- Add idempotent completion handling.

## Step 6 — Three verification levels

Implement in this order:

1. Self-reported confirmation and low-trust scoring.
2. App-verified quiz/puzzle answers, with answer validation on the server.
3. Sensor-verified push-up and squat rep counting using MediaPipe in the browser.

Test each path independently. Do not call a demo simulation real verification.

## Step 7 — Server-authoritative rewards and pet progression

- Award XP only after eligible completion.
- Update the matching pet attribute from the task skill key.
- Update mood/vitality/bond using documented rules.
- Unlock creatures only when their conditions are met.
- Keep rarity separate from power and scoring.
- Prevent duplicate rewards.

## Step 8 — Calendar and activity history

- Query real activity events by the user's timezone.
- Add month/week navigation and selected-day summaries.
- Show actual task verification and stat changes.

## Step 9 — Friends, challenges and leaderboard

- Add friend requests and accepted friendships.
- Add asynchronous direct challenges.
- Add seeded NPC rivals.
- Add secured leaderboard queries for weekly/monthly physical, cognitive and overall scores.
- Show public pet statistics only.

## Step 10 — Explore and location quest boards

- Implement permission-based geolocation.
- Query real venue records around the current position.
- Render OpenStreetMap tiles and attribution.
- Show venue board tasks and verification requirements.
- Add directions using actual coordinates.
- Provide manual location fallback and honest empty states.

## Step 11 — Production hardening and deployment

- Run tests and TypeScript checks.
- Check RLS and data leakage.
- Verify no duplicate rewards or timer bypass.
- Test camera teardown and privacy.
- Test mobile/desktop UI.
- Deploy to Vercel and smoke-test the actual production URL.
- Push final working commits to the remote.

---

# 19. Definition of done — Phase 2

Phase 2 is complete only when all applicable items below work with real persisted data:

### Authentication and onboarding

- [ ] A user can register, log in, log out and restore a session.
- [ ] Private onboarding settings persist after refresh/relogin.
- [ ] Returning users do not have to repeat completed onboarding.
- [ ] Starter pet ownership is saved.

### Tasks and personalization

- [ ] Daily tasks are generated from persisted user preferences.
- [ ] Physical and cognitive tasks are both represented when appropriate.
- [ ] Difficulty, time, rest days and equipment preferences are respected.
- [ ] Task history is retained across days.

### Task timing and verification

- [ ] Task start time is recorded by the server.
- [ ] Minimum-duration rules are stored per task instance.
- [ ] A 10- or 20-push-up task has a minimum gate of at least five minutes.
- [ ] Completion actions are hidden until the timer finishes.
- [ ] The server rejects early submissions even if a client attempts to bypass the UI.
- [ ] Exactly three verification levels are implemented and labelled accurately.
- [ ] Self-reported tasks are not presented as proven sensor activities.
- [ ] App-verified answer keys are checked server-side.
- [ ] Sensor verification supports at least push-ups and squats where the browser/camera supports them.
- [ ] Camera frames are processed locally and raw video is not uploaded/stored by default.
- [ ] A task cannot be rewarded twice through duplicate requests.

### Pet system

- [ ] All 20 catalogue pets are seeded and available according to unlock rules.
- [ ] Users can own more than one pet and change their active pet.
- [ ] Pet mood and interaction work with persisted state.
- [ ] Pet attributes update from the correct completed-task skill key.
- [ ] Pet rarity does not grant competitive/stat advantages.
- [ ] Owned pets cannot be permanently lost due to inactivity.

### Activity and social features

- [ ] Calendar reflects actual persisted activity.
- [ ] Users can send and manage friend requests.
- [ ] Users can join and complete direct challenges.
- [ ] Leaderboards calculate scores from server-side eligible task records.
- [ ] Public profiles show only permitted aggregate information.

### Explore and map

- [ ] Explore uses actual OpenStreetMap-compatible tiles with attribution.
- [ ] Browser geolocation is permission-based and user-initiated.
- [ ] Denied permission has a useful fallback.
- [ ] Nearby venue results use actual coordinates and an appropriate radius.
- [ ] Venue boards show real persisted task definitions.
- [ ] Directions use actual venue coordinates.
- [ ] No continuous location tracking is implemented.

### Engineering and deployment

- [ ] RLS is enabled and tested on all private tables.
- [ ] No service-role secret is present in browser code or Git.
- [ ] SQL migrations and seed data are committed.
- [ ] TypeScript and production build pass.
- [ ] Core business rules have focused automated tests.
- [ ] No important UI action is a dead button.
- [ ] Existing Figma-derived design is preserved.
- [ ] Production Vercel deployment is tested with the production Supabase configuration.
- [ ] Working changes are committed and pushed to the existing remote.

---

# 20. Final instructions to Codex

Work on the existing Phase 1 project. Do not start over.

Follow this sequence:

1. Inspect `PLAN.md`, `UI.md`, this file, the existing source code, Figma references, Git state and deployment.
2. Report the existing state and any missing credentials/configuration briefly.
3. Implement Phase 2 in small, working increments.
4. Use Supabase as the single backend unless an existing backend is already functional.
5. Preserve the current React + Vite + TypeScript stack and Figma-derived UI.
6. Keep code simple, readable, typed and tested. No garbage code, fake APIs or unnecessary abstraction.
7. Enforce task timing and rewards on the server. Never trust client-only completion state.
8. Implement exactly three verification levels: self-reported, app-verified and sensor-verified.
9. Never claim mock/demo sensor checks are real verification.
10. Keep the 20-pet catalogue, five rarity tiers and anatomical creature requirements from Phase 1.
11. Keep pet rarity cosmetic/collectible only, not a competitive advantage.
12. Use actual OpenStreetMap-based maps and permission-based browser geolocation. Never use a random map image or invented current user location.
13. Commit and push each coherent, working increment to the existing remote. Never force-push.
14. Deploy the connected application to the existing Vercel project and test production flows.

At the end, provide:

- A concise summary of implemented features.
- Database migrations and seed files added.
- The three verification flows and their current limitations.
- The task minimum-duration enforcement behaviour.
- Security/RLS checks performed.
- Tests and build results.
- Any configuration the user must still complete.
- The actual Vercel deployment URL, only if deployment succeeded.
- The Git branch and commits pushed, only if the push succeeded.

Do not claim completion for any feature that is still mocked, partially wired or blocked by missing credentials. Be explicit about what is real and what remains incomplete.
