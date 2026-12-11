---
title: Event Sourcing
slug: event-sourcing
order: 22
level: 5
level_name: Events and data flow
category: Data style
one_liner: Store every change as an event, and calculate the current state by replaying them.
analogy: A bank passbook — your balance is the result of every deposit and withdrawal ever recorded.
---

# Event Sourcing

## What it means
Normally a database stores only the **current state**: "balance = ₹7,000". Event Sourcing stores **every change that ever happened** as an unchangeable event: "Deposited ₹10,000", "Withdrew ₹2,000", "Withdrew ₹1,000". The current state is calculated by replaying these events.

Think of a **bank passbook** or a **cricket scorecard**: the score isn't just "245/6" — every ball is recorded. From the ball-by-ball record you can rebuild the score at any moment in the match, and you can always prove how you got there.

## Architecture diagram
```mermaid
flowchart TB
    CMD["Command: Withdraw 1000"] --> AGG["Account aggregate — checks rules"]
    ES[("Event store — append-only")] -- "replay past events" --> AGG
    AGG -- "append new event: MoneyWithdrawn" --> ES
    ES --> P1["Projection: current balance view"]
    ES --> P2["Projection: monthly statement"]
    ES --> P3["Projection: fraud analytics"]
```
**Explanation:**
1. To handle a command, the system loads the account's past events and replays them to know the current balance.
2. It checks business rules (enough balance?) and **appends** a new event. Events are never updated or deleted.
3. **Projections** read the event stream and build views for screens and reports (very often combined with CQRS).

## Layer-by-layer: rebuilding state from events
| # | Event | Amount | Balance after replay |
|---|---|---|---|
| 1 | AccountOpened | – | ₹0 |
| 2 | MoneyDeposited | +₹10,000 | ₹10,000 |
| 3 | MoneyWithdrawn | −₹2,000 | ₹8,000 |
| 4 | MoneyWithdrawn | −₹1,000 | ₹7,000 |

```mermaid
flowchart TB
    E1["AccountOpened"] --> E2["Deposited 10000"] --> E3["Withdrew 2000"] --> E4["Withdrew 1000"] --> S["Current balance: 7000"]
    E2 -.->|time travel: state on any past date| T["Balance on 3 March: 10000"]
```
**Explanation:** Because history is complete, you get a perfect **audit trail**, can answer "what was the state on any date?", can fix bugs by replaying events with corrected logic, and can build brand-new reports from old data. For long histories, **snapshots** (saved state every N events) keep replay fast. Challenges: changing event formats over time, and deleting personal data for privacy laws needs special techniques.

## Real-world example (in plain words)
**Banking and accounting ledgers** have worked this way for centuries — accountants never erase an entry; they add a correcting entry. **Git** is another familiar example: every commit is recorded, and any past version of the code can be rebuilt.

**Layman example:** in a **hospital records system**, every change to a patient's medication is stored as an event with who made it and when. If there's a dispute, the full history shows exactly what was prescribed on which day.

## Purpose & use cases
**Good fit**
- Finance, banking, insurance, healthcare and legal systems needing complete audit history.
- Systems where "how did we get here?" matters as much as "where are we now?".
- Complex domains combined with DDD and CQRS.

**Not a good fit**
- Simple CRUD apps — significant extra complexity.
- Teams new to the pattern on tight deadlines.
- Data that must be fully erasable without special design.

## How to explain it to a client
> "Instead of just storing the latest numbers, the system keeps a permanent record of every change, like a bank passbook. You get a complete audit trail and can see exactly what your data looked like at any point in time."
