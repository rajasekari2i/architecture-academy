---
title: Tomato Architecture
slug: tomato
order: 8
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: A pragmatic, simplified take on Hexagonal and Clean — keep the business core separate, but skip "just in case" abstractions.
analogy: Renovating a house you own — keep the rooms well organised, but don't install adapters for appliances you'll never buy.
---

# Tomato Architecture

## What it means
Tomato Architecture was proposed by Java developer Siva Prasad Reddy as a **common-sense reaction** to over-engineered Hexagonal and Clean Architecture projects. It keeps their best idea — the business logic should not be mixed up with web, scheduling or command-line code — but rejects layers of interfaces added only "in case we change technology one day".

Its guiding ideas, in plain words:
- Do what is best for *your* software, not what is fashionable.
- Keep things simple; don't design for requirements you are only guessing about.
- Research your technology choices, pick the right ones, and **use them fully** instead of hiding them behind abstractions.
- Prove the system works **as a whole**, not just in isolated pieces.

Think of **renovating a house you own and plan to live in**. You keep the kitchen, bedrooms and wiring well organised. But you don't fit universal adapters in every socket in case you one day import appliances from five different countries. If that day comes, you'll change the sockets then.

The name is a joke: Hexagonal's six sides mean nothing, and there is already an Onion Architecture — so why not a Tomato?

## Architecture diagram
```mermaid
flowchart LR
    subgraph IN["Ways in — delivery"]
        W["Web controllers"]
        J["Scheduled jobs"]
        C["CLI commands"]
    end
    subgraph CORE["Application core — organised by feature"]
        F1["Orders feature: service + domain + repository"]
        F2["Payments feature: service + domain + repository"]
        F3["Customers feature: service + domain + repository"]
    end
    subgraph OUT["External services"]
        DB[("Database — used directly via the framework")]
        EXT["Third-party APIs — wrapped in one small client"]
    end
    W & J & C --> CORE
    F1 & F2 & F3 --> DB
    F2 --> EXT
```
**Explanation:**
- **Ways in** (web, scheduled jobs, command-line) only receive the request and call the core. Their technical details never leak into the core.
- **Application core** is split by **feature**, not by technical layer. Each feature folder holds its own business logic and data access.
- **Database** is used directly through the chosen framework (for example Spring Data JPA) — no extra "repository port" interface on top.
- **Third-party APIs** are wrapped in a small client class, so their quirks don't spread through the business logic.

## Layer-by-layer: Hexagonal vs Tomato for the same feature
Both keep the business logic in one place and out of the controller.

### Hexagonal — strict
```mermaid
flowchart TB
    H1["Controller adapter"] --> H2["PlaceOrder<br>input port interface"]
    H2 --> H3["PlaceOrder use case"]
    H3 --> H4["OrderRepository<br>output port interface"]
    H4 --> H5["JPA adapter class"]
    H5 --> H6[("Database")]
```

**Explanation:** Hexagonal adds interfaces at every boundary so any technology can be swapped.

### Tomato — pragmatic
```mermaid
flowchart TB
    T1["OrderController"] --> T2["OrderService<br>business logic"]
    T2 --> T3["OrderRepository<br>framework repository"]
    T3 --> T4[("Database")]
```

**Explanation:** Tomato removes those interfaces where a swap is unlikely, so there are fewer files to write, read and maintain.

**Testing differs too:** instead of mocking every dependency, Tomato encourages **integration tests with real dependencies**, such as a real database started in a container (tools like Testcontainers). Tests take a little longer but catch the problems that mocks hide.

## Real-world example (in plain words)
A **school fee management system** built with Spring Boot and PostgreSQL. The team chose PostgreSQL deliberately and has no plan to change it.
- With strict Hexagonal, every feature (Admissions, Fees, Timetable) would need input ports, output ports and adapter classes — dozens of extra files.
- With Tomato, each feature has a controller, a service with the fee rules, and a repository using the framework directly. The fee rules still live only in the service, so they are easy to find and test.
- The one external integration — the payment gateway — gets a small wrapper client, because external APIs change and are worth isolating.

The project's authors publish sample applications (including a Spring Boot demo and a URL-shortener) that follow this style.

## Purpose & use cases
**Good fit**
- Most business web applications and REST APIs with a settled technology stack.
- Monoliths and modular monoliths organised by feature.
- Teams that want clean separation without the ceremony of many interfaces.
- Projects where fast delivery and readable code matter more than theoretical replaceability.

**Not a good fit**
- Systems that genuinely need to swap vendors or support several (for example multiple payment gateways or databases per client) — Hexagonal's ports and adapters earn their cost there.
- Products that must run the same core through many very different channels or platforms.
- Teams that would read "pragmatic" as permission to mix business logic into controllers — the separation rules still apply.

## How to explain it to a client
**The situation.** Your client is the operations director of a schools trust, and she is not technical. The outgoing contractor told her the fee system was "properly architected". He also quoted **four weeks** to change how sibling discounts are calculated — one rule, in a system the trust has already paid for twice. Those two statements are, to her, obviously in tension, and she wants to know which one to stop believing. Her constraint is a September go-live and a budget that will not move.

**What to say:**

> "Think about renovating a house you own and intend to live in for the next ten years.
>
> You would absolutely keep it well organised. The wiring goes in the walls, not across the floor. The kitchen is a kitchen. When you want to change how the heating works, you know which room to go to. That part is not optional, and we are keeping all of it: **we'll keep your business rules organised in one clear place, separate from the screens and background jobs.**
>
> What you would *not* do is fit universal adapters to every socket in the house, in case you one day import appliances from five different countries. That costs money today, it clutters every room, and it guards against something you have no plan to do. If that day ever came, you would change the sockets then.
>
> That is the decision in front of us. The previous team fitted the adapters everywhere. They weren't careless — it's a respected approach, right for some systems. But it was built as though you were about to replace your database and launch on four new platforms, and you are doing neither. That extra structure is most of what makes a one-rule change cost four weeks.
>
> So **we won't spend your budget building flexibility you're unlikely to need — we've chosen proven technology and we'll use it fully. If something truly needs to change later, we'll change that part then.**
>
> There is one place we will keep the adapter, deliberately: the payment gateway. That contract goes out to tender every three years, so that change is real and worth isolating. Everything else gets built straight.
>
> What this buys you is September, and a system where a rule change is a day rather than a month."

**If she asks "isn't this just cutting corners to hit the date?"** — "No, and the difference is testable. Cutting corners would mean putting the fee rules into the screens, which is how you end up with three versions of the sibling discount that quietly disagree — one in the billing run, one in the admin screen, one in the parent portal. We are not doing that; the rules stay in one place and that is not negotiable. What we are removing is a layer of indirection whose only job is to make swapping your database easy. You are not swapping your database."

**If she asks "what if we do need to change something later?"** — "Then we add the flexibility at that point, and it is a small job. Here is the real example: if the trust wins a council contract that mandates a different payments provider, we introduce a proper switch between providers. That change touches one component, because we already made sure one component is the only thing that knows about payments. We buy flexibility when there is a reason, not in advance of one — buying it in advance is what is costing you four weeks a rule today."

**If she asks "the contractor said this was best practice — was he wrong?"** — "He wasn't wrong, he was answering a different question. That approach is genuinely best practice for a product that must run on several databases, ship through many channels, or prove to a regulator where each decision is made. Yours does none of those. Best practice is relative to what you are actually building, and the cost of applying the wrong one isn't visible in the code — it's visible in your quotes."
