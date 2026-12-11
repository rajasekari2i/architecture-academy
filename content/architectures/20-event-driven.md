---
title: Event-Driven Architecture
slug: event-driven
order: 20
level: 5
level_name: Events and data flow
category: Communication style
one_liner: Parts of the system announce what happened; any interested part reacts on its own.
analogy: A railway station announcement — everyone who cares about that train reacts; the announcer doesn't call each person.
---

# Event-Driven Architecture

## What it means
Components communicate by publishing **events** — facts about something that happened, like "OrderPlaced" or "PaymentFailed". The publisher doesn't know or care who listens. Any number of **consumers** subscribe and react independently.

Think of a **railway station announcement**: "Train 12627 is arriving on platform 3." Passengers move to the platform, porters get ready, the tea vendor walks over. The announcer doesn't phone each person; everyone who cares just reacts.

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

## Real-world example (in plain words)
In a **food delivery app**, the moment you place an order, one event triggers the restaurant tablet to ring, the system to look for a rider, and your phone to show "Order confirmed" — all in parallel. **LinkedIn** created Apache Kafka to handle the enormous stream of activity events on its platform; Kafka is now one of the most widely used event platforms.

## Purpose & use cases
**Good fit**
- Real-time systems: delivery tracking, notifications, IoT sensors, fraud detection.
- Many independent reactions to the same business fact.
- Decoupling microservices so they don't wait on each other.
- High-volume systems where work can be processed asynchronously.

**Not a good fit**
- When the user needs an immediate, guaranteed-consistent answer from several systems.
- Small, simple applications — the broker and asynchronous flow add complexity.
- Teams without monitoring to trace event flows.

## How to explain it to a client
> "When something important happens — like a new order — the system announces it, and every department that cares reacts instantly and independently. Adding new features later is easy, because we just add another listener without disturbing what already works."
