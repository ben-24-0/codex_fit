# PLAN.md — Codex Build Brief

> **Project:** Gamified Fitness & Cognitive Development Web App  
> **Build target:** Phase 1 — polished, interactive frontend mock, deployed to Vercel  
> **Stack:** React + Vite + TypeScript  
> **Design source:** Existing Figma file, supported by `UI.md`  
> **Scope rule:** Build the website UI and realistic demo interactions only. Real application functionality is a separate Phase 2.

---

## 0. Mission and non-negotiable product direction

Build a polished, responsive **fitness and cognitive-development website with gamification**, not a video game, RPG or virtual-world simulator.

The product helps users complete physical and cognitive activities, see their progress, verify tasks, and stay motivated through a virtual companion, collection, friendly competition and local challenge discovery.

The fitness platform is the product. The pet is a motivational companion and progress representation.

Every feature must support at least one of these outcomes:

1. Make physical or cognitive fitness activities easier to discover, understand or complete.
2. Motivate users to return and build consistency.
3. Make task completion and progress more trustworthy.
4. Improve accountability through friends, rivals and leaderboards.

Do not add features simply because they would make a game more elaborate.

### Read these files first

1. Read this `PLAN.md` completely.
2. Read `UI.md` completely. It is the detailed design and interaction reference.
3. Inspect the existing repository, its package files, current implementation and Git state before changing anything.
4. Inspect the existing Figma design through the configured Figma MCP if it is available.

**Precedence:** This plan controls the implementation sequence and the Phase 1 scope. `UI.md` controls detailed product requirements and page content. The existing Figma design is the primary visual reference. Where a screen is missing from Figma, extend the established design system rather than inventing a different visual style.

---

# 1. Phase boundary — UI mock first, real functionality later

This is the most important instruction in the document.

## Phase 1: Build, polish and deploy the frontend mock

Implement:

- All agreed website pages and navigation.
- The complete onboarding flow.
- Pet mood and interaction UI.
- The 20-pet catalogue and collection interface.
- Physical and cognitive attribute visualizations.
- Daily task cards, filters and sorting.
- Three clearly differentiated verification UI flows.
- Calendar and sample activity history.
- Leaderboards with other users' pet statistics.
- Friends and challenge request screens.
- A real OpenStreetMap-based Explore map, browser geolocation and clearly labelled demo quest-board markers.
- Responsive desktop, tablet and mobile layouts.
- Small, realistic client-side interactions using local mock data and React state.
- A production build and live Vercel deployment.

## Phase 2: Explicitly do not implement yet

Do not build or connect any of the following in Phase 1:

- Backend, database, Supabase, Firebase, Prisma or API server.
- Real authentication, registration or account persistence.
- Real user-to-user messaging or challenge requests.
- Real multiplayer or live leaderboard calculations.
- Real task recommendation AI or LLM calls.
- Real MediaPipe pose detection or camera-based exercise verification.
- Real reading, quiz, chess or exercise result persistence.
- Real pet economy, server-authoritative XP or attribute calculations.
- Real user-generated venue/challenge management.
- Push notifications, email or background jobs.
- Payment, purchases or monetized revival items.

The Phase 1 site may simulate these flows with **clearly understood demo data and local UI state**. It must never claim that a real exercise, camera analysis, account action or server transaction happened when it did not.

Do not quietly start Phase 2 because a feature looks easy. Finish and deploy the frontend prototype first.

---

# 2. Work with the existing Figma design

The user has already created the UI in Figma. Recreate and refine that work; do not start with an unrelated visual concept.

## Figma MCP workflow

1. Check whether the Figma MCP tools are available in the Codex environment.
2. Locate the project file or use the Figma file link available in the working context.
3. Inspect the relevant pages, frames, components, text styles, colours, spacing, borders, shadows and image assets.
4. Identify the existing page designs and map them to the website routes in this plan.
5. Reuse/export available Figma assets where possible. Preserve the original artwork and visual decisions.
6. Use the Figma designs as the visual source of truth for screens that exist.
7. For missing screens, derive layouts and components from the existing Figma design and `UI.md`.
8. Do not invent a new colour palette, typography system or navigation model without a clear reason.

If the Figma MCP is unavailable or the file cannot be identified, do not pretend to have inspected it. Continue from `UI.md` and any Figma exports/assets already in the repository. Report the missing access clearly and request the Figma file URL only if it is genuinely required to reproduce the existing design.

### Design fidelity

- Match the Figma layout, spacing, typography, colour, sizing and component hierarchy as closely as practical.
- Preserve the neobrutalist visual direction: off-white canvas, bold dark borders, hard offset shadows, geometric typography and restrained bright accents.
- The result must look like a polished web application, not a game menu.
- Keep tasks and useful actions more prominent than decorative elements.
- Pet mood must be visually obvious on the Today page.
- Do not use random internet images as substitutes for the Figma artwork.
- Avoid emoji as a substitute for designed pet illustrations or interface icons.
- Use consistent local assets. If Figma does not contain all 20 creature artworks, create simple, original, anatomically readable local SVG illustrations in one consistent style. Do not hotlink pet art from unrelated websites.

---

# 3. Technical stack and code quality

## Required stack

- React
- Vite
- TypeScript
- React Router for page navigation, unless the existing project already has an equivalent clean routing setup.
- CSS using the existing project approach. Prefer the current configured styling system; if starting fresh, use straightforward CSS/CSS Modules or the already-installed Tailwind setup.
- `lucide-react` for consistent interface icons if an icon package is needed.
- Leaflet + React Leaflet for the OpenStreetMap-based Explore map.

Use existing dependencies where practical. Do not replace a working project setup without a reason.

## Keep the implementation simple and maintainable

This is a small frontend prototype. Do not create an elaborate architecture.

- Use TypeScript types for core entities: `Pet`, `PetRarity`, `BodyPlan`, `Task`, `VerificationLevel`, `LeaderboardUser`, `Venue`, `CalendarActivity` and onboarding preferences.
- Keep reusable data in typed files under `src/data/`.
- Keep route-level pages under `src/pages/`.
- Keep reusable UI pieces under `src/components/`.
- Keep map-specific components separate so the map can be changed later without rewriting the Explore page.
- Keep state local to the component or a small, clearly named context where shared mock state is needed.
- Prefer small components with clear responsibilities.
- Do not put the entire website in one giant `App.tsx` file.
- Do not create unnecessary abstractions, factories, generic frameworks, service layers or design-system packages.
- Do not duplicate the same card, badge, navigation or modal markup across pages when a small reusable component is appropriate.
- Avoid `any`. Define narrow TypeScript interfaces and use safe defaults.
- Use semantic HTML, accessible labels, keyboard interactions and visible focus styles.
- Support reduced-motion preferences.
- Do not leave broken links, dead buttons, console errors, placeholder lorem ipsum or unexplained empty panels.
- Use realistic demo copy and data.
- Do not add dependencies unless they solve a real need in this prototype.

### Suggested project structure

Adapt to the existing repository if it already has a sensible structure. If starting from scratch, use something close to:

```text
src/
  app/
    App.tsx
    router.tsx
  components/
    layout/
      AppShell.tsx
      Sidebar.tsx
      MobileNavigation.tsx
      PageHeader.tsx
    pet/
      PetCompanionCard.tsx
      PetPortrait.tsx
      PetMoodBadge.tsx
      PetRarityBadge.tsx
      PetAttributeChart.tsx
      PetCollectionCard.tsx
    tasks/
      TaskCard.tsx
      TaskFilters.tsx
      VerificationBadge.tsx
      VerificationDemoModal.tsx
    calendar/
      ActivityCalendar.tsx
      DaySummaryPanel.tsx
    leaderboard/
      LeaderboardRow.tsx
      PetComparisonPanel.tsx
    explore/
      ExploreMap.tsx
      QuestBoardPanel.tsx
    ui/
      Button.tsx
      Card.tsx
      Badge.tsx
      Modal.tsx
  data/
    pets.ts
    tasks.ts
    leaderboard.ts
    venues.ts
    calendar.ts
  pages/
    OnboardingPage.tsx
    TodayPage.tsx
    StatsPage.tsx
    CalendarPage.tsx
    ExplorePage.tsx
    LeaderboardPage.tsx
    CollectionPage.tsx
    ProfilePage.tsx
    NotFoundPage.tsx
  types/
    index.ts
  styles/
    tokens.css
    global.css
  main.tsx
```

This is a guide, not a mandate to create folders that do not provide value.

---

# 4. Main website pages and required UI

Implement these routes/pages. Use a persistent desktop sidebar and a compact mobile navigation based on `UI.md` and Figma.

## 4.1 Onboarding — initial user personalization

Create a usable multi-step onboarding flow with a visible step indicator, Back and Continue buttons and a final plan preview.

Collect:

1. Display name / username.
2. Primary focus: Physical, Cognitive or Both.
3. Physical starting level: Beginner, Intermediate or Advanced.
4. Cognitive starting level: Beginner, Intermediate or Advanced.
5. Preferred physical areas: Upper-body/arms, Core, Legs, Endurance, Mobility.
6. Preferred cognitive areas: Memory, Logic, Focus, Reading comprehension, Vocabulary/language, Chess/puzzles.
7. Available time per day.
8. Preferred schedule and rest days.
9. Equipment access: None/bodyweight, Basic home equipment, Gym access.
10. Activity preferences or activities to avoid.
11. Companion selection or recommendation.
12. Daily plan preview.

Requirements:

- Do not put all fields on a single long form.
- Use accessible selection cards, chips, inputs and short helper text.
- Make the starting-level definitions understandable.
- Avoid requesting medical diagnoses or unnecessary sensitive health information.
- Provide a clear way to change preferences later in the mock Settings/Profile UI.
- For the demo, save selections in React state. Persistence across accounts is Phase 2.
- Allow the user to select a Common starter pet, or choose a simple recommended starter. Other rarity tiers can be shown as unavailable/locked in the initial starter picker.
- End with a preview of a sample day and a clear `Create my plan` action.

## 4.2 Today dashboard

This is the primary page and must be the most polished page.

The first viewport should answer:

1. What should I do today?
2. How is my companion feeling?
3. How am I progressing?

Required sections:

- Greeting and date.
- Large companion card with expressive pet artwork.
- Prominent mood label and mood expression.
- Vitality/health, bond and level shown as separate values.
- Short speech bubble.
- `Pet companion` action with a small visual response.
- `Ask for a task` action that surfaces a suitable task from mock task data.
- Daily completion summary.
- Today's physical and cognitive task list.
- Task category and status filters.
- Sorting: Recommended, Shortest, Difficulty, Due soon.
- Compact physical and cognitive progress summary.
- Upcoming rival/challenge summary or leaderboard shortcut.

Pet interactions are mock UI only. Petting may trigger an animation and a demo mood response. It must not pretend to provide real pet-care or task verification.

### Minimum active-time gate before task completion

Some tasks require a minimum amount of active elapsed time after the user starts them. The user must not be able to submit, finish or mark these tasks complete before that minimum has elapsed.

- Add a task-level `minimumActiveDurationSeconds` field. Keep it separate from `estimatedDurationMinutes`: the estimate is informational, while the minimum is a completion gate.
- Configure the minimum per task rather than applying one arbitrary duration to every task.
- Example: a 10- or 20-push-up task must have a minimum active duration of at least **5 minutes (300 seconds)**. Other tasks should use suitable task-specific minimums.
- Start the elapsed-time counter only when the user presses `Start task`, not when they open the task detail page.
- Before the minimum duration has elapsed, hide the final `Done`, `Mark complete` or `Submit` action completely. Do not merely show it as a disabled button. Show a visible countdown and a clear message such as `Completion unlocks in 04:32` or `Keep this task active for at least 5 minutes`.
- When the minimum is reached, reveal or enable the next appropriate action: `Mark as completed` for self-reported tasks, `Submit answers` for app-verified tasks, or `Run verification` for sensor-verified tasks.
- The time gate is an additional wait-time requirement, not proof that the user actually performed the activity and not a replacement for verification. A task is complete only when its minimum duration has elapsed **and** its assigned verification flow has passed.
- If the user closes the task panel or navigates to another page, leave the task in `In progress` and preserve its start timestamp for the current app session. Returning to it should show the elapsed time and remaining gate.
- Let users leave or pause a task; do not trap them in a modal or block site navigation. Leaving early simply means the completion action remains unavailable until the required time has elapsed.
- For Phase 1, implement the timer and gate as a clearly simulated frontend interaction using a task start timestamp and a small reusable timer hook/component. No backend is required. Do not claim this frontend timer prevents cheating; server-authoritative timing and anti-abuse checks belong to Phase 2.
- Use accessible timer text and announce the unlocked action to assistive technology. Do not rely on colour alone.

Example task configuration:

```ts
{
  id: "pushups-10",
  title: "10 push-ups",
  estimatedDurationMinutes: 5,
  minimumActiveDurationSeconds: 300,
  verificationLevel: "sensor"
}
```

The example demonstrates the data shape only. Sensor verification remains a simulated demo in Phase 1.

## 4.3 Habits & Stats

Show two separate attribute groups, with clear labels:

**Physical:** Upper-body/arm strength, Core strength, Lower-body/leg strength, Endurance, Mobility.

**Cognitive:** Memory, Logic, Focus, Reading comprehension, Vocabulary/language.

Use radar/polygon charts for these multi-attribute groups, plus readable progress bars or a list/table alternative. Do not use just one radar with only two axes. Show time filters such as 7 days, 30 days and All time as mock controls.

Clarify that pet attributes represent in-app progression from activities, not medical measurements of the human user.

## 4.4 Calendar

- Month and Week views.
- Previous/next month and Today controls.
- Visual but non-shaming activity markers.
- Click a date to open a side panel or drawer.
- The selected day shows sample physical tasks, cognitive tasks, completion/verification status, XP, relevant pet attribute changes and the pet mood snapshot.
- Include All, Physical, Cognitive and Verified filters.
- Use seeded sample history so the page is understandable in the deployed demo.
- Clearly treat this as sample/demo history, not real saved activity records.

## 4.5 Explore — real open map, not an image

The Explore page must render a real interactive map using open map data. **Do not use a screenshot, static image, decorative map illustration or placeholder picture as the map.**

Use:

- Leaflet + React Leaflet.
- OpenStreetMap raster tiles from the standard OSM tile endpoint for this low-traffic prototype, with visible and correct attribution.
- A real browser Geolocation API request initiated by a clear `Use my location` / `Locate me` action.
- A marker for the user's current position only after permission has been granted.
- Manual area search or a clearly labelled fallback map centre if permission is denied or unavailable.
- Map zoom and pan controls.
- Venue/quest-board markers.
- A list/map split layout on desktop and map/list toggle or bottom sheet on mobile.

**Location rules:**

- Do not hardcode a fabricated user coordinate or assume a location from the developer's machine.
- Do not silently request location on initial page load. Ask when the user chooses to locate themselves or use nearby results.
- Do not store or transmit the user's coordinates in Phase 1.
- Do not display real-time player positions.
- Do not expose exact user coordinates in public UI.
- If permission is denied, provide a manual location/area input and a neutral fallback state.

**Demo venues:**

- Seed a few demo quest boards such as `Sample Gym Board`, `Campus Fitness Board` and `Park Activity Board`.
- These are fictional prototype markers, not verified businesses. Label them visibly as `Demo board` / `Sample location`.
- When the user's browser location is available, demo markers may be placed at deterministic small offsets from the map centre for demonstration purposes, but they must remain explicitly labelled as demo markers.
- If no user location is available, use a clearly labelled demo area. Never claim a demo marker is a real nearby gym.

When a marker is selected, display:

- Board name and category.
- Demo/source label.
- Approximate distance only if it can be calculated from valid coordinates.
- Available task count.
- Physical/cognitive task mix.
- Task list with difficulty, duration and verification level.
- Task detail and `View task` action.
- `Get directions` action that opens a real OpenStreetMap directions page or another clearly identified map route page using actual selected coordinates.

Do not invent ETA or route directions inside the UI. If no routing service is actually queried, simply open the external directions page and do not claim a computed route was returned.

Respect OpenStreetMap tile attribution and usage policy. Do not scrape tiles, prefetch large tile areas or build an offline tile cache. Keep the tile URL configurable in one place so a different OSM-compatible tile provider can be substituted later if the public deployment grows.

## 4.6 Leaderboard, friends and challenges

Create a convincing mock leaderboard, not just a list of names.

Each entry must show:

- Rank and movement.
- User avatar and name.
- Active pet illustration and pet name.
- Pet rarity and level.
- Compact physical and cognitive attribute stats.
- Verified score for the selected leaderboard category.
- View profile / Compare action.

Filters:

- Weekly / Monthly.
- Physical / Cognitive / Overall.
- Friends / Local / Global.

Include Friends and Challenge Requests as subtabs or clear sections. Use seeded mock users, requests and challenge records. Make Accept, Decline, Add friend and Compare buttons show meaningful local demo states. Do not imply that another user was actually notified.

**Fairness:** Rarity is purely collectible. It must not determine ranking, task difficulty, XP multipliers or competitive strength.

## 4.7 Collection and customization

Show:

- Active pet prominently.
- A shelf/grid containing the 20-pet catalogue.
- Rarity filters.
- Owned/unlocked and locked states.
- Pet details: name, species, body plan, rarity, level, mood, physical attributes, cognitive attributes and sample unlock reason.
- `Set active` action for available pets.
- Basic cosmetic slots or cosmetic preview if the Figma design includes them.

Cosmetics are optional and secondary. For this prototype, cosmetics may be a local visual-selection mock. Do not build a shop, currency or payment flow.

## 4.8 Public profile

Include a sample public profile with:

- Trainer name and avatar.
- Active pet podium/hero.
- Pet mood, rarity and level.
- Separate physical and cognitive attributes.
- Collection shelf.
- Achievement highlights.
- Leaderboard rank.

Do not expose personal daily history or exact location in the public profile.

---

# 5. The 20-pet catalogue — required

Create **exactly 20 original creatures** in typed local data. Do not make 20 copies of one image or show 20 generic emoji.

### Required rarity distribution

| Rarity | Count |
|---|---:|
| Common | 7 |
| Rare | 5 |
| Mythic | 4 |
| Legendary | 3 |
| Godly | 1 |
| **Total** | **20** |

### Suggested original roster

Use these names as the initial catalogue. Minor spelling improvements are acceptable, but keep exactly 20 distinct entries and the rarity counts above.

| # | Pet | Rarity | Body plan / visual direction |
|---:|---|---|---|
| 1 | Mossback | Common | Quadrupedal mossy badger/turtle guardian |
| 2 | Emberkit | Common | Quadrupedal fox with ember-coloured markings |
| 3 | Bramblehop | Common | Bipedal hare with strong hind legs and long ears |
| 4 | Pebblehorn | Common | Quadrupedal small ram with stone-like horns |
| 5 | Puddlefin | Common | Quadrupedal otter-like creature with a broad tail |
| 6 | Cinderpaw | Common | Bipedal red-panda-like creature |
| 7 | Cloudwing | Common | Bipedal owl-like creature with two legs and two wings |
| 8 | Voltlynx | Rare | Quadrupedal lynx with electric markings |
| 9 | Frostfang | Rare | Quadrupedal wolf with icy fur details |
| 10 | Quillguard | Rare | Bipedal armoured bird with feather crest and two legs |
| 11 | Thornstag | Rare | Quadrupedal stag with branching natural antlers |
| 12 | Rillrunner | Rare | Quadrupedal river creature with otter/beaver anatomy |
| 13 | Astralhart | Mythic | Quadrupedal celestial deer with star-like markings |
| 14 | Pyrewing | Mythic | Bipedal phoenix with two legs and two wings |
| 15 | Glaciermaw | Mythic | Quadrupedal bear with crystalline ice features |
| 16 | Echofox | Mythic | Quadrupedal fox with distinctive multi-tail silhouette |
| 17 | Solcrest | Legendary | Quadrupedal sun-crested gryphon |
| 18 | Tempestdrake | Legendary | Bipedal dragon with two legs, two wings and a clear torso |
| 19 | Moonwarden | Legendary | Quadrupedal moon-marked tiger guardian |
| 20 | Aetherion | Godly | Bipedal lion-like celestial guardian with two legs and two arms |

### Creature artwork rules

- No slimes, blobs, floating spheres, amorphous shapes or face-only icons.
- Every creature must have an unmistakable bipedal or quadrupedal anatomy.
- A flying creature still needs a visible body plan: wings do not replace the required legs.
- Each creature needs a distinct silhouette, face, limbs and identifying details.
- Keep artwork stylistically consistent across the 20 creatures.
- Prefer supplied Figma assets. If assets are missing, create simple original local SVG illustrations with reusable visual rules. They do not need elaborate animation.
- Do not use copyrighted Pokémon, Digimon or other existing franchise characters or names.

### Rarity and stats rules

- Rarity controls only its collection classification and visual badge/treatment.
- Rarity does not improve stats, verification, XP, rank or task assignment.
- Physical tasks add mock progress to the matching physical attribute.
- Cognitive tasks add mock progress to the matching cognitive attribute.
- The active pet is a companion and progress display; there are no battles or combat statistics.

---

# 6. Exactly three verification levels — show all three in the UI

Every task card and task detail must clearly display its verification level before the user starts.

For Phase 1, implement **mock UI flows only**. Do not implement real MediaPipe or claim that sensor evidence is genuine.

## Level 1 — Self-reported

Label: `Self-reported`.

Example tasks: a personal activity that cannot reasonably be verified by the website.

Mock flow:

1. User opens task details.
2. The page explains that this is self-reported.
3. User clicks `Mark as completed`.
4. Show a confirmation state that explicitly identifies the completion as self-reported.

Do not present self-reported tasks as sensor-verified or automatically award them the same competitive score as stronger verification in any explanatory copy.

## Level 2 — App-verified

Label: `App-verified`.

Example tasks: vocabulary recall, memory exercise, logic puzzle or reading comprehension.

Mock flow:

1. User opens the task.
2. Show the question/puzzle activity.
3. User answers a small set of seeded questions.
4. Check answers locally against the mock answer key.
5. Show a mock score and `Demo result` label.
6. Show success or retry feedback.

Use a simple local question set. Do not add an AI API or external quiz service.

## Level 3 — Sensor-verified

Label: `Sensor-verified (demo)` in Phase 1.

Example tasks: push-ups or squats.

Mock flow:

1. User opens the task.
2. Show camera instructions, safety note and a clear explanation of what would be detected in a real implementation.
3. Show a camera-frame mock/illustration and a simulated rep counter.
4. Provide a `Run verification demo` button that advances a clearly simulated counter/result.
5. Show `Demo verification complete` when the simulated target is reached.

**Do not request real camera permission and do not claim to run MediaPipe in Phase 1.** Do not store or upload camera data. Real pose detection is Phase 2.

### Shared verification states

Design reusable UI for:

- Not started.
- In progress.
- Passed / verified (demo).
- Failed / retry available.
- Permission or sensor unavailable (illustrative state only in Phase 1).

The three levels must be visually distinct using a label, icon and concise explanation—not colour alone.

---

# 7. Map implementation details

The map is the one part of the prototype that should use real open map tiles and real browser location permission rather than a static mock image.

### Implementation notes

- Use Leaflet / React Leaflet and OpenStreetMap raster tiles.
- Import Leaflet CSS correctly and ensure marker icons render in Vite.
- Include visible OSM attribution on the map.
- Implement a `Locate me` button that requests geolocation on user action.
- Display a user location marker only if permission is granted.
- Handle permission denied, timeout and unsupported-browser cases gracefully.
- Provide manual location input or a clearly labelled demo-area fallback.
- Provide seeded demo quest-board markers, clearly identified as fictional demo data.
- Selecting a marker opens a side panel/bottom sheet.
- `Get directions` opens a real OSM directions URL using the chosen marker coordinates and current location if available; otherwise use the selected start area or ask the user to choose one.
- Never fabricate a travel time or imply a demo venue is a verified business.

Keep all map configuration and tile URL in one small module. Do not build custom tile infrastructure.

---

# 8. Mock data and interactions

Use local TypeScript data files for:

- Exactly 20 pets.
- At least 12 varied physical and cognitive tasks.
- At least 6 mock leaderboard users with different pet rarities, levels and stats.
- At least 3 mock demo quest boards (gym, college and park).
- At least 2 incoming and 2 outgoing challenge requests.
- At least 10 days of sample calendar activity.
- A starter onboarding profile and plan.

Make the sample user and all mock users clearly fictional. Do not use real people's personal data.

### Interactions expected in Phase 1

- Sidebar and mobile navigation work.
- Onboarding steps can be completed and selected values appear in the plan preview.
- User can choose a starter pet.
- Petting the companion produces a visual response.
- `Ask for a task` selects one from mock tasks.
- Task category filters and sorting work.
- Opening a task shows the relevant verification demo.
- Starting a task with `minimumActiveDurationSeconds` starts a visible elapsed-time gate.
- The final completion / submit action is hidden or disabled until the minimum duration has elapsed.
- The action becomes available after the gate, while the assigned verification must still pass.
- Closing and reopening the task during the same app session preserves its in-progress timer state.
- Verification demo changes local UI state and displays a clearly marked demo result.
- Calendar date selection changes the detail panel.
- Leaderboard filters change the displayed mock list.
- Selecting a leaderboard user opens a public profile or comparison view.
- Explore map pans/zooms, requests location on demand and opens demo quest-board panels.
- Collection filters work and selecting an available pet sets it as active in local state.
- Basic cosmetic selection may change a local preview.

These are frontend demonstration interactions. No data needs to survive refresh or be shared with another user.

---

# 9. Responsive and accessibility requirements

Build and test at these target viewport sizes:

- Desktop: 1440 × 1024.
- Tablet: 768 × 1024.
- Mobile: 390 × 844.

Requirements:

- Desktop: fixed or persistent sidebar, clear content grid and readable cards.
- Tablet: collapsible sidebar or compact navigation.
- Mobile: bottom navigation, single-column content, map/list toggle and bottom sheets.
- No horizontal overflow at 390px width.
- Buttons and touch targets should be comfortably usable (roughly 44px minimum height where practical).
- Pet mood must remain visible on mobile.
- Leaderboard rows should become readable cards on mobile, not tiny compressed tables.
- Charts need text/list alternatives.
- All interactive controls need keyboard access, visible focus and meaningful labels.
- Respect `prefers-reduced-motion`.
- Do not communicate mood, rarity, verification or completion state using colour alone.

---

# 10. Git workflow — initialize and push regularly

Git discipline is required.

1. First inspect `git status`, `git branch` and `git remote -v`.
2. If this folder is not already a Git repository, initialize one with `git init` and use `main` as the default branch where appropriate.
3. If a repository already exists, preserve its current history and remotes. Do not reinitialize it or overwrite existing work.
4. Inspect and preserve existing uncommitted user changes. Do not discard, reset or overwrite unrelated files.
5. Create or update `.gitignore` for `node_modules`, build output, local env files, logs, editor temp files and local secrets.
6. Never commit `.env`, API keys, Vercel tokens, Figma tokens, private credentials or personal location data.
7. Commit after meaningful working milestones, not after every tiny edit. Suggested commits:
   - `chore: initialize React Vite TypeScript app` (only if new project setup is required)
   - `feat: build app shell and design system`
   - `feat: add onboarding and today dashboard`
   - `feat: add tasks, verification demos and calendar`
   - `feat: add leaderboard, collection and explore map`
   - `chore: prepare production deployment`
8. Before every commit, run the available checks and make sure the build is not broken.
9. Push each stable milestone to the configured remote using the existing branch. Push regularly when there is a working, buildable version.
10. Never use `git push --force` or rewrite shared history.
11. If there is no Git remote, continue working and committing locally. Do not invent a remote URL or create a public repository without authorization. At the end, state that a remote URL/connection is needed to push.

Do not claim a commit or push succeeded unless the command actually succeeded.

---

# 11. Vercel deployment — required Phase 1 deliverable

The site must be live on Vercel before Phase 1 is considered complete.

1. Ensure the production build succeeds locally (`npm run build`).
2. Check for existing Vercel configuration and project linkage before creating new configuration.
3. Deploy using the available Vercel MCP/integration if already configured, otherwise use the Vercel CLI.
4. Use the correct Vite settings:
   - Build command: `npm run build`
   - Output directory: `dist`
   - Framework preset: Vite (or automatic detection)
5. If React Router uses history-based URLs, add the minimal Vercel SPA rewrite required for routes to load directly. Do not add unrelated Vercel configuration.
6. No environment variables should be required for this Phase 1 mock, except optional public map tile configuration if used.
7. Do not expose deployment tokens or credentials in source code or Git.
8. If authentication is required, ask the user to complete the Vercel login/authorization step; continue all independent work first.
9. After deployment, open the deployed URL and check the main routes, responsive layout, map load/attribution and browser console.
10. Report the real deployment URL only after a successful deployment. If deployment is blocked by missing credentials or project access, report the exact blocker and provide the command/action needed; do not pretend it is live.

---

# 12. Implementation sequence

Follow this order. Do not begin with secondary features before the foundation is stable.

## Step 1 — Repository and design inspection

- Inspect project, Git state, package scripts and installed dependencies.
- Read `UI.md` and this plan.
- Inspect the Figma file using Figma MCP where available.
- Map existing Figma frames to required pages.
- Identify missing screens and assets.
- Write a short implementation checklist in the project notes or task summary.

## Step 2 — App shell and visual foundation

- Set up or preserve the React + Vite + TypeScript project.
- Define colour, typography, spacing, border, shadow and radius tokens.
- Build sidebar, mobile navigation, page header and shared card/button/badge styles.
- Match the Figma design before adding lots of content.
- Run the development server and inspect the shell at desktop and mobile sizes.
- Commit and push if a remote exists and the build is working.

## Step 3 — Onboarding and Today dashboard

- Build the multi-step personalization flow.
- Add the 20-pet catalogue data and starter selection.
- Build the mood-forward companion card.
- Build task list, sorting/filtering and sample progress.
- Add petting and ask-for-task demo interactions.
- Verify the first-time user flow into Today.
- Commit and push once stable.

## Step 4 — Verification demos, stats and calendar

- Build the three verification UI flows: Self-reported, App-verified and Sensor-verified demo.
- Build physical and cognitive attribute charts and details.
- Build calendar and sample daily history panel.
- Ensure the UI says Demo where results are simulated.
- Commit and push once stable.

## Step 5 — Leaderboard, collection and profile

- Build leaderboard filters and realistic sample entries.
- Show other users' active pets, rarity, level and stats.
- Add pet comparison and sample public profile.
- Build collection filters and active-pet selection.
- Add simple cosmetic preview only if it fits the existing Figma design.
- Commit and push once stable.

## Step 6 — Explore map

- Add Leaflet and OSM tiles with attribution.
- Add on-demand geolocation and graceful denied-permission state.
- Add labelled demo quest-board markers and selected-board panel.
- Add OSM directions links using valid selected coordinates.
- Test map layout and controls on mobile and desktop.
- Commit and push once stable.

## Step 7 — Responsive polish and QA

- Check all routes at desktop, tablet and mobile sizes.
- Fix overflow, inconsistent spacing, broken interactions and console errors.
- Verify the 20-pet count and rarity distribution.
- Verify the three verification levels appear on tasks and have separate demo flows.
- Verify there is no fake camera detection, fake authentication, fake user tracking or misleading real-world venue claim.
- Run lint/typecheck/build scripts that exist in the project.
- Commit and push the stable candidate.

## Step 8 — Deploy to Vercel and smoke test

- Deploy production build.
- Open deployed URL.
- Test navigation, onboarding, Today, task demo, calendar, leaderboard, collection and Explore.
- Test location permission granted and denied states where possible.
- Check map tile attribution and marker panels.
- Check console for runtime errors.
- Push final deployment-ready code if the remote is configured.
- Provide the live URL and concise handoff summary.

---

# 13. Definition of done — Phase 1

Do not mark this phase complete until all applicable items below are true.

### Product and design

- [ ] The site clearly reads as a fitness/cognitive-development web app, not a standalone game.
- [ ] Existing Figma design has been inspected and reproduced as closely as available tools/assets allow.
- [ ] Missing UI has been designed consistently with Figma and `UI.md`.
- [ ] Neobrutalist design language is consistent across pages.
- [ ] Pet mood is obvious on the Today dashboard.
- [ ] Pet interaction and ask-for-task controls have working demo responses.

### Required pages

- [ ] Onboarding personalization flow.
- [ ] Today dashboard and daily task sorting/filtering.
- [ ] Habits & Stats with physical and cognitive attribute charts.
- [ ] Calendar with selectable dates and sample history.
- [ ] Explore with actual OSM tiles, attribution, on-demand user geolocation and labelled demo markers.
- [ ] Leaderboard with pet statistics, ranking and comparison.
- [ ] Friends and challenge request UI.
- [ ] Collection with exactly 20 creatures and all rarity filters.
- [ ] Pet detail/customization view.
- [ ] Public trainer profile.

### Verification

- [ ] Self-reported flow is visible and labelled.
- [ ] App-verified quiz/puzzle flow is visible and locally simulated.
- [ ] Sensor-verified flow is visible and explicitly labelled as a demo; no real camera or MediaPipe claim.
- [ ] Verification method is visible before starting each task.
- [ ] Tasks with a minimum active duration show a timer gate after Start.
- [ ] A 10- or 20-push-up sample task cannot be marked complete before 300 seconds have elapsed.
- [ ] The final action becomes available only after the timer gate, and the required verification is still enforced.
- [ ] Closing/reopening a task during the same app session preserves its in-progress timer state.

### Pet catalogue and progression UI

- [ ] Exactly 20 original creatures exist in typed data.
- [ ] Rarity count: 7 Common, 5 Rare, 4 Mythic, 3 Legendary, 1 Godly.
- [ ] Every creature is bipedal or quadrupedal; no blobs/slimes.
- [ ] Rarity never changes pet stats or leaderboard ranking.
- [ ] Physical tasks map to the relevant physical attributes.
- [ ] Cognitive tasks map to the relevant cognitive attributes.

### Engineering quality

- [ ] TypeScript build passes without type errors.
- [ ] Production build succeeds.
- [ ] No obvious runtime console errors.
- [ ] No unnecessary dependencies or over-engineered abstractions.
- [ ] No secrets or local env files committed.
- [ ] Git commits exist for stable milestones; pushes completed if a remote is configured.
- [ ] Vercel deployment is successful and the live URL has been smoke-tested.
- [ ] Desktop, tablet and mobile layouts are usable.

---

# 14. Final instructions to Codex

Work independently and make sensible design decisions from the Figma source and `UI.md`. Do not repeatedly ask the user to decide minor spacing, icon or copy choices.

Do not stop after generating a plan or a static screenshot. Build the actual React website, run it, test it, fix it, and deploy it.

At the same time, keep the scope disciplined:

- Frontend mock only in this phase.
- Three verification levels represented with honest demo flows.
- Exactly 20 original pets.
- Real OpenStreetMap tiles and user geolocation permission on Explore.
- No backend or real verification implementation yet.
- Simple, clean, maintainable React + Vite + TypeScript code.

When finished, report:

1. What pages and interactions were completed.
2. The 20-pet catalogue and rarity counts.
3. How the three verification demos behave.
4. The map provider, geolocation behaviour and OSM attribution.
5. Build/lint/typecheck results.
6. Git commit and push status.
7. The actual Vercel deployment URL, if deployment succeeded.
8. Any remaining blockers or deliberate Phase 2 items.

**Do not claim anything was verified, committed, pushed or deployed unless it was actually completed.**
