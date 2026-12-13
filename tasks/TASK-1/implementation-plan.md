# TASK-1 — Training sessions implementation plan

## Current and intended behavior

The Git repository root is the application root. The root npm manifest contains the React,
TypeScript, and Vite application and its scripts. The entry point mounts `App` in React Strict
Mode. The starter shows a Training sessions heading and a demo counter. Vitest runs the counter
interaction test in jsdom with Testing Library and its existing cleanup setup. The starter has no
session UI or mock requests.

The trainer will open the workspace to a loading state, then see the seeded sessions with titles,
statuses, and local start times. **All** is selected initially. **Scheduled** is the only status
filter. The trainer can open an inline form, submit a title and future local start date and time,
and see the saved session immediately. A list failure offers **Retry**. A save failure retains
the form values for resubmission.

## Implementation files

| Action | File                         | Responsibility                                                                                                                                  |
| ------ | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Create | `src/trainingSessionsApi.ts` | Define the request and data types and implement the replaceable asynchronous, in-memory mock. Own seed data, ID assignment, and mock scenarios. |
| Modify | `src/App.tsx`                | Replace the counter with the list, filter, request feedback, and inline create form. Keep the loaded list and draft in local component state.   |
| Modify | `src/App.test.tsx`           | Replace the counter test with a behavior-level filtering test using the existing Vitest and Testing Library setup.                              |

These are the feature files for the implementation stage. The mock fits the requirements'
equivalent request boundary and uses existing browser APIs. The dependency list, entry point,
Vite/Vitest configuration, and test setup require no changes.

## Mock API and data contract

Expose these TypeScript contracts from `src/trainingSessionsApi.ts`.

| Contract                                   | Shape and semantics                                                                                                                                                                                                                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TrainingSessionStatus`                    | `'scheduled' \| 'completed'`. Render them as **Scheduled** and **Completed**.                                                                                                                                                                         |
| `CreateTrainingSessionInput`               | `{ title: string; startsAt: string }`. The title is already trimmed and validated. `startsAt` is an ISO 8601 UTC instant converted from the submitted local date and time.                                                                            |
| `TrainingSession`                          | The create input fields plus `id: string` and `status: TrainingSessionStatus`.                                                                                                                                                                        |
| `TrainingSessionsApi.listSessions()`       | Resolves asynchronously to `TrainingSession[]` taken from the mock collection. An empty array is a successful read. Rejects on a simulated list failure.                                                                                              |
| `TrainingSessionsApi.createSession(input)` | Resolves asynchronously to the saved `TrainingSession` with a unique ID and status `'scheduled'`. A successful request adds exactly one record to the collection for subsequent reads. Rejects on a simulated failure before changing the collection. |

Export `createMockTrainingSessionsApi(options?)` and one default instance. Each factory instance
owns its collection and seeds one scheduled session and one completed session with distinct titles
and IDs. Use one start relative to initialization in the future and one in the past. Return
snapshots so the UI cannot mutate the collection. Use a short delay by default so pending states
are observable, with a `delayMs` override for tests. Provide independent `failFirstList` and
`failFirstCreate` options that reject the first request of the corresponding operation, then allow
retry to succeed. Requests on the default instance succeed. Reuse an in-flight list promise until
it settles so Strict Mode's effect replay observes the same initial result. A new list call after
settlement reads again, including after a failure. The default instance lives for the current page
runtime. A reload starts with fresh seed data.

The UI consumes the `TrainingSessionsApi` interface and can receive an instance through an optional
`api` prop for tests. Components keep request-specific user messages in the UI and handle promise
rejections without exposing internal error text.

## Ordered implementation

1. **Establish the request boundary in `src/trainingSessionsApi.ts`.** Implement the two operations
   and confirm the contract for seeded statuses, asynchronous failure, and subsequent reads after a
   save. The list UI and test fixture can be written against the agreed interface while the mock
   internals are being completed.
2. **Replace the counter with the list and filter in `src/App.tsx`.** On mount, request the sessions
   and show loading while awaiting the result. Ignore stale results from a superseded request or
   effect cleanup. Render a readable browser-local date and time with each row. Derive the visible
   rows from the loaded collection and the **All** or **Scheduled** selection. Show a short empty
   message if the successful result has no visible rows. On rejection, explain that sessions could
   not load and offer **Retry**, which repeats the request and restores loading feedback. Enable
   creation once the list has loaded so an initial response cannot overwrite a saved session.
   Update `src/App.test.tsx` alongside this step. Render the app with an isolated mock instance,
   await both seed titles, select **Scheduled** with Testing Library user-event, check that only
   the scheduled title remains, then select **All** and check that the completed title returns.
3. **Add the create form in `src/App.tsx`.** Open it from a **New session** action. Use labeled
   title and local date/time controls, with a combined `datetime-local` input. At submission,
   trim the title and enforce 3 to 80 characters inclusive. Require a valid local date and time
   and compare the parsed instant to the current time at submission. Reject missing, invalid,
   normalized-away, current, and past times before converting to ISO. Associate each
   validation message with its field and preserve the draft. For valid input, guard the submit
   handler while the request is in flight, disable submit, and show **Saving…**. On rejection,
   show an actionable message, preserve the draft, and restore submission. On success, update the
   loaded list once using the returned ID and saved data, clear and close the form, and select
   **All** if the current filter would hide the saved session. With the planned default status,
   **Scheduled** already includes the saved session.
4. **Verify the completed flow.** Run the checks below after list and creation are connected.
   The required filter test depends on step 2 and can run before creation is complete.

Optional tests can cover a failed list followed by a successful retry, a failed save that
preserves the draft, and repeated submit attempts while a controlled create request is pending.
Keep the essential filtering test independent of these scenarios.

## Verification after implementation

From the application root, use the existing npm scripts.

| Command                | Evidence                                                   |
| ---------------------- | ---------------------------------------------------------- |
| `npm run test:run`     | The filtering test passes through the visible UI.          |
| `npm run typecheck`    | The application, mock, and test contracts type-check.      |
| `npm run lint`         | Oxlint reports the result for the changed code.            |
| `npm run format:check` | Prettier reports the repository formatting result.         |
| `npm run build`        | TypeScript and Vite produce a successful build.            |
| `npm run dev`          | The terminal reports the URL for the manual browser check. |

Open the URL Vite reports. Verify that seeded sessions show a title, status, and start date/time.
Select **Scheduled**, verify that the completed session disappears, and select **All** to restore
it. Open the create form, submit a distinct valid title and a future local start, and confirm the
saved title, status, and start time appear once without a page reload. Record the start command,
browser URL, observed filter result, created title and start time, and any unverified or failed
steps. Record actual command results and report any tooling blocker.

## References

- [TASK-1 requirements](requirements.md)
- [Onboarding task](../../frontend-accelerator-onboarding/TASK.md)
- [Pass criteria](../../frontend-accelerator-onboarding/PASS_CRITERIA.md)
- [Onboarding workflow and evidence](../../frontend-accelerator-onboarding/README.md)
- [Application scripts](../../package.json), [Vitest configuration](../../vite.config.ts), and
  [starter test](../../src/App.test.tsx)
