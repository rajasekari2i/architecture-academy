---
title: Service-Oriented Architecture (SOA)
slug: soa
order: 14
level: 4
level_name: Distributed systems
category: Deployment and integration style
one_liner: Large, reusable business services connected through a central Enterprise Service Bus.
analogy: A big company switchboard — departments offer services, and a central operator routes and translates every call.
---

# Service-Oriented Architecture (SOA)

## What it means
SOA, popular in the 2000s, organises a large enterprise's software into **reusable business services** — Customer Service, Billing Service, Policy Service — that many applications can share. Services usually communicate through a central **Enterprise Service Bus (ESB)** that routes messages and translates formats between them.

Think of a **large company's telephone switchboard**: departments (services) offer their help, and a central operator (ESB) receives every call, figures out which department should handle it, and even translates between languages if needed.

## Architecture diagram
```mermaid
flowchart TB
    subgraph CONSUMERS["Applications"]
        A1["Branch app"]
        A2["Internet banking"]
        A3["Call centre system"]
    end
    ESB["Enterprise Service Bus — routing, transformation, protocol conversion"]
    subgraph SERVICES["Shared business services"]
        S1["Customer service"]
        S2["Accounts service"]
        S3["Loans service"]
        S4["Legacy mainframe adapter"]
    end
    A1 & A2 & A3 --> ESB
    ESB --> S1 & S2 & S3 & S4
    S1 & S2 & S3 --> DB[("Shared enterprise databases")]
```
**Explanation:** Every application talks to the ESB instead of directly to services. The ESB knows where each service lives and converts between formats (e.g., SOAP/XML to a mainframe protocol). Services are reused across the enterprise — the same "Customer service" serves the branch, the website and the call centre.

## Layer-by-layer: what the ESB does
```mermaid
flowchart TB
    IN["Incoming request: XML / SOAP"] --> R["1. Route to the right service"]
    R --> T["2. Transform data format"]
    T --> P["3. Convert protocol: HTTP to MQ"]
    P --> O["4. Orchestrate several services"]
    O --> S["5. Apply security and logging"]
    S --> OUT["Service receives request"]
```
**Explanation:** The ESB is powerful but becomes a central, complex component; changes often need a specialised ESB team. This is the main reason the industry later moved toward microservices with "smart services and dumb pipes".

## SOA vs Microservices
| | SOA | Microservices |
|---|---|---|
| Size of services | Large, enterprise-wide | Small, focused on one business capability |
| Communication | Central ESB ("smart pipe") | Simple HTTP/messaging ("dumb pipes") |
| Data | Often shared databases | Each service owns its data |
| Goal | Reuse across the enterprise | Independent change and deployment |

## Real-world example (in plain words)
Many **banks, insurers and telecom companies** use SOA to connect their decades-old core systems (mainframes) with newer channels like mobile banking. When you check your balance on a banking app, the request may pass through an ESB that talks to a core banking system written 30 years ago.

## Purpose & use cases
**Good fit**
- Large enterprises integrating many existing, heterogeneous systems (including legacy).
- Organisations that want shared business services reused across many departments.

**Not a good fit**
- New, modern products — microservices or a modular monolith are usually better.
- Fast-moving teams — the central ESB becomes a bottleneck.

## How to explain it to a client
> "We connect all your existing systems through shared business services and a central integration hub, so new channels like mobile apps can reuse what you already have instead of rebuilding it."
