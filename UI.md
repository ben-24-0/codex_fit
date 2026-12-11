# UI Specification — Gamified Fitness Web Application

**Document status:** Revised Figma design brief  
**Platform:** Responsive web application (desktop-first, mobile-friendly)  
**Visual direction:** Neobrutalist, bold, playful, functional  
**Product principle:** This is a fitness and cognitive-development website. Gamification is an engagement layer, not the product itself.

---

## 1. Product definition

A web application that helps users build consistency in physical fitness and cognitive fitness through personalized activities, meaningful verification, visible progress, friendly competition and a virtual companion.

The pet is a companion and motivational interface. The website remains the primary product: users set goals, receive tasks, complete verified activities, review their progress and compete with friends or other users.

### Core product outcomes

1. Help users define realistic physical and cognitive goals.
2. Create personalized daily tasks based on the user's level, interests, preferences and available time.
3. Verify task completion using a method appropriate to the task.
4. Make physical and cognitive progress understandable and visible.
5. Use the companion's mood, interaction and progression to encourage task completion.
6. Provide accountability through friends, rivals, leaderboards and location-based quest boards.

### Product principles

- The next useful action must be more prominent than the reward animation.
- The pet must visibly communicate mood and respond to user interaction.
- Pet rarity is a collection attribute, not a competitive power advantage.
- Pet development reflects verified task activity; it is not a medical measurement of the user.
- Never shame users for missed days. Provide a clear, friendly way to resume.
- Verification requirements must be visible before a task starts.
- Location is used to discover venues and challenges, not to track people continuously.

### In scope for the first design release

- Personalized onboarding and starter companion selection/recommendation.
- Today / Habits dashboard with pet mood, pet interaction, task list and progress.
- Physical and cognitive tasks with category-specific verification.
- Physical and cognitive companion attributes with detailed sub-attributes.
- Calendar and activity history.
- Leaderboards showing user rankings and other users' pet statistics.
- Friends and challenge requests.
- Explore map with seeded gym, college and park quest boards.
- Companion collection, rarity, customization and pet details.

### Out of scope for the first design release

- Creature combat or battles.
- Real-time tracking of nearby users.
- Breeding, trading or complex in-game economies.
- System-wide app usage tracking or app blocking.
- Collaborative world events.
- More activity dimensions such as social fitness, sleep and nutrition. Keep the initial product focused on physical and cognitive fitness.

---

## 2. Information architecture and navigation

Use a persistent left sidebar on desktop. On mobile, use a compact bottom navigation with a More menu for secondary destinations.

### Primary navigation

| Destination | Purpose | Main content |
|---|---|---|
| **Today** | Daily action centre | Companion mood, pet interaction, today's tasks and quick progress |
| **Habits & Stats** | Understand development | Physical and cognitive attributes, trends and activity summaries |
| **Calendar** | Review activity by date | Monthly/weekly calendar and daily completion history |
| **Explore** | Discover local activity opportunities | Map, gyms/colleges/parks and quest-board details |
| **Leaderboard** | Competition and accountability | Rankings, friends, rivals and challenge requests |
| **Collection** | Manage companions | Active pet, collection shelf, rarity and customization |

### Global elements

- Product wordmark.
- Current page title.
- Notification centre for challenge requests and reminders.
- User avatar menu for public profile, settings, privacy and sign out.
- Small, persistent companion status indicator where appropriate; do not let it cover content.

### Navigation behaviour

- Keep page structure predictable. Do not style every page as a separate game world.
- The pet can appear in the Today hero and as a small avatar elsewhere.
- Selecting another user's pet opens that user's public profile or a comparison view.
- Calendar, leaderboard and collection must remain normal web-app pages with clear controls and accessible information hierarchy.

---

## 3. Initial personalization and onboarding

Design onboarding as a short multi-step setup with a visible progress indicator, Back and Continue controls, and optional questions clearly marked. Use one topic per step. Let users revise preferences later in Settings.

### Step 1 — Welcome and focus

Explain the product in plain language: personalized physical and cognitive tasks, task verification, progress tracking and friendly competition.

Ask the user what they want to work on first:
- Physical fitness.
- Cognitive fitness.
- Both.

Do not imply that cognitive tasks diagnose or treat a mental-health or learning condition.

### Step 2 — Basic profile

Collect only information needed to personalize the experience:
- Display name / username.
- Optional profile image or avatar.
- Age band only if required by product safety or competition rules; avoid collecting full date of birth unless necessary.
- Preferred units where relevant.

Do not request sensitive health details as a default onboarding requirement.

### Step 3 — Starting level

**Physical starting level**
- Beginner / just getting started.
- Intermediate / active sometimes.
- Advanced / regularly active.

Ask about preferred activity types and available equipment:
- Bodyweight / no equipment.
- Basic home equipment.
- Gym access.
- Walking / outdoor activity.

Allow users to identify activities they prefer to avoid or cannot comfortably perform. Do not ask for a medical diagnosis.

**Cognitive starting level**
- New to regular cognitive practice.
- Occasional practice.
- Regular practice.

Make clear that this is a self-selected starting point, not an intelligence score.

### Step 4 — Goals and preferred skills to improve

Allow users to choose a small number of goals. Display physical and cognitive selections separately.

**Physical goals / areas**
- Upper-body and arm strength.
- Core strength.
- Lower-body and leg strength.
- Endurance.
- Mobility and flexibility.

**Cognitive goals / areas**
- Memory.
- Logic and problem-solving.
- Focus and attention practice.
- Reading comprehension.
- Vocabulary and language practice.
- Chess and strategy puzzles.

### Step 5 — Time and schedule

- Daily time budget: 5–10, 10–20, 20–30, 30+ minutes.
- Preferred days or weekly schedule.
- Preferred time: morning, afternoon, evening or flexible.
- Optional rest days.

Use this information to avoid assigning an unrealistic daily workload.

### Step 6 — Companion selection or recommendation

Offer two routes:
1. **Choose a companion:** browse a small starter roster.
2. **Recommend one for me:** answer a short preference question and receive a suggested starter pet.

Allow the user to:
- Select a creature.
- Name it.
- Preview its idle expression and mood states.
- Choose a basic colour variant if supported.

The starter pet selection must not provide competitive advantages or change task difficulty/rewards.

### Step 7 — Plan preview

Show a sample daily plan based on the user's choices:
- Number of physical tasks.
- Number of cognitive tasks.
- Estimated total time.
- Verification method for each task.
- Selected companion.

Allow users to edit the plan before finishing. CTA: **Create my plan**.

### Onboarding success state

Show the new companion, a welcome message and the first recommended task. CTA: **Go to Today**.

---

## 4. Today page — companion-first dashboard

This is the primary page. Within a few seconds, the user should understand the pet's current mood, what needs attention and which task to do next.

### Desktop layout

Use a clear two-column structure:

**Main column**
- Companion interaction card at the top.
- Today's tasks below it.
- Completion summary and quick filters.

**Secondary column**
- Compact physical and cognitive progress summary.
- Upcoming challenge / rival summary.
- Upcoming reminder or calendar shortcut.

On mobile, stack these sections. Keep the companion visible near the top but do not make the user scroll past a large illustration to reach their tasks.

### Companion card — highest visual priority

The companion card must prominently show:
- Large, expressive pet illustration.
- Pet name and species.
- Current mood label and expressive face/pose.
- Mood indicator (for example: Cheerful, Focused, Sleepy, Concerned, Proud, Resting).
- Health / vitality state, shown separately from mood if this mechanic is retained.
- Bond / affection progress, if used.
- Pet level and progress to next level.
- Short contextual speech bubble that can offer encouragement or a task prompt.

**Mood must not be hidden behind a profile page, tooltip or small icon.** It should be visible in the primary companion card on every Today visit.

### Pet interaction model

Make the pet visibly interactive:
- Clicking/tapping the pet triggers a short petting animation and a positive response.
- Provide an explicit **Pet companion** control for keyboard and touch accessibility.
- A second action, **Ask for a task**, lets the pet suggest or surface a suitable task.
- The pet can present a small speech bubble such as “Ready for a quick challenge?”
- After a task is successfully verified, show a celebration response and a positive mood change.
- If the user skips a task, use supportive or neutral feedback rather than guilt or threats.

Petting is an interaction, not proof of fitness activity. It should not award substantial competitive points.

### Care mechanics

The interface may include optional treats or cosmetic care items, but avoid mandatory timed feeding that forces users to open the website several times a day.

- Do not require food at fixed real-world times.
- Do not make the user buy food or revival items to protect a pet.
- A planned rest day must not be treated as neglect.
- If vitality or dormancy exists, show the status and a clear recovery path without permanent loss of collected pets.

### Today's task section

Display:
- Number completed / total.
- Estimated remaining time.
- Category filter: All, Physical, Cognitive.
- Status filter: Not started, In progress, Needs verification, Completed.
- Sort: Recommended, Shortest first, Difficulty, Due soon.

Task cards show:
- Task title and concise instruction.
- Physical or Cognitive category.
- Target attribute (e.g. Core strength, Memory, Logic).
- Difficulty, estimated duration and minimum active duration where applicable.
- Verification type (Self-reported, In-app or Sensor-assisted).
- XP / attribute progress preview.
- Status and clear CTA: Start, Continue, Verify, View result.

Do not use a generic Complete button when the task requires a quiz, camera session or other validation.

### Minimum active-time gate

Some tasks require the user to keep the task active for a minimum amount of elapsed time before the final completion action becomes available.

- Store this as a per-task `minimumActiveDurationSeconds` value, separate from the estimated duration.
- Example: 10- or 20-push-up tasks require at least **5 minutes (300 seconds)** after the user presses `Start task`.
- Hide the final `Done`, `Mark complete` or `Submit` action completely until the minimum has elapsed; do not merely render a disabled button. Show a visible timer and copy such as `Completion unlocks in 04:32` instead.
- Once the timer reaches the minimum, reveal the correct next action for the task's verification level. The timer alone never verifies completion.
- The task is complete only after both the minimum duration has elapsed and the assigned verification flow has passed.
- If the user closes the task panel or navigates elsewhere, keep it `In progress`; preserve the start timestamp during the current app session and show the remaining time when they return. Never trap the user in the task screen.
- In the frontend prototype, simulate this gate with a real elapsed-time counter. Clearly treat it as a UI gate, not cheat-proof verification. Server-authoritative timing belongs to the later backend phase.

### Today page states

- First day: welcoming companion, simple first task and setup summary.
- Active day: pet mood, remaining tasks and current progress.
- Verified completion: pet reacts, mood updates and attributes/XP change.
- All tasks complete: celebrate briefly and suggest stopping for the day.
- Rest day: companion is resting and no penalty is shown.
- Missed tasks: show a gentle restart path; no shaming copy.
- Verification failure: explain the issue and provide retry / alternative where possible.

---

## 5. Companion model — mood, health, attributes and interaction

The companion is an engagement feature. Its state must be easy to understand and must not imply a medical measurement of the user.

### Separate the companion's state variables

| Variable | Meaning | UI treatment |
|---|---|---|
| **Mood** | Short-term emotional expression based on interaction and recent progress | Prominent label, facial expression, colour accent and animation |
| **Vitality / health** | Optional game-state indicator for general companion condition | Separate meter or state label; never confuse with the user's health |
| **Bond** | Long-term relationship / interaction progress | Small secondary progress indicator |
| **Level** | Progress from completed eligible tasks | Level badge and XP bar |
| **Attributes** | Development points associated with specific verified task categories | Attribute chart and detailed bars |
| **Rarity** | Collection classification | Rarity badge and distinctive visual treatment; no stat multiplier |

### Mood states

Design at least these visual states:
- Cheerful.
- Focused / ready.
- Proud (after verified completion).
- Sleepy / resting.
- Concerned (after repeated missed activity, expressed gently).
- Excited (milestone or new unlock).

Mood must be conveyed through the pet artwork and an explicit text label, not colour alone.

### Mood interaction sequence

1. User opens Today and sees the pet's current mood.
2. User pets the companion; a small animation and speech bubble appear.
3. User can choose **Ask for a task** or open the existing task list.
4. User completes the selected task using its required verification flow.
5. On successful verification, the pet reacts positively; mood and relevant progress indicators update.
6. If verification fails, the pet responds neutrally and the interface offers a retry or alternate task.

Do not make the pet the only way to access tasks. The task list must always remain directly accessible.

---

## 6. Pet rarity, body design and collection

### Rarity tiers

Use these rarity labels consistently:
1. Common
2. Rare
3. Mythic
4. Legendary
5. Godly

Rarity describes collection classification, visual design and acquisition prestige. It must **not** automatically give a pet stronger stats, faster progression, better verification or higher leaderboard scores.

Use a distinct but accessible rarity treatment: badge, border, small icon and label. Do not rely on colour alone. Avoid pay-to-win mechanics and randomized paid loot boxes.

### Creature anatomy requirements

All pet concepts must be recognizable animal-like or fantasy-creature characters with a clear body plan:
- Bipedal creatures with two legs and an identifiable upper body; or
- Quadrupedal creatures with four legs and a clear torso/head structure.

**Do not create slime creatures, amorphous blobs, floating blobs or simple spheres with faces.** Each creature needs a readable silhouette, expressive face, visible limbs and a consistent anatomy.

The roster can vary in species, proportions, ears, tails, horns, wings and surface details, but the bipedal/quadrupedal body plan must remain clear.

### Collection page

- Active companion shown prominently with mood, rarity, level and attributes.
- Collection shelf/grid shows all owned pets.
- Filters: All, Common, Rare, Mythic, Legendary, Godly.
- Pet detail panel shows acquisition source, level, mood, attributes and evolution/progression history.
- User can switch active companion without losing the previous pet's progress.

### Customization

Cosmetics are optional and secondary:
- Accessories, colour variants, outfits or visual effects.
- Cosmetic unlocks can be linked to specific achievements.
- Physical tasks may unlock physical-themed cosmetics; cognitive tasks may unlock cognitive-themed cosmetics.
- Cosmetics must not change competitive scores or task verification.

---

## 7. Attribute and progression system

The pet's attributes reflect the user's verified activity history in the application. Label them **Companion development attributes** or **Activity attributes**, not measured human fitness or intelligence.

### Physical attributes

Use separate attribute tracks rather than one generic Physical score:
- Upper-body / arm strength.
- Core strength.
- Lower-body / leg strength.
- Endurance.
- Mobility / flexibility.

### Cognitive attributes

- Memory.
- Logic / problem-solving.
- Focus.
- Reading comprehension.
- Vocabulary / language.

### Task-to-attribute mapping examples

| Verified task | Attribute receiving progress |
|---|---|
| Push-ups | Upper-body / arm strength |
| Plank | Core strength |
| Squats | Lower-body / leg strength |
| Walking / endurance activity | Endurance |
| Mobility routine | Mobility / flexibility |
| Memory recall exercise | Memory |
| Logic puzzle | Logic / problem-solving |
| Focus exercise | Focus |
| Reading comprehension quiz | Reading comprehension |
| Vocabulary recall test | Vocabulary / language |

A task may contribute to a primary attribute and, where justified, a smaller secondary attribute. Avoid arbitrary rewards across unrelated attributes.

### Progress visualization

A radar / polygon chart is now appropriate because there are multiple distinct attributes. Use it to visualize the companion's accumulated activity development, not to make clinical claims.

- Show physical attributes in one view and cognitive attributes in another, or provide an All view with clearly differentiated groups.
- Add readable labels and an accessible list/table alternative.
- Every score must have an explanation such as “earned through verified plank tasks”.
- Avoid implying that a 70 in Memory means the user has a specific level of intelligence.

### Progression fairness

- Attribute increases come from eligible task completion.
- Apply daily caps or diminishing returns to discourage repetitive farming.
- Difficulty and verification quality can affect reward points, but scoring rules must be visible.
- Pet rarity does not affect attribute growth or ranking.

---

## 8. Habits & Stats page

This page gives users a deeper view of their consistency and companion development.

### Main sections

1. Active companion summary with mood, rarity, level and bond.
2. Physical attributes chart and detailed attribute bars.
3. Cognitive attributes chart and detailed attribute bars.
4. Weekly and monthly activity summaries.
5. Task completion rate and verification breakdown.
6. Recent milestones and unlocked cosmetics.

Allow users to switch between 7-day, 30-day and all-time views. Clearly distinguish completed, self-reported and verified activities.

Do not show a single opaque “fitness score” without explaining its calculation.

---

## 9. Calendar — activity history

Calendar is an activity record, not just a planner.

### Calendar overview

- Month view by default, with a Week view option.
- Each date has a small activity summary marker.
- Use different marker shapes or labels for Physical and Cognitive activity.
- Show completion count and verification status in a compact way.
- Include previous / next month controls and a Today shortcut.

### Selecting a date

Clicking a date opens a side panel or modal with:
- Date and daily completion summary.
- Completed physical tasks.
- Completed cognitive tasks.
- Incomplete / skipped tasks, labelled neutrally.
- Verification type and result for each completed task.
- XP and attribute progress earned that day.
- Companion mood snapshot or mood change, if recorded.
- Challenge participation, if relevant.

### Calendar interactions

- Clicking a task opens its details and verification summary.
- Filters: All, Physical, Cognitive, Verified, Self-reported.
- Empty dates should remain visually calm; do not shame users with red failure marks.
- Allow users to navigate back to the current date easily.

---

## 10. Explore page — map and local quest boards

Explore is a venue and challenge discovery tool, not a live player-tracking map.

### Layout

**Desktop:** map occupies approximately two-thirds of the content width; results list / selected-board panel occupies the remaining area.  
**Mobile:** map/list toggle; selected board appears in a bottom sheet.

### Filters

- Gyms.
- Colleges.
- Parks.
- Physical tasks.
- Cognitive tasks.
- All boards.

### Map markers

Use clear marker types for:
- Gym quest boards.
- College quest boards.
- Park quest boards.
- Public user-created challenge boards (future-enabled).

For the prototype, use fictional demo venues and label them as demo locations. Do not present a made-up gym as a verified real business.

### Selecting a board

Show:
- Board / venue name and type.
- Approximate distance, if location is available.
- Number of available tasks.
- Physical and cognitive task counts.
- Board source: Platform-created, Venue-managed or User-created.
- **View tasks** CTA.
- **Get directions** CTA.

### Quest-board detail

Each task should show:
- Title and instructions.
- Category and target attribute.
- Difficulty and estimated duration.
- Verification method and requirements.
- Eligibility / prerequisites.
- Reward and expiry, if applicable.
- Start / Join CTA.

Directions should open an actual routing experience or supported maps application. Never display invented travel times or routes as verified.

### Location privacy

- Request location permission only when Explore needs nearby results or directions.
- Offer manual area search if permission is denied.
- Show venue-level markers, not live player positions.
- Never expose a user's home location or location history.

---

## 11. Leaderboard, friends and challenge requests

This page must make competition visible and understandable. Users should be able to inspect other users' active pets, attribute profiles and rankings.

### Leaderboard filters

- Weekly / monthly.
- Physical / Cognitive / Combined.
- Friends / Local community / All users.

### Leaderboard row design

Each row should display:
- Rank number and movement since the previous period.
- User avatar and display name.
- Active pet artwork and pet name.
- Pet rarity badge.
- Pet level.
- Relevant attribute summary (small bars or compact values).
- Verified score for the selected leaderboard category.
- **View profile** or **Compare** action.

Do not make rarity the ranking basis. A Godly pet must not outrank a Common pet automatically. Ranking is based on eligible verified task performance and fair difficulty normalization.

### Pet statistics comparison

When a user opens Compare:
- Show both users' selected pets side by side.
- Show matching physical attributes and cognitive attributes.
- Show verified quest score and task completion summary for the selected period.
- Keep the same scales and units for both pets.
- Explain that pet attributes represent in-app activity progression, not clinical fitness or intelligence measurements.

### Friends tab

- Search/add by username or friend code.
- Friend list with active pet preview and current rank.
- Invite friend action.
- Remove, block and report actions.

### Challenge requests tab

Separate incoming and outgoing requests. Each request card displays:
- Challenger identity and active pet.
- Challenge title and category.
- Objective and deadline.
- Verification requirements.
- Scoring method.
- Accept / Decline actions.

---

## 12. Verification UI patterns

Verification must be visible before a task begins. It is a central product system, not a decorative badge.

### Self-reported

- Show a clear self-reported label.
- Use a short completion confirmation.
- Give limited or no competitive credit according to the published scoring rules.

### In-app verified

- Provide quiz, puzzle, reading comprehension or activity interface.
- Show completion criteria before starting.
- Show result and answer feedback when appropriate.

### Sensor-assisted

- Explain camera use before requesting permission.
- Show camera placement and framing instructions.
- Display detection readiness and a live count/status.
- Provide pause, stop and retry controls.
- Do not store raw video by default; process locally where feasible.
- Offer an accessible alternative for users who cannot or do not wish to use the camera.
- Describe the feature as repetition detection unless exercise-form assessment has been validated.

### Verification result states

- Verified.
- Partially detected / needs review.
- Not verified — retry available.
- Permission denied — alternative available.
- Sensor unavailable — alternative available.

---

## 13. Visual design system — Neobrutalist

The design should feel energetic and bold, but must remain a usable fitness web application.

### Visual principles

- Thick, dark outlines.
- Hard offset shadows, not soft floating shadows.
- Bold geometric typography.
- Bright accents used with restraint.
- Flat surfaces and clear card boundaries.
- Expressive creature art integrated into the interface.
- Mood is communicated through pet expression, text and a small state treatment.
- Avoid excessive decorative game UI, fantasy menus, battle screens or fictional-world navigation.

### Suggested colour tokens

| Token | Value | Use |
|---|---|---|
| Canvas | `#F7F6F0` | Main background |
| Surface | `#FFFFFF` | Cards and panels |
| Ink | `#171717` | Text, borders and shadows |
| Primary blue | `#315CFF` | Primary actions and links |
| Acid lime | `#C7F36B` | Positive progress and highlights |
| Warm yellow | `#FFD95A` | Attention and rewards |
| Coral | `#FF765E` | Warnings and secondary accents |
| Muted surface | `#EAE8DF` | Secondary panels |
| Success | `#176B43` | Verified / completed states |
| Danger | `#A52B22` | Errors and destructive actions |

Use colour plus text/icon labels for status. Check contrast. Rarity colours must be distinct from task status colours so users do not confuse rarity with verification.

### Typography

- Headings: bold geometric sans-serif such as Space Grotesk or equivalent.
- Body: legible sans-serif such as Inter or equivalent.
- Numeric stats: tabular numerals.
- Use concise labels and clear hierarchy.

### Component styling

- Major borders: 2px solid ink.
- Hard shadow: consistent offset, e.g. `4px 4px 0 #171717`.
- Corners: mostly square or mildly rounded (4–10px).
- Buttons: solid fill, visible border, hard shadow and tactile pressed state.
- Inputs: explicit label, helper text, focus ring and error state.
- Cards: consistent padding, title alignment and action placement.

### Interaction states

Define default, hover, focus-visible, pressed, disabled, loading, error and success states for all relevant components.

---

## 14. Responsive behaviour

### Figma frame sizes

- Desktop: `1440 × 1024`.
- Tablet: `768 × 1024`.
- Mobile: `390 × 844`.

### Desktop

- Persistent left sidebar.
- Main content max width around 1440px.
- Today uses a companion-first hero with tasks immediately visible below.
- Calendar uses month grid plus selected-day panel.
- Explore uses map plus result list.
- Leaderboard uses wide rows with pet and stats visible.

### Tablet

- Collapsible sidebar.
- Stack companion and progress summary when required.
- Calendar and leaderboard may use condensed layouts.
- Explore switches between map and list.

### Mobile

- Bottom navigation for Today, Calendar, Explore and Leaderboard; Collection accessible via More or a compact tab.
- Companion card is compact but mood remains prominent.
- Task cards are single-column.
- Calendar switches to agenda/day list when month view is too dense.
- Explore uses map/list toggle and bottom-sheet details.
- Minimum touch target approximately 44 × 44px.

---

## 15. Accessibility and inclusive interaction

- Full keyboard navigation and visible focus states.
- Sufficient contrast for text, badges and controls.
- Mood must have a text label, not colour alone.
- Respect reduced-motion preferences; petting animations must have a reduced-motion alternative.
- Provide text instructions for camera-based tasks.
- Offer non-camera alternatives.
- Use plain language and short task instructions.
- Allow users to adjust task difficulty, daily load and activity preferences.
- Avoid shame-based language, streak-loss pressure and punitive notifications.

---

## 16. Figma prototype flows

Create clickable prototypes for these flows before designing decorative secondary screens.

### Flow A — New-user onboarding

Welcome → choose focus → profile → starting level → preferred skills / goals → availability and equipment → choose or receive recommended pet → plan preview → Today.

### Flow B — Pet interaction and task

Today → view pet mood → pet companion → pet responds → ask for a task → task details → verification → verified result → pet mood celebration and attribute update.

### Flow C — Complete a daily task

Today → select task → review estimated/minimum duration and verification method → start task → wait until the minimum active-time gate unlocks the next action → complete the assigned verification → success / retry → result summary → updated progress and companion state.

For a 10- or 20-push-up example, the final completion action must remain unavailable for the first 5 minutes after the user starts the task. The user may leave the task screen, but the task remains in progress and the timer state is retained during the current app session.

### Flow D — Calendar history

Calendar → select date → daily summary drawer → inspect task → view verification result and attribute changes.

### Flow E — Compare leaderboard pets

Leaderboard → filter category/period → inspect rank rows → open another user's profile → compare pet rarity, level and attributes → challenge / add friend.

### Flow F — Explore a local quest board

Explore → map markers → select gym / college / park board → inspect task list → select task → review difficulty and verification → get directions or start.

### Flow G — Manage collection

Collection → browse rarity tiers → select pet → inspect mood, level, attributes and acquisition source → customize → set as active companion.

---

## 17. Required Figma pages and frames

Organize the Figma file with these pages:

1. **00 — Cover & Product Principles**
2. **01 — Design System** (colour, typography, spacing, buttons, inputs, cards, badges, charts, navigation)
3. **02 — Onboarding** (all setup steps and plan preview)
4. **03 — Today Dashboard** (mood-forward companion, pet interaction and task list)
5. **04 — Habits & Stats** (physical/cognitive radar chart and attribute detail)
6. **05 — Calendar** (month view, selected date drawer and agenda view)
7. **06 — Explore** (map, board list, selected board and task detail)
8. **07 — Leaderboard & Community** (rankings, pet comparison, friends and requests)
9. **08 — Collection & Customization** (rarity shelf, pet detail and cosmetic selection)
10. **09 — Prototype Flows & UI States**

Build reusable components for the sidebar, mobile navigation, companion card, mood indicator, pet interaction button, task card, verification badge, attribute bar, radar chart, calendar day cell, leaderboard row, pet rarity badge, quest-board marker and challenge request card.

---

## 18. Final design acceptance checklist

The first Figma pass is acceptable only if:

- The product reads as a fitness web app, not a standalone game.
- The active pet's mood is immediately visible on Today.
- Petting the companion has a visible interaction state and a clear route to a task.
- Verified task completion visibly improves the companion's mood and relevant progress.
- The onboarding flow captures starting level, goals, preferred skills, time availability and pet choice/recommendation.
- The calendar lets users inspect what they did on a selected date.
- Leaderboard rows show other users' pet, rarity, level, stats and rank.
- Pet rarity is separate from attribute strength and ranking.
- Physical and cognitive task types affect clearly mapped attributes.
- Pet concepts are bipedal or quadrupedal, with clear anatomy; no slime/blob characters.
- Explore shows venue quest boards and task details without live user tracking.
- Verification type and requirements are visible before every task starts.
- Desktop, tablet and mobile layouts are represented.
- Empty, loading, error, denied-permission, completed and retry states are included.
