# Prompts to paste into Claude Code, in order

Already built part of the site before the 28-lesson update? Use UPDATE-NEW-ARCHITECTURES.md instead of starting again.

Paste one prompt, review the result in the browser, then move to the next.
Start each phase in Plan Mode (press Shift+Tab until you see "plan mode"), approve the plan, then let it build.

## Phase 0 — Understand the project (Plan Mode)
Read CLAUDE.md, README-FOR-CLAUDE-CODE.md, everything in content/ and design-reference/. Then give me: (1) a short summary of what you understood, (2) the folder structure you propose for the Astro project, (3) the list of phases you will follow. Do not write code yet.

## Phase 1 — Project setup
Set up the Astro + Tailwind + TypeScript project in this folder without deleting content/ or design-reference/. Add the fonts and colour tokens from design-reference/README.md, and a content collection that reads content/architectures/*.md with its frontmatter. Create a placeholder home page. Run npm run build and tell me how to preview it.

## Phase 2 — Shared layout
Build the Navbar (sticky glass style, ⌘K search pill, Start learning button) and Footer exactly like design-reference/Main.dc.html, plus a base layout used by every page. Make the navbar work on mobile with a menu button.

## Phase 3 — Home page
Build the home page to match design-reference/Main.dc.html: hero with the animated hexagonal diagram, stats strip, scrolling architecture names, bento "What is software architecture?" section using content/01-introduction.md, roadmap preview, six lesson steps, and end-goal section.

## Phase 4 — Roadmap page
Build /roadmap from content/02-roadmap.md, styled like design-reference/Roadmap.dc.html. Every architecture chip must link to its lesson page.

## Phase 5 — Architecture catalogue
Build /architectures like design-reference/Architectures.dc.html, generating the cards from the content collection frontmatter. Add the level filter and live search.

## Phase 6 — Lesson pages
Create one LessonLayout and generate /architectures/[slug] for all 28 lessons, styled like design-reference/Hexagonal.dc.html: hero, "On this page" sidebar, numbered sections, Mermaid diagrams in styled panels, Good fit / Not a good fit callouts, client-pitch quote, previous/next lesson by the order field.

## Phase 7 — Lesson interactions
Add "Mark lesson complete" with progress saved in localStorage and shown on the roadmap. Add a knowledge-check quiz to each lesson: write one question with three options per lesson into its frontmatter, show me all 28 questions for review before wiring them in.

## Phase 8 — Decision guide
Build /decision-guide from content/03-decision-guide.md as the five-step wizard with the live recommendation panel shown in design-reference/DecisionGuide.dc.html.

## Phase 9 — Quality check
Check every page at 360px, 768px and 1440px wide, test keyboard navigation and reduced motion, fix contrast issues, and run a Lighthouse audit. List what you fixed.

## Phase 10 — Deploy
Help me push this project to a new GitHub repository and deploy it on Vercel (or Netlify). Explain each step.

## Useful prompts any time
- "Something looks wrong on [page]: [describe it]. Find the cause and fix it."
- "Explain what you just changed in simple words."
- "Undo your last change." (or use Esc twice to rewind)
- "Compare [page] with design-reference/[file] and list the differences."
