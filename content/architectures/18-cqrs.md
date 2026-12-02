---
title: CQRS (Command Query Responsibility Segregation)
slug: cqrs
order: 18
level: 5
level_name: Events and data flow
category: Data style
one_liner: Use separate models — and often separate databases — for changing data and for reading data.
analogy: A library — the returns desk updates records; the catalogue search helps people find books fast.
---

# CQRS (Command Query Responsibility Segregation)

## What it means
Most applications use one model to both **change** data and **read** it. CQRS splits them:

- **Commands** change something: "place order", "update address". They go to the **write side**, which enforces the business rules.
- **Queries** only read: "show my orders", "search products". They go to the **read side**, which is optimised for speed and convenient shapes.

Think of a **library**. The returns-and-issues desk carefully updates who has which book — slow, deliberate, correct. The catalogue computer is organised purely for finding books quickly by title, author or subject. They serve different needs, so they are organised differently. Nobody suggests the catalogue should also handle returns.

**The problem it solves is one model being asked to do two jobs with opposite requirements.** The model that *changes* an order wants to be normalised, carefully validated, strict about rules, and consistent. The model that *displays* an order history wants everything already joined, denormalised, and fast. Force both onto one set of tables and every compromise hurts one of them — your writes are slowed by indexes that exist for reads, and your reads are complicated by a structure that exists for writes.

**The name is longer than the idea.** Command = change something. Query = read something. Segregation = keep them apart. The only real question is *how far* apart:

- **Lightest** — separate code paths, one database. Command handlers and query handlers, different models in code, same tables. Most of the clarity, none of the lag.
- **Middle** — separate models, one database, queries reading purpose-built views.
- **Full** — separate databases. The write store is the source of truth; a **projector** builds read stores shaped for each screen, possibly in entirely different technology.

**Most teams should start at "lightest" and move only when measurements demand it.** The full version is powerful and introduces real costs: two stores to operate, data duplicated by design, and the lag discussed below.

## Architecture diagram
```mermaid
flowchart TB
    U["User / UI"]
    U -- "command<br>place order" --> CH["Command handlers<br>business rules"]
    CH --> WDB[("Write database<br>normalised · consistent")]
    WDB -- "changes / events" --> PROJ["Projector<br>builds read views"]
    PROJ --> RDB[("Read database<br>denormalised · fast")]
    U -- "query<br>show orders" --> QH["Query handlers"]
    QH --> RDB
```
**Explanation:** The write side validates and stores changes. Each change is passed (often as an event) to a projector that updates **read views** shaped exactly for each screen — e.g., an "order history" table already joined with product names and images. Reads become simple and fast, and each side can be scaled separately.

**What to notice:**
- **Two paths that never cross.** Commands go one way through the rules; queries go another way to a store built for reading.
- **The projector is the bridge.** It turns changes into read views, and it is the only thing connecting the two sides.
- **The read store can be a different technology entirely** — Elasticsearch for search, a cache for dashboards — chosen for how it is read rather than how it is written.

**The asymmetry is the point.** Commands are few, complex and must be correct — they carry the business rules. Queries are many, simple and must be fast — they carry no rules at all. A query that modifies data defeats the entire separation, and in a healthy CQRS system the read side has no write capability at all.

**Where the write side's authority lives.** The write database is the **source of truth**. Everything on the read side is derived and, crucially, **rebuildable**. If a read view is wrong or a new screen needs a different shape, you delete it and rebuild it from the source. That property is what makes read models cheap to change — and it is worth preserving deliberately, because a read store that has accumulated data existing nowhere else has quietly become a second source of truth.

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

**Why this matters:** the gap between "Accepted" and the read side catching up is the price of the whole pattern.

It is usually milliseconds, which is invisible — except in the one case that matters most: **the user who just acted and immediately looks**. They place an order, the list does not show it, and the system looks broken even though nothing failed. Every CQRS implementation meets this, and it is the complaint that reaches support.

**The fix is interface design, not more infrastructure.** Show the result from the command's own response. Hold the new row optimistically on the client. Tell the user "processing" where a delay is genuinely possible. Adding machinery to make the read side synchronous defeats the reason you separated them.

**How the synchronisation actually works:** the write side commits the change, emits an event describing it (`OrderCreated`), and the projector consumes that event and updates the read store. That projector is ordinary software — it can lag, fail, or fall behind, so it needs monitoring like anything else. "How far behind is the read side?" should be a number on a dashboard, not a guess during an incident.

**And remember the lighter variant.** Separating read and write *code* against one database gives most of the clarity with no lag at all. It is the right starting point for the large majority of systems, and you can tell the difference between "we need clarity" and "we need to scale reads independently" by measuring.

## Real-world example (in plain words)
On an **e-commerce site**, perhaps a few thousand people place orders per minute while millions browse and search. CQRS lets the company keep a careful, consistent system for orders and a separate, search-optimised store (e.g. Elasticsearch) for browsing, each scaled to its own very different load.

**A second example — the dashboard that nearly took down checkout.** A reporting screen joined eight tables and ran every time a manager opened it. During business hours those queries competed with order processing and slowed checkout for paying customers. Moving reporting onto pre-built tables maintained by a projector removed the contention entirely. That is CQRS applied to **one screen** rather than a whole system — and that targeted use is how it is most often genuinely worth it.

**A third example — the shape mismatch.** An insurance portal shows "my policies" with the insurer name, product name, premium, renewal date and claim count. Built from the write model that is a six-table join, run on every page load. As a read view it is one table with one row per policy, maintained by a projector, read in a single indexed lookup. The business logic did not change at all; only the shape did.

**Where it goes wrong.** A team applied full CQRS to their entire application, including the admin screens used by four people. They now operate two databases, maintain projectors for every entity, and debug consistency lag on screens where nobody would have noticed a plain query. The pattern was correct and the scope was wrong.

## Purpose & use cases
**Good fit**
- **Very different read and write loads** — the classic read-heavy system, where millions browse and thousands buy.
- **Complex screens and reports** needing data combined in ways the write model makes awkward.
- **Complex business rules on the write side**, often alongside [DDD](/architectures/domain-driven-design) and [Event Sourcing](/architectures/event-sourcing).
- **When reads need a different technology** — full-text search, a graph, a cache — that the write store cannot provide.
- **Independent scaling** of reads and writes, where one is growing far faster than the other.

**Not a good fit**
- **Simple CRUD apps** — it roughly doubles the moving parts for no benefit.
- **Balanced read/write patterns** with no meaningful imbalance to exploit.
- **Cases where every read must show the very latest write immediately** and you cannot design around the delay.
- **Teams already struggling operationally**, since you are adding a second store and a projector to monitor.

**Signs it is working:** read screens are fast and simple to write; heavy reporting no longer competes with transactions; you can add a new screen by adding a read view rather than by complicating queries.

**Signs it was the wrong call:** two models to maintain for a system whose read and write loads are similar; projections constantly out of sync; developers unsure which side owns a rule. The strongest signal in favour remains a **large, genuine imbalance** between reads and writes — measure it before committing.

## Design principles
**The business scenario.** An insurance portal serves 2 million customers. They log in to view policies, download documents and check claim status — millions of reads a day. Changes are rare: a few thousand policy amendments and claims a day, each governed by genuinely complex rules. Today both run against one normalised database. The "my policies" page is a six-table join, it is the slowest page in the product, and during month-end reporting it competes with claim processing and occasionally causes timeouts for staff.

- **Apply it where the imbalance is, not everywhere.** The customer portal's read path is the problem. The internal admin screens used by forty staff are not. Scoping CQRS to the pages that justify it is the single most important decision here.
- **The write side enforces rules; the read side never does.** Commands validate and change state. Queries only read. A query that modifies data — "record that this was viewed" tucked into a read path — breaks the separation and the scaling assumption with it.
- **Shape each read model for one screen.** The "my policies" view should be close to "select everything this page needs" — already joined, already denormalised. Generic read models drift back toward the write model and you lose the benefit.
- **Treat projections as rebuildable, and keep that true.** If a read view can be deleted and rebuilt from the write store, bugs are cheap to fix and new screens are cheap to add. Never let data exist *only* on the read side.
- **Design the interface around the lag.** After a customer updates their address, show them the value they just submitted rather than re-querying. This is where almost all perceived "CQRS bugs" come from, and it is solved in the interface.
- **Monitor projection lag as a first-class metric.** "How far behind is the read side?" must be a number with an alert. A stalled projector shows customers stale data indefinitely and is invisible without monitoring.
- **Start light and let measurements promote you.** Separate the code first, against one database. Move to a separate read store when you can point at a number — query time, contention, or cost — that justifies it.
- **Make projectors idempotent.** They consume events, and events arrive at least once. Reprocessing the same event must not double-count a claim.
- **Consider event sourcing only if you need the history.** The two pair naturally — see [Event Sourcing](/architectures/event-sourcing) — but CQRS does not require it, and adopting both at once doubles the novelty your team must absorb.

## How to explain it to a client
**The situation.** Your client is the insurer's Head of Digital. Customers complain the portal is slow. Separately, her claims team has had timeouts during month-end. She has been quoted a large sum for "a bigger database" and is not convinced that is the answer.

**What to say:**

> "A bigger database would help a little, and it would be the most expensive way to buy that little. Let me explain what is actually happening.
>
> Think about a library. There is a desk where books are issued and returned — careful, deliberate work, because the records must be exactly right. And there is the catalogue, which exists purely so people can find a book quickly. Nobody suggests the catalogue should also handle returns, because the two jobs want to be organised completely differently.
>
> Your system currently does both jobs with one set of records, organised for accuracy. That is right for policy changes and claims, where correctness matters enormously. It is the wrong shape for two million customers looking at their policies, because every page view has to reassemble the answer from six different places.
>
> What I propose is a second set of records, built purely for reading. When a policy changes, we update the careful records as we do today, and then we update a simple, ready-made view of that policy. When a customer opens 'my policies', we hand them the ready-made view — one lookup instead of six.
>
> Two results. **The portal gets substantially faster**, because reading stops being hard work. And **your claims team stops being affected by customer traffic**, because customers are no longer reading from the same place your staff are writing to. That solves the month-end timeouts, which the bigger database would only have postponed.
>
> One thing to understand, because your support team will hear about it if we get it wrong. The ready-made view is updated a moment after the change — normally a fraction of a second. If a customer changes their address and immediately refreshes, there is a brief window where they might see the old one. We handle that by showing them what they just submitted rather than re-reading it, and in practice customers never notice. But it is a real property of this design and I would rather you heard it from me than from a complaint.
>
> I also want to be clear about scope. I am proposing this for the customer-facing pages, where you have two million readers and a few thousand writers. I am *not* proposing it for your internal admin screens — forty staff, balanced usage, no problem to solve. Applying this everywhere would double what your team has to look after for no benefit."

**If she asks "is this risky?"** — "Less than it sounds, because the second set of records is derived. If we get a view wrong, we delete it and rebuild it from the real records. The authoritative data — policies, claims, money — is never at risk; it stays exactly where it is, with the same rules."

**If she asks "how do we know it worked?"** — "Two numbers, both measurable before and after: the load time of the 'my policies' page, and the number of timeouts your claims team sees at month-end. If those do not move, the change did not earn its keep."
