---
title: Modular Monolith
slug: modular-monolith
order: 12
level: 3
level_name: Thinking in business domains
category: Deployment style
one_liner: One deployable application, divided internally into strongly separated business modules.
analogy: An apartment building — one building, but separate flats with their own locked doors.
---

# Modular Monolith

## What it means
A modular monolith is still **one application deployed as one unit**, but inside it is divided into **modules with strict boundaries** — usually one per business area (bounded context). Modules talk to each other only through public interfaces or events, never by reaching into each other's internals or tables.

Think of an **apartment building**: one building, one address, shared lifts and water supply (one deployment). But each family has its own flat with a locked door (module). You knock on the door (public interface); you don't walk into someone's kitchen.

## Architecture diagram
```mermaid
flowchart TB
    U["Users"] --> API
    subgraph API["Single application — one deployment"]
        direction LR
        subgraph M1["Catalog module"]
            P1["Public API"] --- I1["Internal code"]
        end
        subgraph M2["Orders module"]
            P2["Public API"] --- I2["Internal code"]
        end
        subgraph M3["Payments module"]
            P3["Public API"] --- I3["Internal code"]
        end
        M2 -- "calls public API" --> M1
        M2 -- "OrderPlaced event" --> M3
    end
    I1 --> D1[("catalog schema")]
    I2 --> D2[("orders schema")]
    I3 --> D3[("payments schema")]
```
**Explanation:** All modules run in the same process and are released together, so it stays as simple to operate as a monolith. But each module owns its own data (separate schema or tables) and exposes a small public API. This gives most of the organisational benefits of microservices without network complexity.

## Layer-by-layer: allowed and forbidden communication
```mermaid
flowchart LR
    O["Orders module"] -- "Allowed: public API call" --> C["Catalog public API"]
    O -- "Allowed: publish event" --> BUS["In-process event bus"] --> PAY["Payments module"]
    O -.->|Forbidden: read catalog tables directly| CT[("catalog tables")]
    O -.->|Forbidden: use Catalog internal classes| CI["Catalog internals"]
```
**Explanation:** The boundaries are enforced with code rules (separate projects/packages, architecture tests). Because the modules are already independent, any one of them can later be extracted into a microservice with limited effort.

## Real-world example (in plain words)
**Shopify** has publicly described running one of the largest Ruby on Rails codebases as a modular monolith — deliberately choosing to divide it into well-bounded components instead of breaking it into microservices.

**Layman example:** a growing **school management SaaS** with Admissions, Fees, Timetable and Exams modules. A team of 20 developers works in separate modules, but the product is still deployed and monitored as one app on a few servers.

## Purpose & use cases
**Good fit**
- Growing products and medium-sized teams (roughly 10–50 developers).
- Businesses that may need microservices later but not yet.
- When you want clean boundaries without the cost of distributed systems.

**Not a good fit**
- Modules that need very different scaling or different technologies.
- Many teams that need to release completely independently, many times a day.

## How to explain it to a client
> "We build one application that is simple and cheap to run, but we divide it inside into clearly separated business areas. If one area grows a lot later, we can lift it out into its own service without rebuilding everything."
