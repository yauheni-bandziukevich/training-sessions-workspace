# TASK-1 — Training sessions workspace

## Goal

A trainer can open the workspace, view training sessions, narrow the list by one status, and schedule a new session that appears in the list after it is saved.

## User flow

1. The trainer opens the workspace. The session list loads from the mock API with `All` selected.
2. The trainer selects the supported status to see matching sessions and can select `All` to restore the full list.
3. The trainer opens the create form, enters a title and future start date and time, and submits. For invalid input, the form explains what needs to change and retains the entries.
4. While saving, the trainer can see that the request is pending. On success, the created session appears in the list without a page reload. If the current filter would hide it, the list returns to `All`.

## Acceptance criteria

- [ ] With a list request pending, the workspace shows a visible loading state. After a successful response, every listed session displays its title, status, and readable start date and time.
- [ ] The filter offers `All` and exactly one named status. Selecting the status shows all and only matching sessions. Selecting `All` restores the full loaded list. Mock seed data includes a matching and a nonmatching session so the change is observable.
- [ ] If the list request fails, the workspace explains that sessions could not be loaded and offers a retry. Retrying runs the request again and a successful response restores the list.
- [ ] The trainer can open a form with labeled controls for the title and start date and time. Invalid input produces a message that identifies the affected field and what to correct, preserves the entered values, and prevents a create request.
- [ ] For valid input, the form sends one create request with the trimmed title and selected start date and time. While the request is pending, the form shows that saving is in progress and repeated submit attempts send no additional request.
- [ ] After a successful create response, the list shows the new session once with its saved title, status, and start date and time. After a failed create request, the form explains the failure, keeps the entered values, and allows another submission. The list gains no entry for the failed request.

## Validation rules

- **Title.** Trim leading and trailing whitespace before validation and submission. The trimmed value must contain 3 to 80 characters inclusive. Empty or whitespace-only titles are invalid.
- **Start date and time.** Both are required and together must represent a valid date and time strictly later than the current time at submission. The current time and any earlier time are invalid.

## Mock API boundary

- The frontend reads the list and submits creation through an asynchronous HTTP client or equivalent replaceable request boundary. The list result supplies each session's title, status, and start date and time. Creation accepts the validated title and start, and supplies the saved session with its status.
- The mock supports list and create successes and failures so pending states and recovery can be exercised. A successful creation belongs to the mock session collection for subsequent reads during the running workspace session.
- Reuse an existing repository mock mechanism if available. The inspected starter has no application mock mechanism, so MSW or another conventional HTTP mock is permissible. Production endpoints, backend services, and persistence across a page reload are outside scope.

## Automated testing requirement

- [ ] At least one behavior-level automated test using the repository's existing Vitest and Testing Library stack drives filtering or successful creation through the UI and asserts the resulting list. The test passes via `npm run test:run` when tooling is available. Record the actual command, result, and any blocker in verification evidence.

## Manual browser check

- [ ] Start the app from the repository root with `npm run dev`. Open the URL reported by Vite in a browser and confirm the list renders the title, status, and start date and time for seeded sessions.
- [ ] Select the supported status and confirm that a nonmatching session disappears. Return to `All` and confirm it reappears.
- [ ] Open the create form, enter a distinct valid title and a future date and time, submit, and confirm the saved session appears in the list without reloading the page.
- [ ] Record one short observation with the start command, browser URL, visible filter result, created title and start time, and any failed or unverified step. A screenshot is optional. This check is pending until the flow is implemented and exercised.

## Constraints and non-goals

- Use the existing React, TypeScript, Vite, npm, and test stack. Keep the exercise within the list, one filter, and create flow.
- Session details, deep links, search, additional filters, pagination, a full API contract, exhaustive browser or accessibility coverage, CI, deployment, and unrelated refactoring are outside the required scope.

## Assumptions and readiness

- The trainer enters and reads the start date and time in the browser's local time zone for this exercise. The onboarding sources leave time zone handling unspecified.
- Returning to `All` when a successful creation would be hidden is the default for this exercise. The onboarding sources require immediate visibility and leave filter behavior after save open.
- No open product decisions block planning. The status label and default created status, request details, date display format, and form presentation can be selected during planning within the criteria above.

## Sources

- [Onboarding task](../../frontend-accelerator-onboarding/TASK.md)
- [Onboarding pass criteria](../../frontend-accelerator-onboarding/PASS_CRITERIA.md)
- [Onboarding workflow and evidence requirements](../../frontend-accelerator-onboarding/README.md)
- [Application scripts and dependencies](../../package.json)
