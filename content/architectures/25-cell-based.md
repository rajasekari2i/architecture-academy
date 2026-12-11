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
**The situation.** Your client is the COO of a payroll SaaS serving 5,000 companies. On the 28th of last month — payday — a faulty release corrupted salary slips for **every customer at once**. It was fixed in forty minutes, but forty minutes on payday meant penalty clauses, a weekend of apologies, and two of her largest accounts now asking pointed questions about availability guarantees before renewal. She wants to know how to make sure the next bad release cannot reach everybody.

**What to say:**

> "Nothing I can offer will stop a bad release existing. What we can change is how many of your customers one ever reaches.
>
> Think of a ship. The reason a hull breach does not sink it is that the hull is divided into watertight compartments. One floods, the doors close, the ship keeps sailing. It is not that the ship never springs a leak — it is that a leak is survivable by design.
>
> **Instead of one giant system, we run several identical, fully separate copies, each serving a group of your customers.** Call them cells. Ten cells, five hundred companies each. Every cell has its own servers, its own database, its own copy of the application. A thin router in front knows which cell each customer belongs to.
>
> Now replay last month. The faulty release goes out to one cell first. Five hundred companies see it, not five thousand. We watch for ten minutes, spot the problem, and roll that cell back — and the other 4,500 companies never knew there was an incident. **If anything goes wrong — a bad update or a hardware failure — only one group is affected for a short time, while everyone else carries on as normal.**
>
> There is a second benefit your sales team will want. Because a cell is a real boundary, you can promise a large customer their own cell, or a cell in a particular country, and actually mean it — which is a conversation you cannot have today."

**If she asks "doesn't running ten copies cost ten times as much?"** — "Not ten times, but yes, meaningfully more — you are duplicating infrastructure on purpose, and you will need real automation to manage it. Price it against what you already know: the penalty clauses from one payday outage, and the renewal risk on the two accounts now asking. For most platforms this is cheap insurance; for a small product it would be an extravagance, and I would tell you so."

**If she asks "can customers in different cells still see each other's data?"** — "They do not need to, and that is what makes your business a good fit. Payroll is naturally private per company. Where this pattern struggles is a product built around data everyone shares — one global leaderboard, one social graph — because splitting that is genuinely hard. You do not have that problem."

**If she asks "won't releases get slower?"** — "They get safer, and in practice faster. Today a release is one frightening all-or-nothing event, so it happens rarely and carries a lot of change. With cells you release to one, watch, then continue — so the blast radius of any mistake is a tenth of what it is now, and the team stops needing a big-bang Thursday."

**If she asks "how many cells?"** — "Enough that losing one is an inconvenience rather than a crisis, and few enough that your team can still reason about them. For five thousand customers, something like ten is a sensible start. The number should follow your contracts: if your largest customer cannot share a failure with anyone, they get their own."
