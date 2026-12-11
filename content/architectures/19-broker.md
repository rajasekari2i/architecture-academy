---
title: Broker Architecture
slug: broker
order: 19
level: 4
level_name: Distributed systems
category: Communication style
one_liner: A middle component connects clients and servers that don't know about each other.
analogy: A real-estate agent — buyers and sellers never need to find each other directly.
---

# Broker Architecture

## What it means
In a distributed system, clients shouldn't need to know where every server is or how to talk to it. A **broker** sits in the middle: servers register their services with the broker, clients send requests to the broker, and the broker finds the right server, forwards the request and returns the answer.

Think of a **real-estate agent**: sellers list their houses with the agent; buyers tell the agent what they want. The agent matches them and handles communication. Buyers don't need to knock on every door in the city.

## Architecture diagram
```mermaid
flowchart LR
    C1["Client A"] --> CP["Client-side proxy"]
    C2["Client B"] --> CP
    CP --> BR["Broker — registry and routing"]
    BR --> SP1["Server-side proxy"] --> S1["Server: Pricing"]
    BR --> SP2["Server-side proxy"] --> S2["Server: Inventory"]
    BR --> SP3["Server-side proxy"] --> S3["Server: Shipping"]
```
**Explanation:**
- **Clients** request a service by name, not by address.
- **Proxies** hide network details (packaging and unpacking messages).
- The **broker** keeps a registry of available services and routes each request.
- **Servers** provide the actual functionality.
Servers can move, be added or be replaced without clients changing.

## Layer-by-layer: registration and a request
```mermaid
sequenceDiagram
    participant S as Pricing server
    participant B as Broker
    participant C as Client
    S->>B: Register "Pricing service is here"
    C->>B: Request "get price for item 42"
    B->>B: Look up registry
    B->>S: Forward request
    S-->>B: Price = 499
    B-->>C: Price = 499
```
**Explanation:** The classic technologies were CORBA and Java RMI. Today the same idea appears in **message brokers** (RabbitMQ, ActiveMQ), **API gateways** and **service meshes**, which route, secure and balance traffic between services.

## Real-world example (in plain words)
An **insurance comparison website**: you enter your car details once. The broker sends your request to 15 insurance companies' systems, collects their quotes and shows them side by side. You never deal with each insurer's system directly, and new insurers can join by registering with the broker.

## Purpose & use cases
**Good fit**
- Distributed systems where clients must not depend on server locations.
- Integrating many independent providers behind one interface.
- Environments where servers are frequently added, moved or replaced.

**Not a good fit**
- Simple systems with a few fixed connections.
- Ultra-low-latency needs — the broker adds an extra hop.
- Note: the broker must be made highly available, or it becomes a single point of failure.

## How to explain it to a client
> "We place a smart middle layer between your applications and the services they use. Applications just ask for what they need, and the broker finds the right provider — so we can add or replace providers without changing your applications."
