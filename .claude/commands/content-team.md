---
description: Run the content and quality agent team on a topic, from research to reviewed, tested draft. Usage /content-team <topic or page>
argument-hint: <topic or page to create or improve>
---

Run the agent team described in `.claude/agents/README.md` for this topic: **$ARGUMENTS**

Work in a git worktree on a new feature branch cut from `origin/main`. Create `.agent-work/<topic-slug>/` for hand-off files. Never push, merge or open a PR unless the user asks.

Steps. Delegate each to its subagent with a prompt that names the topic, the hand-off folder and the earlier files to read. Give each agent only what it needs.

1. **Research.** Use `content-researcher`. Read `01-research.md`. If the topic is already well covered, stop and tell the user instead of adding a duplicate.
2. **Structure.** Use `content-architect`. Read `02-structure.md`. If it lists open questions that change the work, ask the user before continuing.
3. **Write.** Use `idea-presenter` to write the content and wiring.
4. **Review in parallel.** Start `ux-reviewer` and `code-standards-reviewer` at the same time on the result.
5. **Fix.** Read both reviews. Fix every blocker and the should-fix items that are real. Verify each finding yourself before acting on it, and push back on any that is wrong. For content problems, send the finding back to `idea-presenter`.
6. **Verify.** Run `npm run ci`. Re-check in a browser the pages a fix touched.
7. **Report.** Give the user: what changed (files, routes), what each agent found, what you fixed, what you rejected and why, what was not checked, and the branch name. Ask whether to commit, push and open a PR.

Keep the summary honest: if a review could not run or a check was skipped, say so.
