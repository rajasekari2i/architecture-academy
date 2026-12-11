---
title: Vertical Slice Architecture
slug: vertical-slice
order: 10
level: 2
level_name: Protecting the business core
category: Code organisation
one_liner: Organise code by feature — each feature contains everything it needs, top to bottom.
analogy: A slice of layered cake — every slice contains every layer.
---

# Vertical Slice Architecture

## What it means
Instead of grouping code by technical layer (all controllers together, all services together, all repositories together), you group it by **feature**. Each feature — "Place Order", "Cancel Order", "Apply Coupon" — is a **vertical slice** that contains its own request handling, logic and data access.

Think of a **layered cake**. Layered architecture cuts the cake horizontally (you get only the cream layer). Vertical Slice cuts it from top to bottom — each slice contains every layer, and you can serve one slice without disturbing the others.

## Architecture diagram
```mermaid
flowchart TB
    subgraph S1["Feature: Place Order"]
        A1["Endpoint"] --> B1["Handler / logic"] --> C1["Data access"]
    end
    subgraph S2["Feature: Cancel Order"]
        A2["Endpoint"] --> B2["Handler / logic"] --> C2["Data access"]
    end
    subgraph S3["Feature: Apply Coupon"]
        A3["Endpoint"] --> B3["Handler / logic"] --> C3["Data access"]
    end
    C1 & C2 & C3 --> DB[("Database")]
```
**Explanation:** Each slice is self-contained. When a developer works on "Apply Coupon", every file they need is in one folder. Changing one feature rarely affects another. Each slice can even choose its own approach — a simple slice can use plain SQL while a complex one uses rich domain objects.

## Layer-by-layer: horizontal vs vertical
```mermaid
flowchart LR
    subgraph H["Layered: folders by technical type"]
        H1["Controllers/ — all features"]
        H2["Services/ — all features"]
        H3["Repositories/ — all features"]
    end
    subgraph V["Vertical Slice: folders by feature"]
        V1["PlaceOrder/ — endpoint, handler, query"]
        V2["CancelOrder/ — endpoint, handler, query"]
        V3["ApplyCoupon/ — endpoint, handler, query"]
    end
```
**Explanation:** In layered code, adding one feature means touching three or more folders. In vertical slices, you add one folder. The style was popularised by Jimmy Bogard in the .NET community and is often built with request-handler libraries such as MediatR; it pairs naturally with CQRS.

## Real-world example (in plain words)
An **online ticket booking backend** with dozens of features: search shows, hold seats, book, cancel, refund, apply offer. Different developers own different features. With vertical slices, the "Refund" developer works only in the Refund folder and can release changes without worrying about the "Search" code.

## Purpose & use cases
**Good fit**
- Applications with many independent features (typical web APIs and business apps).
- Fast-moving teams where features change often.
- Teams organised around features rather than technical skills.

**Not a good fit**
- Systems with heavy shared business rules — you risk copying the same logic into many slices.
- Teams without discipline to extract shared code when it truly is shared.

## How to explain it to a client
> "We organise the code feature by feature. Each feature is self-contained, so we can add or change one without risking the others — which means faster, safer releases."
