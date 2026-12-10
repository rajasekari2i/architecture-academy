# Architecture Academy

A static Astro site teaching the 23 major software architecture styles, built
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
→ `Real-world example` → `Purpose & use cases` → `Design principles` → `How to
explain it to a client`). Four rehype plugins in `src/plugins/` turn that into
the approved design at build time. Never duplicate lesson prose into a
component.

Nothing enforces that order, or that all seven are present — numbering and ids
are computed from whatever H2s a file actually has. 22 lessons carry all seven.
**`08-tomato.md` carries six: it has no `## Design principles`**, so it renders
07 sections instead of 08 and its rail has no *Design principles* entry. That is
the file as supplied; `content/` is the source of truth and site code does not
edit it.

`Design principles` was added after the original build, on request, sourced
from the GeeksforGeeks monolithic-architecture article and then written
per-architecture. The other five sections were then deepened across all 23
lessons except Tomato (roughly 2.5x), using a consistent shape per section type — "The
problem it solves" in *What it means*, "What to notice" under the diagram,
"Why this matters" under *Layer-by-layer*, a second worked example, and
"Signs it is working / signs of strain" closing *Purpose & use cases*. Keep
that shape when adding a lesson, so the 23 pages stay recognisably one course. Canonical section ids live in **two** places that must agree:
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
2. Keep the seven H2s in template order. Extra H2s are fine: section numbering
   and ids are computed, not hardcoded (`13-soa.md` carries an eighth
   comparison section, `## SOA vs Microservices`, and numbers through to 08).
3. Add a matching entry to `src/data/quizzes.ts`, keyed by the same `slug`.
   This is the one hand-maintained list. `quizFor()` returns `null` on a miss
   and the lesson renders with no knowledge check and no rail item — it fails
   soft, so nothing warns you.
4. If the lesson is inserted rather than appended, renumber the files after it
   and bump their `order` by one. **Slugs must not change** — saved progress
   (`aa:completed:v1`) is a set of slug strings, so renumbering is invisible to
   learners, but a renamed slug silently loses their tick.
5. Run `npm run diagrams` (it renders the new fences into `diagrams/`), then
   `npm run build:clean`. Cards, roadmap chips, prev/next, the ⌘K index, the
   level filter and **every count on the site** derive from the collection —
   nothing else to update.

**No count is hardcoded anywhere.** There used to be a `TOTAL_LESSONS = 22`
constant — in *two* files, `lib/architectures.ts` and `lib/progress.ts` — plus
`repeat(22, 1fr)` in the roadmap tick grid and `order: …max(22)` in the zod
schema, which is what actually blocked the 23rd lesson from building. All four
are gone. Lesson pages take a `total` prop (`all.length`); `ProgressController`
cannot read the collection because it runs on the client, so the page hands the
number down through `[data-progress-total]`; the tick grid gets `--ticks` /
`--ticks-sm` inline. `getTotalLessons()` exists for pages that have no `all`.

## What a lesson has to contain

All 23 lessons were rewritten against primary sources (the HTML/PDF articles in
`../` plus the linked web references) to a common depth standard. A new or
edited lesson should match it, or it will read as a stub next to its neighbours.
Rough per-section character counts across the 23:

| Section | Target | What it has to do |
|---|---|---|
| What it means | ~2000 | Layman's explanation first, jargon second. Name the thing, then say what problem it removes. |
| Architecture diagram | ~1400 | **Structural, not a flow.** Boxes are parts of the system and arrows are dependencies or calls between them — not "step 1 → step 2". |
| Layer-by-layer | ~1800 | Walk each part in order, in plain words, saying what lives there and what must not. |
| Real-world example | ~1500 | One concrete business, named, followed end to end. |
| Purpose & use cases | ~1500 | Good fit / not a good fit, plus the signs a system is straining against this style. |
| Design principles | ~2500 | Each principle opens with `**The business scenario.**` — the cost of ignoring it, in money or delivery terms. |
| How to explain it to a client | ~2700 | A named scenario, the pitch, then objection handling in `**If she asks...**` paragraphs. |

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
said "22 architecture styles / 51 diagrams" for a while after neither was true.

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
takes ~13-20s (Mermaid renders 50 diagrams in headless Chromium); a warm one
~1s, and a cold dev server needs ~15s before the first lesson page is ready.

## Diagrams

The site renders **55 diagrams** — 50 Mermaid plus 5 hand-authored SVG:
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
differently from the other 54, and only an eye would catch it.

Two consequences worth knowing:

- That extraction regex requires the fence to be followed by a blank line and an
  `**Explanation:**` paragraph, and throws with a clear message if not. The
  paragraph is absorbed into the diagram frame, as on every other page.
- The diagram is the widest on the site (1289px natural). `lesson.css` floors
  diagrams at 480px below 760px viewport, which would scale this one to 0.37.
  `roadmap.astro` overrides that to a 960px floor below 1024px — note the
  override must be `is:global`, because the diagram arrives via `set:html` and
  carries no scope attribute for Astro's scoped CSS to match.

Three lessons use `###` subsections so that one comparison becomes several
diagrams rather than one wide one: `02-client-server.md` (a panel per tier),
`04-mvc-mvp-mvvm.md` (a panel per pattern) and `08-tomato.md` (Hexagonal vs
Tomato for the same feature). Combining them is not an option — Mermaid ignores
a subgraph's `direction` as soon as subgraphs are linked, so a single combined
diagram renders either as reversed columns or a 1500px-tall sliver.

Tomato is the worked example of why that rule exists. Its two comparison chains
in one `flowchart TB` were laid out side by side at **2883px wide, 0.30 scale**
in the 874px column — the worst the site has had, with unreadable labels. An
invisible `~~~` edge to force a stack only reached 0.51; Mermaid still columned
them. Split into two `###` panels they render at **1.00**.

The decision-guide flowchart has the same shape of problem, less severely. The
Tomato branch added a `Q5` question and an `R6` result, widening it from 1489px
to 1683px and dropping it from **0.77 to 0.68**. `<br>` breaks in the six `R*`
and five `X*` labels bring it back to 1502px / 0.77 without changing a word —
a `content/` edit, so it is noted rather than applied.

**Five diagrams are hand-authored inline SVG, not Mermaid** — Onion, Clean,
Vertical Slice, Space-Based and Tomato. Mermaid lays nodes out; it does not let
you place them, so it cannot draw concentric rings (Onion, Clean), one box
*overlapping* four others (Vertical Slice, whose whole point is a column
crossing the layer bands), a layout that nests three sub-boxes inside each
of three units and routes the persistence path up the left margin
(Space-Based — the faithful Mermaid version measured 1646px wide, 0.53 scale
in the 874px column, with unreadable labels), or a band that spans the full
width *beneath* two columns (Tomato: the Shared Domain Model sits under both
the feature components and External Service Integrations, and that is a
placement, not a relationship).

Tomato's diagram is drawn from the one in Siva Prasad Reddy's original post,
and the arrows are the point of it: **nothing in a feature component reaches
the outside world.** Every outbound call leaves through External Service
Integrations, which is *inside* the Application Core — not a ring of adapters
around it. An earlier Mermaid version wired the components straight to the
database and put the external systems in a subgraph outside the core, which
inverted the argument the lesson makes. It also omitted Message Listeners and
the Shared Domain Model. Nested subgraphs render as left-aligned rectangles
with large dead space. `src/plugins/rehype-inline-svg.ts` turns a raw `<svg>`
block in markdown into real hast elements so `rehype-diagram-frames` frames it
like any other diagram, and the `.rings` / `.slices` / `.space` / `.tomato` styles in
`lesson.css` colour them from the design tokens (inline SVG can read CSS custom properties,
so nothing is hardcoded). In `.slices`, paint order is document order — the
slice rect must stay last or the bands cover it. Double-headed arrows need
`orient="auto-start-reverse"` on the marker, or `marker-start` points the same
way as `marker-end` and the arrow reads as two heads chasing each other. Two markdown rules matter when editing them: **no blank line inside
the SVG** (a blank line ends the HTML block and the rest becomes stray
paragraphs) and **a blank line after `</svg>`** (without it the following
`**Explanation:**` is swallowed into the HTML block — the plugin throws rather
than dropping it silently).

Ring labels sit on each band's mid-radius directly above the centre, which is
where horizontal room is tightest; one line per ring fits, two do not. Put the
examples in the explanation list below instead.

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

**Builds do not render Mermaid — `npm run diagrams` does.** The 50 rendered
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
  comes out with a handful of entries instead of 50. This bit once already.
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
Then against `npm run preview`: 55 diagrams render and are framed, 0 raw mermaid
blocks, all 23 lessons emit sections in template order with ids
`meaning/diagram/layers/example/purpose/principles/check/client` (Tomato without
`principles` — see above), prev/next
walks 1→23 and ends at the Decision Guide, 741 internal links and all 209
search entries resolve, axe reports 0 WCAG 2.1 AA violations on every page type
(including the open palette and the answered quiz), and no page overflows
horizontally at 390/820/1440px.

**Search scope:** the ⌘K index is full-text. Besides titles, one-liners,
analogies and headings it carries each section's prose (first 1200 chars),
attached to that section's entry so a hit on "idempotent" lands on the section
discussing it, with a highlighted snippet. `src/lib/markdown-text.ts` strips
markdown and drops ```mermaid fences — indexing diagram source would surface
matches on node ids like `OP1`. The index is ~460KB (~94KB gzipped) and is
fetched lazily on first open; `MAX_TEXT` in that file caps how much of each
section is carried. Title and heading hits always outrank body hits,
and at most 3 results come from any one page.
