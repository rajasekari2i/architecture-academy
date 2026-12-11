---
title: Self-Contained Systems (SCS)
slug: self-contained-systems
order: 16
level: 4
level_name: Distributed systems
category: Deployment style
one_liner: A few larger, independent web applications — each with its own screens, logic and data — owned end to end by one team.
analogy: A row of shops in a market street — each shop has its own front, stockroom and staff, and you walk from one to the next.
---

# Self-Contained Systems (SCS)

## What it means
Self-Contained Systems, promoted by the consultancy INNOQ, sit **between a modular monolith and microservices**. The system is split into a small number of **autonomous web applications**, usually one per business area. Each SCS:
- Has its **own user interface, business logic and database**.
- Is owned by **one team** and deployed independently.
- **Works on its own** — if another SCS is down, it keeps serving users.
- Integrates with others mainly through **links in the UI** and **asynchronous messages**, not synchronous calls.
- Shares no business code with other systems.

Think of a **market street**. The bakery, the pharmacy and the bookshop each have their own shopfront, stockroom and staff. Customers walk from one shop to the next. If the bookshop closes for a day, you can still buy bread. Compare that with microservices, which are more like many tiny stalls *inside* one shop, all sharing the same shopfront.

## Architecture diagram
```mermaid
flowchart LR
    U(["Customer's browser"])
    subgraph S1["Catalog SCS — Team A"]
        UI1["Web UI"] --> L1["Logic"] --> D1[("Catalog DB")]
    end
    subgraph S2["Checkout SCS — Team B"]
        UI2["Web UI"] --> L2["Logic"] --> D2[("Orders DB")]
    end
    subgraph S3["Account SCS — Team C"]
        UI3["Web UI"] --> L3["Logic"] --> D3[("Customers DB")]
    end
    U --> UI1
    UI1 -- "link: Add to cart" --> UI2
    UI2 -- "link: My account" --> UI3
    L2 -. "OrderPlaced event" .-> L3
    L1 -. "PriceChanged event" .-> L2
```
**Explanation:** Each system is a complete vertical web app. Users move between them through ordinary links, so the UIs are stitched together like pages of one website. Data that one system needs from another is copied asynchronously through events (for example Checkout keeps its own copy of prices), so no system has to wait for another one to answer.

## Layer-by-layer: SCS compared with its neighbours
```mermaid
flowchart LR
    MM["Modular Monolith: 1 deployable app, many modules"] --> SCS["Self-Contained Systems: 3 to 15 independent web apps, each with UI"] --> MS["Microservices: dozens to hundreds of small services, shared UI"]
```
| | Modular Monolith | Self-Contained Systems | Microservices |
|---|---|---|---|
| Deployable units | 1 | A few (one per business area) | Many |
| User interface | Shared | **Each system has its own** | Usually one shared frontend |
| Communication | In-process calls | Links + async events | APIs + events, often synchronous |
| Operations effort | Low | Medium | High |

**Explanation:** SCS gives teams real independence — separate releases, technology choices and databases — while keeping the number of moving parts far lower than microservices.

## Real-world example (in plain words)
German online retailer **Otto** is often cited as an example: it rebuilt its shop as independent "verticals" such as search, product pages and ordering, each owned by its own team.

**Layman example:** a **university portal** with three systems — Admissions, Courses and Fees. Each department's team owns its own app and database. A student clicks from "My courses" to "Pay fees" and lands in the Fees system. During exam-results week the Courses system is busy, but Admissions keeps working normally.

## Purpose & use cases
**Good fit**
- Medium-to-large web platforms with a handful of clear business areas.
- Organisations with several teams that need independent releases, but not dozens of services.
- Replacing a large old monolith step by step, one business area at a time.

**Not a good fit**
- Small products with one team — a modular monolith is simpler.
- Products that need one seamless single-page app experience across all areas (separate UIs are harder to make feel identical).
- Business areas that constantly need each other's data in real time.

## How to explain it to a client
> "We'll split your platform into a few independent web applications, one per business area, each with its own team, screens and data. If one area has a problem, the others keep running — and we avoid the cost of managing hundreds of tiny services."
