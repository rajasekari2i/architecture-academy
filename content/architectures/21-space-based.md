---
title: Space-Based Architecture
slug: space-based
order: 21
level: 6
level_name: Specialised and extreme scale
category: Scalability style
one_liner: Many processing units each hold the data in memory, so the database is no longer the bottleneck during huge traffic spikes.
analogy: Many ticket counters, each with a live copy of the seat chart — instead of one counter with a giant queue.
---

# Space-Based Architecture

## What it means
In most systems, when traffic explodes the **database** becomes the bottleneck. Every request ends up waiting for the same component, and that component is the one you cannot simply clone. Space-Based architecture — also called the **cloud architecture pattern** — removes the database from the critical path altogether.

Data is kept **in memory** inside many **processing units**, copies are kept in step through a shared in-memory **data grid** (the "space"), and the database is updated **in the background**, asynchronously.

Think of selling tickets for a cricket final. One counter with one master seat chart creates a massive queue. Instead, open 50 counters, each with a **live copy** of the seat chart that instantly syncs with the others. Sales happen at every counter at once, and the official records office is updated a little later.

**The name comes from "tuple space"** — an old idea for distributed shared memory. The "space" is one logical memory shared across many machines, each holding part of it and keeping copies in step. The modern vocabulary is **in-memory data grid**.

**The architecture has exactly two primary components**, and it is worth learning them properly because this is the least familiar pattern in the course:

1. **Processing unit** — contains the application itself (web components and business logic), an **in-memory data grid** holding the data it works on, a **replication engine** that propagates its changes to other units, and optionally an **asynchronous persistent store** for failover. A small application might be one processing unit; a large one is split by functional area.
2. **Virtualised middleware** — the controller. It handles requests, sessions, data replication, distributed processing and the starting and stopping of processing units.

Because there is **no central database in the request path**, the database bottleneck disappears and you get near-unlimited scaling *within the application*. Processing units start and stop dynamically as load rises and falls — which is what the pattern means by **variable scalability**.

**The trade is severe and should be stated plainly.** Memory is finite and volatile. This suits **short-lived, high-volume data** — seat holds, bids, cart contents — and is a poor fit for a core ledger where a write must be durable the instant it is acknowledged.

## Architecture diagram
<svg viewBox="0 0 760 614" xmlns="http://www.w3.org/2000/svg" class="space" role="img" aria-label="Three replicated processing units, each holding application modules, an in-memory data grid and a replication engine. The units replicate to each other and sit above a virtualised middleware band containing the messaging, data and processing grids and the deployment manager. Below, a data reader and data pump load the units from the database at start-up, and a second data pump and data writer push changes back to it asynchronously.">
<rect class="space__pu" x="100" y="24" width="193" height="200" rx="8" />
<text class="space__putitle" x="196" y="46" text-anchor="middle">Processing unit 1</text>
<rect class="space__mod" x="149" y="56" width="26" height="22" rx="3" />
<rect class="space__mod" x="183" y="56" width="26" height="22" rx="3" />
<rect class="space__mod" x="217" y="56" width="26" height="22" rx="3" />
<rect class="space__inner" x="112" y="90" width="169" height="64" rx="5" />
<text class="space__innerlabel" x="196" y="112" text-anchor="middle">In-memory data grid</text>
<text class="space__sub" x="162" y="136" text-anchor="middle">cache</text>
<rect class="space__cache" x="188" y="127" width="13" height="11" rx="2" />
<rect class="space__cache" x="206" y="127" width="13" height="11" rx="2" />
<rect class="space__cache" x="224" y="127" width="13" height="11" rx="2" />
<rect class="space__inner" x="112" y="166" width="169" height="38" rx="5" />
<text class="space__innerlabel" x="196" y="190" text-anchor="middle">Replication engine</text>
<rect class="space__pu" x="323" y="24" width="193" height="200" rx="8" />
<text class="space__putitle" x="419" y="46" text-anchor="middle">Processing unit 2</text>
<rect class="space__mod" x="372" y="56" width="26" height="22" rx="3" />
<rect class="space__mod" x="406" y="56" width="26" height="22" rx="3" />
<rect class="space__mod" x="440" y="56" width="26" height="22" rx="3" />
<rect class="space__inner" x="335" y="90" width="169" height="64" rx="5" />
<text class="space__innerlabel" x="419" y="112" text-anchor="middle">In-memory data grid</text>
<text class="space__sub" x="385" y="136" text-anchor="middle">cache</text>
<rect class="space__cache" x="411" y="127" width="13" height="11" rx="2" />
<rect class="space__cache" x="429" y="127" width="13" height="11" rx="2" />
<rect class="space__cache" x="447" y="127" width="13" height="11" rx="2" />
<rect class="space__inner" x="335" y="166" width="169" height="38" rx="5" />
<text class="space__innerlabel" x="419" y="190" text-anchor="middle">Replication engine</text>
<rect class="space__pu" x="546" y="24" width="193" height="200" rx="8" />
<text class="space__putitle" x="642" y="46" text-anchor="middle">Processing unit 3</text>
<rect class="space__mod" x="595" y="56" width="26" height="22" rx="3" />
<rect class="space__mod" x="629" y="56" width="26" height="22" rx="3" />
<rect class="space__mod" x="663" y="56" width="26" height="22" rx="3" />
<rect class="space__inner" x="558" y="90" width="169" height="64" rx="5" />
<text class="space__innerlabel" x="642" y="112" text-anchor="middle">In-memory data grid</text>
<text class="space__sub" x="608" y="136" text-anchor="middle">cache</text>
<rect class="space__cache" x="634" y="127" width="13" height="11" rx="2" />
<rect class="space__cache" x="652" y="127" width="13" height="11" rx="2" />
<rect class="space__cache" x="670" y="127" width="13" height="11" rx="2" />
<rect class="space__inner" x="558" y="166" width="169" height="38" rx="5" />
<text class="space__innerlabel" x="642" y="190" text-anchor="middle">Replication engine</text>
<path class="space__link" d="M293 185 L323 185" marker-start="url(#sb-head)" marker-end="url(#sb-head)" />
<path class="space__link" d="M516 185 L546 185" marker-start="url(#sb-head)" marker-end="url(#sb-head)" />
<rect class="space__band" x="100" y="272" width="639" height="104" rx="8" />
<text class="space__bandtitle" x="419" y="298" text-anchor="middle">Virtualised middleware</text>
<rect class="space__cell" x="112" y="312" width="146" height="48" rx="5" />
<text class="space__celltext" x="185" y="341" text-anchor="middle">Messaging grid</text>
<rect class="space__cell" x="268" y="312" width="146" height="48" rx="5" />
<text class="space__celltext" x="341" y="341" text-anchor="middle">Data grid</text>
<rect class="space__cell" x="424" y="312" width="146" height="48" rx="5" />
<text class="space__celltext" x="497" y="341" text-anchor="middle">Processing grid</text>
<rect class="space__cell" x="580" y="312" width="146" height="48" rx="5" />
<text class="space__celltext" x="653" y="341" text-anchor="middle">Deployment manager</text>
<path class="space__link" d="M196 224 L196 272" marker-start="url(#sb-head)" marker-end="url(#sb-head)" />
<path class="space__link" d="M419 224 L419 272" marker-start="url(#sb-head)" marker-end="url(#sb-head)" />
<path class="space__link" d="M642 224 L642 272" marker-start="url(#sb-head)" marker-end="url(#sb-head)" />
<rect class="space__box" x="130" y="458" width="150" height="44" rx="6" />
<text class="space__boxtext" x="205" y="485" text-anchor="middle">Data pump</text>
<rect class="space__box" x="130" y="518" width="150" height="44" rx="6" />
<text class="space__boxtext" x="205" y="545" text-anchor="middle">Data pump</text>
<rect class="space__box" x="330" y="458" width="150" height="44" rx="6" />
<text class="space__boxtext" x="405" y="485" text-anchor="middle">Data reader</text>
<rect class="space__box" x="330" y="518" width="150" height="44" rx="6" />
<text class="space__boxtext" x="405" y="545" text-anchor="middle">Data writer</text>
<path class="space__db" d="M580 452 a80 18 0 0 1 160 0 L740 568 a80 18 0 0 1 -160 0 Z" />
<ellipse class="space__dbtop" cx="660" cy="452" rx="80" ry="18" />
<text class="space__boxtext" x="660" y="516" text-anchor="middle">Database</text>
<path class="space__link" d="M580 480 L480 480" marker-end="url(#sb-head)" />
<path class="space__link" d="M330 480 L280 480" marker-end="url(#sb-head)" />
<path class="space__link" d="M130 480 L40 480 L40 120 L100 120" marker-end="url(#sb-head)" />
<path class="space__link" d="M100 142 L66 142 L66 540 L130 540" marker-end="url(#sb-head)" />
<path class="space__link" d="M280 540 L330 540" marker-end="url(#sb-head)" />
<path class="space__link" d="M480 540 L580 540" marker-end="url(#sb-head)" />
<text class="space__lane" x="205" y="446" text-anchor="middle">loads the space at start-up</text>
<text class="space__lane" x="205" y="584" text-anchor="middle">writes back asynchronously</text>
<defs><marker id="sb-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path class="space__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:** Read it top to bottom. **Processing units** are the whole application, replicated: each carries the business logic *and* the data that logic needs, held in memory. Because a unit is self-sufficient, any unit can answer any request, and a new one can be started in seconds without asking a database for permission.

- **Inside a unit** sit the application modules, an **in-memory data grid** holding its working set with a cache in front of it, and a **replication engine** whose only job is to push this unit's changes out to the others and accept theirs.
- **The replication engines talk directly to each other.** That is the horizontal arrow between units — there is no central coordinator in the request path.
- **The virtualised middleware** is the infrastructure the units run on, not a layer requests pass through: the *messaging grid* routes a request to a unit, the *data grid* keeps the in-memory copies consistent, the *processing grid* coordinates work that spans units, and the *deployment manager* starts and stops units as load changes.
- **The database is reached only by the data pumps.** A **data reader** fills the space at start-up; a **data writer** drains changes back asynchronously. Nothing in the request path waits for either.

**What to notice:**
- **No arrow runs from a processing unit to the database, and that missing arrow is the point.** Every request is answered from memory. The database stops being a participant in the request and becomes the system of record.
- **The data flows out through a pump, not a transaction.** A write is acknowledged once it is in memory and replicated, then drains to the database later. This is the trade the whole style is built on, and it is why you cannot have a strict "the money left the account the instant I clicked" guarantee here.
- **The middleware sits beside the request, not inside it.** Messaging, replication, coordination and deployment are infrastructure; a request that is already on the right unit touches none of them.
- **Scaling means adding another unit, not a bigger database.** Because each unit is identical and self-sufficient, capacity grows by copying a box — which is what "linear scalability" means in practice.
- **Every unit holds the same data.** This is the constraint hiding behind the speed: the working set has to fit in one unit's memory, which is why this style suits a few hot entities under enormous load rather than a large, cold, sprawling dataset.

## Layer-by-layer: the middleware components
```mermaid
flowchart LR
    VM["Virtualised middleware"] --> MG["Messaging grid: routes requests to units"]
    VM --> DG["Data grid: replicates data between units"]
    VM --> PG["Processing grid: coordinates multi-unit work"]
    VM --> DM["Deployment manager: starts and stops units by load"]
```
**Explanation:** These components are usually provided by products like **Hazelcast**, **Apache Ignite** or **GigaSpaces**. Trade-offs: it is complex and expensive to build and test, memory limits the amount of data, and keeping in-memory copies consistent is hard — so it suits short-lived, high-volume data like seat holds or bids.

**Why this matters:** these four pieces are what you are really buying, and they are the reason this architecture is purchased rather than built.

- **Messaging grid** — receives each incoming request and decides which processing unit should handle it, along with session information. It can be as simple as round-robin or as clever as next-available, tracking which unit is working on what.
- **Data grid** — the most important component in the pattern. It works with the replication engine in each processing unit so that when one unit changes data, the others learn about it. Because the messaging grid may send the next request to a *different* unit, this replication is what makes the system behave as one.
- **Processing grid** — coordinates work that spans more than one processing unit, orchestrating between them when a single request needs both.
- **Deployment manager** — continuously watches response times and user load, starting new processing units when load rises and shutting them down when it falls. This is the component that makes "variable scalability" automatic rather than a manual scramble.

Implementing those four correctly is a multi-year problem, which is why Hazelcast, Apache Ignite and GigaSpaces exist as products.

**The consistency question you must answer.** Replication takes time, however small. Two counters could both believe seat 14A is free. Different products offer different guarantees — and choosing the weakest one that your business can tolerate is the central design decision. For seat holds, a brief conflict resolved by the grid is acceptable. For a bank ledger it is not, which is why this pattern does not belong there.

**And it is eventually durable.** There is a window in which a write exists in memory but not yet on disk. Design the data writer to queue and retry, because a lost write here is lost business.

## Real-world example (in plain words)
- **Concert and match ticket sales**, when millions try to book in the first few minutes.
- **Online auctions and bidding**, where thousands of bids arrive per second near the deadline.
- **Flash sales** on e-commerce sites, and **trading platforms** handling bursts of orders.

**The canonical case — an auction site.** The site continually receives bids through browser requests. For each bid it records the amount with a timestamp, updates the latest bid for that item, and returns the result. Near a popular auction's close, thousands of bids per second all concern the *same item* — so the one record everyone wants to touch is exactly the hot spot a conventional database handles worst.

**In plain words — why the counter goes wrong.** In a flash sale, a thousand requests per second all ask "is this item still in stock?" Against a single database row they queue behind the same lock and the site stalls. Everyone is waiting for the same tiny piece of data. In a data grid that counter lives in memory, replicated between units, and the same contention is resolved in microseconds.

**The cost, stated plainly:** licences, a great deal of memory, and a genuinely difficult testing problem. Reproducing a traffic spike *and* a node failure at the same time is hard — and that combination is precisely when the design is tested. Teams that skip that test discover their replication assumptions during the sale.

**Where it is the wrong answer.** Most systems that believe they need this actually need caching, read replicas and a queue. Those are vastly cheaper, well understood, and usually sufficient. This pattern earns its place only when you have *measured* the database as the bottleneck and exhausted the ordinary remedies.

## Purpose & use cases
**Good fit**
- **Extreme and unpredictable traffic spikes** — on-sales, flash sales, auction closes, live events.
- **Very high concurrent users with low-latency requirements**, where a database round trip per request is already too slow.
- **Short-lived, high-volume data that fits in memory** — seat holds, bids, cart contents, sessions.
- **Workloads with severe contention on a few hot records**, which is the case conventional databases handle worst.
- **Applications needing capacity to appear and disappear automatically** with load.

**Not a good fit**
- **Large datasets that cannot fit in memory** — this is a hard constraint, not a tuning problem.
- **Systems requiring strict, immediate consistency with the database**, such as a core banking ledger.
- **Budget-sensitive or small projects** — it is costly in licences, memory and expertise.
- **Teams without the skill to operate a data grid.** This is specialist infrastructure.

**Signs it is the right call:** traffic arrives in extreme, unpredictable bursts; the hot data is small and short-lived; and **you have measured** the database as the bottleneck rather than assumed it.

**Signs it is not:** the dataset cannot fit in memory; a write must be durable the instant it is acknowledged; or caching and read replicas have not yet been tried. The last one disqualifies most candidates.

## Design principles
**The business scenario.** A ticketing platform sells seats for stadium concerts. When a major tour goes on sale, 400,000 people hit the site in the first ninety seconds, nearly all of them contending for the same few thousand seats. Their current system holds seat availability in PostgreSQL; under load, requests queue on row locks, response times go from 80ms to 30 seconds, and the last on-sale failed publicly. They have already added read replicas and caching — reads are fine. The problem is contention on *writes* to a small, extremely hot dataset. This is one of the few genuine candidates for this pattern.

- **Keep the database off the request path.** Requests are served from memory; the database is written asynchronously. The moment a request waits on the database, the benefit is gone and you are back to queueing.
- **Partition data so each unit owns a slice.** Route a given event's seats consistently to the same processing unit so most work is local rather than coordinated across the grid. Contention you can avoid is cheaper than contention you must resolve.
- **Replicate for redundancy, and know your consistency guarantee.** Memory is volatile; copies on other units are what make losing a machine survivable. Understand exactly what your grid promises when two units update the same seat — and design the booking flow around that promise rather than assuming strong consistency.
- **Only short-lived, memory-sized data belongs in the space.** Seat holds and bids — yes. The customer's order history — no; that lives in the database and is read normally.
- **Make the data writer robust.** It is the path from memory to permanent storage. Queue writes, retry them, monitor the lag, and alert when it grows. A lost write here is a seat sold twice or a payment unrecorded.
- **Autoscale on real load signals.** The deployment manager must add units as the rush *begins*, not after it has passed. Pre-warm units before a known on-sale; a cold start during the first ninety seconds is worthless.
- **Design for node failure during peak, and test exactly that.** The genuinely hard scenario is a unit dying while traffic is at maximum. Rehearse it. Most teams test scale and failure separately and are surprised by the combination.
- **Accept the consistency trade explicitly, with the business.** This is eventual durability. Someone commercial must agree that a very rare double-sold seat, handled by a refund process, is preferable to the site falling over — because that is the actual trade being made.
- **Exhaust the cheap options first, and show the numbers.** Caching, read replicas, queueing, better indexes. If those solve it, do that instead. This pattern should be justified by a measurement, never by ambition.

## How to explain it to a client
**The situation.** Your client is the ticketing platform's CEO. The last major on-sale failed publicly — the site was unusable for twenty minutes, it made the news, and the promoter is considering a competitor. He wants to know what went wrong and what it costs to make sure it does not happen again.

**What to say:**

> "Picture selling tickets at a stadium with one counter and one seat chart. Everyone who wants a ticket queues at that counter, because there is only one chart and only one person can write on it at a time. However many staff you hire, the queue is set by that single chart.
>
> That is exactly what happened. Your system keeps the seat availability in one database, and when four hundred thousand people arrived in ninety seconds they all queued for the same few rows of it. Adding servers did not help, because the servers were not the problem — they were all waiting at the same counter.
>
> What I propose is fifty counters, each with its own live copy of the seat chart, kept in step with each other instantly. Sales happen at every counter simultaneously. The official records office — your database — is updated continuously in the background, just not while the customer is waiting.
>
> That is the only way I know to handle a demand shape like yours. It is also genuinely expensive and genuinely complex, and I would not recommend it for most businesses. Your situation is unusual: you have enormous bursts, a small amount of very contested data, and you have already tried the cheaper fixes.
>
> Three things I need you to understand before we commit.
>
> **It costs real money** — licences for the grid software, a lot of memory, and people who know how to run it. This is a capability you are buying, not a library.
>
> **There is a theoretical possibility of selling a seat twice.** With fifty counters sharing a chart, two could momentarily believe the same seat is free. We make this vanishingly rare, and we need a refund-and-apology process for when it is not. I want you to decide, commercially, that a handful of such incidents is preferable to the site going down — because that is genuinely the trade.
>
> **And the hard part is testing.** The dangerous scenario is not heavy traffic; it is a machine failing *during* heavy traffic. We rehearse that deliberately before an on-sale. Most teams test the two separately and are surprised by the combination."

**If he asks "why not just a bigger database?"** — "Because the limit is not size, it is contention. Everyone wants the same few rows at the same instant. A bigger machine makes each wait slightly shorter; it does not remove the queue. Your own numbers show it — reads are fine, and reads are what a bigger machine fixes."

**If he asks "do we need this everywhere?"** — "No, and we should not. Only the seat availability during an on-sale needs it. Your account pages, order history and reporting stay exactly as they are, on the database, where they work perfectly well and cost a fraction as much."
