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
<svg viewBox="0 0 760 500" xmlns="http://www.w3.org/2000/svg" class="slices" role="img" aria-label="Four horizontal layers — UI, Application, Domain and Infrastructure — with a single vertical slice cutting down through all four of them.">
<text class="slices__tag" x="138" y="22" text-anchor="middle">New feature</text>
<rect class="slices__band" data-depth="0" x="10" y="40" width="740" height="96" rx="6" />
<rect class="slices__band" data-depth="1" x="10" y="148" width="740" height="96" rx="6" />
<rect class="slices__band" data-depth="2" x="10" y="256" width="740" height="96" rx="6" />
<rect class="slices__band" data-depth="3" x="10" y="364" width="740" height="96" rx="6" />
<text class="slices__layer" x="380" y="94" text-anchor="middle">UI</text>
<text class="slices__layer" x="380" y="202" text-anchor="middle">Application</text>
<text class="slices__layer" x="380" y="310" text-anchor="middle">Domain</text>
<text class="slices__layer" x="380" y="418" text-anchor="middle">Infrastructure</text>
<rect class="slices__cut" x="78" y="32" width="120" height="436" rx="8" />
<text class="slices__cutlabel" x="138" y="250" text-anchor="middle" transform="rotate(-90 138 250)">Vertical Slice</text>
</svg>

**Explanation:** The four bands are the layers a request passes through in almost any application — the screen or endpoint, the application service that coordinates the work, the domain rules, and the database and other infrastructure. A layered architecture treats each band as a separate project owned by everybody: one folder of controllers, one of services, one of repositories.

Vertical Slice turns the cut ninety degrees. **The orange column is one feature**, and it owns a piece of every band — its own endpoint, its own coordination, its own rules, its own queries. Adding a feature means adding a column, not editing four shared projects.

- **The bands do not disappear.** A slice still has a UI part and a data part; the separation of concerns is still there. What changes is where the boundary with *other features* sits.
- **The column is the unit of work.** One developer can build, test and delete it without opening anything another feature owns.
- **Only genuinely cross-cutting code stays horizontal** — the database context, logging, authentication, the message bus. Everything else lives in a column.

**What to notice:**
- **The slice crosses every band, and that is the whole idea.** In a layered application a single new field means editing the controller project, the service project and the repository project. Here it means editing one column.
- **Nothing is shared between columns.** The moment one feature imports a class from another, the two are welded together and you have a layered application again, just with the layers hidden inside feature folders.
- **Two slices may still read the same table.** Sharing *data* is normal. Sharing *code* is what this style refuses — each slice writes its own query.
- **A slice may be as thin or as thick as its problem deserves.** A read-only screen can be one SQL statement that touches no domain model at all, while a complex workflow next door has a rich one. Neither forces the other to change.

**A common trap:** developers arriving from Hexagonal or Clean look for a folder called Core or Domain to put the rules in, because that is what those words mean there. Here the rules belong *inside the slice that needs them*, and a shared Domain project quietly rebuilds the coupling the style exists to remove. Expect to correct this in review for a while.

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
