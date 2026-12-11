---
title: What is Software Architecture?
slug: introduction
---

# What is Software Architecture?

## The simple idea
Before anyone builds a house, an architect draws a **blueprint**. The blueprint decides where the rooms go, where the pipes and wires run, how strong the foundation must be, and how the house could be extended later. Nobody sees the blueprint once people move in, but every day they live with its decisions.

**Software architecture is the blueprint of a software system.** It decides:
- What the big pieces (parts) of the system are.
- What each piece is responsible for.
- How the pieces talk to each other.
- Where the data lives.
- How the system will grow, change and survive failures.

## Why architecture matters
A good blueprint makes a house easy to live in and easy to extend. A bad one means you have to break walls just to add a window. Software is the same:

| Without good architecture | With good architecture |
|---|---|
| A small change breaks things in unexpected places | Changes stay in one place |
| The system slows down or crashes when users grow | The system can scale with demand |
| Only one or two "heroes" understand the code | New team members get productive quickly |
| Switching a vendor (payment, database, cloud) means a rewrite | Vendors can be swapped with limited effort |
| Every new feature gets slower and costlier to build | Feature speed stays healthy over years |

The most important fact to remember: **architecture decisions are expensive to change later.** Choosing well at the start saves a business a lot of money and time.

## Where architecture is used
Every software product has an architecture, whether someone designed it deliberately or it "just happened": banking apps, e-commerce sites, food delivery apps, hospital systems, games, streaming platforms and internal company tools. The difference is whether the architecture was **chosen on purpose** to fit the business.

## What a technical architect actually decides
An architect balances the needs of the business against technical trade-offs. The main qualities ("quality attributes") they weigh are:
- **Scalability** — can it handle 10× or 100× more users?
- **Performance** — is it fast enough?
- **Availability** — does it stay up when something fails?
- **Maintainability** — is it easy and cheap to change?
- **Security** — is data and access protected?
- **Cost** — how much to build and run?
- **Time to market** — how quickly can we launch?
- **Testability** — can we check it works without huge effort?

No architecture is best at everything. **Every choice is a trade-off.** Microservices give scalability but cost complexity; a monolith is simple but harder to scale for large teams. The architect's job is to pick the trade-offs that suit *this* business.

## Architecture vs. design vs. patterns
- **Architecture** — the big structural decisions (the city plan and the building layout).
- **Design** — how individual parts are built inside (the furniture and room layout).
- **Patterns** — proven, reusable solutions to common problems (standard door or staircase designs).

## Four groups of architecture styles
The styles in this website fall into four groups:
1. **Inside one application** — how code is organized (Layered, Hexagonal, Onion, Clean, Tomato, Functional Core / Imperative Shell, Vertical Slice, MVC).
2. **How the whole system is split and deployed** — one unit or many (Monolith, Modular Monolith, Self-Contained Systems, Microservices, Serverless, SOA, Cell-Based).
3. **How parts communicate and handle data** — (Event-Driven, CQRS, Event Sourcing, Pipe and Filter).
4. **How AI fits into a system** — (RAG, Agentic AI).

Real systems **combine** styles. For example, an online store may use Microservices (deployment), Clean Architecture inside each service (code), and Event-Driven messaging between services (communication).

## How to use this website
1. Read this introduction.
2. Follow the **Roadmap** from Level 1 to Level 7.
3. For each architecture, read the meaning, study the diagrams, and practise the "How to explain it to a client" section out loud.
4. Finish with the **Decision Guide** to learn how to match architectures to businesses.
