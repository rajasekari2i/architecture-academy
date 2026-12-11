# Update: 5 new architectures and Level 7 (28 lessons)

Use this only if you already started building the website in Claude Code.
If you have not started yet, ignore this file and follow PROMPTS.md from Phase 0 — the new pack already includes everything.

This update also covers the Tomato lesson, so it works whether or not you already added Tomato.

## What is new

| # | Lesson | Level | Slug |
|---|---|---|---|
| 8 | Tomato Architecture | 2 | `tomato` |
| 9 | Functional Core, Imperative Shell | 2 | `functional-core-imperative-shell` |
| 16 | Self-Contained Systems | 4 | `self-contained-systems` |
| 25 | Cell-Based Architecture | 6 | `cell-based` |
| 27 | RAG | 7 (new) | `rag` |
| 28 | Agentic AI | 7 (new) | `agentic-ai` |

All other lessons kept their slugs, but their file numbers and `order` values changed.

## Before you start (do this yourself)

1. In Claude Code, ask: `Commit all current work to Git with the message "Before 28-lesson update"`.
2. Unzip the new architecture-academy.zip somewhere else, then copy into your project folder, replacing the old ones:
   - the whole `content` folder (delete the old `content/architectures` folder first, because files were renumbered)
   - the whole `design-reference` folder
   - `CLAUDE.md`, `PROMPTS.md`, `README-FOR-CLAUDE-CODE.md`, and this file
3. Start Claude Code in the project folder and switch to Plan Mode (Shift + Tab until you see "plan mode").

## Prompt 1 — Audit and plan (paste in Plan Mode)

```
The site's content grew from 22 (or 23) lessons in 6 levels to 28 lessons in 7 levels. Read UPDATE-NEW-ARCHITECTURES.md, CLAUDE.md, all of content/ and all of design-reference/, then compare them with what is currently built.

What changed in the source files:
- content/architectures: 28 files. New lessons: tomato (order 8, level 2), functional-core-imperative-shell (order 9, level 2), self-contained-systems (order 16, level 4), cell-based (order 25, level 6), rag (order 27, level 7), agentic-ai (order 28, level 7). All other lessons kept their slug but got a new file number and order value.
- New Level 7, "AI-era architectures" (short label "AI era"), with RAG and Agentic AI.
- 01-introduction.md: now "four groups of architecture styles" (new group: How AI fits into a system); the roadmap runs to Level 7.
- 02-roadmap.md: new lessons in Levels 2, 4 and 6; a new Level 7 section; the Mermaid diagram, "why" texts and "ready to move on" checkpoints changed for Levels 2, 4, 6 and 7.
- 03-decision-guide.md: two new business questions (outages that hit every user; AI features); new flowchart branches (Self-Contained Systems, Tomato + Functional Core) and special needs (Cell-Based, RAG, Agentic AI); seven new table rows; a new classic mistake about using an AI agent where a fixed workflow would do.
- design-reference:
  - Home: 28 lessons, 7 levels ("foundations to AI"), 58 diagrams, 28 client explanations; "Four families of styles" with a new "How AI fits in" box; the ribbon includes all new names; the roadmap preview has 7 steps, with step 07 "AI era" marked NEW.
  - Roadmap: new chips marked NEW; a Level 7 block; 28 progress segments; lesson counts 4, 6, 3, 6, 4, 3, 2.
  - Catalogue: 28 cards; a new "L7 AI era" filter.
  - Lesson template: "Lesson 5 of 28".
  - Decision guide wizard: now 7 questions. The two new questions are "Can the business afford an outage that hits every user?" (adds "Cell-Based isolation") and "Does the product need AI features?" (No AI / Answer questions → "RAG over company documents" / Carry out tasks → "Agentic AI with human approval"). The medium-team recommendation is "Modular Monolith or Self-Contained Systems". Complex rules now recommend "... + Functional Core, with DDD".

Do not write code yet. Search the whole codebase and give me a checklist of every place that must change, with file paths. Include at least:
1. Every hard-coded count: 22, 23, "6 levels", "46" or "48" diagrams, "Lesson X of N", "Showing N of N", progress bars, "five questions".
2. Every hard-coded list of lessons or levels: home ribbon, roadmap preview, roadmap page, catalogue data, level filter, search index, navigation, sitemap, level colours or icons.
3. Level handling: anything that assumes levels go from 1 to 6 (loops, arrays, colour maps, validation) must support level 7.
4. Saved progress and quiz answers: they must be keyed by slug, not by order number or array position. If they are not, plan a one-time migration so learners keep the lessons they completed.
5. Previous/next links (Clean → Tomato → Functional Core → Vertical Slice; Microservices → Self-Contained Systems → Micro-frontends; Space-Based → Cell-Based → Peer-to-Peer → RAG → Agentic AI).
6. Knowledge-check quiz data: each new lesson needs a question.
7. The decision-guide wizard (questions, state, step count, recommendation logic) and the business table.
8. Anything duplicated by hand that should come from the content collection. Propose making counts, lists and levels data-driven, so the next new lesson needs only a new Markdown file.
Then give me a step-by-step plan.
```

## Prompt 2 — Implement (after you approve the plan)

```
Implement the approved plan. Rules:
- Take all text from the content files; don't rewrite lesson content.
- Derive lesson counts, level counts, lesson lists and levels from the content collection instead of hard-coding them. Define level names (including 7 "AI-era architectures", short label "AI era") in one place.
- Key saved progress and quiz state by slug. If saved progress used order numbers, add a one-time migration.
- Write one knowledge-check question with three options for each new lesson (Tomato, Functional Core, Self-Contained Systems, Cell-Based, RAG, Agentic AI), in the same style as the others. Show them to me before saving.
- Mark the new lessons and Level 7 with the small amber "NEW" label from design-reference/Roadmap.dc.html.
- Update the decision-guide wizard to the 7 questions and recommendation logic in design-reference/DecisionGuide.dc.html.
- Run npm run build and fix every error. Commit with the message "Add 5 new architectures and Level 7".
```

## Prompt 3 — Verify (paste after it finishes)

```
Check the update end to end and report each item as pass or fail, fixing any failures:
1. Each new lesson page (/architectures/tomato, functional-core-imperative-shell, self-contained-systems, cell-based, rag, agentic-ai) renders all six sections, both Mermaid diagrams, the quiz and the client quote.
2. Previous/next links follow the new order, from Clean through to Agentic AI as the last lesson.
3. The catalogue shows 28 cards. The level filters show 4, 6, 3, 6, 4, 3 and 2 cards. Searching "AI", "outage", "pure" and "tomato" finds the right lessons.
4. The roadmap shows 7 levels with the right lessons and NEW labels, and the progress bar has 28 segments.
5. The home page says 28 lessons, 7 levels and 58 diagrams; the ribbon, "Four families" box and 7-step roadmap preview include the new lessons.
6. Decision guide: the flowchart renders with the new branches; the table has the new rows; the wizard has 7 questions; "No — it must never hit everyone" adds Cell-Based; "Answer questions" adds RAG; "Carry out tasks" adds Agentic AI; a medium team gives "Modular Monolith or Self-Contained Systems".
7. No old lesson count (22 or 23) or "6 levels" remains anywhere in the code or the built output.
8. Progress I marked before the update is still on the right lessons.
9. Everything works at 360px and 1440px wide, including the 7-step roadmap preview (it may scroll sideways on mobile).
```
