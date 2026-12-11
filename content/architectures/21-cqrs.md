---
title: CQRS (Command Query Responsibility Segregation)
slug: cqrs
order: 21
level: 5
level_name: Events and data flow
category: Data style
one_liner: Use separate models — and often separate databases — for changing data and for reading data.
analogy: A library — the returns desk updates records; the catalogue search helps people find books fast.
---

# CQRS (Command Query Responsibility Segregation)

## What it means
Most applications use one model to both **change** data and **read** data. CQRS splits them:
- **Commands** change something: "Place order", "Update address". They go to the **write side**, which enforces business rules.
- **Queries** only read: "Show my orders", "Search products". They go to the **read side**, which is optimised for speed and convenient formats.

Think of a **library**: the returns-and-issues desk carefully updates who has which book (write side). The catalogue computer is organised purely for finding books quickly by title, author or subject (read side). They serve different needs, so they're organised differently.

## Architecture diagram
```mermaid
flowchart TB
    U["User / UI"] -- "Commands: place order" --> CH["Command handlers — business rules"]
    CH --> WDB[("Write database — normalised, consistent")]
    WDB -- "changes / events" --> PROJ["Projector — builds read views"]
    PROJ --> RDB[("Read database — denormalised, fast")]
    U -- "Queries: show orders" --> QH["Query handlers"]
    QH --> RDB
```
**Explanation:** The write side validates and stores changes. Each change is passed (often as an event) to a projector that updates **read views** shaped exactly for each screen — e.g., an "order history" table already joined with product names and images. Reads become simple and fast, and each side can be scaled separately.

## Layer-by-layer: eventual consistency
```mermaid
sequenceDiagram
    participant U as User
    participant W as Write side
    participant P as Projector
    participant R as Read side
    U->>W: Place order
    W-->>U: Accepted
    W->>P: OrderPlaced event
    U->>R: View my orders — immediately
    R-->>U: May not show the new order yet
    P->>R: Update read view — milliseconds later
    U->>R: View my orders again
    R-->>U: New order appears
```
**Explanation:** Because the read side is updated slightly later, it is **eventually consistent**. Usually the delay is milliseconds, but the UI should be designed for it (e.g., show "Order placed" from the command result). CQRS can also be applied in a lighter form — separate read and write code using the same database — without this delay.

## Real-world example (in plain words)
On an **e-commerce site**, perhaps a few thousand people place orders per minute, while millions browse and search products. CQRS lets the company keep a careful, consistent system for orders and a separate, super-fast search-optimised store (e.g., Elasticsearch) for browsing, each scaled to its own load.

Another example: **dashboards and reports** that combine data from many tables can read from pre-built report tables instead of running heavy queries on the live order database.

## Purpose & use cases
**Good fit**
- Very different read and write loads (read-heavy systems).
- Complex screens and reports that need data combined in many ways.
- Complex business rules on the write side (often paired with DDD and Event Sourcing).

**Not a good fit**
- Simple CRUD apps — it doubles the moving parts.
- Cases where every read must show the very latest write immediately and you can't design around the delay.

## How to explain it to a client
> "We separate the part of the system that records changes from the part that shows information. Recording stays accurate and safe, while browsing and reports become very fast — and each can grow independently."
