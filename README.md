<div align="center">

![Architecture Academy](public/og-image.png)

**A static course on the 28 major software architecture styles — written so a learner can pick the right one for a business, then explain that choice to a client who is not technical.**

</div>

---

## What this is

Twenty-two lessons, ordered into six levels that build on each other. Each lesson
follows the same seven sections, so once you have read one you know how to read
the other twenty-one:

| | Section | What it does |
|---|---|---|
| 01 | What it means | The idea in plain words first, jargon second. Names the thing, then the problem it removes. |
| 02 | Architecture diagram | **Structural** — boxes are parts of the system, arrows are dependencies. Not a step-by-step flow. |
| 03 | Layer by layer | Each part in order: what lives there, and what must not. |
| 04 | Real-world example | One named business, followed end to end. |
| 05 | Purpose & use cases | Good fit, not a good fit, and the signs a system is straining against the style. |
| 06 | Design principles | Each one opens with the business scenario — the cost of ignoring it, in money or delivery terms. |
| 07 | How to explain it to a client | A named scenario, the pitch, then objection handling. |

Between sections 05 and 06 sits a knowledge check. The site also carries an
introduction, a clickable roadmap, and a five-step decision wizard that
recommends a style from five answers.

## The syllabus

| Level | Theme | Lessons |
|---|---|---|
| **1** | Foundations | Monolithic · Client-Server · Layered (N-Tier) · MVC, MVP and MVVM |
| **2** | Protecting the business core | Hexagonal (Ports and Adapters) · Onion · Clean · Tomato · Functional Core / Imperative Shell · Vertical Slice |
| **3** | Thinking in business domains | Domain-Driven Design · Modular Monolith · Microkernel (Plugin) |
| **4** | Distributed systems | SOA · Microservices · Self-Contained Systems · Micro-frontends · Serverless · Broker |
| **5** | Events and data flow | Event-Driven · CQRS · Event Sourcing · Pipe and Filter |
| **6** | Specialised and extreme scale | Space-Based · Cell-Based · Peer-to-Peer (P2P) |
| **7** | AI-era architectures | RAG · Agentic AI |

## Running it

Node 22.23.4 or newer (Astro 7's floor) and npm 9.6.5+.

Diagrams come from the committed `diagrams/` cache, so an ordinary build needs
no browser. You only need Chromium (`npx playwright install chromium`) if you
edit a diagram and have to re-render it.


```bash
npm install
npm run dev     # http://localhost:4321
```

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Static build to `dist/` |
| `npm run build:clean` | Build from scratch — **use this after touching `src/plugins/`** |
| `npm run preview` | Serve the built `dist/` |
| `npm run check` | `astro check` — types and template diagnostics |
| `npm run clean` | Drop `dist/`, `.astro/` and the rendered-markdown cache |
| `npm run diagrams` | Re-render every Mermaid diagram into `diagrams/` — **needs Chromium**, and the result must be committed |

> **The markdown cache bites.** Rendered markdown is cached in
> `node_modules/.astro/data-store.json`. After changing anything in
> `src/plugins/`, `src/lib/mermaid-theme.ts` or the markdown config, run
> `npm run clean` first — otherwise the cached HTML is reused and your change
> appears to do nothing. This affects `astro dev` too, so restart it afterwards.
> A cold build takes about 4s. `npm run diagrams` takes ~30s, because that is
> the one command that renders all 62 Mermaid diagrams in headless Chromium.

## How it is put together

**`content/` is the source of truth and is never edited by site code.** The two
collections in `src/content.config.ts` read it in place through glob loaders.
Editing a `.md` file updates the site; nothing is copied into `src/`. The same
goes for `design-reference/` — reference only.

**The lesson layout is derived, not hand-written.** All 28 lessons share an
identical H2 order, and five rehype plugins turn that into the approved design
at build time, so no lesson prose is ever duplicated into a component:

```
src/plugins/
  rehype-lesson-sections.ts   wraps each H2 run in a numbered <section id>
  rehype-diagram-frames.ts    frames every SVG, absorbs its **Explanation:**
  rehype-fit-callouts.ts      good fit / not a good fit → blue and amber
  rehype-inline-svg.ts        hand-authored <svg> → real hast nodes
  rehype-table-scroll.ts      wide tables get their own scroll container
```

Everything else falls out of frontmatter: the cards, the roadmap chips, the
level filter, prev/next, the search index, even the diagram count on the home
page.

```
content/            25 markdown files — the course itself
design-reference/   the approved page designs (reference only)
src/
  components/       nav · lesson · ui · decision
  layouts/          BaseLayout, LessonLayout
  lib/              collection access, TOC, search index, wizard rules
  plugins/          the five rehype plugins above
  pages/            7 pages + search.json.ts; [slug].astro emits all 28 lessons
  styles/           tokens.css is the whole palette
public/             fonts, icons, the social card
```

## Adding an architecture

1. Add `content/architectures/NN-slug.md` with all eight frontmatter fields
   (`title, slug, order, level, level_name, category, one_liner, analogy`).
   The zod schema is strict — a missing or out-of-range field fails the build
   with a clear message rather than rendering a broken card.
2. Keep the seven H2s in template order. Extra H2s are fine; section numbering
   and ids are computed, not hardcoded.
3. Add a matching entry to `src/data/quizzes.ts`, keyed by the same `slug`.
4. Run `npm run diagrams`, then `npm run build:clean`.

There is nothing else to update — every count on the site is derived from the
collection, so inserting a lesson mid-course needs no code change. If you do
insert one, renumber the files after it and bump their `order`, but never
change a slug: saved progress is a set of slugs. Depth matters more than the checklist, though —
`CLAUDE.md` documents the per-section standard the existing 28 are written to,
and a thinner lesson will read as a stub beside its neighbours.

## Decisions worth knowing before you change something

- **Dark only.** The approved design has no light mode, so there is one palette
  and no toggle. Every token lives in `src/styles/tokens.css`.
- **"Good fit" is blue, "not a good fit" is amber** — not green and red. This is
  set in `design-reference/README.md` and deliberately overrides the build brief.
- **Diagrams are pre-rendered to inline SVG and committed** to `diagrams/`, so
  pages ship no diagram JavaScript, every diagram is readable by search engines
  and by readers without JS, and no build server needs a browser. Total JS
  shipped: about 4.7 KB. Edit a diagram and you must run `npm run diagrams` and
  commit the result — the build fails loudly rather than shipping a stale one.
- **All 62 diagrams are Mermaid.** (Five were hand-authored SVG before the 28-lesson pack.)
  Mermaid lays nodes out rather than letting you place them, so it cannot draw
  concentric rings, one box overlapping another, or a layout that routes a path
  around the outside of the diagram.
- **Never define a global `.label` rule** — Mermaid uses that class inside its
  own rendered SVG. The site's eyebrow utility is `.eyebrow` for this reason.

`CLAUDE.md` carries the full set, including the markdown traps that have caused
real bugs here.

## Verifying a change

```bash
npm run build:clean && npm run check     # expect 0 errors, 0 warnings, 0 hints
```

Then against `npm run preview`: 62 diagrams render and are framed with 0 raw
mermaid blocks, all 28 lessons emit their sections in template order, prev/next
walks 1 → 28 and ends at the decision guide, every internal link and anchor
resolves, axe-core reports 0 WCAG 2.1 AA violations on every page type, and no
page scrolls sideways at 390 / 820 / 1440 px.

## Deploying

The site is fully static — build it and serve `dist/`.

Deployed on Vercel from `main`, with `site` set in `astro.config.mjs` to the
production domain — change it if a custom domain is attached. Vercel runs a
plain `npm run build`, which needs no browser because the diagrams are already
rendered and committed.

Still missing: a sitemap and a `robots.txt`.

## Credits

Content written against primary sources — the GeeksforGeeks system-design
articles, microservices.io, AlgoMaster, and *Clean Architecture* (Robert C.
Martin). Type is Geist, Geist Mono and Instrument Serif.
