---
title: Space-Based Architecture
slug: space-based
order: 24
level: 6
level_name: Specialised and extreme scale
category: Scalability style
one_liner: Many processing units each hold the data in memory, so the database is no longer the bottleneck during huge traffic spikes.
analogy: Many ticket counters, each with a live copy of the seat chart — instead of one counter with a giant queue.
---

# Space-Based Architecture

## What it means
In most systems, when traffic explodes, the **database** becomes the bottleneck — every request waits for it. Space-Based architecture removes the database from the critical path. Data is kept in **memory** inside many **processing units**, copies are kept in sync through a shared in-memory **data grid** (the "space"), and the database is updated **in the background**.

Think of selling tickets for a cricket final. One counter with one master seat chart creates a massive queue. Instead, open 50 counters, each with a **live copy** of the seat chart that instantly syncs with the others. Sales happen at every counter at once, and the official records office is updated a little later.

## Architecture diagram
```mermaid
flowchart TB
    U["Millions of users"] --> LB["Load balancer"]
    LB --> PU1["Processing unit 1: app + in-memory data"]
    LB --> PU2["Processing unit 2: app + in-memory data"]
    LB --> PU3["Processing unit 3: app + in-memory data"]
    PU1 <--> GRID["Data grid: keeps in-memory copies in sync"]
    PU2 <--> GRID
    PU3 <--> GRID
    GRID --> DW["Data writer: background updates"] --> DB[("Database")]
    DB --> DR["Data reader: loads data at start-up"] --> GRID
```
**Explanation:** Requests are handled entirely from memory, which is extremely fast. When load rises, more processing units are started automatically. The database is written asynchronously by **data writers**, and **data readers** load data into memory on start-up.

## Layer-by-layer: the middleware components
```mermaid
flowchart LR
    VM["Virtualised middleware"] --> MG["Messaging grid: routes requests to units"]
    VM --> DG["Data grid: replicates data between units"]
    VM --> PG["Processing grid: coordinates multi-unit work"]
    VM --> DM["Deployment manager: starts and stops units by load"]
```
**Explanation:** These components are usually provided by products like **Hazelcast**, **Apache Ignite** or **GigaSpaces**. Trade-offs: it is complex and expensive to build and test, memory limits the amount of data, and keeping in-memory copies consistent is hard — so it suits short-lived, high-volume data like seat holds or bids.

## Real-world example (in plain words)
- **Concert and match ticket sales** when millions try to book in the first few minutes.
- **Online auctions and bidding**, where thousands of bids arrive per second near the deadline.
- **Flash sales** on e-commerce sites, and **trading platforms** handling bursts of orders.

## Purpose & use cases
**Good fit**
- Extreme and unpredictable traffic spikes.
- Very high concurrent users with low-latency requirements.
- Short-lived, high-volume data that fits in memory.

**Not a good fit**
- Large datasets that cannot fit in memory.
- Systems requiring strict, immediate consistency with the database (e.g., core banking ledger).
- Budget-sensitive or small projects — it's costly and complex.

## How to explain it to a client
> "For your biggest traffic spikes, we keep the critical data in fast memory spread across many servers, so customers aren't stuck waiting on a single database. The system adds servers automatically when the rush begins and saves everything safely in the background."
