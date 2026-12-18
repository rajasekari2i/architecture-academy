---
title: Self-Contained Systems (SCS)
slug: self-contained-systems
order: 16
level: 4
level_name: Distributed systems
category: Deployment style
one_liner: A few larger, independent web applications — each with its own screens, logic and data — owned end to end by one team.
analogy: A row of shops in a market street — each shop has its own front, stockroom and staff, and you walk from one to the next.
---

# Self-Contained Systems (SCS)

## What it means
Self-Contained Systems, promoted by the consultancy INNOQ, sit **between a modular monolith and microservices**. The system is split into a small number of **autonomous web applications**, usually one per business area. Each SCS:
- Has its **own user interface, business logic and database**.
- Is owned by **one team** and deployed independently.
- **Works on its own** — if another SCS is down, it keeps serving users.
- Integrates with others mainly through **links in the UI** and **asynchronous messages**, not synchronous calls.
- Shares no business code with other systems.

Think of a **market street**. The bakery, the pharmacy and the bookshop each have their own shopfront, stockroom and staff. Customers walk from one shop to the next. If the bookshop closes for a day, you can still buy bread. Compare that with microservices, which are more like many tiny stalls *inside* one shop, all sharing the same shopfront.

## Architecture diagram
<svg viewBox="0 0 760 420" xmlns="http://www.w3.org/2000/svg" class="scs" role="img" aria-label="A customer on the left points into one dashed boundary labelled one website to the customer. Inside are three identical rows, each a self-contained system: Catalog owned by Team A, Checkout by Team B, Account by Team C. Every row is the same shape — a UI box, then a Backend box, then its own database, with Catalog and Checkout on PostgreSQL and Account on MongoDB. Thin arrows down the UI column mark links between systems, and dashed arrows down the Backend column mark asynchronous events.">
<rect class="scs__client" x="20" y="186" width="64" height="44" rx="4" />
<rect class="scs__screen" x="27" y="193" width="50" height="30" rx="2" />
<rect class="scs__client" x="46" y="230" width="12" height="7" />
<rect class="scs__client" x="34" y="237" width="36" height="5" rx="2" />
<text class="scs__sub" x="52" y="258" text-anchor="middle">Customer</text>
<path class="scs__link" d="M92 208 H131" marker-end="url(#scs-head)" />
<rect class="scs__outer" x="134" y="24" width="610" height="372" rx="12" />
<text class="scs__note" x="148" y="48">One website to the customer</text>
<rect class="scs__row" x="150" y="76" width="562" height="88" rx="8" />
<text class="scs__title" x="164" y="118">Catalog</text>
<text class="scs__sub" x="164" y="136">Team A</text>
<rect class="scs__ui" x="262" y="98" width="96" height="44" rx="6" />
<text class="scs__label" x="310" y="125" text-anchor="middle">UI</text>
<path class="scs__link" d="M358 120 H392" marker-end="url(#scs-head)" />
<rect class="scs__box" x="400" y="98" width="104" height="44" rx="6" />
<text class="scs__label" x="452" y="125" text-anchor="middle">Backend</text>
<path class="scs__link" d="M504 120 H544" marker-end="url(#scs-head)" />
<path class="scs__cyl" d="M556 106 a28 7 0 0 1 56 0 v28 a28 7 0 0 1 -56 0 z" />
<ellipse class="scs__cyltop" cx="584" cy="106" rx="28" ry="7" />
<text class="scs__sub" x="624" y="116">Catalog DB</text>
<text class="scs__tech" x="624" y="133">PostgreSQL</text>
<rect class="scs__row" x="150" y="180" width="562" height="88" rx="8" />
<text class="scs__title" x="164" y="222">Checkout</text>
<text class="scs__sub" x="164" y="240">Team B</text>
<rect class="scs__ui" x="262" y="202" width="96" height="44" rx="6" />
<text class="scs__label" x="310" y="229" text-anchor="middle">UI</text>
<path class="scs__link" d="M358 224 H392" marker-end="url(#scs-head)" />
<rect class="scs__box" x="400" y="202" width="104" height="44" rx="6" />
<text class="scs__label" x="452" y="229" text-anchor="middle">Backend</text>
<path class="scs__link" d="M504 224 H544" marker-end="url(#scs-head)" />
<path class="scs__cyl" d="M556 210 a28 7 0 0 1 56 0 v28 a28 7 0 0 1 -56 0 z" />
<ellipse class="scs__cyltop" cx="584" cy="210" rx="28" ry="7" />
<text class="scs__sub" x="624" y="220">Orders DB</text>
<text class="scs__tech" x="624" y="237">PostgreSQL</text>
<rect class="scs__row" x="150" y="284" width="562" height="88" rx="8" />
<text class="scs__title" x="164" y="326">Account</text>
<text class="scs__sub" x="164" y="344">Team C</text>
<rect class="scs__ui" x="262" y="306" width="96" height="44" rx="6" />
<text class="scs__label" x="310" y="333" text-anchor="middle">UI</text>
<path class="scs__link" d="M358 328 H392" marker-end="url(#scs-head)" />
<rect class="scs__box" x="400" y="306" width="104" height="44" rx="6" />
<text class="scs__label" x="452" y="333" text-anchor="middle">Backend</text>
<path class="scs__link" d="M504 328 H544" marker-end="url(#scs-head)" />
<path class="scs__cyl" d="M556 314 a28 7 0 0 1 56 0 v28 a28 7 0 0 1 -56 0 z" />
<ellipse class="scs__cyltop" cx="584" cy="314" rx="28" ry="7" />
<text class="scs__sub" x="624" y="324">Customers DB</text>
<text class="scs__tech" x="624" y="341">MongoDB</text>
<path class="scs__link" d="M310 142 V196" marker-end="url(#scs-head)" />
<path class="scs__link" d="M310 246 V300" marker-end="url(#scs-head)" />
<path class="scs__dash" d="M452 142 V196" marker-end="url(#scs-head)" />
<path class="scs__dash" d="M452 246 V300" marker-end="url(#scs-head)" />
<text class="scs__note" x="320" y="176">links</text>
<text class="scs__note" x="462" y="176">events</text>
<defs><marker id="scs-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="scs__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** Each system is a complete vertical web app. Users move between them through ordinary links, so the UIs are stitched together like pages of one website. Data that one system needs from another is copied asynchronously through events (for example Checkout keeps its own copy of prices), so no system has to wait for another one to answer.

**What to notice:**
- **Every row is the same shape.** That repetition is the whole idea: a self-contained system is a complete web application — its own screens, its own logic, its own data — not a layer or a service that only makes sense next to others.
- **The rows do not share a database.** Catalog and Checkout both happen to run PostgreSQL; Account runs MongoDB because its team chose it. Nothing stops them differing, because nothing reaches across.
- **The customer sees one website.** The dashed boundary is a product boundary, not a deployment one. Clicking from a product page to the basket moves you between two separately deployed applications, and you are not meant to notice.
- **The two thin columns are the only integration.** Links down the UI column, asynchronous events down the Backend column. There is no arrow from one Backend directly into another, and that absence is deliberate — it is what lets Checkout keep serving while Catalog is down.

## Layer-by-layer: SCS compared with its neighbours
```mermaid
flowchart LR
    MM["Modular Monolith: 1 deployable app, many modules"] --> SCS["Self-Contained Systems: 3 to 15 independent web apps, each with UI"] --> MS["Microservices: dozens to hundreds of small services, shared UI"]
```

**Explanation:** SCS gives teams real independence — separate releases, technology choices and databases — while keeping the number of moving parts far lower than microservices.

| | Modular Monolith | Self-Contained Systems | Microservices |
|---|---|---|---|
| Deployable units | 1 | A few (one per business area) | Many |
| User interface | Shared | **Each system has its own** | Usually one shared frontend |
| Communication | In-process calls | Links + async events | APIs + events, often synchronous |
| Operations effort | Low | Medium | High |

## Real-world example (in plain words)
German online retailer **Otto** is often cited as an example: it rebuilt its shop as independent "verticals" such as search, product pages and ordering, each owned by its own team.

**Layman example:** a **university portal** with three systems — Admissions, Courses and Fees. Each department's team owns its own app and database. A student clicks from "My courses" to "Pay fees" and lands in the Fees system. During exam-results week the Courses system is busy, but Admissions keeps working normally.

## Purpose & use cases
**Good fit**
- Medium-to-large web platforms with a handful of clear business areas.
- Organisations with several teams that need independent releases, but not dozens of services.
- Replacing a large old monolith step by step, one business area at a time.

**Not a good fit**
- Small products with one team — a modular monolith is simpler.
- Products that need one seamless single-page app experience across all areas (separate UIs are harder to make feel identical).
- Business areas that constantly need each other's data in real time.

## Design principles
**The business scenario.** A city council runs its resident portal as one application covering Council Tax, Waste & Recycling and Planning Applications. Three departments, three very different release appetites: waste wants weekly changes for route updates, planning is bound to statutory processes and changes twice a year. They share one deployment, so planning's caution sets everyone's pace. A failed waste release last winter took Council Tax offline during the January payment peak, and the three teams now negotiate every release in a weekly meeting nobody enjoys.

- **A self-contained system is a whole application, not a layer.** Each one owns its UI, its logic and its data. If something has no user interface of its own, it is a service, and you are building [microservices](/architectures/microservices) — a different cost profile and a different operational burden.
- **Own your data outright.** No shared database, no shared schema, not even a read-only view. Waste may know a property reference; it may not read the Council Tax tables. The shared database is the single decision that quietly turns three systems back into one.
- **Integrate in the browser, with links.** A resident clicks from a Council Tax page to Waste & Recycling the way they click any link. This is the cheapest integration that exists, it needs no shared runtime, and it keeps the systems genuinely independent.
- **Prefer a redirect over a shared JavaScript bundle.** Composing systems client-side couples their build pipelines and their upgrade cycles. If you must compose, compose server-side at the edge — and accept that you have just added a thing that can break all three.
- **Communicate asynchronously between systems.** When a property changes owner, publish it and let the others react. A synchronous call between systems recreates the shared failure you split up to avoid, and it will be made at the worst possible moment.
- **Each system must stay usable when its neighbours are down.** Planning should still accept applications when Waste is being redeployed — degraded, with a missing panel, but working. If it cannot, you have distribution without independence: all the cost, none of the benefit.
- **One team owns one system, end to end.** Including its UI, its database and its on-call. The architecture exists to match the org chart; if two teams share a system, the boundary is in the wrong place.
- **Share design, not code.** A common stylesheet and design tokens keep the portal feeling like one council. A shared component library becomes a shared release train, which is exactly what they are escaping.
- **Keep the number of systems small.** Three is a good number. Each one costs a deployment, a database and an on-call rota, so the right count is the number of genuinely independent business capabilities — not the number of nouns. Below that threshold, a [modular monolith](/architectures/modular-monolith) is cheaper and honest.

## How to explain it to a client
**The situation.** Your client is the managing director of an online retailer. Forty developers in four teams, one large application, one release every second Thursday. Three weeks ago a bug in product search took the whole site down for ninety minutes — on a sale day. Her CTO is now proposing microservices; her finance director has heard what that costs to run. She wants to know whether there is anything in between.

**What to say:**

> "There is, and it is worth understanding why your outage was so expensive.
>
> Today everything you sell runs inside one application — search, product pages, checkout, accounts. That has one consequence you felt directly: a fault anywhere can take down everything, because it is all one program. And it has a second one you feel every fortnight: all four teams have to be ready on the same Thursday, so the slowest piece of work sets the pace for everyone.
>
> Now picture a market street instead. The bakery, the pharmacy and the bookshop each have their own shopfront, their own stockroom and their own staff. Customers walk from one to the next without thinking about it. If the bookshop closes for a day, you can still buy bread.
>
> That is what we would build. **We'll split your platform into a few independent web applications, one per business area, each with its own team, screens and data.** Catalogue is one. Checkout is another. Accounts is a third. A customer clicks from a product page to the basket and simply moves from one to the next — to them it is one website.
>
> Two things follow. **If one area has a problem, the others keep running** — a search outage costs you search, not checkout. And each team releases when its own work is ready, so nobody waits for the fortnightly train.
>
> The important part is what we are *not* proposing. The fashionable answer is microservices — breaking the shop into hundreds of tiny pieces. That genuinely suits companies with a thousand engineers. At your size it would mean paying for a great deal of monitoring, automation and on-call cover to manage complexity you created on purpose. **We avoid the cost of managing hundreds of tiny services** by stopping at four or five real business areas — roughly one per team you already have."

**If she asks "won't it feel like three different websites?"** — "That is the real trade-off, and I would rather you hear it from me now. The areas are separate applications, so keeping them looking and feeling identical takes deliberate work: one shared design system, one set of components, and the discipline to use them. It is very achievable — large retailers run exactly this way — but if your ambition is a single seamless app where nothing ever reloads, this is the wrong shape and we should talk about something else."

**If she asks "what happens when checkout needs a price from the catalogue?"** — "It already has it. Rather than phoning the catalogue every time a customer loads the basket, checkout keeps its own copy of the prices it needs, updated in the background whenever catalogue changes one. That is why checkout survives a catalogue outage. The cost is that a price change takes a few seconds to appear everywhere rather than being instant — which for a price is almost always fine, and we would handle the rare exceptions explicitly."

**If she asks "do we have to rewrite everything first?"** — "No, and I would advise against it. We carve off one business area at a time, starting with whichever hurts most — probably search, given the outage. The old application keeps serving everything else while the new area takes over its traffic. If an area turns out to be the wrong boundary, you have lost one area's work, not a year."

**If she asks "how do I know four is the right number?"** — "Count the conversations, not the code. If two areas need each other's data constantly and in real time, they are one area and we should not split them. If a team can describe what it owns in a sentence a customer would recognise — 'everything about finding a product' — that is a system. You already have four teams organised roughly that way, which is usually the strongest clue."
