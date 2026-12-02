---
title: Monolithic Architecture
slug: monolithic
order: 1
level: 1
level_name: Foundations
category: Deployment style
one_liner: The whole application is built, deployed and run as one single unit.
analogy: A big department store — everything under one roof, one building, one set of doors.
---

# Monolithic Architecture

## What it means
A **monolith** ("one stone") is an application where every feature — login, products, orders, payments, reports — lives in **one codebase**, is built together, and is deployed as **one unit**, usually talking to **one database**.

Think of a **department store**: clothes, electronics, groceries and a pharmacy all under one roof. Customers go to one place, one management team runs it, and if the store closes, every department closes.

The real question a monolith answers is narrower than people assume. Every system is made of **subdomains** — Orders, Payments, Inventory, Users — each with its own rules and data. The architectural question is simply: *do those subdomains ship as one deployable thing, or as several?* A monolith answers "one".

That is worth saying clearly because of a persistent confusion. **A monolith is about deployment, not about tidiness.** A beautifully organised application with clean module boundaries and a chaotic "big ball of mud" can both be monoliths. The difference between them is discipline, not architecture.

Chris Richardson describes the tension as two opposing sets of forces, and the metaphor is a good one:

- **Forces pulling things apart** — small components are easier to understand; teams want to deploy without asking permission; fast pipelines need small build units; different parts want different technologies, different scaling, different security.
- **Forces pulling things together** — a local function call is easier to understand and debug than a network hop; local calls are faster and never half-fail; a single database gives you real **ACID transactions**, where several changes succeed or fail as one; and components that ship together cannot drift out of step.

A monolith is what you get when the second set wins — and for most systems, for a long time, it should. The honest summary: **a monolith is the correct default, and the right question is not "how do we avoid one?" but "what would have to be true before we stopped?"**

## Architecture diagram
```mermaid
flowchart TB
    U["Users: browser / mobile"] --> APP
    subgraph APP["One Application — deployed as a single unit"]
        UI["Web pages / API"]
        M1["Users module"]
        M2["Products module"]
        M3["Orders module"]
        M4["Payments module"]
        UI --> M1 & M2 & M3 & M4
    end
    APP --> DB[("One shared database")]
```
**Explanation:** Every request from users reaches the same application. Inside it, modules call each other directly (fast, simple function calls). All data sits in one database. To release a change to *any* module, the whole application is rebuilt and redeployed.

**What to notice:**
- **One arrow in.** Every user request, whatever the feature, enters through the same application process.
- **No network between modules.** Orders calling Products is an ordinary in-process call: fast, reliable, and impossible to call when the app is down.
- **One database.** Any module can read any table, which is convenient on day one and the hardest thing to undo on day five hundred.
- **One deployable.** The box labelled "One Application" is the release boundary. A one-line change to Payments reships Users, Products and Orders too.

**The consequence people miss:** because everything is inside one process and one database, an order that reserves stock and charges a card can be a **single transaction**. If the payment fails, the stock reservation rolls back automatically. In a distributed system you would need sagas, compensating actions and a lot of thought to approximate that. A monolith gets it for free, and losing it is one of the biggest hidden costs of splitting up.

## Layer-by-layer: how a monolith scales
```mermaid
flowchart TD
    LB["Load balancer"] --> C1["Copy 1 of the whole app"]
    LB --> C2["Copy 2 of the whole app"]
    LB --> C3["Copy 3 of the whole app"]
    C1 & C2 & C3 --> DB[("Shared database")]
```
**Explanation:** When traffic grows, you run several identical copies of the *entire* app behind a load balancer. This works well, but if only "Search" is busy you still have to copy everything, and the single database often becomes the bottleneck.

**Why this matters:** this is **horizontal scaling**, and for most applications it is enough for years. Stack Overflow served a top-100 website this way on a handful of servers.

It runs out in two distinct ways, and they are worth separating because they have different fixes.

**First, you scale everything or nothing.** If Search needs ten times the capacity, every copy carries Billing and Reporting along for the ride, paying for memory nobody is using. That is wasteful but rarely fatal — servers are cheaper than architects.

**Second, the database is shared.** Adding application copies multiplies pressure on the one component you cannot clone as easily. Read replicas, caching and query tuning buy a great deal of room — usually more than people expect — but when they stop being enough, the bottleneck is structural rather than a tuning problem.

**The third limit is not technical at all.** Long before the servers struggle, the *pipeline* does. A large monolith takes longer to build and test, so people batch their changes, so releases get bigger, so releases get riskier, so releases get rarer. The usual fixes are mitigations rather than redesign: incremental builds, parallelised test suites, automated merge queues — and modularising the inside of the monolith so changes stay local.

## Real-world example (in plain words)
Almost every successful company **started as a monolith** — Netflix, Amazon and eBay included — because it is the fastest way to launch. Stack Overflow is the famous counter-example to the idea that you must outgrow one: a top-100 website running for years on a largely monolithic application and a modest number of servers.

**In plain words:** a local bakery's online ordering website. One small app handles the menu, the cart, payments and the admin page. One developer understands all of it, runs it on a laptop, and deploys it with one command.

**A second example — the bakery grows.** The same site adds loyalty points, gift cards and a delivery-rider tracker. Still one app, one database, one deploy. The first real sign of strain is usually not performance: it is that two developers now change the same files in the same week and spend Friday merging.

That is the signal worth watching. **A monolith rarely becomes painful because it is slow. It becomes painful when the number of people working on it outgrows the number of people who can safely release it at once.**

**What the giants actually did.** Netflix did not move to microservices because of elegance; it moved after a 2008 database corruption disrupted DVD shipping and made the single-database dependency intolerable. Amazon split because two-pizza teams kept blocking each other. In both cases the monolith was right until a specific, identifiable pain made it wrong — which is the only good reason to leave.

## Purpose & use cases
**Good fit**
- **Startups and MVPs that need to launch fast.** You do not yet know the right boundaries, and guessing them wrong is more expensive than not drawing them.
- **Small teams**, roughly one to fifteen developers, where everyone can hold the system in their head.
- **Simple or not-yet-understood business domains** — you cannot split a domain you do not understand.
- **Internal tools and admin portals**, where operational simplicity matters far more than independent scaling.
- **Anywhere strong transactional consistency matters** and you would rather not hand-build sagas.

**Not a good fit**
- **Many teams blocking each other's releases** in the same code base.
- **Parts needing very different scaling** — search getting 100× the traffic of billing, and the cost of over-provisioning everything becoming real money.
- **Systems where one bug must not take everything down**, because in a monolith a memory leak in reporting can stop checkout.
- **Parts needing genuinely different technology stacks** — a machine-learning service in Python beside a Java application.

**Signs it is still working:** a new developer is productive in days; you release whenever you like; most bugs reproduce locally; the test suite finishes in minutes.

**Signs you are outgrowing it:** releases get *scheduled* rather than *done*; teams queue behind each other in the same files; the build is slow enough that people batch changes; one noisy feature degrades everything else.

**What to do about it:** the next step is almost never microservices. It is a [Modular Monolith](/architectures/modular-monolith) — keep the single deployment, make the internal boundaries real — which is both cheaper and reversible. Only split out a service when a *specific* module has a *specific* reason.

## Design principles
**The business scenario.** A three-year-old SaaS company sells a school-management product — admissions, fees, timetables, exams, reports. Eighteen developers, one monolith, one PostgreSQL database. It still works, but the build now takes 25 minutes, two teams keep colliding in the fees code, and the CTO has been asked by the board whether they should "move to microservices like everyone else". The honest answer is: not yet, but there is real work to do inside the monolith.

- **Modularity — organise by business area, not by technical type.** Admissions, Fees, Timetable, Exams. One codebase does not have to mean one giant folder, and the module boundaries you draw now are the seams you will cut along later if you ever need to.
- **Separation of concerns.** Keep presentation (screens and APIs), business logic (rules and calculations) and data access (reading and writing) apart. Each should be changeable without rewriting the others.
- **Encapsulation — every module hides its internals.** Fees exposes a small, deliberate interface; everything else is private. When Timetable needs fee status, it calls that interface rather than reaching into Fees' classes.
- **Low coupling — minimise what each module needs to know.** The test is simple: if a change to Fees requires changes in Exams, those two modules are more entangled than the folder structure suggests.
- **Give each module its own tables, and do not join across them.** This is the single highest-value discipline in a monolith, and the one most often skipped because the database makes cheating so easy. The company above can still extract Fees into its own service in a few weeks *if and only if* nothing else reads the fees tables directly.
- **Keep the build and test suite fast — treat it as a feature.** The whole application rebuilds for every change, so pipeline time is a tax on every release. Incremental builds, parallel test execution and a merge queue are not luxuries at eighteen developers; they are what stops the team batching changes.
- **Use the transaction boundary you have been given.** Enrolling a student and raising their fee record should succeed or fail together. That is free here and expensive later — use it deliberately rather than accidentally.
- **Decide what would make you split, and write it down.** "When a module needs different scaling", "when a team must deploy daily without coordination", "when a part needs a different stack". Having the criteria written stops the decision being made by fashion.

## How to explain it to a client
**The situation.** Your client is the school-SaaS founder. A competitor's engineering blog has convinced her board that microservices are a sign of maturity, and she has been asked why her product is "still a monolith". She does not want a lecture on distributed systems; she wants to know whether she is behind.

**What to say:**

> "Right now your product works the way a good department store works. Clothes, electronics, pharmacy — all under one roof, one building, one management team. Customers go to one place and everything is right there.
>
> That is a deliberate choice, and it is currently the right one for you. Because everything is in one building, your staff can walk between departments instantly — no phone calls, no couriers, no 'the other department is closed'. In software terms that means it is fast, it is simple to run, and when something goes wrong there is one place to look. It also means when a student enrols and a fee is raised, those two things either both happen or neither does — which matters a great deal when the thing you are recording is money.
>
> The alternative your board is asking about is more like a shopping centre: each shop independent, with its own staff, its own stockroom, its own opening hours. That is genuinely better once you are large enough — the shops stop queueing behind each other. But you pay for it every single day: security, deliveries, cleaning and plumbing for every shop instead of one building. That is the part the engineering blogs leave out.
>
> Here is the honest position. You are not behind; you are eighteen developers. The companies you are reading about moved *after* they got big, and they moved because something specific hurt — not as a milestone.
>
> What I do recommend is this. We are going to put proper internal walls between your departments — admissions, fees, timetables, exams — so each one owns its own records and talks to the others through a front door rather than wandering in. It stays one building, so you keep the simplicity and the cost. But if in two years fees genuinely needs to be its own thing, we can lift it out in weeks rather than rebuilding. We are buying you the option without paying for it today."

**If she asks "when will we need to change?"** — "Three signals, and I will tell you when I see them: your teams start waiting on each other to release; one part of the system needs far more capacity than the rest and you are paying to over-provision everything; or one feature's failure starts taking the whole product down. Until one of those is actually happening, splitting up costs you money and buys you nothing."

**If she asks "what will this cost?"** — "The internal walls are a few weeks of work spread across normal delivery, not a project. The expensive version — the one the board is imagining — is a rewrite that pauses your roadmap for a year. I am recommending we not do that."
