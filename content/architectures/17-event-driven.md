---
title: Event-Driven Architecture
slug: event-driven
order: 17
level: 5
level_name: Events and data flow
category: Communication style
one_liner: Parts of the system announce what happened; any interested part reacts on its own.
analogy: A railway station announcement — everyone who cares about that train reacts; the announcer doesn't call each person.
---

# Event-Driven Architecture

## What it means
Components communicate by publishing **events** — statements of fact about something that has already happened. `OrderPlaced`. `PaymentFailed`. `TemperatureExceeded`. The publisher does not know or care who is listening. Any number of **consumers** subscribe and react independently.

Think of a **railway station announcement**: "Train 12627 is arriving on platform 3." Passengers move to the platform, porters get ready, the tea vendor walks over. The announcer does not phone each person individually, does not wait for anyone to finish, and does not know who is in the station.

**The problem it solves is the cost of adding a reaction.** In a request-driven system, "also award loyalty points when an order is placed" means editing the Order service. So does "also update the recommendation model", "also notify the warehouse", "also check for fraud". Each new feature makes the original service know about one more thing, until it is coupled to the entire company and nobody can change it safely.

With events, the Order service publishes `OrderPlaced` once and never changes again. New reactions are new subscribers.

**A distinction that prevents most confusion:**
- A **command** is an instruction to a specific recipient: "charge this card". The sender cares who acts and usually waits for an answer.
- An **event** is an announcement that something already happened: "payment received". The publisher does not care who acts, and does not wait.

Commands are written in the imperative; events in the past tense. If you find yourself publishing `CreateOrder` as an "event", you have actually sent a command and you have coupled the two parties together without noticing.

**What you are really buying is decoupling in two dimensions.** In *space* — the publisher does not know the consumers. And in *time* — the consumer does not have to be running when the event is published. A durable broker holds the event until the consumer returns. That second one is what lets you deploy a service in the middle of the day without losing work.

**What you pay for it** is that the system becomes **eventually consistent** and considerably harder to trace. Both are discussed below, because pretending otherwise is how event-driven projects disappoint.

## Architecture diagram
```mermaid
flowchart LR
    subgraph PRODUCERS["Producers"]
        P1["Order service"]
        P2["Payment service"]
    end
    BR["Event broker — Kafka, RabbitMQ, cloud event bus"]
    subgraph CONSUMERS["Consumers"]
        C1["Inventory service"]
        C2["Notification service"]
        C3["Analytics service"]
        C4["Loyalty points service"]
    end
    P1 -- "OrderPlaced" --> BR
    P2 -- "PaymentReceived" --> BR
    BR --> C1 & C2 & C3 & C4
```
**Explanation:** Producers publish events to a **broker**, which stores and delivers them to subscribers. Adding a new feature (e.g., loyalty points) means adding a new consumer — the Order service is not changed at all. Components are **loosely coupled** and can work at different speeds.

**What to notice:**
- **Producers connect only to the broker.** They have no reference to any consumer — that absence *is* the architecture.
- **One event, several independent consumers.** Each works at its own speed and can fail without affecting the others.
- **Adding a fifth consumer changes nothing upstream.** That is the property you are buying.

**Read the diagram for what is missing.** There is no arrow from Order to Inventory, none from Order to Loyalty. In a request-driven design those arrows would exist, and each one would be a dependency, a failure mode and a deployment constraint. Their absence is the entire value.

**The broker is not a detail.** It stores events durably, delivers them, tracks which consumer has read how far, and retries failures. That last capability is why a consumer can be redeployed mid-afternoon without losing anything. It is also a critical piece of infrastructure that must be run properly — see [Broker](/architectures/broker).

## Layer-by-layer: one event, many reactions
```mermaid
sequenceDiagram
    participant O as Order service
    participant B as Event broker
    participant R as Restaurant app
    participant D as Rider assignment
    participant N as Customer notifications
    O->>B: Publish "OrderPlaced #881"
    O-->>O: Responds to customer immediately
    B->>R: OrderPlaced #881
    B->>D: OrderPlaced #881
    B->>N: OrderPlaced #881
    R->>B: Publish "OrderAccepted #881"
    B->>N: OrderAccepted #881
```
**Explanation:** Two coordination styles exist:
- **Choreography** — each service reacts to events and publishes new ones (like above); no central controller.
- **Orchestration** — a central coordinator tells each service what to do next; easier to follow for complex workflows.

Trade-offs: the system becomes **eventually consistent** (things update a moment later, not instantly), and tracing what happened across many events needs good monitoring.

**Why this matters:** look at the second line. The Order service responds to the customer **immediately**, before any consumer has reacted.

That is what makes the experience fast. It is also what makes the system **eventually consistent**: for a moment, the order exists but no rider is assigned and the restaurant has not been told. The interface must be designed for that gap rather than pretending it is not there — show "Order confirmed, finding a rider" rather than querying for a rider that does not exist yet.

**Choosing between choreography and orchestration.** Choreography is maximally decoupled and genuinely hard to follow, because no single place describes the workflow — you reconstruct it by reading every subscriber. Orchestration puts one component in charge: easy to read, easy to change, at the cost of a component that knows about everyone. The practical guidance: use choreography for simple fan-out ("tell everyone this happened") and orchestration for long multi-step business processes with compensation ("book flight, then hotel, then car; undo everything if the car fails").

**The three things that bite in production:**
- **Duplicate delivery.** Most brokers guarantee *at-least-once*, so the same event will sometimes arrive twice. A consumer that is not idempotent will send two emails or award two refunds. This is the most common serious bug in event systems.
- **Ordering.** Events for one order must usually be processed in order; events across different orders need not be. Partition by a key — the order id — so related events share a queue.
- **Tracing.** One business action becomes a chain of events across many services. Without a correlation id carried through every event and distributed tracing on top, debugging is archaeology.

## Real-world example (in plain words)
In a **food delivery app**, the moment you place an order, one event causes the restaurant's tablet to ring, the system to look for a rider, and your phone to show "Order confirmed" — all in parallel, none of them waiting for the others. **LinkedIn** created Apache Kafka to handle the enormous stream of activity events on its platform; Kafka is now one of the most widely used event platforms in the world.

**A second example — rebuilding the past.** Because events sit in a durable log rather than vanishing after delivery, a new analytics consumer can start reading from the beginning of the retained stream and compute months of history. "Add a report that needs last quarter's data" becomes a configuration choice rather than a data-migration project. That capability — replay — is the quiet superpower of log-based brokers.

**A third example — adding a feature without touching anything.** A retailer decides to add fraud screening to orders. In a request-driven system that means editing the checkout path, re-testing it, and accepting that fraud screening can now slow down or break checkout. With events, fraud screening is a new subscriber to `OrderPlaced`. Checkout is not modified, not redeployed, and cannot be slowed by it.

**Where it goes wrong.** A logistics company published events whose payloads contained only an id. Every consumer then called back to the publisher to fetch the details — so the publisher was now serving traffic from every consumer and was back to being a dependency for all of them. The events were decoupled; the system was not.

## Purpose & use cases
**Good fit**
- **Real-time systems**: delivery tracking, notifications, IoT sensors, fraud detection, live dashboards.
- **Many independent reactions to the same business fact** — the classic case and the clearest win.
- **Decoupling services so they do not wait on each other** and can be deployed independently.
- **High-volume work that can be processed asynchronously** — the broker absorbs bursts the consumers cannot.
- **Audit and analytics**, where a durable log of what happened is valuable in itself.

**Not a good fit**
- **When the user needs an immediate, guaranteed-consistent answer** from several systems at once — "is this seat definitely mine?" is a poor fit for eventual consistency.
- **Small, simple applications** — the broker and asynchronous flow add real complexity for little return.
- **Teams without monitoring and tracing.** Debugging an event chain without them is genuinely painful, and this is the most common reason teams regret adopting it.
- **Strict multi-entity transactions**, where you would be hand-building sagas to replace what a single database gave you free.

**Signs it is working:** new reactions are added by writing a consumer, and the original publisher has not changed in months; a consumer outage delays work rather than losing it.

**Signs of strain:** consumers that must run in a specific order; publishers that know their subscribers by name; the same event reprocessed causing duplicate side effects; events so thin that every consumer calls back to the publisher. The last two are the most common and the most damaging.

## Design principles
**The business scenario.** A food delivery company has an order service that has become the most dangerous code in the business. Over three years it accumulated direct calls to the restaurant app, rider assignment, notifications, loyalty, analytics and fraud. Placing an order now makes eleven synchronous calls; if any is slow, checkout is slow; if any fails, the order fails. Deploying any of those six services requires coordinating with the order team. They want to add fraud screening and nobody wants to touch it.

- **An event is a fact about the past; name it accordingly.** `OrderPlaced`, `PaymentFailed`. A message called `CreateOrder` is a command to a specific recipient, and treating it as an event hides coupling rather than removing it.
- **Publishers must not know their consumers.** The moment the order service special-cases loyalty, the decoupling is gone. The test for this company: can they add fraud screening without opening the order service at all? If not, it is not event-driven yet.
- **Assume at-least-once delivery; make every consumer idempotent.** The same `OrderPlaced` will sometimes arrive twice. Processing it twice must not send two confirmations or award two sets of points. Use the event id, record what has been processed, and test the duplicate path deliberately.
- **Put enough in the event.** Either carry the data consumers need, or carry a stable reference they can look up — but know which you are doing. Events so thin that every consumer calls back to the publisher rebuild the coupling you were removing, and overload the publisher.
- **Version events additively.** Add optional fields; never remove or repurpose existing ones. Consumers you have never met are reading them, and they deploy on their own schedule.
- **Design the interface for eventual consistency.** Show the customer the result of their command — "Order confirmed, finding a rider" — rather than immediately querying a view that has not caught up. This is an interface decision, not an infrastructure one, and it is where most of the perceived "bugs" come from.
- **Choose choreography or orchestration deliberately, per workflow.** Fan-out notification: choreography. The multi-step refund process with compensation: orchestration, with one component that owns the sequence.
- **Partition by a key when order matters.** All events for order #881 go to the same partition so they are processed in sequence. Do not assume global ordering; no broker gives it cheaply.
- **Invest in correlation ids and tracing before you need them.** Stamp every event with a correlation id that follows the business action across all services. The first production incident is the wrong time to discover you cannot reconstruct what happened.

## How to explain it to a client
**The situation.** Your client is the delivery company's VP of Engineering's business counterpart — the COO. Her complaint is that checkout is slow at peak, that outages in minor features take down ordering, and that every new idea seems to require changing "the order system", which everyone is afraid of.

**What to say:**

> "Think about a railway station. When a train is arriving, the announcer says so once, over the speakers. Passengers head to the platform, porters get ready, the tea seller moves closer. The announcer does not phone each person in turn, and does not wait for the tea seller to confirm before announcing the next train.
>
> Your order system currently works like an announcer who phones everyone individually. When an order is placed, it rings the restaurant, then rider assignment, then notifications, then loyalty, then analytics — one after another, waiting for each. That is why checkout is slow at peak. It is also why a problem in loyalty points — which does not matter to the customer at all — can stop someone buying dinner.
>
> We change it so the order system makes one announcement: 'order 881 was placed'. Everything that cares listens and reacts on its own.
>
> What changes for you. **Checkout gets faster**, because the customer gets their confirmation immediately rather than after eleven phone calls. **A failure in a minor feature stops being an outage** — if loyalty points is down, orders still complete and the points get awarded when it recovers. And **new ideas stop being dangerous**. You wanted fraud screening: that becomes something that listens to the announcement. We do not open the order system at all.
>
> Two honest costs.
>
> **Things become 'almost instant' rather than 'instant'.** When a customer orders, their confirmation is immediate, but the rider might be assigned half a second later. We design the screens around that — 'Order confirmed, finding you a rider' — and customers find it perfectly natural. But it is a real change, and if there is anywhere in your business where a half-second gap is unacceptable, we keep that part as it is.
>
> **Investigating problems gets harder.** Today, one order is one phone call chain you can follow. Afterwards it is an announcement and six independent reactions. We put proper tracking in from the start so we can follow one order across everything — and I want to be clear that this is not optional. Teams that skip it regret it at the first serious incident."

**If she asks "can we do it gradually?"** — "Yes, and we should. We start with the reactions that matter least to the customer — analytics, loyalty — and move them to listening. Checkout gets faster immediately and the risk is tiny. The restaurant and rider flows move last, once the pattern is proven."

**If she asks "what if an announcement gets missed?"** — "The system that carries them stores them durably. If loyalty points is down for ten minutes, the announcements wait and are processed when it returns. Nothing is lost — which is better than today, where a failed phone call means it simply never happened and nobody notices."
