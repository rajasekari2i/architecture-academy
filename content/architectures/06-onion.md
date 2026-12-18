---
title: Onion Architecture
slug: onion
order: 6
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Code is arranged in rings around the business model; every dependency points inward.
analogy: A castle with walls — the treasure is in the centre, guarded by rings of walls.
---

# Onion Architecture

## What it means
Proposed by Jeffrey Palermo, Onion Architecture arranges code in **concentric rings**, with the business model at the centre and technology at the outer edge. It grew directly out of Domain-Driven Design: the idea that software for a complex business should be built around a model of that business, not around the database it happens to use.

There is exactly one rule, and everything else follows from it:

> **Inner rings never know about outer rings.** Outer rings may use inner rings; never the reverse.

Think of a **castle**. The treasure sits in the centre keep. Rings of walls surround it. Visitors — the UI, the database, external systems — stay on the outside and reach inward through gates. The treasure never travels out to meet them.

The rings, from the centre outward:

1. **Domain model (entities)** — the business concepts themselves. An `Order` with an id, an address, line items and pricing, *and* the behaviour that belongs to it: add an item, calculate pricing, validate itself. These are the words your business actually uses, written in code, with no database or web framework anywhere near them.
2. **Domain services** — business rules that involve several objects and do not belong to any single one. Calculating a premium. Working out tax across an order. These are *not* CRUD wrappers; they are where genuinely complex rules live.
3. **Application services (use cases)** — the steps the application performs. "Create an order" means: compute the price, check availability, save it, notify the customer. Application services **orchestrate**; they contain no business rules of their own.
4. **Outer ring** — everything technical: the web API, database repositories, message queues, file storage, external services, and the tests.

The distinction between rings 2 and 3 is the one teams most often get wrong, and it is worth stating plainly. **Domain service = what the business decides. Application service = what order things happen in.** Pricing logic belongs in the domain service. "Price it, then check stock, then save, then email" belongs in the application service.

Why go to this trouble? Because the centre changes for business reasons and the edge changes for technical ones, and those happen on completely different schedules. Regulations change in April. Your message broker changes when a contract expires. Keeping them in separate rings means neither drags the other along.

## Architecture diagram
<svg viewBox="0 0 760 620" xmlns="http://www.w3.org/2000/svg" class="rings" role="img" aria-label="Four concentric circles. The Domain Model is the solid centre, holding Policy, Customer and Claim. Around it the Domain Services ring, then the Application Services ring, then the outer ring holding infrastructure, UI and tests. An arrow from outside the outermost ring points inward towards the centre, labelled: every dependency points inward.">
<circle class="rings__band" data-depth="0" cx="380" cy="300" r="290" />
<circle class="rings__band" data-depth="1" cx="380" cy="300" r="230" />
<circle class="rings__band" data-depth="2" cx="380" cy="300" r="170" />
<circle class="rings__centre" data-depth="3" cx="380" cy="300" r="110" />
<text class="rings__ring" x="380" y="40" text-anchor="middle">Infrastructure · UI · Tests</text>
<text class="rings__sub" x="380" y="58" text-anchor="middle">Web UI · repositories · brokers · tests</text>
<text class="rings__ring" x="380" y="100" text-anchor="middle">Application Services</text>
<text class="rings__sub" x="380" y="118" text-anchor="middle">IssuePolicy · FileClaim · RenewPolicy</text>
<text class="rings__ring" x="380" y="160" text-anchor="middle">Domain Services</text>
<text class="rings__sub" x="380" y="178" text-anchor="middle">PremiumCalculator · ClaimValidator</text>
<text class="rings__core" x="380" y="292" text-anchor="middle">Domain Model</text>
<text class="rings__coresub" x="380" y="316" text-anchor="middle">Policy · Customer · Claim</text>
<text class="rings__coresub" x="380" y="336" text-anchor="middle">no framework imports here</text>
<path class="rings__arrow" d="M58 540 L246 410" marker-end="url(#onion-arrow)" />
<text class="rings__sub" x="30" y="566">every dependency points inward</text>
<defs><marker id="onion-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="rings__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation (from centre outward):**
1. **Domain Model** — the core business objects and their rules (e.g. a Claim cannot exceed the Policy limit). Plain objects: no annotations, no framework, no SQL.
2. **Domain Services** — business logic that spans several objects, where no single object owns the rule (e.g. calculating a premium from a policy, a customer and a risk table).
3. **Application Services** — the use cases: the order the steps happen in, using the inner rings to do the work.
4. **Outer ring** — UI, database code, file storage, external APIs and tests.

**What to notice:**
- **The rings are about dependency, not call order.** A request physically enters from the outside and travels in; the *source code* references only ever point the other way. That is what the arrow means, and it is the only rule of the style.
- **Reading inward is reading toward stability.** The centre changes when the business changes; the outer ring changes when technology changes, which is far more often. Regulations change in April; your message broker changes when a contract expires. Separate rings mean neither drags the other along.
- **Rings 2 and 3 are the ones teams get wrong**, so it is worth saying plainly: **a domain service is what the business decides; an application service is what order things happen in.** Pricing logic belongs in the domain service. "Price it, then check stock, then save, then email" belongs in the application service.
- **Tests live in the outer ring** alongside infrastructure, because a test is just another outside caller.
- **Data changes shape at every boundary.** The JSON an API receives is not the entity the domain works with, and neither is the row the database stores — DTOs at the edge, entities in the centre, translated on the way through. Letting a database row travel all the way to the centre is the most common way an onion quietly collapses.

## Layer-by-layer: the dependency rule
```mermaid
flowchart LR
    UI["UI / API"] --> APP["Application Services"]
    INFRA["Infrastructure<br>SQL repository"] --> IFACE["Repository interface<br>declared in the inner ring"]
    APP --> DOM["Domain Services"] --> MOD["Domain Model"]
    APP --> IFACE
```
**Explanation:** The inner ring defines an *interface* ("I need a way to save a policy"). The outer ring *implements* it with real SQL. This is called **dependency inversion**: the database depends on the business, not the business on the database. Compare with Layered architecture, where the business layer depends on the data layer.

**Why this matters:** this diagram is the moment Layered architecture gets corrected.

In a Layered system the arrow runs Business → Data Access, so the rules depend on storage. Here the interface is *declared in the inner ring* and *implemented in the outer one*, so at compile time the arrow runs Infrastructure → Domain. The request still flows outward at runtime; the dependency points inward. A dependency-injection framework such as Spring connects the interface to its implementation when the application starts.

**Follow one real request — "create an order":**
1. The **API** receives JSON and converts it to a request object. It decides nothing.
2. The **application service** orchestrates: ask the domain service for the price, check availability, save the order, send a notification. It contains no rules — only sequence.
3. The **domain service** computes pricing, discounts and tax. This is a genuine business decision and it lives here.
4. The **domain model** validates itself — an `Order` knows that it cannot have zero items, and an `Address` knows what makes it valid.
5. Saving happens through a **repository interface** declared alongside the domain. The SQL implementation sits in the outer ring and is injected at startup.

Swap PostgreSQL for MongoDB, or RabbitMQ for ActiveMQ, and only step 5's implementation changes. Steps 1–4 do not know it happened.

**The warning sign:** if your application services are full of `if` statements about business policy, the rules have leaked outward and your domain model is **anaemic** — rings drawn correctly, centre hollow.

## Real-world example (in plain words)
**An insurance company's policy system.** The rules for calculating premiums and approving claims are complex and change because of **regulation**, not technology. With Onion they sit in the centre. When the company moves from an on-premise SQL Server to a cloud database, only the outer ring changes. Onion is especially popular in .NET enterprise projects for exactly this reason.

**A second example — the April problem.** A pensions provider must change contribution rules every April because the law changes. Those edits land in the centre, where they touch no SQL, no HTTP and no serialisation code. The *risk* of the change is therefore proportional to the rule being changed, not to the size of the system. Their regression testing shrinks from "test everything" to "test the contribution rules", which is the difference between a two-week release and a two-day one.

**A third example — what portability actually looks like.** The same provider is told by procurement that the message broker contract is not being renewed and they have six months to move from RabbitMQ to ActiveMQ. Because publishing is behind an interface declared in the inner ring, the work is a new implementation class and a wiring change. The pension rules are not opened, so they do not need re-approval from the compliance team — which is usually the longer pole than the code.

**Where it goes wrong in practice.** A team adopts the folder structure, then puts the ORM entity classes in the centre because "they're the domain objects, aren't they?" Now the centre depends on the ORM, the whole point is lost, and the architecture diagram is a lie that passes code review.

## Purpose & use cases
**Good fit**
- **Enterprise applications with rich, complex business rules** — insurance, banking, pensions, healthcare, logistics.
- **Long-lived systems where technology will change but the rules must stay stable.** If you expect to still be running this in ten years, the centre will outlive your current database.
- **Teams practising Domain-Driven Design** — Onion is essentially DDD's layering drawn as rings.
- **Regulated industries**, where being able to show *where* a rule lives, and that it is tested independently of infrastructure, is worth real money at audit time.

**Not a good fit**
- **Simple data-entry applications.** If the system is mostly forms over tables, the rings are ceremony; use [Layered](/architectures/layered).
- **Small teams under heavy time pressure with little business logic** — you pay the structure cost immediately and collect the benefit years later.
- **Throwaway or short-lived projects.**

**Signs it is working:** the domain project compiles with no reference to a database library or web framework; you could delete the outer ring and still have something meaningful left; a regulatory change is a centre-only change.

**Signs of strain:** an **anaemic domain model** — entities that are only getters and setters while all the logic sits in application services. The rings are drawn correctly but the centre is hollow, which means you are paying for the structure without getting the benefit. The other tell is application services thick with business conditionals.

## Design principles
**The business scenario.** A health insurer runs claims adjudication. The rules are genuinely complex — policy limits, exclusions, waiting periods, co-pay calculations, network versus non-network rates — and they change when regulation changes or when a new product launches. Meanwhile the technology underneath is churning: they are moving from on-premise SQL Server to a cloud database, replacing their message broker, and exposing a new partner API. Their problem is that today every one of those technical changes forces re-testing of the adjudication rules, and re-testing adjudication means involving the compliance team.

- **The dependency rule, enforced not merely intended.** Inner rings never reference outer ones. Put the domain in its own project or module so the compiler enforces it; an architecture maintained only by good intentions erodes within a year.
- **Keep the domain model framework-free.** Entities contain business rules and plain language — not database annotations, not serialisation attributes, not a base class from your ORM. For the insurer this is the difference between "the cloud migration touches the adjudication rules" and "it doesn't".
- **Declare interfaces inward, implement them outward.** The inner ring says "I need a way to save a claim"; the outer ring provides the SQL. That inversion is the whole mechanism, and it is what makes the broker swap a wiring change rather than a rules change.
- **Application services orchestrate; domain services decide.** "Price it, check eligibility, save it, notify" is orchestration. "A claim within the waiting period is declined" is a decision. Keeping these apart is what stops rules scattering into plumbing — and it means a compliance reviewer can be pointed at one place.
- **Model behaviour, not just data.** If `Claim` is only fields and all the logic sits in services, you have an anaemic model. The test: can a domain expert read the entity and recognise their business? If it reads like a database table, it is one.
- **Change shape at every boundary.** API DTOs at the edge, entities in the centre, persistence objects at the database. Mapping feels like busywork and is exactly what stops a column rename propagating into the adjudication rules.
- **Treat infrastructure as replaceable, and prove it.** Keep a second implementation of at least one important port — an in-memory repository used by tests. If the suite runs green with no database, the rings are real.
- **Minimise coupling between rings; maximise cohesion within a use case.** Everything needed to adjudicate a claim should be reachable together; nothing about adjudication should require knowing how claims are stored.

## Hexagonal vs Onion vs Clean
All three share the same heart: **business logic in the centre, technology at the edge, dependencies pointing inward.** Hexagonal talks in "ports and adapters", Onion in "rings", and Clean adds named layers like "use cases". Learn one well and the others feel familiar.

## How to explain it to a client
**The situation.** Your client is the insurer's Head of Claims. She is not technical and does not want to be. What she knows is that last year a database upgrade — nothing to do with her department — triggered a full re-validation of adjudication, cost her team three weeks of regression testing, and delayed a product launch. She wants to know why a technology change touched her rules at all.

**What to say:**

> "Think of your system as a castle. The treasure — the rules that decide what a claim is worth, who is covered, what is excluded — sits in the keep at the very centre. Around it are rings of walls. The outside world lives beyond the outer wall: your database, your messaging system, your partner portal, your staff screens.
>
> The one rule is that the treasure never leaves the keep, and it never learns anything about what is outside. The outside reaches in through gates, but the centre does not reach out.
>
> What that means for you in practice is this. When IT replaces the database, they are working outside the outer wall. The adjudication rules are not opened, not edited, not recompiled — so they do not need re-validating, and your team does not lose three weeks. When the regulator changes a waiting period in April, the opposite is true: we change something in the keep, and that is a small, well-understood piece of work that your compliance reviewer can read.
>
> The value to you is that **the two kinds of change stop being tangled together**. Technology changes become IT's problem. Rule changes become yours. Today every change is everybody's problem, which is why everything takes a quarter.
>
> The trade-off I should be straight about: this costs more to set up, and it adds some translation work — the data gets reshaped as it moves between the outside and the centre. On a simple system that would be wasted effort. On yours, where the rules are the product and the technology underneath is being replaced piece by piece, it pays for itself the first time you avoid a regression cycle like last year's."

**If she asks "how do I know the rules are really separate?"** — "Because we can run the entire adjudication test suite with no database, no messaging and no network at all. If that passes, the rules genuinely do not depend on any of it. We can show you that running, and we can put it in front of your auditor."

**If she asks "what will slow us down?"** — "Early on, adding a simple field takes a few more steps than it would in a quick-and-dirty system, because we reshape data at each boundary. That cost is real and it is front-loaded. What you buy is that the hundredth rule change is as safe as the first."
