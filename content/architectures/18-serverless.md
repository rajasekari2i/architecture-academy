---
title: Serverless Architecture
slug: serverless
order: 18
level: 4
level_name: Distributed systems
category: Deployment style
one_liner: Your code runs as small functions triggered by events; the cloud provider manages all servers and scaling.
analogy: Taking a taxi instead of owning a car — pay only for the rides you take.
---

# Serverless Architecture

## What it means
"Serverless" doesn't mean there are no servers — it means **you don't manage them**. You write small **functions**, and a cloud provider (AWS Lambda, Azure Functions, Google Cloud Functions) runs them when an **event** happens: an HTTP request, a file upload, a scheduled time or a queue message. You pay only while your code runs, and the platform scales automatically from zero to thousands of copies.

Think of **taking a taxi instead of owning a car**: no loan, no parking, no servicing. You pay per ride. If ten friends need rides at once, ten taxis come.

## Architecture diagram
```mermaid
flowchart LR
    subgraph EVENTS["Event sources"]
        E1["HTTP request via API Gateway"]
        E2["File uploaded to storage"]
        E3["Scheduled timer"]
        E4["Message in queue"]
    end
    subgraph FUNCS["Functions — managed by cloud"]
        F1["createOrder()"]
        F2["resizeImage()"]
        F3["sendDailyReport()"]
        F4["processPayment()"]
    end
    subgraph MANAGED["Managed services"]
        DB[("Serverless database")]
        ST[("Object storage")]
        EM["Email service"]
    end
    E1 --> F1 --> DB
    E2 --> F2 --> ST
    E3 --> F3 --> EM
    E4 --> F4 --> DB
```
**Explanation:** Each function does one job and is triggered by one kind of event. The functions are stateless — they keep data in managed services such as serverless databases and object storage. There is no server to patch, and capacity grows and shrinks automatically.

## Layer-by-layer: the life of a function
```mermaid
sequenceDiagram
    participant Ev as Event
    participant Pl as Cloud platform
    participant Fn as Function instance
    Ev->>Pl: Event arrives
    alt No warm instance available
        Pl->>Fn: Cold start: create new instance — slower
    else Warm instance exists
        Pl->>Fn: Reuse instance — fast
    end
    Fn-->>Pl: Result
    Note over Pl,Fn: No traffic for a while — scale to zero, cost to zero
```
**Explanation:** The first call after idle time can be slower (a **cold start**). Functions also have time limits, so long-running jobs don't fit well. You also become more tied to one cloud vendor's services (**vendor lock-in**).

## Real-world example (in plain words)
A **photo-sharing app**: when a user uploads a photo, a function automatically creates a thumbnail, another checks for inappropriate content, and another updates the user's gallery. At 3 a.m. no one uploads and the cost is almost zero; on New Year's Eve thousands upload at once and the platform runs thousands of copies automatically.

Other common uses: sending OTPs and emails, nightly report generation, chatbot backends and IoT sensor processing.

## Purpose & use cases
**Good fit**
- Unpredictable or spiky traffic.
- Event-driven background jobs (file processing, notifications, scheduled tasks).
- Startups wanting minimal operations work and pay-per-use cost.
- Glue code between cloud services.

**Not a good fit**
- Long-running processes or steady, very high traffic (dedicated servers can be cheaper).
- Very low-latency requirements where cold starts hurt.
- Organisations that must avoid dependence on one cloud provider.

## How to explain it to a client
> "Instead of renting servers that sit idle, your code runs only when something happens, and you pay only for that time. It scales automatically during busy periods, and there are no servers for your team to maintain."
