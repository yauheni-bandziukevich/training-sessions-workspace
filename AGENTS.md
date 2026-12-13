# Project skill commands

In the primary session, explicitly invoking a project skill delegates the task to the same-named subagent profile in `.codex/agents/` when one exists. The user can type `$<skill-name>` or select the skill from `/skills`.

For example, `$requirements-analyst Clarify the requirements for password recovery` sends `Clarify the requirements for password recovery` to the `requirements-analyst` subagent.

1. Use the task text accompanying the skill invocation as the subagent's prompt. Preserve the user's wording and any attached context. If the task is missing, ask the user what to pass to the subagent.
2. Launch exactly one subagent with the matching project profile. The subagent runs the skill specified in its profile. The primary session handles delegation and reporting only.
3. Wait for the subagent to finish, return its result, and end the invocation. Leave any recommended next step for the user to invoke separately.

A subagent applies its own profile's skill directly. A skill without a matching project profile follows normal skill behavior.
