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
flowchart TB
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
**The situation.** Your client is the managing director of an online retailer. Forty developers in four teams, one large application, one release every second Thursday. Three weeks ago a bug in product search took the whole site down for ninety minutes — on a sale day. Her CTO is now proposing microservices; her finance director has heard what that costs to run. She wants to know whether there is anything in between.

**What to say:**

> "There is, and it is worth understanding why your outage was so expensive.
>
> Today everything you sell runs inside one application — search, product pages, checkout, accounts. That has one consequence you felt directly: a fault anywhere can take down everything, because it is all one program. And it has a second one you feel every fortnight: all four teams have to be ready on the same Thursday, so the slowest piece of work sets the pace for everyone.
>
> Now picture a market street instead. The bakery, the pharmacy and the bookshop each have their own shopfront, their own stockroom and their own staff. Customers walk from one to the next without thinking about it. If the bookshop closes for a day, you can still buy bread.
>
> That is what we would build. **We'll split your platform into a few independent web applications, one per business area, each with its own team, screens and data.** Catalogue is one. Checkout is another. Accounts is a third. A customer clicks from a product page to the basket and simply moves from one to the next — to them it is one website.
>
> Two things follow. **If one area has a problem, the others keep running** — a search outage costs you search, not checkout. And each team releases when its own work is ready, so nobody waits for the fortnightly train.
>
> The important part is what we are *not* proposing. The fashionable answer is microservices — breaking the shop into hundreds of tiny pieces. That genuinely suits companies with a thousand engineers. At your size it would mean paying for a great deal of monitoring, automation and on-call cover to manage complexity you created on purpose. **We avoid the cost of managing hundreds of tiny services** by stopping at four or five real business areas — roughly one per team you already have."

**If she asks "won't it feel like three different websites?"** — "That is the real trade-off, and I would rather you hear it from me now. The areas are separate applications, so keeping them looking and feeling identical takes deliberate work: one shared design system, one set of components, and the discipline to use them. It is very achievable — large retailers run exactly this way — but if your ambition is a single seamless app where nothing ever reloads, this is the wrong shape and we should talk about something else."

**If she asks "what happens when checkout needs a price from the catalogue?"** — "It already has it. Rather than phoning the catalogue every time a customer loads the basket, checkout keeps its own copy of the prices it needs, updated in the background whenever catalogue changes one. That is why checkout survives a catalogue outage. The cost is that a price change takes a few seconds to appear everywhere rather than being instant — which for a price is almost always fine, and we would handle the rare exceptions explicitly."

**If she asks "do we have to rewrite everything first?"** — "No, and I would advise against it. We carve off one business area at a time, starting with whichever hurts most — probably search, given the outage. The old application keeps serving everything else while the new area takes over its traffic. If an area turns out to be the wrong boundary, you have lost one area's work, not a year."

**If she asks "how do I know four is the right number?"** — "Count the conversations, not the code. If two areas need each other's data constantly and in real time, they are one area and we should not split them. If a team can describe what it owns in a sentence a customer would recognise — 'everything about finding a product' — that is a system. You already have four teams organised roughly that way, which is usually the strongest clue."
