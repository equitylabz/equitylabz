# Teacherboard redesign

## What changes for a teacher

The Teacherboard becomes its own page with its own menu item. The Competition page keeps only the class challenge and portfolio defenses. The new page follows the Watchlist look: a large 3D illustrated icon for each section, bright headline numbers at the top and clearly spaced sections.

```text
[ ticker ...........................................  Menu ]
[ logo banner                                             ]

Teacherboard                      Class: [ 11 Economics v ]
[ Students ] [ Average XP ] [ Need a nudge ] [ To review ]

 Class   |  Students  |  Portfolios  |  Lessons     <- four tabs

(the chosen tab's section below)
```

A teacher with more than one class picks the class once at the top; everything on the page follows it.

## The four tabs

### 1. Class — progress overview
- One row per student: handle, Tower floor and title, XP, modules passed out of 10, last activity date.
- A gentle "Needs a nudge" flag when a student has had no activity for 7 days, or has not set their own password yet.
- Sort by floor, XP or last activity. Tap a row to open that student's detail card.
- On a phone the table becomes stacked cards.

### 2. Students — account tools
- Add a student (the existing form, moved here) and create a class with its code.
- For each student: **Reset password** (teacher sets a new temporary password; the student must change it at next sign-in), **Move to another class** (only between that teacher's own classes), **Remove from class** (the account and progress stay; the student simply leaves the class).
- Every action asks for confirmation and names the student's handle.
- Deleting an account stays out of the teacher's hands; it remains an administrator matter.

### 3. Portfolios — holdings and thesis review
- Per student: portfolio value, cash, ETF share against the 40% target, number of holdings.
- Open a student to see their holdings, each trade with the reason they wrote, their watchlist reasons and weekly reviews. Read-only.
- **Defenses to mark** — the existing defense review, moved here, with the count shown in the headline numbers.

### 4. Lessons — planning
- The ten modules in course order, each with its teaching kit (guide, slides, activity, assessment, answer key) one tap away.
- Beside each module: how many of the class have passed it, and how many have done the quick check, dilemma and guided thesis.
- The curriculum codes keep their "draft mapping" label.

## Things I will leave out
- No ranking of students by investment return, and no stock tips.
- No real names: handles only, with email shown only in the Students tab.
- No unverified claims (ST4S, ASIC, university).

## Build order
1. New Teacherboard page, menu item and class picker; Competition page slimmed down.
2. Class tab with the progress overview and headline numbers.
3. Students tab with reset, move and remove.
4. Portfolios tab with the student detail card and defenses.
5. Lessons tab with class results per module.
6. Checks on laptop and phone, light and dark, as a teacher, a student and the administrator.

## Technical details
- New route `src/routes/_authenticated/teacherboard.tsx` guarded for the teacher role; `nav.ts` Teacherboard entry points to it; the tab lives in the URL as a search param. `competition.tsx` drops `Teacherboard`, `StudentAccounts` and `AccountDefenseReview`.
- Confirmed today: a teacher can read class profiles, defenses, starting floors and watchlist reasons for their own classes, but not students' `classroom_workspaces`, `xp_awards` or `portfolio_daily_closes` (those are owner-only). The policies stay as they are; no new direct table access for teachers.
- New server functions in `school-accounts.functions.ts` / `.server.ts`, each behind `requireSchoolAccess` plus the existing `ownedClass` check, reading with the server client and returning only derived summaries:
  - `readClassProgress(classId)` — per student: floor (via `towerStatus` from award keys, starting floor and overrides), XP, modules passed, last activity (latest award or workspace update), `must_change_password`.
  - `readStudentPortfolio(classId, studentId)` — workspace parsed with `parseWorkspace`, latest recorded close, holdings, orders with decision snapshots, watchlist reasons, weekly reviews. No device-local reflections.
  - `readClassLessonResults(classId)` — counts per module from `lesson:`, `activity:` and `thesis:` award keys.
  - `resetStudentPassword`, `moveStudent`, `removeStudentFromClass` — verify the student is in a class the teacher owns (and the target class too), then use the admin client; reset sets `must_change_password = true`; the temporary password is never stored or returned.
- Pure helpers in a new `src/lib/teacherboard.ts` (nudge rule, headline numbers, sorting, module counts) with tests; server checks covered in `school-accounts.test.ts` (other teacher's class refused, student caller refused, move to a foreign class refused).
- New `TeacherboardSectionHeader` and four generated 3D section icons stored as CDN assets, reusing the Watchlist icon pattern; existing `ModuleKit` and `AccountDefenseReview` are reused, not rewritten.
- No database schema change expected. If last activity proves unreliable from existing rows, step 2 reports it rather than adding a column.

## Optional ideas
- Teacher note per student (private).
- Unlock a Tower task for a student or the class with a recorded reason (the database already supports this; it has no screen yet).
- Download the class progress as a spreadsheet.
