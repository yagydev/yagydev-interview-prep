# Interview Prep · AI Architect & Solution Architect

A React web app for interview preparation, served at **prep.yagydev.com**.

- **The Complete Poster Book**: 42 chapters, each with in one line, concepts in depth, real example, architect's view, watch out and interview answers.
- **The posters**: all 42 one-page cheat sheet posters in a gallery, and each one shown at the top of its book chapter.
- **Story and real-world scenario** on every chapter (`src/data/usecases.json`), so each topic is understood in plain words before the detail.
- **Frontend and AI masterclass** at `/masterclass/frontend` (`src/data/masterclass/*.json`, beside the MCP Masterclass): 24 frontend and AI architecture topics (F01 to F24), each in English and Hinglish with diagrams, an AI solution architect view, a real scenario, interview questions and a checklist, linked to the official docs.
- **Interview kit** (`src/data/kit/*.md`): the FDE interview loop and answer frameworks, project stories, four hands-on builds, case studies and role plays (BFSI and retail), question banks, the LLM and Transformer question banks (1000 questions; the 140 must-read ones are an interactive page with what and why, a real example, the architect's view and a diagram for each), core .NET, Azure, Kafka, SQL and system design Q&A sets, behavioural answers, an 11-day plan, and the **AI Architect complete preparation guide** covering LLMs, RAG, agents, multimodal AI, security, evaluation, production operations, cloud, and architecture interviews. Add a page by adding a markdown file with `title`, `group` and `summary` front matter.
- **System design patterns**: 47 patterns in 9 parts, each with what it is, simple words, an analogy, a KisaanMela story, a flowchart, problem / how / when / trade-offs / example, links to connected patterns, and the technical terms explained.
- **Story trail**: all 47 patterns as one connected journey.
- **The KisaanMela story**: every interview topic told as one product growing from one server to a national AI platform.
- **Glossary**: 182 terms in plain words, linked to where they are used.
- **Search** across everything.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build in dist/
```

## Production notes

```bash
npm test           # node:test suites in tests/ (content checks and the slider-expression evaluator)
npm run ci         # what GitHub Actions runs: tests + production build + bundle budget
```

- **Ask AI backend:** set `VITE_API_BASE_URL` at build time (see `.env.example`). Production builds without it show Ask AI as not connected and never call `localhost`.
- **Security headers** (CSP, `X-Frame-Options`, `nosniff`, referrer and permissions policy) are set in `vercel.json`. The CSP allows only this site's scripts plus the Google Fonts stylesheet and font files. If you add a third-party script, image host or API, extend it there.
- **No `eval`:** the pattern slider labs use `src/safeExpr.js`, a small arithmetic parser, instead of `new Function`.
- **Known audit finding:** `npm audit` reports `react-router` advisories that are fixed only in v7 (they concern server rendering, `redirect()` and user-controlled link targets, none of which this client-only app uses). Plan the v7 upgrade separately and run `npm run ci` plus a route sweep.
- User progress, notes and saved items live in the browser only (`localStorage`); there is no server-side data in this repo.

## Project layout

```
src/
  App.jsx            routes + top bar + search box
  Markdown.jsx       renders book and story chapters (GitHub-flavoured markdown)
  data.js            loads content, builds the search index
  data/              content as JSON (book, story, patterns, glossary, trail)
  pages/             Home, Book, Posters, Story, Patterns (+ trail), Glossary, Search
  styles.css         black + yellow theme
public/img/          48 pattern flowcharts (WebP)
public/posters/      42 posters (01.webp … 42.webp, 1800px wide) + thumb/ (480px)
vercel.json          SPA routing for Vercel
```

To edit content, change the JSON files in `src/data/` (book and story chapters are markdown strings inside them).

## Deploy to Vercel at prep.yagydev.com

1. Push this repo to GitHub (e.g. `yagydev/interview-prep`).
2. In Vercel: **Add New → Project → Import** the repo. Framework preset: **Vite** (build `npm run build`, output `dist`). Deploy.
3. In the project: **Settings → Domains → Add** `prep.yagydev.com`.
4. At your DNS provider for yagydev.com, add the record Vercel shows, normally:

   | Type | Name | Value |
   | --- | --- | --- |
   | CNAME | prep | cname.vercel-dns.com |

5. Wait for Vercel to show the domain as valid (HTTPS is issued automatically). Every push to `main` then redeploys.

## Bundle budget

`npm run build:check` builds and then fails if the entry bundle passes 90 KB gzipped or any page chunk passes 1.6 MB. Run `npm run check:size` after a build to re-check.
