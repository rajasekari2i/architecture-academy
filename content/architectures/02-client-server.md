---
title: Client-Server Architecture
slug: client-server
order: 2
level: 1
level_name: Foundations
category: Communication style
one_liner: Clients ask for things; a central server does the work and answers.
analogy: A customer orders at a restaurant counter; the kitchen prepares and serves.
---

# Client-Server Architecture

## What it means
The system has two roles:

- **Client** — what the user touches: a browser, a mobile app, a desktop app. It *asks*.
- **Server** — a central system that holds the data and the rules. It *answers*.

Like a **restaurant**: customers place orders at the counter; the kitchen prepares the food and hands it back. Customers never walk into the kitchen.

**The problem it solves is sharing.** If every phone kept its own copy of your bank balance, there would be no single truth and no way to settle a disagreement. Centralising the data and the rules gives one authoritative answer, one place to enforce security, and one place to fix a bug. That is why practically every application you use is built this way.

Two clarifications matter, because both are commonly misread.

**"Server" is a role, not a machine.** One server role may be fifty machines behind a load balancer; a single laptop may play both roles during development. What defines the architecture is the *relationship*: one side asks, the other is responsible for answering correctly.

**It is a conversation, not a pipeline.** The client sends a **request**, the server sends a **response**, and that exchange is the unit of everything. Typing a web address sends an HTTP request; the server returns HTML, CSS and JavaScript; your browser assembles a page. Tapping "refresh" in a banking app sends a request carrying your identity; the server decides what you are allowed to see and returns only that.

A few supporting pieces show up in almost every real system: a **network** carrying the traffic, **middleware** handling cross-cutting concerns like authentication, messaging and logging, a **database** holding the data, and **application logic** holding the rules. The architecture is really a statement about where each of those lives — and the answer is "on the server, where you control it".

## Architecture diagram
```mermaid
flowchart LR
    C1["Web browser"] --> NET(("Internet"))
    C2["Mobile app"] --> NET
    C3["Desktop app"] --> NET
    NET --> S["Server: business logic"]
    S --> DB[("Database")]
```
**Explanation:** Many different clients connect over the network to the same server. The server checks who you are, applies the rules, reads or writes the database and sends back a response. Data stays in one controlled place.

**What to notice:**
- **Many client types, one server.** Web, Android and iOS all reach the same logic, so a pricing rule is fixed once rather than three times.
- **The network is in the middle, on purpose.** It is also the slowest and least reliable part of the picture, which is why batching requests and handling failure matter so much.
- **Only the server touches the database.** Clients never hold database credentials, which is what makes the security model workable.

## The tiers: 1, 2, 3 and N
"Client-server" describes a relationship, not a fixed shape. The real design question is **where the business logic runs, and how many machines the work is spread across** — and the answer gives four well-known arrangements.

### 1-tier — everything in one program
```mermaid
flowchart TB
    subgraph ONE["One machine — a single program"]
        direction TB
        U["Presentation — the screen"]
        L["Business logic — the rules"]
        D[("Local data — a file on disk")]
        U --> L --> D
    end
```
**Explanation:** All three responsibilities live in one program on one machine. Excel with a local spreadsheet, or an offline desktop tool. There is no network and no server, so strictly this is not client-server at all — it is the baseline the others are measured against. Simple and fast to build, but single-user: two people cannot share the data, and there is nothing to scale.

### 2-tier — client and server
```mermaid
flowchart LR
    C["Client<br>presentation layer — the UI"]
    subgraph SRV["Server — one machine"]
        direction TB
        L["Business logic"]
        D[("Data storage")]
        L --> D
    end
    C -- "request" --> L
    L -. "response" .-> C
```
**Explanation:** Two parts. The **client** is the presentation layer — it draws the screen and collects input. The **server** holds the business logic *and* the data storage **together on one machine**.

That pairing is the whole point of the name: there are two tiers because there are two machines, not because there are two kinds of code. It is simple and quick for a limited number of users, and it has a clear ceiling — logic and data compete for the same CPU, memory and disk, so you cannot give the rules more capacity without also paying for the database, or the other way round.

*(You will also meet an older variant where the rules sit on the client — a "fat client" talking straight to a database server. Same two tiers, logic on the other side.)*

### 3-tier — the modern norm
```mermaid
flowchart LR
    M["Mobile app"] --> APP
    W["Web browser"] --> APP
    K["Desktop / laptop app"] --> APP["Application server<br>business logic — the rules"]
    APP --> DB[("Database server<br>data layer — storage")]
```
**Explanation:** The server from 2-tier is split in two, and the clients multiply.

- **Presentation tier** — many kinds of client. A phone, a browser and a desktop app all talk to the same backend, so a rule is written once and every device obeys it.
- **Application tier** — a dedicated server holding the business logic. It authenticates the caller, applies the rules and decides what data is needed.
- **Data tier** — a separate database server that only the application server talks to.

Splitting logic from data is what makes this the modern norm. Each tier can now be scaled, secured and replaced on its own, and no client is ever given database credentials. Almost every web and mobile application you use is this shape.

### N-tier — specialised layers added
```mermaid
flowchart TB
    CL["Clients<br>mobile · web · desktop"]
    GW["API gateway<br>authentication · rate limiting"]
    APP["Application services<br>business logic"]
    CA[("Cache")]
    MQ["Message queue"]
    WK["Background workers"]
    DAL["Data access layer"]
    DB[("Database")]

    CL --> GW --> APP
    APP -- "reads" --> CA
    APP -- "slow work" --> MQ --> WK
    APP --> DAL
    WK --> DAL
    DAL --> DB
```
**Explanation:** 3-tier with extra layers added as scale demands them, each doing one job and talking only to its neighbours.

- An **API gateway** handles authentication and rate limiting, so every service behind it can assume the caller is already verified.
- A **cache** absorbs repeated reads before they reach the database.
- A **message queue** and **background workers** take slow work — sending email, generating reports — off the request path, so the user is not kept waiting.
- A **data access layer** concentrates database knowledge in one place.

Each layer can be scaled and deployed independently. The cost is more moving parts, a little more latency per hop, and a real need for monitoring: a slow request now means finding *which* layer is slow.

| | Business logic runs on | Data storage | Good for | Main weakness |
|---|---|---|---|---|
| 1-tier | the one machine | same machine | Offline single-user tools | No sharing, no scaling |
| 2-tier | the server | same server as the logic | Small internal apps | Logic and data compete for one machine |
| 3-tier | its own application server | its own database server | Web and mobile apps, SaaS | One more hop to operate |
| N-tier | several specialised layers | its own server, behind a cache | Large platforms at scale | Complex to design, debug and monitor |

The jump that matters most is **2-tier to 3-tier**. Giving the business logic its own server is what lets you scale the rules separately from the storage, and keeps the database reachable only from a machine you control.

## Layer-by-layer: a request and response
```mermaid
sequenceDiagram
    participant C as Client - mobile app
    participant S as Server
    participant D as Database
    C->>S: "Show my last 5 orders"
    S->>S: Check login and permissions
    S->>D: Query orders for this user
    D-->>S: 5 orders
    S-->>C: Orders list in JSON
    C->>C: Draw the list on screen
```
**Explanation:** The client only handles display and user input. The server handles security and data. This is the 3-tier shape from the section above, traced through one request.

**Why this matters:** notice where the work happens. The client does one cheap thing — draw a list. The server does the two things that must not be got wrong: it checks *who you are and what you may see*, then fetches only that.

A browser's developer tools let anyone change what the client sends. So every check the client makes is a convenience for honest users, and every check that actually protects you happens on the server. The practical rule: validate on the client for a fast, friendly experience, and validate again on the server because that is the only check that counts.

**What actually travels.** Underneath that simple arrow there is more going on than most diagrams admit. A domain name is translated to an address by **DNS**. A connection is established over **TCP/IP** to a specific **port** — 443 for HTTPS. The request and response are encrypted with **TLS**, so anyone watching the network sees nothing useful. The server may consult a **cache** before troubling the database. Each of those is a place where things can be fast, slow, or broken, which is why "the app is slow" is rarely one problem.

**Two ways to build the client side**, and the choice is visible to users:
- **Client-side rendering** — the browser downloads a mostly empty page plus JavaScript, then asks the server for data and fills the page in. Feels fast once loaded; slower on the very first view.
- **Server-side rendering** — the server sends a finished page, then JavaScript takes over. Better first impression and better for search engines; more work per request on the server.

Neither is "correct". They move work between the two sides, which is the central decision this architecture keeps asking you to make.

## Real-world example (in plain words)
**Gmail, WhatsApp, online banking.** Your phone or browser is the client; Google's, Meta's or the bank's servers keep your emails, messages and balance. If you lose your phone, your data is still safe on the server — which is the clearest everyday demonstration of why the data lives centrally.

**A second example — the same data, three different answers.** A clinic has a receptionist's desktop application, a doctor's tablet app and a patient's phone app. All three ask the same server. The receptionist sees today's appointments, the doctor sees medical history, the patient sees only their own record. One server, one database, three different answers — because the server decides what each caller is allowed to see. Put that logic on the clients instead and you have three places to get it wrong.

**A third example — where it shows up that you don't think about.** A smart thermostat reporting temperature to a cloud service is client-server. So is a point-of-sale terminal, an airline check-in kiosk, and a hospital's records system. The pattern is so dominant that most "architectures" in this course are really *variations on how the server side is organised internally*.

**Where it strains.** A bank's mobile app is slow for customers in a distant region, because every request crosses an ocean. Nothing is broken — the architecture is simply showing its cost. The fixes are well understood: put content closer to users with a CDN, cache aggressively, and keep responses small. None of them change the model; they just reduce how often you pay for it.

## Purpose & use cases
**Good fit**
- **Practically every web and mobile application.** This is the default, and departing from it needs a reason.
- **When data must be kept centrally, secured and shared** between many users — which is most business software.
- **When several kinds of client need the same data** — web, Android, iOS, partner API — and must agree with each other.
- **Where auditing and control matter**: one place to log who did what, one place to revoke access.

**Not a good fit**
- **Applications that must work fully offline.** It is possible, but it means designing sync and conflict resolution, which is a serious project in itself.
- **Situations where a central authority is unacceptable** — censorship-resistant networks, decentralised ledgers. That is [Peer-to-Peer](/architectures/peer-to-peer).
- **Ultra-low-latency local control**, like a robot's safety loop, where a network round trip is too slow to be in the path at all.

**Signs it is working:** adding a new kind of client means writing a client, not re-implementing rules; you can revoke someone's access in one place and it takes effect everywhere.

**Signs of strain:** the server is a single point of failure, or users far from your data centre see slow responses. Neither means abandoning the model — they mean adding redundancy, load balancing and edge caching. The model only breaks down when you genuinely need *no* central authority.

## Design principles
**The business scenario.** A regional bank is replacing a fifteen-year-old branch application with a platform serving four clients: branch desktops, an internet banking site, a customer mobile app, and a partner API for a fintech. The regulator requires them to prove that the same rules apply on every channel, to produce an audit trail of who accessed what, and to keep customer data encrypted. Their old system put rules in the branch application, which is precisely why they cannot answer the regulator today.

- **Never trust the client.** A browser or mobile app can be modified by anyone — field validation, hidden form values, even the app binary. Every rule, permission check and validation must be enforced *again* on the server. For the bank, this is not a best practice; it is the difference between a provable control and a suggestion.
- **Put the rules on the server, once.** "Can this customer transfer this amount?" has exactly one implementation, and all four clients call it. That is how the bank answers "prove the same rules apply on every channel" with a demonstration rather than a promise.
- **Keep the server stateless where you can.** If each request carries everything needed to handle it — typically a signed token — then any server can answer it, and you can add or remove servers freely. Session state pinned to a specific machine is what makes scaling and failover painful later.
- **Treat the API as a contract, and version it.** Once a mobile app is on customers' phones you cannot force an upgrade. Old and new versions will be live simultaneously for months, so plan for it rather than discovering it.
- **Design for an unreliable network.** Set timeouts on everything, retry safely, and make operations **idempotent** so a retried transfer does not debit twice. Show the user something honest when the connection drops.
- **Secure the channel and the store separately.** TLS protects data in transit; encryption and access control protect it at rest. Centralised authentication and authorisation are the main *reason* to put everything on a server, so make them good.
- **Scale deliberately — out before up.** Vertical scaling (a bigger machine) is simple and has a hard ceiling. Horizontal scaling (more machines behind a load balancer) is what actually carries you, and it only works if the server is stateless.
- **Cache close to the reader.** A CDN for static assets, a cache in front of expensive queries. For the bank's distant customers this is the single biggest perceived-speed improvement available, and it changes no business logic.
- **Remove the single point of failure.** One server is one outage. Redundancy, health checks and automatic failover turn "the bank is down" into "one machine was replaced and nobody noticed".

## How to explain it to a client
**The situation.** Your client is the bank's head of digital. He has four channels, a regulator asking awkward questions, and a previous system where the branch application contained rules nobody else had. He wants to understand what you are proposing in terms he can repeat to his audit committee.

**What to say:**

> "Think about how a restaurant works. Customers sit in the dining room and order. The kitchen cooks. Customers never walk into the kitchen — not because we don't trust them exactly, but because the kitchen is where the standards are kept, and you can only guarantee those standards if there is one kitchen.
>
> Your system will work the same way. Your branch staff, your website, your mobile app and your fintech partner are all customers in the dining room. They show things to people and collect what people type. The kitchen — our servers — holds your customer data and every rule about what may happen to it.
>
> This gives you three things your audit committee will care about.
>
> **One set of rules.** 'Can this customer transfer this amount?' is decided in exactly one place. When the regulator asks you to prove every channel behaves identically, we show them that one place and the tests that prove it — rather than asking four teams to swear they implemented it the same way.
>
> **One place to control access.** When an employee leaves, you revoke them once and it takes effect everywhere, instantly. When you need to show who looked at a customer's record last March, there is one log to search.
>
> **One place to fix things.** When a rule changes, we change the kitchen. Your staff and your customers do not have to install anything, and your partner's integration keeps working.
>
> There are two costs I want you to hear up front. Everything depends on the network, so customers far from our data centre will see it a little slower — we fix most of that by keeping copies of the non-sensitive parts closer to them. And a central kitchen is a central risk: if it stops, everyone stops. So we don't run one. We run several, behind a distributor that notices when one is unhealthy and sends work to the others. That redundancy is a real line in the budget, and it is the line I would least like you to cut."

**If he asks "why can't the mobile app just check the limit itself?"** — "It can, and it should — to give the customer a fast, friendly message. But that check is a courtesy, not a control. Anyone can modify what an app sends. The only check that protects the bank is the one the kitchen makes, and that is the one your regulator will ask to see."

**If he asks "isn't this just how everything works?"** — "Essentially yes, and that is the point: it is the default for good reasons. What I am proposing is that we do it properly — rules in one place, stateless servers so we can scale and fail over, and the audit trail built in rather than bolted on. Your current system is client-server too; it just put the rules in the wrong half."
