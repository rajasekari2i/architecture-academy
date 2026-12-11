---
title: Micro-frontends
slug: micro-frontends
order: 17
level: 4
level_name: Distributed systems
category: Deployment style (front end)
one_liner: The microservices idea applied to the user interface — different teams own different parts of the web page.
analogy: A shopping mall — the mall provides the building; each shop designs and runs its own space.
---

# Micro-frontends

## What it means
In large web applications, the **frontend** (what runs in the browser) can become a giant monolith that dozens of developers fight over. Micro-frontends split the UI into **independent pieces**, each owned, built and deployed by a different team, and assembled into one page by an **app shell**.

Think of a **shopping mall**: the mall owner provides the building, corridors, signage and security (the shell). Each shop (micro-frontend) decorates and runs its own space, and can renovate without closing the mall.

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

## Layer-by-layer: ways to put the pieces together
```mermaid
flowchart LR
    I["Integration approaches"] --> BT["Build-time: published as packages, combined at build"]
    I --> RT["Run-time in browser: Module Federation, Web Components"]
    I --> SS["Server-side: pages assembled on the server"]
    I --> IF["iframes: strong isolation, weaker user experience"]
```
**Explanation:** Run-time integration (e.g., Webpack Module Federation) gives true independent deployment. Server-side composition is good for fast first-page load and SEO. Shared design systems keep fonts, colours and buttons consistent across teams.

## Real-world example (in plain words)
Large e-commerce companies such as **Zalando** and **IKEA** have publicly described using micro-frontend approaches so that many teams can work on the same website independently.

**Layman example:** on a big **travel website**, the Flights team, the Hotels team and the Holiday Packages team each own their part of the homepage. The Hotels team can launch a new search box on Tuesday without waiting for the Flights team.

## Purpose & use cases
**Good fit**
- Large web applications with several frontend teams.
- Organisations already using microservices with end-to-end team ownership.
- Gradually modernising an old frontend, piece by piece.

**Not a good fit**
- Small or medium apps with one frontend team.
- Products where page performance and a perfectly uniform design are critical and teams can't coordinate.

## How to explain it to a client
> "Your website is built from independent sections owned by different teams, like shops in a mall. Each team can improve its section and release it without waiting for everyone else, so new features reach customers faster."
