---
title: Service-Oriented Architecture (SOA)
slug: soa
order: 12
level: 4
level_name: Distributed systems
category: Deployment and integration style
one_liner: Large, reusable business services connected through a central Enterprise Service Bus.
analogy: A big company switchboard — departments offer services, and a central operator routes and translates every call.
---

# Service-Oriented Architecture (SOA)

## What it means
SOA, which dominated enterprise architecture in the 2000s, organises a large organisation's software into **reusable business services** — a Customer service, a Billing service, a Policy service — that many different applications can share. Services usually communicate through a central **Enterprise Service Bus (ESB)** that routes messages and translates formats between them.

Think of a **large company's telephone switchboard**. Departments offer their help; a central operator receives every call, works out which department should handle it, and translates between languages if needed. Callers never need to know anyone's direct number.

**The problem it was invented to solve is genuinely hard and has not gone away.** A big organisation accumulates systems — a mainframe from the 1980s, a CRM bought in 2005, three databases inherited through acquisitions. Now it wants a mobile app that shows everything in one place. Rewriting is not an option, and integrating each application directly with each system produces a web of point-to-point connections that nobody can change.

SOA's answer: wrap what exists in **services** with explicit contracts, and let every application consume those services instead of the raw systems.

There are two roles, and the vocabulary is worth knowing because it still appears in enterprise documents:
- **Service provider** — maintains a service and publishes it in a **registry**, along with a contract describing how to use it, what it requires, and sometimes what it costs.
- **Service consumer** — finds the service in the registry and builds against the published contract.

The classic principles are a reasonable checklist even today: **standardised contracts**, **loose coupling**, **abstraction** (the logic is hidden behind the interface), **reusability**, **autonomy** (a service controls its own logic), **discoverability** (you can find it and learn how to use it), and **composability** (services combine into bigger operations).

**It is worth being fair to SOA**, because it is usually described only as "the thing before microservices". Its central insight — that capabilities should be exposed as services with explicit contracts rather than duplicated per application — is now simply how integration is done. What aged badly was not the idea but the **centralised bus**.

## Architecture diagram
```mermaid
flowchart TB
    subgraph CONSUMERS["Applications"]
        A1["Branch app"]
        A2["Internet banking"]
        A3["Call centre system"]
    end
    ESB["Enterprise Service Bus — routing, transformation, protocol conversion"]
    subgraph SERVICES["Shared business services"]
        S1["Customer service"]
        S2["Accounts service"]
        S3["Loans service"]
        S4["Legacy mainframe adapter"]
    end
    A1 & A2 & A3 --> ESB
    ESB --> S1 & S2 & S3 & S4
    S1 & S2 & S3 --> DB[("Shared enterprise databases")]
```
**Explanation:** Every application talks to the ESB instead of directly to services. The ESB knows where each service lives and converts between formats (e.g., SOAP/XML to a mainframe protocol). Services are reused across the enterprise — the same "Customer service" serves the branch, the website and the call centre.

**What to notice:**
- **Everything funnels through the ESB.** That is the defining choice, and the source of both the benefits and the problems.
- **One service, many consumers.** The same Customer service answers the branch, the website and the call centre — the reuse SOA was built for.
- **A legacy adapter is a first-class citizen.** Wrapping the mainframe behind a modern interface is frequently the whole point of the project.
- **The databases are shared.** This is the detail that most distinguishes SOA from microservices, and the one that most limits independent change.

**Why the bus was attractive.** Without it, ten applications and ten services means up to a hundred point-to-point integrations, each with its own format conversion and error handling. The bus turns that into twenty connections. On paper the arithmetic is unarguable — and that arithmetic is why so many organisations built one.

## Layer-by-layer: what the ESB does
```mermaid
flowchart TB
    IN["Incoming request: XML / SOAP"] --> R["1. Route to the right service"]
    R --> T["2. Transform data format"]
    T --> P["3. Convert protocol: HTTP to MQ"]
    P --> O["4. Orchestrate several services"]
    O --> S["5. Apply security and logging"]
    S --> OUT["Service receives request"]
```
**Explanation:** The ESB is powerful but becomes a central, complex component; changes often need a specialised ESB team. This is the main reason the industry later moved toward microservices with "smart services and dumb pipes".

**Why this matters:** look at everything the bus is doing — routing, transformation, protocol conversion, orchestration, security, logging.

Each is reasonable on its own. Together they make the ESB the most complex and most business-critical component in the enterprise, usually maintained by a specialist team. Every project ends up queueing for that team, and "simple" changes take weeks. The architecture has become an organisational constraint.

**Step 4 is where it really goes wrong.** Routing and format conversion are plumbing — reasonable things for a bus to do. **Orchestration is business logic.** Once the bus decides *in what order* services are called and *what to do when one fails*, business rules live in bus configuration, owned by a team that does not understand the business, in a tool nobody else can change. That is the specific failure mode behind SOA's reputation.

**Two coordination styles, and the names still matter:**
- **Orchestration** — a central coordinator tells each service what to do next. Easy to follow; creates a component that knows about everyone.
- **Choreography** — each service reacts to what has happened and does its part, with no central controller. Looser; harder to trace.

The industry's swing to **"smart services, dumb pipes"** was a swing from the first to the second. The lesson is not that integration logic is wrong — it is that concentrating all of it in one component owned by one team turns an architecture into a bottleneck.

## SOA vs Microservices
| | SOA | Microservices |
|---|---|---|
| Size of services | Large, enterprise-wide | Small, focused on one business capability |
| Communication | Central ESB ("smart pipe") | Simple HTTP/messaging ("dumb pipes") |
| Data | Often shared databases | Each service owns its data |
| Goal | Reuse across the enterprise | Independent change and deployment |

## Real-world example (in plain words)
Many **banks, insurers and telecom companies** use SOA to connect decades-old core systems to newer channels. When you check your balance in a banking app, the request may pass through an ESB that talks to a core banking system written thirty years ago in COBOL.

**In plain words — what the balance check really does.** Tapping "balance" sends a request to an API layer, which calls a service on the bus, which converts it into a message format the 1990s core understands, waits, converts the reply back, and returns JSON. The customer sees a number in under a second and has no idea any of it happened. That is SOA doing exactly what it was designed for: letting a modern channel reuse a system older than the people using it.

**A second example — reuse that actually paid off.** A telecom company built a "Customer" service once and connected it to the billing portal, the retail store system, the call centre and the self-service app. Before SOA, each of those had its own copy of customer-lookup logic, and they disagreed about what counted as an active account. After, there was one answer. That is the benefit SOA promised and sometimes delivered.

**A third example — how it failed.** The same company put order-provisioning *workflow* into the ESB because it spanned four systems. Within three years, the rules for activating a new mobile line lived in bus configuration maintained by a four-person integration team. Every product launch queued behind that team. Launches that marketing wanted in six weeks took five months. Nothing was technically broken; the architecture had simply made one team the bottleneck for the whole company.

## Purpose & use cases
**Good fit**
- **Large enterprises integrating many existing, heterogeneous systems**, including legacy that cannot be changed.
- **Organisations wanting shared business services reused across many departments** — where the same "customer" or "product" is needed by a dozen applications.
- **Regulated environments** where centralised security, logging and audit of every inter-system message is genuinely valuable.
- **Situations where rewriting is off the table** and integration is the only available strategy.

**Not a good fit**
- **New, modern products.** Microservices or a [Modular Monolith](/architectures/modular-monolith) will serve better.
- **Fast-moving teams**, where the central bus becomes the thing everyone queues behind.
- **Organisations without a dedicated integration capability** — an ESB is a product to be operated, not a library to be used.

**Signs it is working:** a new channel reuses existing services instead of integrating directly with back-end systems; you can add a consumer without touching the provider.

**Signs of strain:** the ESB team is a bottleneck on every project; business logic has migrated into bus configuration; nobody can say what breaks if a service changes; the bus has become the thing you cannot upgrade.

**The modern equivalent** keeps the good parts and drops the central brain: explicit contracts and an API gateway for synchronous traffic, plus [Event-Driven](/architectures/event-driven) integration for the rest. Same insight, no single chokepoint.

## Design principles
**The business scenario.** A national insurer runs policy administration on a mainframe, claims on a 2004 Java system, and CRM on a vendor package. They are launching a customer mobile app and a broker portal, both of which need all three. Rewriting the mainframe is a decade-long programme nobody will fund. Their previous integration attempt produced forty point-to-point connections that no one is willing to touch.

- **Align services with business capabilities, not systems.** A "Policy service", not a "Mainframe service". Services named after the systems behind them leak that structure to every consumer — and when the mainframe is eventually replaced, every consumer changes too.
- **Contract first, and version it.** Publish an explicit schema and keep old versions working. Many consumers you do not control depend on them, and in an enterprise some of them will be other departments with their own release cycles.
- **Services hold the logic; the bus moves messages.** Routing, format translation and protocol conversion in the bus are fine. Business rules in the bus are how the ESB becomes a bottleneck only one team can change. This is the single most important rule here, and the one most often broken by well-meaning integration developers solving an urgent problem.
- **Make operations idempotent.** Integration means retries, and a claim payment that posts twice is a real incident, not a theoretical one. Design every operation so a repeat is harmless.
- **Design for autonomy.** A service that cannot function when another is down has moved the coupling, not removed it. Ask of every service: what does it do when its dependency is unavailable?
- **Keep shared databases out of the contract.** If two services read each other's tables, the real contract is the schema, and neither can change independently. This is where SOA most often fails quietly — the services look decoupled and the data is not.
- **Put an adapter in front of each legacy system.** The mainframe's vocabulary stops at that adapter. This is what lets the insurer eventually replace it without touching the mobile app.
- **Treat the bus as a product with an owner and a roadmap.** It is the most critical component you will run. Capacity, upgrade path, monitoring and a deprecation policy for old contracts all need owners — otherwise it becomes an unupgradeable dependency within five years.

## How to explain it to a client
**The situation.** Your client is the insurer's CIO. He has a mainframe he cannot replace, a board that wants a mobile app in nine months, and the memory of forty point-to-point integrations that made his last project unmaintainable. He is sceptical of anything that sounds like a big platform purchase.

**What to say:**

> "You have three important systems that do not speak the same language, and two new things that need all three. The question is how they talk.
>
> The way it was done last time was direct wiring: the app talks to the mainframe, and to claims, and to CRM; the portal does the same. Five things each talking to three others gets you a cat's cradle, and every one of those wires has its own translation and its own failure handling. That is why nobody wanted to touch it.
>
> The alternative is a switchboard. Each of your systems is wrapped once, in business language — 'look up a policy', 'file a claim', 'find a customer' — and everything new calls those, not the systems behind them. The mobile app does not know the mainframe exists. It asks for a policy and gets one.
>
> Two concrete benefits for you. **The broker portal becomes much cheaper than the mobile app**, because it reuses the same services rather than re-integrating. And **when you eventually do replace the mainframe** — in five years, or ten — you replace what is behind 'look up a policy'. The app and the portal never notice. That is the single most valuable thing this buys you, and it is worth more than the project in front of us.
>
> Now the warning, because this approach has a well-known way of failing and I would rather you hear it from me. The switchboard is useful when it routes and translates. It becomes a disaster when business rules start living in it — when the *order* in which things happen, and *what to do when one fails*, ends up configured in the switchboard rather than owned by a service. When that happens, one small team becomes the bottleneck for every project in the company, and product launches start taking five months instead of six weeks. I have seen it, and it is why this approach has a mixed reputation.
>
> So my commitment is this: the switchboard routes and translates, and nothing else. Rules stay in the services, owned by the teams who understand them. If anyone proposes putting workflow into the switchboard because it is quicker, I will push back, and I would like you to as well."

**If he asks "is this not old-fashioned?"** — "The central bus is, somewhat. The idea — wrap each system once, in business language, and reuse it — is just how integration is done now; modern versions use an API gateway and events rather than one big bus. Given your mainframe needs protocol translation that a gateway does not do, some of the older machinery genuinely earns its place here. I would keep it deliberately thin."

**If he asks "what does this cost to run?"** — "It is a system in its own right, with an owner, a monitoring story and an upgrade path. Budget for that from the start. The failure mode I have seen most often is an organisation buying one, treating it as infrastructure that looks after itself, and discovering in year five that they cannot upgrade it and cannot replace it."
