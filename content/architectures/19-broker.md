---
title: Broker Architecture
slug: broker
order: 17
level: 4
level_name: Distributed systems
category: Communication style
one_liner: A middle component connects clients and servers that don't know about each other.
analogy: A real-estate agent — buyers and sellers never need to find each other directly.
---

# Broker Architecture

## What it means
In a distributed system, components should not need to know where every other component lives or how to reach it. A **broker** sits in the middle: servers register what they offer, clients send requests to the broker, and the broker finds the right recipient, delivers the message and returns the answer.

Think of a **real-estate agent**. Sellers list their houses with the agent; buyers tell the agent what they want. The agent matches them and handles the communication. Buyers do not knock on every door in the city.

**The problem it solves is combinatorial.** With ten components that each need to talk to the others, you have up to ninety direct connections, each with its own address, format, retry logic and failure handling. Add one component and you add nine more connections. A broker turns that into twenty connections — each party talks only to the middle.

**The vocabulary varies but the shape does not.** The classic form had explicit pieces:
- **Clients** — ask for things. In messaging terms, they are *producers* and *consumers*.
- **Servers** — provide the actual functionality.
- **Proxies** on both sides, hiding the network: packaging a call into a message, unpacking it on arrival. This is what makes a remote call look like a local one.
- **The broker** itself — a registry of what exists, plus routing logic that decides where each message goes.

Modern brokers add **queues** (first-in, first-out, one consumer per message) and **topics** (publish/subscribe, every subscriber gets a copy), plus **error handling** machinery like retries and **dead-letter queues** for messages that repeatedly fail.

**The pattern is far older than the current vocabulary.** CORBA and Java RMI were explicit brokers. Today the same role is played by **message brokers** (RabbitMQ, Kafka, ActiveMQ), **API gateways**, **service meshes** and **enterprise service buses**. The name changed; the indirection did not.

One distinction worth holding onto: a broker can be **synchronous** (ask and wait, as in the classic RPC-style broker) or **asynchronous** (drop a message and move on, as in modern messaging). The structure is the same; the consequences for coupling and failure are very different, and asynchronous is where most of the value is today.

## Architecture diagram
```mermaid
flowchart LR
    C1["Client A"] --> CP["Client-side proxy"]
    C2["Client B"] --> CP
    CP --> BR["Broker — registry and routing"]
    BR --> SP1["Server-side proxy"] --> S1["Server: Pricing"]
    BR --> SP2["Server-side proxy"] --> S2["Server: Inventory"]
    BR --> SP3["Server-side proxy"] --> S3["Server: Shipping"]
```
**Explanation:**
- **Clients** request a service by name, not by address.
- **Proxies** hide network details (packaging and unpacking messages).
- The **broker** keeps a registry of available services and routes each request.
- **Servers** provide the actual functionality.

Servers can move, be added or be replaced without clients changing.

**What to notice:**
- **Address by name, never by location.** Clients ask for "Pricing", not for an IP address. The moment a client hard-codes a host, the broker's purpose is gone.
- **The broker routes; it does not decide.** Registry, routing, security and logging belong there. Business rules do not — that is the mistake that turned [SOA](/architectures/soa) buses into bottlenecks.
- **Everything crosses the middle.** Convenient, and the reason the broker must be treated as critical infrastructure.
- **The proxies are what make it comfortable.** Without them, every client would hand-roll serialisation and network handling for every call.

**Where queues and topics change the picture.** With a **queue**, one message goes to exactly one consumer — useful for work distribution, where ten workers share a backlog. With a **topic**, every subscriber receives a copy — which is how one event reaches inventory, billing and analytics at once. Choosing the wrong one is a common and confusing bug: duplicate processing if you expected a queue, missing reactions if you expected a topic.

## Layer-by-layer: registration and a request
```mermaid
sequenceDiagram
    participant S as Pricing server
    participant B as Broker
    participant C as Client
    S->>B: Register "Pricing service is here"
    C->>B: Request "get price for item 42"
    B->>B: Look up registry
    B->>S: Forward request
    S-->>B: Price = 499
    B-->>C: Price = 499
```
**Explanation:** The classic technologies were CORBA and Java RMI. Today the same idea appears in **message brokers** (RabbitMQ, ActiveMQ), **API gateways** and **service meshes**, which route, secure and balance traffic between services.

**Why this matters:** registration before request is the sequence that buys the flexibility.

Because the Pricing server *announces itself*, it can move machines, be replaced by a rewritten version, or be scaled to five instances — and no client configuration changes. In environments where servers come and go constantly, which is every container platform, that is not a nicety; it is a requirement.

**The cost is on every line of the diagram.** Each request now makes two hops instead of one. The broker adds latency, and if it is down, nothing works at all.

**That last point deserves emphasis, because it is the defining weakness.** You have deliberately created a single point of failure and routed your entire system through it. Highly available deployment — clustering, replication, health checks, a plan for what clients do when it is unreachable — is not a refinement here. It is a precondition for using the pattern at all.

**What the broker gives you in exchange for that risk:**
- **Durability.** A persistent queue holds messages while a consumer is down, so a restart does not lose work.
- **Load distribution.** Ten workers on one queue share the backlog automatically.
- **Error handling.** Retries, and a dead-letter queue for messages that cannot be processed — so one poisonous message does not block the line forever.

**Two hard problems the broker does not solve for you.** **Message ordering** across a distributed system is genuinely difficult, and most brokers guarantee it only within a partition or queue. And **consistency** across components remains your problem — the broker delivers messages, it does not make two databases agree.

## Real-world example (in plain words)
**An insurance comparison website.** You enter your car details once. The broker sends your request to fifteen insurers' systems, collects their quotes and shows them side by side. You never deal with any insurer's system directly, and a new insurer joins by registering with the broker rather than by anyone rewriting the website.

**A second example — the service mesh.** In a modern Kubernetes cluster, a sidecar proxy beside each service handles discovery, retries, timeouts, encryption and load balancing. Developers write a plain HTTP call to `orders`; the mesh resolves it, secures it and retries it. That is the broker pattern, distributed alongside each service rather than centralised — which removes the single bottleneck while keeping the indirection. It is the clearest modern example of the pattern evolving past its own weakness.

**A third example — the order that survived a deploy.** A retailer's payment service publishes "payment received" to a durable queue. The fulfilment service is being redeployed and is down for ninety seconds. The messages wait. When fulfilment comes back, it processes the backlog and nobody notices. Without the broker, those calls would simply have failed and someone would be reconciling orders by hand. **Decoupling in time is as valuable as decoupling in space**, and it is the part people underestimate.

**Where it goes wrong.** A trading firm put routing rules, then enrichment, then validation into its broker because that was the one place every message passed through. Within two years the broker contained business logic, only two people understood it, and it could not be upgraded. The broker had become the application.

## Purpose & use cases
**Good fit**
- **Distributed systems where clients must not depend on server locations** — which is every container-orchestrated environment.
- **Integrating many independent providers behind one interface** — comparison sites, payment aggregators, logistics marketplaces.
- **Environments where servers are frequently added, moved or replaced.**
- **Work that should survive a restart** — durable queues let a consumer be down without losing messages.
- **Fan-out**, where one event must reach several independent consumers.
- **IoT platforms**, where thousands of devices publish to a broker that manages the traffic.

**Not a good fit**
- **Simple systems with a few fixed connections.** Two services that will always talk to each other do not need an intermediary.
- **Ultra-low-latency paths**, where the extra hop is unaffordable — some systems resolve a location through the broker once, then connect directly.
- **Teams without the capacity to operate it.** A broker is a product to run, with capacity planning, upgrades and monitoring.

**Signs it is working:** servers can be added, moved or replaced with no client changes; clients contain no hostnames; a consumer outage delays work rather than losing it.

**Signs of strain:** the broker saturating under load; routing rules quietly accumulating business logic; nobody willing to upgrade it; message ordering bugs appearing under load. The last one usually means ordering was assumed rather than designed.

## Design principles
**The business scenario.** A logistics company connects to forty carrier systems — national post, couriers, freight firms — each with its own API, format and reliability. Today each of their four internal applications integrates with carriers directly, so onboarding a new carrier means four integrations, and a carrier outage causes failed bookings that staff reconcile by hand. They want to add fifteen carriers this year.

- **Address by name, never by location.** Internal applications ask for "book a shipment with carrier X"; they never hold a carrier's endpoint. This is what makes onboarding a carrier one piece of work instead of four.
- **The broker routes; it does not decide.** Registry, routing, security, logging — yes. Business rules about which carrier to choose, or what to do when one declines — no. That logic belongs in a service that owns it. This is the discipline that keeps the broker upgradable.
- **Make the broker highly available, and plan for its absence.** Everything flows through it, so run it clustered with health checks, and decide explicitly what a client does when it is unreachable — queue locally, fail fast, or degrade. Do not discover this during an incident.
- **Choose queues and topics deliberately.** "Book this shipment" is a queue: exactly one worker should handle it. "Shipment dispatched" is a topic: tracking, billing and the customer notifier all want a copy. Getting this backwards causes duplicate bookings or silently missing updates.
- **Make consumers idempotent and use acknowledgements.** Brokers generally deliver at least once. A redelivered "book shipment" that books twice costs real money. Acknowledge only after the work is durably done.
- **Use dead-letter queues and monitor them.** A message that fails repeatedly must move aside rather than block the queue. Then someone must actually look at that queue — an unmonitored dead-letter queue is a silent data-loss mechanism.
- **Version the message contracts.** Carriers and internal applications deploy independently, so two versions will be live at once. Add fields; never repurpose them.
- **Set timeouts and bounded retries on every hop.** Two hops now exist where one did. A hung call must not hold a client thread forever, and unbounded retries turn a slow carrier into an outage for everyone.
- **Do not assume ordering.** If shipment events must be processed in order, design for it explicitly — partition by shipment id so one shipment's events share a queue — rather than hoping.
- **Keep payloads modest and formats standard.** JSON or Protocol Buffers, agreed once. The broker handles every message from everyone; large payloads turn it into the bottleneck.

## How to explain it to a client
**The situation.** Your client is the logistics company's operations director. Her pain is concrete: forty carriers, four applications, and a team that manually reconciles bookings every time a carrier has an outage. She has fifteen more carriers to add this year and the current approach does not scale.

**What to say:**

> "At the moment, each of your four systems knows how to talk to each of your forty carriers directly. That is why adding a carrier is four pieces of work rather than one, and why a carrier having a bad afternoon turns into your team reconciling bookings by hand.
>
> What I want to put in the middle is something like a dispatch office. Your systems stop phoning carriers. They hand the dispatch office an instruction — 'book this shipment' — and the dispatch office knows who the carriers are, how each one likes to be contacted, and what to do if one does not answer.
>
> Three things change.
>
> **Adding a carrier becomes one piece of work.** You teach the dispatch office about the new carrier. None of your four systems change.
>
> **A carrier outage stops costing you manual work.** The instruction waits in the dispatch office until the carrier is back, then goes through. Today that booking simply fails and someone has to notice and redo it.
>
> **One event can reach several places at once.** When a shipment is dispatched, your tracking page, your billing and your customer notifications all hear about it — without the system that dispatched it needing to know any of them exist.
>
> Now the thing I want you to hear clearly, because it is the real risk. Everything will flow through this dispatch office. If it stops, everything stops. So it is not a side project — it runs as duplicated, monitored, properly-looked-after infrastructure, and that is a real line in the budget. I would rather you fund that deliberately than discover it the first time it falls over.
>
> There is one other failure I have seen often enough to warn you about. Because the dispatch office is the one place everything passes through, it becomes very tempting to put decisions in it — 'if the shipment is over 20kg, use this carrier'. Do that enough times and your business rules end up living in a piece of infrastructure that two people understand and nobody dares upgrade. The dispatch office routes and delivers. Decisions stay in your systems, owned by the people who understand them. I will hold that line and I will need you to back me when someone wants a quick exception."

**If she asks "what if it's down?"** — "We run several copies, so one failing is invisible. For the rare case where the whole thing is unreachable, your systems hold instructions locally and send them when it returns. Nothing is lost; some things are delayed. That is a much better failure than today's, where bookings simply fail."

**If she asks "is this slower?"** — "Marginally — there is one extra step in the middle, measured in milliseconds. Against that, bookings now survive a carrier being down. For your business that trade is clearly worth it. If you had a pricing screen where every millisecond mattered, I would route that one path directly and keep the dispatch office for everything else."
