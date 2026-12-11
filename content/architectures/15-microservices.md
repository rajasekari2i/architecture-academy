---
title: Microservices Architecture
slug: microservices
order: 15
level: 4
level_name: Distributed systems
category: Deployment style
one_liner: Many small, independent services — each owns one business capability and its own data.
analogy: A food court — independent stalls, each with its own kitchen and staff, sharing one seating area.
---

# Microservices Architecture

## What it means
The system is split into many **small services**, each responsible for one business capability (Users, Catalog, Orders, Payments). Each service:
- Has its **own codebase and its own database**.
- Is **deployed independently** — one service can be released without the others.
- Is usually owned by **one small team**.
- Talks to others over the network (HTTP APIs or messages).

Think of a **food court**: the pizza stall, the dosa stall and the juice stall each have their own kitchen, staff and stock. If the juice stall closes for repairs, you can still buy pizza. A busy stall can add more cooks without changing the others.

## Architecture diagram
```mermaid
flowchart TB
    C1["Web app"] & C2["Mobile app"] --> GW["API Gateway"]
    GW --> S1["User service"]
    GW --> S2["Catalog service"]
    GW --> S3["Order service"]
    GW --> S4["Payment service"]
    S1 --> D1[("Users DB")]
    S2 --> D2[("Catalog DB")]
    S3 --> D3[("Orders DB")]
    S4 --> D4[("Payments DB")]
    S3 -- "OrderPlaced" --> MB["Message broker"]
    MB --> S4
    MB --> S5["Notification service"]
```
**Explanation:** Clients call a single **API Gateway**, which routes each request to the right service. Each service has its own database — nobody else may touch it. Services communicate directly via APIs or asynchronously through a **message broker** (e.g., Kafka, RabbitMQ) using events.

## Layer-by-layer: the supporting platform you also need
```mermaid
flowchart TB
    subgraph PLATFORM["Platform that microservices depend on"]
        K["Containers and orchestration: Docker, Kubernetes"]
        SD["Service discovery: where is each service?"]
        CFG["Central configuration and secrets"]
        OBS["Monitoring, logs, distributed tracing"]
        CI["Separate CI/CD pipeline per service"]
        RES["Resilience: retries, timeouts, circuit breakers"]
    end
    SVC["Your microservices"] --> PLATFORM
```
**Explanation:** This is the hidden cost. With one monolith you monitor one app; with 50 microservices you need automated deployment, tracing a request across many services, and handling network failures. Microservices trade **code complexity** for **operational complexity**.

## Real-world example (in plain words)
**Netflix** is the classic case: after a major database corruption in 2008 disrupted its DVD shipping, it moved from a monolith to hundreds of microservices on the cloud. Today, if the "recommendations" service struggles, you can still play your show. **Amazon** famously organised into small "two-pizza teams", each owning its own services.

**Layman example:** during a big sale on a shopping app, the Catalog and Cart services get 50× traffic. With microservices, only those services are scaled up; the "Returns" service keeps running on two small servers.

## Purpose & use cases
**Good fit**
- Large organisations with many teams that need to release independently.
- Systems where different parts need very different scaling.
- Mature teams with strong DevOps and automation.
- Well-understood business domains with clear boundaries.

**Not a good fit**
- Startups, MVPs and small teams — start with a (modular) monolith.
- Unclear business boundaries — wrong cuts create a "distributed monolith", the worst of both worlds.
- Organisations without monitoring and deployment automation.

## How to explain it to a client
> "We split your platform into small independent services, like stalls in a food court. Each can be updated, scaled or fixed on its own, so one problem doesn't take the whole business down. The trade-off is more infrastructure to run, which makes sense at your scale."
