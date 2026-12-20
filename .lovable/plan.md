# School-managed sign-in and account approval

## Goal
Replace open student registration with school-managed accounts, keep one clear sign-in chooser, and give the administrator control over teacher approval. These changes support school privacy review; they do not certify ST4S compliance or change the disclosed hosting location.

## Confirmed decisions
- One chooser: **Student · Teacher · Try demo**.
- Students cannot create their own accounts. Approved teachers create accounts by email.
- Teachers set temporary student passwords, hand them out in class, and students must change them at first sign-in.
- Code and PIN sign-in remains a future option, not an active method.
- Teachers submit requests; teacher access stays locked until administrator approval.
- **bernsteinboaz@gmail.com** becomes the first administrator, retaining its student role and all existing learning progress.

## Current state verified
- The sign-in page currently offers student and teacher registration and repeats demo links beneath the chooser.
- The database contains three accounts: two students, one pending teacher and no administrator.
- Roles already live in `user_roles`. The existing teacher-approval function checks for an administrator.
- The signup trigger currently creates profiles and assigns student access from signup metadata.
- Teacherboard already supports creating classes; it does not currently provide student account creation.
- The app already has email sign-in, password recovery and a shared signed-in page layout.

## Student experience
1. Select **Student** and enter the teacher-provided email and password. No registration link or signup form is shown.
2. A student using a temporary password sees only **Set your own password**, with current password, new password and confirmation fields, plus sign-out.
3. The simulation opens at Home only after the password change succeeds. Opening another page or using another device cannot bypass this requirement.
4. Existing students keep their progress and passwords; the new requirement applies to newly provisioned accounts, not retroactively to every account.
5. Keep **Forgot password?**. A successful recovery password change must also satisfy any outstanding first-sign-in requirement.
6. Show a small disabled **Code + PIN — coming later** option rather than a second working sign-in system.

## Teacher experience
- The Teacher choice offers **Sign in** and **Request teacher access**.
- A request collects school email, display handle and school name. No student data, private document upload or teacher password is collected in the request.
- Show a neutral receipt; submitting a request does not create teacher permissions or expose whether an email already has an account.
- After approval, a new teacher receives a secure account-setup email. Existing pending teacher accounts are reused, not duplicated, with an appropriate password-setup/recovery link if needed.
- Approved teachers open Teacherboard. Pending or declined requests do not unlock classroom tools or provision students.
- Add a student-management section to Teacherboard: choose one of the teacher's classes, enter student email and pseudonymous handle, and set a temporary password.
- Create the student directly in that class, with student access only. Show the class roster and whether the first password change is still required.
- Never retain or redisplay the temporary password after submission. Teachers hand it out in class; no password is emailed or included in logs.
- An email already belonging to an account is not silently reassigned, reset or taken over. Show a safe error and preserve that account.

## Administrator console
- Add **Administration** to the existing Menu for administrators only. No fourth public role choice is needed; the administrator can sign in through the Teacher choice with the existing account.
- Console sections: **Pending requests**, **Approved teachers**, and **Decision history**.
- Show school email, handle, school name when supplied, request date and status.
- **Approve** grants teacher access and initiates account setup; **Decline** records a decision without granting access. Require confirmation for either decision.
- Record who made the decision and when. Do not include credentials in the history.
- Include the existing SchoolTeacher request in the queue, identifying school information as not supplied rather than inventing it.
- Repeated approval must not create duplicate accounts or roles. If email delivery fails, show setup as incomplete and provide a deliberate retry rather than silently reporting success.
- Ordinary students and teachers cannot open the console or call its actions directly.

## Visual direction
Keep the approved logo, bright glass styling, large illustrated section icons, readable labels and generous spacing. Use one compact three-choice sign-in area, remove repeated demo entry points, and keep school-account instructions short. Check light/dark themes and phone layouts; use existing artwork where suitable.

## Implementation order
1. Add school-request records and server-controlled first-password-change state with restricted access. Preserve existing accounts, progress and current owner/teacher access boundaries.
2. Add the administrator role to the verified existing owner account as a one-time data change, without deleting its student role.
3. Implement administrator-only request review and approval, and approved-teacher-only student creation scoped to classes they own.
4. Implement the mandatory password-change flow and its server-enforced access checks before exposing provisioned accounts.
5. Redesign sign-in, add the teacher request form, student management and administrator console.
6. Disable public account signup in Lovable Cloud, not merely hide the signup button. Check that privileged provisioning and account-setup emails still work with public signup disabled.
7. Verify the full flow and publish the matching app changes. Preview and published app share Lovable Cloud, so coordinate the signup setting with deployment; the old published signup form may otherwise remain visible while signup is disabled.

## Technical details
- Use existing TanStack Start routes and authenticated server functions; no additional authentication provider or separate navigation system.
- Keep roles in `public.user_roles` and check them using the caller's authenticated client before any privileged account operation. Do not infer authority from the selected login tab or editable metadata.
- Add `teacher_access_requests` for request details and decisions. Give the administrator exclusive request-list/review access; public submission goes through a narrow validated server function with no anonymous read policy or returned private data.
- Add a server-controlled first-password-change field to the existing profile, defaulting to false for current accounts. Only trusted provisioning/password-change operations may modify it; preserve the existing restricted profile-edit permissions.
- Use the generated server-only Cloud admin client for account creation and setup emails, never expose its credentials. Newly created student accounts use the teacher-issued password without globally enabling automatic signup confirmation. Explain that an assigned email is not proof of mailbox ownership.
- Update the signup profile trigger to take provisioning identity/class instructions only from trusted server-owned metadata, not browser-supplied role/class fields. Keep automatic profile creation; only the approved flows assign access.
- Harden teacher approval to validate the pending request and target account, record the decision, and remain safe on repeats. Do not permit arbitrary privilege grants.
- Check class ownership before account creation or roster reads. Keep email visible only to the account owner and the explicitly authorised provisioning/review views, not general student profile reads.
- Enforce mandatory password change in a shared app-access check, relevant private-data policies and directly callable learning/write functions as needed. A page redirect alone is insufficient. Leave public company information and the isolated guest demo unchanged.
- The password-change operation verifies the current temporary password, rejects using it again, updates the password through Cloud Auth, and clears the requirement only after success. Handle partial failure safely so it never unlocks without a successful change. Recovery uses the established recovery session without requesting a current password.
- Keep the managed session gate intact. Place access-status presentation in the shared shell, and enforce access separately on protected data/actions.
- Use migrations for schema/policy/function changes and a separate data operation for the administrator assignment. No destructive schema changes.
- Refresh request lists, rosters and access status after actions and on ordinary page re-entry; add no fixed polling or scheduled jobs.

## Verification
Add small tests for each access rule and run the existing suite:
- Public signup is blocked; existing users still sign in.
- A request alone grants no teacher access, including through direct calls.
- Only administrators approve or decline; repeated decisions cannot duplicate grants.
- Only approved teachers create students, and only in their own classes.
- Teachers cannot overwrite an existing account using its email or grant a student a privileged role.
- New students must change their temporary password; refresh, deep links, direct private-data calls and a second device do not bypass it.
- Failed password changes do not unlock access; a successful change and valid recovery complete the requirement.
- Existing student progress and the administrator's student role are preserved.
- Guest demo cannot create accounts, approve teachers or write school records.

Exercise the complete request → approval → teacher setup → class → student creation → first password change → Home journey in the browser, including unauthorised accounts. Check setup-email delivery, phone/desktop layouts and light/dark themes. Read the final build checks and run the full test suite before reporting completion.

## Out of scope
Code/PIN activation, bulk imports, school SSO, new compliance claims, hosting-region migration, student account deletion and unrelated market/portfolio changes.
