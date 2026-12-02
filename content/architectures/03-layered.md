---
title: Layered (N-Tier) Architecture
slug: layered
order: 3
level: 1
level_name: Foundations
category: Code organisation
one_liner: Code is stacked in layers — screens, business rules, data access, database — each talking only to the layer below.
analogy: A restaurant — waiter, chef, storekeeper, storeroom. Each only talks to the next person.
---

# Layered (N-Tier) Architecture

## What it means
Imagine a restaurant. A waiter takes your order. A chef decides how to cook it. A storekeeper fetches ingredients. A storeroom holds everything. Each person has one job, and each only talks to the next person along. The waiter never wanders into the storeroom, and the storekeeper never decides what goes on the menu.

Layered architecture organises software the same way. The application is sliced into horizontal bands, each band has one responsibility, and **a band may only call the band directly beneath it**.

The classic arrangement has four:

- **Presentation** — what the user sees and touches: screens, controllers, API endpoints. It collects input and displays results. It makes no decisions.
- **Business logic** — the rules. "Orders above ₹500 get free delivery." "A claim cannot exceed the policy limit." This is where the company's actual thinking lives.
- **Data access** — the code that reads and writes storage. Repositories, queries, mappers. The rest of the app never writes SQL.
- **Domain (entity) layer** — the business objects themselves: `Order`, `Customer`, `Policy`. They carry both the data and the behaviour that belongs to it. Smaller systems fold this into the business layer; larger ones keep it separate so the core concepts stay coherent.

Two words get used interchangeably and shouldn't be. A **layer** is a logical grouping of code. A **tier** is a physical machine it runs on. You can have four layers running on one laptop — four layers, one tier. "N-tier" usually means the layers have also been separated onto different machines, which is what lets you scale them independently.

This is the most widely used structure in business software, and the reason is not elegance — it is **predictability**. Any developer joining any layered project on any team can guess which file to open from the name of the bug. That is worth an enormous amount over a ten-year codebase.

## Architecture diagram
```mermaid
flowchart TB
    P["<b>Presentation layer</b><br>screens · controllers · API endpoints<br><i>collects input, displays results</i>"]
    B["<b>Business logic layer</b><br>rules · calculations · workflow<br><i>decides what should happen</i>"]
    D["<b>Data access layer</b><br>repositories · queries · mappers<br><i>reads and writes storage</i>"]
    DB[("<b>Database</b><br>persistent storage")]
    E["<b>Domain entities</b><br>Order · Customer · Policy<br><i>shared business objects</i>"]
    P --> B --> D --> DB
    B -.- E
    D -.- E
```
**Explanation:** Four bands and one rule.

- **The solid arrows only ever point down.** Presentation calls Business; Business calls Data access; Data access talks to the database. Nothing calls upward, and nothing skips a band. A controller that opens a database connection has broken the architecture, even if it works.
- **Each band is replaceable from above.** Swap the web UI for a mobile API and only Presentation changes, because the layers underneath never knew which one was calling them.
- **Domain entities sit to the side,** connected by dotted lines rather than arrows, because they are not a step in the call chain — they are the vocabulary the middle bands share. An `Order` object is created in the business layer and persisted by the data layer; both speak about the same thing.
- **The database is at the bottom, not the centre.** This is the detail that [Hexagonal](/architectures/hexagonal), [Onion](/architectures/onion) and [Clean](/architectures/clean) later object to: everything above ultimately depends on it.

**What to notice:**
- **There is no arrow from Presentation straight to the database, and that missing arrow is the architecture.** Every shortcut anyone is ever tempted to take would be drawn as a line that is not here. When you review this codebase, you are really checking that nobody has added one.
- **Nothing points back up, even though results obviously travel back to the user.** The arrows are *dependencies*, not data flow — they record who is allowed to know about whom. Reading them as "the journey of a request" is the single most common misreading of a layered diagram.
- **The dotted lines carry no arrowheads.** Direction would be meaningless: the business layer and the data layer both speak `Order`, neither owns it. A line with a head means "depends on"; a line without one means "shares a vocabulary with".
- **Domain entities touch Business and Data access, but not Presentation.** The screen is not supposed to hand a raw `Order` to a template — it receives what it needs to display. The moment entities reach the top band, a change to a database column starts breaking web pages.
- **The database is drawn as a cylinder, not a band.** It is the one box in the picture you do not write. Everything above it ultimately depends on it, which is exactly the dependency [Hexagonal](/architectures/hexagonal), [Onion](/architectures/onion) and [Clean](/architectures/clean) exist to invert.

**What a layer buys you individually:** the presentation layer can be scaled out behind a load balancer without touching the rules; the business layer can be reused by a web app, a mobile API and a nightly batch job; the data access layer can switch database vendors without the rules noticing — provided nobody cheated.

## Layer-by-layer: "Place an order" flowing through the layers
```mermaid
sequenceDiagram
    participant UI as Presentation · OrderController
    participant BL as Business · OrderService
    participant DA as Data access · OrderRepository
    participant DB as Database
    UI->>BL: placeOrder(cart)
    Note over UI: no rules here — just<br>collect and hand over
    BL->>BL: check stock, apply discount, total
    BL->>DA: save(order)
    DA->>DB: INSERT INTO orders
    DB-->>DA: OK
    DA-->>BL: saved order
    BL-->>UI: order confirmation
```
**Explanation:** This is the **Controller → Service → Repository** pattern you will recognise from Spring Boot, ASP.NET and Django. Follow the request down and the answer back up, and notice that each participant only ever talks to its neighbour.

**Why this matters:** the diagram shows both the strength and the weakness in one picture.

The strength is that each band is **independently testable and independently changeable**. You can test the discount rule by calling `OrderService` with a fake repository. You can change the SQL without reopening the rules.

The weakness appears the moment you ask *who depends on whom*. `OrderService` needs `OrderRepository` in order to compile. So the business rules depend on the data layer — which means a change to how orders are *stored* can force a change to the code that decides what an order *means*. That is backwards: storage is a technology decision, order rules are a business decision, and the less important one is in charge.

**Three failure modes to watch for:**
- **The sinkhole.** A request passes through a layer that adds nothing — a service method that just calls the repository and returns. That layer is pure cost. Either give it a job or let the request skip it.
- **Leaking the database shape upward.** If the object the UI renders is the same class that maps to a table, renaming a column becomes a front-end change. Translate at the boundary.
- **The god layer.** After a few years the business layer is usually the biggest and least understood part of the system, because every rule that did not obviously belong anywhere else was put there.

## Real-world example (in plain words)
**A company's HR and payroll portal.** Employees log in and view payslips (presentation). The system calculates gross pay, tax, provident fund and leave balance (business). Records are read from and written to the HR database (data access). `Employee`, `Payslip` and `LeaveRequest` are the domain entities every layer talks about.

When the government changes a tax slab, exactly one layer changes. When the company rebrands and the portal is redesigned, exactly one layer changes. Those two facts are why this structure survives in enterprises for decades.

**A second example — the same rules, three front doors.** A bank's layered core serves a branch teller application, an internet banking site and a call-centre tool. All three presentation layers sit on top of one business layer, so "how overdraft interest is calculated" has one implementation. Add a mobile app and you add a presentation layer, not a copy of the rules.

**Where it shows its age.** The same bank wants to move from an on-premise Oracle database to a cloud database. In theory only the data access layer changes. In practice, fifteen years of small cheats — a controller running a quick query, a service referencing a database-specific type — mean the change touches hundreds of files. Layered architecture does not enforce its own rule; teams do.

## Purpose & use cases
**Good fit**
- **Standard business applications** — forms, lists, approvals, reports. The overwhelming majority of internal software.
- **Teams new to architecture.** It is the most widely understood structure in the industry, so onboarding is fast and contractors arrive already knowing the shape.
- **Systems with long lifespans and changing staff**, where "a new developer can guess where things go" is worth more than theoretical purity.
- **When each tier needs different scaling** — many web servers, one database — and you can deploy the layers on separate machines.

**Not a good fit**
- **Complex business rules that must outlive the technology.** If the rules are the most valuable thing you own, they should not depend on your database driver. Use [Hexagonal](/architectures/hexagonal), [Onion](/architectures/onion) or [Clean](/architectures/clean).
- **Systems that expect to swap databases or frameworks** — the downward dependency makes that expensive.
- **Very large systems with many teams**, where one shared business layer becomes a contention point everybody has to queue for.

**Signs it is still working:** developers agree where new code goes without debate; you can change the UI without touching rules; a tax change is a one-layer change.

**Signs of strain:** the business layer has become a dumping ground of thousand-line "service" classes; you cannot test a pricing rule without starting a database; the same query appears in three places. Each of those is a cue to look at Level 2, which keeps the layered idea but reverses the direction of the dependency.

## Design principles
**The business scenario.** A mid-sized insurer runs a policy administration system — quotes, policies, renewals, claims. Twelve developers, a ten-year horizon, and regulators who change the rules every April. They are not trying to be clever; they need a structure that a rotating team can maintain safely. These are the habits that decide whether it stays maintainable or becomes the thing everyone is afraid to touch.

- **Define each layer's responsibility, in writing.** "Presentation collects and displays. Business decides. Data access persists." The moment a controller calculates a premium, the boundary is gone — and it will happen quietly, in a hurry, before a release. Say it out loud so code review has something to point at.
- **Depend downward only, never upward or sideways.** Presentation may call Business. Business must never call Presentation. Two business services calling each other in a circle is how a layered system becomes untestable.
- **Talk through interfaces, not concrete classes.** `OrderService` should depend on an `IOrderRepository`, with the real implementation injected at startup. This is **dependency injection**, and it is what lets you test the premium calculation with a fake repository instead of a database. It is also the single cheapest step toward the Level 2 styles if you later need them.
- **Translate at every boundary.** The object the database returns is not the object the API returns. Mapping feels like busywork for the first month and saves you for the next nine years, because a column rename stops being a front-end change.
- **Do not let a layer exist without a job.** If the service method only forwards to the repository, you have a sinkhole. Delete it or give it the validation it should have been doing.
- **Keep sensitive decisions in the business layer.** Authorisation, pricing and eligibility belong in one band, not scattered across controllers. For the insurer this is not tidiness — it is what makes an audit answerable, because there is one place that decides who may see a policy.
- **Scale tiers independently, and plan for it.** Put the presentation tier behind a load balancer, cache aggressively at the edge, and keep the business layer stateless so you can run many copies. The database is the one that will not clone easily; design assuming it is the bottleneck.
- **Log and handle errors at every layer, consistently.** A failure in the data layer should surface as a meaningful business error, not a raw SQL exception rendered to a customer. Agree the pattern once, apply it everywhere.

## How to explain it to a client
**The situation.** Your client is the insurer's operations director. She is not technical. She has been burned before: the last system took three weeks to change a premium rule, and the change broke the renewals screen. She wants to know how this will be different, and what she is buying.

**What to say:**

> "We are going to organise your system the way a well-run restaurant is organised. The waiter takes orders, the chef cooks, the storekeeper manages ingredients, and the storeroom holds stock. Each person has one job and talks only to the next one along. Nobody wanders into the storeroom to grab something themselves.
>
> In your system that means four separate parts. The screens your staff use. The rules that decide what happens — how a premium is calculated, who can approve a claim. The part that saves and retrieves records. And the storage itself.
>
> Here is what that buys you. When the regulator changes a rule in April, we change the rules part. We do not touch your screens, so your staff see no difference and we do not have to retest everything they do. When you want the portal redesigned, we change the screens and the rules stay exactly as they are — so a cosmetic change cannot alter what a customer is charged.
>
> It also means we can grow the parts that need growing. If renewals season triples your traffic, we add capacity to the screens without rebuilding anything else.
>
> The honest trade-off: this structure ties your business rules fairly closely to the database you have chosen. That is fine while the database stays — and if you ever decide to move to a different one, that will be a real project rather than a small change. If you think that is likely in the next few years, there is a more defensive way to build it, and it costs a bit more up front. For a system like yours, where the rules change often and the database does not, this is normally the right trade."

**If she asks "why did the last one take three weeks?"** — "Because the rules were mixed into the screens. Changing one meant touching the other, which meant retesting everything. Separating them is precisely what stops that."

**If she asks "what will go wrong?"** — "The structure does not enforce itself. Under deadline pressure someone will put a rule in a screen because it is quicker that day. We prevent that with code review and automated checks, and you should expect us to push back on 'just this once' — that is the discipline you are paying for."
