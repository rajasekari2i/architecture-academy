---
title: Microservices Architecture
slug: microservices
order: 13
level: 4
level_name: Distributed systems
category: Deployment style
one_liner: Many small, independent services — each owns one business capability and its own data.
analogy: A food court — independent stalls, each with its own kitchen and staff, sharing one seating area.
---

# Microservices Architecture

## What it means
The system is split into many **small services**, each responsible for one business capability — Users, Catalog, Orders, Payments. Each service:

- Has its **own codebase and its own database**.
- Is **deployed independently** — one service ships without the others.
- Is usually owned by **one small team**.
- Talks to others over the network, by HTTP API or by messages.

Think of a **food court**. The pizza stall, the dosa stall and the juice stall each have their own kitchen, staff and stock. If the juice stall closes for repairs, you can still buy pizza. A busy stall can add cooks without consulting the others.

**The problem this solves is not traffic. It is people.** A hundred developers in one codebase spend their time coordinating: merging, queueing for releases, waiting on a shared test environment, negotiating when it is safe to deploy. Splitting the system lets each team own, release and scale its part without asking permission. Netflix did not adopt microservices because they are elegant; it moved after a 2008 database corruption disrupted DVD shipping. Amazon split because two-pizza teams kept blocking each other.

That makes "how small is a microservice?" the wrong question. The useful measure is **independent deployability**: if you can release this service on a Tuesday afternoon without coordinating with another team, it is the right size — whether that is 500 lines or 50,000.

**The honest framing is that this is a trade, not an upgrade.** You are exchanging *code complexity* for *operational complexity*. Inside a monolith, a call between modules is a function call: fast, reliable, and either it happens or the whole process died. Between services it is a network call that can be slow, can fail, can succeed-but-time-out, and can arrive twice. In return you get independent deployment, independent scaling, fault isolation and technology choice per service.

Organisations with the automation to absorb that trade thrive on it. Organisations without it get all the costs and none of the speed — which is the single most common outcome of a microservices migration.

## Architecture diagram
```mermaid
flowchart TB
    C1["Web app"] & C2["Mobile app"] --> GW["API Gateway"]
    GW --> S1["User service"]
    GW --> S2["Catalog service"]
    GW --> S3["Order service"]
    GW --> S4["Payment service"]
    S1 --> D1[("Users DB")]
    S2 --> D2[("Catalog DB")]
    S3 --> D3[("Orders DB")]
    S4 --> D4[("Payments DB")]
    S3 -- "OrderPlaced" --> MB["Message broker"]
    MB --> S4
    MB --> S5["Notification service"]
```
**Explanation:** Clients call a single **API Gateway**, which routes each request to the right service. Each service has its own database — nobody else may touch it. Services communicate directly via APIs or asynchronously through a **message broker** (e.g., Kafka, RabbitMQ) using events.

**What to notice:**
- **One database per service, and no arrows between them.** This is the rule that makes the rest possible — and the one most often broken first.
- **The gateway is the only front door.** Clients see one address; routing, authentication and rate limiting happen in one place.
- **Two communication styles coexist.** Synchronous calls through the gateway when an answer is needed now; events through the broker when other services merely need to know.
- **Notification service appears only as a subscriber.** Adding it required no change to Order — that is the decoupling paying off.

**Why "own database" is not negotiable.** It is tempting to let services share one database — it is simpler, it allows joins, and it works on day one. But the moment two services read the same tables, neither can change its schema without the other's agreement, and you must now deploy them together. You have built a **distributed monolith**: the operational cost of distribution with none of the independence. This single decision determines whether a microservices project succeeds.

**What the gateway is actually for.** Without one, every client needs to know the address of every service, and every service needs to implement authentication. The gateway gives clients one stable entry point and holds cross-cutting concerns — auth, rate limiting, routing — in one place. It is not a bus: it does not orchestrate or hold business rules. That distinction is precisely what separates this from [SOA](/architectures/soa).

## Layer-by-layer: the supporting platform you also need
```mermaid
flowchart TB
    subgraph PLATFORM["Platform that microservices depend on"]
        K["Containers and orchestration: Docker, Kubernetes"]
        SD["Service discovery: where is each service?"]
        CFG["Central configuration and secrets"]
        OBS["Monitoring, logs, distributed tracing"]
        CI["Separate CI/CD pipeline per service"]
        RES["Resilience: retries, timeouts, circuit breakers"]
    end
    SVC["Your microservices"] --> PLATFORM
```
**Explanation:** This is the hidden cost. With one monolith you monitor one app; with 50 microservices you need automated deployment, tracing a request across many services, and handling network failures. Microservices trade **code complexity** for **operational complexity**.

**Why this matters:** this diagram is the one that decides whether a microservices project succeeds, and it is the one most often skipped in the business case.

With a monolith you deploy one artefact, read one log file and attach one debugger. With fifty services you need automated deployment per service, aggregated logs, metrics, **distributed tracing** to follow one request across a dozen hops, and deliberate handling of partial failure.

**None of that is optional and none of it is free.** A reasonable rule: if you cannot currently deploy your monolith automatically, with tests, several times a week, you are not ready to operate fifty services. Microservices do not fix a weak delivery pipeline — they multiply it by fifty.

**The three failure modes you will actually meet:**
- **The chatty chain.** One user action fans out into a dozen sequential service calls. Each adds latency and each can fail, so overall reliability is the *product* of the parts. Ten calls at 99.9% each gives 99% — roughly seven hours of failure a month.
- **The retry storm.** A slow service causes callers to retry, which adds load, which makes it slower. Without circuit breakers this takes down healthy services around it.
- **The debugging cliff.** A customer reports a failed order. Without tracing you now have fifty log streams and a guess.

**Resilience is a design activity, not a library.** Timeouts on every call, retries with exponential backoff, circuit breakers that stop calling a failing service, and a sensible fallback for every dependency — decided deliberately, service by service.

## Real-world example (in plain words)
**Netflix** is the classic case: after a 2008 database corruption disrupted its DVD shipping, it moved from a monolith to hundreds of microservices in the cloud. Today, if the "recommendations" service struggles, you can still play your show. **Amazon** famously organised into small "two-pizza teams", each owning its own services.

**In plain words — a sale.** During a big sale on a shopping app, Catalog and Cart get 50× traffic. With microservices, only those services are scaled up; the Returns service keeps running on two small servers. In a monolith you would scale everything, paying for capacity that Returns will never use.

**A second example — a failure that stays small.** During the same sale, the recommendation service starts timing out. With circuit breakers, Catalog stops calling it after a few failures and renders the page without recommendations. Customers see a slightly plainer page and keep buying. In a monolith, those hanging calls would consume threads until the whole application stopped responding — including checkout. **Containing a failure to the feature that caused it is what people actually buy microservices for.**

**A third example — the distributed monolith.** A retailer split its system into twelve services but kept one shared database, because migrating the data looked expensive. Two years later: services must be deployed together because schema changes affect several at once; a single page load makes eleven synchronous calls; and the team runs twelve pipelines, twelve dashboards and a service mesh in order to ship at the same speed as before. Every cost, no benefit. This is the most common outcome of a rushed migration, and it is entirely predictable from the one decision about the database.

## Purpose & use cases
**Good fit**
- **Large organisations with many teams** that need to release independently — this is the primary reason, and it is organisational.
- **Systems where different parts need very different scaling** — search at 100× the traffic of billing.
- **Mature teams with strong DevOps and automation**, who can already deploy reliably and observe what they run.
- **Well-understood business domains with clear boundaries** — you must know where to cut.
- **Where fault isolation genuinely matters** and one feature's failure must not stop the business.

**Not a good fit**
- **Startups, MVPs and small teams.** Start with a [Modular Monolith](/architectures/modular-monolith); you do not yet know the boundaries.
- **Unclear business boundaries** — wrong cuts create a distributed monolith, which is worse than what you had.
- **Organisations without monitoring and deployment automation.** This is disqualifying, not a gap to fill later.
- **Systems needing strong transactional consistency across many entities**, where you would be hand-building sagas to replace what a database gave you free.

**Signs it is working:** teams release independently and often; one service failing degrades one feature; you can scale a hot service without touching anything else; a new team becomes productive without reading the whole system.

**Signs you have built a distributed monolith:** services must be deployed together; they share a database; a single user action fans out into a long synchronous chain; you cannot test a service without running six others. The fix is almost always boundaries — which means going back to [DDD](/architectures/domain-driven-design).

## Design principles
**The business scenario.** An online grocery business has 120 engineers across nine teams, all working in one Rails monolith. Deployments happen twice a week in a scheduled window with everyone on a call. Checkout, search and delivery-slot booking have wildly different load profiles — slot booking spikes at 6pm, search runs hot all day — and they currently scale all of it together. A failed promotion last month took the whole site down for 40 minutes because an inventory bug exhausted the connection pool. They have a platform team, automated tests and container infrastructure already. This is a company that is genuinely ready.

- **One service, one business capability.** Size follows the business boundary, not a line count. Use [DDD](/architectures/domain-driven-design) bounded contexts to find the cut; without that step you are guessing, and a wrong boundary is far more expensive than a large service.
- **Each service owns its data.** Its own database, reachable only through its API. For the grocer, this is the decision that determines whether the whole programme works — and it is the one that will be challenged every time a report needs a join.
- **Independent deployability is the test.** If releasing service A requires releasing B at the same time, they are one service wearing two uniforms. Measure it: how many services shipped alone this month?
- **Design for failure, explicitly, per dependency.** The network will drop, slow down and partition. Timeouts, retries with backoff, circuit breakers and a decided fallback for each call. "What does checkout do when the loyalty service is down?" should have a written answer, not a stack trace.
- **Prefer asynchronous events over chatty synchronous calls.** Long synchronous chains multiply latency and failure. When order placement must update loyalty, inventory and notifications, publish `OrderPlaced` and let them react — checkout returns to the customer immediately and stays up when loyalty does not.
- **Automate everything before you split.** Per-service pipelines, centralised logging, metrics and distributed tracing. The grocer already has most of this, which is why they are a candidate; a company without it should fix that first and may find it no longer needs to split.
- **Keep the pipes dumb and the services smart.** The gateway routes and authenticates. It does not orchestrate workflows or hold business rules — that was SOA's mistake and it reintroduces the bottleneck you are trying to remove.
- **Make operations idempotent.** With retries and at-least-once messaging, the same request will sometimes arrive twice. Charging a customer twice during a promotion is the kind of incident that reaches the board.
- **Split incrementally, highest pain first.** Not a big-bang rewrite. For the grocer: extract slot booking first, because its load profile is the most distinct and its boundary the clearest. Prove the platform works with one service before committing to nine.

## How to explain it to a client
**The situation.** Your client is the grocery business's COO. She knows two things: the site went down for 40 minutes last month during a promotion, and her engineering teams keep saying they are blocked on each other. She has been told microservices are the answer and wants to understand what she would actually be buying — and what it costs.

**What to say:**

> "Today your business runs like a single large restaurant with one enormous kitchen. Every dish is cooked in it. That has real advantages — everything is in one place, the chefs can shout to each other, and one order is either fully cooked or not at all.
>
> But you now have 120 people in that kitchen. They queue for the same stations, and when someone drops a pan everyone stops. That is what happened during the promotion: a problem in inventory used up a shared resource, and because everything is in one kitchen, checkout stopped too.
>
> The alternative is a food court. Separate stalls, each with its own kitchen, own staff, own stock. The juice stall closing does not stop the pizza stall. Each stall can hire more cooks when it is busy without asking anyone.
>
> For you specifically, three things change. **A failure stays local** — an inventory problem makes inventory unavailable, and customers still check out. **Teams stop queueing**, because each stall opens and closes on its own schedule rather than everyone deploying together on a Thursday. And **you pay for capacity where you need it** — slot booking spikes at 6pm and search runs hot all day; today you pay for peak capacity on everything, all the time.
>
> Now the cost, because it is real and it is ongoing. A food court needs things one restaurant does not: security for every unit, separate deliveries, shared plumbing, someone managing the whole site. In software that means monitoring every service, being able to follow a single customer order across a dozen stalls, and handling the fact that stalls now talk over a network that sometimes fails. **You are trading a complicated kitchen for a complicated site.**
>
> The reason I think you are a genuine candidate — and most companies who ask me this are not — is that you already have most of the site management: automated deployment, a platform team, container infrastructure. The companies that fail at this are the ones that split before they could reliably deploy what they already had.
>
> What I would not do is rebuild everything. I would start with slot booking, because its demand pattern is the most distinct and its boundary the cleanest. One stall, running for a quarter. If the platform holds and the team ships faster, we do the next. If it does not, we have learned something cheaply."

**If she asks "how long until we see benefit?"** — "The first service is slower than doing nothing — you are building the site infrastructure as well as the stall. The benefit is visible from the second or third, and the deployment-queue problem eases as soon as two or three teams are independent. If anyone promises benefit from service one, they are selling."

**If she asks "could we just fix the monolith?"** — "Often yes, and I would have said so if your numbers were different. At thirty engineers I would recommend internal walls instead — same building, locked rooms. At 120 across nine teams, with load profiles this different and an outage like last month's, the split is justified. But it is justified by *your* numbers, not by it being modern."
