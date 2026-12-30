# Interview Prep: rules for every agent and session

This is a public study site for AI Solution Architect interviews (React 18, Vite 5, react-router 7). Vercel deploys `main` automatically. Content lives in `src/data/` (markdown, JSON, JS) and pages in `src/pages/`.

## Content rules
- Write in your own words. Do not copy from books, courses, vendor docs or the user's private study documents.
- Anonymise people, clients, employers and interviewers. Use invented, illustrative examples and numbers, and say they are illustrative.
- No personal names, private project names, local paths or private links. Tests block `Yagydev`, `Singh`, `KisaanMela`, `chatgpt.com`, `/Users/` and Devanagari in new content.
- English. Hinglish only in Roman script.
- Be honest about limits: state what a page does not cover, and mark service names or regulation details that should be checked against current sources.

## Code rules
- `npm run ci` must pass: node tests, build, bundle budget (entry chunk at most 90 KB gzip, any other app chunk at most 1600 KB raw).
- New pages are lazy-loaded routes. Register each page in `src/App.jsx`, the Problem sidebar (`src/pages/Problem.jsx`) or `MENU` in `src/TopNav.jsx`, and the search index in `src/dataSearch.js`. Menu entries use the `['/path', 'Title', 'Description']` form because `scripts/page-meta.mjs` reads them.
- No `eval` or `new Function`. Keep the CSP in `vercel.json` valid.
- Check every UI change in a browser at desktop width and at 375 px. No horizontal scroll, tap targets at least 40 px.
- Add or update a test in `tests/` for data and logic changes.

## Git rules
- Work on a feature branch or a git worktree. Never push, merge, force-push, stash or reset unless the user asks.
- Commit only the files you changed. End commits with the attribution line the session gives.
- Do not commit `interview-prep-review.html` or anything in `.agent-work/`.

## The agent team
See `.claude/agents/README.md`. Run the whole flow with `/content-team <topic>`.
