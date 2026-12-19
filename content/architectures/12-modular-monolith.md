---
title: Modular Monolith
slug: modular-monolith
order: 11
level: 3
level_name: Thinking in business domains
category: Deployment style
one_liner: One deployable application, divided internally into strongly separated business modules.
analogy: An apartment building — one building, but separate flats with their own locked doors.
---

# Modular Monolith

## What it means
For about a decade the industry offered two options: one tangled application, or many services to operate. A modular monolith is the observation that this was a false choice.

It is **one application, deployed as one unit**, divided inside into **modules with strict boundaries** — usually one per business area. Modules talk to each other only through public interfaces or events. They never reach into each other's internals or tables.

Think of an **apartment building**: one building, one address, shared lifts, water and security — one deployment. But each family has its own flat with a locked door. You knock (the public interface); you do not walk into someone's kitchen.

**The crucial difference from an ordinary monolith is enforcement.** Every monolith has modules on a whiteboard. In a modular monolith those boundaries are *compiled*: separate projects or packages, with a build that fails when someone reaches across one. A boundary maintained only by good intentions is not a boundary — it is a diagram.

What you get is the **organisational** benefit of microservices — clear ownership, teams working independently, boundaries that hold — without the network, the service discovery, the distributed tracing, the orchestration or the distributed debugging. And critically, you keep **real transactions**: enrolling a student and raising their fee record either both happen or neither does, because it is all one process and one database.

**The thing it buys that is hardest to value correctly is optionality.** You are not choosing "never microservices". You are deferring the decision until you have evidence, and making the eventual split cheap by drawing the seams now. Shopify, GitHub, Basecamp and Zendesk all run large systems this way — not because they cannot do microservices, but because they did not need to pay for them.

## Architecture diagram
<svg viewBox="0 0 820 420" xmlns="http://www.w3.org/2000/svg" class="modmono" role="img" aria-label="Three clients on the left — web app, mobile app and partner API — all reach one entry point. Inside a dashed boundary labelled Modular Monolith, one process and one deployment, six modules sit in a two by three grid: Catalog, Orders, Payments, Cart, Shipping and Reporting. Each module has an API strip bonded to its right edge, and that strip is the only way in. Two arrows inside the boundary show the only permitted conversations: Orders calls Catalog through its API, and Cart reaches Payments through its API by publishing an event. One arrow leaves the boundary to a database box holding one schema per module.">
<rect class="mm__client" x="14" y="120" width="106" height="48" rx="6" />
<text class="mm__label" x="67" y="149" text-anchor="middle">Web app</text>
<rect class="mm__client" x="14" y="186" width="106" height="48" rx="6" />
<text class="mm__label" x="67" y="215" text-anchor="middle">Mobile app</text>
<rect class="mm__client" x="14" y="252" width="106" height="48" rx="6" />
<text class="mm__label" x="67" y="281" text-anchor="middle">Partner API</text>
<path class="mm__link" d="M120 144 C 136 152, 140 172, 144 184" marker-end="url(#mm-head)" />
<path class="mm__link" d="M120 210 H144" marker-end="url(#mm-head)" />
<path class="mm__link" d="M120 276 C 136 268, 140 248, 144 236" marker-end="url(#mm-head)" />
<rect class="mm__gate" x="150" y="174" width="94" height="72" rx="8" />
<text class="mm__label" x="197" y="202" text-anchor="middle">One entry</text>
<text class="mm__label" x="197" y="218" text-anchor="middle">point</text>
<text class="mm__sub" x="197" y="236" text-anchor="middle">web + API</text>
<path class="mm__link" d="M244 210 H258" marker-end="url(#mm-head)" />
<rect class="mm__boundary" x="264" y="70" width="380" height="330" rx="10" />
<text class="mm__btitle" x="454" y="92" text-anchor="middle">Modular Monolith</text>
<text class="mm__sub" x="454" y="108" text-anchor="middle">one process · one deployment · one release</text>
<rect class="mm__mod" x="278" y="124" width="86" height="52" rx="5" />
<text class="mm__label" x="321" y="155" text-anchor="middle">Catalog</text>
<rect class="mm__api" x="364" y="124" width="40" height="52" rx="5" />
<text class="mm__apilabel" x="384" y="155" text-anchor="middle">API</text>
<rect class="mm__mod" x="510" y="124" width="86" height="52" rx="5" />
<text class="mm__label" x="553" y="155" text-anchor="middle">Orders</text>
<rect class="mm__api" x="596" y="124" width="40" height="52" rx="5" />
<text class="mm__apilabel" x="616" y="155" text-anchor="middle">API</text>
<rect class="mm__mod" x="278" y="192" width="86" height="52" rx="5" />
<text class="mm__label" x="321" y="223" text-anchor="middle">Payments</text>
<rect class="mm__api" x="364" y="192" width="40" height="52" rx="5" />
<text class="mm__apilabel" x="384" y="223" text-anchor="middle">API</text>
<rect class="mm__mod" x="510" y="192" width="86" height="52" rx="5" />
<text class="mm__label" x="553" y="223" text-anchor="middle">Cart</text>
<rect class="mm__api" x="596" y="192" width="40" height="52" rx="5" />
<text class="mm__apilabel" x="616" y="223" text-anchor="middle">API</text>
<rect class="mm__mod" x="278" y="260" width="86" height="52" rx="5" />
<text class="mm__label" x="321" y="291" text-anchor="middle">Shipping</text>
<rect class="mm__api" x="364" y="260" width="40" height="52" rx="5" />
<text class="mm__apilabel" x="384" y="291" text-anchor="middle">API</text>
<rect class="mm__mod" x="510" y="260" width="86" height="52" rx="5" />
<text class="mm__label" x="553" y="291" text-anchor="middle">Reporting</text>
<rect class="mm__api" x="596" y="260" width="40" height="52" rx="5" />
<text class="mm__apilabel" x="616" y="291" text-anchor="middle">API</text>
<path class="mm__link" d="M510 150 H410" marker-end="url(#mm-head)" />
<text class="mm__edge" x="457" y="140" text-anchor="middle">calls its API</text>
<path class="mm__evt" d="M510 218 H410" marker-end="url(#mm-head)" />
<text class="mm__edge" x="457" y="208" text-anchor="middle">publishes an event</text>
<text class="mm__note" x="454" y="362" text-anchor="middle">a module may call another’s API or publish an event —</text>
<text class="mm__note" x="454" y="378" text-anchor="middle">never reach into its internals, never into its tables</text>
<path class="mm__link" d="M644 218 H666" marker-end="url(#mm-head)" />
<text class="mm__sub" x="740" y="106" text-anchor="middle">One database system</text>
<rect class="mm__dbbox" x="672" y="116" width="136" height="200" rx="8" />
<rect class="mm__schema" x="684" y="130" width="112" height="24" rx="4" />
<text class="mm__note" x="740" y="146" text-anchor="middle">catalog schema</text>
<rect class="mm__schema" x="684" y="160" width="112" height="24" rx="4" />
<text class="mm__note" x="740" y="176" text-anchor="middle">orders schema</text>
<rect class="mm__schema" x="684" y="190" width="112" height="24" rx="4" />
<text class="mm__note" x="740" y="206" text-anchor="middle">payments schema</text>
<rect class="mm__schema" x="684" y="220" width="112" height="24" rx="4" />
<text class="mm__note" x="740" y="236" text-anchor="middle">cart schema</text>
<rect class="mm__schema" x="684" y="250" width="112" height="24" rx="4" />
<text class="mm__note" x="740" y="266" text-anchor="middle">shipping schema</text>
<rect class="mm__schema" x="684" y="280" width="112" height="24" rx="4" />
<text class="mm__note" x="740" y="296" text-anchor="middle">reporting schema</text>
<text class="mm__note" x="740" y="338" text-anchor="middle">one schema per module —</text>
<text class="mm__note" x="740" y="354" text-anchor="middle">no module reads another’s</text>
<defs><marker id="mm-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="mm__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** All modules run in the same process and are released together, so it stays as simple to operate as a monolith. But each module owns its own data (separate schema or tables) and exposes a small public API. This gives most of the organisational benefits of microservices without network complexity.

**What to notice:**
- **One process, several locked rooms.** Everything runs together and ships together, but each module has a front door.
- **Each module owns its own schema.** The database is shared *infrastructure*, not shared *data* — Orders cannot read Catalog's tables.
- **Two allowed conversations.** A call to a public API when an answer is needed now, or a published event when it is not.

**What is deliberately absent from this diagram:** any arrow into a module's internals, and any arrow from one module to another module's schema. Those are the two things that would turn this back into an ordinary monolith, and they are the two things that are easiest and most tempting to do.

**Why separate schemas matter more than they look.** It is the data, not the code, that makes monoliths impossible to split. Code can be moved. A reporting query that joins across six modules' tables cannot — every one of those modules is now frozen. Owning your own schema is what keeps extraction a possibility.

## Layer-by-layer: allowed and forbidden communication
```mermaid
flowchart LR
    O["Orders module"] -- "Allowed: public API call" --> C["Catalog public API"]
    O -- "Allowed: publish event" --> BUS["In-process event bus"] --> PAY["Payments module"]
    O -.->|Forbidden: read catalog tables directly| CT[("catalog tables")]
    O -.->|Forbidden: use Catalog internal classes| CI["Catalog internals"]
```
**Explanation:** The boundaries are enforced with code rules (separate projects/packages, architecture tests). Because the modules are already independent, any one of them can later be extracted into a microservice with limited effort.

**Why this matters:** the forbidden arrows matter more than the allowed ones.

Both forbidden paths — reading another module's tables, using another module's internal classes — are *easy, fast and tempting*. They work perfectly on the day they are written. They are also exactly what makes a monolith impossible to split later, because the boundary that existed on the diagram never existed in the code.

**This is why the discipline must be automated.** Separate assemblies or packages, `internal` visibility, and architecture tests that fail the build on an illegal reference turn "please don't" into "you can't". Teams that rely on code review alone find the boundaries gone within a year — not through malice, but through a hundred small deadline decisions.

**When to use a call and when to use an event.** Call the public API when you need an answer *now* and the caller cannot proceed without it: Orders asking Catalog for a price. Publish an event when you are announcing something that happened and others may care: Orders telling the world `OrderPlaced`. The second is looser and is what later becomes a message across a network — so preferring events at the seams you expect to cut is a cheap way to prepare.

**The in-process event bus is a deliberate stepping stone.** It behaves like a message broker but costs nothing to run. If a module is later extracted, publishing switches from in-process to a real broker and the publishing code barely changes.

## Real-world example (in plain words)
**Shopify** has publicly described running one of the largest Ruby on Rails codebases as a modular monolith — deliberately dividing it into well-bounded components rather than breaking it into microservices. **GitHub**, **Basecamp** and **Zendesk** are organised along the same lines. These are not small systems avoiding a hard problem; they are large systems that judged the operational cost of splitting to be worse than the cost of maintaining internal discipline.

**In plain words — a growing school SaaS.** Admissions, Fees, Timetable and Exams as modules. Twenty developers work in separate modules, but the product is still deployed and monitored as one application on a few servers. The ops burden is one deployment pipeline, one log stream, one dashboard.

**A second example — the planned extraction.** A logistics company runs Orders, Routing, Billing and Tracking as modules. Tracking starts receiving GPS pings every few seconds and genuinely needs different scaling from the rest. Because Tracking already owns its data and communicates by events, moving it to its own service takes weeks rather than a rewrite — and the other three modules do not change at all.

That is the test of a real modular monolith: **you can extract a module when there is a reason to, and until then you have paid nothing for the privilege.**

**Where it goes wrong.** A team declares modules, puts them in folders, and shares one database schema because "it's all one app anyway". Eighteen months later the boundaries exist only in the README, reports join across everything, and the extraction that was supposed to be cheap is quoted as a rewrite. The structure was never enforced, so it was never real.

## Purpose & use cases
**Good fit**
- **Growing products and medium-sized teams** — roughly 10 to 50 developers, the range where coordination starts to hurt but distributed operations would hurt more.
- **Businesses that may need microservices later but not yet** — this buys the option cheaply.
- **Teams that want clean boundaries without distributed-systems cost** — no service mesh, no distributed tracing, no saga framework.
- **Domains where transactional consistency matters**, because you still have real ACID transactions.
- **Organisations without a strong platform/DevOps function**, who would struggle to operate fifty services well.

**Not a good fit**
- **Modules needing very different scaling or different technology** — if one part needs GPUs and Python while the rest is Java, the single process is a cage.
- **Many teams needing to deploy completely independently, several times a day** — a shared pipeline eventually becomes the constraint.
- **Teams unwilling to enforce boundaries.** Without automated enforcement this degrades into an ordinary monolith, and you will have gained nothing but a vocabulary.

**Signs it is working:** you can name the owner of each module; an attempt to import across a boundary fails the build; a feature usually lands inside one module.

**Signs of strain:** modules need genuinely different scaling or stacks; teams want to deploy several times a day without coordinating; the shared pipeline has become the bottleneck. Those are real reasons to extract a service — and because the boundaries are already real, you can do it one module at a time rather than all at once.

## Design principles
**The business scenario.** A SaaS company sells a hospital management product — patients, appointments, pharmacy, billing, reporting. Thirty developers in four teams. They are not struggling with traffic; they are struggling with each other. Every release needs coordination, the billing team is blocked by a pharmacy refactor, and a recent "simple" change to appointments broke billing because both read the same tables. The board has asked about microservices; the engineering lead thinks the problem is boundaries, not deployment.

- **One module per business capability, not per technical layer.** Patients, Appointments, Pharmacy, Billing. If you have drawn bounded contexts with [DDD](/architectures/domain-driven-design), those are your modules — that is the natural and correct source of the boundaries.
- **Public API in, internals private.** Each module exposes a deliberately small surface and hides everything else. Use the language's visibility rules — `internal`, package-private, separate assemblies — so "private" is a fact rather than a convention.
- **Each module owns its data.** Its own schema or clearly owned tables, and no module reads another's directly. This is the highest-value rule and the first one abandoned under deadline, because the shared database makes cheating so easy. For this company it is precisely the rule whose absence caused the appointments change to break billing.
- **Communicate by interface call or in-process event.** Direct call for "I need an answer now"; event for "this happened, react if you care". Prefer events at the seams you think you might cut later.
- **Enforce boundaries automatically.** Separate projects plus architecture tests that fail the build on an illegal reference. Budget a day for this. It is the difference between an architecture and an aspiration.
- **Report without joining across modules.** Reporting is where boundaries go to die, because a single query across everything is so convenient. Publish events into a dedicated reporting schema or read model instead. The moment a report joins six modules' tables, all six are frozen.
- **Keep extraction in mind as a test, not a plan.** Ask periodically: "could we lift Pharmacy out in a fortnight?" If the honest answer is no, something has already leaked. You are not committing to extraction — you are using it as a measure of whether the boundaries are real.
- **Resist premature splitting.** A module is not a service and does not need to become one. Extract when a specific module has a specific reason — different scaling, different stack, a team that genuinely must deploy independently — and not because the board read an article.

## How to explain it to a client
**The situation.** Your client is the hospital-SaaS CEO. Her board has asked why the company is "still on a monolith" when competitors advertise microservices. Her real problem, which she has not connected to the architecture question, is that releases now take three weeks of coordination and a recent change broke billing.

**What to say:**

> "Your product today is like a large open-plan office. Everyone can reach everything, which was wonderful when there were eight of you. Now there are thirty, in four teams, and the problem is exactly that: everyone can reach everything. When the appointments team moved some furniture, the billing team's work fell over — not because anyone did anything wrong, but because there were no walls.
>
> What your board is proposing is moving each team into a separate building. That genuinely solves the interference problem, and it is what large companies eventually do. But you then run four buildings: four sets of security, four sets of plumbing, four lots of maintenance. For thirty people, you would spend more on the buildings than on the work.
>
> What I am proposing is walls and doors. Same building, same address, same single deployment — but each team gets its own rooms, its own filing cabinets, and a door with a handle on the outside. If billing needs something from pharmacy, they knock. They do not walk in and take a file.
>
> Three things change for you. **Teams stop breaking each other**, because they can no longer reach into each other's work. **Releases stop needing a committee**, because a change is contained to one area. And — this is the part I most want you to hear — **if in two years one area genuinely does need its own building, we can move it out in weeks**, because it is already self-contained. You are buying that option now, and you are not paying for it until you use it.
>
> So the answer to your board is not 'we are behind'. It is: we are doing the work that makes microservices *possible and cheap later*, and we are not paying the running costs of them today. The companies they are reading about — Shopify, GitHub, Basecamp — run very large products exactly this way, on purpose."

**If she asks "how do I know the walls are real?"** — "Because the build will refuse. If a developer tries to reach into another team's area, it fails before it ever reaches a review. That is a deliberate choice and it costs us about a day to set up. Without it, the walls exist only in documentation, and documentation does not stop anybody."

**If she asks "when would we actually split?"** — "Three triggers, and I will tell you when I see one: a module needs very different capacity from the rest and you are paying to over-provision everything; a module needs technology the rest does not; or a team genuinely must release several times a day without coordinating. None of those is true today."
