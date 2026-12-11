---
title: Domain-Driven Design (DDD)
slug: domain-driven-design
order: 11
level: 3
level_name: Thinking in business domains
category: Design approach
one_liner: Shape the software around the business — its language, its departments and its rules.
analogy: A hospital — each department has its own experts, vocabulary and records.
---

# Domain-Driven Design (DDD)

## What it means
Introduced by Eric Evans, DDD says: **the structure of the software should mirror the structure of the business.** Developers work closely with business experts and use the same words they use (the **ubiquitous language**).

A key insight is that the same word means different things in different parts of a business. In a **hospital**, a "patient" at the reception desk means a name, ID and insurance; in surgery it means a medical history and blood group; in billing it means invoices. Instead of one giant "Patient" that tries to serve everyone, DDD creates separate **bounded contexts** — like hospital departments — each with its own model.

## Architecture diagram — context map
```mermaid
flowchart LR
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

## Real-world example (in plain words)
Uber has described reorganising its thousands of microservices into a smaller number of business **domains** (its "Domain-Oriented Microservice Architecture") — DDD thinking applied at huge scale.

**Layman example:** an **airline**. Booking, Check-in, Baggage, Loyalty Miles and Crew Scheduling are different contexts. "Passenger" in Loyalty is about miles and tier status; in Check-in it's about seat and boarding pass. Keeping them separate stops one team's change from breaking another's.

## Purpose & use cases
**Good fit**
- Complex businesses with many rules: banking, insurance, logistics, healthcare, airlines.
- Large systems with multiple teams — contexts give each team clear ownership.
- Before designing microservices — DDD tells you where to cut.

**Not a good fit**
- Simple CRUD apps without real business rules.
- Projects with no access to business experts.

## How to explain it to a client
> "We design the software around how your business actually works, using your own terms. Each department gets its own clear area in the system, so changes in one department don't cause problems in another."
