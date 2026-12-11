---
title: Architecture Learning Roadmap
slug: roadmap
---

# Architecture Learning Roadmap

Learn architectures in this order. Each level builds on the previous one, just like learning to drive a car before driving a truck.

```mermaid
flowchart TD
    START(["Start here:<br>What is Architecture?"]) --> L1
    subgraph L1["Level 1 — Foundations"]
        A1["Monolithic"] --> A2["Client-Server"] --> A3["Layered /<br>N-Tier"] --> A4["MVC / MVP<br>MVVM"]
    end
    L1 --> L2
    subgraph L2["Level 2 — Protecting the business core"]
        B1["Hexagonal"] --> B2["Onion"] --> B3["Clean"] --> B5["Tomato"] --> B6["Functional Core,<br>Imperative Shell"] --> B4["Vertical Slice"]
    end
    L2 --> L3
    subgraph L3["Level 3 — Thinking in business domains"]
        C1["Domain-Driven<br>Design"] --> C2["Modular Monolith"] --> C3["Microkernel / Plugin"]
    end
    L3 --> L4
    subgraph L4["Level 4 — Distributed systems"]
        D1["Service-Oriented<br>Architecture"] --> D2["Microservices"] --> D6["Self-Contained<br>Systems"] --> D3["Micro-frontends"] --> D4["Serverless"] --> D5["Broker"]
    end
    L4 --> L5
    subgraph L5["Level 5 — Events and data flow"]
        E1["Event-Driven"] --> E2["CQRS"] --> E3["Event Sourcing"] --> E4["Pipe and Filter"]
    end
    L5 --> L6
    subgraph L6["Level 6 — Specialised and extreme scale"]
        F1["Space-Based"] --> F3["Cell-Based"] --> F2["Peer-to-Peer"]
    end
    L6 --> L7
    subgraph L7["Level 7 — AI-era architectures"]
        G1["RAG"] --> G2["Agentic AI"]
    end
    L7 --> FINISH(["Finish: Decision Guide<br>choose and explain"])
```

**Explanation:** Read it top to bottom. Each box is one lesson and each level is a group of lessons that answer the same question; the arrow out of a level means its limit is what the next level exists to fix. Level 1 gives you the shapes most software already has, Level 2 protects the business rules from the technology around them — and asks how much of that protection is worth paying for, Level 3 splits a system along business lines, Level 4 splits it across machines, Level 5 changes how it moves data, Level 6 handles the loads and failures the earlier levels cannot, and Level 7 adds the AI features clients now ask for on top of all of it. You finish at the Decision Guide, where you choose between them for a real business.

## Level 1 — Foundations
**Monolithic, Client-Server, Layered, MVC/MVP/MVVM**
Why first: these are the shapes most software already has. You must understand "one application", "client asks, server answers" and "separate layers" before anything else makes sense.
**Ready to move on when:** you can draw a typical web app with its layers and explain what each layer does.

## Level 2 — Protecting the business core
**Hexagonal, Onion, Clean, Tomato, Functional Core / Imperative Shell, Vertical Slice**
Why next: Layered architecture has a weakness — business rules get tied to the database and frameworks. These styles fix that by putting business logic at the centre and keeping technology at the edges. Tomato then shows the other side of the debate: how much of that abstraction you actually need. Functional Core / Imperative Shell adds one more tool: keeping business decisions as pure calculations that are easy to test.
**Ready to move on when:** you can explain why "the business rules should not know which database we use" — and when adding interfaces for that is not worth the cost.

## Level 3 — Thinking in business domains
**Domain-Driven Design, Modular Monolith, Microkernel**
Why next: before splitting a system into many services, you must learn to find the **right boundaries** based on the business. Getting boundaries wrong is the number-one cause of failed microservices projects.
**Ready to move on when:** you can split a business (e.g., an online store) into clear areas such as Sales, Inventory, Shipping and Billing.

## Level 4 — Distributed systems
**SOA, Microservices, Self-Contained Systems, Micro-frontends, Serverless, Broker**
Why next: now that you know how to draw boundaries, you learn what happens when each part runs separately over a network: independent scaling and teams, but also network failures and more operational work.
**Ready to move on when:** you can list both the benefits and the hidden costs of microservices — and name a middle ground (Self-Contained Systems) between them and a modular monolith.

## Level 5 — Events and data flow
**Event-Driven, CQRS, Event Sourcing, Pipe and Filter**
Why next: distributed parts need to communicate without being tightly tied together. These styles handle communication, high read/write loads, audit history and data processing.
**Ready to move on when:** you can explain "eventual consistency" to a non-technical person.

## Level 6 — Specialised and extreme scale
**Space-Based, Cell-Based, Peer-to-Peer**
Why here: these solve rare, extreme problems (flash-sale traffic spikes, outages that must never affect all users, fully decentralised networks). They only make sense once you know the mainstream options.
**Ready to move on when:** you can explain how each one limits damage or load in a way a normal system cannot.

## Level 7 — AI-era architectures
**RAG, Agentic AI**
Why last: AI features are now a common client request, and they are built on everything before — services, events, security boundaries and testing. RAG lets an AI answer from a company's own documents; Agentic AI lets it carry out multi-step tasks with tools and human approval.
**Ready to move on when:** you can explain when a client needs RAG, when they need an agent, and when a simple workflow is better than either.

## Finish — The Decision Guide
Bring everything together: ask the right business questions, match the answers to architectures, combine styles, and explain your recommendation to a client.
