# Architecture Academy

A static Astro site teaching the 28 major software architecture styles, built
from the brief in `README-FOR-CLAUDE-CODE.md` and the approved page designs in
`design-reference/`.

```bash
npm run dev          # local dev server
npm run build        # static build to dist/
npm run build:clean  # build from scratch — see "Caching" below
npm run preview      # serve dist/
npx astro check      # types; currently 0 errors / 0 warnings / 0 hints
```

## The rules that matter

**`content/` is the source of truth and is never edited by site code.**
The two collections in `src/content.config.ts` read `content/` in place via
glob loaders. Editing a `.md` file updates the site; nothing is copied into
`src/`. The same applies to `design-reference/` — reference only.

**The lesson structure is derived, not hand-written.** Lessons share an
identical H2 order (`What it means` → `Architecture diagram` → `Layer-by-layer`
→ `Real-world example` → `Purpose & use cases` → `How to explain it to a
client`). Four rehype plugins in `src/plugins/` turn that into the approved
design at build time. Never duplicate lesson prose into a component.

Nothing enforces that order, or that every section is present — numbering and
ids are computed from whatever H2s a file actually has. All 28 carry those six.
All 28 now carry *Design principles*, so the common shape is **seven** H2s.
Two carry an extra comparison section: `14-soa.md` (*SOA vs Microservices*) and
`28-agentic-ai.md` (*Agent topologies*) number through to 07, and
`06-onion.md` carries **two** — *Design principles* and *Hexagonal vs Onion vs
Clean* — numbering through to 08.

**`Design principles` is emitted by all 28 lessons.** Twenty-three came back
with the restore; the five written after the cut (functional-core, scs,
cell-based, rag, agentic-ai) had theirs written to match. The shape is fixed
and worth copying for any new lesson: a `**The business scenario.**` paragraph
naming a specific company with real numbers and a specific pain, then **9
bullets**, each a bold imperative followed by the reason and a consequence tied
back to that scenario. Existing sections run 2.2-3.3KB, median 2,687 bytes and
9 bullets. The scenario must differ from the one in *How to explain it to a
client* on the same page — they sit two sections apart and repetition shows. The
`principles` id lives in both CANONICAL tables, so the section gets its id and
rail label for free.

**History worth knowing.** Commit `9f3364a` added five architectures and Level
7, and in the same pass rewrote all 23 existing lessons down to roughly a
quarter of their length, dropping `Design principles` from every one. That cut
was never deployed: **production went on serving the pre-cut build**, which is
how it surfaced — the live pages were visibly richer than the repo. All 23 have
since been restored from `91616f6`, merged with the diagram work done after the
cut (width fixes, `###` panel splits, redrawn SVGs) rather than blind-reverted. Canonical section ids live in **two** places that must agree:
`CANONICAL` in `src/lib/toc.ts` (rail label) and in
`src/plugins/rehype-lesson-sections.ts` (the `id` and anchor). Add a heading to
one without the other and it silently falls back to a slugified id.

**"Good fit" is blue, "Not a good fit" is amber.** `design-reference/README.md`
explicitly overrides the green/red pairing in `README-FOR-CLAUDE-CODE.md`. Do
not "fix" it back.

**The site is dark-only.** One palette, no toggle — the approved design has no
light mode. This was decided with the user and overrides the brief's
light+dark line. All tokens live in `src/styles/tokens.css`.

**Deployed on Vercel**, from `main`. `site` is set to
`https://architecture-academy.vercel.app`, which is what makes `og:image`
absolute; change it if a custom domain is attached. There is no `base` — the
site is served from a root domain and every link is root-relative. Vercel runs
a plain `npm run build`, which needs no browser (see **Diagrams**). There is
still no sitemap or `robots.txt`.

## Adding an architecture

1. Add `content/architectures/NN-slug.md` with all 8 frontmatter fields
   (`title, slug, order, level, level_name, category, one_liner, analogy`).
   The zod schema is strict — a missing or out-of-range field fails the build
   with a clear message rather than rendering a broken card.
2. Keep the six H2s in template order. Extra H2s are fine: section numbering
   and ids are computed, not hardcoded (`14-soa.md` carries a seventh
   comparison section, `## SOA vs Microservices`, and numbers through to 07).
3. Add a matching entry to `src/data/quizzes.ts`, keyed by the same `slug`.
   This is the one hand-maintained list. `quizFor()` returns `null` on a miss
   and the lesson renders with no knowledge check and no rail item — it fails
   soft, so nothing warns you.
4. If the lesson is inserted rather than appended, renumber the files after it
   and bump their `order` by one. **Slugs must not change** — saved progress
   (`aa:completed:v1`) is a set of slug strings, so renumbering is invisible to
   learners, but a renamed slug silently loses their tick.
5. If the lesson opens a **new level**, add one row to `LEVELS` in
   `src/lib/architectures.ts` — the short filter-chip label, plus `isNew: true`
   if it should carry the amber "NEW LEVEL" treatment. That is the single level
   table; the long name stays in frontmatter. Omit the row and the level still
   renders, falling back to `level_name`.
6. To flag a lesson as new, add its slug to `NEW_SLUGS` in the same file.
7. Run `npm run diagrams` (it renders the new fences into `diagrams/`), then
   `npm run build:clean`. Cards, roadmap chips, prev/next, the ⌘K index, the
   level filter and **every count on the site** derive from the collection —
   nothing else to update.

> `npm run diagrams` and `npm run build:clean` both call `npm run clean`, which
> deletes the markdown cache out from under a running dev server and leaves it
> serving stale pages. Restart `astro dev` afterwards.

**No count is hardcoded anywhere.** There used to be a `TOTAL_LESSONS = 22`
constant — in *two* files, `lib/architectures.ts` and `lib/progress.ts` — plus
`repeat(22, 1fr)` in the roadmap tick grid and `order: …max(22)` in the zod
schema, which is what actually blocked the 23rd lesson from building. All four
are gone. Lesson pages take a `total` prop (`all.length`); `ProgressController`
cannot read the collection because it runs on the client, so the page hands the
number down through `[data-progress-total]`; the tick grid gets `--ticks` /
`--ticks-sm` inline. `getTotalLessons()` exists for pages that have no `all`.

## What a lesson has to contain

Most lessons come from the content pack and share one shape and one rough
size — but that describes only the five lessons written after the cut. **The
23 restored lessons run 14-27KB and carry seven or eight H2s**, including
`Design principles`. A new lesson should match the restored majority, not the
band below. Check which
neighbourhood a lesson is in before matching its depth; the band below
describes the pack, not those five, with the five newest (Functional Core,
Self-Contained Systems, Cell-Based, RAG, Agentic AI) at the top of that range.
A new lesson should match, or it will read as an outlier in either direction.

| Section | Target | What it has to do |
|---|---|---|
| What it means | ~900 | Layman's explanation first, jargon second. Name the thing, then say what problem it removes. One everyday analogy. |
| Architecture diagram | ~700 | **Structural, not a flow.** Boxes are parts of the system and arrows are dependencies or calls between them — not "step 1 → step 2". Followed by an `**Explanation:**` bullet per box. |
| Layer-by-layer | ~700 | A second diagram and a walk through each part, saying what lives there and what must not. |
| Real-world example | ~500 | One concrete business, named, in plain words. |
| Purpose & use cases | ~600 | **Good fit** and **Not a good fit** bullet lists. |
| How to explain it to a client | ~350 | A single blockquote a consultant could read aloud. The plugin appends the "practise saying this" prompt. |

Do not restore the older, longer standard for one lesson in isolation. Depth was
raised across all of them once and then replaced wholesale; mixing the two makes
whichever lesson differs look wrong, in whichever direction.

Two rules the content pipeline enforces and one it cannot:

- The `**Explanation:**` paragraph after a diagram is absorbed into the diagram
  frame. It must be separated from the preceding `</svg>` or fence by a blank
  line, or it is swallowed (`rehype-inline-svg` throws on the SVG case).
- A heading's following paragraph must be separated by a **blank** line. A
  single newline silently merges it into the previous block — this produced a
  real bug where MVC's "Why this matters" ended up inside the MVVM explanation.
- Nothing checks that a diagram is structural rather than a flowchart. Read the
  rendered page.

## Brand mark

The logo is an **"A" knocked out of a flat-top hexagon** — hexagon for the
course's own ports-and-adapters motif, "A" for Architecture Academy. The
counter is a genuine hole (`fill-rule="evenodd"`, three subpaths: hexagon,
A-outline, A-counter), not a dark shape painted on top. That is deliberate: the
hole takes whatever is behind it, so the same path reads on the dark page, on a
light browser tab bar and on grey inactive chrome. Painting the "A" in `--bg`
instead would turn the favicon into a black box on a light tab strip — which is
exactly how the rejected "tile" variant failed.

The path is duplicated in **three** places that must stay identical:
`public/favicon.svg`, `SiteHeader.astro` and `SiteFooter.astro`. The two
components fill with `var(--accent)` so they track `tokens.css`; the favicon
hardcodes `#7C9CFF` because a standalone SVG has no stylesheet.

`public/` carries the generated set — `favicon.svg`, `favicon.ico` (16/32/48),
`apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png`, `og-image.png`
(1200x630) and `manifest.webmanifest`. The PNG icons use an **opaque dark tile
with the mark inset to 76%**, because iOS and Android maskable icons are
composited on their own background and crop to a safe zone; only the SVG
favicon is transparent and full-bleed.

Two things to know before redrawing it:

- **Test at 16px before anything else.** Four earlier candidates died there —
  nested hexagons and horizontally sliced hexagons both collapse into a blob
  once the gaps fall below about 1 real pixel, which is 2 units in the 32-unit
  viewBox.
- A *pointy-top* hexagon with an "A" in it reads as the Angular shield. The
  flat-top orientation is what removes the resemblance; keep it.

`og-image.png` is a static render, not a build step. It was composed in a
throwaway HTML file and screenshotted at 1200x630 with the real `Geist` and
`Instrument Serif` faces loaded from `dist/_astro/fonts/`. If the wording or
palette changes, re-render it — nothing regenerates it automatically; it last
said "22 architecture styles / 51 diagrams" for a while after neither was true;
it now reads 28 / 7 / 58 / 28.

Two things bite when re-rendering it. The throwaway page must be served over
HTTP from inside `dist/` (a `file://` page will not load the hashed woff2
files), and **`var(--font-sans)` does not work there** — the `@font-face` rules
live in `dist/_astro/BaseLayout.*.css` but the variables are defined inline in
`dist/index.html`, so linking the stylesheet alone leaves the variable
undefined and the whole page silently falls back to Times. Copy the resolved
family strings (`Geist-<hash>, …`) out of `dist/index.html` instead.
`BaseLayout` emits `og:image` as a root-relative path until `site` is set in
`astro.config.mjs`, at which point it becomes absolute on its own.

## Caching

Rendered markdown is cached in `node_modules/.astro/data-store.json`. **After
changing anything in `src/plugins/`, `src/lib/mermaid-theme.ts`, or the
markdown config, run `npm run clean` first** — otherwise the cached HTML is
reused and the change appears to do nothing. This bites `astro dev` as well as
`astro build`: restart the dev server after `npm run clean`, or it will keep
serving markdown rendered by the previous version of the plugins. A cold build
takes ~13-20s (Mermaid renders 59 diagrams in headless Chromium); a warm one
~1s, and a cold dev server needs ~15s before the first lesson page is ready.

## Diagrams

The site renders **77 diagrams** — 59 Mermaid plus 18 hand-authored SVG — two per
lesson, one on the roadmap and two on the decision guide, plus the extra `###`
panels on MVC/MVP/MVVM (3), Tomato (2) and Agentic AI (**13** — one platform
diagram, seven layer diagrams and five topologies):
two per lesson, one on the decision guide,
one on the roadmap, four more on the client-server page comparing 1-, 2-, 3-
and N-tier (added from the AlgoMaster client-server article) and two more on
MVC/MVP/MVVM.

**Never hardcode that number.** `getDiagramCount()` in `src/lib/architectures.ts`
counts ```mermaid fences and inline `<svg>` across both collections, and the
home-page stat tile reads it. The tile previously computed `lessons * 2 + 2`,
which silently went stale the moment client-server grew to six diagrams — it
advertised 46 against a real 51.

**The roadmap diagram takes a different route to the page.** `roadmap.astro`
builds that page from structured data parsed by `lib/roadmap.ts`, not from
`<Content />`, so the fence in `content/02-roadmap.md` would never render. It is
pulled out by `getRoadmapDiagram()` and run through `renderMarkdownSnippet()`
(`src/lib/render-markdown.ts`), which uses the **same** plugin list as every
other page — `src/lib/markdown-pipeline.ts` is imported both by that renderer
and by `astro.config.mjs` precisely so the two cannot drift. A diagram rendered
through a second, slightly different pipeline would be themed or framed
differently from the other 61, and only an eye would catch it.

Two consequences worth knowing:

- That extraction regex requires the fence to be followed by a blank line and an
  `**Explanation:**` paragraph, and throws with a clear message if not. The
  paragraph is absorbed into the diagram frame, as on every other page.
- The diagram is the widest on the site (1289px natural). `lesson.css` floors
  diagrams at 480px below 760px viewport, which would scale this one to 0.37.
  `roadmap.astro` overrides that to a 960px floor below 1024px — note the
  override must be `is:global`, because the diagram arrives via `set:html` and
  carries no scope attribute for Astro's scoped CSS to match.

Lessons may use `###` subsections so that one comparison becomes several
diagrams rather than one wide one — the mechanism exists and the framing plugin
gives each its own panel. No lesson in the current pack needs it, but the rule
that forces it still applies: Mermaid ignores a subgraph's `direction` as soon
as subgraphs are linked, so two comparison subgraphs in one `flowchart` are laid
out side by side. One such diagram once measured **2883px wide, 0.30 scale** in
the 874px column; an invisible `~~~` edge to force a stack only reached 0.51.
Split into `###` panels it rendered at 1.00.

**Diagram width has a backstop, but fix it at source first.** An audit of the
28-lesson pack found **21 of 58 diagrams over 1200px**, the worst at 0.30 scale
in the ~874px article column, with unreadable labels. Three levers, in order of
preference, all of which leave the wording untouched:

1. **`TB` instead of a long `LR` chain.** This alone took 21 over-wide diagrams
   down to 9 and changes nothing but the layout axis.
2. **`<br>` in long node labels.** Label width drives node width, which drives
   the diagram.
3. **Split side-by-side comparison subgraphs into `###` panels**, one diagram
   and one `**Explanation:**` each. MVC/MVP/MVVM (3 panels) and Tomato (2) are
   the worked examples; the decision guide splits its special-needs fan-out the
   same way. This is what raises the diagram count above two per lesson.

The backstop is `--dw`: `rehype-diagram-frames` reads each SVG's viewBox and
sets the natural width as a custom property on `.diagram__scroll`, and
`lesson.css` floors the rendered width at `min(var(--dw), 1400px)` above 760px.
A narrow diagram floors at its own width and is unaffected; a wide one renders
near natural size and scrolls inside its frame instead of shrinking. The frame
already has `overflow-x: auto` and `tabindex="0"`, so that scroll is
keyboard-reachable and the page never scrolls sideways. After the source fixes,
**nothing renders below 0.75 at 1440px** and the worst is 0.95.

On screens below 760px the floor is a flat 480px, so diagrams scroll rather
than shrink — on a 360px phone a wide diagram still measures ~0.35 of natural
size. That is the pre-existing mobile trade-off and is deliberate: raising it
buys readability at the cost of much more scrolling.

**Eighteen diagrams are hand-authored inline SVG: Onion, Clean, Vertical
Slice, Space-Based, Modular Monolith, Functional Core Imperative Shell,
Self-Contained Systems, Cell-Based, RAG, Tomato, and all eight on Agentic AI
(the platform diagram plus the seven layer diagrams).**
It is two concentric circles — the functional core inside the imperative shell,
with arrows leaving the ring outward to the database, APIs, the clock and
email. Mermaid lays nodes out but does not let you place them, so it cannot
draw concentric rings at all; the Mermaid version was a `flowchart TB` that
read as a pipeline (step 1 → step 2 → step 3), which is exactly what the
*Architecture diagram* section is not supposed to be. Drawn from the diagram in
Javier Gonzalez's write-up of the pattern.

RAG is two independent pipelines that meet at one shared store: indexing
writes to the vector database, answering reads from it, and that meeting point
is the architecture. Mermaid drew it as one long chain, which hides the fact
that the two halves run at completely different times — one on a schedule, one
per question. Follows the canonical indexing / retrieval-and-generation
reference diagram.

Cell-Based is a containment structure: a control plane in its own column
*outside* the data plane, one router spanning the top, and three identical
cells beneath, each holding its own load balancer, services and data. Mermaid
read it as a journey — users, then router, then cells — which is the one thing
that diagram must not say. Follows the reference architecture in AWS's
"Reducing the Scope of Impact with Cell-Based Architecture" guidance, which is
also where the load balancer belongs *inside* each cell rather than in front of
all of them.

SCS is three **identical** rows stacked in parallel inside one product
boundary, with a client pointing in. The repetition is the message — a
self-contained system is a whole web application, not a layer — and Mermaid
cannot hold three aligned rows with one client pointing at them. Its version
routed the inter-system links across the middle, so the picture read as a web
rather than as three independent applications.

Tomato is a containment picture with a box *inside* a box: one deployable
application holding a thin column of input sources (web, scheduler, message
listeners, CLI) and an Application Core, and inside that core an **External
Service Integrations** block that is the only thing with arrows leaving the
application. Mermaid cannot nest that way and cannot span a Shared Domain Model
across the bottom of the core; its version had each feature reaching the
database directly, which contradicts the rule the diagram exists to state.
Redrawn from the diagram in Siva Prasad Reddy's original "Tomato Architecture"
post, including its three handwritten callouts.

Modular Monolith bonds an **API strip to each module's right edge** inside a
dashed one-deployment boundary, drawn from the reference diagram the user
supplied. Mermaid cannot attach a sub-block to a node's edge, so its version
put "Public API" and "Internal code" *inside* each subgraph and chained
`Users -> app -> schemas` top to bottom, which read as a pipeline. Amber marks
the API strip for the same reason it marks a gate elsewhere: it is the only
way in.

Agentic AI has two **cross-cutting bands** — policy/guardrails and
observability — that span every layer above them, and a **policy gate standing
between the runtime and the tool layer** rather than after it. Both are the
point of the picture (guardrails are enforced at all four hops; the agent can
never call a tool directly), and Mermaid can express neither. Amber marks the
three safety controls: the gate, the human-in-the-loop stop and the guardrail
band. Built from the production blueprint in Monoj Kanti Saha's "Agentic AI
Architecture: A Practical, Production-Ready Guide", whose seven layers the
*Layer-by-layer* section walks, with topologies from that piece and from
GeeksforGeeks' agentic-architecture overview.

**The seven layer diagrams share one class family, `.lay`**, so they read as a
set rather than seven unrelated pictures — same 560px viewBox width, same type
scale, same meaning for amber. Each one deliberately shows what its layer *is*
rather than what happens next: a boundary that stamps a budget, a stored plan
with a cursor, a catalogue table, three bars on a lifetime axis, a sieve with
four exits, one rule set at four checkpoints, one append-only tape with writers
above and readers below. The brief for them was explicitly "not a flow
diagram", and a Mermaid flowchart cannot help with any of those shapes. If an
eighth layer is ever added, reuse `.lay` rather than inventing a class — the
set reading as a set is the point.

Onion, Clean, Vertical Slice and Space-Based are all back to inline SVG after
a spell as Mermaid during the cut. Onion is the worked example of why: Mermaid
drew rectangles instead of rings, placed *Domain services* **beside** the
Domain Model rather than around it (a subgraph's own nodes are siblings of its
nested subgraph, not a ring around it), spilled UI, database and external
services out of the outer ring as loose boxes, and dropped the dependency
arrow — the one rule of the style. **No SVG class is dormant any more**:
`.rings` serves Onion and Clean, `.slices` Vertical Slice, `.space`
Space-Based.

`src/plugins/rehype-inline-svg.ts` turns a raw `<svg>` block in markdown into
real hast elements so `rehype-diagram-frames` frames it like any other diagram,
and `.rings` / `.scs` / `.cells` / `.rag` / `.tomato` / `.agent` / `.lay` / `.slices` / `.space` in `lesson.css` colour them from
the design tokens, so no colour is hardcoded. `.scs`, `.cells`,
all ten are in use today — `.rings` (Onion, Clean), `.scs`, `.cells`, `.rag`,
`.tomato`, `.agent`, `.lay`, `.slices` (Vertical Slice), `.space` and
`.modmono`. Two markdown rules apply: **no blank line inside the SVG**
(a blank line ends the HTML block and the rest becomes stray paragraphs) and
**a blank line after `</svg>`** (without it the following `**Explanation:**` is
swallowed and the plugin throws). In `.slices`, paint order is document order.
Double-headed arrows need `orient="auto-start-reverse"`.

`05-hexagonal.md` is the only lesson using a Mermaid `classDef`. Its core is a
hexagon node (`{{ }}`) with the palette's accent values written out literally,
because `classDef` lives in the markdown and cannot read `tokens.css`. If the
palette changes, those two `classDef` lines change with it.

**The lesson article column is only ~874px wide** (1240 shell − 48 gutters −
220 TOC − 56 gap). A Mermaid SVG wider than that is scaled down to fit, and
past roughly 1200px natural width the labels stop being readable. An audit of
all lesson diagrams once found 14 rendering below 0.75 scale, the worst at 0.41.

Rules that keep diagrams readable:
- **`flowchart LR` only for chains of about four boxes.** Longer pipelines go
  `TB` — vertical is narrow and the article column has unlimited height.
- **Never put several comparison subgraphs side by side.** Three `subgraph`
  blocks in one diagram rendered at 0.41 scale on the MVC/MVP/MVVM page. Split
  them into one diagram per `###` subsection, each with its own
  `**Explanation:**` — the framing plugin gives every one its own panel.
- **Prefer `<br>` over long single-line labels**; label width drives node
  width, which drives the whole diagram.
- To check, measure `svg.getBoundingClientRect().width / viewBox width` at a
  1440px viewport. Anything below ~0.9 is worth redrawing.

Two lessons learned drawing those: keep a `flowchart LR` chain to about four
boxes (beyond that the SVG grows past ~1200px and gets scaled down until the
labels are unreadable — use `TB` for a layered stack instead), and give the
diagram its natural size on desktop. `.diagram__scroll > svg` only sets a
`min-width` floor below 760px, so small diagrams are not stretched up on wide
screens while narrow screens still scroll rather than shrink.

```mermaid fences become **inline SVG from a committed cache**, so pages ship
no diagram JavaScript and the diagrams exist for search engines and no-JS
readers. Total JS shipped: ~5KB.

**Builds do not render Mermaid — `npm run diagrams` does.** The 62 rendered
SVGs live in `diagrams/`, keyed by a hash of the fence text, and are committed.
`src/plugins/rehype-mermaid-cached.ts` reads them; it only launches a browser
under `DIAGRAMS_WRITE=1`, which is what `npm run diagrams` sets.

This exists because of Vercel. Rendering Mermaid needs a real Chromium, and
Vercel's build image is Amazon Linux: `playwright install --with-deps` cannot
run there (no apt-get), and a plain `playwright install chromium` downloads a
browser that will not launch because libnss3/libnspr4/libgbm are absent. The
deploy died at `getBrowser`. A diagram is a pure function of its fence text, so
rendering it on every deploy was never necessary.

What this buys and what it costs:

- No build anywhere needs a browser. A cold build is ~4s instead of ~16s.
- **Edit a diagram and you must run `npm run diagrams` and commit `diagrams/`.**
  Forget, and the build fails with the exact command to run — it cannot
  silently ship the old picture, because the cache is keyed by content.
- `npm run diagrams` runs `npm run clean` first. It must: without it Astro
  reuses cached markdown and only the changed page re-renders, so the cache
  comes out with a handful of entries instead of 62. This bit once already.
- Mermaid builds element ids as `${prefix}-${index}` and each SVG carries a
  `<style>` scoped to that id. The prefix is derived from the content hash, not
  the position in a render batch, so ids stay unique per page and stable
  wherever a diagram moves to.
- `RENDER_VERSION` in the plugin is the escape hatch: bump it when something
  would change rendered output without changing any fence — a Mermaid upgrade,
  new theme variables, a different font — and every hash changes at once.

Two things are easy to break here:

- **Shiki must not touch mermaid fences.** `markdown.syntaxHighlight.excludeLangs`
  includes `'mermaid'`; without it Shiki highlights the fence first and the
  cache plugin never sees a `language-mermaid` code node.
- **The render browser and the page must load the same font.** Mermaid measures
  label widths at build time in headless Chromium, then the SVG is displayed in
  the reader's browser. If those resolve different fonts the boxes are the wrong
  size and labels get clipped ("ADAPTER" → "ADAPTEF"). `src/styles/diagram-font.css`
  and `diagram-font.build.css` declare the same `GeistDiagram` face from the
  same file; keep them in sync.

Mermaid also uses a `.label` class inside its rendered SVG, so **never define a
global `.label` rule** — that is why the site's eyebrow utility is `.eyebrow`.

## Gotchas hit while building this

- `[hidden]` is overridden by any class setting `display`. `global.css` has
  `[hidden] { display: none !important }`; the card filter, quiz and wizard all
  depend on it.
- Wrapping `backdrop-filter` in `@supports` made the minifier emit only the
  `-webkit-` form, silently killing the navbar blur. Declare both plainly.
- Grid/flex children holding wide tables need `min-width: 0` or the page
  scrolls sideways on phones.
- Astro's scoped styles cannot match elements built with `createElement`. The
  ⌘K palette's result rows are therefore styled in a `<style is:global>` block
  namespaced under `.palette`.
- Astro appends `sans-serif` as the terminal fallback for every font family;
  the mono and serif families set explicit `fallbacks` in `astro.config.mjs` so
  their chains don't short-circuit.

## Verification

```bash
npm run build:clean && npx astro check   # 0 errors
```
Then against `npm run preview`: 77 diagrams render and are framed, 0 raw mermaid
blocks, all 28 lessons emit sections in template order with ids
`meaning/diagram/layers/example/purpose/check/client` (soa and agentic-ai add a
seventh section; onion adds `principles` plus a comparison section, so it runs
to eight), prev/next walks 1→28 and ends at the Decision Guide, 825 internal
links and all 252 search entries resolve, the seven level filters show
4/6/3/6/4/3/2 cards, axe reports 0 WCAG 2.1 AA violations on every page type
(including the open palette and the answered quiz), and no page overflows
horizontally at 360/820/1440px.

**Search scope:** the ⌘K index is full-text. Besides titles, one-liners,
analogies and headings it carries each section's prose (first 1200 chars),
attached to that section's entry so a hit on "idempotent" lands on the section
discussing it, with a highlighted snippet. **Only H2s become entries — an `###`
panel heading is not indexed**, so a term that must be findable belongs in the
section's opening prose, inside `MAX_TEXT`, not only in a subheading. That is
why the agentic topologies section names *vertical*, *horizontal* and *hybrid*
up front: those are the words other sources use, and a reader arriving with
them has to land somewhere. `src/lib/markdown-text.ts` strips
markdown and drops ```mermaid fences — indexing diagram source would surface
matches on node ids like `OP1`. The index is ~460KB (~94KB gzipped) and is
fetched lazily on first open; `MAX_TEXT` in that file caps how much of each
section is carried. Title and heading hits always outrank body hits,
and at most 3 results come from any one page.
