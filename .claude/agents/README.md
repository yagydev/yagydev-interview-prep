# Agent team for the Interview Prep site

Two groups of specialists, one coordinator (the main Claude session or the `/content-team` command).

| Group | Agent | Job | Writes to the repo? |
| --- | --- | --- | --- |
| Content | `content-researcher` | Finds what the site already covers, where the gaps are and what a new page must include. Collects sources and facts to check. | No |
| Content | `content-architect` | Decides structure: where the content lives, outline, navigation, links to existing pages, how it fits the learning paths. | No |
| Content | `idea-presenter` | Turns the brief and outline into clear pages: plain explanation, table, diagram, worked example, interview questions. | Yes, content files only |
| Quality | `ux-reviewer` | Opens the page in a browser at desktop and 375 px and reviews scannability, navigation, accessibility and mobile use. | No |
| Quality | `code-standards-reviewer` | Reviews the diff against the repo's code rules, React and accessibility practice, performance budget, security and tests. | No |

Reviewers never edit. They report findings with evidence, and the coordinator (or `idea-presenter` for content, the main session for code) fixes them.

## Hand-off files

Agents pass work through files in `.agent-work/<topic>/` (ignored by git), so each agent starts with only what it needs:

1. `01-research.md` from `content-researcher`
2. `02-structure.md` from `content-architect`
3. the content itself, written by `idea-presenter` into the repo
4. `04-ux-review.md` from `ux-reviewer`
5. `05-code-review.md` from `code-standards-reviewer`

## Flow

```
research -> structure -> write -> ( UX review || code review ) -> fix -> npm run ci -> report
```

The two reviews are independent and can run at the same time. The coordinator reads both, fixes the real findings, re-runs the relevant checks, and reports what was fixed, what was not, and why.

## Rules for the team

- Shared rules are in the root `CLAUDE.md`. Read it first.
- Report evidence, not opinion: a file and line, a URL and viewport, a measured number.
- Say what you did not check.
- Reviewers rank findings: **blocker** (breaks users or rules), **should fix**, **nit**. Do not pad the list.
- No agent pushes, merges or opens a PR. The user decides.
