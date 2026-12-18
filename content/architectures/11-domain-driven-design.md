---
title: Domain-Driven Design (DDD)
slug: domain-driven-design
order: 10
level: 3
level_name: Thinking in business domains
category: Design approach
one_liner: Shape the software around the business — its language, its departments and its rules.
analogy: A hospital — each department has its own experts, vocabulary and records.
---

# Domain-Driven Design (DDD)

## What it means
Introduced by Eric Evans, DDD says something that sounds obvious and almost nobody does: **the structure of the software should mirror the structure of the business.**

Most large systems do not fail because the code is bad. They fail because the code describes something subtly *different* from what the business actually does. A model nobody in the business recognises cannot be checked by anyone in the business — so the gap between what the software believes and what the company does widens quietly, for years, until a release reveals it.

DDD's first and most important practice is therefore linguistic. Developers work alongside domain experts and use the **same words they use**, in conversation and in code. This is the **ubiquitous language**. If the business says "policy lapsed", the code says `policyLapsed` — not `statusFlag = 3`. Any place where you need a translation table between business words and code words is a place misunderstandings will hide.

The second big insight is that **the same word means different things in different parts of a business**. In a hospital, a "patient" at reception is a name, an ID and an insurer; in surgery it is a medical history and a blood group; in billing it is a set of invoices. Trying to build one universal `Patient` that serves everyone produces a class with sixty fields, most of them null most of the time, and rules guarded by flags. Instead DDD creates separate **bounded contexts** — like hospital departments — each with its own model and its own meaning for shared words.

DDD splits into two halves, and the distinction matters because teams routinely adopt only one:

- **Strategic design** — finding the boundaries. Which contexts exist, what each one means, and how they relate. This is the half that decides whether a system is maintainable.
- **Tactical design** — the building blocks inside one context: entities, value objects, aggregates, repositories, domain services, domain events, factories.

Teams that adopt only the tactical half end up with folders named after patterns and none of the benefit, because the boundaries were never drawn. It is the most common way to "do DDD" and get nothing from it.

**The vocabulary, in plain terms:**
- **Entity** — something with an identity that persists over time. Order #1042 is the same order tomorrow even if every field changes.
- **Value object** — defined only by its values, with no identity. ₹500 is ₹500; one instance is as good as another. Immutable by design.
- **Aggregate** — a cluster of objects treated as one unit for consistency, with one **root** as the only way in.
- **Repository** — loads and saves whole aggregates, hiding how storage works.
- **Domain service** — business logic that does not belong to any single object, like assigning a driver or calculating a premium.
- **Domain event** — a record that something business-significant happened: `RideRequested`, `OrderPlaced`.
- **Factory** — encapsulates the creation of a complex object so the rules of valid construction live in one place.

## Architecture diagram — context map
```mermaid
flowchart TB
    subgraph SALES["Sales context"]
        S1["Order, Cart, Price"]
    end
    subgraph INV["Inventory context"]
        I1["Stock item, Warehouse"]
    end
    subgraph SHIP["Shipping context"]
        SH1["Shipment, Parcel, Address"]
    end
    subgraph BILL["Billing context"]
        B1["Invoice, Payment"]
    end
    SALES -- "OrderPlaced event" --> INV
    SALES -- "OrderPlaced event" --> BILL
    BILL -- "PaymentReceived event" --> SHIP
```
**Explanation:** An online store is split into **bounded contexts**. "Product" means price and description in Sales, quantity and shelf location in Inventory, and weight and size in Shipping. Contexts communicate through clear contracts, often **domain events** such as "OrderPlaced". These boundaries later become modules or microservices.

**What to notice:**
- **Each box is a separate model, not a module of one model.** Sales and Shipping both have a "Product" and they are different classes with different fields, on purpose. Resisting the urge to unify them is the discipline.
- **The arrows are contracts.** `OrderPlaced` is a published fact, and anything downstream depends on that contract rather than on Sales' internals.
- **These boundaries are the cut lines.** Contexts are where a system can later be split into modules or services — which is why DDD comes before Microservices in this roadmap.

**How contexts relate is itself a design decision**, and giving it a name makes it reviewable. Two patterns you will meet constantly:
- **Shared kernel** — two contexts deliberately share a small piece of model. Powerful and dangerous: every change now requires both teams to agree, so keep it tiny or not at all.
- **Anti-corruption layer** — a translation layer that stops an external or legacy system's model leaking into yours. When integrating a thirty-year-old mainframe, this is what prevents its vocabulary from infecting your new domain.

## Layer-by-layer: building blocks inside one context
```mermaid
flowchart TB
    subgraph AGG["Aggregate: Order — one consistency boundary"]
        ROOT["Aggregate root: Order"]
        L1["Entity: OrderLine"]
        V1["Value object: Money"]
        V2["Value object: Address"]
        ROOT --> L1
        ROOT --> V1
        ROOT --> V2
    end
    REPO["Repository: loads and saves whole Orders"] --> AGG
    AGG -- "raises" --> EV["Domain event: OrderPlaced"]
    SVC["Domain service: PricingService"] --> AGG
```
**Explanation:**
- **Entity** — something with an identity that lasts over time (an Order with ID 1042).
- **Value object** — defined only by its values, no identity (₹500 is ₹500).
- **Aggregate** — a cluster of objects treated as one unit; outsiders talk only to its **root**, which protects the business rules (e.g., "you can't add items to a shipped order").
- **Repository** — saves and loads aggregates.
- **Domain event** — a record that something important happened.
- **Domain service** — business logic that doesn't belong to one object.

**Why this matters:** the aggregate is the idea that does the most work, and it is widely misunderstood as "a group of related classes". It is not. **An aggregate is a consistency boundary** — the set of things that must always be correct *together*, changed in one transaction.

Because every change goes through the root, the root can refuse illegal ones. You cannot add a line to a shipped order, because nothing outside can reach the lines directly. That is a business rule enforced by structure rather than by remembering to check.

**Keep aggregates small.** This is the practical guidance people most often ignore. One large aggregate covering half the business means every change to anything contends with every other change — and under load, that becomes lock contention and failed transactions. If `Customer` contains every order ever placed, two unrelated clerks editing two unrelated orders will block each other.

**The rule of thumb:** one transaction changes one aggregate. If a use case must change two, that is a strong hint they should communicate through a domain event and accept being eventually consistent — which is exactly how the context map above works.

## Real-world example (in plain words)
**Uber** has described reorganising its thousands of microservices into a smaller number of business **domains** — its "Domain-Oriented Microservice Architecture". That is DDD thinking applied at very large scale, and notably it was a *consolidation*: services had been cut without domain boundaries, and the fix was to find the boundaries afterwards.

**In plain words — an airline.** Booking, Check-in, Baggage, Loyalty and Crew Scheduling are different contexts. "Passenger" in Loyalty is about miles and tier status; in Check-in it is about a seat and a boarding pass. Keeping them separate is what stops one team's change breaking another's.

**A second example — insurance, and the sixty-field class.** "Claim" means a phone call and a description in First Notice of Loss; evidence, policy limits and a decision in Adjudication; an amount and a bank account in Payments. Model one universal `Claim` and you get a class where most fields are null most of the time, with rules guarded by status flags — and every team afraid to change it. Three bounded contexts, three small models, three teams that can move.

**A third example — the anti-corruption layer earning its keep.** A bank integrates a new digital product with a thirty-year-old core system whose model is built around account numbers and batch cycles. Without a translation layer, those concepts leak into the new product and it inherits the old system's constraints forever. With one, the new domain speaks its own language and the layer does the translating — and when the core is eventually replaced, only that layer changes.

**Where DDD is wasted.** A CRUD application with no interesting rules, or a project with no access to domain experts. Without someone who actually understands the business, there is nobody to build a ubiquitous language *with*, and you get ceremony instead of insight.

## Purpose & use cases
**Good fit**
- **Complex businesses with many rules** — banking, insurance, logistics, healthcare, airlines, trading.
- **Large systems with multiple teams**, where contexts give each team clear ownership and a defensible boundary.
- **Before designing microservices.** DDD is what tells you *where to cut*; splitting without it is the single biggest cause of distributed monoliths.
- **Long-lived products** where the business will evolve and the model must evolve with it.
- **Integrating with legacy systems**, where anti-corruption layers keep old models out of new code.

**Not a good fit**
- **Simple CRUD applications** without real business rules — the patterns cost more than they return.
- **Projects with no access to domain experts.** This is disqualifying, not inconvenient.
- **Small teams on short deadlines**, where strategic modelling time is not available.

**Signs it is working:** a business expert can read your model's names and recognise their own work; you can say which context owns a given concept without debate; new requirements usually land inside one context.

**Signs of strain:** one shared "core" model that every context imports — that is a single model with extra folders, not bounded contexts. Also watch for entities with no behaviour (the **anaemic model**), aggregates so large that transactions contend, and teams needing three meetings to agree what a word means — which is the ubiquitous language failing in real time.

## Design principles
**The business scenario.** A health insurer is rebuilding claims. Today there is one `Claim` class with 70 fields serving intake, adjudication, payments and fraud. Four teams share it, every change needs sign-off from all four, and releases have slowed to one a quarter. Separately, they are integrating a thirty-year-old policy administration system that cannot be changed. They have been told microservices will fix this; it will not, unless the boundaries are found first.

- **Speak one language, and let it be the business's.** If the claims department says "waiting period", the code says `waitingPeriod`. Where developers and experts use different words for the same thing, write down which one wins — and then actually rename the code. The ubiquitous language is maintained, not declared once.
- **Draw bounded contexts explicitly, and give each an owner.** Intake, Adjudication, Payments, Fraud. Each gets its own model of "claim" and its own team. For this insurer that single change is what unblocks releases, because a change to intake stops needing adjudication's approval.
- **Let aggregates define consistency boundaries, and keep them small.** A `Claim` aggregate in Adjudication holds what must be correct together to make a decision — not the payment history, not the fraud score. Those live elsewhere and arrive as events.
- **Protect invariants through the aggregate root.** "A claim cannot be approved above the policy limit" is enforced because nothing outside the root can change the decision. Structure beats vigilance.
- **Model behaviour, not just data.** If `Claim` is only getters and setters and all the logic sits in services, you have an anaemic model — DDD's shape without its benefit. The test: can an adjudicator read the entity and recognise their job?
- **Map how contexts relate, and name the pattern.** Is Payments downstream of Adjudication? Is there a shared kernel? Where is the anti-corruption layer? Writing it down makes coupling visible and arguable, instead of emergent.
- **Put an anti-corruption layer in front of the legacy core.** The thirty-year-old system's concepts stop at that boundary. This is what prevents the new claims model inheriting a model nobody can change — and it is what makes replacing the core later a contained project.
- **Communicate across contexts with events, not shared tables.** `ClaimApproved` is published; Payments reacts. Neither context reaches into the other's data. That is also exactly what makes a later split into services cheap.
- **Invest the strategic half first.** Finding boundaries is more valuable than any tactical pattern. A team that nails bounded contexts and writes plain classes will beat a team with perfect aggregates in the wrong places.

## How to explain it to a client
**The situation.** Your client is the insurer's COO. She knows releases have slowed from monthly to quarterly and that every change seems to need four teams in a room. She has been told by a vendor that microservices will fix it. She wants to know whether that is true and what you would do instead.

**What to say:**

> "Let me describe your hospital, because your software has the same problem.
>
> In a hospital, reception, surgery and billing all deal with 'the patient' — but they mean different things. Reception means a name, an ID and an insurer. Surgery means a medical history and a blood group. Billing means invoices. They each keep their own records, in their own language, and they coordinate by passing each other specific messages: 'this patient has been admitted', 'this procedure is complete'.
>
> Your claims system was built the other way. There is one definition of 'claim' that tries to serve intake, adjudication, payments and fraud simultaneously. It has seventy fields, most of them empty most of the time, and because all four teams depend on it, nobody can change anything without all four agreeing. That is why your releases went from monthly to quarterly — not because the work got harder, but because the coordination did.
>
> What I would do first is not technical. I would sit your claims experts with the developers and work out where the real boundaries are — where the language genuinely changes. Then each area gets its own model, its own team, and a clear contract with the others: when a claim is approved, that fact is announced, and payments reacts to it.
>
> What that gets you: **teams stop queueing**, because a change to intake no longer touches adjudication. **The model starts making sense to your staff**, because it uses their words. And when you do eventually split things into separate services — which you may well want to — you will be cutting along boundaries that already exist, rather than guessing.
>
> On the vendor's advice, I want to be direct. Microservices would not fix this; they would make it worse. If you split a tangled model into separate services, you get the same tangle with network calls between the pieces — all the operational cost, none of the independence. The boundaries have to come first. That is the work."

**If she asks "how long does finding the boundaries take?"** — "Weeks, not months, and it is mostly workshops with your own people rather than engineering. It is the cheapest part of this whole programme and the part that determines whether the rest works."

**If she asks about the old policy system?"** — "We build a translation layer in front of it. Its thirty-year-old vocabulary stops at that layer and never reaches the new claims model. That costs a little more now, and it is what lets you replace that system in five years without rewriting claims again."
