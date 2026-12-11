---
title: Cell-Based Architecture
slug: cell-based
order: 25
level: 6
level_name: Specialised and extreme scale
category: Resilience style
one_liner: Run many identical, isolated copies of the whole system ("cells"), each serving a slice of users, so one failure only affects that slice.
analogy: A ship's watertight compartments — if one floods, the ship keeps sailing.
---

# Cell-Based Architecture

## What it means
In a cell-based architecture the system is split into **self-contained copies called cells**. Each cell contains everything needed to serve users — services, databases, caches — and serves only a **fixed slice of users or traffic** (for example customers 1–100,000, or one data-centre zone).

A thin **cell router** in front sends every request to the right cell. A **control plane** creates new cells and decides which users belong to which cell.

Think of a **ship's watertight compartments** (the "bulkhead" idea). If one compartment floods, the doors close and the ship keeps sailing. In software, if a bad deployment, overload or hardware fault hits one cell, only that cell's users are affected — not everyone.

## Architecture diagram
```mermaid
flowchart TB
    U["Users"] --> R["Cell router<br>thin, very reliable"]
    CP["Control plane<br>creates cells,<br>assigns users"] -.-> R
    R --> C1
    R --> C2
    R --> C3
    subgraph C1["Cell 1 — users A to H"]
        S1["App services"] --> D1[("Data")]
    end
    subgraph C2["Cell 2 — users I to Q"]
        S2["App services"] --> D2[("Data")]
    end
    subgraph C3["Cell 3 — users R to Z"]
        S3["App services"] --> D3[("Data")]
    end
```
**Explanation:**
- **Cells** are identical, complete copies of the system that share nothing with each other.
- The **cell router** only looks up "which cell does this user belong to?" and forwards the request. It is kept extremely simple because everything depends on it.
- The **control plane** works in the background: adding cells as the business grows and moving users between cells.
- To grow, you **add more cells** rather than making one huge system bigger.

## Layer-by-layer: containing a failure
```mermaid
sequenceDiagram
    participant Dev as Release pipeline
    participant C1 as Cell 1
    participant C2 as Cell 2
    participant C3 as Cell 3
    Dev->>C1: Deploy new version to one cell first
    C1-->>Dev: Error rate rises
    Dev->>C1: Roll back Cell 1
    Note over C2,C3: Cells 2 and 3 never received the bad version — their users saw no problem
    Dev->>C1: Fixed version
    Dev->>C2: Roll out cell by cell
    Dev->>C3: Roll out cell by cell
```
**Explanation:** Releases go out **one cell at a time**, so a bad change hurts a small slice of users before it is caught. The same isolation limits the damage from overload, data corruption or a failing data-centre zone. The price: you run many copies of everything, need tooling to manage them, and features that combine data across all users (global search, company-wide reports) need extra design.

## Real-world example (in plain words)
- **Slack** moved most of its critical user-facing services to cells after partial outages caused by networking failures in a single cloud availability zone.
- **DoorDash** routes traffic by availability-zone cells in its service mesh, which also reduced data-transfer costs.
- **Roblox** has described reorganising its infrastructure into cells. AWS publishes guidance on the pattern for its customers.

**Layman example:** a **payroll SaaS** serving 5,000 companies. Each cell serves about 500 companies. When a faulty update breaks salary slips, only the 500 companies in the first cell see it — and only for minutes — instead of all 5,000 on payday.

## Purpose & use cases
**Good fit**
- Large platforms that cannot afford widespread outages for reputational, financial or contractual reasons.
- Multi-tenant SaaS needing strong isolation between customers (or regulatory separation by region).
- Systems that must recover very quickly and lose almost no data during incidents.

**Not a good fit**
- Startups and small products — it needs serious investment in platform tooling.
- Systems built around global data that every user shares (a single social graph, global leaderboards) — splitting into cells is hard.
- Teams without strong automation for deployment and monitoring.

## How to explain it to a client
> "Instead of one giant system, we run several identical, fully separate copies, each serving a group of your customers. If anything goes wrong — a bad update or a hardware failure — only one group is affected for a short time, while everyone else carries on as normal."
