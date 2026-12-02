# Architecture Academy — Build Brief for Claude Code

## Purpose of the website
A learning website for people who want to become **technical architects**, and for existing architects who want to refresh their knowledge.

**End goal:** after studying the site, a learner can (1) choose the right architecture for a given business, and (2) explain that choice to a client in simple, non-technical language.

## Content in this pack
```
content/
  01-introduction.md          → "What is Architecture?" page
  02-roadmap.md               → Learning roadmap page (start → finish)
  03-decision-guide.md        → "Choosing the right architecture" page
  architectures/*.md          → One page per architecture type (22 pages)
```
Every architecture file starts with YAML frontmatter:
`title, slug, order, level, level_name, category, one_liner, analogy`.
Use these fields to build cards, navigation, filters and "Previous / Next" links (ordered by `order`).

## Site map
1. **Home** — hero section, the end goal, 3 big buttons: "Start learning", "View roadmap", "Help me choose".
2. **Introduction** — `01-introduction.md`.
3. **Roadmap** — `02-roadmap.md`. Make each level and each architecture in the roadmap **clickable**, linking to its page.
4. **Architecture Types** — a grid of cards (one per architecture), grouped or filterable by level. Each card shows title, `one_liner` and `analogy`. Clicking a card opens the detail page.
5. **Architecture detail page** — renders the Markdown file. Every page follows the same section order:
   1. What it means (in plain words)
   2. Architecture diagram + explanation
   3. Layer-by-layer diagram + explanation
   4. Real-world example (in plain words)
   5. Purpose & use cases (good fit / not a good fit)
   6. How to explain it to a client
   Show a sticky "On this page" table of contents and Previous/Next buttons along the roadmap order.
6. **Decision Guide** — `03-decision-guide.md`. Optional enhancement: turn the "questions to ask" section into an interactive questionnaire that suggests architectures.

## Technical guidance
- Static site: Astro, Next.js (static export) or Vite + a Markdown loader — any is fine.
- **Render Mermaid code blocks** (```mermaid) as diagrams using mermaid.js. Support light and dark mode.
- Make diagrams responsive (horizontal scroll on small screens) and allow click-to-zoom.
- Style the "Good fit" / "Not a good fit" lists as green / red callouts, and the "How to explain it to a client" section as a highlighted quote card.
- Add site-wide search over titles, one-liners and headings.
- Tone: friendly, plain language; technical terms always explained the first time they appear.

## Suggested first prompt for Claude Code
> Read README-FOR-CLAUDE-CODE.md and everything in /content. Build the Architecture Academy website described in the brief. Render all Mermaid diagrams, build the architecture card grid from the frontmatter, make the roadmap clickable, and keep the section order on every architecture page.
