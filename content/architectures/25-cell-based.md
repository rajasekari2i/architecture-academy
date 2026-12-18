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
<svg viewBox="0 0 760 460" xmlns="http://www.w3.org/2000/svg" class="cells" role="img" aria-label="Users enter at the top. A control plane sits in its own column on the left, outside the data plane. Inside the data plane a single wide cell router spans the top and fans out to three identical cells. Each cell contains its own load balancer, its own app services and its own data, stacked vertically and sharing nothing with the other cells.">
<text class="cells__sub" x="440" y="22" text-anchor="middle">Users</text>
<path class="cells__link" d="M440 30 V104" marker-end="url(#cells-head)" />
<rect class="cells__plane" x="16" y="74" width="104" height="364" rx="10" />
<text class="cells__planetitle" x="68" y="240" text-anchor="middle">Control</text>
<text class="cells__planetitle" x="68" y="258" text-anchor="middle">plane</text>
<text class="cells__sub" x="68" y="280" text-anchor="middle">creates cells,</text>
<text class="cells__sub" x="68" y="295" text-anchor="middle">assigns and</text>
<text class="cells__sub" x="68" y="310" text-anchor="middle">moves users</text>
<rect class="cells__plane" x="136" y="74" width="608" height="364" rx="10" />
<text class="cells__planetitle" x="150" y="96">Data plane</text>
<path class="cells__dash" d="M122 134 H146" marker-end="url(#cells-head)" />
<rect class="cells__router" x="152" y="110" width="576" height="48" rx="6" />
<text class="cells__label" x="440" y="130" text-anchor="middle">Cell router</text>
<text class="cells__sub" x="440" y="147" text-anchor="middle">the thinnest possible layer — maps a partition key to a cell</text>
<path class="cells__link" d="M250 158 V188" marker-end="url(#cells-head)" />
<rect class="cells__cell" x="164" y="194" width="172" height="230" rx="8" />
<text class="cells__celltitle" x="250" y="216" text-anchor="middle">Cell 1</text>
<text class="cells__sub" x="250" y="231" text-anchor="middle">users A–H</text>
<rect class="cells__lb" x="180" y="244" width="140" height="44" rx="6" />
<text class="cells__label" x="250" y="271" text-anchor="middle">Load balancer</text>
<path class="cells__link" d="M250 288 V300" marker-end="url(#cells-head)" />
<rect class="cells__box" x="180" y="304" width="140" height="44" rx="6" />
<text class="cells__label" x="250" y="331" text-anchor="middle">App services</text>
<path class="cells__link" d="M250 348 V360" marker-end="url(#cells-head)" />
<path class="cells__cyl" d="M222 371 a28 7 0 0 1 56 0 v26 a28 7 0 0 1 -56 0 z" />
<ellipse class="cells__cyltop" cx="250" cy="371" rx="28" ry="7" />
<text class="cells__sub" x="250" y="418" text-anchor="middle">Its own data</text>
<path class="cells__link" d="M440 158 V188" marker-end="url(#cells-head)" />
<rect class="cells__cell" x="354" y="194" width="172" height="230" rx="8" />
<text class="cells__celltitle" x="440" y="216" text-anchor="middle">Cell 2</text>
<text class="cells__sub" x="440" y="231" text-anchor="middle">users I–Q</text>
<rect class="cells__lb" x="370" y="244" width="140" height="44" rx="6" />
<text class="cells__label" x="440" y="271" text-anchor="middle">Load balancer</text>
<path class="cells__link" d="M440 288 V300" marker-end="url(#cells-head)" />
<rect class="cells__box" x="370" y="304" width="140" height="44" rx="6" />
<text class="cells__label" x="440" y="331" text-anchor="middle">App services</text>
<path class="cells__link" d="M440 348 V360" marker-end="url(#cells-head)" />
<path class="cells__cyl" d="M412 371 a28 7 0 0 1 56 0 v26 a28 7 0 0 1 -56 0 z" />
<ellipse class="cells__cyltop" cx="440" cy="371" rx="28" ry="7" />
<text class="cells__sub" x="440" y="418" text-anchor="middle">Its own data</text>
<path class="cells__link" d="M630 158 V188" marker-end="url(#cells-head)" />
<rect class="cells__cell" x="544" y="194" width="172" height="230" rx="8" />
<text class="cells__celltitle" x="630" y="216" text-anchor="middle">Cell 3</text>
<text class="cells__sub" x="630" y="231" text-anchor="middle">users R–Z</text>
<rect class="cells__lb" x="560" y="244" width="140" height="44" rx="6" />
<text class="cells__label" x="630" y="271" text-anchor="middle">Load balancer</text>
<path class="cells__link" d="M630 288 V300" marker-end="url(#cells-head)" />
<rect class="cells__box" x="560" y="304" width="140" height="44" rx="6" />
<text class="cells__label" x="630" y="331" text-anchor="middle">App services</text>
<path class="cells__link" d="M630 348 V360" marker-end="url(#cells-head)" />
<path class="cells__cyl" d="M602 371 a28 7 0 0 1 56 0 v26 a28 7 0 0 1 -56 0 z" />
<ellipse class="cells__cyltop" cx="630" cy="371" rx="28" ry="7" />
<text class="cells__sub" x="630" y="418" text-anchor="middle">Its own data</text>
<defs><marker id="cells-head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path class="cells__head" d="M0 0 L10 5 L0 10 z" /></marker></defs>
</svg>

**Explanation:**
- **Cells** are identical, complete copies of the system that share nothing with each other.
- **Each cell has its own load balancer.** It is part of the cell, not a shared layer in front of all of them — AWS's own guidance describes a cell as "an Application Load Balancer, some EC2 instances and a database", all inside the boundary. Spreading traffic across the servers *within* one cell is a different job from choosing which cell a user belongs to, and keeping them separate is what stops a busy cell from affecting a quiet one.
- The **cell router** only looks up "which cell does this user belong to?" and forwards the request. It is kept extremely simple because everything depends on it.
- The **control plane** works in the background: adding cells as the business grows and moving users between cells.
- To grow, you **add more cells** rather than making one huge system bigger.

**What to notice:**
- **There are two balancing decisions, and they are deliberately not the same one.** The router picks a *cell* by partition key — the customer or tenant id — and always sends the same user to the same cell. The load balancer inside picks a *server* within that cell, and may pick a different one every request. Collapse the two into a single shared load balancer and you have lost the architecture: every user could reach every server again.
- **The control plane is outside the data plane.** Requests never pass through it. If the provisioning system is down, no customer notices — cells keep serving. That separation is the reason an incident in tooling is not an outage.
- **The arithmetic is the whole argument.** With ten cells, a failure contained to one leaves 90% of requests unaffected. The more cells, the smaller the blast radius — and the more infrastructure to run.
- **It contains the failures that are hardest to contain otherwise.** A bad deployment, or a single malformed request that reliably crashes whatever processes it — a "poison pill" — stops at the cell boundary instead of travelling everywhere.
- **It need not multiply your infrastructure.** If the system runs on thirty servers today, a cellular version can run on the same thirty, divided between cells, plus the router. You are repartitioning capacity, not necessarily buying more.
- **Cells must not call each other.** No cross-cell API calls and no shared database — the moment one cell depends on another, a failure crosses the boundary and the isolation you paid for is gone.

## Layer-by-layer: one normal request, then one bad release
Most of the time nothing is failing, and it is worth seeing what the architecture does on an ordinary Tuesday — because the isolation is not a mode it switches into, it is how every single request is already served.

**One request, step by step.**

1. **A customer signs in and loads their dashboard.** The request arrives at the cell router.
2. **The router reads the partition key** — the customer id — and looks up which cell owns it. It does nothing else: no business logic, no database query, no authentication decisions. This is the "thinnest possible layer", and it is thin on purpose, because every request in the system passes through it.
3. **The request enters that cell and meets the cell's own load balancer.** That balancer only knows about the servers inside this cell. It picks one with capacity and forwards the request.
4. **An app service in that cell handles it,** reading and writing that cell's own database. It never reaches into another cell's data, and there is no shared database to reach into.
5. **The response goes back the way it came.** The customer has no idea a cell exists, and their next request will land in the same cell — the partition key guarantees it.

**Why this matters:** step 2 and step 3 look similar and are doing completely different jobs. The router answers *which cell*, and the answer is always the same for a given customer. The load balancer answers *which server*, and the answer may differ every time. Keeping those decisions in separate places is what makes a cell a real boundary rather than a label — a busy cell can be saturated without a quiet cell noticing, because nothing is shared between them to be saturated.

**The two halves of the system, in plain words.** The diagram labels them *data plane* and *control plane*, and the difference between them is the one idea most worth taking away.

Think of a town. The **data plane** is the roads and the signposts. Every single journey happens on it. The **control plane** is the council planning office: it decides where new streets go, which houses belong to which postal district, and prints the signposts. **No car ever drives through the planning office.**

- **The data plane is everything a customer's request actually touches.** The router, the cell's load balancer, the services, the data. It has one job — get this request to the right cell — and it is deliberately kept stupid. Routing can be as simple as DNS or an API gateway reading a mapping table. Business logic is kept out of it on purpose, because it is the one piece every request passes through: the single point of failure you cannot avoid, so it must be the piece least likely to break.
- **The control plane is the back office.** It creates new cells when existing ones fill up, decides which customer belongs to which cell, moves customers between cells when one gets too busy, watches the health of all of them, and publishes the mapping the router reads. It is where all the clever, complicated work lives — and moving one customer's data from one cell to another, without losing anything or taking them offline, is the hardest job in the whole architecture.

**The rule that makes it work: the data plane must keep running when the control plane is down.** The router does not ask the control plane anything; it reads a copy of the mapping that the control plane published earlier. So if the provisioning system, the dashboards and the migration tooling all fail at once, **no customer notices** — the signposts are still standing even though the planning office is shut. You simply cannot add cells or move customers until it is back.

That independence is not a nice-to-have. Wire the router to call the control plane on every request and you have quietly rebuilt the thing you were trying to escape: one shared component whose failure takes down everybody.

Now the day something goes wrong.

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

## Design principles
**The business scenario.** A digital bank has 4.1 million retail customers on one shared platform. Availability is 99.95%, which sounds respectable until you notice that every incident is a *total* incident — when card authorisation failed for eleven minutes in March, it failed for all 4.1 million, and the regulator asked for a written explanation. The engineering team is competent and the platform is modern; the problem is not reliability, it is that nothing limits how far a failure travels. Their new licence conditions set an explicit cap on how many customers one incident may affect.

- **Choose the partition key before anything else.** Customer id, tenant, region — this is the decision you cannot reverse cheaply, because it determines what can never be queried together. Pick the dimension that matches how failure and load actually arrive, not how your data model happens to be shaped.
- **A cell must be a complete, independent stack.** Its own compute, its own database, its own cache and queues. A cell that borrows anything from a neighbour is not a cell; it is a shard with better marketing, and it will fail in company.
- **Nothing crosses cells. Nothing.** No shared database, no shared cache, no cross-cell transaction. The moment one cell reads another's data, the blast radius is every cell again and the licence condition is unmet.
- **Keep the router the thinnest thing you can build.** It maps a partition key to a cell and does nothing else — no business logic, no enrichment, no database lookup. It is the one component shared by everyone, so it is the one component whose failure is total. Treat its simplicity as a hard requirement.
- **Keep the control plane out of the request path.** Creating cells, migrating customers and rebalancing are control-plane jobs. If a customer's payment fails because the control plane is down, you have built a dependency you specifically set out not to have.
- **Size the cell by blast radius first, cost second.** Work backwards from the licence condition: if no incident may affect more than 2% of customers, that fixes the maximum cell size and therefore the cell count. Then check the largest single customer still fits.
- **Deploy cell by cell, always.** Cells exist so that a bad release reaches one of them. A pipeline that updates all cells at once throws away the entire benefit on the most common cause of outages — your own deployments.
- **Prove it by killing a cell on purpose.** Regularly, in production. An untested blast radius is a hypothesis, and the regulator is asking for evidence, not architecture diagrams.
- **Plan rebalancing before you need it.** Customers grow unevenly and one cell will become hot. Decide early how a customer moves between cells, and accept that this is the hardest operation in the whole design — far harder than creating a cell.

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
