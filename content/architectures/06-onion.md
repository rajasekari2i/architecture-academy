---
title: Onion Architecture
slug: onion
order: 6
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Code is arranged in rings around the business model; every dependency points inward.
analogy: A castle with walls — the treasure is in the centre, guarded by rings of walls.
---

# Onion Architecture

## What it means
Proposed by Jeffrey Palermo, Onion Architecture arranges code in **concentric rings**. The **domain model** (business concepts and rules) is in the centre; technology like databases and UI is on the outermost ring.

The one rule: **inner rings never know about outer rings.** Outer rings may use inner rings, never the reverse.

Think of a **castle**: the treasure (business rules) sits in the centre keep. Rings of walls surround it. Visitors (UI, database, external systems) stay on the outside and reach inward through gates — the treasure never travels outside.

## Architecture diagram
```mermaid
flowchart TB
    subgraph OUTER["Outer ring — Infrastructure, UI, Tests"]
        subgraph APPSVC["Application Services ring"]
            subgraph DOMSVC["Domain Services ring"]
                subgraph MODEL["Domain Model — centre"]
                    E["Entities: Policy, Customer, Claim"]
                end
                DS["Domain services: PremiumCalculator"]
            end
            AS["Use cases: IssuePolicy, FileClaim"]
        end
        UI["Web UI / API"]
        DB["Database repositories"]
        EXT["External services"]
    end
```
**Explanation (from centre outward):**
1. **Domain Model** — the core business objects and their rules (e.g., a Claim cannot exceed the Policy limit).
2. **Domain Services** — business logic that involves several objects (e.g., calculating a premium).
3. **Application Services** — the use cases: steps the application performs, using the inner rings.
4. **Outer ring** — UI, database code, file storage, external APIs and tests.

## Layer-by-layer: the dependency rule
```mermaid
flowchart LR
    UI["UI / API"] --> APP["Application Services"]
    INFRA["Infrastructure: SQL repository"] --> IFACE["Repository interface — defined in inner ring"]
    APP --> DOM["Domain Services"] --> MOD["Domain Model"]
    APP --> IFACE
```
**Explanation:** The inner ring defines an *interface* ("I need to save a policy"). The outer ring *implements* it with real SQL. This is called **dependency inversion**: the database depends on the business, not the business on the database. Compare with Layered architecture, where the business layer depends on the data layer.

## Real-world example (in plain words)
An **insurance company's policy system**. The rules for calculating premiums and approving claims are complex and change because of regulations, not because of technology. With Onion Architecture those rules sit in the centre. When the company moves from an on-premise SQL Server to a cloud database, only the outer ring changes. Onion Architecture is especially popular in .NET enterprise projects.

## Purpose & use cases
**Good fit**
- Enterprise applications with rich, complex business rules.
- Long-term systems where technology will change but business rules must remain stable.
- Teams practising Domain-Driven Design.

**Not a good fit**
- Simple data-entry apps.
- Small teams under heavy time pressure with little business logic.

## Hexagonal vs Onion vs Clean
All three share the same heart: **business logic in the centre, technology at the edge, dependencies pointing inward.** Hexagonal talks in "ports and adapters", Onion in "rings", and Clean adds named layers like "use cases". Learn one well and the others feel familiar.

## How to explain it to a client
> "Your business rules are the most valuable part of the system, so we put them at the centre and protect them. Databases and screens sit on the outside and can be replaced without touching the rules that run your business."
