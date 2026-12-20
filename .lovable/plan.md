# Interactive Equity Tower redesign

## Goal
Make Get Started an inviting return point after each module: see what has been achieved, explore finance careers, and find the next learning task without a crowded page.

## Agreed boundaries
- Keep the three parts: Where you are → Your next step → What is next.
- Leave the lift exactly as it is: appearance, position, movement and interaction. No Ride up button or new promotion step.
- Preserve XP amounts, floor thresholds, task requirements, automatic promotion, account synchronisation and existing unlocks.
- Career stories are readable on every floor. Practice and tasks above the learner’s current floor stay closed.
- Follow the Watchlist design standard: bright background, glossy 3D illustrations, clear headings, readable spacing and generous tap targets.

## 1. Two distinct floor interactions

### Tap a floor on the building: Who works here
Open one career panel for the chosen floor, with four short illustrated sections:
1. The job: a short workplace narrative and example day.
2. Study pathways: relevant school subjects, vocational options and degree fields where appropriate.
3. Skills: communication, numeracy, research, judgement and other role-relevant skills.
4. Where people work: examples of industries and related roles, not advertised vacancies.

Every building floor is selectable, including dimmed, unreached floors. Label unreached stories “Career preview — learning tasks still locked”. Reading a story earns no XP and changes no progress.

Keep careers general and balanced: not every role requires a university degree, and no course place, employment or recognition is promised. Check factual career and study content against public sources during implementation.

### Tap a floor tab: What I do here
Show only:
- On this floor you practise.
- Tasks you need to complete to move to the actual next floor, with saved completion ticks and the XP requirement.
- The existing next-task action, using the same task as Your next step.

Completed floors can be revisited. Higher floor tabs show a short locked explanation, not practice content or a task-start button. The current floor’s practice panel opens by default. Story selection must not replace the learner’s actual next task or imply promotion.

Use one reading area at a time so stories and practice do not create extra layers of cards. Closing a story returns to the previously selected practice floor.

## 2. Completed-floor lighting
- Completed floors have warm illuminated windows and a clear completed mark.
- The current floor has a contrasting outline and “You are here” marker, not completed-window lighting.
- Higher floors remain dim; their career-story controls still work.
- On genuine completion, briefly illuminate that floor’s windows in sequence. Do not replay a completion celebration merely because the page reloads or another device synchronises.
- Reaching a floor is not the same as completing its work. A retained starting floor must not falsely light earlier floors whose required evidence is missing.
- Respect reduced-motion preferences and communicate all states through labels as well as colour.

## 3. All three top-floor experiences

### A. Progressive rooftop sign
During Wealth Planner, segments of the rooftop sign reflect the existing final requirements: Modules 9 and 10, both weekly reviews, the price-move explanation, ten balanced closes and portfolio defense. Provide a readable breakdown alongside the visual.

The sign becomes fully illuminated only when the existing promotion rules confirm Portfolio Manager, including the XP requirement. This is recognition of current rules, not a new gate. Light the completed floors without falsely claiming missing earlier evidence from retained starting floors.

### B. Your journey through the Tower
On reaching Portfolio Manager, offer an optional, replayable retrospective through the seven floors. Present saved examples such as the learner’s Watchlist reason, thesis, first filled order, module achievements, reviews and defense.

Use a short sequence of floor highlights and evidence panels; the lift does not move or change. Include Next, Previous, Skip and Replay. Missing historical evidence is labelled unavailable, never invented. No extra XP, credential or reward is awarded for watching.

### C. The manager’s desk
At the top floor, use the existing Your next step area as a welcoming manager’s desk for Today in your portfolio: portfolio review, available reflections and the existing portfolio link. Competition appears only under its current teacher-controlled rules.

Keep the Tower and career stories available. Do not introduce another dashboard, new tasks or a university credential claim.

## Technical approach
- The current EquityTower combines career and practice sections in FloorBriefing and renders the building as one image with positioned overlays. Separate the reading modes and add accessible floor hit areas and lighting overlays aligned to the existing floor bands.
- Keep the lift overlay untouched and preserve the existing artwork where possible. Add semantic lighting/state tokens in styles.css.
- Keep career content and pure presentation rules in the existing Tower helpers; derive completed floors and rooftop progress from the existing gate/evidence helpers rather than a second progress system.
- Keep story selection and retrospective navigation temporary. Use existing account evidence for earned states; no database schema, account writes, timers or scheduled jobs are needed.
- Guest stories remain readable; guest achievements and retrospectives stay clearly sample-labelled and never claim saved completion.

## Verification
- Add focused tests for completed versus current floors, retained starting floors, story-only access, higher-floor task locks, rooftop progress and missing retrospective evidence.
- Check as a new learner, a learner partway through modules, a retained starting-floor learner and a Portfolio Manager; also check the guest preview.
- Exercise building stories, tab practice, next-task navigation and the optional retrospective at 1280×1800, 869×575 and phone size in light/dark themes.
- Check keyboard access, readable focus states, reduced motion, accurate hit-area alignment, no sideways scrolling, and unchanged lift behaviour.
- Run relevant existing tests and resolve the latest build checks before reporting completion. Publishing remains a separate action after verification.
