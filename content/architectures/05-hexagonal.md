---
title: Hexagonal Architecture (Ports and Adapters)
slug: hexagonal
order: 5
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Business logic sits in the centre and connects to the outside world only through "ports" and swappable "adapters".
analogy: A laptop with standard ports — plug in any charger, monitor or keyboard through the right adapter.
---

# Hexagonal Architecture (Ports and Adapters)

## What it means
Invented by Alistair Cockburn, this style puts the **business logic (the core)** in the middle and treats everything else — web UI, database, email, payment providers — as **external things that plug in**.
- A **port** is a standard socket defined by the core: "I need a way to save orders" or "I offer a way to place orders".
- An **adapter** is the plug that connects a real technology to that port: a PostgreSQL adapter, a REST API adapter, a Stripe adapter.

Think of a **laptop**: it has USB-C ports. It doesn't care whether you plug in a Dell monitor or an LG one, a charger or a keyboard — as long as the plug fits the port. The laptop (core) never changes; only the adapters do. The hexagon shape is just a drawing with many sides for many ports — the number six has no special meaning.

## Architecture diagram
```mermaid
flowchart LR
    subgraph DRIVING["Driving side — who uses the app"]
        A1["REST API adapter"]
        A2["Mobile / web UI adapter"]
        A3["Automated test adapter"]
    end
    subgraph CORE["Application core — business logic"]
        IP["Input port: PlaceOrder"]
        BL["Business rules"]
        OP1["Output port: OrderRepository"]
        OP2["Output port: PaymentGateway"]
        OP3["Output port: Notifier"]
        IP --> BL --> OP1 & OP2 & OP3
    end
    subgraph DRIVEN["Driven side — what the app uses"]
        B1["PostgreSQL adapter"]
        B2["Stripe / Razorpay adapter"]
        B3["Email / SMS adapter"]
    end
    A1 & A2 & A3 --> IP
    OP1 --> B1
    OP2 --> B2
    OP3 --> B3
```
**Explanation:**
- **Left (driving) adapters** start actions: a web request, a mobile app, or an automated test calls the input port.
- **Core** contains pure business rules and knows nothing about HTTP, SQL or Stripe.
- **Right (driven) adapters** are called by the core through output ports to store data, take payments or send messages.
The golden rule: **the core depends on nothing outside it; adapters depend on the core.**

## Layer-by-layer: swapping adapters
```mermaid
flowchart TB
    CORE["Core: needs OrderRepository port"]
    CORE -.->|in production| P["PostgreSQL adapter"]
    CORE -.->|in tests| T["In-memory adapter: fast, no database"]
    CORE -.->|after migration| MG["MongoDB adapter"]
```
**Explanation:** Because the core only knows the *port* (an interface), you can plug in a real database in production, a fake in-memory one for fast tests, or move to a new database later — without changing a single business rule.

## Real-world example (in plain words)
Netflix's studio engineering team has written publicly about using hexagonal architecture so that they could switch where their data came from (moving from one backend system to another) without rewriting their business logic.

**Layman example:** an Indian e-commerce company uses Razorpay for payments. Later it wants to add PayU for lower fees. With hexagonal architecture the checkout rules stay untouched — developers just write a new "PayU adapter" and plug it into the existing payment port.

## Purpose & use cases
**Good fit**
- Long-lived business applications expected to evolve for years.
- Systems with many integrations (payment gateways, SMS, ERP, third-party APIs).
- When you expect to change vendors, databases or frameworks.
- When strong automated testing of business rules is required.

**Not a good fit**
- Simple CRUD apps with little business logic — the extra interfaces add work without benefit.
- Short-lived prototypes.

## How to explain it to a client
> "We keep your business rules in a protected centre and connect databases, payment providers and other services through standard 'plugs'. If you ever want to change a vendor, we replace only the plug — not your whole system."
