---
title: Monolithic Architecture
slug: monolithic
order: 1
level: 1
level_name: Foundations
category: Deployment style
one_liner: The whole application is built, deployed and run as one single unit.
analogy: A big department store — everything under one roof, one building, one set of doors.
---

# Monolithic Architecture

## What it means
A **monolith** ("one stone") is an application where all features — login, products, orders, payments, reports — live in **one codebase**, are built together and are deployed as **one unit**, usually talking to **one database**.

Think of a **department store**: clothes, electronics, groceries and a pharmacy all under one roof. Customers go to one place, one management team runs it, and if the store closes, every department closes.

## Architecture diagram
```mermaid
flowchart TB
    U["Users: browser / mobile"] --> APP
    subgraph APP["One Application — deployed as a single unit"]
        UI["Web pages / API"]
        M1["Users module"]
        M2["Products module"]
        M3["Orders module"]
        M4["Payments module"]
        UI --> M1 & M2 & M3 & M4
    end
    APP --> DB[("One shared database")]
```
**Explanation:** Every request from users reaches the same application. Inside it, modules call each other directly (fast, simple function calls). All data sits in one database. To release a change to *any* module, the whole application is rebuilt and redeployed.

## Layer-by-layer: how a monolith scales
```mermaid
flowchart TD
    LB["Load balancer"] --> C1["Copy 1 of the whole app"]
    LB --> C2["Copy 2 of the whole app"]
    LB --> C3["Copy 3 of the whole app"]
    C1 & C2 & C3 --> DB[("Shared database")]
```
**Explanation:** When traffic grows, you run several identical copies of the *entire* app behind a load balancer. This works well, but if only "Search" is busy you still have to copy everything, and the single database often becomes the bottleneck.

## Real-world example (in plain words)
Almost every successful company **started as a monolith** — Amazon, Netflix and Shopify included — because it is the fastest way to launch. Stack Overflow is a famous example of a very popular website that has run for years on a largely monolithic application with a modest number of servers, proving a well-built monolith can handle huge traffic.

**Layman example:** a local bakery's online ordering website. One small app handles the menu, the cart, payments and the admin page. One developer can understand all of it.

## Purpose & use cases
**Good fit**
- Startups and MVPs that need to launch fast.
- Small teams (roughly one to fifteen developers).
- Simple or not-yet-understood business domains.
- Internal tools and admin portals.

**Not a good fit**
- Many teams working on the same code and blocking each other's releases.
- Parts of the system needing very different scaling (e.g., search gets 100× more traffic than billing).
- Systems where one bug must not take everything down.

## How to explain it to a client
> "We'll build your system as one well-organised application. It's the fastest and cheapest way to launch, easy to test and easy to run. If your business grows a lot, we can split parts out later."
