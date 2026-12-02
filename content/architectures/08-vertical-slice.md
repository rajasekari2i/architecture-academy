---
title: Vertical Slice Architecture
slug: vertical-slice
order: 8
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Organise code by feature — each feature contains everything it needs, top to bottom.
analogy: A slice of layered cake — every slice contains every layer.
---

# Vertical Slice Architecture

## What it means
Most backend code is filed by **what kind of code it is**. All the controllers live together, all the services live together, all the repositories live together. It looks tidy in the folder tree — and then you get a ticket.

The ticket says "let customers apply a coupon at checkout". To do it you open the domain folder to add a rule, the infrastructure folder to add a table and a repository, the application folder to add a use case and some DTOs, and the presentation folder to add an endpoint. Four folders, four files, one feature. You spend more effort *coordinating across boundaries* than solving the actual problem — and every one of those folders also contains code for twenty other features you might accidentally break.

Vertical Slice turns the filing system ninety degrees. Instead of grouping by technical type, you group by **feature**. "Apply Coupon" becomes one folder containing its endpoint, its rules, its validation and its database access — everything that feature needs, top to bottom. The ticket now has one place to go.

The name comes from how it looks on a diagram. Layered architecture cuts a system horizontally, and each cut is a technical concern. Vertical Slice cuts it top to bottom, and each cut is a thing the business asked for.

There is a deeper idea underneath, and it is worth stating plainly:

> **Layers exist to control coupling. Slices exist to maximise cohesion.**

**Coupling** is how much one piece of code depends on another. **Cohesion** is how much the code in one place belongs together. Layers are very good at the first and quietly terrible at the second — everything about "Apply Coupon" is scattered across the building. Slices make the opposite trade: everything about one feature sits together, and the price is that two slices may each contain something similar.

That trade is the whole architecture. If you want one canonical implementation of every concept, this is the wrong style. If you want a feature to be understandable, changeable and deletable in one place, it is the right one.

## Architecture diagram
```mermaid
flowchart TB
    CORE["<b>Core</b> — the application shell<br>composition root · routing · middleware · layout"]
    S1["<b>Place Order</b><br><br>endpoint<br>rules<br>data access"]
    S2["<b>Cancel Order</b><br><br>endpoint<br>rules<br>data access"]
    S3["<b>Apply Coupon</b><br><br>endpoint<br>rules<br>data access"]
    SHARED["<b>Shared</b> — infrastructure any slice may use<br>database context · cache · logging · message bus"]
    CORE --> S1 & S2 & S3
    S1 & S2 & S3 --> SHARED

    classDef slice fill:#131F45,stroke:#7C9CFF,stroke-width:2px,color:#FFFFFF
    class S1,S2,S3 slice
```
**Explanation:** This is a three-band structure, and the bands are not layers in the traditional sense — they are about *who may depend on whom*.

- **Core** is the shell the framework needs: where the app starts up, how requests are routed, what middleware runs, what the page layout is. It knows about every slice because it has to wire them up. It holds no business rules.
- **Slices** are the middle band and the point of the whole style. Each one is a complete feature — its own endpoint, its own rules, its own queries. A slice is allowed to be as simple or as elaborate as its own problem requires: a read-only screen can be one SQL query, while a complex workflow can have a rich domain model next door.
- **Shared** is infrastructure that genuinely belongs to no single feature: the database context, caching, logging, the message bus.

**The two rules that make it work:**
1. **Dependencies flow downward only** — Core may reference slices, slices may reference Shared. Never upward.
2. **Never sideways.** There is deliberately no arrow between the slice boxes. The moment `Apply Coupon` imports a class from `Place Order`, the slices are welded together and you are back to where you started.

**A common trap:** developers arriving from Hexagonal or Clean see a folder called "Core" and fill it with domain rules, value objects and services, because that is what Core means there. Here it means the opposite — Core is framework plumbing, and business rules belong *inside the slice that needs them*. Expect to correct this in review for a while.

## Layer-by-layer: horizontal vs vertical
```mermaid
flowchart LR
    subgraph H["Layered — folders by technical type"]
        direction TB
        H1["Controllers/<br>every feature's endpoint"]
        H2["Services/<br>every feature's rules"]
        H3["Repositories/<br>every feature's queries"]
    end
    subgraph V["Vertical Slice — folders by feature"]
        direction TB
        V1["PlaceOrder/<br>endpoint · rules · query"]
        V2["CancelOrder/<br>endpoint · rules · query"]
        V3["ApplyCoupon/<br>endpoint · rules · query"]
    end
```
**Explanation:** The same six pieces of code, filed two different ways.

On the left, adding "Apply Coupon" means opening three folders and adding one file to each. Those three files are the only ones that matter to you, and they are surrounded by code for every other feature in the system. On the right, you add one folder.

**Why this matters:** think about what each arrangement makes *easy*, because that is what an architecture really decides.

Layered makes **reuse** easy. One discount rule, one place, used by everything. It makes **change** hard, because change is spread out.

Vertical Slice makes **change** easy. One feature, one folder — and you can hand that folder to a new developer and they will understand the whole feature in an hour. It makes **reuse** harder, because nothing structurally stops the same rule being written twice.

There is a useful self-check here. If you find that a lot of code has to be shared between slices, that is usually not a signal to build a bigger shared layer — it is a signal that **the boundaries were drawn in the wrong place**.

## Real-world example (in plain words)
**An online learning platform.** The business talks about "course offering", "student management" and "enrollment". Those are the slices — not `CourseController`, `CourseService` and `CourseRepository`.

A developer is asked to change how enrollment handles a waiting list. They open `Enrollment/`, and everything is there: the endpoint students call, the rule about seat limits, the query that counts enrolments. They change it, they test it, they ship it. They never open another folder, so they cannot break course offering by accident.

**The part most people underestimate: deleting features.** Businesses change their minds. In layered code, removing "gift vouchers" means hunting through the controllers folder, the services folder, the repositories folder, the DTO folder and the test folders, and you will still be finding stray references a year later. With slices you delete one directory and the feature is gone.

**Where it struggles.** The same platform later adds tax calculation, which is genuinely needed by enrolment, by invoicing and by refunds. There is no single obvious slice that owns it. Teams that handle this well push it into the shared band or extract a proper domain model; teams that do not end up with three slightly different tax calculations that disagree at the worst possible moment.

**Where you have probably already seen it.** Angular and React projects are overwhelmingly organised this way — a folder per feature containing its component, its state and its API calls. Front-end work adopted this long before backends did, partly because front-end features rarely have deep shared domain rules.

## Purpose & use cases
**Good fit**
- Applications made of many **independent features** — typical business APIs, admin tools, internal systems.
- Teams organised around **features or products** rather than technical specialisms.
- Codebases where **features are added and removed often**, so being able to delete a folder cleanly is worth real money.
- Front-end applications, where this is already the norm.
- Products where **different features deserve different sophistication** — a plain query for a report, a rich domain model for pricing.

**Not a good fit**
- Systems whose value is a **deep, shared set of business rules** — a pricing engine, an insurance underwriter, a ledger. Those rules want one home, which is what [Clean](/architectures/clean) and [Onion](/architectures/onion) provide.
- Teams without the discipline to review boundaries. Nothing in the structure prevents a slice from quietly importing another, and the result is a "big ball of mud" with better folder names.
- Very small applications, where any organising principle works.

**Signs it is working:** a feature's pull request touches one folder; a new developer ships their first change in days; removing a feature is a single deletion.

**Signs of strain:** the same business rule is appearing in several slices and they have started to disagree; one bug fix has to be applied in four places; the shared band is growing faster than the slices. Any of those means it is time to extract a real domain model — not to add more shared helpers.

## Design principles
**The business scenario.** A 25-person team runs an internal operations platform for a logistics company. Forty-odd features — book a shipment, track a parcel, raise a claim, approve a refund, generate a customs document. Requests arrive from different departments as "change how claims work", never as "change the service layer". Two developers kept colliding in the same `ShipmentService.cs`, and a fix to refunds broke claims twice in one quarter. They moved to slices.

- **Organise by feature, not by technical type.** The folder is `RaiseClaim/`, containing its endpoint, its handler and its queries. The test of a good slice name is that someone in the claims department would recognise it.
- **Slice around a complete business capability.** This is the hardest decision and the one people get wrong. Slicing per *action* ("CreateClaim", "UpdateClaim", "ListClaims") gives slices so thin that everything has to be shared. Slicing per *entity* fails because real capabilities span entities. Slice around the **feature** — the thing a stakeholder can name, prioritise and sign off.
- **Couple tightly inside a slice, never between slices.** Inside `RaiseClaim/`, the handler can call the query directly; that is fine, they ship together. Across slices, nothing. When claims genuinely needs shipment data, it reads it through the shared database context read-only, or it reacts to an event — it does not call into the shipment slice.
- **To make another slice *do* something, publish an event.** When a claim is approved, the claims slice publishes `ClaimApproved`. The refunds slice subscribes and reacts. Neither knows the other exists, which is what keeps them independently changeable.
- **Do not abstract until the third repetition.** Two slices with similar code is usually cheaper than an abstraction that fits neither. Extract when the same logic genuinely appears a third time, and extract it deliberately — into the shared band or a real domain model.
- **Enforce the direction of dependencies.** Core may reference slices; slices may reference Shared; nothing goes upward or sideways. If the team is disciplined, folders are enough. If it is not, separate projects turn "please don't" into a compiler error.
- **Keep the shared band honest.** It is for infrastructure, not for business rules. Every time a rule drifts into Shared, every slice becomes coupled to it, and the architecture quietly becomes layered again with extra steps.

## How to explain it to a client
**The situation.** Your client runs that logistics platform. Their complaint is not performance — it is that everything takes longer than it should. A small change to claims needs a week, a regression test of the whole system, and still broke refunds last month. They want to know why "a simple change" is never simple.

**What to say:**

> "Right now your system is organised the way a hospital files records by document type — all the X-rays in one room, all the prescriptions in another, all the discharge notes in a third. It is very tidy, but when you want to deal with *one patient*, you have to walk to four rooms and take something from each. That is why a small change to claims touches four parts of the system, and why it is easy to disturb something unrelated on the way.
>
> We are going to refile it by patient. Everything about raising a claim — the screen, the rules, the data — goes into one folder named after that feature. When your claims team asks for a change, a developer opens one place, makes the change, and the rest of the system is untouched because they never went near it.
>
> Three things change for you. Changes get faster and safer, because they are contained. New developers become useful sooner, because they can learn one feature instead of the whole system. And when you retire a feature, we delete it cleanly instead of leaving dead code behind for years.
>
> The honest trade-off: because each feature is self-contained, two features may each have their own version of something similar. That is a deliberate choice — we are optimising for *changing things safely* rather than for having exactly one copy of everything. If a rule ever becomes genuinely shared and important — tax, say — we lift it out into one place on purpose. We just don't do that speculatively, because premature sharing is what tangled the current system."

**If they push back with "isn't duplication bad?"** — "Duplication is bad when it is accidental. Here it is a deliberate trade for independence, and we review for it. The alternative is what you have now: one shared piece of code that twenty features depend on, which is why nobody can change it without a full regression test."
