---
title: Micro-frontends
slug: micro-frontends
order: 14
level: 4
level_name: Distributed systems
category: Deployment style (front end)
one_liner: The microservices idea applied to the user interface — different teams own different parts of the web page.
analogy: A shopping mall — the mall provides the building; each shop designs and runs its own space.
---

# Micro-frontends

## What it means
Micro-frontends apply the microservices idea to the browser. A large web application is broken into **independent pieces**, each owned, built and deployed by a different team, and assembled into one page by an **app shell**.

Think of a **shopping mall**. The mall owner provides the building, the corridors, the signage and the security — that is the shell. Each shop decorates and runs its own space, sets its own hours, and renovates without closing the mall.

**The problem it solves is organisational, and the history matters.** Companies split their backends into microservices, gave each service to a team — and then every one of those teams was still sending pull requests to one enormous frontend repository. The bottleneck had not been removed; it had moved. Micro-frontends extend team ownership all the way to the screen, so a team owns its feature end to end: the UI the customer sees and the service behind it.

The three principles are the same ones that justify microservices:
- **Single responsibility** — each piece covers one business capability, not one technical layer.
- **Loose coupling** — pieces communicate through well-defined interfaces, not by reaching into each other.
- **High cohesion** — everything belonging to one capability sits together.

**The honest framing, which is easy to lose in enthusiasm:** this is an *organisational* architecture. It costs you performance and some design consistency, and it buys you independent release. **If one frontend team owns the whole UI, you are paying the cost and buying nothing.** That is the single most useful sentence in this lesson.

## Architecture diagram
```mermaid
flowchart TB
    B["Browser"] --> SHELL["App shell — layout, navigation, login"]
    SHELL --> F1["Search micro-frontend — Team Search"]
    SHELL --> F2["Product page micro-frontend — Team Product"]
    SHELL --> F3["Cart micro-frontend — Team Checkout"]
    F1 --> A1["Search service"]
    F2 --> A2["Catalog service"]
    F3 --> A3["Cart service"]
```
**Explanation:** The shell loads each micro-frontend and places it on the page. Each team owns its slice end to end — UI plus backend service — and releases on its own schedule. Teams can even use different frameworks, though most organisations standardise to keep the experience consistent.

**What to notice:**
- **The shell owns only the frame.** Layout, navigation and login. The moment it owns feature logic, every team is blocked on it again.
- **Each fragment pairs with its own service.** The vertical column — team, UI, API — is the unit of ownership.
- **Fragments do not call each other.** They communicate through the shell or through the backend, not by reaching into a neighbour's state.

**The vertical column is the whole idea.** Notice that the diagram is not "a frontend and some backends" — it is three complete slices, each with a team's name on it. Drawing it any other way produces a different architecture that happens to use the same tooling.

**What the shell must and must not do.** It routes, it renders the chrome, it handles authentication, and it decides which fragment goes where. It must not hold feature state, implement business rules, or become the place "shared" things accumulate — because a shell that grows is a shell every team queues behind, which is exactly the original problem.

## Layer-by-layer: ways to put the pieces together
```mermaid
flowchart LR
    I["Integration<br>approaches"] --> BT["<b>Build-time</b><br>published as packages,<br>combined at build"]
    I --> RT["<b>Run-time in browser</b><br>Module Federation,<br>Web Components"]
    I --> SS["<b>Server-side</b><br>pages assembled<br>on the server"]
    I --> ED["<b>Edge</b><br>assembled at a CDN<br>or reverse proxy"]
    I --> IF["<b>iframes</b><br>strong isolation,<br>weaker experience"]
```
**Explanation:** Run-time integration (e.g. Webpack Module Federation) gives true independent deployment. Server-side composition is good for fast first-page load and SEO. Shared design systems keep fonts, colours and buttons consistent across teams.

**Why this matters:** the integration choice decides what you actually get, and it is the decision teams most often make for the wrong reason.

- **Build-time** composition is simplest — each fragment is published as a package and combined when the container builds. It is also the one that quietly defeats the purpose: shipping a change still means rebuilding and redeploying the container, so teams are not independent after all. Choosing it for its simplicity and then wondering why releases still need coordinating is the classic mistake.
- **Run-time in the browser** (Module Federation, Web Components) loads fragments as the page runs. This gives genuine independent deployment, which is usually the only reason to adopt this architecture at all.
- **Server-side composition** assembles the page before it is sent. Best first-paint performance and best for search engines.
- **Edge composition** does the same at a CDN or reverse proxy, close to the user — lowest latency, more infrastructure.
- **iframes** isolate completely. Nothing leaks, which is occasionally exactly what you need — integrating a third party, or a legacy app — at a real cost to navigation, sizing and accessibility.

**How fragments talk to each other.** Deliberately, and as little as possible. Browser **custom events** are the lightest option and keep coupling low. A **pub/sub message bus** does the same asynchronously. **Shared state** (a global Redux store) works and is the most dangerous choice, because it re-couples the teams you just separated — every fragment now depends on the shape of that state. When fragments genuinely need the same data, fetching it from a shared **backend API** is usually cleaner than sharing state in the browser.

## Real-world example (in plain words)
Large consumer companies such as **Spotify** and **IKEA** have publicly described micro-frontend approaches — Spotify restructuring its UI so teams could iterate without affecting other sections, IKEA building reusable pieces for an omnichannel experience.

**In plain words — a travel website.** The Flights team, the Hotels team and the Holiday Packages team each own their part of the homepage. The Hotels team can launch a new search box on Tuesday without waiting for Flights to be ready.

**A second example — modernising without a rewrite.** A retailer has a ten-year-old frontend nobody wants to touch and cannot justify replacing. They put a shell in front, wrap the existing application as one large fragment, and build every new feature as a fresh fragment in a modern framework. The old application shrinks over two years and is eventually deleted. There is no big-bang launch and no feature freeze — which is usually the difference between a modernisation that happens and one that is perpetually scheduled.

**A third example — the cost nobody budgets for.** The same retailer ends up with four fragments, three of which bundle their own copy of React at slightly different versions. The homepage weight goes from 400KB to 1.3MB, mobile conversion drops, and the cause is invisible in any one team's metrics because each fragment is individually fine. **The user pays for your org chart unless someone owns the total.**

## Purpose & use cases
**Good fit**
- **Large web applications with several frontend teams** that are currently queueing on one repository.
- **Organisations already using microservices** where you want end-to-end team ownership rather than a split backend and a shared frontend.
- **Gradual modernisation of a legacy frontend**, piece by piece, with no freeze.
- **Genuinely independent sections** — a marketplace where seller tools and buyer browsing barely overlap.

**Not a good fit**
- **Small or medium apps with one frontend team.** This is the common case and the answer is almost always no.
- **Products where page performance and a perfectly uniform design are critical** and teams cannot coordinate on shared dependencies.
- **Highly interconnected UIs** where fragments would need constant conversation — the chat is then the architecture, and it will be slow and fragile.

**Signs it is working:** a team ships a change to its section without a coordinated release; a broken fragment degrades one area rather than blanking the page; new teams onboard without reading the whole frontend.

**Signs of strain:** page weight climbing as fragments duplicate dependencies; the UI looking like several different products; teams adding shared global state to pass data around. The last one is the serious one — it quietly re-couples everything you separated, and it usually arrives disguised as a convenience.

## Design principles
**The business scenario.** An online travel company has four product teams — Flights, Hotels, Packages, Account — and one frontend codebase. Every release is a coordinated Thursday event requiring all four teams. A Hotels change broke the Flights search box twice last quarter. Conversion on mobile is also under pressure, and the marketing director has noticed that the Packages pages look subtly different from the rest. They have microservices on the backend already and team ownership stops at the API.

- **One team owns a slice end to end** — the UI fragment and the service behind it. Splitting the frontend without splitting the ownership adds cost and buys nothing; this is the test of whether you should do it at all.
- **The shell does layout, routing and auth — nothing else.** For this company that means the shell renders the header, the nav and the login state, and decides which fragment the URL maps to. The moment someone puts "the currency selector logic" in the shell, all four teams are blocked on the shell team again.
- **Choose run-time integration if independence is the goal.** Build-time composition is tempting and will leave them still deploying on Thursdays. Be explicit about which one you are choosing and why.
- **Share a design system, not internals.** Shared tokens, shared components, one published library — which is how the Packages pages stop looking different. Shared *runtime state* is the opposite: it re-couples the teams.
- **Own the total page weight, and give it a name.** Agree shared versions of the big dependencies, measure the full bundle, and make one person accountable for it. No individual team will notice the problem, because each one's fragment is fine.
- **Fail gracefully, fragment by fragment.** If Hotels fails to load, the page shows Flights and an apology where Hotels should be. It must never blank the page. Error boundaries around each fragment are not optional.
- **Communicate with events, not shared state.** A custom event or pub/sub message when the user changes currency. If two fragments need the same data, fetch it from the backend rather than sharing a store.
- **Isolate styles deliberately.** CSS is global by default, which means one team's stylesheet can silently restyle another's fragment. Scoped styles, CSS modules or shadow DOM — pick one and enforce it, because this failure is confusing and intermittent.
- **Invest in cross-fragment observability.** One user journey now spans several independently deployed pieces. Without tracing that links them, "checkout is broken" becomes four teams each proving it is not them.

## How to explain it to a client
**The situation.** Your client is the travel company's digital director. She has four teams that keep blocking each other, a Thursday release ritual everyone dreads, and a marketing team complaining that Packages looks different from Hotels. She has heard "micro-frontends" from her engineering lead and wants to know whether it is a real solution or fashion.

**What to say:**

> "Your four teams already own their own services on the back end. But they all share one shopfront, so every change to the shopfront needs all four of them in the room. That is your Thursday release — it is not a technical limitation, it is four teams sharing one thing.
>
> Think of a shopping mall. The mall owner provides the building, the corridors, the signage and the security. Each shop fits out its own unit, runs its own hours and renovates without closing the mall. Shoppers experience one mall; the shops operate independently.
>
> We would do the same with your site. A shell provides the header, the navigation and the login. Flights, Hotels, Packages and Account each own their section completely — the screen and the service behind it — and each releases when it is ready.
>
> What changes for you: **Thursday stops being an event.** Hotels ships on Tuesday, Flights on Wednesday, and neither can break the other, because they are no longer in the same code. And **a failure stays local** — if Hotels has a bad deploy, the Flights search box keeps working.
>
> Two costs I want you to hear, because they are the ones that bite.
>
> **Page weight.** Each shop bringing its own fixtures means some duplication. Done carelessly, your mobile pages get heavier and conversion drops — and the worst part is that no single team will see it, because each team's own section looks fine. So someone has to own the total, and that needs to be a named person with a number to hit.
>
> **Consistency.** Independent shops drift. The Packages pages looking different is exactly this, and it gets worse, not better, unless we give every team the same fittings — one shared set of buttons, colours and type that everyone uses. That shared kit is a real piece of work and it needs an owner.
>
> One last thing, and I would rather say it now. If you had one frontend team, I would be advising against this. You would get all the cost and none of the benefit. The reason it is right for you is specifically that you have four teams who currently queue behind each other."

**If she asks "will customers notice?"** — "They should not notice the seams — that is the point of the shared design kit. What they may notice, if we do it badly, is pages getting slower. That is why I want the weight budget agreed before we start rather than discovered in the conversion numbers."

**If she asks "can we try it on one section?"** — "Yes, and I would insist on it. Take Packages out first — it is the most self-contained and the one whose inconsistency you are already paying for. Run it for a quarter. If that team is genuinely shipping independently and the page weight holds, do the next."
